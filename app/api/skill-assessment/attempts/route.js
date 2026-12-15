import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";
import { ASSESSMENT_DURATION_MINUTES, getCooldownUntil, isCooldownActive, pickRandomQuestions, QUESTIONS_PER_SKILL } from "@/lib/skill-assessment/rules";
import { CAREER_ECOSYSTEM_READY_SQL } from "@/lib/career/readiness-service";
import { recordUserActivity } from "@/lib/activity/log-activity";

function invalidId(value) {
  return (typeof value !== "string" && typeof value !== "number") || !/^[1-9]\d*$/.test(String(value));
}

function response(message, status) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function POST(request) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });
  if (auth.user.role !== "USER") return response("Assessment peserta hanya tersedia untuk akun peserta.", 403);

  let body;
  try {
    body = await request.json();
  } catch {
    return response("Body request tidak valid.", 400);
  }
  if (invalidId(body?.careerPathId)) return response("Career Path tidak valid.", 400);
  if (body?.skillId !== undefined && body?.skillId !== null && invalidId(body.skillId)) {
    return response("Skill tidak valid.", 400);
  }

  const careerPathId = String(body.careerPathId);
  const requestedSkillId = body?.skillId ? String(body.skillId) : null;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [users] = await conn.execute(
      "SELECT id FROM users WHERE id=? AND status IN ('ACTIVE','UNVERIFIED') AND deleted_at IS NULL FOR UPDATE",
      [auth.user.userId]
    );
    if (!users.length) {
      await conn.rollback();
      return response("Akun tidak aktif atau tidak ditemukan.", 401);
    }

    const [pathSkills] = await conn.execute(
      `SELECT cp.id career_path_id, cp.name career_path_name, s.id skill_id, s.name skill_name
       FROM career_paths cp
       JOIN path_skills ps ON ps.career_path_id=cp.id
       JOIN skills s ON s.id=ps.skill_id
       WHERE cp.id=? AND ${CAREER_ECOSYSTEM_READY_SQL} ${requestedSkillId ? "AND s.id=?" : ""}
       ORDER BY CASE ps.skill_type WHEN 'CORE' THEN 0 WHEN 'SUPPORT' THEN 1 ELSE 2 END, s.id ASC`,
      requestedSkillId ? [careerPathId, requestedSkillId] : [careerPathId]
    );
    if (!pathSkills.length) {
      await conn.rollback();
      return response("Career Path aktif atau skill tidak ditemukan.", 404);
    }

    const [open] = await conn.execute(
      "SELECT id FROM skill_assessment_attempts WHERE user_id=? AND career_path_id=? AND status='IN_PROGRESS' LIMIT 1 FOR UPDATE",
      [auth.user.userId, careerPathId]
    );
    if (open.length) {
      const [snapshots] = await conn.execute(
        "SELECT COUNT(*) AS total_questions FROM skill_assessment_question_snapshots WHERE attempt_id=?",
        [open[0].id]
      );
      await conn.commit();
      return NextResponse.json({
        success: true,
        resumed: true,
        data: {
          attemptId: String(open[0].id),
          status: "IN_PROGRESS",
          totalQuestions: Number(snapshots[0]?.total_questions || 0),
        },
      });
    }

    const skillIds = pathSkills.map((row) => String(row.skill_id));
    const skillPlaceholders = skillIds.map(() => "?").join(",");

    const [last] = await conn.execute(
      `SELECT DATE_FORMAT(MAX(saa.completed_at),'%Y-%m-%d %H:%i:%s') completed_at
       FROM skill_assessment_results sar
       JOIN skill_assessment_attempts saa ON saa.id=sar.attempt_id
       WHERE saa.user_id=? AND saa.career_path_id=? AND sar.skill_id IN (${skillPlaceholders}) AND saa.status='COMPLETED'`,
      [auth.user.userId, careerPathId, ...skillIds]
    );
    if (last[0]?.completed_at && isCooldownActive(last[0].completed_at)) {
      const availableAt = getCooldownUntil(last[0].completed_at);
      await conn.rollback();
      return NextResponse.json(
        {
          success: false,
          code: "RETAKE_COOLDOWN",
          message: "Assessment pada Career Path ini dapat diulang setelah masa jeda selesai.",
          availableAt: availableAt.toISOString(),
        },
        { status: 429 }
      );
    }

    const [questionRows] = await conn.execute(
      `SELECT q.id question_id, q.skill_id, q.context_career_path_id, q.question_text, q.weight, o.id option_id, o.option_text, o.position option_position, o.is_correct
       FROM skill_questions q
       JOIN skill_question_options o ON o.skill_question_id=q.id
       WHERE q.skill_id IN (${skillPlaceholders})
         AND q.is_active=1
         AND (q.context_career_path_id IS NULL OR q.context_career_path_id = ?)
       ORDER BY q.skill_id, q.id, o.position, o.id`,
      [...skillIds, careerPathId]
    );

    const bySkill = new Map();
    for (const skillId of skillIds) bySkill.set(skillId, new Map());
    for (const row of questionRows) {
      const sId = String(row.skill_id);
      const qMap = bySkill.get(sId);
      if (!qMap) continue;
      if (!qMap.has(String(row.question_id))) {
        qMap.set(String(row.question_id), {
          id: row.question_id,
          skillId: sId,
          contextCareerPathId:
            row.context_career_path_id === null || row.context_career_path_id === undefined
              ? null
              : Number(row.context_career_path_id),
          text: row.question_text,
          weight: Math.max(1, Number(row.weight || 1)),
          options: [],
        });
      }
      qMap.get(String(row.question_id)).options.push({
        id: row.option_id,
        text: row.option_text,
        correct: Number(row.is_correct) === 1,
      });
    }

    const selectedQuestions = [];
    for (const ps of pathSkills) {
      const sId = String(ps.skill_id);
      const validQuestions = [...(bySkill.get(sId)?.values() || [])].filter(
        (question) => question.options.length === 4 && question.options.filter((option) => option.correct).length === 1
      );
      if (validQuestions.length < QUESTIONS_PER_SKILL) {
        await conn.rollback();
        return response(`Bank soal untuk kompetensi ${ps.skill_name} belum memiliki minimal ${QUESTIONS_PER_SKILL} soal aktif yang valid.`, 409);
      }
      const contextSpecific = validQuestions.filter(
        (q) => q.contextCareerPathId === Number(careerPathId)
      );
      const genericPool = validQuestions.filter((q) => q.contextCareerPathId === null);
      const pickedSpecific = pickRandomQuestions(
        contextSpecific,
        Math.min(QUESTIONS_PER_SKILL, contextSpecific.length)
      );
      const neededGeneric = QUESTIONS_PER_SKILL - pickedSpecific.length;
      const pickedGeneric =
        neededGeneric > 0 ? pickRandomQuestions(genericPool, Math.min(neededGeneric, genericPool.length)) : [];
      selectedQuestions.push(...pickedSpecific, ...pickedGeneric);
    }

    const [created] = await conn.execute(
      "INSERT INTO skill_assessment_attempts (user_id, career_path_id, questions_per_skill, started_at, deadline_at) VALUES (?, ?, ?, UTC_TIMESTAMP(), DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? MINUTE))",
      [auth.user.userId, careerPathId, QUESTIONS_PER_SKILL, ASSESSMENT_DURATION_MINUTES]
    );
    const attemptId = created.insertId;

    for (const [questionIndex, question] of selectedQuestions.entries()) {
      const position = questionIndex + 1;
      await conn.execute(
        "INSERT INTO skill_assessment_question_snapshots (attempt_id, career_path_id, skill_id, skill_question_id, position, question_text, weight) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [attemptId, careerPathId, question.skillId, question.id, position, question.text, question.weight]
      );
      await conn.execute(
        "INSERT INTO skill_assessment_answers (attempt_id, skill_question_id, position) VALUES (?, ?, ?)",
        [attemptId, question.id, position]
      );
      for (const [optionIndex, option] of question.options.entries()) {
        await conn.execute(
          "INSERT INTO skill_assessment_option_snapshots (attempt_id, skill_question_id, option_position, source_option_id, option_text, is_correct) VALUES (?, ?, ?, ?, ?, ?)",
          [attemptId, question.id, optionIndex + 1, option.id, option.text, option.correct ? 1 : 0]
        );
      }
    }

    await conn.commit();
    await recordUserActivity({
      userId: auth.user.userId,
      activityType: "SKILL_ASSESSMENT_STARTED",
      title: "Memulai Skill Assessment",
      detail: `${pathSkills[0].career_path_name}`,
      targetType: "SKILL_ASSESSMENT",
      targetId: attemptId,
      dedupeKey: `skill_assessment_started:${attemptId}`,
      dedupeWindowSeconds: 0,
    });
    return NextResponse.json(
      {
        success: true,
        resumed: false,
        data: {
          attemptId: String(attemptId),
          status: "IN_PROGRESS",
          totalQuestions: selectedQuestions.length,
          questionsPerSkill: QUESTIONS_PER_SKILL,
          skillCount: pathSkills.length,
          careerPath: pathSkills[0].career_path_name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    await conn.rollback().catch(() => {});
    if (error.code === "ER_DUP_ENTRY") {
      return response("Assessment lain pada Career Path ini sedang berjalan. Muat ulang status assessment.", 409);
    }
    console.error("Failed to create Skill Assessment attempt:", error);
    return response("Gagal memulai assessment. Silakan coba kembali.", 500);
  } finally {
    conn.release();
  }
}
