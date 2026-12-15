import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";
import {
  ASSESSMENT_DURATION_MINUTES,
  getDeadlineFromStart,
  getLevelLabelForScore,
  toUtcDate,
} from "@/lib/skill-assessment/rules";

const idPattern = /^[1-9]\d*$/;
const fail = (message, status) => NextResponse.json({ success: false, message }, { status });

export async function GET(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });
  if (auth.user.role !== "USER") return fail("Assessment peserta hanya tersedia untuk akun peserta.", 403);
  const { attemptId } = await params;
  if (!idPattern.test(String(attemptId))) return fail("ID attempt tidak valid.", 400);

  try {
    const [attempts] = await pool.execute(
      `SELECT a.id, a.status, a.career_path_id, cp.slug career_path_slug, cp.name career_path_name, a.questions_per_skill,
              COUNT(DISTINCT qs.skill_id) skill_count,
              COUNT(DISTINCT qs.skill_question_id) total_questions,
              DATE_FORMAT(a.started_at,'%Y-%m-%d %H:%i:%s') started_at,
              DATE_FORMAT(a.deadline_at,'%Y-%m-%d %H:%i:%s') deadline_at,
              DATE_FORMAT(a.completed_at,'%Y-%m-%d %H:%i:%s') completed_at,
              TIMESTAMPDIFF(SECOND, a.started_at, COALESCE(a.completed_at, UTC_TIMESTAMP())) elapsed_seconds
       FROM skill_assessment_attempts a
       JOIN career_paths cp ON cp.id=a.career_path_id
       JOIN skill_assessment_question_snapshots qs ON qs.attempt_id=a.id
       WHERE a.id=? AND a.user_id=?
       GROUP BY a.id, a.status, a.career_path_id, cp.slug, cp.name, a.questions_per_skill, a.started_at, a.deadline_at, a.completed_at`,
      [String(attemptId), auth.user.userId]
    );
    if (!attempts.length) return fail("Attempt tidak ditemukan.", 404);
    const attempt = attempts[0];

    const [rows] = await pool.execute(
      `SELECT qs.skill_question_id question_id, qs.skill_id, s.name skill_name, qs.position, qs.question_text,
              ans.selected_option_id, os.source_option_id option_id, os.option_position, os.option_text
       FROM skill_assessment_question_snapshots qs
       JOIN skills s ON s.id=qs.skill_id
       JOIN skill_assessment_answers ans ON ans.attempt_id=qs.attempt_id AND ans.skill_question_id=qs.skill_question_id
       JOIN skill_assessment_option_snapshots os ON os.attempt_id=qs.attempt_id AND os.skill_question_id=qs.skill_question_id
       WHERE qs.attempt_id=?
       ORDER BY qs.position, os.option_position`,
      [String(attemptId)]
    );

    const byQuestion = new Map();
    for (const row of rows) {
      if (!byQuestion.has(String(row.question_id))) {
        byQuestion.set(String(row.question_id), {
          id: String(row.question_id),
          skillId: String(row.skill_id),
          skillName: row.skill_name,
          position: Number(row.position),
          text: row.question_text,
          selectedOptionId: row.selected_option_id == null ? null : String(row.selected_option_id),
          options: [],
        });
      }
      byQuestion.get(String(row.question_id)).options.push({ id: String(row.option_id), text: row.option_text });
    }

    const expectedTotal = Number(attempt.questions_per_skill) * Number(attempt.skill_count);
    if (
      byQuestion.size === 0 ||
      byQuestion.size !== expectedTotal ||
      [...byQuestion.values()].some((question) => question.options.length !== 4)
    ) {
      return fail("Snapshot assessment tidak lengkap. Hubungi pengelola.", 500);
    }

    let skillResults = null;
    let overallSummary = null;
    let result = null;
    if (attempt.status === "COMPLETED") {
      const [results] = await pool.execute(
        `SELECT r.skill_id, s.name skill_name, r.correct_count, r.total_count, r.level
         FROM skill_assessment_results r
         JOIN skills s ON s.id=r.skill_id
         WHERE r.attempt_id=?
         ORDER BY r.skill_id ASC`,
        [String(attemptId)]
      );
      if (!results.length) return fail("Hasil assessment tidak tersedia.", 500);

      skillResults = results.map((row) => {
        const correctCount = Number(row.correct_count);
        const totalCount = Number(row.total_count);
        const score = (correctCount / totalCount) * 100;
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
      const totalCount = skillResults.reduce((acc, item) => acc + item.totalCount, 0);
      const overallScore = totalCount > 0 ? Math.round((totalCorrect / totalCount) * 100) : 0;
      overallSummary = {
        totalCorrect,
        totalQuestions: totalCount,
        overallScore,
        levelLabel: getLevelLabelForScore(overallScore),
      };
      result = skillResults.length === 1 ? skillResults[0] : null;
    }

    const startedAtIso = toUtcDate(attempt.started_at)?.toISOString() ?? null;
    const deadlineAtIso = (toUtcDate(attempt.deadline_at) || getDeadlineFromStart(attempt.started_at))?.toISOString() ?? null;
    const completedAtIso = toUtcDate(attempt.completed_at)?.toISOString() ?? null;

    const questions = [...byQuestion.values()];
    return NextResponse.json({
      success: true,
      data: {
        attemptId: String(attempt.id),
        status: attempt.status,
        careerPathId: String(attempt.career_path_id),
        careerPathSlug: attempt.career_path_slug,
        careerPathName: attempt.career_path_name,
        skillId: attempt.skill_count === 1 ? questions[0]?.skillId ?? null : null,
        skillName: attempt.skill_count === 1 ? questions[0]?.skillName ?? null : null,
        skillCount: Number(attempt.skill_count),
        questionsPerSkill: Number(attempt.questions_per_skill),
        totalQuestions: Number(attempt.total_questions),
        durationMinutes: ASSESSMENT_DURATION_MINUTES,
        elapsedSeconds: Math.max(0, Number(attempt.elapsed_seconds || 0)),
        startedAt: startedAtIso,
        deadlineAt: deadlineAtIso,
        completedAt: completedAtIso,
        questions,
        skillResults,
        overallSummary,
        result,
      },
    });
  } catch (error) {
    console.error("Failed to read Skill Assessment attempt:", error);
    return fail("Gagal memuat assessment.", 500);
  }
}
