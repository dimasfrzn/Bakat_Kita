import "server-only";

import bcrypt from "bcryptjs";
import { z } from "zod";
import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { logAdminAuditWithConn } from "@/lib/admin/audit-service";
import { createNotificationIdempotent } from "@/lib/notifications/notification-service";

const VALID_ROLES = new Set(["USER", "MENTOR", "ADMIN"]);
const VALID_STATUSES = new Set(["ACTIVE", "UNVERIFIED", "SUSPENDED"]);
const VALID_VERIFICATION = new Set(["PENDING", "VERIFIED", "REJECTED"]);

export const createAdminUserSchema = z.object({
  fullName: z.string().trim().min(2, "Nama minimal 2 karakter.").max(120, "Nama maksimal 120 karakter."),
  email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .max(190, "Email maksimal 190 karakter.")
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(12, "Password minimal 12 karakter.")
    .max(72, "Password maksimal 72 karakter.")
    .regex(/[a-z]/, "Password harus mengandung huruf kecil.")
    .regex(/[A-Z]/, "Password harus mengandung huruf besar.")
    .regex(/[0-9]/, "Password harus mengandung angka."),
  role: z.enum(["USER", "MENTOR", "ADMIN"]),
  expertise: z.string().trim().max(255).optional().default(""),
  bio: z.string().trim().max(1000).optional().default(""),
  portfolioUrl: z.string().trim().max(255).optional().default(""),
});

function toIso(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

function buildUserWhere({ role, status, verificationStatus, search }) {
  const conditions = ["u.deleted_at IS NULL"];
  const params = [];

  if (role && VALID_ROLES.has(role)) {
    conditions.push("u.role = ?");
    params.push(role);
  }
  if (status && VALID_STATUSES.has(status)) {
    conditions.push("u.status = ?");
    params.push(status);
  }
  if (verificationStatus && VALID_VERIFICATION.has(verificationStatus)) {
    conditions.push("mp.verification_status = ?");
    params.push(verificationStatus);
  }
  if (search && typeof search === "string" && search.trim()) {
    const like = `%${search.trim().slice(0, 80)}%`;
    conditions.push("(u.email LIKE ? OR pr.full_name LIKE ? OR mp.expertise LIKE ?)");
    params.push(like, like, like);
  }

  return {
    whereSql: `WHERE ${conditions.join(" AND ")}`,
    params,
  };
}

export async function getUserRoleSummary() {
  const rows = await query(
    `SELECT role, COUNT(*) AS total
     FROM users
     WHERE deleted_at IS NULL
     GROUP BY role`,
    []
  );
  const counts = { ALL: 0, USER: 0, MENTOR: 0, ADMIN: 0 };
  for (const r of rows) {
    if (r.role in counts) {
      counts[r.role] = Number(r.total ?? 0);
      counts.ALL += counts[r.role];
    }
  }
  return counts;
}

export async function getMentorVerificationSummary() {
  const rows = await query(
    `SELECT COALESCE(mp.verification_status, 'PENDING') AS verification_status, COUNT(*) AS total
     FROM users u
     LEFT JOIN mentor_profiles mp ON mp.user_id = u.id
     WHERE u.role = 'MENTOR' AND u.deleted_at IS NULL
     GROUP BY COALESCE(mp.verification_status, 'PENDING')`,
    []
  );
  const summary = { ALL: 0, PENDING: 0, VERIFIED: 0, REJECTED: 0 };
  for (const r of rows) {
    if (r.verification_status in summary) {
      summary[r.verification_status] = Number(r.total ?? 0);
      summary.ALL += summary[r.verification_status];
    }
  }
  return summary;
}

export async function listAdminUsers({
  role = "ALL",
  status = "",
  verificationStatus = "",
  search = "",
  page = 1,
  limit = 15,
} = {}) {
  const safeLimit = Number.isSafeInteger(limit) ? Math.min(Math.max(limit, 1), 50) : 15;
  const safePage = Number.isSafeInteger(page) ? Math.max(page, 1) : 1;
  const { whereSql, params } = buildUserWhere({ role, status, verificationStatus, search });

  const [[countRow]] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM users u
     LEFT JOIN profiles pr ON pr.user_id = u.id
     LEFT JOIN mentor_profiles mp ON mp.user_id = u.id
     ${whereSql}`,
    params
  );

  const totalItems = Number(countRow?.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(totalItems / safeLimit));
  const currentPage = Math.min(safePage, totalPages);
  const offset = (currentPage - 1) * safeLimit;

  const rows = await query(
    `SELECT u.id, u.email, u.role, u.status, u.last_login_at, u.created_at,
            pr.full_name, pr.headline, pr.avatar_file_id,
            mp.verification_status, mp.expertise, mp.bio AS mentor_bio, mp.portfolio_url AS mentor_portfolio_url, mp.verification_notes,
            (SELECT COUNT(*) FROM enrollments e WHERE e.user_id = u.id AND e.status IN ('ACTIVE','COMPLETED')) AS enrollment_count,
            (SELECT COUNT(*) FROM certificates c WHERE c.user_id = u.id AND c.status = 'ISSUED') AS certificate_count,
            (SELECT COUNT(*) FROM user_subscriptions us WHERE us.user_id = u.id AND us.status = 'ACTIVE' AND us.expires_at > UTC_TIMESTAMP()) AS active_sub_count,
            (SELECT COUNT(*) FROM mentor_program_assignments mpa WHERE mpa.mentor_user_id = u.id AND mpa.is_active = 1) AS assigned_program_count
     FROM users u
     LEFT JOIN profiles pr ON pr.user_id = u.id
     LEFT JOIN mentor_profiles mp ON mp.user_id = u.id
     ${whereSql}
     ORDER BY u.created_at DESC, u.id DESC
     LIMIT ${safeLimit} OFFSET ${offset}`,
    params
  );

  return {
    items: rows.map((row) => ({
      id: Number(row.id),
      email: row.email,
      role: row.role,
      status: row.status,
      fullName: row.full_name?.trim() || row.email,
      headline: row.headline || "",
      avatarUrl: row.avatar_file_id
        ? `/api/profile/avatar/${encodeURIComponent(String(row.avatar_file_id))}`
        : null,
      mentor:
        row.role === "MENTOR" || row.verification_status
          ? {
              verificationStatus: row.verification_status || "PENDING",
              expertise: row.expertise || "",
              bio: row.mentor_bio || "",
              portfolioUrl: row.mentor_portfolio_url || "",
              verificationNotes: row.verification_notes || "",
              assignedPrograms: Number(row.assigned_program_count ?? 0),
            }
          : null,
      stats: {
        enrollments: Number(row.enrollment_count ?? 0),
        certificates: Number(row.certificate_count ?? 0),
        hasActiveSubscription: Number(row.active_sub_count ?? 0) > 0,
      },
      lastLoginAt: toIso(row.last_login_at),
      createdAt: toIso(row.created_at),
    })),
    pagination: {
      page: currentPage,
      limit: safeLimit,
      totalItems,
      totalPages,
    },
  };
}

export async function getAdminUserDetail(userId) {
  if (!/^\d+$/.test(String(userId))) return null;
  const uid = Number(userId);

  const rows = await query(
    `SELECT u.id, u.email, u.role, u.status, u.email_verified_at, u.last_login_at, u.created_at,
            pr.full_name, pr.headline, pr.bio, pr.avatar_file_id,
            pr.linkedin_url, pr.github_url, pr.portfolio_url, pr.instagram_url, pr.tiktok_url,
            mp.verification_status, mp.expertise, mp.bio AS mentor_bio, mp.portfolio_url AS mentor_portfolio_url,
            mp.verification_notes, mp.verified_at
     FROM users u
     LEFT JOIN profiles pr ON pr.user_id = u.id
     LEFT JOIN mentor_profiles mp ON mp.user_id = u.id
     WHERE u.id = ? AND u.deleted_at IS NULL
     LIMIT 1`,
    [uid]
  );

  const user = rows[0];
  if (!user) return null;

  const [enrollments, subscriptions, orders, certificates] = await Promise.all([
    query(
      `SELECT e.id, e.status, e.enrolled_at, e.completed_at, p.title AS program_title, p.slug
       FROM enrollments e
       JOIN programs p ON p.id = e.program_id
       WHERE e.user_id = ?
       ORDER BY e.enrolled_at DESC
       LIMIT 10`,
      [uid]
    ),
    query(
      `SELECT us.id, us.status, us.starts_at, us.expires_at, sp.name AS plan_name
       FROM user_subscriptions us
       JOIN subscription_plans sp ON sp.id = us.plan_id
       WHERE us.user_id = ?
       ORDER BY us.created_at DESC
       LIMIT 5`,
      [uid]
    ),
    query(
      `SELECT * FROM (
         SELECT po.order_code, 'PROGRAM' AS tx_type, p.title AS item_title, po.total_idr, po.status, po.created_at
         FROM program_orders po
         JOIN programs p ON p.id = po.program_id
         WHERE po.user_id = ?
         UNION ALL
         SELECT so.order_code, 'SUBSCRIPTION' AS tx_type, sp.name AS item_title, so.total_idr, so.status, so.created_at
         FROM subscription_orders so
         JOIN subscription_plans sp ON sp.id = so.plan_id
         WHERE so.user_id = ?
       ) t
       ORDER BY t.created_at DESC
       LIMIT 10`,
      [uid, uid]
    ),
    query(
      `SELECT c.id, c.certificate_code, c.status, c.issued_at,
              COALESCE(NULLIF(c.class_title, ''), p.title) AS program_title
       FROM certificates c
       JOIN programs p ON p.id = c.program_id
       WHERE c.user_id = ?
       ORDER BY c.issued_at DESC
       LIMIT 10`,
      [uid]
    ),
  ]);

  return {
    id: Number(user.id),
    email: user.email,
    role: user.role,
    status: user.status,
    fullName: user.full_name?.trim() || user.email,
    headline: user.headline || "",
    bio: user.bio || "",
    avatarUrl: user.avatar_file_id
      ? `/api/profile/avatar/${encodeURIComponent(String(user.avatar_file_id))}`
      : null,
    links: {
      portfolio: user.portfolio_url || "",
      linkedin: user.linkedin_url || "",
      github: user.github_url || "",
      instagram: user.instagram_url || "",
      tiktok: user.tiktok_url || "",
    },
    mentor:
      user.role === "MENTOR" || user.verification_status
        ? {
            verificationStatus: user.verification_status || "PENDING",
            expertise: user.expertise || "",
            bio: user.mentor_bio || "",
            portfolioUrl: user.mentor_portfolio_url || "",
            verificationNotes: user.verification_notes || "",
            verifiedAt: toIso(user.verified_at),
          }
        : null,
    emailVerifiedAt: toIso(user.email_verified_at),
    lastLoginAt: toIso(user.last_login_at),
    createdAt: toIso(user.created_at),
    enrollments: enrollments.map((e) => ({
      id: Number(e.id),
      status: e.status,
      programTitle: e.program_title,
      enrolledAt: toIso(e.enrolled_at),
      completedAt: toIso(e.completed_at),
    })),
    subscriptions: subscriptions.map((s) => ({
      id: Number(s.id),
      status: s.status,
      planName: s.plan_name,
      startsAt: toIso(s.starts_at),
      expiresAt: toIso(s.expires_at),
    })),
    orders: orders.map((o) => ({
      orderCode: o.order_code,
      type: o.tx_type,
      itemTitle: o.item_title,
      totalIdr: Number(o.total_idr ?? 0),
      status: o.status,
      createdAt: toIso(o.created_at),
    })),
    certificates: certificates.map((c) => ({
      id: Number(c.id),
      certificateCode: c.certificate_code,
      status: c.status,
      programTitle: c.program_title,
      issuedAt: toIso(c.issued_at),
    })),
  };
}

export async function createAdminUser({ actorId, input }) {
  const parsed = createAdminUserSchema.safeParse(input);
  if (!parsed.success) {
    const firstErr = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
    return { ok: false, status: 400, message: firstErr || "Data pengguna tidak valid." };
  }

  const data = parsed.data;
  const [existing] = await pool.execute(`SELECT id FROM users WHERE email = ? LIMIT 1`, [data.email]);
  if (existing.length > 0) {
    return { ok: false, status: 409, message: "Email sudah terdaftar di BakatKita." };
  }

  const passwordHash = await bcrypt.hash(data.password, 12);
  const conn = await pool.getConnection();
  let createdId = null;

  try {
    await conn.beginTransaction();
    const [res] = await conn.execute(
      `INSERT INTO users (email, role, status, password_hash, email_verified_at)
       VALUES (?, ?, 'ACTIVE', ?, NOW())`,
      [data.email, data.role, passwordHash]
    );
    createdId = Number(res.insertId);

    await conn.execute(`INSERT INTO profiles (user_id, full_name) VALUES (?, ?)`, [
      createdId,
      data.fullName,
    ]);

    if (data.role === "MENTOR") {
      await conn.execute(
        `INSERT INTO mentor_profiles
           (user_id, verification_status, verified_by, expertise, bio, portfolio_url, verified_at)
         VALUES (?, 'VERIFIED', ?, ?, ?, ?, NOW())`,
        [
          createdId,
          Number(actorId),
          data.expertise || null,
          data.bio || null,
          data.portfolioUrl || null,
        ]
      );
    }

    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_USER_CREATE",
      module: data.role === "MENTOR" ? "MENTORS" : "USERS",
      targetType: "USER",
      targetId: createdId,
      after: {
        email: data.email,
        fullName: data.fullName,
        role: data.role,
        status: "ACTIVE",
        expertise: data.role === "MENTOR" ? data.expertise : undefined,
      },
      status: "SUCCESS",
    });

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return { ok: true, status: 201, userId: createdId };
}

export async function updateAdminUser({ actorId, userId, body }) {
  if (!/^\d+$/.test(String(userId))) {
    return { ok: false, status: 400, message: "ID pengguna tidak valid." };
  }
  const targetId = Number(userId);
  const actorNum = Number(actorId);

  const [rows] = await pool.execute(
    `SELECT u.id, u.email, u.role, u.status, pr.full_name,
            mp.verification_status, mp.expertise, mp.bio AS mentor_bio,
            mp.portfolio_url AS mentor_portfolio_url, mp.verification_notes
     FROM users u
     LEFT JOIN profiles pr ON pr.user_id = u.id
     LEFT JOIN mentor_profiles mp ON mp.user_id = u.id
     WHERE u.id = ? AND u.deleted_at IS NULL
     LIMIT 1`,
    [targetId]
  );

  const current = rows[0];
  if (!current) {
    return { ok: false, status: 404, message: "Pengguna tidak ditemukan." };
  }

  const nextRole =
    typeof body.role === "string" && VALID_ROLES.has(body.role) ? body.role : current.role;
  const nextStatus =
    typeof body.status === "string" && VALID_STATUSES.has(body.status) ? body.status : current.status;
  const nextFullName =
    typeof body.fullName === "string" && body.fullName.trim().length >= 2
      ? body.fullName.trim().slice(0, 120)
      : current.full_name || current.email;

  if (actorNum === targetId && (nextRole !== "ADMIN" || nextStatus !== "ACTIVE")) {
    return {
      ok: false,
      status: 400,
      message: "Admin tidak dapat menurunkan role atau menonaktifkan akunnya sendiri.",
    };
  }

  if (current.role === "ADMIN" && (nextRole !== "ADMIN" || nextStatus !== "ACTIVE")) {
    const [[adminCount]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM users WHERE role = 'ADMIN' AND status = 'ACTIVE' AND deleted_at IS NULL`
    );
    if (Number(adminCount?.total ?? 0) <= 1) {
      return {
        ok: false,
        status: 400,
        message: "Minimal harus ada satu akun Admin aktif di sistem.",
      };
    }
  }

  const nextVerification =
    typeof body.verificationStatus === "string" && VALID_VERIFICATION.has(body.verificationStatus)
      ? body.verificationStatus
      : current.verification_status || "PENDING";
  const nextExpertise =
    typeof body.expertise === "string" ? body.expertise.trim().slice(0, 255) : current.expertise || "";
  const nextMentorBio =
    typeof body.bio === "string" ? body.bio.trim().slice(0, 1000) : current.mentor_bio || "";
  const nextPortfolio =
    typeof body.portfolioUrl === "string"
      ? body.portfolioUrl.trim().slice(0, 255)
      : current.mentor_portfolio_url || "";
  const nextNotes =
    typeof body.verificationNotes === "string"
      ? body.verificationNotes.trim().slice(0, 500)
      : current.verification_notes || "";

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.execute(`UPDATE users SET role = ?, status = ? WHERE id = ?`, [
      nextRole,
      nextStatus,
      targetId,
    ]);

    await conn.execute(
      `INSERT INTO profiles (user_id, full_name)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
      [targetId, nextFullName]
    );

    if (nextStatus !== current.status) {
      await conn.execute(
        `INSERT INTO status_history (entity_type, entity_id, actor_id, from_status, to_status, reason)
         VALUES ('USER', ?, ?, ?, ?, ?)`,
        [targetId, actorNum, current.status, nextStatus, "Pembaruan status oleh Admin"]
      );
    }

    const shouldUpdateMentor =
      nextRole === "MENTOR" ||
      body.verificationStatus !== undefined ||
      body.expertise !== undefined ||
      body.bio !== undefined ||
      body.portfolioUrl !== undefined ||
      body.verificationNotes !== undefined;

    if (shouldUpdateMentor && (nextRole === "MENTOR" || current.verification_status)) {
      await conn.execute(
        `INSERT INTO mentor_profiles
           (user_id, verification_status, verified_by, expertise, bio, portfolio_url, verification_notes, verified_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, CASE WHEN ? = 'VERIFIED' THEN NOW() ELSE NULL END)
         ON DUPLICATE KEY UPDATE
           verification_status = VALUES(verification_status),
           verified_by = VALUES(verified_by),
           expertise = VALUES(expertise),
           bio = VALUES(bio),
           portfolio_url = VALUES(portfolio_url),
           verification_notes = VALUES(verification_notes),
           verified_at = CASE
             WHEN VALUES(verification_status) = 'VERIFIED' THEN COALESCE(verified_at, NOW())
             ELSE verified_at
           END`,
        [
          targetId,
          nextVerification,
          actorNum,
          nextExpertise || null,
          nextMentorBio || null,
          nextPortfolio || null,
          nextNotes || null,
          nextVerification,
        ]
      );

      if (nextVerification !== current.verification_status) {
        await conn.execute(
          `INSERT INTO status_history (entity_type, entity_id, actor_id, from_status, to_status, reason)
           VALUES ('MENTOR_PROFILE', ?, ?, ?, ?, ?)`,
          [
            targetId,
            actorNum,
            current.verification_status || "NONE",
            nextVerification,
            nextNotes || "Verifikasi mentor oleh Admin",
          ]
        );
      }
    }

    await logAdminAuditWithConn(conn, {
      actorId: actorNum,
      actorRole: "ADMIN",
      action: nextRole === "MENTOR" && body.verificationStatus ? "ADMIN_MENTOR_UPDATE" : "ADMIN_USER_UPDATE",
      module: nextRole === "MENTOR" && body.verificationStatus ? "MENTORS" : "USERS",
      targetType: "USER",
      targetId,
      before: {
        fullName: current.full_name,
        role: current.role,
        status: current.status,
        verificationStatus: current.verification_status,
        expertise: current.expertise,
      },
      after: {
        fullName: nextFullName,
        role: nextRole,
        status: nextStatus,
        verificationStatus: nextRole === "MENTOR" || current.verification_status ? nextVerification : null,
        expertise: nextRole === "MENTOR" || current.verification_status ? nextExpertise : null,
      },
      status: "SUCCESS",
    });

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  if (nextRole === "MENTOR" && nextVerification !== current.verification_status) {
    await createNotificationIdempotent({
      userId: targetId,
      type: "MENTOR_VERIFICATION_UPDATED",
      title: `Status Verifikasi Mentor: ${nextVerification}`,
      body:
        nextVerification === "VERIFIED"
          ? "Akun Mentor Anda telah diverifikasi oleh Administrator dan aktif untuk meninjau Final Project."
          : `Status verifikasi Mentor Anda diperbarui menjadi ${nextVerification}.`,
      linkUrl: "/mentor/profile",
      eventKey: `mentor_verif:${targetId}:${nextVerification}:${Date.now()}`,
      referenceType: "USER",
      referenceId: targetId,
    });
  }

  return { ok: true, status: 200 };
}
