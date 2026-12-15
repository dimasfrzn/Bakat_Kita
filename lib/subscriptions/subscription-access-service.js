import "server-only";

import pool from "@/lib/db/connection";
import { ensureSubscriptionTables } from "@/lib/subscriptions/subscription-schema";

/**
 * Adds calendar months in UTC using MySQL DATE_ADD-compatible end-of-month clamping.
 * Example: 2027-01-31T10:00:00Z + 1 month -> 2027-02-28T10:00:00Z.
 */
export function addCalendarMonthsUtc(baseDateInput, durationMonths) {
  const base = baseDateInput instanceof Date ? new Date(baseDateInput.getTime()) : new Date(baseDateInput);
  const months = Number(durationMonths);
  if (Number.isNaN(base.getTime()) || !Number.isInteger(months) || months < 1) {
    throw new Error("Parameter tanggal atau durasi subscription tidak valid.");
  }

  const startYear = base.getUTCFullYear();
  const startMonth = base.getUTCMonth();
  const startDay = base.getUTCDate();
  const hours = base.getUTCHours();
  const minutes = base.getUTCMinutes();
  const seconds = base.getUTCSeconds();
  const ms = base.getUTCMilliseconds();

  const totalMonths = startYear * 12 + startMonth + months;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = totalMonths % 12;

  const daysInTargetMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(startDay, daysInTargetMonth);

  return new Date(Date.UTC(targetYear, targetMonth, clampedDay, hours, minutes, seconds, ms));
}

export function toMysqlUtcDateTime(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return d.toISOString().slice(0, 19).replace("T", " ");
}

const inFlightSyncByUser = new Map();

async function runWithDeadlockRetry(fn, maxRetries = 2) {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (error) {
      if (
        attempt < maxRetries &&
        (error?.code === "ER_LOCK_DEADLOCK" || error?.errno === 1213)
      ) {
        attempt += 1;
        await new Promise((resolve) => setTimeout(resolve, 25 * attempt));
        continue;
      }
      throw error;
    }
  }
}

/**
 * Synchronizes subscription expirations, active grants (including newly published programs),
 * and effective `enrollments` status for a user. Safe, idempotent, and serialized per userId.
 */
export async function syncUserSubscriptionAccess(userId, existingConn = null) {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    return { hasActiveSubscription: false, effectiveExpiresAt: null };
  }

  // Coalesce concurrent in-process calls for the same userId (e.g. Promise.all in dashboard)
  if (!existingConn) {
    const existingPromise = inFlightSyncByUser.get(numericUserId);
    if (existingPromise) {
      return existingPromise;
    }

    const syncPromise = runWithDeadlockRetry(() =>
      executeSyncUserSubscriptionAccess(numericUserId, null)
    ).finally(() => {
      inFlightSyncByUser.delete(numericUserId);
    });

    inFlightSyncByUser.set(numericUserId, syncPromise);
    return syncPromise;
  }

  return executeSyncUserSubscriptionAccess(numericUserId, existingConn);
}

async function executeSyncUserSubscriptionAccess(numericUserId, existingConn = null) {
  await ensureSubscriptionTables();
  const executor = existingConn || pool;

  // 1. Expire past-due subscriptions and their SUBSCRIPTION grants in UTC
  await executor.execute(
    `UPDATE user_subscriptions
     SET status = 'EXPIRED', updated_at = NOW()
     WHERE user_id = ? AND status = 'ACTIVE' AND expires_at <= UTC_TIMESTAMP()`,
    [numericUserId]
  );

  await executor.execute(
    `UPDATE program_access_grants pag
     JOIN user_subscriptions us ON us.id = pag.user_subscription_id
     SET pag.status = 'EXPIRED', pag.updated_at = NOW()
     WHERE pag.user_id = ?
       AND pag.source_type = 'SUBSCRIPTION'
       AND pag.status = 'ACTIVE'
       AND (us.status <> 'ACTIVE' OR us.expires_at <= UTC_TIMESTAMP())`,
    [numericUserId]
  );

  // 2. Fetch all ACTIVE subscription periods that have not yet expired (starts_at <= NOW or queued future periods)
  const [activeSubs] = await executor.execute(
    `SELECT id, starts_at, expires_at,
            DATE_FORMAT(expires_at, '%Y-%m-%dT%H:%i:%s.000Z') AS expires_at_utc,
            (starts_at <= UTC_TIMESTAMP() AND expires_at > UTC_TIMESTAMP()) AS is_currently_valid
     FROM user_subscriptions
     WHERE user_id = ?
       AND status = 'ACTIVE'
       AND expires_at > UTC_TIMESTAMP()
     ORDER BY expires_at ASC, id ASC`,
    [numericUserId]
  );

  const currentlyValidSubs = activeSubs.filter((row) => Number(row.is_currently_valid) === 1);
  const hasActiveSubscription = currentlyValidSubs.length > 0;

  // 3. Ensure SUBSCRIPTION grants exist for all active programs across all non-expired periods
  // (so newly published programs are covered across current AND queued renewal periods without gaps)
  for (const sub of activeSubs) {
    await executor.execute(
      `INSERT INTO program_access_grants
         (user_id, program_id, source_type, program_order_id, user_subscription_id, status, expires_at)
       SELECT ?, p.id, 'SUBSCRIPTION', NULL, ?, 'ACTIVE', ?
       FROM programs p
       WHERE p.is_active = 1
       ON DUPLICATE KEY UPDATE
         status = 'ACTIVE',
         expires_at = VALUES(expires_at),
         updated_at = NOW()`,
      [numericUserId, sub.id, sub.expires_at]
    );
  }

  // 4. Project effective access into `enrollments`
  if (hasActiveSubscription) {
    await executor.execute(
      `INSERT INTO enrollments
         (status, user_id, class_id, program_id, enrolled_at, updated_at)
       SELECT 'ACTIVE', ?, NULL, p.id, NOW(), NOW()
       FROM programs p
       WHERE p.is_active = 1
       ON DUPLICATE KEY UPDATE
         status = IF(status = 'ARCHIVED', IF(completed_at IS NOT NULL, 'COMPLETED', 'ACTIVE'), status),
         updated_at = NOW()`,
      [numericUserId]
    );
  }

  // 5. Ensure any existing PURCHASE enrollment has an active PURCHASE grant, never stays ARCHIVED,
  // and archive only enrollments that have NO active PURCHASE or currently-valid SUBSCRIPTION grant
  await executor.execute(
    `INSERT IGNORE INTO program_access_grants
       (user_id, program_id, source_type, program_order_id, user_subscription_id, status, expires_at)
     SELECT e.user_id, e.program_id, 'PURCHASE', e.order_id, NULL, 'ACTIVE', NULL
     FROM enrollments e
     JOIN program_orders po ON po.id = e.order_id AND po.status = 'PAID'
     WHERE e.user_id = ?
       AND e.order_id IS NOT NULL
       AND e.program_id IS NOT NULL`,
    [numericUserId]
  );

  await executor.execute(
    `UPDATE enrollments e
     JOIN program_access_grants pag
       ON pag.user_id = e.user_id
      AND pag.program_id = e.program_id
      AND pag.source_type = 'PURCHASE'
      AND pag.status = 'ACTIVE'
     SET e.status = IF(e.completed_at IS NOT NULL, 'COMPLETED', 'ACTIVE'),
         e.updated_at = NOW()
     WHERE e.user_id = ?
       AND e.status = 'ARCHIVED'`,
    [numericUserId]
  );

  await executor.execute(
    `UPDATE enrollments e
     SET e.status = 'ARCHIVED', e.updated_at = NOW()
     WHERE e.user_id = ?
       AND e.program_id IS NOT NULL
       AND e.class_id IS NULL
       AND e.order_id IS NULL
       AND e.status = 'ACTIVE'
       AND NOT EXISTS (
         SELECT 1
         FROM program_access_grants pag
         LEFT JOIN user_subscriptions us ON us.id = pag.user_subscription_id
         WHERE pag.user_id = e.user_id
           AND pag.program_id = e.program_id
           AND pag.status = 'ACTIVE'
           AND (
             (pag.source_type = 'PURCHASE' AND pag.program_order_id IS NOT NULL)
             OR
             (pag.source_type = 'SUBSCRIPTION'
              AND us.status = 'ACTIVE'
              AND us.starts_at <= UTC_TIMESTAMP()
              AND us.expires_at > UTC_TIMESTAMP())
           )
       )`,
    [numericUserId]
  );

  const effectiveExpiresAt =
    activeSubs.length > 0 ? activeSubs[activeSubs.length - 1].expires_at_utc : null;

  return {
    hasActiveSubscription,
    effectiveExpiresAt,
  };
}

/**
 * Returns the user's active subscription summary after real-time UTC sync.
 */
export async function getActiveSubscriptionSummary(userId) {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    return {
      hasActiveSubscription: false,
      effectiveExpiresAt: null,
      currentPlan: null,
      activePeriodsCount: 0,
    };
  }

  await syncUserSubscriptionAccess(numericUserId);

  const [rows] = await pool.execute(
    `SELECT us.id,
            DATE_FORMAT(us.starts_at, '%Y-%m-%dT%H:%i:%s.000Z') AS starts_at_utc,
            DATE_FORMAT(us.expires_at, '%Y-%m-%dT%H:%i:%s.000Z') AS expires_at_utc,
            (us.starts_at <= UTC_TIMESTAMP()) AS has_started,
            sp.slug AS plan_slug, sp.name AS plan_name, sp.duration_months
     FROM user_subscriptions us
     JOIN subscription_plans sp ON sp.id = us.plan_id
     WHERE us.user_id = ?
       AND us.status = 'ACTIVE'
       AND us.expires_at > UTC_TIMESTAMP()
     ORDER BY (us.starts_at <= UTC_TIMESTAMP()) DESC, us.expires_at ASC, us.id ASC`,
    [numericUserId]
  );

  const currentlyActive = rows.filter((r) => Number(r.has_started) === 1);
  if (!currentlyActive.length) {
    return {
      hasActiveSubscription: false,
      effectiveExpiresAt: null,
      currentPlan: null,
      activePeriodsCount: 0,
    };
  }

  const current = currentlyActive[0];
  const lastPeriod = rows[rows.length - 1];

  return {
    hasActiveSubscription: true,
    effectiveExpiresAt: lastPeriod.expires_at_utc,
    currentPlan: {
      subscriptionId: String(current.id),
      planSlug: current.plan_slug,
      planName: current.plan_name,
      durationMonths: Number(current.duration_months),
      startsAt: current.starts_at_utc,
      expiresAt: lastPeriod.expires_at_utc,
    },
    activePeriodsCount: rows.length,
  };
}

/**
 * Verifies whether `userId` currently has a valid active entitlement (PURCHASE or active SUBSCRIPTION)
 * for `programId`. Enforces `starts_at <= UTC_TIMESTAMP() < expires_at`.
 */
export async function assertActiveProgramAccess(userId, programId) {
  const numericUserId = Number(userId);
  const numericProgramId = Number(programId);
  if (!Number.isInteger(numericUserId) || !Number.isInteger(numericProgramId)) {
    return { allowed: false, sourceTypes: [], enrollment: null };
  }

  await syncUserSubscriptionAccess(numericUserId);

  const [enrollments] = await pool.execute(
    `SELECT id, status, order_id, enrolled_at, completed_at
     FROM enrollments
     WHERE user_id = ? AND program_id = ?
     ORDER BY enrolled_at DESC, id DESC
     LIMIT 1`,
    [numericUserId, numericProgramId]
  );

  if (!enrollments.length || enrollments[0].status === "ARCHIVED") {
    return { allowed: false, sourceTypes: [], enrollment: enrollments[0] || null };
  }

  const [grants] = await pool.execute(
    `SELECT pag.source_type
     FROM program_access_grants pag
     LEFT JOIN user_subscriptions us ON us.id = pag.user_subscription_id
     WHERE pag.user_id = ?
       AND pag.program_id = ?
       AND pag.status = 'ACTIVE'
       AND (
         (pag.source_type = 'PURCHASE' AND pag.program_order_id IS NOT NULL)
         OR
         (pag.source_type = 'SUBSCRIPTION'
          AND us.status = 'ACTIVE'
          AND us.starts_at <= UTC_TIMESTAMP()
          AND us.expires_at > UTC_TIMESTAMP())
       )`,
    [numericUserId, numericProgramId]
  );

  const sourceTypes = [...new Set(grants.map((g) => g.source_type))];
  if (sourceTypes.length === 0) {
    return { allowed: false, sourceTypes: [], enrollment: enrollments[0] };
  }

  return {
    allowed: true,
    sourceTypes,
    enrollment: enrollments[0],
  };
}
