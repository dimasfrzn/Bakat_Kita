import "server-only";

import pool from "@/lib/db/connection";
import { syncUserSubscriptionAccess } from "@/lib/subscriptions/subscription-access-service";

export async function getOrderedProgramLessons(programId) {
  const [rows] = await pool.execute(
    `SELECT pl.id AS lesson_id, pl.stage_id, ps.stage_number, ps.title AS stage_title,
            pl.order_no AS lesson_order, pl.title AS lesson_title, pl.description, pl.video_url,
            COALESCE(pl.is_required, 1) AS is_required
     FROM program_lessons pl
     JOIN program_stages ps ON ps.id = pl.stage_id
     WHERE ps.program_id = ? AND COALESCE(pl.content_status, 'PUBLISHED') = 'PUBLISHED'
     ORDER BY ps.stage_number ASC, ps.id ASC, pl.order_no ASC, pl.id ASC`,
    [programId]
  );
  return rows;
}

export async function getOrderedProgramStages(programId) {
  const [rows] = await pool.execute(
    `SELECT id AS stage_id, stage_number, title AS stage_title, goal AS stage_goal
     FROM program_stages
     WHERE program_id = ?
     ORDER BY stage_number ASC, id ASC`,
    [programId]
  );
  return rows;
}

export function safeJsonParse(raw, fallback = null) {
  if (!raw || typeof raw !== "string") return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export async function getFirstActiveEnrollmentProgram(userId) {
  await syncUserSubscriptionAccess(userId);
  const [rows] = await pool.execute(
    `SELECT p.id AS program_id, p.slug AS program_slug, p.title AS program_name
     FROM enrollments e
     JOIN programs p ON p.id = e.program_id
     WHERE e.user_id = ? AND e.status IN ('ACTIVE', 'COMPLETED') AND p.is_active = 1
     ORDER BY FIELD(e.status, 'ACTIVE', 'COMPLETED'), e.updated_at DESC, e.id DESC
     LIMIT 1`,
    [userId]
  );
  if (!rows.length) return null;
  return {
    programId: Number(rows[0].program_id),
    programSlug: rows[0].program_slug,
    programName: rows[0].program_name,
  };
}
