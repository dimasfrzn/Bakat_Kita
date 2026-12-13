import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";
import { getCooldownUntil, isCooldownActive, QUESTIONS_PER_SKILL } from "@/lib/skill-assessment/rules";

function invalidId(value) { return typeof value !== "string" && typeof value !== "number" || !/^[1-9]\d*$/.test(String(value)); }
function response(message, status) { return NextResponse.json({ success: false, message }, { status }); }

export async function POST(request) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });
  if (auth.user.role !== "USER") return response("Assessment peserta hanya tersedia untuk akun peserta.", 403);

  let body;
  try { body = await request.json(); } catch { return response("Body request tidak valid.", 400); }
  if (invalidId(body?.careerPathId) || invalidId(body?.skillId)) return response("Career Path atau skill tidak valid.", 400);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [users] = await conn.execute("SELECT id FROM users WHERE id=? AND status='ACTIVE' AND deleted_at IS NULL FOR UPDATE", [auth.user.userId]);
    if (!users.length) { await conn.rollback(); return response("Akun tidak aktif atau tidak ditemukan.", 401); }

    const [pathSkills] = await conn.execute(
      `SELECT cp.id career_path_id, cp.name career_path_name, s.id skill_id, s.name skill_name
       FROM career_paths cp JOIN path_skills ps ON ps.career_path_id=cp.id JOIN skills s ON s.id=ps.skill_id
       WHERE cp.id=? AND cp.is_active=1 AND s.id=?`, [String(body.careerPathId), String(body.skillId)]);
    if (!pathSkills.length) { await conn.rollback(); return response("Skill tidak terdaftar pada Career Path aktif.", 404); }

    const [open] = await conn.execute("SELECT id FROM skill_assessment_attempts WHERE user_id=? AND career_path_id=? AND status='IN_PROGRESS' LIMIT 1 FOR UPDATE", [auth.user.userId, String(body.careerPathId)]);
    if (open.length) {
      const [snapshots] = await conn.execute("SELECT DISTINCT skill_id FROM skill_assessment_question_snapshots WHERE attempt_id=?", [open[0].id]);
      if (snapshots.length === 1 && String(snapshots[0].skill_id) === String(body.skillId)) {
        await conn.commit();
        return NextResponse.json({ success: true, resumed: true, data: { attemptId: String(open[0].id) } });
      }
      await conn.rollback();
      return response("Selesaikan atau lanjutkan assessment yang sedang berjalan pada Career Path ini terlebih dahulu.", 409);
    }

    const [last] = await conn.execute(
      `SELECT DATE_FORMAT(saa.completed_at,'%Y-%m-%d %H:%i:%s') completed_at FROM skill_assessment_results sar
       JOIN skill_assessment_attempts saa ON saa.id=sar.attempt_id
       WHERE saa.user_id=? AND saa.career_path_id=? AND sar.skill_id=? AND saa.status='COMPLETED'
       ORDER BY saa.completed_at DESC LIMIT 1 FOR UPDATE`, [auth.user.userId, String(body.careerPathId), String(body.skillId)]);
    if (last.length && isCooldownActive(last[0].completed_at)) {
      const availableAt = getCooldownUntil(last[0].completed_at);
      await conn.rollback();
      return NextResponse.json({ success: false, code: "RETAKE_COOLDOWN", message: "Assessment skill ini dapat diulang setelah masa jeda selesai.", availableAt: availableAt.toISOString() }, { status: 429 });
    }

    const [questionRows] = await conn.execute(
      `SELECT q.id question_id, q.question_text, o.id option_id, o.option_text, o.position option_position, o.is_correct
       FROM skill_questions q JOIN skill_question_options o ON o.skill_question_id=q.id
       WHERE q.skill_id=? AND q.is_active=1 ORDER BY q.id, o.position, o.id`, [String(body.skillId)]);
    const byQuestion = new Map();
    for (const row of questionRows) {
      if (!byQuestion.has(String(row.question_id))) byQuestion.set(String(row.question_id), { id: row.question_id, text: row.question_text, options: [] });
      byQuestion.get(String(row.question_id)).options.push({ id: row.option_id, text: row.option_text, correct: Number(row.is_correct) === 1 });
    }
    const validQuestions = [...byQuestion.values()].filter((question) => question.options.length === 4 && question.options.filter((option) => option.correct).length === 1);
    if (validQuestions.length < QUESTIONS_PER_SKILL) {
      await conn.rollback();
      return response("Bank soal skill ini belum memiliki delapan soal aktif dengan empat opsi dan satu kunci yang valid.", 409);
    }
    const selected = validQuestions.slice(0, QUESTIONS_PER_SKILL);

    const [created] = await conn.execute("INSERT INTO skill_assessment_attempts (user_id, career_path_id, questions_per_skill, started_at) VALUES (?, ?, ?, UTC_TIMESTAMP())", [auth.user.userId, String(body.careerPathId), QUESTIONS_PER_SKILL]);
    const attemptId = created.insertId;
    for (const [questionIndex, question] of selected.entries()) {
      const position = questionIndex + 1;
      await conn.execute(
        "INSERT INTO skill_assessment_question_snapshots (attempt_id, career_path_id, skill_id, skill_question_id, position, question_text) VALUES (?, ?, ?, ?, ?, ?)",
        [attemptId, String(body.careerPathId), String(body.skillId), question.id, position, question.text]);
      await conn.execute("INSERT INTO skill_assessment_answers (attempt_id, skill_question_id, position) VALUES (?, ?, ?)", [attemptId, question.id, position]);
      for (const [optionIndex, option] of question.options.entries()) {
        await conn.execute(
          "INSERT INTO skill_assessment_option_snapshots (attempt_id, skill_question_id, option_position, source_option_id, option_text, is_correct) VALUES (?, ?, ?, ?, ?, ?)",
          [attemptId, question.id, optionIndex + 1, option.id, option.text, option.correct ? 1 : 0]);
      }
    }
    await conn.commit();
    return NextResponse.json({ success: true, resumed: false, data: { attemptId: String(attemptId), status: "IN_PROGRESS", totalQuestions: selected.length, careerPath: pathSkills[0].career_path_name, skill: pathSkills[0].skill_name } }, { status: 201 });
  } catch (error) {
    await conn.rollback().catch(() => {});
    if (error.code === "ER_DUP_ENTRY") return response("Assessment lain pada Career Path ini sedang berjalan. Muat ulang status assessment.", 409);
    console.error("Failed to create Skill Assessment attempt:", error);
    return response("Gagal memulai assessment. Silakan coba kembali.", 500);
  } finally { conn.release(); }
}
