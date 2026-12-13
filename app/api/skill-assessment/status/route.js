import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";
import { getCooldownUntil, isCooldownActive } from "@/lib/skill-assessment/rules";

const fail = (message, status) => NextResponse.json({ success: false, message }, { status });

export async function GET(request) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });
  if (auth.user.role !== "USER") return fail("Assessment peserta hanya tersedia untuk akun peserta.", 403);
  const { searchParams } = new URL(request.url);
  const careerPathId = searchParams.get("careerPathId");
  const skillId = searchParams.get("skillId");
  if (!/^[1-9]\d*$/.test(careerPathId || "") || !/^[1-9]\d*$/.test(skillId || "")) return fail("Career Path atau skill tidak valid.", 400);
  try {
    const [mapping] = await pool.execute("SELECT 1 FROM path_skills WHERE career_path_id=? AND skill_id=?", [careerPathId, skillId]);
    if (!mapping.length) return fail("Skill tidak terdaftar pada Career Path.", 404);
    const [open] = await pool.execute(
      `SELECT a.id, qs.skill_id, MAX(s.name) skill_name FROM skill_assessment_attempts a
       LEFT JOIN skill_assessment_question_snapshots qs ON qs.attempt_id=a.id
       LEFT JOIN skills s ON s.id=qs.skill_id
       WHERE a.user_id=? AND a.career_path_id=? AND a.status='IN_PROGRESS'
       GROUP BY a.id, qs.skill_id LIMIT 2`, [auth.user.userId, careerPathId]);
    const openAttempt = open.length ? { attemptId: String(open[0].id), skillId: open[0].skill_id == null ? null : String(open[0].skill_id), skillName: open[0].skill_name } : null;
    const [last] = await pool.execute(
      `SELECT a.id,DATE_FORMAT(a.completed_at,'%Y-%m-%d %H:%i:%s') completed_at,r.correct_count,r.total_count,r.level
       FROM skill_assessment_results r JOIN skill_assessment_attempts a ON a.id=r.attempt_id
       WHERE a.user_id=? AND a.career_path_id=? AND r.skill_id=? AND a.status='COMPLETED'
       ORDER BY a.completed_at DESC LIMIT 1`, [auth.user.userId, careerPathId, skillId]);
    const result = last[0] ? { attemptId: String(last[0].id), correctCount: Number(last[0].correct_count), totalCount: Number(last[0].total_count), score: Number(last[0].correct_count) / Number(last[0].total_count) * 100, level: Number(last[0].level), completedAt: last[0].completed_at } : null;
    const active = result ? isCooldownActive(result.completedAt) : false;
    const availableAt = active ? getCooldownUntil(result.completedAt) : null;
    return NextResponse.json({ success: true, data: { openAttempt, latestResult: result, cooldown: active, availableAt: availableAt?.toISOString() ?? null } });
  } catch (error) {
    console.error("Failed to read Skill Assessment status:", error);
    return fail("Gagal memuat status assessment.", 500);
  }
}
