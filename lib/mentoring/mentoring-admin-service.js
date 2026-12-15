import "server-only";

import { randomBytes } from "node:crypto";
import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { logAdminAuditWithConn } from "@/lib/admin/audit-service";
import { createNotificationIdempotent } from "@/lib/notifications/notification-service";
import {
  assertValidDateWib,
  MentoringError,
  parsePositiveInt,
  PAYOUT_BATCH_ELIGIBLE_BOOKING_STATUSES,
  utcDateToMysqlDatetime,
} from "@/lib/mentoring/mentoring-constants";
import { getMentorAvailableSlots } from "@/lib/mentoring/mentoring-availability-service";

function generateBatchCode() {
  const d = new Date();
  const ym = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  const rand = randomBytes(3).toString("hex").toUpperCase();
  return `MPAY-${ym}-${rand}`;
}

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

export async function updateMentoringCategory({
  adminUserId,
  categoryId,
  priceIdr,
  mentorFeeIdr,
  platformFeeIdr,
  isActive,
}) {
  const cid = parsePositiveInt(categoryId, "INVALID_CATEGORY_ID", "Category ID");
  const price = Number(priceIdr);
  const mentorFee = Number(mentorFeeIdr);
  const platformFee = Number(platformFeeIdr);
  if (
    !Number.isInteger(price) ||
    !Number.isInteger(mentorFee) ||
    !Number.isInteger(platformFee) ||
    price <= 0 ||
    mentorFee < 0 ||
    platformFee < 0 ||
    price !== mentorFee + platformFee
  ) {
    throw new MentoringError(
      400,
      "INVALID_CATEGORY_PRICING",
      "priceIdr harus sama dengan mentorFeeIdr + platformFeeIdr."
    );
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[before]] = await conn.execute(
      `SELECT * FROM mentoring_categories WHERE id = ? LIMIT 1 FOR UPDATE`,
      [cid]
    );
    if (!before) {
      throw new MentoringError(404, "CATEGORY_NOT_FOUND", "Kategori mentoring tidak ditemukan.");
    }
    const nextActive = isActive !== undefined ? (isActive ? 1 : 0) : before.is_active;

    await conn.execute(
      `UPDATE mentoring_categories
       SET price_idr = ?, mentor_fee_idr = ?, platform_fee_idr = ?, is_active = ?
       WHERE id = ?`,
      [price, mentorFee, platformFee, nextActive, cid]
    );

    await logAdminAuditWithConn(conn, {
      actorId: adminUserId,
      action: "MENTORING_CATEGORY_UPDATE",
      module: "MENTORING",
      targetType: "mentoring_category",
      targetId: cid,
      before: {
        priceIdr: Number(before.price_idr),
        mentorFeeIdr: Number(before.mentor_fee_idr),
        platformFeeIdr: Number(before.platform_fee_idr),
        isActive: Boolean(before.is_active),
      },
      after: { priceIdr: price, mentorFeeIdr: mentorFee, platformFeeIdr: platformFee, isActive: Boolean(nextActive) },
    });

    await conn.commit();
    return { id: cid, priceIdr: price, mentorFeeIdr: mentorFee, platformFeeIdr: platformFee, isActive: Boolean(nextActive) };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function cancelBookingByAdmin({
  bookingId,
  adminUserId,
  reason = "Dibatalkan oleh Admin",
  now = new Date(),
}) {
  const bid = parsePositiveInt(bookingId, "INVALID_BOOKING_ID", "Booking ID");
  const nowSql = utcDateToMysqlDatetime(now instanceof Date ? now : new Date(now));

  const conn = await pool.getConnection();
  let booking;
  let nextRefundStatus = "NONE";
  try {
    await conn.beginTransaction();
    const [[row]] = await conn.execute(
      `SELECT * FROM mentoring_bookings WHERE id = ? LIMIT 1 FOR UPDATE`,
      [bid]
    );
    if (!row) throw new MentoringError(404, "BOOKING_NOT_FOUND", "Booking tidak ditemukan.");
    booking = row;

    const [[order]] = await conn.execute(
      `SELECT * FROM mentoring_orders WHERE id = ? LIMIT 1 FOR UPDATE`,
      [Number(row.order_id)]
    );

    if (!["PENDING_PAYMENT", "CONFIRMED", "IN_SESSION"].includes(row.booking_status)) {
      throw new MentoringError(409, "INVALID_BOOKING_STATUS", `Booking berstatus ${row.booking_status} tidak dapat dibatalkan.`);
    }

    if (order.status === "PAID") {
      // Payment stays PAID; refund REQUESTED; payout VOIDED; slot released
      nextRefundStatus = "REQUESTED";
    } else if (order.status === "PENDING") {
      await conn.execute(`UPDATE mentoring_orders SET status = 'CANCELLED' WHERE id = ?`, [Number(order.id)]);
      await conn.execute(`UPDATE mentoring_payments SET status = 'CANCELLED' WHERE order_id = ?`, [Number(order.id)]);
    }

    await conn.execute(
      `UPDATE mentoring_bookings
       SET booking_status = 'CANCELLED_BY_ADMIN',
           refund_status = ?,
           payout_status = 'VOIDED',
           cancel_reason = ?,
           cancelled_at = ?
       WHERE id = ?`,
      [nextRefundStatus, String(reason || "Dibatalkan oleh Admin").trim().slice(0, 500), nowSql, bid]
    );

    await conn.execute(
      `UPDATE mentoring_unavailable_reports
       SET status = 'RESOLVED_CANCELLED', resolved_by_admin_id = ?, resolution_notes = ?, resolved_at = ?
       WHERE booking_id = ? AND status = 'PENDING_ADMIN'`,
      [Number(adminUserId), String(reason || "").slice(0, 500), nowSql, bid]
    );

    await logAdminAuditWithConn(conn, {
      actorId: adminUserId,
      action: "MENTORING_BOOKING_CANCEL_BY_ADMIN",
      module: "MENTORING",
      targetType: "mentoring_booking",
      targetId: bid,
      before: { bookingStatus: row.booking_status, refundStatus: row.refund_status, payoutStatus: row.payout_status },
      after: { bookingStatus: "CANCELLED_BY_ADMIN", refundStatus: nextRefundStatus, payoutStatus: "VOIDED" },
      metadata: { reason },
    });

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  await createNotificationIdempotent({
    userId: Number(booking.user_id),
    type: "MENTORING_CANCELLED_BY_ADMIN",
    title: "Sesi Mentoring Dibatalkan Admin",
    body: `Booking ${booking.booking_code} dibatalkan oleh Admin.${nextRefundStatus === "REQUESTED" ? " Dana Anda masuk antrean full refund manual." : ""}`,
    linkUrl: "/mentoring/sessions",
    eventKey: `mentoring-cancel-admin:${bid}`,
    referenceType: "mentoring_booking",
    referenceId: bid,
  });

  return {
    bookingId: bid,
    bookingStatus: "CANCELLED_BY_ADMIN",
    refundStatus: nextRefundStatus,
    payoutStatus: "VOIDED",
  };
}

export async function rescheduleBookingByAdmin({
  bookingId,
  adminUserId,
  newDateWib,
  newStartTimeWib,
  notes = "",
  now = new Date(),
}) {
  const bid = parsePositiveInt(bookingId, "INVALID_BOOKING_ID", "Booking ID");
  const validDate = assertValidDateWib(newDateWib);
  const nowDate = now instanceof Date ? now : new Date(now);
  const nowSql = utcDateToMysqlDatetime(nowDate);

  const conn = await pool.getConnection();
  let updatedBooking;
  try {
    await conn.beginTransaction();
    const [[row]] = await conn.execute(
      `SELECT * FROM mentoring_bookings WHERE id = ? LIMIT 1 FOR UPDATE`,
      [bid]
    );
    if (!row) throw new MentoringError(404, "BOOKING_NOT_FOUND", "Booking tidak ditemukan.");
    if (row.booking_status !== "CONFIRMED") {
      throw new MentoringError(409, "INVALID_BOOKING_STATUS", "Hanya booking CONFIRMED yang dapat di-reschedule.");
    }

    const [[cat]] = await conn.execute(
      `SELECT code, duration_minutes FROM mentoring_categories WHERE id = ? LIMIT 1`,
      [Number(row.category_id)]
    );

    const slotCheck = await getMentorAvailableSlots({
      mentorUserId: Number(row.mentor_user_id),
      dateWib: validDate,
      categoryCode: cat.code,
      now: nowDate,
    });
    const chosen = slotCheck.slots.find((s) => s.startTimeWib === String(newStartTimeWib).trim().slice(0, 5));
    if (!chosen) {
      throw new MentoringError(409, "SLOT_UNAVAILABLE", "Slot reschedule yang dipilih tidak tersedia.");
    }

    const newStartUtc = new Date(chosen.startUtc);
    const newEndUtc = new Date(chosen.endUtc);
    const newStartSql = utcDateToMysqlDatetime(newStartUtc);
    const newEndSql = utcDateToMysqlDatetime(newEndUtc);

    // Lock mentor settings & check conflicts
    await conn.execute(
      `SELECT mentor_user_id FROM mentor_mentoring_settings WHERE mentor_user_id = ? FOR UPDATE`,
      [Number(row.mentor_user_id)]
    );
    const [conflicts] = await conn.execute(
      `SELECT b.id
       FROM mentoring_bookings b
       INNER JOIN mentoring_orders o ON o.id = b.order_id
       WHERE b.mentor_user_id = ?
         AND b.id <> ?
         AND b.scheduled_start_utc < ?
         AND b.scheduled_end_utc > ?
         AND (
           b.booking_status IN ('CONFIRMED', 'IN_SESSION')
           OR (b.booking_status = 'PENDING_PAYMENT' AND o.status = 'PENDING' AND o.expires_at > ?)
         )
       FOR UPDATE`,
      [Number(row.mentor_user_id), bid, newEndSql, newStartSql, nowSql]
    );
    if (conflicts.length > 0) {
      throw new MentoringError(409, "SLOT_ALREADY_TAKEN", "Slot reschedule baru sudah terisi.");
    }

    await conn.execute(
      `UPDATE mentoring_bookings
       SET scheduled_start_utc = ?,
           scheduled_end_utc = ?,
           meeting_url_set_at = NULL,
           mentor_checked_in_at = NULL
       WHERE id = ?`,
      [newStartSql, newEndSql, bid]
    );

    await conn.execute(
      `UPDATE mentoring_unavailable_reports
       SET status = 'RESOLVED_RESCHEDULED', resolved_by_admin_id = ?, resolution_notes = ?, resolved_at = ?
       WHERE booking_id = ? AND status = 'PENDING_ADMIN'`,
      [Number(adminUserId), String(notes || "").slice(0, 500), nowSql, bid]
    );

    await logAdminAuditWithConn(conn, {
      actorId: adminUserId,
      action: "MENTORING_BOOKING_RESCHEDULE",
      module: "MENTORING",
      targetType: "mentoring_booking",
      targetId: bid,
      before: {
        scheduledStartUtc: mysqlDatetimeToUtcDate(row.scheduled_start_utc)?.toISOString(),
      },
      after: {
        scheduledStartUtc: newStartUtc.toISOString(),
        scheduledEndUtc: newEndUtc.toISOString(),
      },
      metadata: { notes },
    });

    await conn.commit();
    updatedBooking = {
      bookingId: bid,
      bookingStatus: "CONFIRMED",
      scheduledStartUtc: newStartUtc.toISOString(),
      scheduledEndUtc: newEndUtc.toISOString(),
      userId: Number(row.user_id),
      mentorUserId: Number(row.mentor_user_id),
      bookingCode: row.booking_code,
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  await Promise.all([
    createNotificationIdempotent({
      userId: updatedBooking.userId,
      type: "MENTORING_RESCHEDULED",
      title: "Jadwal Mentoring Diperbarui",
      body: `Sesi ${updatedBooking.bookingCode} dijadwalkan ulang oleh Admin.`,
      linkUrl: "/mentoring/sessions",
      eventKey: `mentoring-resched-user:${bid}:${updatedBooking.scheduledStartUtc}`,
      referenceType: "mentoring_booking",
      referenceId: bid,
    }),
    createNotificationIdempotent({
      userId: updatedBooking.mentorUserId,
      type: "MENTORING_RESCHEDULED",
      title: "Jadwal Mentoring Diperbarui",
      body: `Sesi ${updatedBooking.bookingCode} dijadwalkan ulang oleh Admin.`,
      linkUrl: "/mentor/mentoring/sessions",
      eventKey: `mentoring-resched-mentor:${bid}:${updatedBooking.scheduledStartUtc}`,
      referenceType: "mentoring_booking",
      referenceId: bid,
    }),
  ]);

  return updatedBooking;
}

export async function markNoShowByAdmin({ bookingId, adminUserId, outcome, notes = "" }) {
  const bid = parsePositiveInt(bookingId, "INVALID_BOOKING_ID", "Booking ID");
  const cleanOutcome = String(outcome || "").trim().toUpperCase();
  if (!["NO_SHOW_MENTOR", "NO_SHOW_BOTH"].includes(cleanOutcome)) {
    throw new MentoringError(400, "INVALID_NO_SHOW_OUTCOME", "Outcome Admin harus NO_SHOW_MENTOR atau NO_SHOW_BOTH.");
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[row]] = await conn.execute(
      `SELECT * FROM mentoring_bookings WHERE id = ? LIMIT 1 FOR UPDATE`,
      [bid]
    );
    if (!row) throw new MentoringError(404, "BOOKING_NOT_FOUND", "Booking tidak ditemukan.");
    if (!["CONFIRMED", "IN_SESSION"].includes(row.booking_status)) {
      throw new MentoringError(409, "INVALID_BOOKING_STATUS", "Status booking tidak valid untuk penetapan no-show Admin.");
    }

    const nextRefund = cleanOutcome === "NO_SHOW_MENTOR" ? "REQUESTED" : "NONE";
    await conn.execute(
      `UPDATE mentoring_bookings
       SET booking_status = ?, refund_status = ?, payout_status = 'VOIDED'
       WHERE id = ?`,
      [cleanOutcome, nextRefund, bid]
    );

    await logAdminAuditWithConn(conn, {
      actorId: adminUserId,
      action: "MENTORING_MARK_NO_SHOW",
      module: "MENTORING",
      targetType: "mentoring_booking",
      targetId: bid,
      before: { bookingStatus: row.booking_status, payoutStatus: row.payout_status, refundStatus: row.refund_status },
      after: { bookingStatus: cleanOutcome, payoutStatus: "VOIDED", refundStatus: nextRefund },
      metadata: { notes },
    });

    await conn.commit();
    return { bookingId: bid, bookingStatus: cleanOutcome, refundStatus: nextRefund, payoutStatus: "VOIDED" };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function verifyPendingPayout({ bookingId, adminUserId, approve, notes = "" }) {
  const bid = parsePositiveInt(bookingId, "INVALID_BOOKING_ID", "Booking ID");
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[row]] = await conn.execute(
      `SELECT * FROM mentoring_bookings WHERE id = ? LIMIT 1 FOR UPDATE`,
      [bid]
    );
    if (!row) throw new MentoringError(404, "BOOKING_NOT_FOUND", "Booking tidak ditemukan.");
    if (row.payout_status !== "PENDING_VERIFICATION") {
      throw new MentoringError(
        409,
        "NOT_PENDING_VERIFICATION",
        `Booking berstatus payout ${row.payout_status}, bukan PENDING_VERIFICATION.`
      );
    }

    const nextPayout = approve ? "ELIGIBLE" : "VOIDED";
    await conn.execute(
      `UPDATE mentoring_bookings SET payout_status = ? WHERE id = ?`,
      [nextPayout, bid]
    );

    await logAdminAuditWithConn(conn, {
      actorId: adminUserId,
      action: "MENTORING_VERIFY_PENDING_PAYOUT",
      module: "MENTORING",
      targetType: "mentoring_booking",
      targetId: bid,
      before: { payoutStatus: "PENDING_VERIFICATION" },
      after: { payoutStatus: nextPayout },
      metadata: { notes, mentorCheckedInAt: row.mentor_checked_in_at },
    });

    await conn.commit();
    return { bookingId: bid, payoutStatus: nextPayout };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function resolveMentoringDispute({
  disputeId,
  adminUserId,
  resolution,
  resolutionNotes = "",
  now = new Date(),
}) {
  const did = parsePositiveInt(disputeId, "INVALID_DISPUTE_ID", "Dispute ID");
  const resType = String(resolution || "").trim().toUpperCase();
  if (!["RESOLVED_REFUND_FULL", "RESOLVED_PAYOUT_ELIGIBLE", "RESOLVED_NO_PAYOUT_NO_REFUND"].includes(resType)) {
    throw new MentoringError(400, "INVALID_DISPUTE_RESOLUTION", "Resolusi dispute tidak valid.");
  }
  const nowSql = utcDateToMysqlDatetime(now instanceof Date ? now : new Date(now));

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[dispute]] = await conn.execute(
      `SELECT * FROM mentoring_disputes WHERE id = ? LIMIT 1 FOR UPDATE`,
      [did]
    );
    if (!dispute) throw new MentoringError(404, "DISPUTE_NOT_FOUND", "Dispute tidak ditemukan.");
    if (dispute.status !== "OPEN") {
      throw new MentoringError(409, "DISPUTE_ALREADY_RESOLVED", "Dispute sudah diselesaikan.");
    }

    const bid = Number(dispute.booking_id);
    const [[booking]] = await conn.execute(
      `SELECT * FROM mentoring_bookings WHERE id = ? LIMIT 1 FOR UPDATE`,
      [bid]
    );

    let nextBookingStatus = booking.booking_status;
    let nextRefundStatus = booking.refund_status;
    let nextPayoutStatus = booking.payout_status;
    let adjustmentCreated = false;

    if (resType === "RESOLVED_PAYOUT_ELIGIBLE") {
      nextBookingStatus = ["COMPLETED", "NO_SHOW_USER"].includes(dispute.previous_booking_status)
        ? dispute.previous_booking_status
        : "COMPLETED";
      nextPayoutStatus = booking.payout_status === "PAID" ? "PAID" : "ELIGIBLE";
    } else if (resType === "RESOLVED_REFUND_FULL") {
      nextBookingStatus = dispute.previous_booking_status === "NO_SHOW_MENTOR" ? "NO_SHOW_MENTOR" : "CANCELLED_BY_ADMIN";
      nextRefundStatus = "REQUESTED";
      if (booking.payout_status === "PAID") {
        // Historical PAID payout remains immutable; record clawback adjustment
        nextPayoutStatus = "PAID";
        await conn.execute(
          `INSERT INTO mentoring_payout_adjustments
             (mentor_user_id, booking_id, dispute_id, adjustment_type, amount_idr, status, created_by_admin_id)
           VALUES (?, ?, ?, 'CLAWBACK', ?, 'OPEN', ?)`,
          [Number(booking.mentor_user_id), bid, did, Number(booking.mentor_fee_idr), Number(adminUserId)]
        );
        adjustmentCreated = true;
      } else {
        nextPayoutStatus = "VOIDED";
      }
    } else {
      // RESOLVED_NO_PAYOUT_NO_REFUND
      nextBookingStatus = "NO_SHOW_BOTH";
      nextRefundStatus = "NONE";
      nextPayoutStatus = booking.payout_status === "PAID" ? "PAID" : "VOIDED";
    }

    await conn.execute(
      `UPDATE mentoring_disputes
       SET status = ?, resolution_notes = ?, resolved_by_admin_id = ?, resolved_at = ?
       WHERE id = ?`,
      [resType, String(resolutionNotes || "").trim(), Number(adminUserId), nowSql, did]
    );
    await conn.execute(
      `UPDATE mentoring_bookings
       SET booking_status = ?, refund_status = ?, payout_status = ?
       WHERE id = ?`,
      [nextBookingStatus, nextRefundStatus, nextPayoutStatus, bid]
    );

    await logAdminAuditWithConn(conn, {
      actorId: adminUserId,
      action: "MENTORING_RESOLVE_DISPUTE",
      module: "MENTORING",
      targetType: "mentoring_dispute",
      targetId: did,
      before: { bookingStatus: booking.booking_status, payoutStatus: booking.payout_status },
      after: {
        resolution: resType,
        bookingStatus: nextBookingStatus,
        refundStatus: nextRefundStatus,
        payoutStatus: nextPayoutStatus,
        adjustmentCreated,
      },
      metadata: { resolutionNotes },
    });

    await conn.commit();
    return {
      disputeId: did,
      bookingId: bid,
      resolution: resType,
      bookingStatus: nextBookingStatus,
      refundStatus: nextRefundStatus,
      payoutStatus: nextPayoutStatus,
      adjustmentCreated,
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function processManualRefund({
  bookingId,
  adminUserId,
  approve,
  refundReference = "",
  refundNotes = "",
  now = new Date(),
}) {
  const bid = parsePositiveInt(bookingId, "INVALID_BOOKING_ID", "Booking ID");
  const nowSql = utcDateToMysqlDatetime(now instanceof Date ? now : new Date(now));

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[booking]] = await conn.execute(
      `SELECT * FROM mentoring_bookings WHERE id = ? LIMIT 1 FOR UPDATE`,
      [bid]
    );
    if (!booking) throw new MentoringError(404, "BOOKING_NOT_FOUND", "Booking tidak ditemukan.");
    if (booking.refund_status !== "REQUESTED") {
      throw new MentoringError(409, "REFUND_NOT_REQUESTED", "Booking tidak berstatus refund REQUESTED.");
    }
    if (approve && !String(refundReference || "").trim()) {
      throw new MentoringError(400, "REFUND_REFERENCE_REQUIRED", "Nomor referensi transfer refund wajib diisi.");
    }

    const nextRefund = approve ? "PROCESSED" : "REJECTED";
    await conn.execute(
      `UPDATE mentoring_bookings
       SET refund_status = ?,
           refund_reference = ?,
           refund_notes = ?,
           refund_processed_by_admin_id = ?,
           refund_processed_at = ?
       WHERE id = ?`,
      [
        nextRefund,
        approve ? String(refundReference).trim().slice(0, 120) : null,
        refundNotes ? String(refundNotes).trim() : null,
        Number(adminUserId),
        nowSql,
        bid,
      ]
    );

    await logAdminAuditWithConn(conn, {
      actorId: adminUserId,
      action: "MENTORING_PROCESS_REFUND",
      module: "MENTORING",
      targetType: "mentoring_booking",
      targetId: bid,
      before: { refundStatus: "REQUESTED" },
      after: { refundStatus: nextRefund, refundReference: refundReference || null },
      metadata: { refundNotes },
    });

    await conn.commit();
    return { bookingId: bid, refundStatus: nextRefund };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function resolveLatePayment({
  latePaymentId,
  adminUserId,
  resolutionStatus,
  resolutionNotes = "",
  now = new Date(),
}) {
  const lid = parsePositiveInt(latePaymentId, "INVALID_LATE_PAYMENT_ID", "Late Payment ID");
  const nextStatus = String(resolutionStatus || "").trim().toUpperCase();
  if (!["REFUNDED_MANUAL", "RESOLVED_MANUAL"].includes(nextStatus)) {
    throw new MentoringError(400, "INVALID_LATE_PAYMENT_RESOLUTION", "Status penyelesaian late payment tidak valid.");
  }
  const nowSql = utcDateToMysqlDatetime(now instanceof Date ? now : new Date(now));

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[row]] = await conn.execute(
      `SELECT * FROM mentoring_late_payments WHERE id = ? LIMIT 1 FOR UPDATE`,
      [lid]
    );
    if (!row) throw new MentoringError(404, "LATE_PAYMENT_NOT_FOUND", "Data pembayaran terlambat tidak ditemukan.");
    if (row.resolution_status !== "PENDING_ADMIN_REVIEW") {
      throw new MentoringError(409, "ALREADY_RESOLVED", "Pembayaran terlambat sudah diselesaikan.");
    }

    await conn.execute(
      `UPDATE mentoring_late_payments
       SET resolution_status = ?, resolved_by_admin_id = ?, resolution_notes = ?, resolved_at = ?
       WHERE id = ?`,
      [nextStatus, Number(adminUserId), String(resolutionNotes || "").trim(), nowSql, lid]
    );

    await logAdminAuditWithConn(conn, {
      actorId: adminUserId,
      action: "MENTORING_RESOLVE_LATE_PAYMENT",
      module: "MENTORING",
      targetType: "mentoring_late_payment",
      targetId: lid,
      before: { resolutionStatus: "PENDING_ADMIN_REVIEW" },
      after: { resolutionStatus: nextStatus },
      metadata: { resolutionNotes },
    });

    await conn.commit();
    return { latePaymentId: lid, resolutionStatus: nextStatus };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function syncEligibleMentoringPayouts({ now = new Date() } = {}) {
  const nowSql = utcDateToMysqlDatetime(now instanceof Date ? now : new Date(now));
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [r1] = await conn.execute(
      `UPDATE mentoring_bookings b
       SET b.payout_status = 'ELIGIBLE'
       WHERE b.booking_status = 'COMPLETED'
         AND b.payout_status = 'NOT_ELIGIBLE'
         AND b.payout_eligible_at IS NOT NULL
         AND b.payout_eligible_at <= ?
         AND NOT EXISTS (
           SELECT 1 FROM mentoring_disputes d WHERE d.booking_id = b.id AND d.status = 'OPEN'
         )`,
      [nowSql]
    );

    const [r2] = await conn.execute(
      `UPDATE mentoring_bookings b
       SET b.payout_status = 'ELIGIBLE'
       WHERE b.booking_status = 'NO_SHOW_USER'
         AND b.payout_status = 'PENDING_VERIFICATION'
         AND b.mentor_checked_in_at IS NOT NULL
         AND b.payout_eligible_at IS NOT NULL
         AND b.payout_eligible_at <= ?
         AND NOT EXISTS (
           SELECT 1 FROM mentoring_disputes d WHERE d.booking_id = b.id AND d.status = 'OPEN'
         )`,
      [nowSql]
    );

    await conn.commit();
    return { promotedCompleted: Number(r1.affectedRows || 0), promotedNoShowUser: Number(r2.affectedRows || 0) };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function createPayoutBatch({
  adminUserId,
  mentorUserId,
  bookingIds,
  notes = "",
  now = new Date(),
}) {
  const mid = Number(mentorUserId);
  const uniqueIds = [...new Set((Array.isArray(bookingIds) ? bookingIds : []).map(Number).filter((n) => n > 0))];
  if (uniqueIds.length === 0) {
    throw new MentoringError(400, "BOOKING_IDS_REQUIRED", "Pilih minimal satu booking ELIGIBLE untuk membuat batch payout.");
  }
  const nowSql = utcDateToMysqlDatetime(now instanceof Date ? now : new Date(now));

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Sort IDs to avoid deadlocks when locking multiple rows
    uniqueIds.sort((a, b) => a - b);
    const placeholders = uniqueIds.map(() => "?").join(",");
    const [bookings] = await conn.execute(
      `SELECT * FROM mentoring_bookings
       WHERE id IN (${placeholders})
       ORDER BY id ASC
       FOR UPDATE`,
      uniqueIds
    );
    if (bookings.length !== uniqueIds.length) {
      throw new MentoringError(404, "BOOKING_NOT_FOUND", "Sebagian booking tidak ditemukan.");
    }

    for (const b of bookings) {
      if (Number(b.mentor_user_id) !== mid) {
        throw new MentoringError(400, "MENTOR_MISMATCH", "Semua booking dalam satu batch harus milik mentor yang sama.");
      }
      if (
        b.payout_status !== "ELIGIBLE" ||
        !PAYOUT_BATCH_ELIGIBLE_BOOKING_STATUSES.includes(b.booking_status)
      ) {
        throw new MentoringError(
          409,
          "BOOKING_NOT_PAYOUT_ELIGIBLE",
          `Booking ${b.booking_code} tidak memenuhi syarat payout (booking=${b.booking_status}, payout=${b.payout_status}).`
        );
      }
    }

    const grossAmount = bookings.reduce((sum, b) => sum + Number(b.mentor_fee_idr), 0);

    // Lock OPEN adjustments for this mentor
    const [openAdjustments] = await conn.execute(
      `SELECT * FROM mentoring_payout_adjustments
       WHERE mentor_user_id = ? AND status = 'OPEN'
       ORDER BY id ASC
       FOR UPDATE`,
      [mid]
    );

    const appliedAdjustments = [];
    let adjustmentTotal = 0;
    for (const adj of openAdjustments) {
      const amt = Number(adj.amount_idr);
      if (adjustmentTotal + amt <= grossAmount) {
        adjustmentTotal += amt;
        appliedAdjustments.push(adj);
      }
    }
    const netAmount = grossAmount - adjustmentTotal;
    const batchCode = generateBatchCode();

    const [batchRes] = await conn.execute(
      `INSERT INTO mentoring_payout_batches
         (batch_code, mentor_user_id, gross_amount_idr, adjustment_amount_idr, net_amount_idr,
          items_count, status, notes, created_by_admin_id)
       VALUES (?, ?, ?, ?, ?, ?, 'DRAFT', ?, ?)`,
      [
        batchCode,
        mid,
        grossAmount,
        adjustmentTotal,
        netAmount,
        bookings.length,
        notes ? String(notes).trim() : null,
        Number(adminUserId),
      ]
    );
    const batchId = Number(batchRes.insertId);

    for (const b of bookings) {
      await conn.execute(
        `INSERT INTO mentoring_payout_items (batch_id, booking_id, mentor_fee_idr, item_status)
         VALUES (?, ?, ?, 'ACTIVE')`,
        [batchId, Number(b.id), Number(b.mentor_fee_idr)]
      );
      await conn.execute(
        `UPDATE mentoring_bookings SET payout_status = 'IN_BATCH' WHERE id = ?`,
        [Number(b.id)]
      );
    }

    for (const adj of appliedAdjustments) {
      await conn.execute(
        `UPDATE mentoring_payout_adjustments
         SET status = 'APPLIED_TO_BATCH', applied_batch_id = ?, applied_at = ?
         WHERE id = ?`,
        [batchId, nowSql, Number(adj.id)]
      );
    }

    await logAdminAuditWithConn(conn, {
      actorId: adminUserId,
      action: "MENTORING_CREATE_PAYOUT_BATCH",
      module: "MENTORING",
      targetType: "mentoring_payout_batch",
      targetId: batchId,
      after: {
        batchCode,
        mentorUserId: mid,
        grossAmountIdr: grossAmount,
        adjustmentAmountIdr: adjustmentTotal,
        netAmountIdr: netAmount,
        bookingIds: uniqueIds,
      },
    });

    await conn.commit();
    return {
      batchId,
      batchCode,
      status: "DRAFT",
      grossAmountIdr: grossAmount,
      adjustmentAmountIdr: adjustmentTotal,
      netAmountIdr: netAmount,
      itemsCount: bookings.length,
      appliedAdjustmentIds: appliedAdjustments.map((a) => Number(a.id)),
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function cancelPayoutBatch({
  batchId,
  adminUserId,
  cancelReason = "Dibatalkan Admin",
  now = new Date(),
}) {
  const bid = parsePositiveInt(batchId, "INVALID_BATCH_ID", "Batch ID");
  const nowSql = utcDateToMysqlDatetime(now instanceof Date ? now : new Date(now));

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[batch]] = await conn.execute(
      `SELECT * FROM mentoring_payout_batches WHERE id = ? LIMIT 1 FOR UPDATE`,
      [bid]
    );
    if (!batch) throw new MentoringError(404, "BATCH_NOT_FOUND", "Payout batch tidak ditemukan.");
    if (batch.status !== "DRAFT") {
      throw new MentoringError(409, "CANNOT_CANCEL_BATCH", `Batch berstatus ${batch.status} tidak dapat dibatalkan.`);
    }

    const [activeItems] = await conn.execute(
      `SELECT id, booking_id FROM mentoring_payout_items
       WHERE batch_id = ? AND item_status = 'ACTIVE'
       FOR UPDATE`,
      [bid]
    );

    // Cancel items without DELETE so history stays intact
    await conn.execute(
      `UPDATE mentoring_payout_items
       SET item_status = 'CANCELLED', cancelled_at = ?
       WHERE batch_id = ? AND item_status = 'ACTIVE'`,
      [nowSql, bid]
    );

    for (const item of activeItems) {
      await conn.execute(
        `UPDATE mentoring_bookings
         SET payout_status = 'ELIGIBLE'
         WHERE id = ? AND payout_status = 'IN_BATCH' AND booking_status <> 'DISPUTED'`,
        [Number(item.booking_id)]
      );
    }

    await conn.execute(
      `UPDATE mentoring_payout_adjustments
       SET status = 'OPEN', applied_batch_id = NULL, applied_at = NULL
       WHERE applied_batch_id = ? AND status = 'APPLIED_TO_BATCH'`,
      [bid]
    );

    await conn.execute(
      `UPDATE mentoring_payout_batches
       SET status = 'CANCELLED', cancelled_by_admin_id = ?, cancelled_at = ?, cancel_reason = ?
       WHERE id = ?`,
      [Number(adminUserId), nowSql, String(cancelReason || "Dibatalkan Admin").slice(0, 500), bid]
    );

    await logAdminAuditWithConn(conn, {
      actorId: adminUserId,
      action: "MENTORING_CANCEL_PAYOUT_BATCH",
      module: "MENTORING",
      targetType: "mentoring_payout_batch",
      targetId: bid,
      before: { status: "DRAFT" },
      after: { status: "CANCELLED", cancelReason },
    });

    await conn.commit();
    return { batchId: bid, status: "CANCELLED", revertedBookingIds: activeItems.map((i) => Number(i.booking_id)) };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function markPayoutBatchPaid({
  batchId,
  adminUserId,
  transferReference,
  paymentChannelNote = "",
  notes = "",
  now = new Date(),
}) {
  const bid = parsePositiveInt(batchId, "INVALID_BATCH_ID", "Batch ID");
  const ref = String(transferReference || "").trim();
  if (!ref) {
    throw new MentoringError(400, "TRANSFER_REFERENCE_REQUIRED", "Nomor referensi transfer wajib diisi.");
  }
  const nowSql = utcDateToMysqlDatetime(now instanceof Date ? now : new Date(now));

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[batch]] = await conn.execute(
      `SELECT * FROM mentoring_payout_batches WHERE id = ? LIMIT 1 FOR UPDATE`,
      [bid]
    );
    if (!batch) throw new MentoringError(404, "BATCH_NOT_FOUND", "Payout batch tidak ditemukan.");
    if (batch.status !== "DRAFT") {
      throw new MentoringError(409, "INVALID_BATCH_STATUS", `Batch berstatus ${batch.status} tidak dapat ditandai PAID.`);
    }

    const [activeItems] = await conn.execute(
      `SELECT i.id, i.booking_id, b.booking_status
       FROM mentoring_payout_items i
       INNER JOIN mentoring_bookings b ON b.id = i.booking_id
       WHERE i.batch_id = ? AND i.item_status = 'ACTIVE'
       FOR UPDATE`,
      [bid]
    );
    if (activeItems.length === 0) {
      throw new MentoringError(409, "EMPTY_BATCH", "Batch tidak memiliki item aktif untuk dibayarkan.");
    }
    if (activeItems.some((it) => it.booking_status === "DISPUTED")) {
      throw new MentoringError(409, "BATCH_HAS_DISPUTED_BOOKING", "Batch mengandung booking DISPUTED dan tidak dapat dibayarkan.");
    }

    await conn.execute(
      `UPDATE mentoring_payout_batches
       SET status = 'PAID',
           transfer_reference = ?,
           payment_channel_note = ?,
           notes = COALESCE(?, notes),
           paid_by_admin_id = ?,
           paid_at = ?
       WHERE id = ?`,
      [
        ref.slice(0, 120),
        paymentChannelNote ? String(paymentChannelNote).trim().slice(0, 120) : null,
        notes ? String(notes).trim() : null,
        Number(adminUserId),
        nowSql,
        bid,
      ]
    );

    for (const item of activeItems) {
      await conn.execute(
        `UPDATE mentoring_bookings SET payout_status = 'PAID' WHERE id = ?`,
        [Number(item.booking_id)]
      );
    }

    await logAdminAuditWithConn(conn, {
      actorId: adminUserId,
      action: "MENTORING_MARK_PAYOUT_PAID",
      module: "MENTORING",
      targetType: "mentoring_payout_batch",
      targetId: bid,
      before: { status: "DRAFT" },
      after: { status: "PAID", transferReference: ref },
    });

    await conn.commit();
    return { batchId: bid, status: "PAID", transferReference: ref };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function settleAdjustmentOffline({
  adjustmentId,
  adminUserId,
  settlementReference,
  settlementNotes = "",
  now = new Date(),
}) {
  const aid = parsePositiveInt(adjustmentId, "INVALID_ADJUSTMENT_ID", "Adjustment ID");
  const ref = String(settlementReference || "").trim();
  if (!ref) {
    throw new MentoringError(400, "SETTLEMENT_REFERENCE_REQUIRED", "Referensi penyelesaian adjustment wajib diisi.");
  }
  const nowSql = utcDateToMysqlDatetime(now instanceof Date ? now : new Date(now));

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[adj]] = await conn.execute(
      `SELECT * FROM mentoring_payout_adjustments WHERE id = ? LIMIT 1 FOR UPDATE`,
      [aid]
    );
    if (!adj) throw new MentoringError(404, "ADJUSTMENT_NOT_FOUND", "Adjustment tidak ditemukan.");
    if (adj.status !== "OPEN") {
      throw new MentoringError(409, "INVALID_ADJUSTMENT_STATUS", `Adjustment berstatus ${adj.status} tidak dapat diselesaikan offline.`);
    }

    await conn.execute(
      `UPDATE mentoring_payout_adjustments
       SET status = 'SETTLED_OFFLINE',
           settlement_reference = ?,
           settlement_notes = ?,
           settled_by_admin_id = ?,
           settled_at = ?
       WHERE id = ?`,
      [ref.slice(0, 120), settlementNotes ? String(settlementNotes).trim() : null, Number(adminUserId), nowSql, aid]
    );

    await logAdminAuditWithConn(conn, {
      actorId: adminUserId,
      action: "MENTORING_SETTLE_ADJUSTMENT_OFFLINE",
      module: "MENTORING",
      targetType: "mentoring_payout_adjustment",
      targetId: aid,
      before: { status: "OPEN" },
      after: { status: "SETTLED_OFFLINE", settlementReference: ref },
    });

    await conn.commit();
    return { adjustmentId: aid, status: "SETTLED_OFFLINE", settlementReference: ref };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function listAdminMentoringOverview() {
  const [sessions, latePayments, disputes, unavailableReports, batches, adjustments] = await Promise.all([
    query(
      `SELECT b.id, b.booking_code, b.mentor_user_id, b.booking_status, b.refund_status, b.payout_status,
              b.scheduled_start_utc, b.scheduled_end_utc, b.price_idr, b.mentor_fee_idr,
              b.meeting_url, b.mentor_checked_in_at,
              c.code AS category_code, c.name AS category_name,
              o.status AS payment_status,
              up.full_name AS learner_name, mp.full_name AS mentor_name
       FROM mentoring_bookings b
       INNER JOIN mentoring_categories c ON c.id = b.category_id
       INNER JOIN mentoring_orders o ON o.id = b.order_id
       LEFT JOIN profiles up ON up.user_id = b.user_id
       LEFT JOIN profiles mp ON mp.user_id = b.mentor_user_id
       ORDER BY b.id DESC
       LIMIT 100`
    ),
    query(
      `SELECT lp.*, o.trx_code, b.booking_code
       FROM mentoring_late_payments lp
       INNER JOIN mentoring_orders o ON o.id = lp.order_id
       INNER JOIN mentoring_bookings b ON b.id = lp.booking_id
       ORDER BY lp.id DESC LIMIT 100`
    ),
    query(
      `SELECT d.*, b.booking_code
       FROM mentoring_disputes d
       INNER JOIN mentoring_bookings b ON b.id = d.booking_id
       ORDER BY d.id DESC LIMIT 100`
    ),
    query(
      `SELECT r.*, b.booking_code
       FROM mentoring_unavailable_reports r
       INNER JOIN mentoring_bookings b ON b.id = r.booking_id
       ORDER BY r.id DESC LIMIT 100`
    ),
    query(`SELECT * FROM mentoring_payout_batches ORDER BY id DESC LIMIT 100`),
    query(`SELECT * FROM mentoring_payout_adjustments ORDER BY id DESC LIMIT 100`),
  ]);

  return { sessions, latePayments, disputes, unavailableReports, batches, adjustments };
}
