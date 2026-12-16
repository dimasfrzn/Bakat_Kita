import "server-only";

import { randomUUID } from "node:crypto";
import path from "node:path";
import bcrypt from "bcryptjs";
import { z } from "zod";
import pool from "@/lib/db/connection";
import { recordUserActivity } from "@/lib/activity/log-activity";
import { getActiveSubscriptionSummary } from "@/lib/subscriptions/subscription-access-service";
import { getUserCvReviewStatus } from "@/lib/review-cv/cv-subscription-service";
import {
  deleteStoredFile,
  readStoredFile,
  uploadStoredFile,
} from "@/lib/storage/blob-storage";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
const AVATAR_STORAGE_DIR = path.join(process.cwd(), "storage", "avatars");

export class ProfileError extends Error {
  constructor(message, status = 400, code = null) {
    super(message);
    this.name = "ProfileError";
    this.status = status;
    this.code = code;
  }
}

const optionalUrlField = z
  .string()
  .trim()
  .max(255, "URL maksimal 255 karakter.")
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Format URL harus diawali http:// atau https://." }
  );

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(120, "Nama lengkap maksimal 120 karakter."),
  headline: z.string().trim().max(160, "Headline maksimal 160 karakter.").optional().default(""),
  bio: z.string().trim().max(250, "Bio maksimal 250 karakter.").optional().default(""),
  portfolioUrl: optionalUrlField.optional().default(""),
  instagramUrl: optionalUrlField.optional().default(""),
  linkedinUrl: optionalUrlField.optional().default(""),
  githubUrl: optionalUrlField.optional().default(""),
  tiktokUrl: optionalUrlField.optional().default(""),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi."),
    newPassword: z
      .string()
      .min(12, "Password baru minimal 12 karakter.")
      .max(72, "Password baru maksimal 72 karakter.")
      .regex(/[a-z]/, "Password baru harus mengandung huruf kecil.")
      .regex(/[A-Z]/, "Password baru harus mengandung huruf besar.")
      .regex(/[0-9]/, "Password baru harus mengandung angka."),
    confirmNewPassword: z.string().min(1, "Konfirmasi password baru wajib diisi."),
  })
  .refine((v) => v.newPassword === v.confirmNewPassword, {
    message: "Konfirmasi password baru belum sama.",
    path: ["confirmNewPassword"],
  });

/**
 * Inspects file magic bytes to validate genuine JPEG, PNG, or WEBP image signatures.
 */
export function detectImageSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: "image/jpeg", ext: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mimeType: "image/png", ext: "png" };
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mimeType: "image/webp", ext: "webp" };
  }

  return null;
}

export function buildAvatarUrl(avatarFileId) {
  if (!avatarFileId) return null;
  return `/api/profile/avatar/${encodeURIComponent(String(avatarFileId))}`;
}

export async function getUserProfileRecord(userId) {
  const [rows] = await pool.execute(
    `SELECT u.id, u.email, u.role, u.status,
            pr.full_name, pr.headline, pr.bio,
            pr.portfolio_url, pr.instagram_url, pr.linkedin_url, pr.github_url, pr.tiktok_url,
            pr.avatar_file_id
     FROM users u
     LEFT JOIN profiles pr ON pr.user_id = u.id
     WHERE u.id = ? AND u.deleted_at IS NULL
     LIMIT 1`,
    [Number(userId)]
  );
  if (!rows.length) return null;
  const row = rows[0];
  return {
    userId: String(row.id),
    email: row.email || "",
    role: row.role,
    status: row.status,
    fullName: row.full_name?.trim() || "Peserta",
    headline: row.headline || "",
    bio: row.bio || "",
    portfolioUrl: row.portfolio_url || "",
    instagramUrl: row.instagram_url || "",
    linkedinUrl: row.linkedin_url || "",
    githubUrl: row.github_url || "",
    tiktokUrl: row.tiktok_url || "",
    avatarFileId: row.avatar_file_id ? String(row.avatar_file_id) : null,
    avatarUrl: buildAvatarUrl(row.avatar_file_id),
  };
}

export async function getUnifiedUserTransactions(userId) {
  const numericUserId = Number(userId);

  const [programOrderRows, subscriptionOrderRows, cvOrderRows, mentoringOrderRows] = await Promise.all([
    pool.execute(
      `SELECT po.id, po.order_code, po.total_idr, po.original_price_idr, po.discount_idr,
              po.payment_method, po.bank_code, po.status,
              DATE_FORMAT(po.expires_at, '%Y-%m-%dT%H:%i:%s.000Z') AS expires_at_utc,
              DATE_FORMAT(po.paid_at, '%Y-%m-%dT%H:%i:%s.000Z') AS paid_at_utc,
              DATE_FORMAT(po.created_at, '%Y-%m-%dT%H:%i:%s.000Z') AS created_at_utc,
              (po.expires_at IS NOT NULL AND po.expires_at <= UTC_TIMESTAMP()) AS is_expired_utc,
              p.slug AS item_slug, p.title AS item_title
       FROM program_orders po
       JOIN programs p ON p.id = po.program_id
       WHERE po.user_id = ?
       ORDER BY po.created_at DESC, po.id DESC`,
      [numericUserId]
    ),
    pool.execute(
      `SELECT so.id, so.order_code, so.total_idr, so.normal_price_idr, so.discount_idr,
              so.is_promo_applied, so.payment_method,
              so.bank_code, so.status,
              DATE_FORMAT(so.expires_at, '%Y-%m-%dT%H:%i:%s.000Z') AS expires_at_utc,
              DATE_FORMAT(so.paid_at, '%Y-%m-%dT%H:%i:%s.000Z') AS paid_at_utc,
              DATE_FORMAT(so.created_at, '%Y-%m-%dT%H:%i:%s.000Z') AS created_at_utc,
              (so.expires_at IS NOT NULL AND so.expires_at <= UTC_TIMESTAMP()) AS is_expired_utc,
              sp.slug AS item_slug, sp.name AS plan_name, so.duration_months
       FROM subscription_orders so
       JOIN subscription_plans sp ON sp.id = so.plan_id
       WHERE so.user_id = ?
       ORDER BY so.created_at DESC, so.id DESC`,
      [numericUserId]
    ),
    pool.execute(
      `SELECT co.id, co.order_code, co.total_idr, co.payment_method, co.bank_code, co.status,
              DATE_FORMAT(co.expires_at, '%Y-%m-%dT%H:%i:%s.000Z') AS expires_at_utc,
              DATE_FORMAT(co.paid_at, '%Y-%m-%dT%H:%i:%s.000Z') AS paid_at_utc,
              DATE_FORMAT(co.created_at, '%Y-%m-%dT%H:%i:%s.000Z') AS created_at_utc,
              (co.expires_at IS NOT NULL AND co.expires_at <= UTC_TIMESTAMP()) AS is_expired_utc,
              cp.slug AS item_slug, cp.name AS plan_name, co.duration_days
       FROM cv_review_orders co
       JOIN cv_review_plans cp ON cp.id = co.plan_id
       WHERE co.user_id = ?
       ORDER BY co.created_at DESC, co.id DESC`,
      [numericUserId]
    ),
    pool
      .execute(
        `SELECT mo.id, mo.trx_code AS order_code, mo.amount_idr AS total_idr,
                mo.payment_method, mo.bank_code, mo.status,
                DATE_FORMAT(mo.expires_at, '%Y-%m-%dT%H:%i:%s.000Z') AS expires_at_utc,
                DATE_FORMAT(mo.paid_at, '%Y-%m-%dT%H:%i:%s.000Z') AS paid_at_utc,
                DATE_FORMAT(mo.created_at, '%Y-%m-%dT%H:%i:%s.000Z') AS created_at_utc,
                (mo.expires_at IS NOT NULL AND mo.expires_at <= UTC_TIMESTAMP()) AS is_expired_utc,
                mc.code AS category_code, mc.name AS category_name,
                COALESCE(NULLIF(TRIM(mpr.full_name), ''), 'Mentor BakatKita') AS mentor_name
         FROM mentoring_orders mo
         JOIN mentoring_bookings mb ON mb.order_id = mo.id
         JOIN mentoring_categories mc ON mc.id = mb.category_id
         LEFT JOIN profiles mpr ON mpr.user_id = mb.mentor_user_id
         WHERE mo.user_id = ?
         ORDER BY mo.created_at DESC, mo.id DESC`,
        [numericUserId]
      )
      .catch(() => [[]]),
  ]);

  const programItems = (programOrderRows[0] || []).map((row) => {
    const isPendingValid = row.status === "PENDING" && Number(row.is_expired_utc) !== 1;
    return {
      id: `PROG-${row.id}`,
      kind: "PROGRAM",
      kindLabel: "Program Satuan",
      orderCode: row.order_code,
      itemTitle: row.item_title,
      itemSlug: row.item_slug,
      paymentMethod: row.payment_method,
      bankCode: row.bank_code || null,
      totalIdr: Number(row.total_idr),
      status:
        row.status === "PENDING" && Number(row.is_expired_utc) === 1
          ? "EXPIRED"
          : row.status,
      canContinuePayment: isPendingValid,
      continuePaymentUrl: isPendingValid
        ? `/checkout/${encodeURIComponent(row.item_slug)}`
        : null,
      paidAt: row.paid_at_utc || null,
      createdAt: row.created_at_utc || null,
    };
  });

  const subItems = (subscriptionOrderRows[0] || []).map((row) => {
    const isPendingValid = row.status === "PENDING" && Number(row.is_expired_utc) !== 1;
    return {
      id: `SUB-${row.id}`,
      kind: "SUBSCRIPTION",
      kindLabel: "Subscription",
      orderCode: row.order_code,
      itemTitle: `Paket ${row.plan_name} (${row.duration_months} Bulan)`,
      itemSlug: row.item_slug,
      paymentMethod: row.payment_method,
      bankCode: row.bank_code || null,
      totalIdr: Number(row.total_idr),
      status:
        row.status === "PENDING" && Number(row.is_expired_utc) === 1
          ? "EXPIRED"
          : row.status,
      canContinuePayment: isPendingValid,
      continuePaymentUrl: isPendingValid
        ? `/checkout/langganan/${encodeURIComponent(row.item_slug)}`
        : null,
      paidAt: row.paid_at_utc || null,
      createdAt: row.created_at_utc || null,
    };
  });

  const cvItems = (cvOrderRows[0] || []).map((row) => {
    const isPendingValid = row.status === "PENDING" && Number(row.is_expired_utc) !== 1;
    return {
      id: `CV-${row.id}`,
      kind: "CV_REVIEW",
      kindLabel: "Review CV AI",
      orderCode: row.order_code,
      itemTitle: `Review CV AI — Paket ${row.plan_name} (${row.duration_days} Hari)`,
      itemSlug: row.item_slug,
      paymentMethod: row.payment_method,
      bankCode: row.bank_code || null,
      totalIdr: Number(row.total_idr),
      status:
        row.status === "PENDING" && Number(row.is_expired_utc) === 1
          ? "EXPIRED"
          : row.status,
      canContinuePayment: isPendingValid,
      continuePaymentUrl: isPendingValid
        ? `/checkout/review-cv/${encodeURIComponent(row.item_slug)}`
        : null,
      paidAt: row.paid_at_utc || null,
      createdAt: row.created_at_utc || null,
    };
  });

  const mentoringItems = (mentoringOrderRows[0] || []).map((row) => {
    const isPendingValid = row.status === "PENDING" && Number(row.is_expired_utc) !== 1;
    return {
      id: `MENT-${row.id}`,
      kind: "MENTORING",
      kindLabel: "Mentoring 1-on-1",
      orderCode: row.order_code,
      itemTitle: `Mentoring ${row.category_name} — ${row.mentor_name}`,
      itemSlug: row.category_code ? String(row.category_code).toLowerCase() : "",
      paymentMethod: row.payment_method,
      bankCode: row.bank_code || null,
      totalIdr: Number(row.total_idr),
      status:
        row.status === "PENDING" && Number(row.is_expired_utc) === 1
          ? "EXPIRED"
          : row.status,
      canContinuePayment: isPendingValid,
      continuePaymentUrl: isPendingValid ? "/mentoring/sessions" : null,
      paidAt: row.paid_at_utc || null,
      createdAt: row.created_at_utc || null,
    };
  });

  return [...programItems, ...subItems, ...cvItems, ...mentoringItems].sort((a, b) => {
    const ta = a.createdAt ? Date.parse(a.createdAt) : 0;
    const tb = b.createdAt ? Date.parse(b.createdAt) : 0;
    return tb - ta;
  });
}

export async function getLoginHistory(userId) {
  const [rows] = await pool.execute(
    `SELECT id, activity_type, title, detail,
            DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s.000Z') AS created_at_utc
     FROM user_activities
     WHERE user_id = ? AND activity_type IN ('AUTH_LOGIN', 'AUTH_LOGOUT_ALL')
     ORDER BY created_at DESC, id DESC
     LIMIT 10`,
    [Number(userId)]
  );
  return (rows || []).map((r) => ({
    id: String(r.id),
    activityType: r.activity_type,
    title: r.title,
    detail: r.detail || "",
    createdAt: r.created_at_utc,
  }));
}

const DEFAULT_NOTIF_PREFS = Object.freeze({
  inAppAnnouncements: true,
  learningUpdates: true,
  securityAlerts: true,
});

export async function getUserNotificationPreferences(userId) {
  const [rows] = await pool.execute(
    `SELECT setting_value FROM system_settings WHERE setting_key = ? LIMIT 1`,
    [`notif.prefs.${Number(userId)}`]
  );
  if (!rows[0]?.setting_value) return { ...DEFAULT_NOTIF_PREFS };
  try {
    const parsed = JSON.parse(rows[0].setting_value);
    return {
      inAppAnnouncements: parsed.inAppAnnouncements !== false,
      learningUpdates: parsed.learningUpdates !== false,
      securityAlerts: parsed.securityAlerts !== false,
    };
  } catch {
    return { ...DEFAULT_NOTIF_PREFS };
  }
}

export async function saveUserNotificationPreferences(userId, raw) {
  const uid = Number(userId);
  const prefs = {
    inAppAnnouncements: raw?.inAppAnnouncements !== false,
    learningUpdates: raw?.learningUpdates !== false,
    securityAlerts: raw?.securityAlerts !== false,
  };
  await pool.execute(
    `INSERT INTO system_settings (setting_key, setting_value, description, updated_by)
     VALUES (?, ?, 'Preferensi notifikasi pengguna', ?)
     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_by = VALUES(updated_by)`,
    [`notif.prefs.${uid}`, JSON.stringify(prefs), uid]
  );
  return prefs;
}

export async function getAccountCenterData(userId, role = "USER") {
  const numericUserId = Number(userId);
  const isLearner = role === "USER";

  const [profile, loginHistory, notificationPrefs] = await Promise.all([
    getUserProfileRecord(numericUserId),
    getLoginHistory(numericUserId),
    getUserNotificationPreferences(numericUserId),
  ]);

  if (!isLearner) {
    return {
      role,
      profile,
      loginHistory,
      notificationPrefs,
      activeSubscription: null,
      subscriptionHistory: [],
      transactions: [],
      cvReviewStatus: null,
    };
  }

  const [activeSubscription, subscriptionHistoryRows, transactions, cvReviewStatus] =
    await Promise.all([
      getActiveSubscriptionSummary(numericUserId),
      pool.execute(
        `SELECT us.id, sp.slug AS plan_slug, sp.name AS plan_name, sp.duration_months,
                us.status,
                DATE_FORMAT(us.starts_at, '%Y-%m-%dT%H:%i:%s.000Z') AS starts_at_utc,
                DATE_FORMAT(us.expires_at, '%Y-%m-%dT%H:%i:%s.000Z') AS expires_at_utc,
                so.order_code, so.total_idr
         FROM user_subscriptions us
         JOIN subscription_plans sp ON sp.id = us.plan_id
         JOIN subscription_orders so ON so.id = us.subscription_order_id
         WHERE us.user_id = ?
         ORDER BY us.created_at DESC, us.id DESC`,
        [numericUserId]
      ),
      getUnifiedUserTransactions(numericUserId),
      getUserCvReviewStatus(numericUserId),
    ]);

  const subscriptionHistory = (subscriptionHistoryRows[0] || []).map((row) => ({
    id: String(row.id),
    planSlug: row.plan_slug,
    planName: row.plan_name,
    durationMonths: Number(row.duration_months),
    status: row.status,
    startsAt: row.starts_at_utc,
    expiresAt: row.expires_at_utc,
    orderCode: row.order_code,
    totalIdr: Number(row.total_idr),
  }));

  return {
    role,
    profile,
    loginHistory,
    notificationPrefs,
    activeSubscription,
    subscriptionHistory,
    transactions,
    cvReviewStatus,
  };
}

export async function updateUserProfile(userId, rawInput) {
  const parsed = updateProfileSchema.safeParse(rawInput);
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    const firstMsg =
      errors.fullName?.[0] ||
      errors.headline?.[0] ||
      errors.bio?.[0] ||
      errors.portfolioUrl?.[0] ||
      errors.instagramUrl?.[0] ||
      errors.linkedinUrl?.[0] ||
      errors.githubUrl?.[0] ||
      errors.tiktokUrl?.[0] ||
      "Data profil tidak valid.";
    throw new ProfileError(firstMsg, 400, "INVALID_PROFILE_INPUT");
  }

  const {
    fullName,
    headline,
    bio,
    portfolioUrl,
    instagramUrl,
    linkedinUrl,
    githubUrl,
    tiktokUrl,
  } = parsed.data;
  const numericUserId = Number(userId);

  await pool.execute(
    `INSERT INTO profiles
       (user_id, full_name, headline, bio, portfolio_url, instagram_url, linkedin_url, github_url, tiktok_url, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
     ON DUPLICATE KEY UPDATE
       full_name = VALUES(full_name),
       headline = VALUES(headline),
       bio = VALUES(bio),
       portfolio_url = VALUES(portfolio_url),
       instagram_url = VALUES(instagram_url),
       linkedin_url = VALUES(linkedin_url),
       github_url = VALUES(github_url),
       tiktok_url = VALUES(tiktok_url),
       updated_at = NOW()`,
    [
      numericUserId,
      fullName,
      headline || null,
      bio || null,
      portfolioUrl || null,
      instagramUrl || null,
      linkedinUrl || null,
      githubUrl || null,
      tiktokUrl || null,
    ]
  );

  await recordUserActivity({
    userId: numericUserId,
    activityType: "PROFILE_UPDATED",
    title: "Memperbarui profil akun",
    detail: `Nama tampilan: ${fullName}`,
    targetType: "PROFILE",
    targetId: numericUserId,
    dedupeKey: `profile_updated:${fullName}`,
    dedupeWindowSeconds: 30,
  });

  return getUserProfileRecord(numericUserId);
}

export async function saveUserAvatar(userId, file) {
  if (!file || typeof file.arrayBuffer !== "function") {
    throw new ProfileError("File foto wajib dipilih.", 400, "MISSING_FILE");
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length === 0) {
    throw new ProfileError("File foto kosong.", 400, "EMPTY_FILE");
  }
  if (buffer.length > MAX_AVATAR_BYTES) {
    throw new ProfileError(
      "Ukuran foto maksimal 2 MB.",
      400,
      "FILE_TOO_LARGE"
    );
  }

  const detected = detectImageSignature(buffer);
  if (!detected) {
    throw new ProfileError(
      "Format foto harus berupa gambar JPG, PNG, atau WEBP yang valid.",
      400,
      "INVALID_IMAGE_SIGNATURE"
    );
  }

  const numericUserId = Number(userId);
  const storageKey = `avatar-u${numericUserId}-${randomUUID()}.${detected.ext}`;

  const uploaded = await uploadStoredFile({
    namespace: "avatars",
    fileName: storageKey,
    buffer,
    contentType: detected.mimeType,
    localDir: AVATAR_STORAGE_DIR,
  });

  const safeOriginalName = String(file.name || `avatar.${detected.ext}`)
    .replace(/[^\w.\-() ]+/g, "_")
    .slice(0, 255);

  const conn = await pool.getConnection();
  let fileId = null;

  try {
    await conn.beginTransaction();

    const [insertRes] = await conn.execute(
      `INSERT INTO files
         (storage_key, purpose, uploaded_by, original_name, mime_type, size_bytes, created_at)
       VALUES (?, 'AVATAR', ?, ?, ?, ?, NOW())`,
      [storageKey, numericUserId, safeOriginalName, detected.mimeType, buffer.length]
    );
    fileId = insertRes.insertId;

    await conn.execute(
      `INSERT INTO profiles (user_id, full_name, avatar_file_id, created_at, updated_at)
       VALUES (?, 'Peserta', ?, NOW(), NOW())
       ON DUPLICATE KEY UPDATE
         avatar_file_id = VALUES(avatar_file_id),
         updated_at = NOW()`,
      [numericUserId, fileId]
    );

    await conn.commit();
  } catch (error) {
    await conn.rollback().catch(() => {});
    await deleteStoredFile({
      namespace: "avatars",
      fileName: storageKey,
      url: uploaded.url,
      localDir: AVATAR_STORAGE_DIR,
    });
    throw error;
  } finally {
    conn.release();
  }

  await recordUserActivity({
    userId: numericUserId,
    activityType: "AVATAR_UPDATED",
    title: "Mengubah foto profil",
    detail: safeOriginalName,
    targetType: "FILE",
    targetId: fileId,
    dedupeKey: `avatar_updated:${fileId}`,
    dedupeWindowSeconds: 0,
  });

  return getUserProfileRecord(numericUserId);
}

export async function getAvatarFileContent(fileId, { requesterId, requesterRole } = {}) {
  if (!/^[1-9]\d*$/.test(String(fileId))) {
    return null;
  }
  const numericFileId = Number(fileId);

  const [rows] = await pool.execute(
    `SELECT id, uploaded_by, storage_key, mime_type
     FROM files
     WHERE id = ? AND purpose = 'AVATAR'
     LIMIT 1`,
    [numericFileId]
  );

  if (!rows.length) return null;
  const row = rows[0];
  if (
    requesterId !== undefined &&
    requesterId !== null &&
    requesterRole !== "ADMIN" &&
    Number(row.uploaded_by) !== Number(requesterId)
  ) {
    return { forbidden: true };
  }
  const safeKey = path.basename(row.storage_key);
  const stored = await readStoredFile({
    namespace: "avatars",
    fileName: safeKey,
    localDir: AVATAR_STORAGE_DIR,
  });
  if (!stored) {
    return null;
  }
  return {
    buffer: stored.buffer,
    mimeType: row.mime_type || stored.contentType || "application/octet-stream",
  };
}

export async function changeUserPassword(userId, rawInput) {
  const parsed = changePasswordSchema.safeParse(rawInput);
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    const firstMsg =
      errors.currentPassword?.[0] ||
      errors.newPassword?.[0] ||
      errors.confirmNewPassword?.[0] ||
      "Data perubahan password tidak valid.";
    throw new ProfileError(firstMsg, 400, "INVALID_PASSWORD_INPUT");
  }

  const { currentPassword, newPassword } = parsed.data;
  if (Buffer.byteLength(newPassword, "utf8") > 72) {
    throw new ProfileError("Password baru maksimal 72 byte.", 400, "PASSWORD_TOO_LONG");
  }

  const numericUserId = Number(userId);
  const [rows] = await pool.execute(
    `SELECT id, password_hash FROM users WHERE id = ? AND deleted_at IS NULL LIMIT 1`,
    [numericUserId]
  );
  if (!rows.length || !rows[0].password_hash) {
    throw new ProfileError("Akun pengguna tidak ditemukan.", 404, "USER_NOT_FOUND");
  }

  const isCurrentValid = await bcrypt.compare(currentPassword, rows[0].password_hash);
  if (!isCurrentValid) {
    throw new ProfileError("Password saat ini tidak sesuai.", 400, "WRONG_CURRENT_PASSWORD");
  }

  if (currentPassword === newPassword) {
    throw new ProfileError(
      "Password baru tidak boleh sama dengan password saat ini.",
      400,
      "SAME_PASSWORD"
    );
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  await pool.execute(
    `UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?`,
    [newHash, numericUserId]
  );

  await recordUserActivity({
    userId: numericUserId,
    activityType: "PASSWORD_CHANGED",
    title: "Mengubah password akun",
    detail: "Keamanan akun diperbarui",
    targetType: "USER",
    targetId: numericUserId,
    dedupeKey: `password_changed`,
    dedupeWindowSeconds: 60,
  });

  return { success: true };
}
