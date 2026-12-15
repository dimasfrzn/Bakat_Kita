import "server-only";

import { query } from "@/lib/db/query";
import {
  CAREER_PATH_META,
  normalizeCategorySlug,
  resolveCareerPathImage,
} from "@/lib/programs/learning-paths";
import { QUESTIONS_PER_SKILL } from "@/lib/skill-assessment/rules";

/**
 * Kondisi SQL untuk bidang yang siap tampil di Katalog Publik:
 * aktif, memiliki nama & slug valid, dan minimal 1 program aktif.
 */
export const CATALOG_READY_SQL = `
  cp.is_active = 1
  AND CHAR_LENGTH(TRIM(cp.name)) >= 2
  AND CHAR_LENGTH(TRIM(cp.slug)) >= 2
  AND EXISTS (
    SELECT 1 FROM programs p_cat
    WHERE p_cat.career_path_id = cp.id AND p_cat.is_active = 1
  )
`;

/**
 * Kondisi SQL untuk bidang yang siap di Ekosistem Karier (Career Discovery, Skill Assessment, Skill Gap):
 * aktif, memiliki >= 1 Target Skill, memiliki profil RIASEC aktif yang valid (1-5),
 * dan setiap skill pada path_skills memiliki >= QUESTIONS_PER_SKILL soal aktif dengan 4 opsi & 1 kunci benar.
 */
export const CAREER_ECOSYSTEM_READY_SQL = `
  cp.is_active = 1
  AND EXISTS (
    SELECT 1 FROM path_skills ps_req
    WHERE ps_req.career_path_id = cp.id
  )
  AND EXISTS (
    SELECT 1 FROM path_riasec_profiles rp_cur
    WHERE rp_cur.career_path_id = cp.id
      AND rp_cur.is_current = 1
      AND rp_cur.r BETWEEN 1 AND 5
      AND rp_cur.i BETWEEN 1 AND 5
      AND rp_cur.a BETWEEN 1 AND 5
      AND rp_cur.s BETWEEN 1 AND 5
      AND rp_cur.e BETWEEN 1 AND 5
      AND rp_cur.c BETWEEN 1 AND 5
  )
  AND NOT EXISTS (
    SELECT 1 FROM path_skills ps_chk
    WHERE ps_chk.career_path_id = cp.id
      AND (
        SELECT COUNT(*)
        FROM skill_questions sq_chk
        WHERE sq_chk.skill_id = ps_chk.skill_id
          AND sq_chk.is_active = 1
          AND CHAR_LENGTH(TRIM(sq_chk.question_text)) >= 5
          AND (sq_chk.context_career_path_id IS NULL OR sq_chk.context_career_path_id = cp.id)
          AND (SELECT COUNT(*) FROM skill_question_options o1 WHERE o1.skill_question_id = sq_chk.id) = 4
          AND (SELECT COUNT(*) FROM skill_question_options o2 WHERE o2.skill_question_id = sq_chk.id AND o2.is_correct = 1) = 1
          AND EXISTS (
            SELECT 1 FROM skill_question_meta sqm_chk
            WHERE sqm_chk.skill_question_id = sq_chk.id
              AND CHAR_LENGTH(TRIM(sqm_chk.explanation)) > 0
          )
      ) < ${QUESTIONS_PER_SKILL}
  )
`;

export async function listCatalogReadyPaths() {
  const rows = await query(
    `SELECT cp.id, cp.slug, cp.name, cp.description, cp.image_url
     FROM career_paths cp
     WHERE ${CATALOG_READY_SQL}
     ORDER BY cp.id ASC`,
    []
  );

  return rows.map((row) => {
    const meta = CAREER_PATH_META[row.slug];
    return {
      id: Number(row.id),
      slug: row.slug,
      categoryParam: meta?.categoryParam || row.slug,
      label: meta?.label || row.name,
      description: meta?.description || row.description || "",
      avatar: resolveCareerPathImage(row.slug, row.image_url),
    };
  });
}

export async function getCatalogLearningPathBySlug(rawSlug) {
  const canonical = normalizeCategorySlug(rawSlug);
  if (canonical === "all") return null;

  const rows = await query(
    `SELECT cp.id, cp.slug, cp.name, cp.description, cp.image_url
     FROM career_paths cp
     WHERE cp.slug = ? AND ${CATALOG_READY_SQL}
     LIMIT 1`,
    [canonical]
  );

  if (!rows.length) return null;
  const row = rows[0];
  const meta = CAREER_PATH_META[row.slug];
  return {
    id: Number(row.id),
    slug: row.slug,
    categoryParam: meta?.categoryParam || row.slug,
    label: meta?.label || row.name,
    description: meta?.description || row.description || "",
    avatar: resolveCareerPathImage(row.slug, row.image_url),
  };
}
