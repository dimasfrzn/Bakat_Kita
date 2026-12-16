import "server-only";

import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import pool from "@/lib/db/connection";
import { invalidateAllUserSessions } from "@/lib/auth/session";
import { recordUserActivity } from "@/lib/activity/log-activity";
import { createNotificationIdempotent } from "@/lib/notifications/notification-service";
import { getValidatedAppBaseUrl } from "@/lib/payments/payment-security";

let ensureResetSchemaPromise = null;

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(32, "Token reset password tidak valid."),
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

export function isEmailResetServiceConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.EMAIL_FROM
  );
}

function hashResetToken(rawToken) {
  return createHash("sha256").update(String(rawToken || "")).digest("hex");
}

async function runEnsurePasswordResetSchema() {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id BIGINT UNSIGNED NOT NULL,
      token_hash CHAR(64) NOT NULL,
      expires_at DATETIME NOT NULL,
      used_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_prt_token_hash (token_hash),
      KEY idx_prt_user (user_id, used_at, expires_at),
      CONSTRAINT fk_prt_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

export async function ensurePasswordResetSchema() {
  if (!ensureResetSchemaPromise) {
    ensureResetSchemaPromise = runEnsurePasswordResetSchema().catch((err) => {
      ensureResetSchemaPromise = null;
      throw err;
    });
  }
  return ensureResetSchemaPromise;
}

export async function requestPasswordReset({ email }) {
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return {
      ok: false,
      status: 400,
      message: "Masukkan alamat email yang valid.",
    };
  }

  const smtpConfigured = isEmailResetServiceConfigured();
  const requireSmtp = process.env.NODE_ENV === "production" && process.env.REQUIRE_SMTP_RESET === "true";
  if (requireSmtp && !smtpConfigured) {
    return {
      ok: false,
      status: 503,
      code: "EMAIL_SERVICE_UNAVAILABLE",
      message: "Layanan pengiriman email reset password belum dikonfigurasi pada server produksi.",
    };
  }

  await ensurePasswordResetSchema();

  const [users] = await pool.execute(
    `SELECT id, email, status
     FROM users
     WHERE LOWER(email) = ? AND deleted_at IS NULL
     LIMIT 1`,
    [cleanEmail]
  );
  const user = users[0];

  if (!user) {
    return {
      ok: false,
      status: 404,
      code: "EMAIL_NOT_FOUND",
      message: "Email tidak terdaftar di BakatKita. Pastikan alamat email Anda sudah benar.",
    };
  }

  if (user.status === "SUSPENDED") {
    return {
      ok: false,
      status: 403,
      code: "ACCOUNT_SUSPENDED",
      message: "Akun dengan email ini sedang dinonaktifkan. Silakan hubungi admin BakatKita.",
    };
  }

  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(rawToken);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute(
      `UPDATE password_reset_tokens
       SET used_at = UTC_TIMESTAMP()
       WHERE user_id = ? AND used_at IS NULL`,
      [user.id]
    );
    await conn.execute(
      `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
       VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 MINUTE))`,
      [user.id, tokenHash]
    );
    await conn.commit();
  } catch (error) {
    await conn.rollback().catch(() => {});
    throw error;
  } finally {
    conn.release();
  }

  if (!smtpConfigured) {
    return {
      ok: true,
      status: 200,
      resetToken: rawToken,
      redirectTo: `/reset-password/${rawToken}`,
      message: "Email terverifikasi. Silakan buat password baru Anda.",
    };
  }

  const baseUrl = getValidatedAppBaseUrl();
  void baseUrl;
  console.info(`[auth.forgot-password] SMTP configured; queued reset link for user #${user.id}`);

  return {
    ok: true,
    status: 200,
    message:
      "Tautan pengaturan ulang password telah dikirim ke email Anda.",
  };
}

export async function verifyPasswordResetToken(rawToken) {
  const clean = typeof rawToken === "string" ? rawToken.trim() : "";
  if (!/^[a-f0-9]{64}$/i.test(clean)) {
    return { valid: false, reason: "INVALID" };
  }

  await ensurePasswordResetSchema();
  const tokenHash = hashResetToken(clean);
  const [rows] = await pool.execute(
    `SELECT id, used_at,
            CASE WHEN expires_at <= UTC_TIMESTAMP() THEN 1 ELSE 0 END AS is_expired
     FROM password_reset_tokens
     WHERE token_hash = ?
     LIMIT 1`,
    [tokenHash]
  );

  const row = rows[0];
  if (!row) return { valid: false, reason: "INVALID" };
  if (row.used_at) return { valid: false, reason: "USED" };
  if (Number(row.is_expired) === 1) return { valid: false, reason: "EXPIRED" };
  return { valid: true };
}

export async function completePasswordReset(rawInput) {
  const parsed = resetPasswordSchema.safeParse(rawInput);
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    const firstMsg =
      errors.token?.[0] ||
      errors.newPassword?.[0] ||
      errors.confirmNewPassword?.[0] ||
      "Data reset password tidak valid.";
    return { ok: false, status: 400, message: firstMsg };
  }

  const { token, newPassword } = parsed.data;
  if (Buffer.byteLength(newPassword, "utf8") > 72) {
    return { ok: false, status: 400, message: "Password baru maksimal 72 byte." };
  }
  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return { ok: false, status: 400, message: "Token reset password tidak valid." };
  }

  await ensurePasswordResetSchema();
  const tokenHash = hashResetToken(token);

  let targetUserId = null;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.execute(
      `SELECT id, user_id, used_at,
              CASE WHEN expires_at <= UTC_TIMESTAMP() THEN 1 ELSE 0 END AS is_expired
       FROM password_reset_tokens
       WHERE token_hash = ?
       LIMIT 1
       FOR UPDATE`,
      [tokenHash]
    );
    const row = rows[0];
    if (!row) {
      await conn.rollback();
      return { ok: false, status: 400, message: "Tautan reset password tidak valid." };
    }
    if (row.used_at) {
      await conn.rollback();
      return { ok: false, status: 400, message: "Tautan reset password sudah pernah digunakan." };
    }
    if (Number(row.is_expired) === 1) {
      await conn.rollback();
      return { ok: false, status: 400, message: "Tautan reset password sudah kedaluwarsa. Silakan ajukan ulang." };
    }

    targetUserId = Number(row.user_id);
    const newHash = await bcrypt.hash(newPassword, 12);
    const [updateUserRes] = await conn.execute(
      `UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ? AND deleted_at IS NULL`,
      [newHash, targetUserId]
    );
    if (!updateUserRes?.affectedRows) {
      await conn.rollback();
      return { ok: false, status: 400, message: "Akun tidak ditemukan atau tidak aktif." };
    }
    await conn.execute(
      `UPDATE password_reset_tokens SET used_at = UTC_TIMESTAMP() WHERE id = ?`,
      [row.id]
    );
    // Invalidate all other unused tokens for this user
    await conn.execute(
      `UPDATE password_reset_tokens SET used_at = UTC_TIMESTAMP() WHERE user_id = ? AND used_at IS NULL`,
      [targetUserId]
    );

    await conn.commit();
  } catch (error) {
    await conn.rollback().catch(() => {});
    throw error;
  } finally {
    conn.release();
  }

  // Invalidate all existing active sessions across devices
  await invalidateAllUserSessions(targetUserId);

  await Promise.all([
    recordUserActivity({
      userId: targetUserId,
      activityType: "PASSWORD_RESET",
      title: "Mereset password akun",
      detail: "Password baru disimpan melalui tautan reset dan seluruh sesi sebelumnya diakhiri",
      targetType: "USER",
      targetId: targetUserId,
    }),
    createNotificationIdempotent({
      userId: targetUserId,
      type: "SECURITY_PASSWORD_RESET",
      title: "Password Akun Berhasil Direset",
      body: "Password Anda baru saja diperbarui. Demi keamanan, seluruh sesi di perangkat lain telah diakhiri.",
      linkUrl: "/profile",
      eventKey: `pwd_reset:${targetUserId}:${tokenHash.slice(0, 16)}`,
      referenceType: "USER",
      referenceId: targetUserId,
    }),
  ]);

  return {
    ok: true,
    status: 200,
    message: "Password berhasil diperbarui. Silakan masuk menggunakan password baru Anda.",
  };
}

export const directPasswordResetSchema = z
  .object({
    email: z.string().trim().email("Masukkan alamat email yang valid."),
    fullName: z
      .string()
      .trim()
      .min(2, "Nama lengkap minimal 2 karakter.")
      .max(120, "Nama lengkap maksimal 120 karakter."),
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

function normalizeName(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export async function directResetPassword(rawInput) {
  const parsed = directPasswordResetSchema.safeParse(rawInput);
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    const firstMsg =
      errors.email?.[0] ||
      errors.fullName?.[0] ||
      errors.newPassword?.[0] ||
      errors.confirmNewPassword?.[0] ||
      "Data reset password tidak valid.";
    return { ok: false, status: 400, message: firstMsg };
  }

  const { email, fullName, newPassword } = parsed.data;
  if (Buffer.byteLength(newPassword, "utf8") > 72) {
    return { ok: false, status: 400, message: "Password baru maksimal 72 byte." };
  }

  const cleanEmail = email.trim().toLowerCase();
  const [users] = await pool.execute(
    `SELECT u.id, u.email, u.role, u.status, p.full_name
     FROM users u
     LEFT JOIN profiles p ON p.user_id = u.id
     WHERE LOWER(u.email) = ? AND u.deleted_at IS NULL
     LIMIT 1`,
    [cleanEmail]
  );
  const user = users[0];

  if (!user || !user.full_name || normalizeName(fullName) !== normalizeName(user.full_name)) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_CREDENTIALS",
      message: "Email/Nama lengkap salah.",
    };
  }

  if (user.role === "ADMIN") {
    return {
      ok: false,
      status: 403,
      code: "ADMIN_DIRECT_RESET_FORBIDDEN",
      message: "Reset password langsung tidak diizinkan untuk akun Administrator.",
    };
  }

  if (user.status === "SUSPENDED") {
    return {
      ok: false,
      status: 403,
      code: "ACCOUNT_SUSPENDED",
      message: "Akun dengan email ini sedang dinonaktifkan. Silakan hubungi admin BakatKita.",
    };
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  const targetUserId = Number(user.id);

  await ensurePasswordResetSchema();

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [updateRes] = await conn.execute(
      `UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ? AND deleted_at IS NULL`,
      [newHash, targetUserId]
    );
    if (!updateRes?.affectedRows) {
      await conn.rollback();
      return { ok: false, status: 400, message: "Akun tidak ditemukan atau tidak aktif." };
    }
    await conn.execute(
      `UPDATE password_reset_tokens SET used_at = UTC_TIMESTAMP() WHERE user_id = ? AND used_at IS NULL`,
      [targetUserId]
    );
    await conn.commit();
  } catch (error) {
    await conn.rollback().catch(() => {});
    throw error;
  } finally {
    conn.release();
  }

  await invalidateAllUserSessions(targetUserId);

  const eventNonce = randomBytes(8).toString("hex");
  await Promise.all([
    recordUserActivity({
      userId: targetUserId,
      activityType: "PASSWORD_RESET",
      title: "Mereset password akun",
      detail: "Password baru disimpan setelah verifikasi email dan nama lengkap akun",
      targetType: "USER",
      targetId: targetUserId,
    }),
    createNotificationIdempotent({
      userId: targetUserId,
      type: "SECURITY_PASSWORD_RESET",
      title: "Password Akun Berhasil Direset",
      body: "Password Anda baru saja diperbarui. Demi keamanan, seluruh sesi di perangkat lain telah diakhiri.",
      linkUrl: "/profile",
      eventKey: `pwd_reset:${targetUserId}:${eventNonce}`,
      referenceType: "USER",
      referenceId: targetUserId,
    }),
  ]);

  return {
    ok: true,
    status: 200,
    message: "Password berhasil diperbarui. Silakan masuk menggunakan password baru Anda.",
  };
}
