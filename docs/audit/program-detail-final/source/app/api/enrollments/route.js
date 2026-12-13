import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";
import { getSkillGap, orderModulesByPrerequisite } from "@/lib/skill-assessment/rules";
import { createProgramEnrollment, listProgramEnrollments } from "@/lib/programs/program-service";

const postJson = (body, options = {}) => NextResponse.json(body, {
  ...options,
  headers: { ...options.headers, "Cache-Control": "private, no-store" },
});
const fail = (message, status) => postJson({ success: false, message }, { status });

export async function GET(request) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status, headers: { "Cache-Control": "private, no-store" } });
  if (auth.user.role !== "USER") return NextResponse.json(
    { success: false, message: "Enrollment hanya tersedia untuk akun peserta." },
    { status: 403, headers: { "Cache-Control": "private, no-store" } }
  );

  const type = new URL(request.url).searchParams.get("type");
  if (type !== "PROGRAM") return NextResponse.json(
    { success: false, message: "Jenis enrollment tidak didukung." },
    { status: 400, headers: { "Cache-Control": "private, no-store" } }
  );

  try {
    const data = await listProgramEnrollments(auth.user.userId);
    return NextResponse.json(
      { success: true, data },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("[enrollments.list-program] failed", error?.code || error?.name || "Error");
    return NextResponse.json(
      { success: false, message: "Enrollment belum dapat dimuat." },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}

async function handlePost(request) {
  const auth = await requireUser();
  if (!auth.user) return postJson(auth.error, { status: auth.status });
  if (auth.user.role !== "USER") return fail("Enrollment hanya tersedia untuk akun peserta.", 403);
  let body;
  try { body = await request.json(); } catch { return fail("Body request tidak valid.", 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return fail("Body request tidak valid.", 400);

  if (body.type === "PROGRAM") {
    const allowedKeys = new Set(["type", "programId", "paymentId"]);
    if (Object.keys(body).some((key) => !allowedKeys.has(key))) {
      return fail("Request Program berisi field yang tidak diizinkan.", 400);
    }
    if (!Number.isSafeInteger(body.programId) || body.programId < 1) {
      return fail("Program tidak valid.", 400);
    }
    if (Object.hasOwn(body, "paymentId") && (!Number.isSafeInteger(body.paymentId) || body.paymentId < 1)) {
      return fail("Referensi pembayaran tidak valid.", 400);
    }

    const result = await createProgramEnrollment({
      userId: auth.user.userId,
      programId: body.programId,
      paymentId: body.paymentId,
    });
    return postJson(result.body, {
      status: result.status,
    });
  }
  if (Object.hasOwn(body, "type")) return fail("Jenis enrollment tidak didukung.", 400);

  const careerPathId = body?.careerPathId;
  if (!/^[1-9]\d*$/.test(String(careerPathId ?? ""))) return fail("Career Path tidak valid.", 400);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [users] = await conn.execute("SELECT id FROM users WHERE id=? AND status='ACTIVE' AND deleted_at IS NULL FOR UPDATE", [auth.user.userId]);
    if (!users.length) { await conn.rollback(); return fail("Akun tidak aktif atau tidak ditemukan.", 401); }
    const [paths] = await conn.execute("SELECT id,slug,name FROM career_paths WHERE id=? AND is_active=1", [String(careerPathId)]);
    if (!paths.length) { await conn.rollback(); return fail("Career Path tidak ditemukan.", 404); }

    const [activePathEnrollments] = await conn.execute(
      `SELECT e.id,e.class_id,e.status,r.id roadmap_id FROM enrollments e
       JOIN classes c ON c.id=e.class_id
       LEFT JOIN roadmaps r ON r.enrollment_id=e.id AND r.status='ACTIVE'
       WHERE e.user_id=? AND c.career_path_id=? AND e.status='ACTIVE' LIMIT 1`, [auth.user.userId, String(careerPathId)]);
    if (activePathEnrollments.length) {
      await conn.commit();
      return postJson({ success: true, existing: true, data: { enrollmentId: String(activePathEnrollments[0].id), roadmapId: activePathEnrollments[0].roadmap_id ? String(activePathEnrollments[0].roadmap_id) : null, status: "ACTIVE" } });
    }

    const [skillRows] = await conn.execute("SELECT skill_id,target_level,weight FROM path_skills WHERE career_path_id=? ORDER BY skill_id", [String(careerPathId)]);
    const [assessed] = await conn.execute(
      `SELECT COUNT(DISTINCT r.skill_id) total
       FROM skill_assessment_results r JOIN skill_assessment_attempts a ON a.id=r.attempt_id
       WHERE a.user_id=? AND a.career_path_id=? AND a.status='COMPLETED'`, [auth.user.userId, String(careerPathId)]);
    if (!skillRows.length || Number(assessed[0].total) !== skillRows.length) { await conn.rollback(); return fail("Selesaikan assessment untuk setiap skill pada Career Path ini sebelum enrollment.", 409); }

    const [classes] = await conn.execute("SELECT id FROM classes WHERE career_path_id=? AND status='PUBLISHED' LIMIT 1 FOR UPDATE", [String(careerPathId)]);
    if (!classes.length) { await conn.rollback(); return fail("Belum ada kelas published untuk Career Path ini. Assessment tetap tersimpan; enrollment menunggu kelas tersedia.", 409); }
    const classId = String(classes[0].id);
    const [existing] = await conn.execute("SELECT id,status FROM enrollments WHERE user_id=? AND class_id=?", [auth.user.userId, classId]);
    if (existing.length) {
      if (existing[0].status !== "ACTIVE") { await conn.rollback(); return fail("Enrollment untuk kelas ini pernah diarsipkan dan tidak dapat dibuat ulang otomatis.", 409); }
      const [roadmaps] = await conn.execute("SELECT id FROM roadmaps WHERE enrollment_id=? AND status='ACTIVE'", [String(existing[0].id)]);
      await conn.commit();
      return postJson({ success: true, existing: true, data: { enrollmentId: String(existing[0].id), roadmapId: roadmaps[0] ? String(roadmaps[0].id) : null, status: existing[0].status } });
    }
    const [activeEnrollments] = await conn.execute("SELECT id FROM enrollments WHERE user_id=? AND status='ACTIVE' FOR UPDATE", [auth.user.userId]);
    if (activeEnrollments.length) { await conn.rollback(); return fail("Anda sudah memiliki enrollment aktif. Selesaikan atau arsipkan sebelum memilih path lain.", 409); }

    const [levels] = await conn.execute(
      `WITH ranked_assessments AS (
         SELECT r.skill_id,r.level,ROW_NUMBER() OVER(PARTITION BY r.skill_id ORDER BY a.completed_at DESC,a.id DESC) rn
         FROM skill_assessment_results r JOIN skill_assessment_attempts a ON a.id=r.attempt_id
         WHERE a.user_id=? AND a.status='COMPLETED'
       ), module_levels AS (
         SELECT m.primary_skill_id skill_id,MAX(ps.target_level) module_level
         FROM module_progress mp JOIN enrollments e ON e.id=mp.enrollment_id AND e.user_id=?
         JOIN modules m ON m.id=mp.module_id AND m.class_id=mp.class_id
         JOIN path_skills ps ON ps.career_path_id=m.career_path_id AND ps.skill_id=m.primary_skill_id
         WHERE mp.status='COMPLETED' GROUP BY m.primary_skill_id
       )
       SELECT ps.skill_id,ps.target_level,ps.weight,ra.level assessment_level,ml.module_level
       FROM path_skills ps LEFT JOIN ranked_assessments ra ON ra.skill_id=ps.skill_id AND ra.rn=1
       LEFT JOIN module_levels ml ON ml.skill_id=ps.skill_id WHERE ps.career_path_id=?`, [auth.user.userId, auth.user.userId, String(careerPathId)]);
    const effectiveLevels = new Map();
    const skillMetrics = new Map();
    for (const row of levels) {
      const effective = Math.max(Number(row.assessment_level ?? 0), Number(row.module_level ?? 0));
      effectiveLevels.set(String(row.skill_id), effective);
      skillMetrics.set(String(row.skill_id), getSkillGap(Number(row.target_level), effective, Number(row.weight)));
    }
    const [prerequisites] = await conn.execute("SELECT skill_id,prerequisite_skill_id FROM skill_prerequisites WHERE career_path_id=?", [String(careerPathId)]);
    const [modules] = await conn.execute("SELECT id,primary_skill_id,title,position FROM modules WHERE class_id=? AND career_path_id=? AND is_active=1 ORDER BY position,id", [classId, String(careerPathId)]);
    if (!modules.length) { await conn.rollback(); return fail("Kelas belum memiliki modul aktif untuk membentuk roadmap.", 409); }
    const ordered = orderModulesByPrerequisite(modules.map((module) => ({ ...module, priority: skillMetrics.get(String(module.primary_skill_id))?.priority ?? 0 })), prerequisites, effectiveLevels, skillRows);
    if (!ordered) { await conn.rollback(); return fail("Prasyarat skill membentuk siklus atau tidak dapat diurutkan. Hubungi pengelola.", 409); }

    const [latestAttempt] = await conn.execute("SELECT id FROM skill_assessment_attempts WHERE user_id=? AND career_path_id=? AND status='COMPLETED' ORDER BY completed_at DESC,id DESC LIMIT 1", [auth.user.userId, String(careerPathId)]);
    const [enrollment] = await conn.execute("INSERT INTO enrollments (user_id,class_id,status) VALUES (?,?,'ACTIVE')", [auth.user.userId, classId]);
    const [roadmap] = await conn.execute("INSERT INTO roadmaps (enrollment_id,class_id,assessment_attempt_id,status) VALUES (?,?,?,'ACTIVE')", [enrollment.insertId, classId, latestAttempt[0]?.id ?? null]);
    for (const [index, module] of ordered.entries()) {
      const metric = skillMetrics.get(String(module.primary_skill_id)) ?? { gap: 0, priority: 0 };
      const mastered = metric.gap === 0;
      await conn.execute("INSERT INTO roadmap_items (position,roadmap_id,class_id,module_id,gap,priority,mastered) VALUES (?,?,?,?,?,?,?)", [index + 1, roadmap.insertId, classId, String(module.id), metric.gap, metric.priority, mastered ? 1 : 0]);
      const needs = prerequisites.filter((row) => String(row.skill_id) === String(module.primary_skill_id));
      const available = needs.every((row) => Number(effectiveLevels.get(String(row.prerequisite_skill_id)) ?? 0) >= Number(skillRows.find((skill) => String(skill.skill_id) === String(row.prerequisite_skill_id))?.target_level ?? Infinity));
      await conn.execute("INSERT INTO module_progress (enrollment_id,class_id,module_id,status,is_mastered) VALUES (?,?,?, ?,?)", [enrollment.insertId, classId, String(module.id), available ? "AVAILABLE" : "LOCKED", mastered ? 1 : 0]);
    }
    await conn.commit();
    return postJson({ success: true, existing: false, data: { enrollmentId: String(enrollment.insertId), roadmapId: String(roadmap.insertId), status: "ACTIVE", moduleCount: ordered.length } }, { status: 201 });
  } catch (error) {
    await conn.rollback().catch(() => {});
    if (error.code === "ER_DUP_ENTRY") return fail("Enrollment atau roadmap sudah tersedia untuk peserta ini.", 409);
    console.error("Failed to create enrollment and roadmap:", error);
    return fail("Gagal membuat enrollment. Silakan coba kembali.", 500);
  } finally { conn.release(); }
}

export async function POST(request) {
  try {
    return await handlePost(request);
  } catch (error) {
    console.error("[enrollments.create] failed", error?.code || error?.name || "Error");
    return postJson({ success: false, message: "Enrollment gagal diproses. Silakan coba kembali." }, { status: 500 });
  }
}
