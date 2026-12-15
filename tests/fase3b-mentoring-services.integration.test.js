import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { bootServiceRuntime, createCleanupRegistry, uniqueTag } from "./helpers/service-runtime.js";

let rt;
let pool;
let cleanup;
let configSvc;
let availSvc;
let paySvc;
let bookSvc;
let adminSvc;
let tag;
const fx = {};

async function createUser(role, label) {
  const email = `f3b-${tag}-${label}@example.invalid`;
  const [res] = await pool.execute(
    `INSERT INTO users (email, role, status, password_hash, created_at, updated_at)
     VALUES (?, ?, 'ACTIVE', 'test-hash', NOW(), NOW())`,
    [email, role]
  );
  const id = Number(res.insertId);
  cleanup.add(`users:${label}`, `DELETE FROM users WHERE id = ?`, [id]);
  cleanup.add(`notif:${label}`, `DELETE FROM notifications WHERE user_id = ?`, [id]);
  cleanup.add(`audit:${label}`, `DELETE FROM audit_logs WHERE actor_id = ?`, [id]);
  return id;
}

async function createMentor(label) {
  const id = await createUser("MENTOR", label);
  await pool.execute(
    `INSERT INTO mentor_profiles (user_id, verification_status, expertise, bio, created_at, updated_at)
     VALUES (?, 'VERIFIED', 'Fullstack', 'Mentor uji Fase 3B', NOW(), NOW())`,
    [id]
  );
  cleanup.add(`mentor_profiles:${label}`, `DELETE FROM mentor_profiles WHERE user_id = ?`, [id]);
  return id;
}

function trackOrderCleanup(orderId, bookingId) {
  cleanup.add(`order:${orderId}`, `DELETE FROM mentoring_orders WHERE id = ?`, [orderId]);
  cleanup.add(`payment:${orderId}`, `DELETE FROM mentoring_payments WHERE order_id = ?`, [orderId]);
  cleanup.add(`booking:${bookingId}`, `DELETE FROM mentoring_bookings WHERE id = ?`, [bookingId]);
  cleanup.add(`late:${orderId}`, `DELETE FROM mentoring_late_payments WHERE order_id = ?`, [orderId]);
  cleanup.add(`notes:${bookingId}`, `DELETE FROM mentoring_session_notes WHERE booking_id = ?`, [bookingId]);
  cleanup.add(`unavail:${bookingId}`, `DELETE FROM mentoring_unavailable_reports WHERE booking_id = ?`, [bookingId]);
  cleanup.add(`dispute:${bookingId}`, `DELETE FROM mentoring_disputes WHERE booking_id = ?`, [bookingId]);
  cleanup.add(`adj:${bookingId}`, `DELETE FROM mentoring_payout_adjustments WHERE booking_id = ?`, [bookingId]);
}

function trackBatchCleanup(batchId) {
  cleanup.add(`pbatch:${batchId}`, `DELETE FROM mentoring_payout_batches WHERE id = ?`, [batchId]);
  cleanup.add(`pbatch_items:${batchId}`, `DELETE FROM mentoring_payout_items WHERE batch_id = ?`, [batchId]);
  cleanup.add(
    `pbatch_adj:${batchId}`,
    `UPDATE mentoring_payout_adjustments SET applied_batch_id = NULL WHERE applied_batch_id = ?`,
    [batchId]
  );
}

before(async () => {
  rt = await bootServiceRuntime();
  assert.equal(await rt.verifyTarget(), "bakat_kita_test");
  pool = rt.pool;
  cleanup = createCleanupRegistry(pool);
  tag = uniqueTag();

  configSvc = await rt.loadService("@/lib/mentoring/mentoring-config-service");
  availSvc = await rt.loadService("@/lib/mentoring/mentoring-availability-service");
  paySvc = await rt.loadService("@/lib/mentoring/mentoring-payment-service");
  bookSvc = await rt.loadService("@/lib/mentoring/mentoring-booking-service");
  adminSvc = await rt.loadService("@/lib/mentoring/mentoring-admin-service");

  fx.adminId = await createUser("ADMIN", "admin");
  fx.mentorId = await createMentor("mentor");
  fx.user1Id = await createUser("USER", "user1");
  fx.user2Id = await createUser("USER", "user2");

  cleanup.add(
    "mentor_settings",
    `DELETE FROM mentor_mentoring_settings WHERE mentor_user_id = ?`,
    [fx.mentorId]
  );
  await configSvc.upsertMentorMentoringSettings(fx.mentorId, {
    isMentoringEnabled: true,
    maxSessionsPerDay: 6,
    acceptedCategories: ["CAREER_CONSULTATION", "PROJECT_MENTORING"],
  });

  cleanup.add(
    "mentor_weekly",
    `DELETE FROM mentor_weekly_availability WHERE mentor_user_id = ?`,
    [fx.mentorId]
  );
  // Monday (1) & Tuesday (2) 09:00-14:00 WIB
  await availSvc.replaceMentorWeeklyAvailability(fx.mentorId, [
    { dayOfWeek: 1, startTimeWib: "09:00", endTimeWib: "14:00" },
    { dayOfWeek: 2, startTimeWib: "09:00", endTimeWib: "14:00" },
  ]);
});

after(async () => {
  if (cleanup) await cleanup.run();
  if (rt) await rt.close();
});

test("Fase 3B: Gateway PAYMENT_FAILED releases slot, PAID confirms, and late webhook logs mentoring_late_payments", async () => {
  const dateWib = "2030-02-04"; // Monday
  const nowCreate = new Date("2030-02-01T00:00:00Z");

  const resFail = await paySvc.createMentoringOrderAndBooking({
    userId: fx.user1Id,
    categoryCode: "CAREER_CONSULTATION",
    mentorUserId: fx.mentorId,
    dateWib,
    startTimeWib: "09:00",
    paymentMethod: "QRIS",
    bankCode: "GOPAY",
    now: nowCreate,
  });
  trackOrderCleanup(resFail.order.id, resFail.booking.id);

  // Gateway reports FAILED -> booking_status = PAYMENT_FAILED (not CANCELLED_BY_USER)
  const failed = await paySvc.processMentoringPaymentWebhook({
    trxCode: resFail.order.trxCode,
    gatewayTrxId: resFail.order.gatewayTrxId,
    amountIdr: resFail.order.amountIdr,
    status: "FAILED",
    now: nowCreate,
  });
  assert.equal(failed.order.status, "FAILED");
  assert.equal(failed.payment.status, "FAILED");
  assert.equal(failed.booking.bookingStatus, "PAYMENT_FAILED");

  // Slot 09:00 must be immediately available again for user2
  const resOk = await paySvc.createMentoringOrderAndBooking({
    userId: fx.user2Id,
    categoryCode: "CAREER_CONSULTATION",
    mentorUserId: fx.mentorId,
    dateWib,
    startTimeWib: "09:00",
    paymentMethod: "VIRTUAL_ACCOUNT",
    bankCode: "BCA",
    now: nowCreate,
  });
  trackOrderCleanup(resOk.order.id, resOk.booking.id);

  const paid = await paySvc.processMentoringPaymentWebhook({
    trxCode: resOk.order.trxCode,
    gatewayTrxId: resOk.order.gatewayTrxId,
    amountIdr: resOk.order.amountIdr,
    status: "PAID",
    now: nowCreate,
  });
  assert.equal(paid.order.status, "PAID");
  assert.equal(paid.payment.status, "PAID");
  assert.equal(paid.booking.bookingStatus, "CONFIRMED");

  // Idempotent duplicate PAID webhook
  const dup = await paySvc.processMentoringPaymentWebhook({
    trxCode: resOk.order.trxCode,
    gatewayTrxId: resOk.order.gatewayTrxId,
    amountIdr: resOk.order.amountIdr,
    status: "PAID",
    now: nowCreate,
  });
  assert.equal(dup.alreadyProcessed, true);

  // Late payment after expiry on a third order
  const resLate = await paySvc.createMentoringOrderAndBooking({
    userId: fx.user1Id,
    categoryCode: "CAREER_CONSULTATION",
    mentorUserId: fx.mentorId,
    dateWib,
    startTimeWib: "10:00",
    paymentMethod: "QRIS",
    bankCode: "QRIS",
    now: nowCreate,
  });
  trackOrderCleanup(resLate.order.id, resLate.booking.id);

  const afterExpiry = new Date(nowCreate.getTime() + 20 * 60 * 1000);
  await assert.rejects(
    () =>
      paySvc.processMentoringPaymentWebhook({
        trxCode: resLate.order.trxCode,
        gatewayTrxId: resLate.order.gatewayTrxId,
        amountIdr: resLate.order.amountIdr,
        status: "PAID",
        now: afterExpiry,
      }),
    (err) => err.statusCode === 409 && err.code === "ORDER_EXPIRED"
  );

  // Verify EXPIRED persisted + late payment recorded + Admin resolves it
  const expiredState = await paySvc.getMentoringOrderStatus({
    orderId: resLate.order.id,
    userId: fx.user1Id,
    now: afterExpiry,
  });
  assert.equal(expiredState.order.status, "EXPIRED");
  assert.equal(expiredState.payment.status, "EXPIRED");
  assert.equal(expiredState.booking.bookingStatus, "EXPIRED_UNPAID");

  const [lateRows] = await pool.execute(
    `SELECT id, resolution_status FROM mentoring_late_payments WHERE order_id = ?`,
    [resLate.order.id]
  );
  assert.equal(lateRows.length, 1);
  assert.equal(lateRows[0].resolution_status, "PENDING_ADMIN_REVIEW");

  const resolvedLate = await adminSvc.resolveLatePayment({
    latePaymentId: Number(lateRows[0].id),
    adminUserId: fx.adminId,
    resolutionStatus: "REFUNDED_MANUAL",
    resolutionNotes: "Refunded via BCA",
  });
  assert.equal(resolvedLate.resolutionStatus, "REFUNDED_MANUAL");
});

test("Fase 3B: H-6 cancel, Mentor report-unavailable -> Admin cancel/reschedule, & NO_SHOW_USER PENDING_VERIFICATION", async () => {
  const dateWib = "2030-02-05"; // Tuesday
  const nowCreate = new Date("2030-02-01T00:00:00Z");

  // 1) User H-6 cancel -> payment stays PAID, refund REQUESTED, payout VOIDED
  const ord1 = await paySvc.createMentoringOrderAndBooking({
    userId: fx.user1Id,
    categoryCode: "CAREER_CONSULTATION",
    mentorUserId: fx.mentorId,
    dateWib,
    startTimeWib: "09:00",
    paymentMethod: "QRIS",
    bankCode: "OVO",
    now: nowCreate,
  });
  trackOrderCleanup(ord1.order.id, ord1.booking.id);
  await paySvc.processMentoringPaymentWebhook({
    trxCode: ord1.order.trxCode,
    status: "PAID",
    now: nowCreate,
  });

  // Less than 6h before 09:00 WIB (02:00 UTC) -> rejected
  await assert.rejects(
    () =>
      bookSvc.cancelBookingByUser({
        bookingId: ord1.booking.id,
        userId: fx.user1Id,
        now: new Date("2030-02-04T21:00:00Z"),
      }),
    (err) => err.statusCode === 409 && err.code === "CANCEL_DEADLINE_PASSED"
  );

  // >= 6h before -> succeeds
  const cancelRes = await bookSvc.cancelBookingByUser({
    bookingId: ord1.booking.id,
    userId: fx.user1Id,
    reason: "Bentrok jadwal",
    now: new Date("2030-02-04T12:00:00Z"),
  });
  assert.equal(cancelRes.bookingStatus, "CANCELLED_BY_USER");
  assert.equal(cancelRes.paymentStatus, "PAID");
  assert.equal(cancelRes.refundStatus, "REQUESTED");
  assert.equal(cancelRes.payoutStatus, "VOIDED");

  const refRes = await adminSvc.processManualRefund({
    bookingId: ord1.booking.id,
    adminUserId: fx.adminId,
    approve: true,
    refundReference: "REF-BCA-001",
  });
  assert.equal(refRes.refundStatus, "PROCESSED");

  // 2) Mentor reports unavailable -> booking stays CONFIRMED until Admin cancels
  const ord2 = await paySvc.createMentoringOrderAndBooking({
    userId: fx.user1Id,
    categoryCode: "CAREER_CONSULTATION",
    mentorUserId: fx.mentorId,
    dateWib,
    startTimeWib: "10:00",
    paymentMethod: "QRIS",
    bankCode: "DANA",
    now: nowCreate,
  });
  trackOrderCleanup(ord2.order.id, ord2.booking.id);
  await paySvc.processMentoringPaymentWebhook({ trxCode: ord2.order.trxCode, status: "PAID", now: nowCreate });

  const rep = await bookSvc.reportMentorUnavailable({
    bookingId: ord2.booking.id,
    mentorUserId: fx.mentorId,
    reason: "Sakit mendadak",
  });
  assert.equal(rep.bookingStatus, "CONFIRMED");

  const adminCancel = await adminSvc.cancelBookingByAdmin({
    bookingId: ord2.booking.id,
    adminUserId: fx.adminId,
    reason: "Mentor sakit, full refund",
  });
  assert.equal(adminCancel.bookingStatus, "CANCELLED_BY_ADMIN");
  assert.equal(adminCancel.refundStatus, "REQUESTED");
  assert.equal(adminCancel.payoutStatus, "VOIDED");

  // 3) NO_SHOW_USER requires check-in & enters PENDING_VERIFICATION (blocked from payout batch)
  const ord3 = await paySvc.createMentoringOrderAndBooking({
    userId: fx.user2Id,
    categoryCode: "PROJECT_MENTORING",
    mentorUserId: fx.mentorId,
    dateWib,
    startTimeWib: "11:00",
    paymentMethod: "VIRTUAL_ACCOUNT",
    bankCode: "BNI",
    now: nowCreate,
  });
  trackOrderCleanup(ord3.order.id, ord3.booking.id);
  await paySvc.processMentoringPaymentWebhook({ trxCode: ord3.order.trxCode, status: "PAID", now: nowCreate });

  // 11:00 WIB = 04:00 UTC
  await bookSvc.setMentorMeetingUrl({
    bookingId: ord3.booking.id,
    mentorUserId: fx.mentorId,
    meetingUrl: "https://meet.google.com/abc-defg-hij",
    now: new Date("2030-02-05T03:30:00Z"),
  });

  // Without check-in -> rejected
  await assert.rejects(
    () =>
      bookSvc.markNoShowUserByMentor({
        bookingId: ord3.booking.id,
        mentorUserId: fx.mentorId,
        now: new Date("2030-02-05T04:20:00Z"),
      }),
    (err) => err.statusCode === 409 && err.code === "MENTOR_CHECKIN_REQUIRED"
  );

  await bookSvc.checkInMentorSession({
    bookingId: ord3.booking.id,
    mentorUserId: fx.mentorId,
    now: new Date("2030-02-05T03:55:00Z"),
  });

  const noShowRes = await bookSvc.markNoShowUserByMentor({
    bookingId: ord3.booking.id,
    mentorUserId: fx.mentorId,
    now: new Date("2030-02-05T04:20:00Z"),
  });
  assert.equal(noShowRes.bookingStatus, "NO_SHOW_USER");
  assert.equal(noShowRes.payoutStatus, "PENDING_VERIFICATION");

  // Batch creation MUST reject PENDING_VERIFICATION
  await assert.rejects(
    () =>
      adminSvc.createPayoutBatch({
        adminUserId: fx.adminId,
        mentorUserId: fx.mentorId,
        bookingIds: [ord3.booking.id],
      }),
    (err) => err.statusCode === 409 && err.code === "BOOKING_NOT_PAYOUT_ELIGIBLE"
  );

  // Admin verifies -> ELIGIBLE
  const ver = await adminSvc.verifyPendingPayout({
    bookingId: ord3.booking.id,
    adminUserId: fx.adminId,
    approve: true,
    notes: "Check-in terverifikasi",
  });
  assert.equal(ver.payoutStatus, "ELIGIBLE");
});

test("Fase 3B: Session notes privacy, Dispute in DRAFT batch (no DELETE), & Post-PAID clawback adjustment", async () => {
  const dateWib = "2030-02-11"; // Monday
  const nowCreate = new Date("2030-02-01T00:00:00Z");

  const createCompletedBooking = async (startTime) => {
    const ord = await paySvc.createMentoringOrderAndBooking({
      userId: fx.user1Id,
      categoryCode: "PROJECT_MENTORING",
      mentorUserId: fx.mentorId,
      dateWib,
      startTimeWib: startTime,
      paymentMethod: "QRIS",
      bankCode: "QRIS",
      now: nowCreate,
    });
    trackOrderCleanup(ord.order.id, ord.booking.id);
    await paySvc.processMentoringPaymentWebhook({ trxCode: ord.order.trxCode, status: "PAID", now: nowCreate });
    const startUtc = new Date(ord.booking.scheduledStartUtc);
    await bookSvc.setMentorMeetingUrl({
      bookingId: ord.booking.id,
      mentorUserId: fx.mentorId,
      meetingUrl: "https://zoom.us/j/123456789",
      now: new Date(startUtc.getTime() - 30 * 60 * 1000),
    });
    await bookSvc.startMentorSession({
      bookingId: ord.booking.id,
      mentorUserId: fx.mentorId,
      now: startUtc,
    });
    await bookSvc.upsertMentorSessionNotes({
      bookingId: ord.booking.id,
      mentorUserId: fx.mentorId,
      sessionSummary: "Review arsitektur selesai.",
      actionItems: [{ title: "Perbaiki index DB" }],
      mentorPrivateNote: "Catatan rahasia mentor",
      publishToUser: true,
      now: startUtc,
    });
    await bookSvc.completeMentorSession({
      bookingId: ord.booking.id,
      mentorUserId: fx.mentorId,
      now: new Date(startUtc.getTime() + 55 * 60 * 1000),
    });
    return ord.booking;
  };

  const bk1 = await createCompletedBooking("09:00");
  const bk2 = await createCompletedBooking("11:00");

  // User detail must NOT expose mentorPrivateNote
  const detail = await bookSvc.getUserMentoringBookingDetail({
    bookingId: bk1.id,
    userId: fx.user1Id,
  });
  assert.equal(detail.sessionNote.sessionSummary, "Review arsitektur selesai.");
  assert.equal(detail.sessionNote.mentorPrivateNote, undefined);

  // Fast-forward past 48h dispute window for both bk1 and bk2 via syncEligibleMentoringPayouts
  const endBk1 = new Date(bk1.scheduledEndUtc);
  const endBk2 = new Date(bk2.scheduledEndUtc);
  const after48h = new Date(endBk2.getTime() + 49 * 3600 * 1000);
  await adminSvc.syncEligibleMentoringPayouts({ now: after48h });

  // Create DRAFT batch containing bk1
  const draftBatch = await adminSvc.createPayoutBatch({
    adminUserId: fx.adminId,
    mentorUserId: fx.mentorId,
    bookingIds: [bk1.id],
    notes: "Batch uji dispute",
  });
  trackBatchCleanup(draftBatch.batchId);
  assert.equal(draftBatch.status, "DRAFT");

  // Open dispute while bk1 is IN_BATCH (within 48h window) -> cancels item without DELETE
  const disp1 = await bookSvc.openMentoringDispute({
    bookingId: bk1.id,
    actorUserId: fx.user1Id,
    actorRole: "USER",
    reasonCode: "AUDIO_ISSUE",
    description: "Kendala audio",
    now: new Date(endBk1.getTime() + 2 * 3600 * 1000),
  });
  assert.equal(disp1.bookingStatus, "DISPUTED");

  const [itemRows] = await pool.execute(
    `SELECT item_status, active_booking_id FROM mentoring_payout_items WHERE booking_id = ?`,
    [bk1.id]
  );
  assert.equal(itemRows.length, 1);
  assert.equal(itemRows[0].item_status, "CANCELLED");
  assert.equal(itemRows[0].active_booking_id, null);

  // Admin rejects dispute -> bk1 back to ELIGIBLE and can enter new batch without double payout
  const resDisp1 = await adminSvc.resolveMentoringDispute({
    disputeId: disp1.disputeId,
    adminUserId: fx.adminId,
    resolution: "RESOLVED_PAYOUT_ELIGIBLE",
    resolutionNotes: "Sesi berjalan normal",
  });
  assert.equal(resDisp1.payoutStatus, "ELIGIBLE");

  const batch2 = await adminSvc.createPayoutBatch({
    adminUserId: fx.adminId,
    mentorUserId: fx.mentorId,
    bookingIds: [bk1.id],
  });
  trackBatchCleanup(batch2.batchId);
  await adminSvc.markPayoutBatchPaid({
    batchId: batch2.batchId,
    adminUserId: fx.adminId,
    transferReference: "TRF-MANDIRI-999",
  });

  // Post-PAID dispute -> RESOLVED_REFUND_FULL creates OPEN clawback adjustment, keeps payout PAID
  const disp2 = await bookSvc.openMentoringDispute({
    bookingId: bk1.id,
    actorUserId: fx.user1Id,
    actorRole: "USER",
    reasonCode: "QUALITY_ISSUE",
    description: "Materi tidak sesuai",
    now: new Date(endBk1.getTime() + 5 * 3600 * 1000),
  });
  const resDisp2 = await adminSvc.resolveMentoringDispute({
    disputeId: disp2.disputeId,
    adminUserId: fx.adminId,
    resolution: "RESOLVED_REFUND_FULL",
    resolutionNotes: "Refund & clawback",
  });
  assert.equal(resDisp2.payoutStatus, "PAID");
  assert.equal(resDisp2.refundStatus, "REQUESTED");
  assert.equal(resDisp2.adjustmentCreated, true);

  // Next DRAFT batch for bk2 automatically applies OPEN clawback adjustment (90k - 90k = 0)
  const batch3 = await adminSvc.createPayoutBatch({
    adminUserId: fx.adminId,
    mentorUserId: fx.mentorId,
    bookingIds: [bk2.id],
  });
  trackBatchCleanup(batch3.batchId);
  assert.equal(batch3.grossAmountIdr, 90000);
  assert.equal(batch3.adjustmentAmountIdr, 90000);
  assert.equal(batch3.netAmountIdr, 0);

  // Cancelling DRAFT batch3 reverts bk2 -> ELIGIBLE & adjustment -> OPEN without deleting item
  await adminSvc.cancelPayoutBatch({
    batchId: batch3.batchId,
    adminUserId: fx.adminId,
    cancelReason: "Revisi batch",
  });
  const [[adjRow]] = await pool.execute(
    `SELECT id, status FROM mentoring_payout_adjustments WHERE booking_id = ? LIMIT 1`,
    [bk1.id]
  );
  assert.equal(adjRow.status, "OPEN");

  // Settle adjustment offline cleanly
  const settled = await adminSvc.settleAdjustmentOffline({
    adjustmentId: Number(adjRow.id),
    adminUserId: fx.adminId,
    settlementReference: "OFFLINE-CLAWBACK-01",
  });
  assert.equal(settled.status, "SETTLED_OFFLINE");
});
