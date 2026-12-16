import "server-only";

import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";

let ensureNotifPromise = null;

async function runEnsureNotificationSchema() {
  const [cols] = await pool.execute(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notifications'`
  );
  const colSet = new Set(cols.map((c) => c.COLUMN_NAME));
  const alters = [];

  if (!colSet.has("event_key")) {
    alters.push("ADD COLUMN event_key VARCHAR(160) NULL AFTER link_url");
  }
  if (!colSet.has("reference_type")) {
    alters.push("ADD COLUMN reference_type VARCHAR(60) NULL AFTER event_key");
  }
  if (!colSet.has("reference_id")) {
    alters.push("ADD COLUMN reference_id BIGINT UNSIGNED NULL AFTER reference_type");
  }
  if (alters.length) {
    await pool.execute(`ALTER TABLE notifications ${alters.join(", ")}`);
  }

  const [idxs] = await pool.execute(
    `SELECT INDEX_NAME
     FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'notifications'`
  );
  const idxSet = new Set(idxs.map((i) => i.INDEX_NAME));
  if (!idxSet.has("uq_notifications_user_event")) {
    await pool.execute(
      `ALTER TABLE notifications ADD UNIQUE KEY uq_notifications_user_event (user_id, event_key)`
    );
  }
}

export async function ensureNotificationSchema() {
  if (!ensureNotifPromise) {
    ensureNotifPromise = runEnsureNotificationSchema().catch((err) => {
      ensureNotifPromise = null;
      throw err;
    });
  }
  return ensureNotifPromise;
}

function toIso(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

/**
 * Menyisipkan notifikasi secara idempoten (0 duplikasi untuk event_key yang sama).
 * Kegagalan penulisan notifikasi dicatat ke log dan tidak pernah melempar error ke transaksi utama.
 */
export async function createNotificationIdempotent({
  userId,
  type = "SYSTEM",
  title,
  body = "",
  linkUrl = null,
  eventKey = null,
  referenceType = null,
  referenceId = null,
}) {
  const uid = Number(userId);
  if (!Number.isSafeInteger(uid) || uid < 1 || !title) return false;

  try {
    await ensureNotificationSchema();
    const safeEventKey =
      typeof eventKey === "string" && eventKey.trim()
        ? eventKey.trim().slice(0, 160)
        : null;
    const safeRefId =
      referenceId !== null && referenceId !== undefined && /^\d+$/.test(String(referenceId))
        ? Number(referenceId)
        : null;

    const [res] = await pool.execute(
      `INSERT IGNORE INTO notifications
         (user_id, type, title, body, link_url, event_key, reference_type, reference_id, read_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, NOW())`,
      [
        uid,
        String(type || "SYSTEM").slice(0, 60),
        String(title).slice(0, 160),
        String(body || "").slice(0, 500),
        linkUrl ? String(linkUrl).slice(0, 255) : null,
        safeEventKey,
        referenceType ? String(referenceType).slice(0, 60) : null,
        safeRefId,
      ]
    );
    return Number(res.affectedRows ?? 0) > 0;
  } catch (error) {
    console.error("[notifications.create] failed", error?.code || error?.name || "Error");
    return false;
  }
}

export async function notifyUsersByRole({
  role,
  verifiedMentorsOnly = false,
  programId = null,
  type = "SYSTEM",
  title,
  body = "",
  linkUrl = null,
  eventKeyPrefix = null,
  referenceType = null,
  referenceId = null,
  excludeUserId = null,
}) {
  try {
    let sql = `SELECT DISTINCT u.id FROM users u`;
    const params = [];
    if (role === "MENTOR" && verifiedMentorsOnly) {
      sql += ` JOIN mentor_profiles mp ON mp.user_id = u.id AND mp.verification_status = 'VERIFIED'`;
    }
    const parsedProgramId = Number(programId);
    if (role === "MENTOR" && Number.isInteger(parsedProgramId) && parsedProgramId > 0) {
      sql += ` JOIN mentor_program_assignments mpa ON mpa.mentor_user_id = u.id AND mpa.program_id = ? AND mpa.is_active = 1`;
      params.push(parsedProgramId);
    }
    sql += ` WHERE u.role = ? AND u.status = 'ACTIVE'`;
    params.push(role);
    if (excludeUserId) {
      sql += ` AND u.id <> ?`;
      params.push(Number(excludeUserId));
    }

    const [rows] = await pool.execute(sql, params);
    let sentCount = 0;
    for (const row of rows) {
      const uid = Number(row.id);
      const inserted = await createNotificationIdempotent({
        userId: uid,
        type,
        title,
        body,
        linkUrl,
        eventKey: eventKeyPrefix ? `${eventKeyPrefix}:u${uid}` : null,
        referenceType,
        referenceId,
      });
      if (inserted) sentCount += 1;
    }
    return sentCount;
  } catch (error) {
    console.error("[notifications.role] failed", error?.code || error?.name || "Error");
    return 0;
  }
}

export async function syncSubscriptionExpiryNotifications(userId) {
  const uid = Number(userId);
  if (!Number.isSafeInteger(uid) || uid < 1) return;

  try {
    const [subs] = await pool.execute(
      `SELECT id, status, expires_at,
              TIMESTAMPDIFF(HOUR, UTC_TIMESTAMP(), expires_at) AS hours_left
       FROM user_subscriptions
       WHERE user_id = ?
         AND status IN ('ACTIVE', 'EXPIRED')
         AND expires_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 7 DAY)
       ORDER BY expires_at DESC
       LIMIT 5`,
      [uid]
    );

    for (const sub of subs) {
      const hoursLeft = Number(sub.hours_left ?? 0);
      if (sub.status === "ACTIVE" && hoursLeft > 0 && hoursLeft <= 72) {
        const daysLeft = Math.max(1, Math.ceil(hoursLeft / 24));
        await createNotificationIdempotent({
          userId: uid,
          type: "SUBSCRIPTION_EXPIRING",
          title: "Langganan Program Akan Segera Berakhir",
          body: `Masa aktif langganan Anda tersisa sekitar ${daysLeft} hari. Perpanjang paket di Account Center agar akses belajar tetap terbuka.`,
          linkUrl: "/profile?tab=subscription",
          eventKey: `sub_expiring:${sub.id}`,
          referenceType: "USER_SUBSCRIPTION",
          referenceId: sub.id,
        });
      } else if (sub.status === "EXPIRED" || hoursLeft <= 0) {
        await createNotificationIdempotent({
          userId: uid,
          type: "SUBSCRIPTION_EXPIRED",
          title: "Masa Aktif Langganan Telah Berakhir",
          body: "Langganan program Anda telah berakhir. Aktifkan paket baru di halaman Program atau Account Center untuk melanjutkan akses.",
          linkUrl: "/profile?tab=subscription",
          eventKey: `sub_expired:${sub.id}`,
          referenceType: "USER_SUBSCRIPTION",
          referenceId: sub.id,
        });
      }
    }
  } catch {
    // Ignore optional subscription table errors
  }
}

export async function listUserNotifications(userId, limit = 20) {
  const uid = Number(userId);
  if (!Number.isSafeInteger(uid) || uid < 1) {
    return { items: [], unreadCount: 0 };
  }

  await ensureNotificationSchema();
  await syncSubscriptionExpiryNotifications(uid);

  const safeLimit = Number.isSafeInteger(limit) ? Math.min(Math.max(limit, 1), 30) : 20;

  const [rows, countRows] = await Promise.all([
    query(
      `SELECT id, type, title, body, link_url, reference_type, reference_id, read_at, created_at
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT ${safeLimit}`,
      [uid]
    ),
    query(
      `SELECT COUNT(*) AS total
       FROM notifications
       WHERE user_id = ? AND read_at IS NULL`,
      [uid]
    ),
  ]);

  return {
    items: rows.map((r) => ({
      id: Number(r.id),
      type: r.type,
      title: r.title,
      body: r.body,
      linkUrl: r.link_url || null,
      referenceType: r.reference_type || null,
      referenceId: r.reference_id ? Number(r.reference_id) : null,
      isRead: Boolean(r.read_at),
      readAt: toIso(r.read_at),
      createdAt: toIso(r.created_at),
    })),
    unreadCount: Number(countRows[0]?.total ?? 0),
  };
}

export async function markUserNotificationsRead(userId, notificationId = null) {
  const uid = Number(userId);
  if (!Number.isSafeInteger(uid) || uid < 1) return false;

  if (notificationId && /^\d+$/.test(String(notificationId))) {
    await pool.execute(
      `UPDATE notifications
       SET read_at = COALESCE(read_at, UTC_TIMESTAMP())
       WHERE id = ? AND user_id = ?`,
      [Number(notificationId), uid]
    );
    return true;
  }

  await pool.execute(
    `UPDATE notifications
     SET read_at = UTC_TIMESTAMP()
     WHERE user_id = ? AND read_at IS NULL`,
    [uid]
  );
  return true;
}
