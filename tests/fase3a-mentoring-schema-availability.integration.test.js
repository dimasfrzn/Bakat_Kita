import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { bootServiceRuntime, createCleanupRegistry, uniqueTag } from "./helpers/service-runtime.js";

let rt;
let pool;
let cleanup;
let configSvc;
let availSvc;
let constants;
let tag;
const fx = {};

async function createUser(role, label) {
  const email = `f3a-${tag}-${label}@example.invalid`;
  const [res] = await pool.execute(
    `INSERT INTO users (email, role, status, password_hash, created_at, updated_at)
     VALUES (?, ?, 'ACTIVE', 'test-hash', NOW(), NOW())`,
    [email, role]
  );
  const id = Number(res.insertId);
  cleanup.add(`users:${label}`, `DELETE FROM users WHERE id = ?`, [id]);
  return id;
}

async function createMentor(label, verificationStatus) {
  const id = await createUser("MENTOR", label);
  await pool.execute(
    `INSERT INTO mentor_profiles (user_id, verification_status, expertise, bio, created_at, updated_at)
     VALUES (?, ?, 'Backend & Career', 'Mentor uji Fase 3A', NOW(), NOW())`,
    [id, verificationStatus]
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

  constants = await rt.loadService("@/lib/mentoring/mentoring-constants");
  configSvc = await rt.loadService("@/lib/mentoring/mentoring-config-service");
  availSvc = await rt.loadService("@/lib/mentoring/mentoring-availability-service");

  fx.verifiedMentorId = await createMentor("verified", "VERIFIED");
  fx.pendingMentorId = await createMentor("pending", "PENDING");
  fx.learnerId = await createUser("USER", "learner");
});

after(async () => {
  if (cleanup) await cleanup.run();
  if (rt) await rt.close();
});

test("Fase 3A Schema: 15 tables, ENUM corrections, and 4 default categories exist on bakat_kita_test", async () => {
  const expectedTables = [
    "mentoring_categories",
    "mentor_mentoring_settings",
    "mentor_weekly_availability",
    "mentor_availability_overrides",
    "mentor_availability_override_windows",
    "mentoring_orders",
    "mentoring_payments",
    "mentoring_bookings",
    "mentoring_unavailable_reports",
    "mentoring_session_notes",
    "mentoring_disputes",
    "mentoring_late_payments",
    "mentoring_payout_batches",
    "mentoring_payout_items",
    "mentoring_payout_adjustments",
  ];

  const [tables] = await pool.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = 'bakat_kita_test'`
  );
  const tableSet = new Set(tables.map((t) => t.TABLE_NAME));
  for (const name of expectedTables) {
    assert.ok(tableSet.has(name), `Missing table ${name}`);
  }

  const [[bookingStatusCol]] = await pool.query(
    `SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = 'bakat_kita_test' AND TABLE_NAME = 'mentoring_bookings' AND COLUMN_NAME = 'booking_status'`
  );
  assert.match(bookingStatusCol.COLUMN_TYPE, /CANCELLED_BY_ADMIN/);
  assert.match(bookingStatusCol.COLUMN_TYPE, /PAYMENT_FAILED/);
  assert.doesNotMatch(bookingStatusCol.COLUMN_TYPE, /CANCELLED_BY_MENTOR/);

  const [[payoutStatusCol]] = await pool.query(
    `SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = 'bakat_kita_test' AND TABLE_NAME = 'mentoring_bookings' AND COLUMN_NAME = 'payout_status'`
  );
  assert.match(payoutStatusCol.COLUMN_TYPE, /PENDING_VERIFICATION/);

  const [paymentIdx] = await pool.query(
    `SHOW INDEX FROM mentoring_payments WHERE Key_name = 'uq_mentoring_payment_order'`
  );
  assert.equal(paymentIdx.length, 1);

  const [payoutItemIdx] = await pool.query(
    `SHOW INDEX FROM mentoring_payout_items WHERE Key_name = 'uq_active_payout_item_booking'`
  );
  assert.equal(payoutItemIdx.length, 1);

  const categories = await configSvc.listMentoringCategories({ activeOnly: true });
  const codes = new Set(categories.map((c) => c.code));
  for (const code of ["CAREER_CONSULTATION", "PROJECT_MENTORING", "HUMAN_CV_REVIEW", "INTERVIEW_PREP"]) {
    assert.ok(codes.has(code), `Missing seeded category ${code}`);
  }
  for (const c of categories) {
    assert.equal(c.priceIdr, c.mentorFeeIdr + c.platformFeeIdr);
  }
});

test("Fase 3A Config: verified mentor opt-in works and pending mentor is rejected", async () => {
  await assert.rejects(
    () =>
      configSvc.upsertMentorMentoringSettings(fx.pendingMentorId, {
        isMentoringEnabled: true,
        maxSessionsPerDay: 3,
        acceptedCategories: ["CAREER_CONSULTATION"],
      }),
    (err) => err.statusCode === 403 && err.code === "MENTOR_NOT_VERIFIED"
  );

  await assert.rejects(
    () =>
      configSvc.upsertMentorMentoringSettings(fx.verifiedMentorId, {
        isMentoringEnabled: true,
        maxSessionsPerDay: 3,
        acceptedCategories: ["NON_EXISTENT_CAT"],
      }),
    (err) => err.statusCode === 400 && err.code === "INVALID_CATEGORY_CODE"
  );

  cleanup.add(
    "mentor_mentoring_settings",
    `DELETE FROM mentor_mentoring_settings WHERE mentor_user_id = ?`,
    [fx.verifiedMentorId]
  );

  const saved = await configSvc.upsertMentorMentoringSettings(fx.verifiedMentorId, {
    isMentoringEnabled: true,
    maxSessionsPerDay: 2,
    acceptedCategories: ["CAREER_CONSULTATION", "PROJECT_MENTORING"],
  });
  assert.equal(saved.isMentoringEnabled, true);
  assert.equal(saved.maxSessionsPerDay, 2);
  assert.deepEqual(saved.acceptedCategories, ["CAREER_CONSULTATION", "PROJECT_MENTORING"]);

  const careerMentors = await configSvc.listVerifiedMentoringMentors({
    categoryCode: "CAREER_CONSULTATION",
  });
  assert.ok(careerMentors.some((m) => m.mentorUserId === fx.verifiedMentorId));
  assert.ok(!careerMentors.some((m) => m.mentorUserId === fx.pendingMentorId));

  const cvMentors = await configSvc.listVerifiedMentoringMentors({
    categoryCode: "HUMAN_CV_REVIEW",
  });
  assert.ok(!cvMentors.some((m) => m.mentorUserId === fx.verifiedMentorId));
});

test("Fase 3A Availability: weekly rules, CLOSED/CUSTOM_WINDOWS overrides, overlap guard, and booking slot blocking", async () => {
  // Reject overlapping weekly windows
  await assert.rejects(
    () =>
      availSvc.replaceMentorWeeklyAvailability(fx.verifiedMentorId, [
        { dayOfWeek: 1, startTimeWib: "09:00", endTimeWib: "11:00" },
        { dayOfWeek: 1, startTimeWib: "10:30", endTimeWib: "12:00" },
      ]),
    (err) => err.statusCode === 400 && err.code === "OVERLAPPING_TIME_WINDOWS"
  );

  cleanup.add(
    "mentor_weekly_availability",
    `DELETE FROM mentor_weekly_availability WHERE mentor_user_id = ?`,
    [fx.verifiedMentorId]
  );

  // Set Monday (dayOfWeek = 1) 09:00-12:00 WIB
  await availSvc.replaceMentorWeeklyAvailability(fx.verifiedMentorId, [
    { dayOfWeek: 1, startTimeWib: "09:00", endTimeWib: "12:00" },
  ]);

  // 2030-01-07 is a Monday
  const mondayDate = "2030-01-07";
  const fixedNow = new Date("2030-01-01T00:00:00Z");

  const weeklyRes = await availSvc.getMentorAvailableSlots({
    mentorUserId: fx.verifiedMentorId,
    dateWib: mondayDate,
    categoryCode: "CAREER_CONSULTATION",
    now: fixedNow,
  });
  assert.equal(weeklyRes.slots.length, 3);
  assert.deepEqual(
    weeklyRes.slots.map((s) => `${s.startTimeWib}-${s.endTimeWib}`),
    ["09:00-10:00", "10:00-11:00", "11:00-12:00"]
  );

  // CLOSED override removes all slots
  cleanup.add(
    "mentor_availability_overrides",
    `DELETE FROM mentor_availability_overrides WHERE mentor_user_id = ?`,
    [fx.verifiedMentorId]
  );
  await availSvc.upsertMentorAvailabilityOverride(fx.verifiedMentorId, {
    overrideDateWib: mondayDate,
    overrideMode: "CLOSED",
    reason: "Cuti",
  });
  const closedRes = await availSvc.getMentorAvailableSlots({
    mentorUserId: fx.verifiedMentorId,
    dateWib: mondayDate,
    categoryCode: "CAREER_CONSULTATION",
    now: fixedNow,
  });
  assert.equal(closedRes.slots.length, 0);

  // CUSTOM_WINDOWS multi-window override replaces weekly schedule
  await availSvc.upsertMentorAvailabilityOverride(fx.verifiedMentorId, {
    overrideDateWib: mondayDate,
    overrideMode: "CUSTOM_WINDOWS",
    reason: "Jadwal khusus pagi & malam",
    windows: [
      { startTimeWib: "08:00", endTimeWib: "10:00" },
      { startTimeWib: "19:00", endTimeWib: "21:00" },
    ],
  });
  const customRes = await availSvc.getMentorAvailableSlots({
    mentorUserId: fx.verifiedMentorId,
    dateWib: mondayDate,
    categoryCode: "CAREER_CONSULTATION",
    now: fixedNow,
  });
  assert.deepEqual(
    customRes.slots.map((s) => `${s.startTimeWib}-${s.endTimeWib}`),
    ["08:00-09:00", "09:00-10:00", "19:00-20:00", "20:00-21:00"]
  );

  // Insert 1 CONFIRMED booking (08:00-09:00 WIB) and 1 PAYMENT_FAILED booking (09:00-10:00 WIB)
  const cat = await configSvc.getMentoringCategory("CAREER_CONSULTATION");
  const insertOrderAndBooking = async (suffix, orderStatus, bookingStatus, startTime, endTime, expiresAt) => {
    const trxCode = `TRX-${tag}-${suffix}`;
    const [oRes] = await pool.execute(
      `INSERT INTO mentoring_orders
         (trx_code, user_id, category_id, mentor_user_id, amount_idr, payment_method, bank_code, status, expires_at)
       VALUES (?, ?, ?, ?, ?, 'QRIS', 'QRIS', ?, ?)`,
      [trxCode, fx.learnerId, cat.id, fx.verifiedMentorId, cat.priceIdr, orderStatus, constants.utcDateToMysqlDatetime(expiresAt)]
    );
    const orderId = Number(oRes.insertId);
    cleanup.add(`order:${suffix}`, `DELETE FROM mentoring_orders WHERE id = ?`, [orderId]);
    const [bRes] = await pool.execute(
      `INSERT INTO mentoring_bookings
         (booking_code, order_id, category_id, user_id, mentor_user_id, scheduled_start_utc, scheduled_end_utc,
          price_idr, mentor_fee_idr, platform_fee_idr, booking_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        `BK-${tag}-${suffix}`,
        orderId,
        cat.id,
        fx.learnerId,
        fx.verifiedMentorId,
        constants.utcDateToMysqlDatetime(constants.wibDateTimeToUtcDate(mondayDate, startTime)),
        constants.utcDateToMysqlDatetime(constants.wibDateTimeToUtcDate(mondayDate, endTime)),
        cat.priceIdr,
        cat.mentorFeeIdr,
        cat.platformFeeIdr,
        bookingStatus,
      ]
    );
    cleanup.add(`booking:${suffix}`, `DELETE FROM mentoring_bookings WHERE id = ?`, [Number(bRes.insertId)]);
  };

  await insertOrderAndBooking("conf", "PAID", "CONFIRMED", "08:00", "09:00", new Date("2030-01-01T00:15:00Z"));
  await insertOrderAndBooking("fail", "FAILED", "PAYMENT_FAILED", "09:00", "10:00", new Date("2030-01-01T00:15:00Z"));
  await insertOrderAndBooking("exp", "PENDING", "PENDING_PAYMENT", "19:00", "20:00", new Date("2029-12-31T23:59:00Z"));

  const afterBookingRes = await availSvc.getMentorAvailableSlots({
    mentorUserId: fx.verifiedMentorId,
    dateWib: mondayDate,
    categoryCode: "CAREER_CONSULTATION",
    now: fixedNow,
  });
  // 08:00-09:00 blocked by CONFIRMED; 09:00-10:00 free (PAYMENT_FAILED); 19:00-20:00 free (expired PENDING_PAYMENT); 20:00-21:00 free
  assert.deepEqual(
    afterBookingRes.slots.map((s) => `${s.startTimeWib}-${s.endTimeWib}`),
    ["09:00-10:00", "19:00-20:00", "20:00-21:00"]
  );

  // Add second active booking (PENDING_PAYMENT with future expires_at) -> hits maxSessionsPerDay = 2
  await insertOrderAndBooking("pend", "PENDING", "PENDING_PAYMENT", "19:00", "20:00", new Date("2030-01-01T00:15:00Z"));
  const limitRes = await availSvc.getMentorAvailableSlots({
    mentorUserId: fx.verifiedMentorId,
    dateWib: mondayDate,
    categoryCode: "CAREER_CONSULTATION",
    now: fixedNow,
  });
  assert.equal(limitRes.dailyLimitReached, true);
  assert.equal(limitRes.slots.length, 0);
});
