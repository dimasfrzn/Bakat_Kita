import "server-only";
import pool from "@/lib/db/connection";
import { toPublicReviewerLabel } from "@/lib/programs/review-display";

export async function getOwnedProgramReview(userId, programId) {
  const [rows] = await pool.execute(
    `SELECT rating, review_text AS comment, created_at
     FROM program_reviews WHERE user_id=? AND program_id=? LIMIT 1`,
    [userId, programId]
  );
  return rows[0] ?? null;
}

const SORT_ORDER_SQL = Object.freeze({
  newest: "r.created_at DESC, r.id DESC",
  oldest: "r.created_at ASC, r.id ASC",
  highest: "r.rating DESC, r.created_at DESC, r.id DESC",
  lowest: "r.rating ASC, r.created_at DESC, r.id DESC",
});

export async function listPublicProgramReviews({
  programId,
  rating = null,
  sort = "newest",
  page = 1,
  limit = 5,
}) {
  const safeLimit = Number.isSafeInteger(limit) ? Math.min(Math.max(limit, 1), 20) : 5;
  const safePage = Number.isSafeInteger(page) ? Math.max(page, 1) : 1;
  const orderBy = SORT_ORDER_SQL[sort] || SORT_ORDER_SQL.newest;
  const hasRatingFilter =
    Number.isSafeInteger(rating) && rating >= 1 && rating <= 5;

  const whereClause = hasRatingFilter
    ? `WHERE r.program_id = ? AND r.rating = ?
       AND EXISTS (
         SELECT 1 FROM certificates cert
         WHERE cert.enrollment_id = r.enrollment_id
           AND cert.program_id = r.program_id
           AND cert.status = 'ISSUED'
       )`
    : `WHERE r.program_id = ?
       AND EXISTS (
         SELECT 1 FROM certificates cert
         WHERE cert.enrollment_id = r.enrollment_id
           AND cert.program_id = r.program_id
           AND cert.status = 'ISSUED'
       )`;
  const baseParams = hasRatingFilter ? [programId, rating] : [programId];

  const [[countRow]] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM program_reviews r
     ${whereClause}`,
    baseParams
  );

  const totalItems = Number(countRow?.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(totalItems / safeLimit));
  const currentPage = Math.min(safePage, totalPages);
  const offset = (currentPage - 1) * safeLimit;

  const [rows] = await pool.execute(
    `SELECT r.id, r.rating, r.review_text, r.created_at,
            u.status AS reviewer_status, pr.full_name AS reviewer_name
     FROM program_reviews r
     JOIN users u ON u.id = r.user_id
     LEFT JOIN profiles pr ON pr.user_id = u.id
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT ${safeLimit} OFFSET ${offset}`,
    baseParams
  );

  return {
    items: rows.map((row) => ({
      id: Number(row.id),
      rating: Number(row.rating),
      comment: row.review_text,
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
      reviewerLabel: toPublicReviewerLabel(row.reviewer_name, row.reviewer_status),
    })),
    pagination: {
      page: currentPage,
      limit: safeLimit,
      totalItems,
      totalPages,
    },
  };
}
