import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";
import { getCooldownUntil, getLevelLabelForScore, isCooldownActive } from "@/lib/skill-assessment/rules";

const fail = (message, status) => NextResponse.json({ success: false, message }, { status });

export async function GET(request) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });
  if (auth.user.role !== "USER") return fail("Assessment peserta hanya tersedia untuk akun peserta.", 403);

  const { searchParams } = new URL(request.url);
  const careerPathId = searchParams.get("careerPathId");
  const skillId = searchParams.get("skillId");
  if (!/^[1-9]\d*$/.test(careerPathId || "")) return fail("Career Path tidak valid.", 400);
  if (skillId && !/^[1-9]\d*$/.test(skillId)) return fail("Skill tidak valid.", 400);

  try {
    if (skillId) {
      const [mapping] = await pool.execute(
        "SELECT 1 FROM path_skills WHERE career_path_id=? AND skill_id=?",
        [careerPathId, skillId]
      );
      if (!mapping.length) return fail("Skill tidak terdaftar pada Career Path.", 404);
    } else {
      const [cp] = await pool.execute("SELECT 1 FROM career_paths WHERE id=? AND is_active=1", [careerPathId]);
      if (!cp.length) return fail("Career Path tidak ditemukan.", 404);
    }

    const [open] = await pool.execute(
      `SELECT a.id, COUNT(DISTINCT qs.skill_question_id) total_questions, MAX(qs.skill_id) skill_id, MAX(s.name) skill_name,
              COUNT(DISTINCT qs.skill_id) skill_count
       FROM skill_assessment_attempts a
       LEFT JOIN skill_assessment_question_snapshots qs ON qs.attempt_id=a.id
       LEFT JOIN skills s ON s.id=qs.skill_id
       WHERE a.user_id=? AND a.career_path_id=? AND a.status='IN_PROGRESS'
       GROUP BY a.id
       LIMIT 1`,
      [auth.user.userId, careerPathId]
    );
    const openAttempt = open.length
      ? {
          attemptId: String(open[0].id),
          totalQuestions: Number(open[0].total_questions || 0),
          skillCount: Number(open[0].skill_count || 0),
          skillId: Number(open[0].skill_count) === 1 && open[0].skill_id != null ? String(open[0].skill_id) : null,
          skillName: Number(open[0].skill_count) === 1 ? open[0].skill_name : null,
        }
      : null;

    if (skillId) {
      const [last] = await pool.execute(
        `SELECT a.id, DATE_FORMAT(a.completed_at,'%Y-%m-%d %H:%i:%s') completed_at, r.correct_count, r.total_count, r.level
         FROM skill_assessment_results r
         JOIN skill_assessment_attempts a ON a.id=r.attempt_id
         WHERE a.user_id=? AND a.career_path_id=? AND r.skill_id=? AND a.status='COMPLETED'
         ORDER BY a.completed_at DESC, a.id DESC LIMIT 1`,
        [auth.user.userId, careerPathId, skillId]
      );
      const result = last[0]
        ? (() => {
            const score = (Number(last[0].correct_count) / Number(last[0].total_count)) * 100;
            return {
              attemptId: String(last[0].id),
              correctCount: Number(last[0].correct_count),
              totalCount: Number(last[0].total_count),
              score,
              level: Number(last[0].level),
              levelLabel: getLevelLabelForScore(score),
              completedAt: last[0].completed_at,
            };
          })()
        : null;
      const active = result ? isCooldownActive(result.completedAt) : false;
      const availableAt = active ? getCooldownUntil(result.completedAt) : null;
      return NextResponse.json({
        success: true,
        data: { openAttempt, latestResult: result, cooldown: active, availableAt: availableAt?.toISOString() ?? null },
      });
    }

    const [lastCompleted] = await pool.execute(
      `SELECT a.id, DATE_FORMAT(a.completed_at,'%Y-%m-%d %H:%i:%s') completed_at
       FROM skill_assessment_attempts a
       WHERE a.user_id=? AND a.career_path_id=? AND a.status='COMPLETED'
       ORDER BY a.completed_at DESC, a.id DESC LIMIT 1`,
      [auth.user.userId, careerPathId]
    );

    let latestResults = [];
    let latestAttemptId = null;
    let latestCompletedAt = null;
    if (lastCompleted.length) {
      latestAttemptId = String(lastCompleted[0].id);
      latestCompletedAt = lastCompleted[0].completed_at;
      const [rows] = await pool.execute(
        `SELECT r.skill_id, s.name skill_name, r.correct_count, r.total_count, r.level
         FROM skill_assessment_results r
         JOIN skills s ON s.id=r.skill_id
         WHERE r.attempt_id=?
         ORDER BY r.skill_id ASC`,
        [latestAttemptId]
      );
      latestResults = rows.map((row) => {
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
    }

    const active = latestCompletedAt ? isCooldownActive(latestCompletedAt) : false;
    const availableAt = active ? getCooldownUntil(latestCompletedAt) : null;
    return NextResponse.json({
      success: true,
      data: {
        openAttempt,
        latestAttemptId,
        latestCompletedAt,
        latestResults,
        cooldown: active,
        availableAt: availableAt?.toISOString() ?? null,
      },
    });
  } catch (error) {
    console.error("Failed to read Skill Assessment status:", error);
    return fail("Gagal memuat status assessment.", 500);
  }
}
