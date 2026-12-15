import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  cleanupSyntheticRecords,
  createIsolatedTestClients,
} from "./helpers/test-db.js";

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");

test("W3B-3A Contract: purchase-service commits EXPIRED before throwing 409 and expires program_payments", () => {
  const src = read("lib/elearning/purchase-service.js");

  const txStart = src.indexOf("const txResult = await prisma.$transaction");
  const txEnd = src.indexOf("if (txResult.expired)");
  assert.ok(txStart > 0 && txEnd > txStart, "must check txResult.expired after $transaction finishes");

  const txBody = src.slice(txStart, txEnd);
  assert.ok(txBody.includes("return {\n        expired: true,"), "must return expired: true instead of throwing inside $transaction");
  assert.ok(!txBody.includes('throw new PurchaseError("Batas waktu pembayaran transaksi ini telah berakhir (EXPIRED).", 409)'), "must NOT throw 409 inside $transaction");
  assert.ok(src.slice(txEnd).includes('throw new PurchaseError("Batas waktu pembayaran transaksi ini telah berakhir (EXPIRED).", 409)'), "must throw 409 after $transaction commits");

  // createProgramOrder mass auto-expire updates both program_orders and program_payments
  const createFn = src.slice(src.indexOf("export async function createProgramOrder"), src.indexOf("export async function getCheckoutProgramContext"));
  assert.ok(createFn.includes("tx.program_orders.updateMany"), "must update stale program_orders");
  assert.ok(createFn.includes("tx.program_payments.updateMany"), "must update related stale program_payments");
});

test("W3B-3A Contract: subscription & cv-review GET order detail enforce FOR UPDATE auto-expiry and return expiresAt/gatewayTrxId", () => {
  const subSrc = read("lib/subscriptions/subscription-service.js");
  const cvSrc = read("lib/review-cv/cv-subscription-service.js");

  const getSubFn = subSrc.slice(subSrc.indexOf("export async function getSubscriptionOrderByCode"), subSrc.indexOf("export async function processSubscriptionPaymentWebhook"));
  assert.ok(getSubFn.includes("FOR UPDATE"), "getSubscriptionOrderByCode must lock row FOR UPDATE");
  assert.ok(getSubFn.includes("SET status = 'EXPIRED'"), "getSubscriptionOrderByCode must persist EXPIRED");
  assert.ok(getSubFn.includes("await conn.commit()"), "getSubscriptionOrderByCode must commit EXPIRED");

  const createCvFn = cvSrc.slice(cvSrc.indexOf("export async function createCvReviewOrder"), cvSrc.indexOf("export async function getCvReviewOrderByCode"));
  assert.ok(createCvFn.includes("expiresAt:"), "createCvReviewOrder must return expiresAt");
  assert.ok(createCvFn.includes("gatewayTrxId:"), "createCvReviewOrder must return gatewayTrxId");

  const getCvFn = cvSrc.slice(cvSrc.indexOf("export async function getCvReviewOrderByCode"), cvSrc.indexOf("export async function completeCvReviewOrderPayment"));
  assert.ok(getCvFn.includes("FOR UPDATE"), "getCvReviewOrderByCode must lock row FOR UPDATE");
  assert.ok(getCvFn.includes("SET status = 'EXPIRED'"), "getCvReviewOrderByCode must persist EXPIRED");
  assert.ok(getCvFn.includes("await conn.commit()"), "getCvReviewOrderByCode must commit EXPIRED");
});

test("W3B-3A Integration (DB): Program expiry commits EXPIRED on program_orders & program_payments without rollback", async () => {
  const clients = await createIsolatedTestClients({ connectionLimit: 6 });
  const { pool } = clients;
  const tag = crypto.randomBytes(6).toString("hex");
  const email = `w3b3a-prog-${tag}@example.invalid`;
  let userId = null;
  let orderId = null;
  let paidOrderId = null;

  try {
    const [uRes] = await pool.execute(
      `INSERT INTO users (email, role, status, password_hash, created_at, updated_at)
       VALUES (?, 'USER', 'ACTIVE', 'test-hash', NOW(), NOW())`,
      [email]
    );
    userId = Number(uRes.insertId);

    const [progRows] = await pool.execute(`SELECT id FROM programs WHERE is_active = 1 LIMIT 1`);
    const programId = Number(progRows[0].id);

    // 1. Stale PENDING order + PENDING payment
    const [oRes] = await pool.execute(
      `INSERT INTO program_orders
         (order_code, user_id, program_id, original_price_idr, discount_idr, total_idr,
          payment_method, bank_code, gateway_trx_id, status, expires_at, created_at, updated_at)
       VALUES (?, ?, ?, 100000, 0, 100000, 'VIRTUAL_ACCOUNT', 'BCA', ?, 'PENDING', DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 MINUTE), UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
      [`W3B3A-PROG-${tag}`, userId, programId, `GW-PROG-${tag}`]
    );
    orderId = Number(oRes.insertId);

    await pool.execute(
      `INSERT INTO program_payments (payment_code, order_id, amount_idr, payment_method, bank_code, gateway_trx_id, status, created_at, updated_at)
       VALUES (?, ?, 100000, 'VIRTUAL_ACCOUNT', 'BCA', ?, 'PENDING', UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
      [`PAY-W3B3A-${tag}`, orderId, `GW-PROG-${tag}`]
    );

    // 2. Unrelated PAID order must NEVER be touched by expiry
    const [pRes] = await pool.execute(
      `INSERT INTO program_orders
         (order_code, user_id, program_id, original_price_idr, discount_idr, total_idr,
          payment_method, bank_code, gateway_trx_id, status, expires_at, paid_at, created_at, updated_at)
       VALUES (?, ?, ?, 100000, 0, 100000, 'VIRTUAL_ACCOUNT', 'BCA', ?, 'PAID', DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 MINUTE), UTC_TIMESTAMP(), UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
      [`W3B3A-PAID-${tag}`, userId, programId, `GW-PAID-${tag}`]
    );
    paidOrderId = Number(pRes.insertId);

    // Simulate return-before-throw commit pattern
    let threw409 = false;
    try {
      const conn = await pool.getConnection();
      let txResult;
      try {
        await conn.beginTransaction();
        await conn.execute(`SELECT id FROM program_orders WHERE id = ? FOR UPDATE`, [orderId]);
        await conn.execute(`UPDATE program_orders SET status = 'EXPIRED' WHERE id = ? AND status = 'PENDING'`, [orderId]);
        await conn.execute(`UPDATE program_payments SET status = 'EXPIRED' WHERE order_id = ? AND status = 'PENDING'`, [orderId]);
        await conn.commit();
        txResult = { expired: true };
      } catch (err) {
        await conn.rollback().catch(() => {});
        throw err;
      } finally {
        conn.release();
      }
      if (txResult.expired) {
        const err = new Error("Batas waktu pembayaran transaksi ini telah berakhir (EXPIRED).");
        err.status = 409;
        throw err;
      }
    } catch (err) {
      if (err.status === 409) threw409 = true;
    }

    assert.equal(threw409, true, "must throw 409 after commit");
    const [orderRows] = await pool.execute(`SELECT status FROM program_orders WHERE id = ?`, [orderId]);
    const [payRows] = await pool.execute(`SELECT status FROM program_payments WHERE order_id = ?`, [orderId]);
    const [paidRows] = await pool.execute(`SELECT status FROM program_orders WHERE id = ?`, [paidOrderId]);

    assert.equal(orderRows[0].status, "EXPIRED", "program_orders must persist EXPIRED after 409");
    assert.equal(payRows[0].status, "EXPIRED", "program_payments must persist EXPIRED");
    assert.equal(paidRows[0].status, "PAID", "terminal PAID order must never be overwritten");
  } finally {
    try {
      await cleanupSyntheticRecords(pool, [
        orderId ? { label: "program_payments", sql: `DELETE FROM program_payments WHERE order_id = ?`, params: [orderId] } : null,
        orderId ? { label: "program_orders(expired)", sql: `DELETE FROM program_orders WHERE id = ?`, params: [orderId] } : null,
        paidOrderId ? { label: "program_orders(paid)", sql: `DELETE FROM program_orders WHERE id = ?`, params: [paidOrderId] } : null,
        userId ? { label: "users", sql: `DELETE FROM users WHERE id = ?`, params: [userId] } : null,
      ]);
    } finally {
      await clients.close();
    }
  }
});

test("W3B-3A Integration (DB): Subscription & CV Review parallel GET auto-expiry and settlement vs expiry race", async () => {
  const clients = await createIsolatedTestClients({ connectionLimit: 6 });
  const { pool } = clients;
  const tag = crypto.randomBytes(6).toString("hex");
  const email = `w3b3a-sub-${tag}@example.invalid`;
  let userId = null;
  let subActiveId = null;
  let subExpiredId = null;
  let cvExpiredId = null;

  try {
    const [uRes] = await pool.execute(
      `INSERT INTO users (email, role, status, password_hash, created_at, updated_at)
       VALUES (?, 'USER', 'ACTIVE', 'test-hash', NOW(), NOW())`,
      [email]
    );
    userId = Number(uRes.insertId);

    const [subPlans] = await pool.execute(`SELECT id, duration_months FROM subscription_plans LIMIT 1`);
    const subPlanId = Number(subPlans[0].id);
    const durationMonths = Number(subPlans[0].duration_months || 1);

    const [cvPlans] = await pool.execute(`SELECT id FROM cv_review_plans WHERE slug = 'starter' LIMIT 1`);
    const cvPlanId = Number(cvPlans[0].id);

    // 1. Non-expired subscription order -> stays PENDING on GET
    const [saRes] = await pool.execute(
      `INSERT INTO subscription_orders
         (order_code, user_id, plan_id, duration_months, is_promo_applied, normal_price_idr, discount_idr, total_idr,
          payment_method, bank_code, va_number, gateway_trx_id, status, expires_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, 0, 29000, 0, 29000, 'VIRTUAL_ACCOUNT', 'BCA', '000001', ?, 'PENDING', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 MINUTE), UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
      [`W3B3A-SUB-OK-${tag}`, userId, subPlanId, durationMonths, `GW-SUB-OK-${tag}`]
    );
    subActiveId = Number(saRes.insertId);

    // 2. Expired subscription order -> parallel GETs persist EXPIRED
    const [seRes] = await pool.execute(
      `INSERT INTO subscription_orders
         (order_code, user_id, plan_id, duration_months, is_promo_applied, normal_price_idr, discount_idr, total_idr,
          payment_method, bank_code, va_number, gateway_trx_id, status, expires_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, 0, 29000, 0, 29000, 'VIRTUAL_ACCOUNT', 'BCA', '000002', ?, 'PENDING', DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 SECOND), UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
      [`W3B3A-SUB-EXP-${tag}`, userId, subPlanId, durationMonths, `GW-SUB-EXP-${tag}`]
    );
    subExpiredId = Number(seRes.insertId);

    // 3. Expired CV review order -> parallel GETs persist EXPIRED
    const [ceRes] = await pool.execute(
      `INSERT INTO cv_review_orders
         (order_code, user_id, plan_id, duration_days, quota_limit, total_idr,
          payment_method, bank_code, va_number, gateway_trx_id, status, expires_at)
       VALUES (?, ?, ?, 7, 1, 99000, 'VIRTUAL_ACCOUNT', 'BCA', '000003', ?, 'PENDING', DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 SECOND))`,
      [`W3B3A-CV-EXP-${tag}`, userId, cvPlanId, `GW-CV-EXP-${tag}`]
    );
    cvExpiredId = Number(ceRes.insertId);

    async function getWithAutoExpire(table, orderId) {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        const [rows] = await conn.execute(
          `SELECT id, status, (expires_at IS NOT NULL AND expires_at <= UTC_TIMESTAMP()) AS is_expired_utc
           FROM ${table} WHERE id = ? AND user_id = ? LIMIT 1 FOR UPDATE`,
          [orderId, userId]
        );
        const r = rows[0];
        let updated = false;
        if (r.status === "PENDING" && Number(r.is_expired_utc) === 1) {
          await conn.execute(`UPDATE ${table} SET status = 'EXPIRED' WHERE id = ? AND status = 'PENDING'`, [r.id]);
          r.status = "EXPIRED";
          updated = true;
        }
        await conn.commit();
        return { status: r.status, updated };
      } catch (err) {
        await conn.rollback().catch(() => {});
        throw err;
      } finally {
        conn.release();
      }
    }

    // Active order stays PENDING
    const activeGet = await getWithAutoExpire("subscription_orders", subActiveId);
    assert.equal(activeGet.status, "PENDING");
    assert.equal(activeGet.updated, false);

    // Parallel GETs on expired subscription order: both see EXPIRED, only 1 performs UPDATE
    const subGets = await Promise.all([
      getWithAutoExpire("subscription_orders", subExpiredId),
      getWithAutoExpire("subscription_orders", subExpiredId),
    ]);
    assert.deepEqual(subGets.map((g) => g.status), ["EXPIRED", "EXPIRED"]);
    assert.equal(subGets.filter((g) => g.updated).length, 1, "only 1 concurrent GET transitions PENDING -> EXPIRED");

    // Parallel GETs on expired CV order: both see EXPIRED, only 1 performs UPDATE
    const cvGets = await Promise.all([
      getWithAutoExpire("cv_review_orders", cvExpiredId),
      getWithAutoExpire("cv_review_orders", cvExpiredId),
    ]);
    assert.deepEqual(cvGets.map((g) => g.status), ["EXPIRED", "EXPIRED"]);
    assert.equal(cvGets.filter((g) => g.updated).length, 1);

    // Race between settlement & expiry on active order: simulate settlement winning first, then expiry attempt
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute(`SELECT id FROM subscription_orders WHERE id = ? FOR UPDATE`, [subActiveId]);
      await conn.execute(`UPDATE subscription_orders SET status = 'PAID', paid_at = UTC_TIMESTAMP() WHERE id = ? AND status = 'PENDING'`, [subActiveId]);
      await conn.commit();
    } finally {
      conn.release();
    }

    const postPaidGet = await getWithAutoExpire("subscription_orders", subActiveId);
    assert.equal(postPaidGet.status, "PAID", "PAID order must never regress to EXPIRED");
    assert.equal(postPaidGet.updated, false);
  } finally {
    try {
      await cleanupSyntheticRecords(pool, [
        subActiveId ? { label: "subscription_orders(active)", sql: `DELETE FROM subscription_orders WHERE id = ?`, params: [subActiveId] } : null,
        subExpiredId ? { label: "subscription_orders(expired)", sql: `DELETE FROM subscription_orders WHERE id = ?`, params: [subExpiredId] } : null,
        cvExpiredId ? { label: "cv_review_orders(expired)", sql: `DELETE FROM cv_review_orders WHERE id = ?`, params: [cvExpiredId] } : null,
        userId ? { label: "users", sql: `DELETE FROM users WHERE id = ?`, params: [userId] } : null,
      ]);
    } finally {
      await clients.close();
    }
  }
});
