import "server-only";

import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import {
  assertValidDateWib,
  getWibDayOfWeek,
  MentoringError,
  MENTORING_OVERRIDE_MODES,
  minutesToTimeShort,
  parseTimeToMinutes,
  utcDateToMysqlDatetime,
  validateNonOverlappingWindows,
  wibDateTimeToUtcDate,
} from "@/lib/mentoring/mentoring-constants";
import {
  assertVerifiedMentoringMentor,
  getMentoringCategory,
} from "@/lib/mentoring/mentoring-config-service";

function toDateOnlyString(value) {
  if (!value) return null;
  if (value instanceof Date) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, "0");
    const d = String(value.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  return String(value).slice(0, 10);
}

function mysqlDatetimeToUtcMs(value) {
  if (value instanceof Date) {
    return Date.UTC(
      value.getFullYear(),
      value.getMonth(),
      value.getDate(),
      value.getHours(),
      value.getMinutes(),
      value.getSeconds(),
      value.getMilliseconds()
    );
  }
  const str = String(value || "").trim().replace(" ", "T");
  return new Date(str.endsWith("Z") ? str : `${str}Z`).getTime();
}

export async function getMentorAvailabilityConfig(mentorUserId) {
  const uid = await assertVerifiedMentoringMentor(mentorUserId);

  const weeklyRows = await query(
    `SELECT id, day_of_week, start_time_wib, end_time_wib, is_active
     FROM mentor_weekly_availability
     WHERE mentor_user_id = ?
     ORDER BY day_of_week ASC, start_time_wib ASC`,
    [uid]
  );

  const overrideRows = await query(
    `SELECT id, override_date_wib, override_mode, reason
     FROM mentor_availability_overrides
     WHERE mentor_user_id = ?
     ORDER BY override_date_wib ASC`,
    [uid]
  );

  const overrideIds = overrideRows.map((o) => Number(o.id));
  const windowsByOverrideId = new Map();
  if (overrideIds.length > 0) {
    const placeholders = overrideIds.map(() => "?").join(",");
    const winRows = await query(
      `SELECT id, override_id, start_time_wib, end_time_wib
       FROM mentor_availability_override_windows
       WHERE override_id IN (${placeholders})
       ORDER BY start_time_wib ASC`,
      overrideIds
    );
    for (const w of winRows) {
      const oid = Number(w.override_id);
      if (!windowsByOverrideId.has(oid)) windowsByOverrideId.set(oid, []);
      windowsByOverrideId.get(oid).push({
        id: Number(w.id),
        startTimeWib: String(w.start_time_wib).slice(0, 5),
        endTimeWib: String(w.end_time_wib).slice(0, 5),
      });
    }
  }

  return {
    mentorUserId: uid,
    weeklyAvailability: weeklyRows.map((r) => ({
      id: Number(r.id),
      dayOfWeek: Number(r.day_of_week),
      startTimeWib: String(r.start_time_wib).slice(0, 5),
      endTimeWib: String(r.end_time_wib).slice(0, 5),
      isActive: Boolean(r.is_active),
    })),
    overrides: overrideRows.map((o) => ({
      id: Number(o.id),
      overrideDateWib: toDateOnlyString(o.override_date_wib),
      overrideMode: o.override_mode,
      reason: o.reason || "",
      windows: windowsByOverrideId.get(Number(o.id)) || [],
    })),
  };
}

export async function replaceMentorWeeklyAvailability(mentorUserId, rules = []) {
  const uid = await assertVerifiedMentoringMentor(mentorUserId);
  if (!Array.isArray(rules)) {
    throw new MentoringError(400, "INVALID_RULES", "Jadwal mingguan harus berupa array.");
  }

  const byDay = new Map();
  for (const rule of rules) {
    const day = Number(rule?.dayOfWeek);
    if (!Number.isInteger(day) || day < 0 || day > 6) {
      throw new MentoringError(400, "INVALID_DAY_OF_WEEK", "dayOfWeek harus antara 0 (Minggu) hingga 6 (Sabtu).");
    }
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day).push({
      startTimeWib: rule.startTimeWib,
      endTimeWib: rule.endTimeWib,
      isActive: rule.isActive !== false,
    });
  }

  const validatedRows = [];
  for (const [day, dayRules] of byDay.entries()) {
    const activeRules = dayRules.filter((r) => r.isActive);
    validateNonOverlappingWindows(activeRules);
    for (const r of dayRules) {
      const [norm] = validateNonOverlappingWindows([r]);
      validatedRows.push({
        dayOfWeek: day,
        startTimeWib: norm.startTimeWib,
        endTimeWib: norm.endTimeWib,
        isActive: r.isActive ? 1 : 0,
      });
    }
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute(
        `SELECT user_id FROM mentor_profiles WHERE user_id = ? FOR UPDATE`,
        [uid]
      );
      await conn.execute(
        `DELETE FROM mentor_weekly_availability WHERE mentor_user_id = ?`,
        [uid]
      );
      for (const row of validatedRows) {
        await conn.execute(
          `INSERT INTO mentor_weekly_availability
             (mentor_user_id, day_of_week, start_time_wib, end_time_wib, is_active)
           VALUES (?, ?, ?, ?, ?)`,
          [uid, row.dayOfWeek, row.startTimeWib, row.endTimeWib, row.isActive]
        );
      }
      await conn.commit();
      break;
    } catch (err) {
      await conn.rollback();
      if (err?.code === "ER_LOCK_DEADLOCK" && attempt < 2) {
        continue;
      }
      throw err;
    } finally {
      conn.release();
    }
  }

  return getMentorAvailabilityConfig(uid);
}

export async function upsertMentorAvailabilityOverride(
  mentorUserId,
  { overrideDateWib, overrideMode, reason = "", windows = [] }
) {
  const uid = await assertVerifiedMentoringMentor(mentorUserId);
  const validDate = assertValidDateWib(overrideDateWib);
  const mode = String(overrideMode || "").trim().toUpperCase();
  if (!MENTORING_OVERRIDE_MODES.includes(mode)) {
    throw new MentoringError(
      400,
      "INVALID_OVERRIDE_MODE",
      "overrideMode harus bernilai CLOSED atau CUSTOM_WINDOWS."
    );
  }

  let normalizedWindows = [];
  if (mode === "CLOSED") {
    if (Array.isArray(windows) && windows.length > 0) {
      throw new MentoringError(
        400,
        "INVALID_OVERRIDE_WINDOWS",
        "Mode CLOSED tidak boleh memiliki rentang waktu."
      );
    }
  } else {
    if (!Array.isArray(windows) || windows.length === 0) {
      throw new MentoringError(
        400,
        "OVERRIDE_WINDOWS_REQUIRED",
        "Mode CUSTOM_WINDOWS wajib memiliki minimal satu rentang waktu."
      );
    }
    normalizedWindows = validateNonOverlappingWindows(windows);
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute(
      `INSERT INTO mentor_availability_overrides
         (mentor_user_id, override_date_wib, override_mode, reason)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         override_mode = VALUES(override_mode),
         reason = VALUES(reason)`,
      [uid, validDate, mode, reason ? String(reason).trim().slice(0, 255) : null]
    );

    const [[overrideRow]] = await conn.execute(
      `SELECT id FROM mentor_availability_overrides
       WHERE mentor_user_id = ? AND override_date_wib = ?
       LIMIT 1`,
      [uid, validDate]
    );
    const overrideId = Number(overrideRow.id);

    await conn.execute(
      `DELETE FROM mentor_availability_override_windows WHERE override_id = ?`,
      [overrideId]
    );

    for (const win of normalizedWindows) {
      await conn.execute(
        `INSERT INTO mentor_availability_override_windows
           (override_id, start_time_wib, end_time_wib)
         VALUES (?, ?, ?)`,
        [overrideId, win.startTimeWib, win.endTimeWib]
      );
    }

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return getMentorAvailabilityConfig(uid);
}

export async function deleteMentorAvailabilityOverride(mentorUserId, overrideDateWib) {
  const uid = await assertVerifiedMentoringMentor(mentorUserId);
  const validDate = assertValidDateWib(overrideDateWib);
  await query(
    `DELETE FROM mentor_availability_overrides
     WHERE mentor_user_id = ? AND override_date_wib = ?`,
    [uid, validDate]
  );
  return getMentorAvailabilityConfig(uid);
}

export async function getMentorAvailableSlots({
  mentorUserId,
  dateWib,
  categoryCode = null,
  now = new Date(),
}) {
  const uid = Number(mentorUserId);
  if (!Number.isInteger(uid) || uid <= 0) {
    throw new MentoringError(400, "INVALID_MENTOR_ID", "ID mentor tidak valid.");
  }
  const validDate = assertValidDateWib(dateWib);
  const nowDate = now instanceof Date ? now : new Date(now);

  let durationMinutes = 60;
  let normalizedCategory = null;
  if (categoryCode) {
    const cat = await getMentoringCategory(categoryCode);
    if (!cat || !cat.isActive) {
      throw new MentoringError(404, "CATEGORY_NOT_FOUND", "Kategori mentoring tidak ditemukan atau nonaktif.");
    }
    durationMinutes = cat.durationMinutes;
    normalizedCategory = cat.code;
  }

  const mentorRows = await query(
    `SELECT mp.verification_status,
            u.status AS user_status,
            mms.is_mentoring_enabled,
            mms.max_sessions_per_day,
            mms.accepted_categories_json
     FROM mentor_profiles mp
     INNER JOIN users u ON u.id = mp.user_id
     LEFT JOIN mentor_mentoring_settings mms ON mms.mentor_user_id = mp.user_id
     WHERE mp.user_id = ?
     LIMIT 1`,
    [uid]
  );
  const mentor = mentorRows[0];
  if (
    !mentor ||
    mentor.verification_status !== "VERIFIED" ||
    mentor.user_status !== "ACTIVE" ||
    !mentor.is_mentoring_enabled
  ) {
    return {
      mentorUserId: uid,
      dateWib: validDate,
      timezone: "Asia/Jakarta",
      durationMinutes,
      available: false,
      slots: [],
    };
  }

  if (normalizedCategory) {
    let accepted = [];
    try {
      accepted = Array.isArray(mentor.accepted_categories_json)
        ? mentor.accepted_categories_json
        : JSON.parse(mentor.accepted_categories_json || "[]");
    } catch {
      accepted = [];
    }
    if (!accepted.map((c) => String(c).toUpperCase()).includes(normalizedCategory)) {
      return {
        mentorUserId: uid,
        dateWib: validDate,
        timezone: "Asia/Jakarta",
        durationMinutes,
        available: false,
        slots: [],
      };
    }
  }

  const maxSessionsPerDay = Number(mentor.max_sessions_per_day || 4);

  const overrideRows = await query(
    `SELECT id, override_mode
     FROM mentor_availability_overrides
     WHERE mentor_user_id = ? AND override_date_wib = ?
     LIMIT 1`,
    [uid, validDate]
  );

  let rawWindows = [];
  if (overrideRows[0]) {
    if (overrideRows[0].override_mode === "CLOSED") {
      return {
        mentorUserId: uid,
        dateWib: validDate,
        timezone: "Asia/Jakarta",
        durationMinutes,
        available: true,
        slots: [],
      };
    }
    rawWindows = await query(
      `SELECT start_time_wib, end_time_wib
       FROM mentor_availability_override_windows
       WHERE override_id = ?
       ORDER BY start_time_wib ASC`,
      [Number(overrideRows[0].id)]
    );
  } else {
    const dayOfWeek = getWibDayOfWeek(validDate);
    rawWindows = await query(
      `SELECT start_time_wib, end_time_wib
       FROM mentor_weekly_availability
       WHERE mentor_user_id = ? AND day_of_week = ? AND is_active = 1
       ORDER BY start_time_wib ASC`,
      [uid, dayOfWeek]
    );
  }

  if (rawWindows.length === 0) {
    return {
      mentorUserId: uid,
      dateWib: validDate,
      timezone: "Asia/Jakarta",
      durationMinutes,
      available: true,
      slots: [],
    };
  }

  const dayStartUtc = wibDateTimeToUtcDate(validDate, "00:00");
  const dayEndUtc = new Date(dayStartUtc.getTime() + 24 * 60 * 60 * 1000);
  const nowSql = utcDateToMysqlDatetime(nowDate);

  const blockingBookings = await query(
    `SELECT b.scheduled_start_utc, b.scheduled_end_utc
     FROM mentoring_bookings b
     INNER JOIN mentoring_orders o ON o.id = b.order_id
     WHERE b.mentor_user_id = ?
       AND b.scheduled_start_utc < ?
       AND b.scheduled_end_utc > ?
       AND (
         b.booking_status IN ('CONFIRMED', 'IN_SESSION')
         OR (b.booking_status = 'PENDING_PAYMENT' AND o.status = 'PENDING' AND o.expires_at > ?)
       )`,
    [
      uid,
      utcDateToMysqlDatetime(dayEndUtc),
      utcDateToMysqlDatetime(dayStartUtc),
      nowSql,
    ]
  );

  if (blockingBookings.length >= maxSessionsPerDay) {
    return {
      mentorUserId: uid,
      dateWib: validDate,
      timezone: "Asia/Jakarta",
      durationMinutes,
      available: true,
      dailyLimitReached: true,
      slots: [],
    };
  }

  const blockingRanges = blockingBookings.map((b) => ({
    startMs: mysqlDatetimeToUtcMs(b.scheduled_start_utc),
    endMs: mysqlDatetimeToUtcMs(b.scheduled_end_utc),
  }));

  const slots = [];
  for (const win of rawWindows) {
    const startMin = parseTimeToMinutes(win.start_time_wib);
    const endMin = parseTimeToMinutes(win.end_time_wib);
    for (let cursor = startMin; cursor + durationMinutes <= endMin; cursor += durationMinutes) {
      const slotStartStr = minutesToTimeShort(cursor);
      const slotEndStr = minutesToTimeShort(cursor + durationMinutes);
      const slotStartUtc = wibDateTimeToUtcDate(validDate, slotStartStr);
      const slotEndUtc = wibDateTimeToUtcDate(validDate, slotEndStr);
      const sMs = slotStartUtc.getTime();
      const eMs = slotEndUtc.getTime();

      if (sMs <= nowDate.getTime()) continue;

      const overlaps = blockingRanges.some((r) => sMs < r.endMs && eMs > r.startMs);
      if (overlaps) continue;

      slots.push({
        startTimeWib: slotStartStr,
        endTimeWib: slotEndStr,
        startUtc: slotStartUtc.toISOString(),
        endUtc: slotEndUtc.toISOString(),
      });
    }
  }

  return {
    mentorUserId: uid,
    dateWib: validDate,
    timezone: "Asia/Jakarta",
    durationMinutes,
    available: true,
    dailyLimitReached: false,
    slots,
  };
}
