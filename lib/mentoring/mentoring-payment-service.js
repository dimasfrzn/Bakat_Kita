import "server-only";

import { randomBytes } from "node:crypto";
import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { validatePaymentSelection } from "@/lib/payments/payment-method-validator";
import { createLocalGatewayPaymentInstruction } from "@/lib/elearning/payment-gateway-adapter";
import { notifyUsersByRole, createNotificationIdempotent } from "@/lib/notifications/notification-service";
import {
  assertValidDateWib,
  MENTORING_CONTEXT_TYPES,
  MENTORING_ORDER_TTL_MINUTES,
  MentoringError,
  parsePositiveInt,
  utcDateToMysqlDatetime,
  wibDateTimeToUtcDate,
} from "@/lib/mentoring/mentoring-constants";
import { getMentoringCategory } from "@/lib/mentoring/mentoring-config-service";
import { getMentorAvailableSlots } from "@/lib/mentoring/mentoring-availability-service";

function generateCode(prefix) {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(
    d.getUTCDate()
  ).padStart(2, "0")}`;
  const rand = randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${ymd}-${rand}`;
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

function serializeOrderRow(row) {
  return {
    id: Number(row.id),
    trxCode: row.trx_code,
    userId: Number(row.user_id),
    categoryId: Number(row.category_id),
    mentorUserId: Number(row.mentor_user_id),
    amountIdr: Number(row.amount_idr),
    paymentMethod: row.payment_method,
    bankCode: row.bank_code,
    gatewayTrxId: row.gateway_trx_id || null,
    status: row.status,
    expiresAt: mysqlDatetimeToUtcDate(row.expires_at)?.toISOString() || null,
    paidAt: mysqlDatetimeToUtcDate(row.paid_at)?.toISOString() || null,
  };
}

function serializePaymentRow(row) {
  let instruction = null;
  if (row.instruction_json) {
    if (typeof row.instruction_json === "object") instruction = row.instruction_json;
    else {
      try {
        instruction = JSON.parse(row.instruction_json);
      } catch {
        instruction = null;
      }
    }
  }
  return {
    id: Number(row.id),
    orderId: Number(row.order_id),
    trxCode: row.trx_code,
    paymentMethod: row.payment_method,
    bankCode: row.bank_code,
    gatewayTrxId: row.gateway_trx_id || null,
    amountIdr: Number(row.amount_idr),
    status: row.status,
    instruction,
    paidAt: mysqlDatetimeToUtcDate(row.paid_at)?.toISOString() || null,
  };
}

function serializeBookingSummary(row) {
  return {
    id: Number(row.id),
    bookingCode: row.booking_code,
    orderId: Number(row.order_id),
    categoryId: Number(row.category_id),
    userId: Number(row.user_id),
    mentorUserId: Number(row.mentor_user_id),
    scheduledStartUtc: mysqlDatetimeToUtcDate(row.scheduled_start_utc)?.toISOString() || null,
    scheduledEndUtc: mysqlDatetimeToUtcDate(row.scheduled_end_utc)?.toISOString() || null,
    priceIdr: Number(row.price_idr),
    mentorFeeIdr: Number(row.mentor_fee_idr),
    platformFeeIdr: Number(row.platform_fee_idr),
    bookingStatus: row.booking_status,
    refundStatus: row.refund_status,
    payoutStatus: row.payout_status,
  };
}

async function buildParticipantContextSnapshot(userId, contextType, contextRefId) {
  const normalized = String(contextType || "NONE").trim().toUpperCase();
  if (!MENTORING_CONTEXT_TYPES.includes(normalized)) {
    throw new MentoringError(400, "INVALID_CONTEXT_TYPE", "Tipe konteks peserta tidak valid.");
  }
  if (normalized === "NONE") {
    return { contextType: "NONE", snapshot: null };
  }

  const refId = contextRefId ? Number(contextRefId) : null;
  if (normalized === "LMS_PROJECT") {
    const rows = refId
      ? await query(
          `SELECT id, program_id, project_title_snapshot, status, total_score
           FROM program_project_submissions WHERE id = ? AND user_id = ? LIMIT 1`,
          [refId, userId]
        )
      : await query(
          `SELECT id, program_id, project_title_snapshot, status, total_score
           FROM program_project_submissions WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1`,
          [userId]
        );
    return {
      contextType: normalized,
      snapshot: rows[0]
        ? {
            submissionId: Number(rows[0].id),
            programId: Number(rows[0].program_id),
            projectTitle: rows[0].project_title_snapshot || null,
            status: rows[0].status,
            score: rows[0].total_score !== null && rows[0].total_score !== undefined ? Number(rows[0].total_score) : null,
          }
        : null,
    };
  }

  if (normalized === "CAREER_DISCOVERY") {
    const rows = await query(
      `SELECT id, status, completed_at
       FROM discovery_attempts
       WHERE user_id = ? AND status = 'COMPLETED'
       ORDER BY completed_at DESC LIMIT 1`,
      [userId]
    );
    return {
      contextType: normalized,
      snapshot: rows[0]
        ? {
            attemptId: Number(rows[0].id),
            completedAt: mysqlDatetimeToUtcDate(rows[0].completed_at)?.toISOString() || null,
          }
        : null,
    };
  }

  if (normalized === "CV_REVIEW") {
    const rows = refId
      ? await query(
          `SELECT id, target_role, overall_score, created_at
           FROM cv_reviews WHERE id = ? AND user_id = ? LIMIT 1`,
          [refId, userId]
        )
      : await query(
          `SELECT id, target_role, overall_score, created_at
           FROM cv_reviews WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
          [userId]
        );
    return {
      contextType: normalized,
      snapshot: rows[0]
        ? {
            cvReviewId: Number(rows[0].id),
            targetRole: rows[0].target_role || null,
            overallScore: rows[0].overall_score !== null ? Number(rows[0].overall_score) : null,
          }
        : null,
    };
  }

  return { contextType: "NONE", snapshot: null };
}

export async function createMentoringOrderAndBooking({
  userId,
  categoryCode,
  mentorUserId,
  dateWib,
  startTimeWib,
  paymentMethod,
  bankCode,
  topicSummary = "",
  contextType = "NONE",
  contextRefId = null,
  now = new Date(),
}) {
  const uid = Number(userId);
  const mid = Number(mentorUserId);
  if (!Number.isInteger(uid) || uid <= 0) {
    throw new MentoringError(400, "INVALID_USER", "User tidak valid.");
  }
  const validDate = assertValidDateWib(dateWib);
  const nowDate = now instanceof Date ? now : new Date(now);

  const selection = validatePaymentSelection({ paymentMethod, bankCode });
  if (!selection.ok) {
    throw new MentoringError(400, selection.code, selection.message);
  }

  const category = await getMentoringCategory(categoryCode);
  if (!category || !category.isActive) {
    throw new MentoringError(404, "CATEGORY_NOT_FOUND", "Kategori mentoring tidak ditemukan atau nonaktif.");
  }

  const slotCheck = await getMentorAvailableSlots({
    mentorUserId: mid,
    dateWib: validDate,
    categoryCode: category.code,
    now: nowDate,
  });
  if (!slotCheck.available) {
    throw new MentoringError(400, "MENTOR_UNAVAILABLE", "Mentor tidak membuka layanan untuk kategori ini.");
  }
  const normalizedStart = String(startTimeWib || "").trim().slice(0, 5);
  const chosenSlot = slotCheck.slots.find((s) => s.startTimeWib === normalizedStart);
  if (!chosenSlot) {
    throw new MentoringError(409, "SLOT_UNAVAILABLE", "Slot waktu yang dipilih sudah tidak tersedia.");
  }

  const startUtc = new Date(chosenSlot.startUtc);
  const endUtc = new Date(chosenSlot.endUtc);
  const expiresAt = new Date(nowDate.getTime() + MENTORING_ORDER_TTL_MINUTES * 60 * 1000);
  const { contextType: safeContextType, snapshot } = await buildParticipantContextSnapshot(
    uid,
    contextType,
    contextRefId
  );

  const trxCode = generateCode("MT-TRX");
  const bookingCode = generateCode("MT-BK");
  const instruction = createLocalGatewayPaymentInstruction({
    trxCode,
    paymentMethod: selection.paymentMethod,
    bankCode: selection.bankCode,
    amountIdr: category.priceIdr,
  });

  let orderId;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

    // Serialize concurrent bookings for this mentor
    const [[settingsRow]] = await conn.execute(
      `SELECT mentor_user_id, is_mentoring_enabled, max_sessions_per_day
       FROM mentor_mentoring_settings
       WHERE mentor_user_id = ?
       FOR UPDATE`,
      [mid]
    );
    if (!settingsRow || !settingsRow.is_mentoring_enabled) {
      throw new MentoringError(400, "MENTOR_UNAVAILABLE", "Mentor tidak aktif menerima mentoring.");
    }

    const nowSql = utcDateToMysqlDatetime(nowDate);
    const startSql = utcDateToMysqlDatetime(startUtc);
    const endSql = utcDateToMysqlDatetime(endUtc);

    const [conflicts] = await conn.execute(
      `SELECT b.id
       FROM mentoring_bookings b
       INNER JOIN mentoring_orders o ON o.id = b.order_id
       WHERE b.mentor_user_id = ?
         AND b.scheduled_start_utc < ?
         AND b.scheduled_end_utc > ?
         AND (
           b.booking_status IN ('CONFIRMED', 'IN_SESSION')
           OR (b.booking_status = 'PENDING_PAYMENT' AND o.status = 'PENDING' AND o.expires_at > ?)
         )
       FOR UPDATE`,
      [mid, endSql, startSql, nowSql]
    );
    if (conflicts.length > 0) {
      throw new MentoringError(409, "SLOT_ALREADY_TAKEN", "Slot waktu baru saja dipesan peserta lain.");
    }

    const dayStartUtc = wibDateTimeToUtcDate(validDate, "00:00");
    const dayEndUtc = new Date(dayStartUtc.getTime() + 24 * 60 * 60 * 1000);
    const [dailyRows] = await conn.execute(
      `SELECT COUNT(*) AS cnt
       FROM mentoring_bookings b
       INNER JOIN mentoring_orders o ON o.id = b.order_id
       WHERE b.mentor_user_id = ?
         AND b.scheduled_start_utc < ?
         AND b.scheduled_end_utc > ?
         AND (
           b.booking_status IN ('CONFIRMED', 'IN_SESSION')
           OR (b.booking_status = 'PENDING_PAYMENT' AND o.status = 'PENDING' AND o.expires_at > ?)
         )`,
      [mid, utcDateToMysqlDatetime(dayEndUtc), utcDateToMysqlDatetime(dayStartUtc), nowSql]
    );
    if (Number(dailyRows[0]?.cnt ?? 0) >= Number(settingsRow.max_sessions_per_day || 4)) {
      throw new MentoringError(409, "MENTOR_DAILY_LIMIT_REACHED", "Kuota sesi harian mentor sudah penuh.");
    }

    const expiresSql = utcDateToMysqlDatetime(expiresAt);
    const [oRes] = await conn.execute(
      `INSERT INTO mentoring_orders
         (trx_code, user_id, category_id, mentor_user_id, amount_idr, payment_method, bank_code, gateway_trx_id, status, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)`,
      [
        trxCode,
        uid,
        category.id,
        mid,
        category.priceIdr,
        selection.paymentMethod,
        selection.bankCode,
        instruction.gatewayTrxId,
        expiresSql,
      ]
    );
    orderId = Number(oRes.insertId);

    await conn.execute(
      `INSERT INTO mentoring_payments
         (order_id, trx_code, payment_method, bank_code, gateway_trx_id, amount_idr, status, instruction_json)
       VALUES (?, ?, ?, ?, ?, ?, 'PENDING', CAST(? AS JSON))`,
      [
        orderId,
        trxCode,
        selection.paymentMethod,
        selection.bankCode,
        instruction.gatewayTrxId,
        category.priceIdr,
        JSON.stringify(instruction),
      ]
    );

    await conn.execute(
      `INSERT INTO mentoring_bookings
         (booking_code, order_id, category_id, user_id, mentor_user_id,
          scheduled_start_utc, scheduled_end_utc,
          price_idr, mentor_fee_idr, platform_fee_idr,
          topic_summary, context_type, context_snapshot_json,
          booking_status, refund_status, payout_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_PAYMENT', 'NONE', 'NOT_ELIGIBLE')`,
      [
        bookingCode,
        orderId,
        category.id,
        uid,
        mid,
        startSql,
        endSql,
        category.priceIdr,
        category.mentorFeeIdr,
        category.platformFeeIdr,
        topicSummary ? String(topicSummary).trim().slice(0, 500) : null,
        safeContextType,
        snapshot ? JSON.stringify(snapshot) : null,
      ]
    );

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

  return getMentoringOrderStatus({ orderId, userId: uid, now: nowDate });
}

export async function getMentoringOrderStatus({ orderId, userId, now = new Date() }) {
  const oid = parsePositiveInt(orderId, "INVALID_ORDER_ID", "Order ID");
  const uid = parsePositiveInt(userId, "INVALID_USER_ID", "User ID");
  const nowDate = now instanceof Date ? now : new Date(now);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [[orderRow]] = await conn.execute(
      `SELECT * FROM mentoring_orders WHERE id = ? LIMIT 1 FOR UPDATE`,
      [oid]
    );
    if (!orderRow) {
      throw new MentoringError(404, "ORDER_NOT_FOUND", "Order mentoring tidak ditemukan.");
    }
    if (Number(orderRow.user_id) !== uid) {
      throw new MentoringError(403, "FORBIDDEN", "Anda tidak memiliki akses ke order ini.");
    }

    const [[paymentRow]] = await conn.execute(
      `SELECT * FROM mentoring_payments WHERE order_id = ? LIMIT 1 FOR UPDATE`,
      [oid]
    );
    const [[bookingRow]] = await conn.execute(
      `SELECT * FROM mentoring_bookings WHERE order_id = ? LIMIT 1 FOR UPDATE`,
      [oid]
    );

    const expiresAt = mysqlDatetimeToUtcDate(orderRow.expires_at);
    if (orderRow.status === "PENDING" && expiresAt && expiresAt.getTime() <= nowDate.getTime()) {
      await conn.execute(
        `UPDATE mentoring_orders SET status = 'EXPIRED' WHERE id = ?`,
        [oid]
      );
      if (paymentRow) {
        await conn.execute(
          `UPDATE mentoring_payments SET status = 'EXPIRED' WHERE order_id = ?`,
          [oid]
        );
        paymentRow.status = "EXPIRED";
      }
      if (bookingRow && bookingRow.booking_status === "PENDING_PAYMENT") {
        await conn.execute(
          `UPDATE mentoring_bookings SET booking_status = 'EXPIRED_UNPAID' WHERE id = ?`,
          [Number(bookingRow.id)]
        );
        bookingRow.booking_status = "EXPIRED_UNPAID";
      }
      orderRow.status = "EXPIRED";
    }

    await conn.commit();
    return {
      order: serializeOrderRow(orderRow),
      payment: paymentRow ? serializePaymentRow(paymentRow) : null,
      booking: bookingRow ? serializeBookingSummary(bookingRow) : null,
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function processMentoringPaymentWebhook({
  trxCode,
  gatewayTrxId = null,
  amountIdr = null,
  status = "PAID",
  rawPayload = null,
  expectedUserId = null,
  now = new Date(),
}) {
  const code = String(trxCode || "").trim();
  if (!code) {
    throw new MentoringError(400, "TRX_CODE_REQUIRED", "Kode transaksi (trxCode) wajib diisi.");
  }

  const rawStatus = String(status || "PAID").trim().toUpperCase();
  const normalizedEvent =
    rawStatus === "PAID" || rawStatus === "SUCCESS"
      ? "PAID"
      : rawStatus === "FAILED" || rawStatus === "DENIED"
        ? "FAILED"
        : null;

  if (!normalizedEvent) {
    throw new MentoringError(400, "UNSUPPORTED_WEBHOOK_STATUS", `Status webhook tidak didukung: ${rawStatus}`);
  }

  const nowDate = now instanceof Date ? now : new Date(now);
  const nowSql = utcDateToMysqlDatetime(nowDate);

  const conn = await pool.getConnection();
  let outcome = null;
  let expiredLateCommit = false;
  let expiredOrderId = null;
  let expiredBookingId = null;

  try {
    await conn.beginTransaction();

    const [[orderRow]] = await conn.execute(
      `SELECT * FROM mentoring_orders WHERE trx_code = ? LIMIT 1 FOR UPDATE`,
      [code]
    );
    if (!orderRow) {
      throw new MentoringError(404, "ORDER_NOT_FOUND", "Order mentoring tidak ditemukan.");
    }
    if (expectedUserId !== null && Number(orderRow.user_id) !== Number(expectedUserId)) {
      throw new MentoringError(403, "FORBIDDEN", "Order bukan milik akun Anda.");
    }

    const oid = Number(orderRow.id);
    const [[paymentRow]] = await conn.execute(
      `SELECT * FROM mentoring_payments WHERE order_id = ? LIMIT 1 FOR UPDATE`,
      [oid]
    );
    const [[bookingRow]] = await conn.execute(
      `SELECT * FROM mentoring_bookings WHERE order_id = ? LIMIT 1 FOR UPDATE`,
      [oid]
    );

    if (
      gatewayTrxId &&
      orderRow.gateway_trx_id &&
      String(gatewayTrxId).trim() !== String(orderRow.gateway_trx_id).trim()
    ) {
      throw new MentoringError(409, "GATEWAY_TRX_MISMATCH", "gatewayTrxId tidak sesuai dengan transaksi.");
    }
    if (amountIdr !== null && amountIdr !== undefined && Number(amountIdr) !== Number(orderRow.amount_idr)) {
      throw new MentoringError(409, "AMOUNT_MISMATCH", "Nominal pembayaran tidak sesuai dengan tagihan.");
    }

    // Idempotent when already PAID
    if (orderRow.status === "PAID") {
      await conn.commit();
      return {
        alreadyProcessed: true,
        order: serializeOrderRow(orderRow),
        payment: paymentRow ? serializePaymentRow(paymentRow) : null,
        booking: bookingRow ? serializeBookingSummary(bookingRow) : null,
      };
    }

    if (orderRow.status === "CANCELLED" || orderRow.status === "FAILED") {
      throw new MentoringError(
        409,
        "ORDER_TERMINAL_STATUS",
        `Transaksi berstatus ${orderRow.status} dan tidak dapat diproses.`
      );
    }

    const expiresAt = mysqlDatetimeToUtcDate(orderRow.expires_at);
    const isExpired =
      orderRow.status === "EXPIRED" || (expiresAt && expiresAt.getTime() <= nowDate.getTime());

    if (isExpired) {
      if (orderRow.status === "PENDING") {
        await conn.execute(`UPDATE mentoring_orders SET status = 'EXPIRED' WHERE id = ?`, [oid]);
        if (paymentRow) {
          await conn.execute(`UPDATE mentoring_payments SET status = 'EXPIRED' WHERE order_id = ?`, [oid]);
        }
        if (bookingRow && bookingRow.booking_status === "PENDING_PAYMENT") {
          await conn.execute(
            `UPDATE mentoring_bookings SET booking_status = 'EXPIRED_UNPAID' WHERE id = ?`,
            [Number(bookingRow.id)]
          );
        }
      }

      if (normalizedEvent === "PAID" && bookingRow) {
        const effectiveGwTrx = String(gatewayTrxId || orderRow.gateway_trx_id || `LATE-${code}`);
        await conn.execute(
          `INSERT IGNORE INTO mentoring_late_payments
             (order_id, booking_id, gateway_trx_id, payment_method, bank_code, amount_idr, raw_payload_json, received_at, resolution_status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_ADMIN_REVIEW')`,
          [
            oid,
            Number(bookingRow.id),
            effectiveGwTrx,
            orderRow.payment_method,
            orderRow.bank_code,
            Number(orderRow.amount_idr),
            rawPayload ? JSON.stringify(rawPayload) : null,
            nowSql,
          ]
        );
      }

      // Commit-then-throw 409 so EXPIRED + late payment log persist!
      await conn.commit();
      expiredLateCommit = true;
      expiredOrderId = oid;
      expiredBookingId = bookingRow ? Number(bookingRow.id) : null;
    } else if (normalizedEvent === "FAILED") {
      await conn.execute(`UPDATE mentoring_orders SET status = 'FAILED' WHERE id = ?`, [oid]);
      if (paymentRow) {
        await conn.execute(`UPDATE mentoring_payments SET status = 'FAILED' WHERE order_id = ?`, [oid]);
        paymentRow.status = "FAILED";
      }
      if (bookingRow) {
        await conn.execute(
          `UPDATE mentoring_bookings SET booking_status = 'PAYMENT_FAILED' WHERE id = ?`,
          [Number(bookingRow.id)]
        );
        bookingRow.booking_status = "PAYMENT_FAILED";
      }
      orderRow.status = "FAILED";
      await conn.commit();
      outcome = {
        alreadyProcessed: false,
        failed: true,
        order: serializeOrderRow(orderRow),
        payment: paymentRow ? serializePaymentRow(paymentRow) : null,
        booking: bookingRow ? serializeBookingSummary(bookingRow) : null,
      };
    } else {
      // Valid PAID
      await conn.execute(
        `UPDATE mentoring_orders SET status = 'PAID', paid_at = ? WHERE id = ?`,
        [nowSql, oid]
      );
      if (paymentRow) {
        await conn.execute(
          `UPDATE mentoring_payments SET status = 'PAID', paid_at = ? WHERE order_id = ?`,
          [nowSql, oid]
        );
        paymentRow.status = "PAID";
        paymentRow.paid_at = nowSql;
      }
      if (bookingRow) {
        await conn.execute(
          `UPDATE mentoring_bookings SET booking_status = 'CONFIRMED' WHERE id = ?`,
          [Number(bookingRow.id)]
        );
        bookingRow.booking_status = "CONFIRMED";
      }
      orderRow.status = "PAID";
      orderRow.paid_at = nowSql;
      await conn.commit();
      outcome = {
        alreadyProcessed: false,
        failed: false,
        order: serializeOrderRow(orderRow),
        payment: paymentRow ? serializePaymentRow(paymentRow) : null,
        booking: bookingRow ? serializeBookingSummary(bookingRow) : null,
      };
    }
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  if (expiredLateCommit) {
    if (normalizedEvent === "PAID" && expiredOrderId) {
      await notifyUsersByRole({
        role: "ADMIN",
        type: "MENTORING_LATE_PAYMENT",
        title: "Pembayaran Terlambat Mentoring Terdeteksi",
        body: `Order ${code} menerima callback PAID setelah expired dan dicatat untuk peninjauan Admin.`,
        linkUrl: "/admin/mentoring",
        eventKeyPrefix: `mentoring-late:${expiredOrderId}`,
        referenceType: "mentoring_order",
        referenceId: expiredOrderId,
      });
    }
    throw new MentoringError(
      409,
      "ORDER_EXPIRED",
      "Batas waktu pembayaran telah berakhir. Slot tidak dikonfirmasi otomatis; transaksi dicatat untuk verifikasi Admin.",
      { orderId: expiredOrderId, bookingId: expiredBookingId }
    );
  }

  if (outcome && !outcome.failed && outcome.booking) {
    await Promise.all([
      createNotificationIdempotent({
        userId: outcome.booking.userId,
        type: "MENTORING_CONFIRMED",
        title: "Sesi Mentoring Dikonfirmasi",
        body: `Booking ${outcome.booking.bookingCode} telah dibayar dan terkonfirmasi.`,
        linkUrl: "/mentoring/sessions",
        eventKey: `mentoring-confirmed-user:${outcome.booking.id}`,
        referenceType: "mentoring_booking",
        referenceId: outcome.booking.id,
      }),
      createNotificationIdempotent({
        userId: outcome.booking.mentorUserId,
        type: "MENTORING_NEW_SESSION",
        title: "Jadwal Mentoring Baru",
        body: `Peserta telah memesan sesi ${outcome.booking.bookingCode}. Silakan siapkan meeting link.`,
        linkUrl: "/mentor/mentoring/sessions",
        eventKey: `mentoring-confirmed-mentor:${outcome.booking.id}`,
        referenceType: "mentoring_booking",
        referenceId: outcome.booking.id,
      }),
    ]);
  }

  return outcome;
}
