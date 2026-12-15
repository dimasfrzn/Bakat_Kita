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
  const email = `f3bc-${tag}-${label}@example.invalid`;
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
     VALUES (?, 'VERIFIED', 'Concurrency Mentor', 'Mentor uji concurrency', NOW(), NOW())`,
    [id]
  );
  cleanup.add(`mentor_profiles:${label}`, `DELETE FROM mentor_profiles WHERE user_id = ?`, [id]);
  return id;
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

  cleanup.add("mms", `DELETE FROM mentor_mentoring_settings WHERE mentor_user_id = ?`, [fx.mentorId]);
  await configSvc.upsertMentorMentoringSettings(fx.mentorId, {
    isMentoringEnabled: true,
    maxSessionsPerDay: 5,
    acceptedCategories: ["CAREER_CONSULTATION"],
  });

  cleanup.add("mwa", `DELETE FROM mentor_weekly_availability WHERE mentor_user_id = ?`, [fx.mentorId]);
  await availSvc.replaceMentorWeeklyAvailability(fx.mentorId, [
    { dayOfWeek: 3, startTimeWib: "09:00", endTimeWib: "12:00" }, // Wednesday
  ]);
});

after(async () => {
  if (cleanup) await cleanup.run();
  if (rt) await rt.close();
});

test("Fase 3B Concurrency: Parallel double-booking on identical slot allows exactly 1 winner", async () => {
  const dateWib = "2030-03-06"; // Wednesday
  const nowCreate = new Date("2030-03-01T00:00:00Z");

  const results = await Promise.allSettled([
    paySvc.createMentoringOrderAndBooking({
      userId: fx.user1Id,
      categoryCode: "CAREER_CONSULTATION",
      mentorUserId: fx.mentorId,
      dateWib,
      startTimeWib: "09:00",
      paymentMethod: "QRIS",
      bankCode: "QRIS",
      now: nowCreate,
    }),
    paySvc.createMentoringOrderAndBooking({
      userId: fx.user2Id,
      categoryCode: "CAREER_CONSULTATION",
      mentorUserId: fx.mentorId,
      dateWib,
      startTimeWib: "09:00",
      paymentMethod: "VIRTUAL_ACCOUNT",
      bankCode: "BCA",
      now: nowCreate,
    }),
  ]);

  const fulfilled = results.filter((r) => r.status === "fulfilled");
  const rejected = results.filter((r) => r.status === "rejected");
  for (const f of fulfilled) {
    const winner = f.value;
    cleanup.add(`o:${winner.order.id}`, `DELETE FROM mentoring_orders WHERE id = ?`, [winner.order.id]);
    cleanup.add(`p:${winner.order.id}`, `DELETE FROM mentoring_payments WHERE order_id = ?`, [winner.order.id]);
    cleanup.add(`b:${winner.booking.id}`, `DELETE FROM mentoring_bookings WHERE id = ?`, [winner.booking.id]);
  }
  assert.equal(fulfilled.length, 1);
  assert.equal(rejected.length, 1);
  assert.equal(
    rejected[0].reason?.statusCode,
    409,
    `Unexpected rejection: ${rejected[0].reason?.stack || rejected[0].reason}`
  );
});

test("Fase 3B Concurrency: Parallel webhook vs lazy-expiry keeps order, payment, and booking synchronized", async () => {
  const dateWib = "2030-03-06";
  const nowCreate = new Date("2030-03-01T01:00:00Z");
  const created = await paySvc.createMentoringOrderAndBooking({
    userId: fx.user1Id,
    categoryCode: "CAREER_CONSULTATION",
    mentorUserId: fx.mentorId,
    dateWib,
    startTimeWib: "10:00",
    paymentMethod: "QRIS",
    bankCode: "GOPAY",
    now: nowCreate,
  });
  cleanup.add(`o:${created.order.id}`, `DELETE FROM mentoring_orders WHERE id = ?`, [created.order.id]);
  cleanup.add(`p:${created.order.id}`, `DELETE FROM mentoring_payments WHERE order_id = ?`, [created.order.id]);
  cleanup.add(`b:${created.booking.id}`, `DELETE FROM mentoring_bookings WHERE id = ?`, [created.booking.id]);
  cleanup.add(`lp:${created.order.id}`, `DELETE FROM mentoring_late_payments WHERE order_id = ?`, [created.order.id]);

  // Exactly past expiry (15m01s)
  const atExpiry = new Date(nowCreate.getTime() + 15 * 60 * 1000 + 1000);
  await Promise.allSettled([
    paySvc.processMentoringPaymentWebhook({
      trxCode: created.order.trxCode,
      status: "PAID",
      now: atExpiry,
    }),
    paySvc.getMentoringOrderStatus({
      orderId: created.order.id,
      userId: fx.user1Id,
      now: atExpiry,
    }),
  ]);

  const [[oRow]] = await pool.execute(`SELECT status FROM mentoring_orders WHERE id = ?`, [created.order.id]);
  const [[pRow]] = await pool.execute(`SELECT status FROM mentoring_payments WHERE order_id = ?`, [created.order.id]);
  const [[bRow]] = await pool.execute(`SELECT booking_status FROM mentoring_bookings WHERE id = ?`, [created.booking.id]);

  assert.equal(oRow.status, "EXPIRED");
  assert.equal(pRow.status, "EXPIRED");
  assert.equal(bRow.booking_status, "EXPIRED_UNPAID");
});

test("Fase 3B Concurrency: Parallel payout batch creation for same ELIGIBLE booking allows only 1 batch", async () => {
  const dateWib = "2030-03-06";
  const nowCreate = new Date("2030-03-01T02:00:00Z");
  const created = await paySvc.createMentoringOrderAndBooking({
    userId: fx.user2Id,
    categoryCode: "CAREER_CONSULTATION",
    mentorUserId: fx.mentorId,
    dateWib,
    startTimeWib: "11:00",
    paymentMethod: "QRIS",
    bankCode: "DANA",
    now: nowCreate,
  });
  cleanup.add(`o:${created.order.id}`, `DELETE FROM mentoring_orders WHERE id = ?`, [created.order.id]);
  cleanup.add(`p:${created.order.id}`, `DELETE FROM mentoring_payments WHERE order_id = ?`, [created.order.id]);
  cleanup.add(`b:${created.booking.id}`, `DELETE FROM mentoring_bookings WHERE id = ?`, [created.booking.id]);

  await paySvc.processMentoringPaymentWebhook({ trxCode: created.order.trxCode, status: "PAID", now: nowCreate });
  const startUtc = new Date(created.booking.scheduledStartUtc);
  await bookSvc.setMentorMeetingUrl({
    bookingId: created.booking.id,
    mentorUserId: fx.mentorId,
    meetingUrl: "https://meet.google.com/xyz-1234-abc",
    now: new Date(startUtc.getTime() - 20 * 60 * 1000),
  });
  await bookSvc.startMentorSession({ bookingId: created.booking.id, mentorUserId: fx.mentorId, now: startUtc });
  await bookSvc.completeMentorSession({
    bookingId: created.booking.id,
    mentorUserId: fx.mentorId,
    now: new Date(startUtc.getTime() + 50 * 60 * 1000),
  });

  const endUtc = new Date(created.booking.scheduledEndUtc);
  await adminSvc.syncEligibleMentoringPayouts({ now: new Date(endUtc.getTime() + 49 * 3600 * 1000) });

  const results = await Promise.allSettled([
    adminSvc.createPayoutBatch({
      adminUserId: fx.adminId,
      mentorUserId: fx.mentorId,
      bookingIds: [created.booking.id],
    }),
    adminSvc.createPayoutBatch({
      adminUserId: fx.adminId,
      mentorUserId: fx.mentorId,
      bookingIds: [created.booking.id],
    }),
  ]);

  const fulfilled = results.filter((r) => r.status === "fulfilled");
  const rejected = results.filter((r) => r.status === "rejected");
  assert.equal(fulfilled.length, 1);
  assert.equal(rejected.length, 1);
  assert.equal(rejected[0].reason.statusCode, 409);

  cleanup.add(
    `pb:${fulfilled[0].value.batchId}`,
    `DELETE FROM mentoring_payout_batches WHERE id = ?`,
    [fulfilled[0].value.batchId]
  );
  cleanup.add(
    `pi:${created.booking.id}`,
    `DELETE FROM mentoring_payout_items WHERE booking_id = ?`,
    [created.booking.id]
  );
});
