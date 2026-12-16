import "server-only";

import { query } from "@/lib/db/query";
import { resolveCareerPathImage } from "@/lib/programs/learning-paths";
import { CATALOG_READY_SQL } from "@/lib/career/readiness-service";
import { toPublicReviewerLabel } from "@/lib/programs/review-display";
import { listPublicLearningPaths, listPublicPrograms } from "@/lib/programs/catalog-service";

const HOMEPAGE_TESTIMONIAL_LIMIT = 3;
const HOMEPAGE_FEATURED_PROGRAMS_LIMIT = 3;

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
  const safeLimit = Number.isSafeInteger(limit) ? Math.min(Math.max(limit, 1), 12) : HOMEPAGE_TESTIMONIAL_LIMIT;

  const rows = await query(
    `SELECT r.id, r.rating, r.review_text, r.created_at,
            p.title AS program_title,
            u.status AS reviewer_status,
            pr.full_name AS reviewer_name,
            pr.avatar_file_id AS reviewer_avatar_file_id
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
      const isActive = String(row.reviewer_status || "").toUpperCase() === "ACTIVE";
      const avatarFileId = toPositiveId(row.reviewer_avatar_file_id);
      return {
        id,
        rating,
        comment: String(row.review_text).trim(),
        programTitle: row.program_title,
        reviewerLabel: toPublicReviewerLabel(row.reviewer_name, row.reviewer_status),
        avatarUrl: isActive && avatarFileId ? `/api/public/testimonials/avatar/${encodeURIComponent(String(avatarFileId))}` : null,
      };
    })
    .filter(Boolean);
}

/**
 * Statistik real platform untuk strip social proof Beranda.
 * Menggunakan COUNT(DISTINCT e.user_id) secara global agar 1 peserta yang
 * mendaftar di lebih dari satu program/bidang tidak terhitung ganda.
 */
export async function getHomepagePlatformStats() {
  const [programRows, pathRows, participantRows, mentorRows] = await Promise.all([
    query(
      `SELECT COUNT(*) AS total
       FROM programs p
       JOIN career_paths cp ON cp.id = p.career_path_id
       WHERE p.is_active = 1
         AND ${CATALOG_READY_SQL}`,
      []
    ),
    query(
      `SELECT COUNT(*) AS total
       FROM career_paths cp
       WHERE ${CATALOG_READY_SQL}`,
      []
    ),
    query(
      `SELECT COUNT(DISTINCT e.user_id) AS total
       FROM enrollments e
       JOIN programs p ON p.id = e.program_id
       WHERE p.is_active = 1
         AND e.status IN ('ACTIVE', 'COMPLETED')`,
      []
    ),
    query(
      `SELECT COUNT(DISTINCT mp.user_id) AS total
       FROM mentor_profiles mp
       JOIN users u ON u.id = mp.user_id
       JOIN mentor_mentoring_settings mms ON mms.mentor_user_id = mp.user_id
       WHERE mp.verification_status = 'VERIFIED'
         AND u.status = 'ACTIVE'
         AND mms.is_mentoring_enabled = 1`,
      []
    ),
  ]);

  return {
    activePrograms: Number(programRows[0]?.total ?? 0),
    careerPathCount: Number(pathRows[0]?.total ?? 0),
    uniqueParticipants: Number(participantRows[0]?.total ?? 0),
    verifiedMentors: Number(mentorRows[0]?.total ?? 0),
  };
}

/**
 * Data terpadu untuk Interactive Career & Learning Explorer di Beranda.
 * Menggabungkan Career Path (Core/Support Skills), statistik Bidang Belajar,
 * dan maksimal 3 Program Unggulan aktif yang tersedia publik per bidang.
 */
export async function listHomepageCareerLearningExplorer(
  featuredLimit = HOMEPAGE_FEATURED_PROGRAMS_LIMIT
) {
  const safeLimit = Number.isSafeInteger(featuredLimit)
    ? Math.min(Math.max(featuredLimit, 1), 6)
    : HOMEPAGE_FEATURED_PROGRAMS_LIMIT;

  const [careerPaths, learningPaths, publicPrograms] = await Promise.all([
    listHomepageCareerPaths(),
    listPublicLearningPaths(),
    listPublicPrograms(),
  ]);

  const learningBySlug = new Map(learningPaths.map((item) => [item.slug, item]));

  const programsByPathSlug = new Map();
  for (const program of publicPrograms) {
    const pathSlug = program?.careerPath?.slug;
    if (!pathSlug || typeof program.slug !== "string" || !program.slug.trim()) continue;
    if (!programsByPathSlug.has(pathSlug)) programsByPathSlug.set(pathSlug, []);
    programsByPathSlug.get(pathSlug).push(program);
  }

  for (const list of programsByPathSlug.values()) {
    list.sort((a, b) => {
      const partDiff = Number(b.stats?.participantCount ?? 0) - Number(a.stats?.participantCount ?? 0);
      if (partDiff !== 0) return partDiff;
      const ratingA = a.stats?.averageRating == null ? -1 : Number(a.stats.averageRating);
      const ratingB = b.stats?.averageRating == null ? -1 : Number(b.stats.averageRating);
      if (ratingB !== ratingA) return ratingB - ratingA;
      return Number(a.id) - Number(b.id);
    });
  }

  return careerPaths.map((cp) => {
    const learning = learningBySlug.get(cp.slug);
    const featuredPrograms = (programsByPathSlug.get(cp.slug) || [])
      .slice(0, safeLimit)
      .map((program) => ({
        id: program.id,
        slug: program.slug,
        name: program.name,
        description: program.description || "",
        image: program.image,
        priceIdr: program.priceIdr,
        currency: program.currency,
        stats: {
          participantCount: Number(program.stats?.participantCount ?? 0),
          averageRating: program.stats?.averageRating ?? null,
          reviewCount: Number(program.stats?.reviewCount ?? 0),
          moduleCount: Number(program.stats?.moduleCount ?? 0),
          materialCount: Number(program.stats?.materialCount ?? 0),
        },
      }));

    return {
      id: cp.id,
      slug: cp.slug,
      categoryParam: learning?.categoryParam || cp.slug,
      name: learning?.name || cp.name,
      careerPathName: cp.name,
      description: cp.description || learning?.description || "",
      image: learning?.avatar || cp.image,
      coreSkills: cp.coreSkills,
      supportSkills: cp.supportSkills,
      stats: learning?.stats || {
        programCount: featuredPrograms.length,
        participantCount: 0,
        moduleCount: 0,
        materialCount: 0,
        averageRating: null,
        reviewCount: 0,
      },
      featuredPrograms,
    };
  });
}
