import "server-only";

import { query } from "@/lib/db/query";
import { MentoringError } from "@/lib/mentoring/mentoring-constants";

function parseJsonArray(raw, fallback = []) {
  if (!raw) return fallback;
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

export async function assertVerifiedMentoringMentor(mentorUserId) {
  const uid = Number(mentorUserId);
  if (!Number.isInteger(uid) || uid <= 0) {
    throw new MentoringError(400, "INVALID_MENTOR_ID", "ID mentor tidak valid.");
  }
  const rows = await query(
    `SELECT verification_status FROM mentor_profiles WHERE user_id = ? LIMIT 1`,
    [uid]
  );
  const status = rows[0]?.verification_status;
  if (!status) {
    throw new MentoringError(404, "MENTOR_NOT_FOUND", "Profil mentor tidak ditemukan.");
  }
  if (status !== "VERIFIED") {
    throw new MentoringError(
      403,
      "MENTOR_NOT_VERIFIED",
      "Hanya mentor berstatus VERIFIED yang dapat mengakses fitur Mentoring."
    );
  }
  return uid;
}

export async function listMentoringCategories({ activeOnly = true } = {}) {
  const whereClause = activeOnly ? "WHERE is_active = 1" : "";
  const rows = await query(
    `SELECT id, code, name, description, duration_minutes, price_idr, mentor_fee_idr, platform_fee_idr, is_active, created_at, updated_at
     FROM mentoring_categories
     ${whereClause}
     ORDER BY id ASC`
  );
  return rows.map((row) => ({
    id: Number(row.id),
    code: row.code,
    name: row.name,
    description: row.description || "",
    durationMinutes: Number(row.duration_minutes),
    priceIdr: Number(row.price_idr),
    mentorFeeIdr: Number(row.mentor_fee_idr),
    platformFeeIdr: Number(row.platform_fee_idr),
    isActive: Boolean(row.is_active),
  }));
}

export async function getMentoringCategory(idOrCode) {
  const numericId = Number(idOrCode);
  const byId = Number.isInteger(numericId) && numericId > 0;
  const rows = await query(
    `SELECT id, code, name, description, duration_minutes, price_idr, mentor_fee_idr, platform_fee_idr, is_active
     FROM mentoring_categories
     WHERE ${byId ? "id = ?" : "code = ?"}
     LIMIT 1`,
    [byId ? numericId : String(idOrCode || "").trim().toUpperCase()]
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: Number(row.id),
    code: row.code,
    name: row.name,
    description: row.description || "",
    durationMinutes: Number(row.duration_minutes),
    priceIdr: Number(row.price_idr),
    mentorFeeIdr: Number(row.mentor_fee_idr),
    platformFeeIdr: Number(row.platform_fee_idr),
    isActive: Boolean(row.is_active),
  };
}

export async function listVerifiedMentoringMentors({ categoryCode = null } = {}) {
  const rows = await query(
    `SELECT u.id AS mentor_user_id,
            pr.full_name,
            pr.headline,
            pr.avatar_file_id,
            mp.expertise,
            mp.bio,
            mp.portfolio_url,
            mms.is_mentoring_enabled,
            mms.max_sessions_per_day,
            mms.timezone,
            mms.accepted_categories_json
     FROM mentor_profiles mp
     INNER JOIN users u ON u.id = mp.user_id
     INNER JOIN mentor_mentoring_settings mms ON mms.mentor_user_id = mp.user_id
     LEFT JOIN profiles pr ON pr.user_id = u.id
     WHERE mp.verification_status = 'VERIFIED'
       AND u.status = 'ACTIVE'
       AND mms.is_mentoring_enabled = 1
     ORDER BY pr.full_name ASC, u.id ASC`
  );

  const normalizedCat = categoryCode ? String(categoryCode).trim().toUpperCase() : null;

  return rows
    .map((r) => {
      const acceptedCategories = parseJsonArray(r.accepted_categories_json).map((c) =>
        String(c).trim().toUpperCase()
      );
      return {
        mentorUserId: Number(r.mentor_user_id),
        name: r.full_name?.trim() || "Mentor BakatKita",
        headline: r.headline?.trim() || "",
        avatarUrl: r.avatar_file_id
          ? `/api/profile/avatar/${encodeURIComponent(String(r.avatar_file_id))}`
          : null,
        expertise: r.expertise?.trim() || "",
        bio: r.bio?.trim() || "",
        portfolioUrl: r.portfolio_url?.trim() || null,
        maxSessionsPerDay: Number(r.max_sessions_per_day),
        timezone: r.timezone || "Asia/Jakarta",
        acceptedCategories,
      };
    })
    .filter((m) => {
      if (!normalizedCat) return true;
      return m.acceptedCategories.includes(normalizedCat);
    });
}

export async function getMentorMentoringSettings(mentorUserId) {
  const uid = await assertVerifiedMentoringMentor(mentorUserId);
  const rows = await query(
    `SELECT mentor_user_id, is_mentoring_enabled, max_sessions_per_day, timezone, accepted_categories_json
     FROM mentor_mentoring_settings
     WHERE mentor_user_id = ?
     LIMIT 1`,
    [uid]
  );
  const row = rows[0];
  if (!row) {
    return {
      mentorUserId: uid,
      isMentoringEnabled: false,
      maxSessionsPerDay: 4,
      timezone: "Asia/Jakarta",
      acceptedCategories: [],
    };
  }
  return {
    mentorUserId: Number(row.mentor_user_id),
    isMentoringEnabled: Boolean(row.is_mentoring_enabled),
    maxSessionsPerDay: Number(row.max_sessions_per_day),
    timezone: row.timezone || "Asia/Jakarta",
    acceptedCategories: parseJsonArray(row.accepted_categories_json).map((c) =>
      String(c).trim().toUpperCase()
    ),
  };
}

export async function upsertMentorMentoringSettings(mentorUserId, payload = {}) {
  const uid = await assertVerifiedMentoringMentor(mentorUserId);
  const isMentoringEnabled = Boolean(payload.isMentoringEnabled);
  const maxSessionsPerDay = Number(payload.maxSessionsPerDay ?? 4);
  if (!Number.isInteger(maxSessionsPerDay) || maxSessionsPerDay < 1 || maxSessionsPerDay > 12) {
    throw new MentoringError(
      400,
      "INVALID_MAX_SESSIONS",
      "Batas maksimal sesi per hari harus bilangan bulat antara 1 sampai 12."
    );
  }

  const rawCategories = Array.isArray(payload.acceptedCategories)
    ? [...new Set(payload.acceptedCategories.map((c) => String(c || "").trim().toUpperCase()).filter(Boolean))]
    : [];

  if (isMentoringEnabled && rawCategories.length === 0) {
    throw new MentoringError(
      400,
      "CATEGORIES_REQUIRED",
      "Pilih minimal satu kategori layanan sebelum mengaktifkan Mentoring."
    );
  }

  if (rawCategories.length > 0) {
    const activeCategories = await listMentoringCategories({ activeOnly: true });
    const activeSet = new Set(activeCategories.map((c) => c.code));
    for (const code of rawCategories) {
      if (!activeSet.has(code)) {
        throw new MentoringError(
          400,
          "INVALID_CATEGORY_CODE",
          `Kategori mentoring "${code}" tidak ditemukan atau tidak aktif.`
        );
      }
    }
  }

  await query(
    `INSERT INTO mentor_mentoring_settings
       (mentor_user_id, is_mentoring_enabled, max_sessions_per_day, timezone, accepted_categories_json)
     VALUES (?, ?, ?, 'Asia/Jakarta', ?)
     ON DUPLICATE KEY UPDATE
       is_mentoring_enabled = VALUES(is_mentoring_enabled),
       max_sessions_per_day = VALUES(max_sessions_per_day),
       accepted_categories_json = VALUES(accepted_categories_json)`,
    [uid, isMentoringEnabled ? 1 : 0, maxSessionsPerDay, JSON.stringify(rawCategories)]
  );

  return getMentorMentoringSettings(uid);
}
