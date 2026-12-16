import "server-only";

import { randomBytes, randomInt } from "node:crypto";
import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { createLocalGatewayPaymentInstruction } from "@/lib/elearning/payment-gateway-adapter";
import { validatePaymentSelection } from "@/lib/payments/payment-method-validator";
import { recordUserActivity } from "@/lib/activity/log-activity";
import { createNotificationIdempotent } from "@/lib/notifications/notification-service";

function toIso(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

function parseJsonArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mapPlan(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    durationDays: Number(row.duration_days),
    quotaLimit: row.quota_limit === null ? null : Number(row.quota_limit),
    priceIdr: Number(row.price_idr),
    badgeText: row.badge_text || null,
    features: parseJsonArray(row.features_json),
    isFeatured: Number(row.is_featured) === 1,
    isActive: Number(row.is_active) === 1,
  };
}

function generateCvOrderCode() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `BK-CV-${y}${m}${d}-${suffix}-${randomInt(10, 99)}`;
}

export async function listCvReviewPlans() {
  const rows = await query(
    `SELECT * FROM cv_review_plans WHERE is_active = 1 ORDER BY sort_order ASC, id ASC`,
    []
  );
  return rows.map(mapPlan);
}

export async function getCvPlanBySlugOrId(slugOrId) {
  const raw = String(slugOrId || "").trim();
  if (!raw) return null;
  const isNum = /^\d+$/.test(raw);
  const rows = await query(
    `SELECT * FROM cv_review_plans WHERE ${isNum ? "id = ?" : "slug = ?"} AND is_active = 1 LIMIT 1`,
    [isNum ? Number(raw) : raw.toLowerCase()]
  );
  return mapPlan(rows[0]);
}

export async function getUserCvReviewStatus(userId) {
  const uid = Number(userId);
  if (!Number.isSafeInteger(uid) || uid < 1) {
    return { activeSubscription: null, latestSubscription: null, pendingOrder: null };
  }

  // Expire outdated subscriptions
  await pool.execute(
    `UPDATE cv_review_subscriptions
     SET status = 'EXPIRED'
     WHERE user_id = ? AND status = 'ACTIVE' AND expires_at <= UTC_TIMESTAMP()`,
    [uid]
  );

  const [subRows, pendingRows] = await Promise.all([
    query(
      `SELECT s.*, p.slug AS plan_slug, p.name AS plan_name
       FROM cv_review_subscriptions s
       JOIN cv_review_plans p ON p.id = s.plan_id
       WHERE s.user_id = ?
       ORDER BY s.created_at DESC, s.id DESC
       LIMIT 5`,
      [uid]
    ),
    query(
      `SELECT o.*, p.name AS plan_name, p.slug AS plan_slug
       FROM cv_review_orders o
       JOIN cv_review_plans p ON p.id = o.plan_id
       WHERE o.user_id = ? AND o.status = 'PENDING' AND o.expires_at > UTC_TIMESTAMP()
       ORDER BY o.created_at DESC
       LIMIT 1`,
      [uid]
    ),
  ]);

  const mappedSubs = subRows.map((r) => {
    const quotaTotal = r.quota_total === null ? null : Number(r.quota_total);
    const quotaUsed = Number(r.quota_used ?? 0);
    const quotaRemaining = quotaTotal === null ? null : Math.max(0, quotaTotal - quotaUsed);
    const isUsable = r.status === "ACTIVE" && (quotaRemaining === null || quotaRemaining > 0);
    return {
      id: Number(r.id),
      planId: Number(r.plan_id),
      planSlug: r.plan_slug,
      planName: r.plan_name,
      status: r.status,
      quotaTotal,
      quotaUsed,
      quotaRemaining,
      isUnlimited: quotaTotal === null,
      isUsable,
      startsAt: toIso(r.starts_at),
      expiresAt: toIso(r.expires_at),
    };
  });

  const activeSubscription = mappedSubs.find((s) => s.isUsable) || null;
  const latestSubscription = mappedSubs[0] || null;
  const po = pendingRows[0];

  return {
    activeSubscription,
    latestSubscription,
    pendingOrder: po
      ? {
          orderCode: po.order_code,
          planId: Number(po.plan_id),
          planSlug: po.plan_slug,
          planName: po.plan_name,
          totalIdr: Number(po.total_idr),
          paymentMethod: po.payment_method,
          bankCode: po.bank_code || "",
          vaNumber: po.va_number || "",
          qrisPayload: po.qris_payload || "",
          status: po.status,
          expiresAt: toIso(po.expires_at),
        }
      : null,
  };
}

export async function getCvCheckoutContext(userId, slugOrId) {
  const [plan, status] = await Promise.all([
    getCvPlanBySlugOrId(slugOrId),
    getUserCvReviewStatus(userId),
  ]);
  return { plan, ...status };
}

export async function createCvReviewOrder({ userId, planId, paymentMethod, bankCode }) {
  const uid = Number(userId);
  const plan = await getCvPlanBySlugOrId(planId);
  if (!plan) {
    return { ok: false, status: 404, message: "Paket Review CV AI tidak ditemukan." };
  }

  const selection = validatePaymentSelection({ paymentMethod, bankCode });
  if (!selection.ok) {
    return { ok: false, status: 400, message: selection.message };
  }
  const normalizedMethod = selection.paymentMethod;
  const normalizedBank = selection.bankCode;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Serialize Review CV order creation per user
    await conn.execute(`SELECT id FROM users WHERE id = ? FOR UPDATE`, [uid]);

    // Cancel previous pending CV review orders for this user under lock
    await conn.execute(
      `UPDATE cv_review_orders SET status = 'CANCELLED' WHERE user_id = ? AND status = 'PENDING'`,
      [uid]
    );

    let orderCode = generateCvOrderCode();
    let instruction = null;
    let insertId = null;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        instruction = createLocalGatewayPaymentInstruction({
          trxCode: orderCode,
          paymentMethod: normalizedMethod,
          bankCode: normalizedBank,
          amountIdr: plan.priceIdr,
        });
      } catch (err) {
        await conn.rollback();
        return { ok: false, status: 400, message: err?.message || "Instruksi pembayaran tidak valid." };
      }

      try {
        const [res] = await conn.execute(
          `INSERT INTO cv_review_orders
             (order_code, user_id, plan_id, duration_days, quota_limit, total_idr,
              payment_method, bank_code, va_number, qris_payload, gateway_trx_id, status, expires_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 24 HOUR))`,
          [
            orderCode,
            uid,
            plan.id,
            plan.durationDays,
            plan.quotaLimit,
            plan.priceIdr,
            normalizedMethod,
            normalizedBank,
            instruction.vaNumber,
            instruction.qrisPayload,
            instruction.gatewayTrxId,
          ]
        );
        insertId = Number(res.insertId);
        break;
      } catch (err) {
        if (err?.code === "ER_DUP_ENTRY" && attempt < 2) {
          orderCode = generateCvOrderCode();
          continue;
        }
        throw err;
      }
    }

    const [insertedRows] = await conn.execute(
      `SELECT DATE_FORMAT(expires_at, '%Y-%m-%dT%H:%i:%s.000Z') AS expires_at_utc,
              gateway_trx_id
       FROM cv_review_orders
       WHERE id = ?
       LIMIT 1`,
      [insertId]
    );
    const createdMeta = insertedRows[0] || {};

    await conn.commit();

    return {
      ok: true,
      status: 201,
      order: {
        id: insertId,
        orderCode,
        planName: plan.name,
        planSlug: plan.slug,
        durationDays: plan.durationDays,
        quotaLimit: plan.quotaLimit,
        totalIdr: plan.priceIdr,
        paymentMethod: normalizedMethod,
        bankCode: normalizedBank,
        vaNumber: instruction.vaNumber || "",
        qrisPayload: instruction.qrisPayload || "",
        gatewayTrxId: createdMeta.gateway_trx_id || instruction.gatewayTrxId,
        expiresAt: createdMeta.expires_at_utc || null,
        status: "PENDING",
      },
    };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export async function getCvReviewOrderByCode(userId, orderCode) {
  const cleanCode = String(orderCode || "").trim();
  const uid = Number(userId);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute(
      `SELECT o.*,
              DATE_FORMAT(o.expires_at, '%Y-%m-%dT%H:%i:%s.000Z') AS expires_at_utc,
              DATE_FORMAT(o.paid_at, '%Y-%m-%dT%H:%i:%s.000Z') AS paid_at_utc,
              (o.expires_at IS NOT NULL AND o.expires_at <= UTC_TIMESTAMP()) AS is_expired_utc,
              p.name AS plan_name,
              p.slug AS plan_slug
       FROM cv_review_orders o
       JOIN cv_review_plans p ON p.id = o.plan_id
       WHERE o.order_code = ? AND o.user_id = ?
       LIMIT 1
       FOR UPDATE`,
      [cleanCode, uid]
    );
    const r = rows[0];
    if (!r) {
      await conn.rollback();
      return null;
    }
    if (r.status === "PENDING" && Number(r.is_expired_utc) === 1) {
      await conn.execute(
        `UPDATE cv_review_orders
         SET status = 'EXPIRED'
         WHERE id = ? AND status = 'PENDING'`,
        [r.id]
      );
      r.status = "EXPIRED";
    }
    await conn.commit();
    return {
      id: Number(r.id),
      orderCode: r.order_code,
      planId: Number(r.plan_id),
      planSlug: r.plan_slug,
      planName: r.plan_name,
      durationDays: Number(r.duration_days),
      quotaLimit: r.quota_limit === null ? null : Number(r.quota_limit),
      totalIdr: Number(r.total_idr),
      paymentMethod: r.payment_method,
      bankCode: r.bank_code || "",
      vaNumber: r.va_number || "",
      qrisPayload: r.qris_payload || "",
      gatewayTrxId: r.gateway_trx_id || "",
      status: r.status,
      paidAt: r.paid_at_utc || toIso(r.paid_at),
      expiresAt: r.expires_at_utc || toIso(r.expires_at),
    };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export async function completeCvReviewOrderPayment({ orderCode, actorUserId, amountIdr }) {
  const cleanOrderCode = String(orderCode || "").trim();
  if (!cleanOrderCode) {
    return { ok: false, status: 400, message: "Kode order wajib diisi." };
  }

  const conn = await pool.getConnection();
  let activated = null;

  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute(
      `SELECT o.*, p.name AS plan_name, p.slug AS plan_slug,
              CASE WHEN o.expires_at IS NOT NULL AND o.expires_at <= UTC_TIMESTAMP() THEN 1 ELSE 0 END AS is_expired_utc
       FROM cv_review_orders o
       JOIN cv_review_plans p ON p.id = o.plan_id
       WHERE o.order_code = ?
       LIMIT 1 FOR UPDATE`,
      [cleanOrderCode]
    );

    const order = rows[0];
    if (!order) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Order Review CV AI tidak ditemukan." };
    }

    if (Number(order.user_id) !== Number(actorUserId)) {
      await conn.rollback();
      return { ok: false, status: 403, message: "Anda tidak memiliki akses ke transaksi ini." };
    }

    if (order.status === "PAID") {
      await conn.commit();
      return { ok: true, status: 200, alreadyPaid: true, orderCode: order.order_code };
    }

    if (order.status !== "PENDING") {
      await conn.rollback();
      return { ok: false, status: 409, message: `Order berstatus ${order.status} dan tidak dapat dibayar.` };
    }

    if (Number(order.is_expired_utc) === 1) {
      await conn.execute(
        `UPDATE cv_review_orders SET status = 'EXPIRED' WHERE id = ?`,
        [order.id]
      );
      await conn.commit();
      return { ok: false, status: 409, message: "Batas waktu pembayaran order telah berakhir (EXPIRED)." };
    }

    if (
      amountIdr !== undefined &&
      amountIdr !== null &&
      Number(amountIdr) !== Number(order.total_idr)
    ) {
      await conn.rollback();
      return {
        ok: false,
        status: 422,
        message: `Nominal pembayaran tidak sesuai (diharapkan Rp ${Number(order.total_idr)}).`,
      };
    }

    await conn.execute(
      `UPDATE cv_review_orders SET status = 'PAID', paid_at = UTC_TIMESTAMP() WHERE id = ?`,
      [order.id]
    );

    const [subRes] = await conn.execute(
      `INSERT INTO cv_review_subscriptions
         (user_id, plan_id, order_id, status, quota_total, quota_used, starts_at, expires_at)
       VALUES (?, ?, ?, 'ACTIVE', ?, 0, UTC_TIMESTAMP(), DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? DAY))`,
      [order.user_id, order.plan_id, order.id, order.quota_limit, Number(order.duration_days)]
    );

    activated = {
      subscriptionId: Number(subRes.insertId),
      orderCode: order.order_code,
      planName: order.plan_name,
    };

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  await recordUserActivity({
    userId: Number(actorUserId),
    activityType: "CV_REVIEW_SUBSCRIPTION_ACTIVATED",
    title: `Aktivasi Review CV AI (${activated.planName})`,
    detail: `Order ${activated.orderCode} berhasil dibayar`,
    targetType: "CV_REVIEW_SUBSCRIPTION",
    targetId: activated.subscriptionId,
  });

  await createNotificationIdempotent({
    userId: Number(actorUserId),
    type: "CV_SUBSCRIPTION_ACTIVATED",
    title: `Paket Review CV AI Aktif: ${activated.planName}`,
    body: `Pembayaran order ${activated.orderCode} berhasil. Kuota analisis CV AI Anda siap digunakan.`,
    linkUrl: "/review-cv-ai/workspace",
    eventKey: `cv_sub_paid:${activated.subscriptionId}`,
    referenceType: "CV_REVIEW_SUBSCRIPTION",
    referenceId: activated.subscriptionId,
  });

  return { ok: true, status: 200, ...activated };
}
