import "server-only";

import pool from "@/lib/db/connection";

let ensureTablePromise = null;

/**
 * Ensures the `user_activities` table exists without modifying existing tables or data.
 */
export async function ensureUserActivitiesTable() {
  if (ensureTablePromise) return ensureTablePromise;

  ensureTablePromise = pool.execute(`
    CREATE TABLE IF NOT EXISTS user_activities (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      user_id BIGINT UNSIGNED NOT NULL,
      activity_type VARCHAR(60) NOT NULL,
      title VARCHAR(160) NOT NULL,
      detail VARCHAR(255) NOT NULL,
      target_type VARCHAR(40) NULL,
      target_id VARCHAR(80) NULL,
      dedupe_key VARCHAR(120) NULL,
      metadata_json JSON NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      KEY idx_user_activities_user_created (user_id, created_at DESC, id DESC),
      KEY idx_user_activities_dedupe (user_id, dedupe_key, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  return ensureTablePromise;
}

/**
 * Records a user activity in `user_activities` with optional deduplication.
 * Never throws so primary user flows are never blocked by telemetry failures.
 */
export async function recordUserActivity({
  userId,
  activityType,
  title,
  detail,
  targetType = null,
  targetId = null,
  dedupeKey = null,
  dedupeWindowSeconds = 60,
  metadata = null,
  createdAt = null,
}) {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    return { recorded: false, reason: "INVALID_USER" };
  }

  const safeType = String(activityType || "").trim().slice(0, 60);
  const safeTitle = String(title || "").trim().slice(0, 160);
  const safeDetail = String(detail || "").trim().slice(0, 255);
  if (!safeType || !safeTitle) {
    return { recorded: false, reason: "INVALID_PAYLOAD" };
  }

  try {
    await ensureUserActivitiesTable();

    const safeDedupeKey = dedupeKey ? String(dedupeKey).trim().slice(0, 120) : null;
    if (safeDedupeKey) {
      if (dedupeWindowSeconds && dedupeWindowSeconds > 0) {
        const [existing] = await pool.execute(
          `SELECT id
           FROM user_activities
           WHERE user_id = ?
             AND dedupe_key = ?
             AND created_at >= DATE_SUB(NOW(), INTERVAL ? SECOND)
           LIMIT 1`,
          [numericUserId, safeDedupeKey, Number(dedupeWindowSeconds)]
        );
        if (existing.length > 0) {
          return { recorded: false, deduplicated: true };
        }
      } else {
        const [existing] = await pool.execute(
          `SELECT id
           FROM user_activities
           WHERE user_id = ? AND dedupe_key = ?
           LIMIT 1`,
          [numericUserId, safeDedupeKey]
        );
        if (existing.length > 0) {
          return { recorded: false, deduplicated: true };
        }
      }
    }

    const safeTargetType = targetType ? String(targetType).trim().slice(0, 40) : null;
    const safeTargetId = targetId != null ? String(targetId).trim().slice(0, 80) : null;
    const safeMetadata = metadata ? JSON.stringify(metadata) : null;

    if (createdAt) {
      await pool.execute(
        `INSERT INTO user_activities
           (user_id, activity_type, title, detail, target_type, target_id, dedupe_key, metadata_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          numericUserId,
          safeType,
          safeTitle,
          safeDetail,
          safeTargetType,
          safeTargetId,
          safeDedupeKey,
          safeMetadata,
          createdAt,
        ]
      );
    } else {
      await pool.execute(
        `INSERT INTO user_activities
           (user_id, activity_type, title, detail, target_type, target_id, dedupe_key, metadata_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          numericUserId,
          safeType,
          safeTitle,
          safeDetail,
          safeTargetType,
          safeTargetId,
          safeDedupeKey,
          safeMetadata,
        ]
      );
    }

    return { recorded: true };
  } catch (error) {
    console.error("[activity.recordUserActivity] failed:", error?.message || error);
    return { recorded: false, reason: "DB_ERROR" };
  }
}

/**
 * Seeds `user_activities` from existing real DB records only when the user has 0 activity rows yet.
 */
export async function syncHistoricalActivitiesIfEmpty(userId) {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) return;

  await ensureUserActivitiesTable();

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS cnt FROM user_activities WHERE user_id = ?`,
    [numericUserId]
  );
  if (Number(countRows[0]?.cnt || 0) > 0) return;

  const [
    [paidOrders],
    [discoveries],
    [skillAssessments],
    [lessonCompletions],
    [passedQuizzes],
  ] = await Promise.all([
    pool.execute(
      `SELECT po.id, p.title AS program_title, COALESCE(po.paid_at, po.updated_at, po.created_at) AS event_at
       FROM program_orders po
       JOIN programs p ON p.id = po.program_id
       WHERE po.user_id = ? AND po.status = 'PAID'
       ORDER BY event_at DESC
       LIMIT 10`,
      [numericUserId]
    ),
    pool.execute(
      `SELECT id, completed_at AS event_at
       FROM discovery_attempts
       WHERE user_id = ? AND status = 'COMPLETED' AND completed_at IS NOT NULL
       ORDER BY completed_at DESC
       LIMIT 5`,
      [numericUserId]
    ),
    pool.execute(
      `SELECT sa.id, cp.name AS career_path_name, sa.completed_at AS event_at
       FROM skill_assessment_attempts sa
       JOIN career_paths cp ON cp.id = sa.career_path_id
       WHERE sa.user_id = ? AND sa.status = 'COMPLETED' AND sa.completed_at IS NOT NULL
       ORDER BY sa.completed_at DESC
       LIMIT 5`,
      [numericUserId]
    ),
    pool.execute(
      `SELECT plp.id, p.title AS program_title, pl.title AS lesson_title, plp.completed_at AS event_at
       FROM program_lesson_progress plp
       JOIN programs p ON p.id = plp.program_id
       JOIN program_lessons pl ON pl.id = plp.lesson_id
       WHERE plp.user_id = ? AND plp.completed_at IS NOT NULL
       ORDER BY plp.completed_at DESC
       LIMIT 10`,
      [numericUserId]
    ),
    pool.execute(
      `SELECT psp.id, p.title AS program_title, ps.title AS stage_title, psp.quiz_passed_at AS event_at
       FROM program_stage_progress psp
       JOIN programs p ON p.id = psp.program_id
       JOIN program_stages ps ON ps.id = psp.stage_id
       WHERE psp.user_id = ? AND psp.quiz_passed = 1 AND psp.quiz_passed_at IS NOT NULL
       ORDER BY psp.quiz_passed_at DESC
       LIMIT 10`,
      [numericUserId]
    ),
  ]);

  const tasks = [];

  for (const row of paidOrders) {
    tasks.push(
      recordUserActivity({
        userId: numericUserId,
        activityType: "PROGRAM_PURCHASED",
        title: "Membeli program belajar",
        detail: row.program_title,
        targetType: "PROGRAM_ORDER",
        targetId: row.id,
        dedupeKey: `backfill:order_paid:${row.id}`,
        dedupeWindowSeconds: 0,
        createdAt: row.event_at,
      })
    );
  }

  for (const row of discoveries) {
    tasks.push(
      recordUserActivity({
        userId: numericUserId,
        activityType: "CAREER_DISCOVERY_COMPLETED",
        title: "Mengikuti Career Discovery",
        detail: "Menyelesaikan assessment minat karier (RIASEC)",
        targetType: "DISCOVERY_ATTEMPT",
        targetId: row.id,
        dedupeKey: `backfill:discovery_completed:${row.id}`,
        dedupeWindowSeconds: 0,
        createdAt: row.event_at,
      })
    );
  }

  for (const row of skillAssessments) {
    tasks.push(
      recordUserActivity({
        userId: numericUserId,
        activityType: "SKILL_ASSESSMENT_COMPLETED",
        title: "Menyelesaikan Skill Assessment",
        detail: `${row.career_path_name} — Analisis kesenjangan skill diperbarui`,
        targetType: "SKILL_ASSESSMENT",
        targetId: row.id,
        dedupeKey: `backfill:skill_assessment:${row.id}`,
        dedupeWindowSeconds: 0,
        createdAt: row.event_at,
      })
    );
  }

  for (const row of lessonCompletions) {
    tasks.push(
      recordUserActivity({
        userId: numericUserId,
        activityType: "LESSON_COMPLETED",
        title: "Menyelesaikan materi pembelajaran",
        detail: `${row.program_title} – ${row.lesson_title}`,
        targetType: "LESSON",
        targetId: row.id,
        dedupeKey: `backfill:lesson_completed:${row.id}`,
        dedupeWindowSeconds: 0,
        createdAt: row.event_at,
      })
    );
  }

  for (const row of passedQuizzes) {
    tasks.push(
      recordUserActivity({
        userId: numericUserId,
        activityType: "QUIZ_PASSED",
        title: "Menyelesaikan kuis",
        detail: `${row.program_title} – Kuis ${row.stage_title}`,
        targetType: "STAGE_QUIZ",
        targetId: row.id,
        dedupeKey: `backfill:quiz_passed:${row.id}`,
        dedupeWindowSeconds: 0,
        createdAt: row.event_at,
      })
    );
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
}

/**
 * Lists activities strictly scoped to the authenticated `userId`.
 */
export async function listUserActivities(userId, { page = 1, pageSize = 15 } = {}) {
  const numericUserId = Number(userId);
  const safePageSize = Math.trunc(Math.min(50, Math.max(1, Number(pageSize) || 15)));
  const safePage = Math.trunc(Math.max(1, Number(page) || 1));
  const offset = (safePage - 1) * safePageSize;

  await ensureUserActivitiesTable();
  await syncHistoricalActivitiesIfEmpty(numericUserId);

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM user_activities WHERE user_id = ?`,
    [numericUserId]
  );
  const total = Number(countRows[0]?.total || 0);

  const [rows] = await pool.execute(
    `SELECT id, activity_type, title, detail, target_type, target_id, created_at
     FROM user_activities
     WHERE user_id = ?
     ORDER BY created_at DESC, id DESC
     LIMIT ${safePageSize} OFFSET ${offset}`,
    [numericUserId]
  );

  return {
    items: rows.map((row) => ({
      id: String(row.id),
      activityType: row.activity_type,
      title: row.title,
      detail: row.detail,
      targetType: row.target_type,
      targetId: row.target_id,
      createdAt: row.created_at,
    })),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages: Math.max(1, Math.ceil(total / safePageSize)),
    hasMore: offset + rows.length < total,
  };
}
