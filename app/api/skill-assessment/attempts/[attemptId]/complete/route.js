import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";
import { getSkillLevel, QUESTIONS_PER_SKILL } from "@/lib/skill-assessment/rules";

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
    const [attempts] = await conn.execute("SELECT id,status,career_path_id FROM skill_assessment_attempts WHERE id=? AND user_id=? FOR UPDATE", [String(attemptId), auth.user.userId]);
    if (!attempts.length) { await conn.rollback(); return fail("Attempt tidak ditemukan.", 404); }
    const attempt = attempts[0];
    if (attempt.status === "COMPLETED") {
      const [results] = await conn.execute("SELECT skill_id,correct_count,total_count,level FROM skill_assessment_results WHERE attempt_id=?", [String(attemptId)]);
      await conn.commit();
      return NextResponse.json({ success: true, alreadyCompleted: true, data: results.map((row) => ({ skillId: String(row.skill_id), correctCount: Number(row.correct_count), totalCount: Number(row.total_count), score: (Number(row.correct_count) / Number(row.total_count)) * 100, level: Number(row.level) })) });
    }
    if (attempt.status !== "IN_PROGRESS") { await conn.rollback(); return fail("Attempt tidak dapat diselesaikan dalam status saat ini.", 409); }

    const [answers] = await conn.execute(
      `SELECT qs.skill_id, qs.skill_question_id, a.selected_option_id, os.is_correct
       FROM skill_assessment_question_snapshots qs
       JOIN skill_assessment_answers a ON a.attempt_id=qs.attempt_id AND a.skill_question_id=qs.skill_question_id
       LEFT JOIN skill_assessment_option_snapshots os
         ON os.attempt_id=a.attempt_id AND os.skill_question_id=a.skill_question_id AND os.source_option_id=a.selected_option_id
       WHERE qs.attempt_id=? ORDER BY qs.position FOR UPDATE`, [String(attemptId)]);
    if (answers.length !== QUESTIONS_PER_SKILL || answers.some((row) => row.selected_option_id === null || row.is_correct === null)) {
      await conn.rollback();
      return fail("Semua delapan soal harus dijawab sebelum assessment dapat diselesaikan.", 400);
    }
    const skillIds = [...new Set(answers.map((row) => String(row.skill_id)))];
    if (skillIds.length !== 1) { await conn.rollback(); return fail("Snapshot attempt memiliki struktur skill yang tidak valid.", 500); }
    const skillId = skillIds[0];
    const correctCount = answers.filter((row) => Number(row.is_correct) === 1).length;
    const { score, level } = getSkillLevel(correctCount, answers.length);
    for (const row of answers) {
      await conn.execute("UPDATE skill_assessment_answers SET is_correct=? WHERE attempt_id=? AND skill_question_id=?", [Number(row.is_correct) === 1 ? 1 : 0, String(attemptId), String(row.skill_question_id)]);
    }
    await conn.execute(
      "INSERT INTO skill_assessment_results (attempt_id,skill_id,career_path_id,level,correct_count,total_count) VALUES (?,?,?,?,?,?)",
      [String(attemptId), skillId, String(attempt.career_path_id), level, correctCount, QUESTIONS_PER_SKILL]);
    await conn.execute("UPDATE skill_assessment_attempts SET status='COMPLETED',completed_at=UTC_TIMESTAMP() WHERE id=? AND user_id=? AND status='IN_PROGRESS'", [String(attemptId), auth.user.userId]);
    await conn.commit();
    return NextResponse.json({ success: true, alreadyCompleted: false, data: [{ skillId, correctCount, totalCount: QUESTIONS_PER_SKILL, score, level }] });
  } catch (error) {
    await conn.rollback().catch(() => {});
    console.error("Failed to complete Skill Assessment:", error);
    return fail("Gagal menyelesaikan assessment. Silakan coba kembali.", 500);
  } finally { conn.release(); }
}
