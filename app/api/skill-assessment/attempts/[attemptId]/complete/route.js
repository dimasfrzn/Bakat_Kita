import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";
import { getLevelForScore, getLevelLabelForScore, toUtcDate } from "@/lib/skill-assessment/rules";
import { recordUserActivity } from "@/lib/activity/log-activity";

const fail = (message, status) => NextResponse.json({ success: false, message }, { status });

export async function POST(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });
  if (auth.user.role !== "USER") return fail("Assessment peserta hanya tersedia untuk akun peserta.", 403);
  const { attemptId } = await params;
  if (!/^[1-9]\d*$/.test(String(attemptId))) return fail("ID attempt tidak valid.", 400);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [attempts] = await conn.execute(
      "SELECT id,status,career_path_id,questions_per_skill,DATE_FORMAT(deadline_at,'%Y-%m-%d %H:%i:%s') deadline_at FROM skill_assessment_attempts WHERE id=? AND user_id=? FOR UPDATE",
      [String(attemptId), auth.user.userId]
    );
    if (!attempts.length) {
      await conn.rollback();
      return fail("Attempt tidak ditemukan.", 404);
    }
    const attempt = attempts[0];

    if (attempt.status === "COMPLETED") {
      const [results] = await conn.execute(
        `SELECT r.skill_id, s.name skill_name, r.correct_count, r.total_count, r.weighted_score, r.level
         FROM skill_assessment_results r
         JOIN skills s ON s.id=r.skill_id
         WHERE r.attempt_id=?
         ORDER BY r.skill_id ASC`,
        [String(attemptId)]
      );
      await conn.commit();
      const skillResults = results.map((row) => {
        const correctCount = Number(row.correct_count);
        const totalCount = Number(row.total_count);
        const score =
          row.weighted_score !== null && row.weighted_score !== undefined
            ? Number(row.weighted_score)
            : totalCount > 0
              ? (correctCount / totalCount) * 100
              : 0;
        return {
          skillId: String(row.skill_id),
          skillName: row.skill_name,
          correctCount,
          totalCount,
          score,
          level: Number(row.level),
          levelLabel: getLevelLabelForScore(score),
        };
      });
      const totalCorrect = skillResults.reduce((acc, item) => acc + item.correctCount, 0);
      const totalQuestions = skillResults.reduce((acc, item) => acc + item.totalCount, 0);
      const overallScore = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
      return NextResponse.json({
        success: true,
        alreadyCompleted: true,
        data: {
          attemptId: String(attemptId),
          careerPathId: String(attempt.career_path_id),
          skillResults,
          overallSummary: {
            totalCorrect,
            totalQuestions,
            overallScore,
            levelLabel: getLevelLabelForScore(overallScore),
          },
        },
      });
    }

    if (attempt.status !== "IN_PROGRESS") {
      await conn.rollback();
      return fail("Attempt tidak dapat diselesaikan dalam status saat ini.", 409);
    }

    const [answers] = await conn.execute(
      `SELECT qs.skill_id, s.name skill_name, qs.skill_question_id, qs.weight, a.selected_option_id, os.is_correct
       FROM skill_assessment_question_snapshots qs
       JOIN skills s ON s.id=qs.skill_id
       JOIN skill_assessment_answers a ON a.attempt_id=qs.attempt_id AND a.skill_question_id=qs.skill_question_id
       LEFT JOIN skill_assessment_option_snapshots os
         ON os.attempt_id=a.attempt_id AND os.skill_question_id=a.skill_question_id AND os.source_option_id=a.selected_option_id
       WHERE qs.attempt_id=?
       ORDER BY qs.position FOR UPDATE`,
      [String(attemptId)]
    );

    const deadlineDate = toUtcDate(attempt.deadline_at);
    const isExpired = deadlineDate ? deadlineDate.getTime() <= Date.now() : false;

    if (!answers.length || (!isExpired && answers.some((row) => row.selected_option_id === null || row.is_correct === null))) {
      await conn.rollback();
      return fail("Semua soal harus dijawab sebelum assessment dapat diselesaikan.", 400);
    }

    const bySkill = new Map();
    for (const row of answers) {
      const sId = String(row.skill_id);
      if (!bySkill.has(sId)) bySkill.set(sId, { skillId: sId, skillName: row.skill_name, rows: [] });
      bySkill.get(sId).rows.push(row);
    }

    const expectedPerSkill = Number(attempt.questions_per_skill);
    for (const group of bySkill.values()) {
      if (group.rows.length !== expectedPerSkill) {
        await conn.rollback();
        return fail("Snapshot attempt memiliki jumlah soal per kompetensi yang tidak valid.", 500);
      }
    }

    for (const row of answers) {
      await conn.execute(
        "UPDATE skill_assessment_answers SET is_correct=? WHERE attempt_id=? AND skill_question_id=?",
        [Number(row.is_correct) === 1 ? 1 : 0, String(attemptId), String(row.skill_question_id)]
      );
    }

    const skillResults = [];
    let grandEarnedWeight = 0;
    let grandTotalWeight = 0;
    for (const group of bySkill.values()) {
      const correctCount = group.rows.filter((row) => Number(row.is_correct) === 1).length;
      const totalCount = group.rows.length;
      const totalWeight = group.rows.reduce((sum, row) => sum + Math.max(1, Number(row.weight || 1)), 0);
      const earnedWeight = group.rows.reduce(
        (sum, row) => sum + (Number(row.is_correct) === 1 ? Math.max(1, Number(row.weight || 1)) : 0),
        0
      );
      grandTotalWeight += totalWeight;
      grandEarnedWeight += earnedWeight;
      const score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 10000) / 100 : 0;
      const level = getLevelForScore(score);
      const levelLabel = getLevelLabelForScore(score);
      await conn.execute(
        "INSERT INTO skill_assessment_results (attempt_id,skill_id,career_path_id,level,correct_count,total_count,weighted_score) VALUES (?,?,?,?,?,?,?)",
        [String(attemptId), group.skillId, String(attempt.career_path_id), level, correctCount, totalCount, score]
      );
      skillResults.push({
        skillId: group.skillId,
        skillName: group.skillName,
        correctCount,
        totalCount,
        score,
        level,
        levelLabel,
      });
    }

    await conn.execute(
      "UPDATE skill_assessment_attempts SET status='COMPLETED',completed_at=UTC_TIMESTAMP() WHERE id=? AND user_id=? AND status='IN_PROGRESS'",
      [String(attemptId), auth.user.userId]
    );
    await conn.commit();

    const totalCorrect = skillResults.reduce((acc, item) => acc + item.correctCount, 0);
    const totalQuestions = skillResults.reduce((acc, item) => acc + item.totalCount, 0);
    const overallScore = grandTotalWeight > 0 ? Math.round((grandEarnedWeight / grandTotalWeight) * 100) : 0;

    await recordUserActivity({
      userId: auth.user.userId,
      activityType: "SKILL_ASSESSMENT_COMPLETED",
      title: "Menyelesaikan Skill Assessment",
      detail: `Skor ${overallScore}/100 — Analisis Skill Gap diperbarui`,
      targetType: "SKILL_ASSESSMENT",
      targetId: attemptId,
      dedupeKey: `skill_assessment_completed:${attemptId}`,
      dedupeWindowSeconds: 0,
    });

    return NextResponse.json({
      success: true,
      alreadyCompleted: false,
      data: {
        attemptId: String(attemptId),
        careerPathId: String(attempt.career_path_id),
        skillResults,
        overallSummary: {
          totalCorrect,
          totalQuestions,
          overallScore,
          levelLabel: getLevelLabelForScore(overallScore),
        },
      },
    });
  } catch (error) {
    await conn.rollback().catch(() => {});
    console.error("Failed to complete Skill Assessment:", error);
    return fail("Gagal menyelesaikan assessment. Silakan coba kembali.", 500);
  } finally {
    conn.release();
  }
}
