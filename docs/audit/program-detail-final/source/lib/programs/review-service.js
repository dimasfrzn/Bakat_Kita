import "server-only";
import pool from "@/lib/db/connection";

export async function getOwnedProgramReview(userId, programId) {
  const [rows] = await pool.execute(
    `SELECT rating, review_text AS comment, created_at
     FROM program_reviews WHERE user_id=? AND program_id=? LIMIT 1`,
    [userId, programId]
  );
  return rows[0] ?? null;
}
