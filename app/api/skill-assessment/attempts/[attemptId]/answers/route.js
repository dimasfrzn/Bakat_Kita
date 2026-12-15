import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";

const idPattern = /^[1-9]\d*$/;
const fail = (message, status) => NextResponse.json({ success: false, message }, { status });

export async function PATCH(request, { params }) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });
  if (auth.user.role !== "USER") return fail("Assessment peserta hanya tersedia untuk akun peserta.", 403);
  const { attemptId } = await params;
  if (!idPattern.test(String(attemptId))) return fail("ID attempt tidak valid.", 400);
  let body;
  try { body = await request.json(); } catch { return fail("Body request tidak valid.", 400); }
  if (!Array.isArray(body?.answers) || body.answers.length < 1 || body.answers.length > 25) return fail("Jawaban harus berisi 1–25 item.", 400);
  const seen = new Set();
  for (const answer of body.answers) {
    if (!answer || !idPattern.test(String(answer.questionId)) || !idPattern.test(String(answer.optionId)) || seen.has(String(answer.questionId))) return fail("Setiap jawaban harus memiliki pasangan soal dan opsi unik yang valid.", 400);
    seen.add(String(answer.questionId));
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [attempts] = await conn.execute("SELECT id,status FROM skill_assessment_attempts WHERE id=? AND user_id=? FOR UPDATE", [String(attemptId), auth.user.userId]);
    if (!attempts.length) { await conn.rollback(); return fail("Attempt tidak ditemukan.", 404); }
    if (attempts[0].status !== "IN_PROGRESS") { await conn.rollback(); return fail("Assessment sudah selesai dan jawabannya tidak dapat diubah.", 409); }

    for (const answer of body.answers) {
      const [options] = await conn.execute(
        `SELECT 1 FROM skill_assessment_option_snapshots
         WHERE attempt_id=? AND skill_question_id=? AND source_option_id=?`, [String(attemptId), String(answer.questionId), String(answer.optionId)]);
      if (!options.length) { await conn.rollback(); return fail("Opsi tidak tersedia pada pertanyaan attempt ini.", 400); }
    }
    for (const answer of body.answers) {
      await conn.execute(
        `UPDATE skill_assessment_answers SET selected_option_id=?, answered_at=UTC_TIMESTAMP(), is_correct=NULL
         WHERE attempt_id=? AND skill_question_id=?`, [String(answer.optionId), String(attemptId), String(answer.questionId)]);
    }
    await conn.commit();
    return NextResponse.json({ success: true, saved: body.answers.length });
  } catch (error) {
    await conn.rollback().catch(() => {});
    console.error("Failed to save Skill Assessment answers:", error);
    return fail("Gagal menyimpan jawaban. Coba kembali.", 500);
  } finally { conn.release(); }
}
