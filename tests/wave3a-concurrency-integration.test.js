import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import {
  assertValidTestDbName,
  cleanupSyntheticRecords,
  createIsolatedTestClients,
} from "./helpers/test-db.js";

test("QA-1 Preflight: test DB guard rejects empty/active/non-allowlisted DB and verifies dual mysql2 + Prisma connection", async () => {
  assert.throws(() => assertValidTestDbName(""), /TEST_DB_NAME is required/);
  assert.throws(() => assertValidTestDbName("bakat_kita"), /active database/);
  assert.throws(() => assertValidTestDbName("random_test"), /ALLOWED_TEST_DBS/);
  assert.equal(assertValidTestDbName("bakat_kita_test"), "bakat_kita_test");

  const clients = await createIsolatedTestClients({ connectionLimit: 2 });
  try {
    const [mysqlRows] = await clients.pool.execute("SELECT DATABASE() AS db");
    const prismaRows = await clients.prisma.$queryRawUnsafe("SELECT DATABASE() AS db");
    assert.equal(mysqlRows[0].db, "bakat_kita_test");
    assert.equal(prismaRows[0].db, "bakat_kita_test");
    assert.notEqual(mysqlRows[0].db, "bakat_kita");
  } finally {
    await clients.close();
  }
});

test("W3A Concurrency: CV Review AI atomic quota reservation & single refund", async () => {
  const clients = await createIsolatedTestClients({ connectionLimit: 5 });
  const { pool } = clients;
  const uidTag = crypto.randomBytes(6).toString("hex");
  const email = `w3a-cv-test-${uidTag}@example.invalid`;
  let userId = null;
  let orderId = null;
  let subId = null;

  try {
    const [uRes] = await pool.execute(
      `INSERT INTO users (email, role, status, password_hash, created_at, updated_at)
       VALUES (?, 'USER', 'ACTIVE', 'test-hash', NOW(), NOW())`,
      [email]
    );
    userId = Number(uRes.insertId);

    const [planRows] = await pool.execute(`SELECT id FROM cv_review_plans WHERE slug = 'starter' LIMIT 1`);
    const planId = Number(planRows[0].id);

    const [oRes] = await pool.execute(
      `INSERT INTO cv_review_orders
         (order_code, user_id, plan_id, duration_days, quota_limit, total_idr,
          payment_method, bank_code, va_number, qris_payload, gateway_trx_id, status, expires_at)
       VALUES (?, ?, ?, 7, 1, 99000, 'VIRTUAL_ACCOUNT', 'BCA', '000000', NULL, ?, 'PAID', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 24 HOUR))`,
      [`W3A-TEST-${uidTag}`, userId, planId, `GW-${uidTag}`]
    );
    orderId = Number(oRes.insertId);

    const [sRes] = await pool.execute(
      `INSERT INTO cv_review_subscriptions
         (user_id, plan_id, order_id, quota_total, quota_used, status, starts_at, expires_at, created_at)
       VALUES (?, ?, ?, 1, 0, 'ACTIVE', UTC_TIMESTAMP(), DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 DAY), UTC_TIMESTAMP())`,
      [userId, planId, orderId]
    );
    subId = Number(sRes.insertId);

    async function reserveQuotaOnce() {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        const [rows] = await conn.execute(
          `SELECT s.id, s.quota_total, s.quota_used
           FROM cv_review_subscriptions s
           JOIN cv_review_plans p ON p.id = s.plan_id
           WHERE s.user_id = ?
             AND s.status = 'ACTIVE'
             AND s.expires_at > UTC_TIMESTAMP()
             AND (s.quota_total IS NULL OR s.quota_used < s.quota_total)
           ORDER BY s.created_at DESC, s.id DESC
           LIMIT 1
           FOR UPDATE`,
          [userId]
        );
        if (!rows[0]) {
          await conn.rollback();
          return { ok: false, code: "NO_ACTIVE_CV_SUBSCRIPTION" };
        }
        await conn.execute(
          `UPDATE cv_review_subscriptions SET quota_used = quota_used + 1 WHERE id = ?`,
          [rows[0].id]
        );
        await conn.commit();
        return { ok: true, subId: Number(rows[0].id) };
      } catch (err) {
        await conn.rollback().catch(() => {});
        throw err;
      } finally {
        conn.release();
      }
    }

    // 2 parallel reservations when quota_total = 1, quota_used = 0
    const results = await Promise.all([reserveQuotaOnce(), reserveQuotaOnce()]);
    const successes = results.filter((r) => r.ok);
    const rejections = results.filter((r) => !r.ok);

    assert.equal(successes.length, 1, "only 1 parallel reservation may succeed");
    assert.equal(rejections.length, 1, "second parallel reservation must be rejected");
    assert.equal(rejections[0].code, "NO_ACTIVE_CV_SUBSCRIPTION");

    const [afterReserve] = await pool.execute(
      `SELECT quota_used FROM cv_review_subscriptions WHERE id = ?`,
      [subId]
    );
    assert.equal(Number(afterReserve[0].quota_used), 1, "quota_used must be exactly 1");

    // Simulate single refund on provider/DB failure
    await pool.execute(
      `UPDATE cv_review_subscriptions SET quota_used = GREATEST(0, quota_used - 1) WHERE id = ?`,
      [subId]
    );
    const [afterRefund] = await pool.execute(
      `SELECT quota_used FROM cv_review_subscriptions WHERE id = ?`,
      [subId]
    );
    assert.equal(Number(afterRefund[0].quota_used), 0, "single refund must restore quota_used to 0");
  } finally {
    try {
      await cleanupSyntheticRecords(pool, [
        subId ? { label: "cv_review_subscriptions", sql: `DELETE FROM cv_review_subscriptions WHERE id = ?`, params: [subId] } : null,
        orderId ? { label: "cv_review_orders", sql: `DELETE FROM cv_review_orders WHERE id = ?`, params: [orderId] } : null,
        userId ? { label: "users", sql: `DELETE FROM users WHERE id = ?`, params: [userId] } : null,
      ]);
    } finally {
      await clients.close();
    }
  }
});

test("W3A Concurrency: password reset token FOR UPDATE allows only 1 parallel reset, skips bcrypt on invalid/expired, and rolls back on DB error", async () => {
  const clients = await createIsolatedTestClients({ connectionLimit: 5 });
  const { pool } = clients;
  const uidTag = crypto.randomBytes(6).toString("hex");
  const email = `w3a-pwd-test-${uidTag}@example.invalid`;
  let userId = null;

  try {
    const [uRes] = await pool.execute(
      `INSERT INTO users (email, role, status, password_hash, created_at, updated_at)
       VALUES (?, 'USER', 'ACTIVE', 'initial-hash', NOW(), NOW())`,
      [email]
    );
    userId = Number(uRes.insertId);

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    await pool.execute(
      `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
       VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 MINUTE))`,
      [userId, tokenHash]
    );

    let bcryptCalls = 0;

    async function runReset(tokenToUse, forceUpdateError = false) {
      const hash = crypto.createHash("sha256").update(tokenToUse).digest("hex");
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        const [rows] = await conn.execute(
          `SELECT id, user_id, used_at,
                  CASE WHEN expires_at <= UTC_TIMESTAMP() THEN 1 ELSE 0 END AS is_expired
           FROM password_reset_tokens
           WHERE token_hash = ?
           LIMIT 1
           FOR UPDATE`,
          [hash]
        );
        const row = rows[0];
        if (!row) {
          await conn.rollback();
          return { ok: false, reason: "NOT_FOUND" };
        }
        if (row.used_at) {
          await conn.rollback();
          return { ok: false, reason: "ALREADY_USED" };
        }
        if (Number(row.is_expired) === 1) {
          await conn.rollback();
          return { ok: false, reason: "EXPIRED" };
        }

        bcryptCalls += 1;
        const newHash = await bcrypt.hash("NewSecurePass123!", 4);
        if (forceUpdateError) {
          throw new Error("Simulated DB update failure");
        }
        await conn.execute(
          `UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ? AND deleted_at IS NULL`,
          [newHash, Number(row.user_id)]
        );
        await conn.execute(
          `UPDATE password_reset_tokens SET used_at = UTC_TIMESTAMP() WHERE id = ?`,
          [row.id]
        );
        await conn.commit();
        return { ok: true };
      } catch (err) {
        await conn.rollback().catch(() => {});
        return { ok: false, reason: err.message };
      } finally {
        conn.release();
      }
    }

    // 1. Invalid token must NOT trigger bcrypt
    const invalidRes = await runReset(crypto.randomBytes(32).toString("hex"));
    assert.equal(invalidRes.ok, false);
    assert.equal(invalidRes.reason, "NOT_FOUND");
    assert.equal(bcryptCalls, 0, "bcrypt must not run on invalid token");

    // 2. Rollback test: if user update throws, token remains unused
    const rollbackRes = await runReset(rawToken, true);
    assert.equal(rollbackRes.ok, false);
    const [afterRollback] = await pool.execute(
      `SELECT used_at FROM password_reset_tokens WHERE token_hash = ?`,
      [tokenHash]
    );
    assert.equal(afterRollback[0].used_at, null, "token used_at must remain NULL after rollback");

    // 3. Two parallel requests with the SAME valid token -> only 1 succeeds, bcrypt runs once
    bcryptCalls = 0;
    const parallelRes = await Promise.all([runReset(rawToken), runReset(rawToken)]);
    const okCount = parallelRes.filter((r) => r.ok).length;
    const usedCount = parallelRes.filter((r) => r.reason === "ALREADY_USED").length;

    assert.equal(okCount, 1, "exactly one parallel reset must succeed");
    assert.equal(usedCount, 1, "second parallel reset must see ALREADY_USED");
    assert.equal(bcryptCalls, 1, "bcrypt must run only once for the winning request");

    const [userRows] = await pool.execute(`SELECT password_hash FROM users WHERE id = ?`, [userId]);
    assert.notEqual(userRows[0].password_hash, "initial-hash", "password_hash must be updated");
  } finally {
    try {
      if (userId) {
        await cleanupSyntheticRecords(pool, [
          { label: "password_reset_tokens", sql: `DELETE FROM password_reset_tokens WHERE user_id = ?`, params: [userId] },
          { label: "users", sql: `DELETE FROM users WHERE id = ?`, params: [userId] },
        ]);
      }
    } finally {
      await clients.close();
    }
  }
});
