import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";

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
      `SELECT a.id, a.status, a.career_path_id, cp.name career_path_name,
              MAX(qs.skill_id) skill_id, MAX(s.name) skill_name, COUNT(DISTINCT qs.skill_question_id) total_questions,
              DATE_FORMAT(a.started_at,'%Y-%m-%d %H:%i:%s') started_at,
              DATE_FORMAT(a.completed_at,'%Y-%m-%d %H:%i:%s') completed_at
       FROM skill_assessment_attempts a
       JOIN career_paths cp ON cp.id=a.career_path_id
       JOIN skill_assessment_question_snapshots qs ON qs.attempt_id=a.id
       JOIN skills s ON s.id=qs.skill_id
       WHERE a.id=? AND a.user_id=?
       GROUP BY a.id, a.status, a.career_path_id, cp.name, a.started_at, a.completed_at`, [String(attemptId), auth.user.userId]);
    if (!attempts.length) return fail("Attempt tidak ditemukan.", 404);
    const attempt = attempts[0];
    const [rows] = await pool.execute(
      `SELECT qs.skill_question_id question_id, qs.position, qs.question_text,
              ans.selected_option_id, os.source_option_id option_id, os.option_position, os.option_text
       FROM skill_assessment_question_snapshots qs
       JOIN skill_assessment_answers ans ON ans.attempt_id=qs.attempt_id AND ans.skill_question_id=qs.skill_question_id
       JOIN skill_assessment_option_snapshots os ON os.attempt_id=qs.attempt_id AND os.skill_question_id=qs.skill_question_id
       WHERE qs.attempt_id=? ORDER BY qs.position, os.option_position`, [String(attemptId)]);
    const byQuestion = new Map();
    for (const row of rows) {
      if (!byQuestion.has(String(row.question_id))) byQuestion.set(String(row.question_id), { id: String(row.question_id), position: Number(row.position), text: row.question_text, selectedOptionId: row.selected_option_id == null ? null : String(row.selected_option_id), options: [] });
      byQuestion.get(String(row.question_id)).options.push({ id: String(row.option_id), text: row.option_text });
    }
    if (byQuestion.size !== 8 || [...byQuestion.values()].some((question) => question.options.length !== 4)) return fail("Snapshot assessment tidak lengkap. Hubungi pengelola.", 500);
    let result = null;
    if (attempt.status === "COMPLETED") {
      const [results] = await pool.execute("SELECT correct_count, total_count, level FROM skill_assessment_results WHERE attempt_id=? AND skill_id=?", [String(attemptId), String(attempt.skill_id)]);
      if (!results.length) return fail("Hasil assessment tidak tersedia.", 500);
      const correctCount = Number(results[0].correct_count);
      result = { correctCount, totalCount: Number(results[0].total_count), score: (correctCount / Number(results[0].total_count)) * 100, level: Number(results[0].level) };
    }
    return NextResponse.json({ success: true, data: { attemptId: String(attempt.id), status: attempt.status, careerPathId: String(attempt.career_path_id), careerPathName: attempt.career_path_name, skillId: String(attempt.skill_id), skillName: attempt.skill_name, totalQuestions: Number(attempt.total_questions), startedAt: attempt.started_at, completedAt: attempt.completed_at, questions: [...byQuestion.values()], result } });
  } catch (error) {
    console.error("Failed to read Skill Assessment attempt:", error);
    return fail("Gagal memuat assessment.", 500);
  }
}
