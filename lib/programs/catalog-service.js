import "server-only";

import { query } from "@/lib/db/query";
import { getProgramImage } from "@/lib/programs/program-images";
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

const PUBLIC_PROGRAM_FROM = `
  FROM programs p
  JOIN career_paths cp ON cp.id = p.career_path_id AND cp.is_active = 1
  JOIN classes c ON c.program_id = p.id
                AND c.career_path_id = p.career_path_id
                AND c.status = 'PUBLISHED'
  JOIN curriculum_versions cv ON cv.id = c.curriculum_version_id
                             AND cv.program_id = p.id
                             AND cv.status = 'PUBLISHED'
                             AND cv.published_at IS NOT NULL`;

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

export async function listPublicPrograms() {
  const rows = await query(
    `SELECT p.id AS program_id, p.slug AS program_slug, p.name AS program_name,
            p.description AS program_description, p.price_idr, p.currency,
            cp.slug AS career_path_slug, cp.name AS career_path_name,
            cv.version_no, cv.title AS curriculum_title,
            (SELECT COUNT(DISTINCT e.user_id) FROM enrollments e
             WHERE e.program_id=p.id AND e.status IN ('ACTIVE','COMPLETED')) AS participant_count,
            (SELECT AVG(r.rating) FROM program_reviews r
             WHERE r.program_id=p.id AND EXISTS (
               SELECT 1 FROM certificates cert
               WHERE cert.enrollment_id=r.enrollment_id AND cert.user_id=r.user_id
                 AND cert.program_id=r.program_id AND cert.status='ISSUED'
             )) AS average_rating,
            (SELECT COUNT(*) FROM program_reviews r
             WHERE r.program_id=p.id AND EXISTS (
               SELECT 1 FROM certificates cert
               WHERE cert.enrollment_id=r.enrollment_id AND cert.user_id=r.user_id
                 AND cert.program_id=r.program_id AND cert.status='ISSUED'
             )) AS review_count,
            (SELECT COUNT(DISTINCT m.id) FROM classes pc
             JOIN curriculum_versions pvc ON pvc.id=pc.curriculum_version_id
             JOIN modules m ON m.class_id=pc.id AND m.is_active=1
             WHERE pc.id=c.id AND pc.program_id=p.id AND pc.status='PUBLISHED'
               AND pvc.id=cv.id AND pvc.program_id=p.id
               AND pvc.status='PUBLISHED' AND pvc.published_at IS NOT NULL) AS module_count,
            (SELECT COUNT(DISTINCT mt.id) FROM classes pc
             JOIN curriculum_versions pvc ON pvc.id=pc.curriculum_version_id
             JOIN modules m ON m.class_id=pc.id AND m.is_active=1
             JOIN materials mt ON mt.module_id=m.id AND mt.class_id=pc.id AND mt.content_status='APPROVED'
             WHERE pc.id=c.id AND pc.program_id=p.id AND pc.status='PUBLISHED'
               AND pvc.id=cv.id AND pvc.program_id=p.id
               AND pvc.status='PUBLISHED' AND pvc.published_at IS NOT NULL) AS material_count
     ${PUBLIC_PROGRAM_FROM}
     WHERE p.status = 'PUBLISHED'
     ORDER BY p.name ASC, p.id ASC`,
    []
  );

  return rows.map((row) => ({
    id: safeId(row.program_id),
    slug: row.program_slug,
    name: row.program_name,
    description: row.program_description,
    image: getProgramImage(row.program_slug),
    priceIdr: publicPrice(row.price_idr),
    currency: row.currency,
    stats: {
      participantCount: Number(row.participant_count ?? 0),
      averageRating: row.average_rating === null ? null : Number(row.average_rating),
      reviewCount: Number(row.review_count ?? 0),
      moduleCount: Number(row.module_count ?? 0),
      materialCount: Number(row.material_count ?? 0),
    },
    careerPath: { slug: row.career_path_slug, name: row.career_path_name },
    curriculum: { versionNo: Number(row.version_no), title: row.curriculum_title },
  }));
}

export async function getPublicProgramBySlug(slug) {
  const rows = await queryPublicProgramDetail(
    "detail-primary",
    `SELECT p.id AS program_id, p.slug AS program_slug, p.name AS program_name,
            p.description AS program_description, p.price_idr, p.currency,
            cp.id AS career_path_id, cp.slug AS career_path_slug, cp.name AS career_path_name,
            c.id AS class_id, c.title AS class_title, c.description AS class_description,
            c.status AS class_status, c.published_at AS class_published_at,
            cv.id AS curriculum_version_id, cv.version_no, cv.title AS curriculum_title,
            cv.status AS curriculum_status, cv.published_at AS curriculum_published_at,
            (SELECT COUNT(DISTINCT e.user_id) FROM enrollments e
             WHERE e.program_id=p.id AND e.status IN ('ACTIVE','COMPLETED')) AS participant_count,
            (SELECT AVG(r.rating) FROM program_reviews r
             WHERE r.program_id=p.id AND EXISTS (
               SELECT 1 FROM certificates cert
               WHERE cert.enrollment_id=r.enrollment_id AND cert.user_id=r.user_id
                 AND cert.program_id=r.program_id AND cert.status='ISSUED'
             )) AS average_rating,
            (SELECT COUNT(*) FROM program_reviews r
             WHERE r.program_id=p.id AND EXISTS (
               SELECT 1 FROM certificates cert
               WHERE cert.enrollment_id=r.enrollment_id AND cert.user_id=r.user_id
                 AND cert.program_id=r.program_id AND cert.status='ISSUED'
             )) AS review_count,
            m.id AS module_id, m.title AS module_title, m.summary AS module_summary,
            m.position AS module_position,
            mt.id AS material_id, mt.material_type, mt.title AS material_title,
            mt.position AS material_position,
            mt.is_required AS material_is_required
     ${PUBLIC_PROGRAM_FROM}
     LEFT JOIN modules m ON m.class_id = c.id AND m.is_active = 1
     LEFT JOIN materials mt ON mt.module_id = m.id AND mt.class_id = c.id AND mt.content_status = 'APPROVED'
     WHERE p.status = 'PUBLISHED' AND p.slug = ?
     ORDER BY m.position ASC, m.id ASC, mt.position ASC, mt.id ASC`,
    [slug]
  );
  if (!rows.length) return null;

  const first = rows[0];
  const modules = new Map();
  for (const row of rows) {
    if (row.module_id === null || row.module_id === undefined) continue;
    const moduleId = safeId(row.module_id);
    if (!modules.has(moduleId)) {
      modules.set(moduleId, {
        id: moduleId,
        title: row.module_title,
        summary: row.module_summary,
        position: Number(row.module_position),
        materials: [],
      });
    }
    if (row.material_id !== null && row.material_id !== undefined) {
      modules.get(moduleId).materials.push({
        id: safeId(row.material_id),
        type: row.material_type,
        title: row.material_title,
        position: Number(row.material_position),
        isRequired: row.material_is_required === null ? null : Boolean(Number(row.material_is_required)),
      });
    }
  }

  const detail = {
    program: {
      id: safeId(first.program_id),
      slug: first.program_slug,
      name: first.program_name,
      description: first.program_description,
      priceIdr: publicPrice(first.price_idr),
      currency: first.currency,
      image: getProgramImage(first.program_slug),
      stats: {
        participantCount: Number(first.participant_count ?? 0),
        averageRating: first.average_rating === null ? null : Number(first.average_rating),
        reviewCount: Number(first.review_count ?? 0),
        moduleCount: modules.size,
        materialCount: [...modules.values()].reduce((sum, module) => sum + module.materials.length, 0),
      },
    },
    careerPath: {
      id: safeId(first.career_path_id),
      slug: first.career_path_slug,
      name: first.career_path_name,
      isActive: true,
    },
    class: {
      id: safeId(first.class_id),
      title: first.class_title,
      description: first.class_description,
      status: first.class_status,
      publishedAt: isoDate(first.class_published_at),
    },
    curriculumVersion: {
      id: safeId(first.curriculum_version_id),
      versionNo: Number(first.version_no),
      title: first.curriculum_title,
      status: first.curriculum_status,
      publishedAt: isoDate(first.curriculum_published_at),
    },
    modules: [...modules.values()],
    practicalActivities: [],
    benefits: [],
    requirements: [],
    reviews: [],
  };

  try {
    const contentRows = await queryPublicProgramDetail(
      "detail-content-optional",
      `SELECT practical_activities, benefits, requirements
       FROM program_content WHERE program_id = ? LIMIT 1`,
      [detail.program.id]
    );
    const content = contentRows[0];
    const parseList = (value) => {
      if (Array.isArray(value)) return value;
      if (typeof value !== "string") return [];
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
      } catch {
        return [];
      }
    };
    detail.practicalActivities = parseList(content?.practical_activities);
    detail.benefits = parseList(content?.benefits);
    detail.requirements = parseList(content?.requirements);
  } catch (error) {
    if (error?.code !== "ER_NO_SUCH_TABLE") throw error;
    // Older local environments may not have the new optional content table yet.
  }

  const reviewRows = await queryPublicProgramDetail(
    "detail-reviews",
    `SELECT r.rating, r.review_text, r.created_at,
            u.status AS reviewer_status, pr.full_name AS reviewer_name
     FROM program_reviews r
     JOIN certificates cert ON cert.enrollment_id=r.enrollment_id AND cert.user_id=r.user_id
                           AND cert.program_id=r.program_id AND cert.status='ISSUED'
     JOIN users u ON u.id=r.user_id
     LEFT JOIN profiles pr ON pr.user_id=u.id
     WHERE r.program_id = ?
     ORDER BY r.created_at DESC, r.id DESC LIMIT 20`,
    [detail.program.id]
  );
  detail.reviews = reviewRows.map((row) => ({
    rating: Number(row.rating),
    comment: row.review_text,
    createdAt: isoDate(row.created_at),
    reviewerLabel: toPublicReviewerLabel(row.reviewer_name, row.reviewer_status),
  }));

  const [ratingRows, projectRows] = await Promise.all([
    queryPublicProgramDetail(
      "detail-rating-distribution",
      `SELECT r.rating, COUNT(*) AS review_count
       FROM program_reviews r
       JOIN certificates cert ON cert.enrollment_id=r.enrollment_id AND cert.user_id=r.user_id
                             AND cert.program_id=r.program_id AND cert.status='ISSUED'
       WHERE r.program_id = ? GROUP BY r.rating`,
      [detail.program.id]
    ),
    queryPublicProgramDetail(
      "detail-project-count",
      `SELECT COUNT(DISTINCT pr.id) AS project_count
       FROM projects pr
       JOIN modules m ON m.id=pr.module_id AND m.is_active=1
       WHERE m.class_id=?`,
      [detail.class.id]
    ),
  ]);
  detail.ratingDistribution = buildRatingDistribution(ratingRows);
  detail.hasProject = Number(projectRows[0]?.project_count ?? 0) > 0;

  return detail;
}

export async function getRecommendedPublicPrograms({ programId, careerPathId, limit = 4 }) {
  const safeLimit = Number.isSafeInteger(limit) ? Math.min(Math.max(limit, 1), 4) : 4;
  const rows = await query(
    `SELECT p.id AS program_id, p.slug AS program_slug, p.name AS program_name,
            p.description AS program_description, p.price_idr, p.currency,
            cp.slug AS career_path_slug, cp.name AS career_path_name,
            cv.version_no, cv.title AS curriculum_title,
            (SELECT COUNT(DISTINCT e.user_id) FROM enrollments e
             WHERE e.program_id=p.id AND e.status IN ('ACTIVE','COMPLETED')) AS participant_count,
            (SELECT AVG(r.rating) FROM program_reviews r
             WHERE r.program_id=p.id AND EXISTS (
               SELECT 1 FROM certificates cert
               WHERE cert.enrollment_id=r.enrollment_id AND cert.user_id=r.user_id
                 AND cert.program_id=r.program_id AND cert.status='ISSUED'
             )) AS average_rating,
            (SELECT COUNT(*) FROM program_reviews r
             WHERE r.program_id=p.id AND EXISTS (
               SELECT 1 FROM certificates cert
               WHERE cert.enrollment_id=r.enrollment_id AND cert.user_id=r.user_id
                 AND cert.program_id=r.program_id AND cert.status='ISSUED'
             )) AS review_count,
            (SELECT COUNT(DISTINCT m.id) FROM modules m
             WHERE m.class_id=c.id AND m.is_active=1) AS module_count,
            (SELECT COUNT(DISTINCT mt.id) FROM modules m
             JOIN materials mt ON mt.module_id=m.id AND mt.content_status='APPROVED'
             WHERE m.class_id=c.id AND m.is_active=1) AS material_count,
            (SELECT COUNT(DISTINCT current_skill.skill_id)
             FROM path_skills current_skill
             JOIN path_skills recommended_skill ON recommended_skill.skill_id=current_skill.skill_id
             WHERE current_skill.career_path_id=?
               AND recommended_skill.career_path_id=cp.id) AS shared_skill_count
     FROM programs p
     JOIN career_paths cp ON cp.id=p.career_path_id AND cp.is_active=1
     JOIN classes c ON c.program_id=p.id AND c.career_path_id=p.career_path_id AND c.status='PUBLISHED'
     JOIN curriculum_versions cv ON cv.id=c.curriculum_version_id AND cv.program_id=p.id
                                AND cv.status='PUBLISHED' AND cv.published_at IS NOT NULL
     WHERE p.id<>? AND p.status='PUBLISHED'
     ORDER BY CASE WHEN p.career_path_id=? THEN 0
                   WHEN shared_skill_count>0 THEN 1 ELSE 2 END ASC,
              shared_skill_count DESC, p.name ASC, p.id ASC
     LIMIT ?`,
    [careerPathId, programId, careerPathId, safeLimit]
  );

  return rows.map((row) => ({
    id: safeId(row.program_id),
    slug: row.program_slug,
    name: row.program_name,
    description: row.program_description,
    image: getProgramImage(row.program_slug),
    priceIdr: publicPrice(row.price_idr),
    currency: row.currency,
    stats: {
      participantCount: Number(row.participant_count ?? 0),
      averageRating: row.average_rating === null ? null : Number(row.average_rating),
      reviewCount: Number(row.review_count ?? 0),
      moduleCount: Number(row.module_count ?? 0),
      materialCount: Number(row.material_count ?? 0),
    },
    careerPath: { slug: row.career_path_slug, name: row.career_path_name },
    curriculum: { versionNo: Number(row.version_no), title: row.curriculum_title },
  }));
}
