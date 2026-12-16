import "server-only";

import { query } from "@/lib/db/query";
import { resolveProgramImage } from "@/lib/programs/program-images";
import {
  CAREER_PATH_META,
  normalizeCategorySlug,
  resolveCareerPathImage,
} from "@/lib/programs/learning-paths";
import { CATALOG_READY_SQL } from "@/lib/career/readiness-service";
import { createProgramErrorDiagnostic } from "@/lib/programs/program-error-diagnostics";
import { buildRatingDistribution, toPublicReviewerLabel } from "@/lib/programs/review-display";

function safeId(value) {
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1) {
    throw new Error("Database identifier exceeds the supported JSON integer range.");
  }
  return number;
}

function publicPrice(value) {
  if (value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : String(value);
}

function isoDate(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

function parseJsonStringArray(value) {
  if (Array.isArray(value)) {
    return value.filter((item) => typeof item === "string" && item.trim().length > 0);
  }
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item) => typeof item === "string" && item.trim().length > 0)
      : [];
  } catch {
    return [];
  }
}

export function logPublicProgramFailure(stage, error) {
  console.error("[programs.data] failed", createProgramErrorDiagnostic(stage, error));
}

async function queryPublicProgramDetail(stage, sql, params = []) {
  try {
    return await query(sql, params);
  } catch (error) {
    logPublicProgramFailure(stage, error);
    throw error;
  }
}

export async function listPublicLearningPaths() {
  const rows = await query(
    `SELECT cp.id AS career_path_id, cp.slug AS career_path_slug, cp.name AS career_path_name,
            cp.description AS career_path_description, cp.image_url,
            (SELECT COUNT(*) FROM programs p
             WHERE p.career_path_id = cp.id AND p.is_active = 1) AS program_count,
            (SELECT COUNT(DISTINCT e.user_id) FROM enrollments e
             JOIN programs p ON p.id = e.program_id
             WHERE p.career_path_id = cp.id AND p.is_active = 1
               AND e.status IN ('ACTIVE','COMPLETED')) AS participant_count,
            (SELECT COUNT(*) FROM program_stages ps
             JOIN programs p ON p.id = ps.program_id
             WHERE p.career_path_id = cp.id AND p.is_active = 1) AS module_count,
            (SELECT COUNT(*) FROM program_lessons pl
             JOIN program_stages ps ON ps.id = pl.stage_id
             JOIN programs p ON p.id = ps.program_id
             WHERE p.career_path_id = cp.id AND p.is_active = 1) AS material_count,
            (SELECT AVG(r.rating) FROM program_reviews r
             JOIN programs p ON p.id = r.program_id
             WHERE p.career_path_id = cp.id AND p.is_active = 1
               AND EXISTS (
                 SELECT 1 FROM certificates cert
                 WHERE cert.enrollment_id = r.enrollment_id
                   AND cert.program_id = r.program_id
                   AND cert.status = 'ISSUED'
               )) AS average_rating,
            (SELECT COUNT(*) FROM program_reviews r
             JOIN programs p ON p.id = r.program_id
             WHERE p.career_path_id = cp.id AND p.is_active = 1
               AND EXISTS (
                 SELECT 1 FROM certificates cert
                 WHERE cert.enrollment_id = r.enrollment_id
                   AND cert.program_id = r.program_id
                   AND cert.status = 'ISSUED'
               )) AS review_count
     FROM career_paths cp
     WHERE ${CATALOG_READY_SQL}
     ORDER BY cp.id ASC`,
    []
  );

  return rows.map((row) => {
    const meta = CAREER_PATH_META[row.career_path_slug];
    return {
      id: safeId(row.career_path_id),
      slug: row.career_path_slug,
      categoryParam: meta?.categoryParam || row.career_path_slug,
      name: meta?.label || row.career_path_name,
      description: meta?.description || row.career_path_description || "",
      avatar: resolveCareerPathImage(row.career_path_slug, row.image_url),
      stats: {
        programCount: Number(row.program_count ?? 0),
        participantCount: Number(row.participant_count ?? 0),
        moduleCount: Number(row.module_count ?? 0),
        materialCount: Number(row.material_count ?? 0),
        averageRating: row.average_rating === null ? null : Number(row.average_rating),
        reviewCount: Number(row.review_count ?? 0),
      },
    };
  });
}

export async function listCategoryProgramsWithStages(categorySlug) {
  const canonical = normalizeCategorySlug(categorySlug);
  if (canonical === "all") return [];

  const programs = (await listPublicPrograms()).filter(
    (program) => program.careerPath?.slug === canonical
  );
  if (!programs.length) return [];

  const programIds = programs.map((p) => p.id);
  const placeholders = programIds.map(() => "?").join(", ");
  const stageRows = await query(
    `SELECT ps.id AS stage_id, ps.program_id, ps.stage_number, ps.title AS stage_title,
            (SELECT COUNT(*) FROM program_lessons pl WHERE pl.stage_id = ps.id) AS lesson_count
     FROM program_stages ps
     WHERE ps.program_id IN (${placeholders})
     ORDER BY ps.program_id ASC, ps.stage_number ASC, ps.id ASC`,
    programIds
  );

  const stagesByProgramId = new Map();
  for (const row of stageRows) {
    const pid = safeId(row.program_id);
    if (!stagesByProgramId.has(pid)) stagesByProgramId.set(pid, []);
    stagesByProgramId.get(pid).push({
      id: safeId(row.stage_id),
      stageNumber: Number(row.stage_number),
      title: row.stage_title,
      lessonCount: Number(row.lesson_count ?? 0),
    });
  }

  return programs.map((program) => ({
    ...program,
    stages: stagesByProgramId.get(program.id) || [],
  }));
}

export async function listPublicPrograms() {
  const rows = await query(
    `SELECT p.id AS program_id, p.slug AS program_slug, p.title AS program_name,
            p.description AS program_description, p.price_idr, p.currency,
            p.image_url, p.category_label,
            cp.slug AS career_path_slug, cp.name AS career_path_name,
            (SELECT COUNT(DISTINCT e.user_id) FROM enrollments e
             WHERE e.program_id = p.id AND e.status IN ('ACTIVE','COMPLETED')) AS participant_count,
            (SELECT AVG(r.rating) FROM program_reviews r
             WHERE r.program_id = p.id AND EXISTS (
               SELECT 1 FROM certificates cert
               WHERE cert.enrollment_id = r.enrollment_id
                 AND cert.program_id = r.program_id
                 AND cert.status = 'ISSUED'
             )) AS average_rating,
            (SELECT COUNT(*) FROM program_reviews r
             WHERE r.program_id = p.id AND EXISTS (
               SELECT 1 FROM certificates cert
               WHERE cert.enrollment_id = r.enrollment_id
                 AND cert.program_id = r.program_id
                 AND cert.status = 'ISSUED'
             )) AS review_count,
            (SELECT COUNT(*) FROM program_stages ps
             WHERE ps.program_id = p.id) AS module_count,
            (SELECT COUNT(*) FROM program_lessons pl
             JOIN program_stages ps ON ps.id = pl.stage_id
             WHERE ps.program_id = p.id) AS material_count,
            (SELECT GROUP_CONCAT(ps.title ORDER BY ps.stage_number ASC SEPARATOR ' | ')
             FROM program_stages ps
             WHERE ps.program_id = p.id) AS stage_titles,
            (SELECT GROUP_CONCAT(pl.title ORDER BY ps.stage_number ASC, pl.order_no ASC SEPARATOR ' | ')
             FROM program_lessons pl
             JOIN program_stages ps ON ps.id = pl.stage_id
             WHERE ps.program_id = p.id) AS lesson_titles
     FROM programs p
     LEFT JOIN career_paths cp ON cp.id = p.career_path_id AND cp.is_active = 1
     WHERE p.is_active = 1
     ORDER BY p.id ASC`,
    []
  );

  return rows.map((row) => ({
    id: safeId(row.program_id),
    slug: row.program_slug,
    name: row.program_name,
    description: row.program_description,
    image: resolveProgramImage(row.image_url, row.program_slug),
    priceIdr: publicPrice(row.price_idr),
    currency: row.currency || "IDR",
    stats: {
      participantCount: Number(row.participant_count ?? 0),
      averageRating: row.average_rating === null ? null : Number(row.average_rating),
      reviewCount: Number(row.review_count ?? 0),
      moduleCount: Number(row.module_count ?? 0),
      materialCount: Number(row.material_count ?? 0),
    },
    careerPath: {
      slug: row.career_path_slug || "umum",
      name: row.career_path_name || row.category_label || "Program Belajar",
    },
    curriculum: { versionNo: 1, title: `Kurikulum ${row.program_name}` },
    stageTitles: row.stage_titles || "",
    lessonTitles: row.lesson_titles || "",
  }));
}

export async function getPublicProgramBySlug(slug) {
  const rows = await queryPublicProgramDetail(
    "detail-primary",
    `SELECT p.id AS program_id, p.slug AS program_slug, p.title AS program_name,
            p.description AS program_description, p.price_idr, p.currency,
            p.image_url, p.category_label, p.audience, p.skills, p.outcomes, p.benefits,
            cp.id AS career_path_id, cp.slug AS career_path_slug, cp.name AS career_path_name,
            (SELECT COUNT(DISTINCT e.user_id) FROM enrollments e
             WHERE e.program_id = p.id AND e.status IN ('ACTIVE','COMPLETED')) AS participant_count,
            (SELECT AVG(r.rating) FROM program_reviews r
             WHERE r.program_id = p.id AND EXISTS (
               SELECT 1 FROM certificates cert
               WHERE cert.enrollment_id = r.enrollment_id
                 AND cert.program_id = r.program_id
                 AND cert.status = 'ISSUED'
             )) AS average_rating,
            (SELECT COUNT(*) FROM program_reviews r
             WHERE r.program_id = p.id AND EXISTS (
               SELECT 1 FROM certificates cert
               WHERE cert.enrollment_id = r.enrollment_id
                 AND cert.program_id = r.program_id
                 AND cert.status = 'ISSUED'
             )) AS review_count,
            ps.id AS stage_id, ps.stage_number, ps.title AS stage_title, ps.goal AS stage_goal,
            pl.id AS lesson_id, pl.title AS lesson_title, pl.description AS lesson_description,
            pl.video_url AS lesson_video_url, pl.order_no AS lesson_order, pl.is_required
     FROM programs p
     LEFT JOIN career_paths cp ON cp.id = p.career_path_id AND cp.is_active = 1
     LEFT JOIN program_stages ps ON ps.program_id = p.id
     LEFT JOIN program_lessons pl ON pl.stage_id = ps.id AND COALESCE(pl.content_status, 'PUBLISHED') = 'PUBLISHED'
     WHERE p.is_active = 1 AND p.slug = ?
     ORDER BY ps.stage_number ASC, ps.id ASC, pl.order_no ASC, pl.id ASC`,
    [slug]
  );
  if (!rows.length) return null;

  const first = rows[0];
  const modules = new Map();
  for (const row of rows) {
    if (row.stage_id === null || row.stage_id === undefined) continue;
    const moduleId = safeId(row.stage_id);
    if (!modules.has(moduleId)) {
      modules.set(moduleId, {
        id: moduleId,
        title: row.stage_title,
        summary: row.stage_goal,
        position: Number(row.stage_number),
        materials: [],
      });
    }
    if (row.lesson_id !== null && row.lesson_id !== undefined) {
      modules.get(moduleId).materials.push({
        id: safeId(row.lesson_id),
        type: "VIDEO_LINK",
        title: row.lesson_title,
        summary: row.lesson_description || null,
        videoUrl: row.lesson_video_url || null,
        position: Number(row.lesson_order),
        durationMinutes: 12,
        isRequired: row.is_required === null ? true : Boolean(Number(row.is_required)),
      });
    }
  }

  const outcomes = parseJsonStringArray(first.outcomes);
  const benefits = parseJsonStringArray(first.benefits);
  const skills = parseJsonStringArray(first.skills);

  const detail = {
    program: {
      id: safeId(first.program_id),
      slug: first.program_slug,
      name: first.program_name,
      description: first.program_description,
      priceIdr: publicPrice(first.price_idr),
      currency: first.currency || "IDR",
      image: resolveProgramImage(first.image_url, first.program_slug),
      audience: first.audience || null,
      skills,
      stats: {
        participantCount: Number(first.participant_count ?? 0),
        averageRating: first.average_rating === null ? null : Number(first.average_rating),
        reviewCount: Number(first.review_count ?? 0),
        moduleCount: modules.size,
        materialCount: [...modules.values()].reduce((sum, module) => sum + module.materials.length, 0),
      },
    },
    careerPath: {
      id: first.career_path_id ? safeId(first.career_path_id) : null,
      slug: first.career_path_slug || "umum",
      name: first.career_path_name || first.category_label || "Program Belajar",
      isActive: true,
    },
    class: {
      id: null,
      title: first.program_name,
      description: first.audience || first.program_description,
      status: "PUBLISHED",
      publishedAt: null,
    },
    curriculumVersion: {
      id: 1,
      versionNo: 1,
      title: `Kurikulum ${first.program_name}`,
      status: "PUBLISHED",
      publishedAt: null,
    },
    modules: [...modules.values()],
    practicalActivities: outcomes,
    benefits,
    requirements: [],
    reviews: [],
    ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    hasProject: true,
  };

  try {
    const reviewRows = await queryPublicProgramDetail(
      "detail-reviews",
      `SELECT r.rating, r.review_text, r.created_at,
              u.status AS reviewer_status, pr.full_name AS reviewer_name
       FROM program_reviews r
       JOIN users u ON u.id = r.user_id
       LEFT JOIN profiles pr ON pr.user_id = u.id
       WHERE r.program_id = ?
         AND EXISTS (
           SELECT 1 FROM certificates cert
           WHERE cert.enrollment_id = r.enrollment_id
             AND cert.program_id = r.program_id
             AND cert.status = 'ISSUED'
         )
       ORDER BY r.rating DESC, r.created_at DESC, r.id DESC LIMIT 2`,
      [detail.program.id]
    );
    detail.reviews = reviewRows.map((row) => ({
      rating: Number(row.rating),
      comment: row.review_text,
      createdAt: isoDate(row.created_at),
      reviewerLabel: toPublicReviewerLabel(row.reviewer_name, row.reviewer_status),
    }));

    const ratingRows = await queryPublicProgramDetail(
      "detail-rating-distribution",
      `SELECT r.rating, COUNT(*) AS review_count
       FROM program_reviews r
       WHERE r.program_id = ?
         AND EXISTS (
           SELECT 1 FROM certificates cert
           WHERE cert.enrollment_id = r.enrollment_id
             AND cert.program_id = r.program_id
             AND cert.status = 'ISSUED'
         )
       GROUP BY r.rating`,
      [detail.program.id]
    );
    detail.ratingDistribution = buildRatingDistribution(ratingRows);
  } catch (error) {
    if (error?.code !== "ER_NO_SUCH_TABLE") throw error;
  }

  return detail;
}

export async function getRecommendedPublicPrograms({ programId, careerPathId, limit = 4 }) {
  const safeLimit = Number.isSafeInteger(limit) ? Math.min(Math.max(limit, 1), 4) : 4;
  const rows = await query(
    `SELECT p.id AS program_id, p.slug AS program_slug, p.title AS program_name,
            p.description AS program_description, p.price_idr, p.currency,
            p.image_url, p.category_label,
            cp.slug AS career_path_slug, cp.name AS career_path_name,
            (SELECT COUNT(DISTINCT e.user_id) FROM enrollments e
             WHERE e.program_id = p.id AND e.status IN ('ACTIVE','COMPLETED')) AS participant_count,
            (SELECT AVG(r.rating) FROM program_reviews r
             WHERE r.program_id = p.id AND EXISTS (
               SELECT 1 FROM certificates cert
               WHERE cert.enrollment_id = r.enrollment_id
                 AND cert.program_id = r.program_id
                 AND cert.status = 'ISSUED'
             )) AS average_rating,
            (SELECT COUNT(*) FROM program_reviews r
             WHERE r.program_id = p.id AND EXISTS (
               SELECT 1 FROM certificates cert
               WHERE cert.enrollment_id = r.enrollment_id
                 AND cert.program_id = r.program_id
                 AND cert.status = 'ISSUED'
             )) AS review_count,
            (SELECT COUNT(*) FROM program_stages ps
             WHERE ps.program_id = p.id) AS module_count,
            (SELECT COUNT(*) FROM program_lessons pl
             JOIN program_stages ps ON ps.id = pl.stage_id
             WHERE ps.program_id = p.id) AS material_count,
            (SELECT GROUP_CONCAT(ps.title ORDER BY ps.stage_number ASC SEPARATOR ' | ')
             FROM program_stages ps
             WHERE ps.program_id = p.id) AS stage_titles,
            (SELECT GROUP_CONCAT(pl.title ORDER BY ps.stage_number ASC, pl.order_no ASC SEPARATOR ' | ')
             FROM program_lessons pl
             JOIN program_stages ps ON ps.id = pl.stage_id
             WHERE ps.program_id = p.id) AS lesson_titles
     FROM programs p
     LEFT JOIN career_paths cp ON cp.id = p.career_path_id AND cp.is_active = 1
     WHERE p.id <> ? AND p.is_active = 1
     ORDER BY CASE WHEN ? IS NOT NULL AND p.career_path_id = ? THEN 0 ELSE 1 END ASC,
              p.id ASC
     LIMIT ${Math.trunc(Math.min(50, Math.max(1, Number(safeLimit) || 4)))}`,
    [programId, careerPathId ?? null, careerPathId ?? null]
  );

  return rows.map((row) => ({
    id: safeId(row.program_id),
    slug: row.program_slug,
    name: row.program_name,
    description: row.program_description,
    image: resolveProgramImage(row.image_url, row.program_slug),
    priceIdr: publicPrice(row.price_idr),
    currency: row.currency || "IDR",
    stats: {
      participantCount: Number(row.participant_count ?? 0),
      averageRating: row.average_rating === null ? null : Number(row.average_rating),
      reviewCount: Number(row.review_count ?? 0),
      moduleCount: Number(row.module_count ?? 0),
      materialCount: Number(row.material_count ?? 0),
    },
    careerPath: {
      slug: row.career_path_slug || "umum",
      name: row.career_path_name || row.category_label || "Program Belajar",
    },
    curriculum: { versionNo: 1, title: `Kurikulum ${row.program_name}` },
    stageTitles: row.stage_titles || "",
    lessonTitles: row.lesson_titles || "",
  }));
}
