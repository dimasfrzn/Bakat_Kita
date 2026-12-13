import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";

const fail = (message, status) => NextResponse.json({ success: false, message }, { status });

export async function GET(request) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });
  if (auth.user.role !== "USER") return fail("Roadmap peserta hanya tersedia untuk akun peserta.", 403);
  const requestedPathId = new URL(request.url).searchParams.get("careerPathId");
  if (requestedPathId && !/^[1-9]\d*$/.test(requestedPathId)) return fail("Career Path tidak valid.", 400);
  try {
    const [enrollments] = await pool.execute(
      `SELECT e.id enrollment_id,e.class_id,cp.id career_path_id,cp.slug,cp.name,
              r.id roadmap_id,r.status roadmap_status,r.assessment_attempt_id
       FROM enrollments e JOIN classes c ON c.id=e.class_id
       JOIN career_paths cp ON cp.id=c.career_path_id
       LEFT JOIN roadmaps r ON r.enrollment_id=e.id AND r.status='ACTIVE'
       WHERE e.user_id=? AND e.status='ACTIVE' AND (? IS NULL OR cp.id=?)
       ORDER BY e.enrolled_at DESC LIMIT 1`, [auth.user.userId, requestedPathId, requestedPathId]);
    if (!enrollments.length) return fail("Roadmap memerlukan assessment seluruh skill dan enrollment aktif.", 409);
    const enrollment = enrollments[0];
    const [skillCounts] = await pool.execute(
      `SELECT
         (SELECT COUNT(*) FROM path_skills WHERE career_path_id=?) required_count,
         (SELECT COUNT(DISTINCT r.skill_id) FROM skill_assessment_results r
          JOIN skill_assessment_attempts a ON a.id=r.attempt_id
          JOIN path_skills ps ON ps.career_path_id=a.career_path_id AND ps.skill_id=r.skill_id
          WHERE a.user_id=? AND a.career_path_id=? AND a.status='COMPLETED') completed_count`,
      [String(enrollment.career_path_id), auth.user.userId, String(enrollment.career_path_id)]);
    if (Number(skillCounts[0].completed_count) !== Number(skillCounts[0].required_count)) return fail("Roadmap tidak dapat dibuka karena assessment skill path ini belum lengkap.", 409);
    if (!enrollment.roadmap_id) return fail("Enrollment aktif belum memiliki roadmap.", 409);
    const [items] = await pool.execute(
      `SELECT ri.id roadmap_item_id,ri.position,ri.gap,ri.priority,ri.mastered,
              m.id module_id,m.position module_position,m.title module_title,m.summary,module_progress.status progress_status,
              module_progress.is_mastered progress_mastered,module_progress.completed_at,
              s.id skill_id,s.name skill_name
       FROM roadmap_items ri JOIN modules m ON m.id=ri.module_id AND m.class_id=ri.class_id
       JOIN module_progress ON module_progress.module_id=m.id AND module_progress.enrollment_id=?
       JOIN skills s ON s.id=m.primary_skill_id
       WHERE ri.roadmap_id=? ORDER BY ri.position`, [String(enrollment.enrollment_id), String(enrollment.roadmap_id)]);
    const modules = [];
    for (const item of items) {
      const [materials] = await pool.execute("SELECT id,title,material_type,content_text,external_url,position FROM materials WHERE module_id=? ORDER BY position,id", [String(item.module_id)]);
      modules.push({ id: String(item.module_id), title: item.module_title, summary: item.summary, skill: { id: String(item.skill_id), name: item.skill_name }, position: Number(item.position), modulePosition: Number(item.module_position), gap: Number(item.gap), priority: Number(item.priority), mastered: Boolean(item.mastered), progress: { status: item.progress_status, mastered: Boolean(item.progress_mastered), completedAt: item.completed_at }, materials: materials.map((material) => ({ id: String(material.id), title: material.title, type: material.material_type, content: material.content_text, url: material.external_url, position: Number(material.position) })) });
    }
    return NextResponse.json({ success: true, data: { enrollmentId: String(enrollment.enrollment_id), roadmapId: String(enrollment.roadmap_id), careerPath: { id: String(enrollment.career_path_id), slug: enrollment.slug, name: enrollment.name }, modules } });
  } catch (error) {
    console.error("Failed to load participant roadmap:", error);
    return fail("Gagal memuat roadmap.", 500);
  }
}
