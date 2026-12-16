import "server-only";

import crypto from "node:crypto";
import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { isSensitiveAuditKey, logAdminAuditWithConn } from "@/lib/admin/audit-service";
import { ensureNotificationSchema } from "@/lib/notifications/notification-service";

function toIso(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

export async function getAdminSettingsWorkspace() {
  const [settingRows, announcementRows] = await Promise.all([
    query(
      `SELECT setting_key, setting_value, description, updated_at
       FROM system_settings
       WHERE setting_key NOT LIKE 'auth.session_cutoff.%'
         AND setting_key NOT LIKE 'notif.prefs.%'
       ORDER BY setting_key ASC`,
      []
    ),
    query(
      `SELECT title, body, link_url, MIN(created_at) AS sent_at, COUNT(*) AS recipient_count
       FROM notifications
       WHERE type = 'ANNOUNCEMENT'
       GROUP BY title, body, link_url
       ORDER BY sent_at DESC
       LIMIT 15`,
      []
    ),
  ]);

  return {
    settings: settingRows.map((s) => ({
      key: s.setting_key,
      value: s.setting_value,
      description: s.description || "",
      updatedAt: toIso(s.updated_at),
    })),
    announcements: announcementRows.map((a, idx) => ({
      id: `${idx}-${a.title}`,
      title: a.title,
      body: a.body,
      linkUrl: a.link_url || "",
      recipientCount: Number(a.recipient_count ?? 0),
      sentAt: toIso(a.sent_at),
    })),
  };
}

export async function saveSystemSetting({ actorId, key, value, description }) {
  const cleanKey = typeof key === "string" ? key.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "_").slice(0, 80) : "";
  if (cleanKey.length < 2) {
    return { ok: false, status: 400, message: "Key pengaturan minimal 2 karakter." };
  }
  const cleanVal = typeof value === "string" ? value.trim().slice(0, 255) : String(value ?? "");
  const cleanDesc = typeof description === "string" ? description.trim().slice(0, 255) : "";

  const sensitiveSetting = isSensitiveAuditKey(cleanKey);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [existing] = await conn.execute(
      `SELECT setting_value FROM system_settings WHERE setting_key = ? LIMIT 1 FOR UPDATE`,
      [cleanKey]
    );

    await conn.execute(
      `INSERT INTO system_settings (setting_key, setting_value, description, updated_by)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         setting_value = VALUES(setting_value),
         description = COALESCE(NULLIF(VALUES(description), ''), description),
         updated_by = VALUES(updated_by)`,
      [cleanKey, cleanVal, cleanDesc || null, Number(actorId)]
    );

    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_SETTING_UPDATE",
      module: "SYSTEM",
      targetType: "SYSTEM_SETTING",
      before: existing[0]
        ? { key: cleanKey, value: sensitiveSetting ? "[REDACTED]" : existing[0].setting_value }
        : null,
      after: { key: cleanKey, value: sensitiveSetting ? "[REDACTED]" : cleanVal },
    });

    await conn.commit();
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }

  return { ok: true, status: 200 };
}

export async function sendAdminAnnouncement({ actorId, targetGroup, title, body, linkUrl }) {
  const cleanTitle = typeof title === "string" ? title.trim().slice(0, 160) : "";
  const cleanBody = typeof body === "string" ? body.trim().slice(0, 500) : "";
  const cleanLink = typeof linkUrl === "string" ? linkUrl.trim().slice(0, 255) : "";
  const normalizedGroup = typeof targetGroup === "string" ? targetGroup.trim().toUpperCase() : "ALL";

  if (!["ALL", "USER", "MENTOR"].includes(normalizedGroup)) {
    return { ok: false, status: 400, message: "Pilihan audiens pengumuman tidak valid." };
  }
  if (cleanTitle.length < 3 || cleanBody.length < 5) {
    return { ok: false, status: 400, message: "Judul dan isi pengumuman wajib diisi." };
  }
  if (cleanLink && !cleanLink.startsWith("/") && !/^https?:\/\//i.test(cleanLink)) {
    return { ok: false, status: 400, message: "Tautan tujuan harus berupa path internal (mis. /program) atau URL http/https." };
  }

  let roleFilter = "u.role IN ('USER', 'MENTOR')";
  if (normalizedGroup === "USER") roleFilter = "u.role = 'USER'";
  else if (normalizedGroup === "MENTOR") roleFilter = "u.role = 'MENTOR'";

  const recipients = await query(
    `SELECT DISTINCT u.id, u.role
     FROM users u
     WHERE ${roleFilter}
       AND u.status IN ('ACTIVE', 'UNVERIFIED')
       AND u.deleted_at IS NULL
     ORDER BY u.id ASC`,
    []
  );

  if (recipients.length === 0) {
    return { ok: false, status: 404, message: "Tidak ada akun penerima terdaftar pada kelompok target tersebut." };
  }

  await ensureNotificationSchema();
  const batchKey = crypto.randomBytes(6).toString("hex");
  const BATCH_SIZE = 100;
  let insertedCount = 0;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
      const chunk = recipients.slice(i, i + BATCH_SIZE);
      const placeholders = chunk.map(() => "(?, 'ANNOUNCEMENT', ?, ?, ?, ?, 'ANNOUNCEMENT', NULL, NOW())").join(", ");
      const params = [];
      for (const r of chunk) {
        params.push(
          r.id,
          cleanTitle,
          cleanBody,
          cleanLink || null,
          `announcement-${batchKey}-u-${r.id}`
        );
      }
      const [res] = await conn.execute(
        `INSERT IGNORE INTO notifications
           (user_id, type, title, body, link_url, event_key, reference_type, read_at, created_at)
         VALUES ${placeholders}`,
        params
      );
      insertedCount += Number(res.affectedRows ?? 0);
    }

    const userCount = recipients.filter((r) => r.role === "USER").length;
    const mentorCount = recipients.filter((r) => r.role === "MENTOR").length;

    await logAdminAuditWithConn(conn, {
      actorId,
      action: "ADMIN_ANNOUNCEMENT_SEND",
      module: "SYSTEM",
      targetType: "ANNOUNCEMENT",
      after: {
        targetGroup: normalizedGroup,
        title: cleanTitle,
        recipientCount: insertedCount,
        userCount,
        mentorCount,
      },
    });
    await conn.commit();

    return { ok: true, status: 201, recipientCount: insertedCount, userCount, mentorCount };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
