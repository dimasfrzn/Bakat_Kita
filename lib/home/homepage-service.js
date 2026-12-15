import "server-only";

import { query } from "@/lib/db/query";
import { resolveCareerPathImage } from "@/lib/programs/learning-paths";
import { CATALOG_READY_SQL } from "@/lib/career/readiness-service";
import { toPublicReviewerLabel } from "@/lib/programs/review-display";

const HOMEPAGE_TESTIMONIAL_LIMIT = 3;

function toPositiveId(value) {
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

/**
 * Career Path aktif untuk preview Beranda.
 * Sumber data: tabel career_paths + path_skills + skills (read-only),
 * sama dengan sumber data halaman /career-paths.
 */
export async function listHomepageCareerPaths() {
  const rows = await query(
    `SELECT cp.id AS career_path_id,
            cp.slug,
            cp.name AS career_path_name,
            cp.description AS career_path_description,
            cp.image_url,
            s.id AS skill_id,
            s.name AS skill_name,
            ps.skill_type
     FROM (
       SELECT cp.id, cp.slug, cp.name, cp.description, cp.image_url
       FROM career_paths cp
       WHERE ${CATALOG_READY_SQL}
       ORDER BY cp.id ASC
     ) cp
     LEFT JOIN path_skills ps ON ps.career_path_id = cp.id
     LEFT JOIN skills s ON s.id = ps.skill_id
     ORDER BY cp.id ASC,
       CASE ps.skill_type WHEN 'CORE' THEN 0 WHEN 'SUPPORT' THEN 1 ELSE 2 END,
       s.id ASC`,
    []
  );

  const byPath = new Map();
  for (const row of rows) {
    const id = toPositiveId(row.career_path_id);
    if (!id) continue;
    if (!byPath.has(id)) {
      byPath.set(id, {
        id,
        slug: row.slug,
        name: row.career_path_name,
        description: row.career_path_description || "",
        image: resolveCareerPathImage(row.slug, row.image_url),
        coreSkills: [],
        supportSkills: [],
      });
    }
    if (row.skill_id === null || row.skill_id === undefined || !row.skill_name) continue;
    const path = byPath.get(id);
    if (row.skill_type === "CORE") path.coreSkills.push(row.skill_name);
    else if (row.skill_type === "SUPPORT") path.supportSkills.push(row.skill_name);
  }

  return [...byPath.values()];
}

/**
 * Testimoni Beranda diambil dari ulasan yang dikirim bersama klaim sertifikat.
 * Hanya ulasan dengan sertifikat berstatus ISSUED, program aktif, dan komentar
 * yang tidak kosong yang ditampilkan. Nama peserta disamarkan memakai
 * toPublicReviewerLabel (sama dengan daftar ulasan publik di detail program).
 */
export async function listHomepageTestimonials(limit = HOMEPAGE_TESTIMONIAL_LIMIT) {
  const safeLimit = Number.isSafeInteger(limit) ? Math.min(Math.max(limit, 1), 6) : HOMEPAGE_TESTIMONIAL_LIMIT;

  const rows = await query(
    `SELECT r.id, r.rating, r.review_text, r.created_at,
            p.title AS program_title,
            u.status AS reviewer_status,
            pr.full_name AS reviewer_name
     FROM program_reviews r
     JOIN programs p ON p.id = r.program_id AND p.is_active = 1
     JOIN users u ON u.id = r.user_id
     LEFT JOIN profiles pr ON pr.user_id = u.id
     WHERE r.review_text IS NOT NULL
       AND CHAR_LENGTH(TRIM(r.review_text)) > 0
       AND EXISTS (
         SELECT 1 FROM certificates cert
         WHERE cert.enrollment_id = r.enrollment_id
           AND cert.program_id = r.program_id
           AND cert.status = 'ISSUED'
       )
     ORDER BY r.rating DESC, r.created_at DESC, r.id DESC
     LIMIT ${safeLimit}`,
    []
  );

  return rows
    .map((row) => {
      const id = toPositiveId(row.id);
      const rating = Number(row.rating);
      if (!id || !Number.isInteger(rating) || rating < 1 || rating > 5) return null;
      return {
        id,
        rating,
        comment: String(row.review_text).trim(),
        programTitle: row.program_title,
        reviewerLabel: toPublicReviewerLabel(row.reviewer_name, row.reviewer_status),
      };
    })
    .filter(Boolean);
}
