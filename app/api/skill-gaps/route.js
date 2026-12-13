import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";
import { getSkillGap } from "@/lib/skill-assessment/rules";

const fail = (message, status) => NextResponse.json({ success: false, message }, { status });

export async function GET(request) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });
  if (auth.user.role !== "USER") return fail("Skill gap peserta hanya tersedia untuk akun peserta.", 403);
  const careerPathId = new URL(request.url).searchParams.get("careerPathId");
  if (!/^[1-9]\d*$/.test(careerPathId || "")) return fail("Career Path tidak valid.", 400);
  try {
    const [rows] = await pool.execute(
      `WITH ranked_assessments AS (
         SELECT r.skill_id,r.level,a.completed_at,
           ROW_NUMBER() OVER (PARTITION BY r.skill_id ORDER BY a.completed_at DESC,a.id DESC) rn
         FROM skill_assessment_results r JOIN skill_assessment_attempts a ON a.id=r.attempt_id
         WHERE a.user_id=? AND a.career_path_id=? AND a.status='COMPLETED'
       ), completed_module_levels AS (
         SELECT m.primary_skill_id skill_id,MAX(ps_module.target_level) module_level
         FROM module_progress mp
         JOIN enrollments e ON e.id=mp.enrollment_id AND e.user_id=?
         JOIN modules m ON m.id=mp.module_id AND m.class_id=mp.class_id
         JOIN classes c ON c.id=m.class_id AND c.id=e.class_id
         JOIN path_skills ps_module ON ps_module.career_path_id=m.career_path_id AND ps_module.skill_id=m.primary_skill_id
         WHERE mp.status='COMPLETED' AND c.career_path_id=?
         GROUP BY m.primary_skill_id
       )
       SELECT cp.id career_path_id,cp.slug path_slug,cp.name path_name,s.id skill_id,s.name skill_name,
         ps.target_level,ps.weight,ra.level assessment_level,ra.completed_at assessment_completed_at,
         cml.module_level
       FROM career_paths cp JOIN path_skills ps ON ps.career_path_id=cp.id
       JOIN skills s ON s.id=ps.skill_id
       LEFT JOIN ranked_assessments ra ON ra.skill_id=s.id AND ra.rn=1
       LEFT JOIN completed_module_levels cml ON cml.skill_id=s.id
       WHERE cp.id=? AND cp.is_active=1
         AND (EXISTS (SELECT 1 FROM skill_assessment_attempts own_attempt WHERE own_attempt.user_id=? AND own_attempt.career_path_id=cp.id)
           OR EXISTS (SELECT 1 FROM enrollments own_enrollment JOIN classes own_class ON own_class.id=own_enrollment.class_id WHERE own_enrollment.user_id=? AND own_class.career_path_id=cp.id))
      ORDER BY ps.skill_type,s.name`, [auth.user.userId, careerPathId, auth.user.userId, careerPathId, careerPathId, auth.user.userId, auth.user.userId]);
    if (!rows.length) return fail("Career Path tidak ditemukan atau belum memiliki skill.", 404);
    const skills = rows.map((row) => {
      const assessmentLevel = row.assessment_level == null ? 0 : Number(row.assessment_level);
      const moduleLevel = row.module_level == null ? 0 : Number(row.module_level);
      const effectiveLevel = Math.max(assessmentLevel, moduleLevel);
      const { gap, priority } = getSkillGap(Number(row.target_level), effectiveLevel, Number(row.weight));
      return { skillId: String(row.skill_id), skillName: row.skill_name, targetLevel: Number(row.target_level), assessmentLevel: row.assessment_level == null ? null : assessmentLevel, moduleLevel: row.module_level == null ? null : moduleLevel, effectiveLevel, assessmentCompletedAt: row.assessment_completed_at, gap, priority, status: row.assessment_level == null && row.module_level == null ? "NOT_ASSESSED" : gap === 0 ? "AT_TARGET" : "GAP" };
    });
    return NextResponse.json({ success: true, data: { careerPath: { id: String(rows[0].career_path_id), slug: rows[0].path_slug, name: rows[0].path_name }, skills } });
  } catch (error) {
    console.error("Failed to calculate Skill Gap:", error);
    return fail("Gagal menghitung skill gap.", 500);
  }
}
