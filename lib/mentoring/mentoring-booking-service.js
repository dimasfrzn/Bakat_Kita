import "server-only";

import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { notifyUsersByRole } from "@/lib/notifications/notification-service";
import {
  MENTORING_CANCEL_DEADLINE_HOURS,
  MENTORING_DISPUTE_WINDOW_HOURS,
  MENTORING_GRACE_MINUTES,
  MentoringError,
  parsePositiveInt,
  utcDateToMysqlDatetime,
} from "@/lib/mentoring/mentoring-constants";
import { assertVerifiedMentoringMentor } from "@/lib/mentoring/mentoring-config-service";

function mysqlDatetimeToUtcDate(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return new Date(
      Date.UTC(
        value.getFullYear(),
        value.getMonth(),
        value.getDate(),
        value.getHours(),
        value.getMinutes(),
        value.getSeconds(),
        value.getMilliseconds()
      )
    );
  }
  const str = String(value).trim().replace(" ", "T");
  return new Date(str.endsWith("Z") ? str : `${str}Z`);
}

function parseJsonSafe(raw, fallback = null) {
  if (!raw) return fallback;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function validateMeetingUrl(rawUrl) {
  const value = String(rawUrl || "").trim();
  if (!value) {
    throw new MentoringError(400, "MEETING_URL_REQUIRED", "Link meeting wajib diisi.");
  }
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new MentoringError(400, "INVALID_MEETING_URL", "Format link meeting tidak valid.");
  }
  if (parsed.protocol !== "https:") {
    throw new MentoringError(400, "INVALID_MEETING_URL", "Link meeting wajib menggunakan protokol https://.");
  }
  return value.slice(0, 500);
}

export async function listUserMentoringBookings(userId, { now = new Date() } = {}) {
  const uid = Number(userId);
  if (!Number.isInteger(uid) || uid <= 0) {
    throw new MentoringError(400, "INVALID_USER_ID", "User ID tidak valid.");
  }

  const nowDate = now instanceof Date ? now : new Date(now);
  const nowSql = utcDateToMysqlDatetime(nowDate);
  const staleRows = await query(
    `SELECT id FROM mentoring_orders
     WHERE user_id = ? AND status = 'PENDING' AND expires_at <= ?`,
    [uid, nowSql]
  );

  if (staleRows.length > 0) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      for (const sr of staleRows) {
        const oid = Number(sr.id);
        const [res] = await conn.execute(
          `UPDATE mentoring_orders SET status = 'EXPIRED'
           WHERE id = ? AND status = 'PENDING' AND expires_at <= ?`,
          [oid, nowSql]
        );
        if (res.affectedRows > 0) {
          await conn.execute(
            `UPDATE mentoring_payments SET status = 'EXPIRED' WHERE order_id = ? AND status = 'PENDING'`,
            [oid]
          );
          await conn.execute(
            `UPDATE mentoring_bookings SET booking_status = 'EXPIRED_UNPAID'
             WHERE order_id = ? AND booking_status = 'PENDING_PAYMENT'`,
            [oid]
          );
        }
      }
      await conn.commit();
    } catch {
      await conn.rollback();
    } finally {
      conn.release();
    }
  }

  const rows = await query(
    `SELECT b.*,
            c.code AS category_code, c.name AS category_name, c.duration_minutes,
            o.trx_code, o.status AS payment_status, o.payment_method, o.bank_code, o.expires_at AS order_expires_at,
            pr.full_name AS mentor_name, pr.headline AS mentor_headline
     FROM mentoring_bookings b
     INNER JOIN mentoring_categories c ON c.id = b.category_id
     INNER JOIN mentoring_orders o ON o.id = b.order_id
     LEFT JOIN profiles pr ON pr.user_id = b.mentor_user_id
     WHERE b.user_id = ?
     ORDER BY b.scheduled_start_utc DESC, b.id DESC`,
    [uid]
  );

  return rows.map((r) => ({
    id: Number(r.id),
    bookingCode: r.booking_code,
    orderId: Number(r.order_id),
    trxCode: r.trx_code,
    categoryCode: r.category_code,
    categoryName: r.category_name,
    durationMinutes: Number(r.duration_minutes),
    mentorUserId: Number(r.mentor_user_id),
    mentorName: r.mentor_name?.trim() || "Mentor BakatKita",
    mentorHeadline: r.mentor_headline?.trim() || "",
    scheduledStartUtc: mysqlDatetimeToUtcDate(r.scheduled_start_utc)?.toISOString() || null,
    scheduledEndUtc: mysqlDatetimeToUtcDate(r.scheduled_end_utc)?.toISOString() || null,
    orderExpiresAt: mysqlDatetimeToUtcDate(r.order_expires_at)?.toISOString() || null,
    priceIdr: Number(r.price_idr),
    paymentStatus: r.payment_status,
    paymentMethod: r.payment_method,
    bankCode: r.bank_code,
    bookingStatus: r.booking_status,
    refundStatus: r.refund_status,
    meetingUrl: ["CONFIRMED", "IN_SESSION", "COMPLETED"].includes(r.booking_status) ? r.meeting_url || null : null,
    topicSummary: r.topic_summary || "",
    contextType: r.context_type,
  }));
}

export async function getUserMentoringBookingDetail({ bookingId, userId }) {
  const bid = parsePositiveInt(bookingId, "INVALID_BOOKING_ID", "Booking ID");
  const uid = parsePositiveInt(userId, "INVALID_USER_ID", "User ID");
  const rows = await query(
    `SELECT b.*,
            c.code AS category_code, c.name AS category_name, c.duration_minutes,
            o.trx_code, o.status AS payment_status, o.payment_method, o.bank_code, o.expires_at,
            pr.full_name AS mentor_name, pr.headline AS mentor_headline,
            sn.session_summary, sn.action_items_json, sn.published_to_user_at
     FROM mentoring_bookings b
     INNER JOIN mentoring_categories c ON c.id = b.category_id
     INNER JOIN mentoring_orders o ON o.id = b.order_id
     LEFT JOIN profiles pr ON pr.user_id = b.mentor_user_id
     LEFT JOIN mentoring_session_notes sn ON sn.booking_id = b.id
     WHERE b.id = ?
     LIMIT 1`,
    [bid]
  );
  const r = rows[0];
  if (!r) {
    throw new MentoringError(404, "BOOKING_NOT_FOUND", "Booking mentoring tidak ditemukan.");
  }
  if (Number(r.user_id) !== uid) {
    throw new MentoringError(403, "FORBIDDEN", "Anda tidak memiliki akses ke booking ini.");
  }

  return {
    id: Number(r.id),
    bookingCode: r.booking_code,
    orderId: Number(r.order_id),
    trxCode: r.trx_code,
    categoryCode: r.category_code,
    categoryName: r.category_name,
    durationMinutes: Number(r.duration_minutes),
    mentorUserId: Number(r.mentor_user_id),
    mentorName: r.mentor_name?.trim() || "Mentor BakatKita",
    mentorHeadline: r.mentor_headline?.trim() || "",
    scheduledStartUtc: mysqlDatetimeToUtcDate(r.scheduled_start_utc)?.toISOString() || null,
    scheduledEndUtc: mysqlDatetimeToUtcDate(r.scheduled_end_utc)?.toISOString() || null,
    priceIdr: Number(r.price_idr),
    paymentStatus: r.payment_status,
    paymentMethod: r.payment_method,
    bankCode: r.bank_code,
    bookingStatus: r.booking_status,
    refundStatus: r.refund_status,
    refundReference: r.refund_reference || null,
    meetingUrl: ["CONFIRMED", "IN_SESSION", "COMPLETED"].includes(r.booking_status) ? r.meeting_url || null : null,
    topicSummary: r.topic_summary || "",
    contextType: r.context_type,
    contextSnapshot: parseJsonSafe(r.context_snapshot_json, null),
    sessionNote: r.published_to_user_at
      ? {
          sessionSummary: r.session_summary,
          actionItems: parseJsonSafe(r.action_items_json, []),
          publishedAt: mysqlDatetimeToUtcDate(r.published_to_user_at)?.toISOString() || null,
        }
      : null,
  };
}

export async function cancelBookingByUser({ bookingId, userId, reason = "", now = new Date() }) {
  const bid = parsePositiveInt(bookingId, "INVALID_BOOKING_ID", "Booking ID");
  const uid = parsePositiveInt(userId, "INVALID_USER_ID", "User ID");
  const nowDate = now instanceof Date ? now : new Date(now);
  const nowSql = utcDateToMysqlDatetime(nowDate);

  const conn = await pool.getConnection();
  let result;
  try {
    await conn.beginTransaction();

    const [[booking]] = await conn.execute(
      `SELECT * FROM mentoring_bookings WHERE id = ? LIMIT 1 FOR UPDATE`,
      [bid]
    );
    if (!booking) {
      throw new MentoringError(404, "BOOKING_NOT_FOUND", "Booking tidak ditemukan.");
    }
    if (Number(booking.user_id) !== uid) {
      throw new MentoringError(403, "FORBIDDEN", "Anda tidak berhak membatalkan booking ini.");
    }

    const [[order]] = await conn.execute(
      `SELECT * FROM mentoring_orders WHERE id = ? LIMIT 1 FOR UPDATE`,
      [Number(booking.order_id)]
    );

    if (booking.booking_status === "PENDING_PAYMENT") {
      await conn.execute(
        `UPDATE mentoring_orders SET status = 'CANCELLED' WHERE id = ?`,
        [Number(order.id)]
      );
      await conn.execute(
        `UPDATE mentoring_payments SET status = 'CANCELLED' WHERE order_id = ?`,
        [Number(order.id)]
      );
      await conn.execute(
        `UPDATE mentoring_bookings
         SET booking_status = 'CANCELLED_BY_USER',
             refund_status = 'NONE',
             payout_status = 'NOT_ELIGIBLE',
             cancel_reason = ?,
             cancelled_at = ?
         WHERE id = ?`,
        [reason ? String(reason).trim().slice(0, 500) : "Dibatalkan sebelum pembayaran", nowSql, bid]
      );
      result = {
        bookingId: bid,
        bookingStatus: "CANCELLED_BY_USER",
        paymentStatus: "CANCELLED",
        refundStatus: "NONE",
        payoutStatus: "NOT_ELIGIBLE",
      };
    } else if (booking.booking_status === "CONFIRMED") {
      const startMs = mysqlDatetimeToUtcDate(booking.scheduled_start_utc).getTime();
      const diffMs = startMs - nowDate.getTime();
      if (diffMs < MENTORING_CANCEL_DEADLINE_HOURS * 3600 * 1000) {
        throw new MentoringError(
          409,
          "CANCEL_DEADLINE_PASSED",
          `Pembatalan mandiri hanya dapat dilakukan minimal H-${MENTORING_CANCEL_DEADLINE_HOURS} jam sebelum sesi dimulai.`
        );
      }

      // Payment stays PAID; refund is REQUESTED (full refund manual by Admin); payout VOIDED
      await conn.execute(
        `UPDATE mentoring_bookings
         SET booking_status = 'CANCELLED_BY_USER',
             refund_status = 'REQUESTED',
             payout_status = 'VOIDED',
             cancel_reason = ?,
             cancelled_at = ?
         WHERE id = ?`,
        [reason ? String(reason).trim().slice(0, 500) : "Dibatalkan peserta (H-6)", nowSql, bid]
      );
      result = {
        bookingId: bid,
        bookingStatus: "CANCELLED_BY_USER",
        paymentStatus: order.status,
        refundStatus: "REQUESTED",
        payoutStatus: "VOIDED",
      };
    } else {
      throw new MentoringError(
        409,
        "CANNOT_CANCEL_BOOKING",
        `Booking berstatus ${booking.booking_status} tidak dapat dibatalkan oleh peserta.`
      );
    }

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  if (result.refundStatus === "REQUESTED") {
    await notifyUsersByRole({
      role: "ADMIN",
      type: "MENTORING_REFUND_REQUESTED",
      title: "Permintaan Refund Full Mentoring (H-6)",
      body: `Booking #${bid} dibatalkan peserta sebelum H-6 jam dan menunggu proses refund penuh manual.`,
      linkUrl: "/admin/mentoring",
      eventKeyPrefix: `mentoring-refund-req:${bid}`,
      referenceType: "mentoring_booking",
      referenceId: bid,
    });
  }

  return result;
}

export async function listMentorMentoringBookings(mentorUserId) {
  const mid = await assertVerifiedMentoringMentor(mentorUserId);
  const rows = await query(
    `SELECT b.*,
            c.code AS category_code, c.name AS category_name, c.duration_minutes,
            o.status AS payment_status,
            pr.full_name AS learner_name, u.email AS learner_email,
            sn.session_summary, sn.action_items_json, sn.mentor_private_note, sn.published_to_user_at
     FROM mentoring_bookings b
     INNER JOIN mentoring_categories c ON c.id = b.category_id
     INNER JOIN mentoring_orders o ON o.id = b.order_id
     INNER JOIN users u ON u.id = b.user_id
     LEFT JOIN profiles pr ON pr.user_id = u.id
     LEFT JOIN mentoring_session_notes sn ON sn.booking_id = b.id
     WHERE b.mentor_user_id = ?
     ORDER BY b.scheduled_start_utc DESC, b.id DESC`,
    [mid]
  );

  return rows.map((r) => ({
    id: Number(r.id),
    bookingCode: r.booking_code,
    categoryCode: r.category_code,
    categoryName: r.category_name,
    durationMinutes: Number(r.duration_minutes),
    learnerUserId: Number(r.user_id),
    learnerName: r.learner_name?.trim() || "Peserta BakatKita",
    learnerEmail: r.learner_email,
    scheduledStartUtc: mysqlDatetimeToUtcDate(r.scheduled_start_utc)?.toISOString() || null,
    scheduledEndUtc: mysqlDatetimeToUtcDate(r.scheduled_end_utc)?.toISOString() || null,
    mentorFeeIdr: Number(r.mentor_fee_idr),
    paymentStatus: r.payment_status,
    bookingStatus: r.booking_status,
    payoutStatus: r.payout_status,
    meetingUrl: r.meeting_url || null,
    meetingUrlSetAt: mysqlDatetimeToUtcDate(r.meeting_url_set_at)?.toISOString() || null,
    mentorCheckedInAt: mysqlDatetimeToUtcDate(r.mentor_checked_in_at)?.toISOString() || null,
    sessionStartedAt: mysqlDatetimeToUtcDate(r.session_started_at)?.toISOString() || null,
    sessionCompletedAt: mysqlDatetimeToUtcDate(r.session_completed_at)?.toISOString() || null,
    topicSummary: r.topic_summary || "",
    contextType: r.context_type,
    contextSnapshot: parseJsonSafe(r.context_snapshot_json, null),
    sessionNote: r.session_summary
      ? {
          sessionSummary: r.session_summary,
          actionItems: parseJsonSafe(r.action_items_json, []),
          mentorPrivateNote: r.mentor_private_note || "",
          publishedToUserAt: mysqlDatetimeToUtcDate(r.published_to_user_at)?.toISOString() || null,
        }
      : null,
  }));
}

async function lockMentorBooking(conn, bookingId, mentorUserId) {
  const [[booking]] = await conn.execute(
    `SELECT * FROM mentoring_bookings WHERE id = ? LIMIT 1 FOR UPDATE`,
    [Number(bookingId)]
  );
  if (!booking) {
    throw new MentoringError(404, "BOOKING_NOT_FOUND", "Booking tidak ditemukan.");
  }
  if (Number(booking.mentor_user_id) !== Number(mentorUserId)) {
    throw new MentoringError(403, "FORBIDDEN", "Anda bukan mentor untuk sesi ini.");
  }
  return booking;
}

export async function setMentorMeetingUrl({ bookingId, mentorUserId, meetingUrl, now = new Date() }) {
  const mid = await assertVerifiedMentoringMentor(mentorUserId);
  const safeUrl = validateMeetingUrl(meetingUrl);
  const nowSql = utcDateToMysqlDatetime(now instanceof Date ? now : new Date(now));

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const booking = await lockMentorBooking(conn, bookingId, mid);
    if (!["CONFIRMED", "IN_SESSION"].includes(booking.booking_status)) {
      throw new MentoringError(
        409,
        "INVALID_BOOKING_STATUS",
        "Meeting link hanya dapat diatur untuk booking CONFIRMED atau IN_SESSION."
      );
    }
    await conn.execute(
      `UPDATE mentoring_bookings
       SET meeting_url = ?,
           meeting_url_set_at = COALESCE(meeting_url_set_at, ?)
       WHERE id = ?`,
      [safeUrl, nowSql, Number(booking.id)]
    );
    await conn.commit();
    return { bookingId: Number(booking.id), meetingUrl: safeUrl };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function checkInMentorSession({ bookingId, mentorUserId, now = new Date() }) {
  const mid = await assertVerifiedMentoringMentor(mentorUserId);
  const nowDate = now instanceof Date ? now : new Date(now);
  const nowSql = utcDateToMysqlDatetime(nowDate);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const booking = await lockMentorBooking(conn, bookingId, mid);
    if (booking.booking_status !== "CONFIRMED") {
      throw new MentoringError(409, "INVALID_BOOKING_STATUS", "Check-in hanya untuk sesi berstatus CONFIRMED.");
    }
    if (!booking.meeting_url) {
      throw new MentoringError(409, "MEETING_URL_REQUIRED", "Isi link meeting sebelum melakukan check-in.");
    }
    const startMs = mysqlDatetimeToUtcDate(booking.scheduled_start_utc).getTime();
    const windowStart = startMs - MENTORING_GRACE_MINUTES * 60 * 1000;
    const windowEnd = startMs + MENTORING_GRACE_MINUTES * 60 * 1000;
    if (nowDate.getTime() < windowStart || nowDate.getTime() > windowEnd) {
      throw new MentoringError(
        409,
        "CHECKIN_OUTSIDE_WINDOW",
        `Check-in hanya tersedia antara H-${MENTORING_GRACE_MINUTES} menit hingga H+${MENTORING_GRACE_MINUTES} menit waktu mulai sesi.`
      );
    }
    await conn.execute(
      `UPDATE mentoring_bookings
       SET mentor_checked_in_at = COALESCE(mentor_checked_in_at, ?)
       WHERE id = ?`,
      [nowSql, Number(booking.id)]
    );
    await conn.commit();
    return { bookingId: Number(booking.id), checkedInAt: nowDate.toISOString() };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function startMentorSession({ bookingId, mentorUserId, now = new Date() }) {
  const mid = await assertVerifiedMentoringMentor(mentorUserId);
  const nowDate = now instanceof Date ? now : new Date(now);
  const nowSql = utcDateToMysqlDatetime(nowDate);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const booking = await lockMentorBooking(conn, bookingId, mid);
    if (booking.booking_status !== "CONFIRMED") {
      throw new MentoringError(409, "INVALID_BOOKING_STATUS", "Sesi hanya dapat dimulai dari status CONFIRMED.");
    }
    if (!booking.meeting_url) {
      throw new MentoringError(409, "MEETING_URL_REQUIRED", "Isi link meeting sebelum memulai sesi.");
    }
    const startMs = mysqlDatetimeToUtcDate(booking.scheduled_start_utc).getTime();
    const endMs = mysqlDatetimeToUtcDate(booking.scheduled_end_utc).getTime();
    if (nowDate.getTime() < startMs - MENTORING_GRACE_MINUTES * 60 * 1000 || nowDate.getTime() > endMs) {
      throw new MentoringError(
        409,
        "SESSION_START_OUTSIDE_WINDOW",
        "Sesi hanya dapat dimulai antara 15 menit sebelum jadwal mulai hingga waktu selesai sesi."
      );
    }
    await conn.execute(
      `UPDATE mentoring_bookings
       SET booking_status = 'IN_SESSION',
           session_started_at = ?,
           mentor_checked_in_at = COALESCE(mentor_checked_in_at, ?)
       WHERE id = ?`,
      [nowSql, nowSql, Number(booking.id)]
    );
    await conn.commit();
    return { bookingId: Number(booking.id), bookingStatus: "IN_SESSION" };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function completeMentorSession({ bookingId, mentorUserId, now = new Date() }) {
  const mid = await assertVerifiedMentoringMentor(mentorUserId);
  const nowDate = now instanceof Date ? now : new Date(now);
  const nowSql = utcDateToMysqlDatetime(nowDate);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const booking = await lockMentorBooking(conn, bookingId, mid);
    if (booking.booking_status !== "IN_SESSION") {
      throw new MentoringError(409, "INVALID_BOOKING_STATUS", "Sesi harus berstatus IN_SESSION sebelum diselesaikan.");
    }
    const endMs = mysqlDatetimeToUtcDate(booking.scheduled_end_utc).getTime();
    const eligibleAt = new Date(endMs + MENTORING_DISPUTE_WINDOW_HOURS * 3600 * 1000);

    await conn.execute(
      `UPDATE mentoring_bookings
       SET booking_status = 'COMPLETED',
           session_completed_at = ?,
           payout_eligible_at = ?
       WHERE id = ?`,
      [nowSql, utcDateToMysqlDatetime(eligibleAt), Number(booking.id)]
    );
    await conn.commit();
    return {
      bookingId: Number(booking.id),
      bookingStatus: "COMPLETED",
      payoutStatus: booking.payout_status,
      payoutEligibleAt: eligibleAt.toISOString(),
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function markNoShowUserByMentor({ bookingId, mentorUserId, now = new Date() }) {
  const mid = await assertVerifiedMentoringMentor(mentorUserId);
  const nowDate = now instanceof Date ? now : new Date(now);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const booking = await lockMentorBooking(conn, bookingId, mid);
    if (booking.booking_status !== "CONFIRMED") {
      throw new MentoringError(409, "INVALID_BOOKING_STATUS", "Status NO_SHOW_USER hanya dapat ditandai dari CONFIRMED.");
    }
    if (!booking.meeting_url || !booking.meeting_url_set_at) {
      throw new MentoringError(409, "MEETING_URL_REQUIRED", "Link meeting harus sudah tersedia sebelum sesi dimulai.");
    }

    const startMs = mysqlDatetimeToUtcDate(booking.scheduled_start_utc).getTime();
    const urlSetMs = mysqlDatetimeToUtcDate(booking.meeting_url_set_at).getTime();
    if (urlSetMs > startMs) {
      throw new MentoringError(
        409,
        "MEETING_URL_SET_TOO_LATE",
        "Link meeting harus sudah diatur sebelum jadwal mulai sesi."
      );
    }
    if (!booking.mentor_checked_in_at) {
      throw new MentoringError(
        409,
        "MENTOR_CHECKIN_REQUIRED",
        "Mentor wajib melakukan check-in kehadiran terlebih dahulu sebelum menandai peserta tidak hadir."
      );
    }
    if (nowDate.getTime() <= startMs + MENTORING_GRACE_MINUTES * 60 * 1000) {
      throw new MentoringError(
        409,
        "GRACE_PERIOD_NOT_ELAPSED",
        `Tunggu melewati grace period ${MENTORING_GRACE_MINUTES} menit setelah jadwal mulai.`
      );
    }

    const endMs = mysqlDatetimeToUtcDate(booking.scheduled_end_utc).getTime();
    const eligibleAt = new Date(endMs + MENTORING_DISPUTE_WINDOW_HOURS * 3600 * 1000);

    // NEVER directly ELIGIBLE -> must enter PENDING_VERIFICATION!
    await conn.execute(
      `UPDATE mentoring_bookings
       SET booking_status = 'NO_SHOW_USER',
           payout_status = 'PENDING_VERIFICATION',
           payout_eligible_at = ?
       WHERE id = ?`,
      [utcDateToMysqlDatetime(eligibleAt), Number(booking.id)]
    );

    await conn.commit();
    return {
      bookingId: Number(booking.id),
      bookingStatus: "NO_SHOW_USER",
      payoutStatus: "PENDING_VERIFICATION",
      payoutEligibleAt: eligibleAt.toISOString(),
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function upsertMentorSessionNotes({
  bookingId,
  mentorUserId,
  sessionSummary,
  actionItems = [],
  mentorPrivateNote = "",
  publishToUser = true,
  now = new Date(),
}) {
  const mid = await assertVerifiedMentoringMentor(mentorUserId);
  const summary = String(sessionSummary || "").trim();
  if (!summary) {
    throw new MentoringError(400, "SESSION_SUMMARY_REQUIRED", "Ringkasan sesi wajib diisi.");
  }
  const safeItems = Array.isArray(actionItems) ? actionItems.slice(0, 30) : [];
  const nowSql = utcDateToMysqlDatetime(now instanceof Date ? now : new Date(now));

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const booking = await lockMentorBooking(conn, bookingId, mid);
    if (!["IN_SESSION", "COMPLETED", "DISPUTED"].includes(booking.booking_status)) {
      throw new MentoringError(
        409,
        "INVALID_BOOKING_STATUS",
        "Catatan sesi hanya dapat disimpan untuk sesi IN_SESSION, COMPLETED, atau DISPUTED."
      );
    }

    await conn.execute(
      `INSERT INTO mentoring_session_notes
         (booking_id, mentor_user_id, session_summary, action_items_json, mentor_private_note, published_to_user_at)
       VALUES (?, ?, ?, CAST(? AS JSON), ?, ?)
       ON DUPLICATE KEY UPDATE
         session_summary = VALUES(session_summary),
         action_items_json = VALUES(action_items_json),
         mentor_private_note = VALUES(mentor_private_note),
         published_to_user_at = COALESCE(published_to_user_at, VALUES(published_to_user_at))`,
      [
        Number(booking.id),
        mid,
        summary,
        JSON.stringify(safeItems),
        mentorPrivateNote ? String(mentorPrivateNote).trim() : null,
        publishToUser ? nowSql : null,
      ]
    );
    await conn.commit();
    return { bookingId: Number(booking.id), saved: true };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function reportMentorUnavailable({ bookingId, mentorUserId, reason, now = new Date() }) {
  const mid = await assertVerifiedMentoringMentor(mentorUserId);
  const cleanReason = String(reason || "").trim();
  if (!cleanReason) {
    throw new MentoringError(400, "REASON_REQUIRED", "Alasan ketidakhadiran wajib diisi.");
  }
  const nowSql = utcDateToMysqlDatetime(now instanceof Date ? now : new Date(now));

  const conn = await pool.getConnection();
  let reportId;
  try {
    await conn.beginTransaction();
    const booking = await lockMentorBooking(conn, bookingId, mid);
    if (booking.booking_status !== "CONFIRMED") {
      throw new MentoringError(
        409,
        "INVALID_BOOKING_STATUS",
        "Laporan berhalangan hanya dapat diajukan untuk booking berstatus CONFIRMED."
      );
    }

    // Mentor NEVER cancels CONFIRMED booking directly and NEVER releases slot directly
    const [res] = await conn.execute(
      `INSERT INTO mentoring_unavailable_reports
         (booking_id, mentor_user_id, reason, status, reported_at)
       VALUES (?, ?, ?, 'PENDING_ADMIN', ?)`,
      [Number(booking.id), mid, cleanReason, nowSql]
    );
    reportId = Number(res.insertId);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  await notifyUsersByRole({
    role: "ADMIN",
    type: "MENTORING_MENTOR_UNAVAILABLE",
    title: "Laporan Mentor Berhalangan Hadir",
    body: `Mentor melaporkan berhalangan untuk booking #${bookingId}. Memerlukan keputusan pembatalan atau reschedule Admin.`,
    linkUrl: "/admin/mentoring",
    eventKeyPrefix: `mentoring-unavail:${reportId}`,
    referenceType: "mentoring_unavailable_report",
    referenceId: reportId,
  });

  return {
    reportId,
    bookingId: Number(bookingId),
    bookingStatus: "CONFIRMED",
    status: "PENDING_ADMIN",
  };
}

export async function openMentoringDispute({
  bookingId,
  actorUserId,
  actorRole,
  reasonCode,
  description,
  now = new Date(),
}) {
  const bid = parsePositiveInt(bookingId, "INVALID_BOOKING_ID", "Booking ID");
  const uid = parsePositiveInt(actorUserId, "INVALID_USER_ID", "User ID");
  const role = String(actorRole || "").toUpperCase();
  if (!["USER", "MENTOR"].includes(role)) {
    throw new MentoringError(403, "FORBIDDEN", "Hanya peserta atau mentor pemilik sesi yang dapat membuka dispute.");
  }
  const cleanCode = String(reasonCode || "").trim().slice(0, 64);
  const cleanDesc = String(description || "").trim();
  if (!cleanCode || !cleanDesc) {
    throw new MentoringError(400, "DISPUTE_FIELDS_REQUIRED", "reasonCode dan description wajib diisi.");
  }

  const nowDate = now instanceof Date ? now : new Date(now);
  const nowSql = utcDateToMysqlDatetime(nowDate);

  const conn = await pool.getConnection();
  let disputeId;
  try {
    await conn.beginTransaction();

    const [[booking]] = await conn.execute(
      `SELECT * FROM mentoring_bookings WHERE id = ? LIMIT 1 FOR UPDATE`,
      [bid]
    );
    if (!booking) {
      throw new MentoringError(404, "BOOKING_NOT_FOUND", "Booking tidak ditemukan.");
    }
    if (role === "USER" && Number(booking.user_id) !== uid) {
      throw new MentoringError(403, "FORBIDDEN", "Anda bukan peserta pada booking ini.");
    }
    if (role === "MENTOR" && Number(booking.mentor_user_id) !== uid) {
      throw new MentoringError(403, "FORBIDDEN", "Anda bukan mentor pada booking ini.");
    }

    const allowedSourceStatuses = [
      "CONFIRMED",
      "IN_SESSION",
      "COMPLETED",
      "NO_SHOW_USER",
      "NO_SHOW_MENTOR",
      "NO_SHOW_BOTH",
    ];
    if (!allowedSourceStatuses.includes(booking.booking_status)) {
      throw new MentoringError(
        409,
        "DISPUTE_NOT_ALLOWED",
        `Dispute tidak dapat dibuka untuk booking berstatus ${booking.booking_status}.`
      );
    }

    const endMs = mysqlDatetimeToUtcDate(booking.scheduled_end_utc).getTime();
    if (nowDate.getTime() > endMs + MENTORING_DISPUTE_WINDOW_HOURS * 3600 * 1000) {
      throw new MentoringError(
        409,
        "DISPUTE_WINDOW_CLOSED",
        `Batas waktu pengajuan dispute (${MENTORING_DISPUTE_WINDOW_HOURS} jam setelah sesi berakhir) telah lewat.`
      );
    }

    let nextPayoutStatus = booking.payout_status;

    if (booking.payout_status === "IN_BATCH") {
      const [[activeItem]] = await conn.execute(
        `SELECT * FROM mentoring_payout_items
         WHERE booking_id = ? AND item_status = 'ACTIVE'
         LIMIT 1 FOR UPDATE`,
        [bid]
      );
      if (activeItem) {
        const [[batch]] = await conn.execute(
          `SELECT * FROM mentoring_payout_batches WHERE id = ? LIMIT 1 FOR UPDATE`,
          [Number(activeItem.batch_id)]
        );
        if (batch && batch.status === "DRAFT") {
          // Cancel item without DELETE and recalculate DRAFT batch
          await conn.execute(
            `UPDATE mentoring_payout_items
             SET item_status = 'CANCELLED', cancelled_at = ?
             WHERE id = ?`,
            [nowSql, Number(activeItem.id)]
          );

          const [remainingItems] = await conn.execute(
            `SELECT mentor_fee_idr FROM mentoring_payout_items
             WHERE batch_id = ? AND item_status = 'ACTIVE'`,
            [Number(batch.id)]
          );
          const newGross = remainingItems.reduce((acc, it) => acc + Number(it.mentor_fee_idr), 0);
          const newCount = remainingItems.length;

          if (newCount === 0) {
            await conn.execute(
              `UPDATE mentoring_payout_batches
               SET gross_amount_idr = 0, adjustment_amount_idr = 0, net_amount_idr = 0, items_count = 0,
                   status = 'CANCELLED', cancelled_at = ?, cancel_reason = 'Seluruh item dibatalkan karena dispute'
               WHERE id = ?`,
              [nowSql, Number(batch.id)]
            );
            await conn.execute(
              `UPDATE mentoring_payout_adjustments
               SET status = 'OPEN', applied_batch_id = NULL, applied_at = NULL
               WHERE applied_batch_id = ? AND status = 'APPLIED_TO_BATCH'`,
              [Number(batch.id)]
            );
          } else {
            const adjAmt = Math.min(Number(batch.adjustment_amount_idr || 0), newGross);
            await conn.execute(
              `UPDATE mentoring_payout_batches
               SET gross_amount_idr = ?, adjustment_amount_idr = ?, net_amount_idr = ?, items_count = ?
               WHERE id = ?`,
              [newGross, adjAmt, newGross - adjAmt, newCount, Number(batch.id)]
            );
          }
          nextPayoutStatus = "NOT_ELIGIBLE";
        } else if (batch && batch.status === "PAID") {
          // Historical PAID disbursement remains immutable
          nextPayoutStatus = "PAID";
        }
      }
    } else if (["PENDING_VERIFICATION", "ELIGIBLE"].includes(booking.payout_status)) {
      nextPayoutStatus = "NOT_ELIGIBLE";
    }

    const [dRes] = await conn.execute(
      `INSERT INTO mentoring_disputes
         (booking_id, opened_by_user_id, opened_by_role, reason_code, description,
          previous_booking_status, previous_payout_status, status, opened_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'OPEN', ?)`,
      [
        bid,
        uid,
        role,
        cleanCode,
        cleanDesc,
        booking.booking_status,
        booking.payout_status,
        nowSql,
      ]
    );
    disputeId = Number(dRes.insertId);

    await conn.execute(
      `UPDATE mentoring_bookings
       SET booking_status = 'DISPUTED',
           payout_status = ?
       WHERE id = ?`,
      [nextPayoutStatus, bid]
    );

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  await notifyUsersByRole({
    role: "ADMIN",
    type: "MENTORING_DISPUTE_OPENED",
    title: "Dispute Sesi Mentoring Dibuka",
    body: `Dispute #${disputeId} dibuka oleh ${role} untuk booking #${bid}.`,
    linkUrl: "/admin/mentoring",
    eventKeyPrefix: `mentoring-dispute:${disputeId}`,
    referenceType: "mentoring_dispute",
    referenceId: disputeId,
  });

  return {
    disputeId,
    bookingId: bid,
    bookingStatus: "DISPUTED",
  };
}

export async function getMentorPayoutSummary(mentorUserId) {
  const mid = await assertVerifiedMentoringMentor(mentorUserId);

  const [bookingRows] = await pool.execute(
    `SELECT payout_status, SUM(mentor_fee_idr) AS total_idr, COUNT(*) AS cnt
     FROM mentoring_bookings
     WHERE mentor_user_id = ?
       AND booking_status IN ('CONFIRMED','IN_SESSION','COMPLETED','NO_SHOW_USER')
     GROUP BY payout_status`,
    [mid]
  );

  const summary = {
    estimatedPendingIdr: 0,
    pendingVerificationIdr: 0,
    eligibleIdr: 0,
    inBatchIdr: 0,
    paidIdr: 0,
  };
  for (const r of bookingRows) {
    const amt = Number(r.total_idr || 0);
    if (r.payout_status === "NOT_ELIGIBLE") summary.estimatedPendingIdr += amt;
    else if (r.payout_status === "PENDING_VERIFICATION") summary.pendingVerificationIdr += amt;
    else if (r.payout_status === "ELIGIBLE") summary.eligibleIdr += amt;
    else if (r.payout_status === "IN_BATCH") summary.inBatchIdr += amt;
    else if (r.payout_status === "PAID") summary.paidIdr += amt;
  }

  const batches = await query(
    `SELECT id, batch_code, gross_amount_idr, adjustment_amount_idr, net_amount_idr, items_count,
            status, transfer_reference, payment_channel_note, paid_at, cancelled_at, created_at
     FROM mentoring_payout_batches
     WHERE mentor_user_id = ?
     ORDER BY id DESC`,
    [mid]
  );

  const adjustments = await query(
    `SELECT id, booking_id, dispute_id, adjustment_type, amount_idr, status,
            applied_batch_id, settlement_reference, settled_at, created_at
     FROM mentoring_payout_adjustments
     WHERE mentor_user_id = ?
     ORDER BY id DESC`,
    [mid]
  );

  return {
    mentorUserId: mid,
    summary,
    batches: batches.map((b) => ({
      id: Number(b.id),
      batchCode: b.batch_code,
      grossAmountIdr: Number(b.gross_amount_idr),
      adjustmentAmountIdr: Number(b.adjustment_amount_idr),
      netAmountIdr: Number(b.net_amount_idr),
      itemsCount: Number(b.items_count),
      status: b.status,
      transferReference: b.transfer_reference || null,
      paidAt: mysqlDatetimeToUtcDate(b.paid_at)?.toISOString() || null,
    })),
    adjustments: adjustments.map((a) => ({
      id: Number(a.id),
      bookingId: Number(a.booking_id),
      adjustmentType: a.adjustment_type,
      amountIdr: Number(a.amount_idr),
      status: a.status,
      appliedBatchId: a.applied_batch_id ? Number(a.applied_batch_id) : null,
    })),
  };
}
