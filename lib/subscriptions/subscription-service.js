import "server-only";

import { randomInt } from "node:crypto";
import pool from "@/lib/db/connection";
import { ensureSubscriptionTables } from "@/lib/subscriptions/subscription-schema";
import {
  addCalendarMonthsUtc,
  getActiveSubscriptionSummary,
  syncUserSubscriptionAccess,
  toMysqlUtcDateTime,
} from "@/lib/subscriptions/subscription-access-service";
import {
  createLocalGatewayPaymentInstruction,
  generateGatewayTransactionId,
} from "@/lib/elearning/payment-gateway-adapter";
import { recordUserActivity } from "@/lib/activity/log-activity";
import { createNotificationIdempotent } from "@/lib/notifications/notification-service";

import {
  SUPPORTED_BANKS,
  SUPPORTED_PAYMENT_METHODS,
  validatePaymentSelection,
} from "@/lib/payments/payment-method-validator";

export const SUBSCRIPTION_PAYMENT_METHODS = SUPPORTED_PAYMENT_METHODS;
export const SUBSCRIPTION_SUPPORTED_BANKS = SUPPORTED_BANKS;
const ORDER_EXPIRY_MINUTES = 15;

export class SubscriptionError extends Error {
  constructor(message, status = 400, code = null) {
    super(message);
    this.name = "SubscriptionError";
    this.status = status;
    this.code = code;
  }
}

function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;
}

export async function isUserEligibleForSubscriptionPromo(userId, executor = pool) {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) return false;

  await ensureSubscriptionTables();
  const [rows] = await executor.execute(
    `SELECT COUNT(*) AS cnt
     FROM subscription_orders
     WHERE user_id = ? AND status = 'PAID'`,
    [numericUserId]
  );
  return Number(rows[0]?.cnt || 0) === 0;
}

export async function listSubscriptionPlansForUser(userId = null) {
  await ensureSubscriptionTables();

  const [plans] = await pool.execute(
    `SELECT id, slug, name, subtitle, duration_months, normal_price_idr, promo_price_idr, is_featured, badge_text
     FROM subscription_plans
     WHERE is_active = 1
     ORDER BY sort_order ASC, id ASC`
  );

  const promoEligible = userId ? await isUserEligibleForSubscriptionPromo(userId) : true;

  return {
    promoEligible,
    plans: plans.map((plan) => {
      const normalPriceIdr = Number(plan.normal_price_idr);
      const promoPriceIdr = Number(plan.promo_price_idr);
      const effectivePriceIdr = promoEligible ? promoPriceIdr : normalPriceIdr;
      return {
        id: String(plan.id),
        slug: plan.slug,
        name: plan.name,
        subtitle: plan.subtitle,
        durationMonths: Number(plan.duration_months),
        normalPriceIdr,
        promoPriceIdr,
        effectivePriceIdr,
        discountIdr: Math.max(0, normalPriceIdr - effectivePriceIdr),
        isPromoApplied: promoEligible,
        isFeatured: Boolean(plan.is_featured),
        badgeText: plan.badge_text || null,
      };
    }),
  };
}

const ORDER_SELECT_FIELDS = `
  so.*,
  DATE_FORMAT(so.expires_at, '%Y-%m-%dT%H:%i:%s.000Z') AS expires_at_utc,
  DATE_FORMAT(so.paid_at, '%Y-%m-%dT%H:%i:%s.000Z') AS paid_at_utc,
  DATE_FORMAT(so.created_at, '%Y-%m-%dT%H:%i:%s.000Z') AS created_at_utc,
  (so.expires_at IS NOT NULL AND so.expires_at <= UTC_TIMESTAMP()) AS is_expired_utc,
  sp.slug AS plan_slug,
  sp.name AS plan_name
`;

function serializeSubscriptionOrder(row) {
  return {
    orderId: String(row.id),
    orderCode: row.order_code,
    userId: String(row.user_id),
    planId: String(row.plan_id),
    planSlug: row.plan_slug,
    planName: row.plan_name,
    durationMonths: Number(row.duration_months),
    isPromoApplied: Boolean(row.is_promo_applied),
    normalPriceIdr: Number(row.normal_price_idr),
    discountIdr: Number(row.discount_idr),
    totalIdr: Number(row.total_idr),
    paymentMethod: row.payment_method,
    bankCode: row.bank_code,
    vaNumber: row.va_number,
    qrisPayload: row.qris_payload,
    gatewayTrxId: row.gateway_trx_id,
    externalRef: row.external_ref,
    status: row.status,
    expiresAt: row.expires_at_utc || (row.expires_at ? new Date(row.expires_at).toISOString() : null),
    paidAt: row.paid_at_utc || (row.paid_at ? new Date(row.paid_at).toISOString() : null),
    createdAt: row.created_at_utc || (row.created_at ? new Date(row.created_at).toISOString() : null),
  };
}

export async function getSubscriptionCheckoutContext(userId, planSlug) {
  await ensureSubscriptionTables();
  const numericUserId = Number(userId);

  const [planRows] = await pool.execute(
    `SELECT id, slug, name, subtitle, duration_months, normal_price_idr, promo_price_idr, is_featured, badge_text
     FROM subscription_plans
     WHERE slug = ? AND is_active = 1
     LIMIT 1`,
    [String(planSlug || "").trim()]
  );

  if (!planRows.length) return null;
  const plan = planRows[0];

  const [promoEligible, subscriptionSummary] = await Promise.all([
    isUserEligibleForSubscriptionPromo(numericUserId),
    getActiveSubscriptionSummary(numericUserId),
  ]);

  // Expire stale pending orders for this user
  await pool.execute(
    `UPDATE subscription_orders
     SET status = 'EXPIRED', updated_at = NOW()
     WHERE user_id = ? AND status = 'PENDING' AND expires_at <= UTC_TIMESTAMP()`,
    [numericUserId]
  );

  const [pendingRows] = await pool.execute(
    `SELECT ${ORDER_SELECT_FIELDS}
     FROM subscription_orders so
     JOIN subscription_plans sp ON sp.id = so.plan_id
     WHERE so.user_id = ? AND so.plan_id = ? AND so.status = 'PENDING' AND so.expires_at > UTC_TIMESTAMP()
     ORDER BY so.created_at DESC, so.id DESC
     LIMIT 1`,
    [numericUserId, plan.id]
  );

  const normalPriceIdr = Number(plan.normal_price_idr);
  const promoPriceIdr = Number(plan.promo_price_idr);
  const effectivePriceIdr = promoEligible ? promoPriceIdr : normalPriceIdr;

  return {
    plan: {
      id: String(plan.id),
      slug: plan.slug,
      name: plan.name,
      subtitle: plan.subtitle,
      durationMonths: Number(plan.duration_months),
      normalPriceIdr,
      promoPriceIdr,
      effectivePriceIdr,
      discountIdr: Math.max(0, normalPriceIdr - effectivePriceIdr),
      isPromoApplied: promoEligible,
      badgeText: plan.badge_text || null,
    },
    promoEligible,
    activeSubscription: subscriptionSummary,
    activePendingOrder: pendingRows[0] ? serializeSubscriptionOrder(pendingRows[0]) : null,
  };
}

export async function createSubscriptionOrder({
  userId,
  planSlug,
  paymentMethod,
  bankCode,
}) {
  await ensureSubscriptionTables();

  const selection = validatePaymentSelection({ paymentMethod, bankCode });
  if (!selection.ok) {
    throw new SubscriptionError(selection.message, 400, selection.code);
  }
  const normalizedMethod = selection.paymentMethod;
  const normalizedBank = selection.bankCode;

  const numericUserId = Number(userId);
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // Serialize all order creation for this user to prevent concurrent promo orders
    const [userRows] = await conn.execute(
      `SELECT id FROM users WHERE id = ? AND status IN ('ACTIVE', 'UNVERIFIED') AND deleted_at IS NULL FOR UPDATE`,
      [numericUserId]
    );
    if (!userRows.length) {
      throw new SubscriptionError("Akun pengguna tidak valid atau tidak aktif.", 401, "INVALID_USER");
    }

    const [planRows] = await conn.execute(
      `SELECT id, slug, name, duration_months, normal_price_idr, promo_price_idr
       FROM subscription_plans
       WHERE slug = ? AND is_active = 1
       LIMIT 1`,
      [String(planSlug || "").trim()]
    );
    if (!planRows.length) {
      throw new SubscriptionError("Paket subscription tidak ditemukan.", 404, "PLAN_NOT_FOUND");
    }
    const plan = planRows[0];

    const promoEligible = await isUserEligibleForSubscriptionPromo(numericUserId, conn);
    const normalPriceIdr = Number(plan.normal_price_idr);
    const promoPriceIdr = Number(plan.promo_price_idr);
    const totalIdr = promoEligible ? promoPriceIdr : normalPriceIdr;
    const discountIdr = Math.max(0, normalPriceIdr - totalIdr);

    // Expire stale pending orders
    await conn.execute(
      `UPDATE subscription_orders
       SET status = 'EXPIRED', updated_at = NOW()
       WHERE user_id = ? AND status = 'PENDING' AND expires_at <= UTC_TIMESTAMP()`,
      [numericUserId]
    );

    // Check any remaining active PENDING subscription order for this user
    const [existingPendingRows] = await conn.execute(
      `SELECT ${ORDER_SELECT_FIELDS}
       FROM subscription_orders so
       JOIN subscription_plans sp ON sp.id = so.plan_id
       WHERE so.user_id = ? AND so.status = 'PENDING' AND so.expires_at > UTC_TIMESTAMP()
       ORDER BY so.created_at DESC, so.id DESC
       FOR UPDATE`,
      [numericUserId]
    );

    if (existingPendingRows.length > 0) {
      const existing = existingPendingRows[0];
      const sameSelection =
        Number(existing.plan_id) === Number(plan.id) &&
        existing.payment_method === normalizedMethod &&
        (existing.bank_code || null) === normalizedBank &&
        Boolean(existing.is_promo_applied) === promoEligible;

      if (sameSelection) {
        await conn.commit();
        return serializeSubscriptionOrder(existing);
      }

      // Cancel previous active pending order so at most 1 active pending promo checkout exists per user
      await conn.execute(
        `UPDATE subscription_orders
         SET status = 'CANCELLED', updated_at = NOW()
         WHERE user_id = ? AND status = 'PENDING'`,
        [numericUserId]
      );
    }

    const orderCode = `SUB-${Date.now()}-${randomInt(1000, 9999)}`;
    const nowUtc = new Date();
    const expiresAtUtc = new Date(nowUtc.getTime() + ORDER_EXPIRY_MINUTES * 60_000);

    const instruction = createLocalGatewayPaymentInstruction({
      trxCode: orderCode,
      paymentMethod: normalizedMethod,
      bankCode: normalizedBank,
      amountIdr: totalIdr,
    });
    const gatewayTrxId = instruction.gatewayTrxId || generateGatewayTransactionId();

    const [insertRes] = await conn.execute(
      `INSERT INTO subscription_orders
         (order_code, user_id, plan_id, duration_months, is_promo_applied,
          normal_price_idr, discount_idr, total_idr, payment_method, bank_code,
          va_number, qris_payload, gateway_trx_id, status, expires_at, metadata_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?)`,
      [
        orderCode,
        numericUserId,
        plan.id,
        plan.duration_months,
        promoEligible ? 1 : 0,
        normalPriceIdr,
        discountIdr,
        totalIdr,
        normalizedMethod,
        normalizedBank,
        instruction.vaNumber,
        instruction.qrisPayload,
        gatewayTrxId,
        toMysqlUtcDateTime(expiresAtUtc),
        JSON.stringify({
          planSlug: plan.slug,
          planName: plan.name,
          promoApplied: promoEligible,
        }),
      ]
    );

    const [createdRows] = await conn.execute(
      `SELECT ${ORDER_SELECT_FIELDS}
       FROM subscription_orders so
       JOIN subscription_plans sp ON sp.id = so.plan_id
       WHERE so.id = ?
       LIMIT 1`,
      [insertRes.insertId]
    );

    await conn.commit();
    return serializeSubscriptionOrder(createdRows[0]);
  } catch (error) {
    await conn.rollback().catch(() => {});
    throw error;
  } finally {
    conn.release();
  }
}

export async function getSubscriptionOrderByCode(userId, orderCode) {
  await ensureSubscriptionTables();
  const cleanCode = String(orderCode || "").trim();
  const uid = Number(userId);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute(
      `SELECT ${ORDER_SELECT_FIELDS}
       FROM subscription_orders so
       JOIN subscription_plans sp ON sp.id = so.plan_id
       WHERE so.user_id = ? AND so.order_code = ?
       LIMIT 1
       FOR UPDATE`,
      [uid, cleanCode]
    );
    if (!rows.length) {
      await conn.rollback();
      return null;
    }
    const row = rows[0];
    if (row.status === "PENDING" && Number(row.is_expired_utc) === 1) {
      await conn.execute(
        `UPDATE subscription_orders
         SET status = 'EXPIRED'
         WHERE id = ? AND status = 'PENDING'`,
        [row.id]
      );
      row.status = "EXPIRED";
    }
    await conn.commit();
    return serializeSubscriptionOrder(row);
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

/**
 * Idempotently verifies and activates a subscription order on PAID payment confirmation.
 * Enforces:
 * - Promo single-use check under user row lock
 * - Unique `subscription_order_id` activation
 * - UTC duration stacking from `MAX(expires_at)` if an active subscription already exists
 */
export async function processSubscriptionPaymentWebhook({
  orderCode,
  gatewayTrxId,
  amountIdr,
  externalRef,
  expectedUserId = null,
}) {
  await ensureSubscriptionTables();

  const hasOrderCode = typeof orderCode === "string" && orderCode.trim().length > 0;
  const hasGatewayTrx = typeof gatewayTrxId === "string" && gatewayTrxId.trim().length > 0;
  if (!hasOrderCode && !hasGatewayTrx) {
    throw new SubscriptionError("ID transaksi subscription wajib diisi.", 400, "MISSING_TRX_ID");
  }

  const conn = await pool.getConnection();
  let activatedResult = null;

  try {
    await conn.beginTransaction();

    const [orderRows] = await conn.execute(
      `SELECT ${ORDER_SELECT_FIELDS}
       FROM subscription_orders so
       JOIN subscription_plans sp ON sp.id = so.plan_id
       WHERE ${hasOrderCode ? "so.order_code = ?" : "so.gateway_trx_id = ?"}
       LIMIT 1
       FOR UPDATE`,
      [hasOrderCode ? orderCode.trim() : gatewayTrxId.trim()]
    );

    if (!orderRows.length) {
      throw new SubscriptionError("Transaksi subscription tidak ditemukan.", 404, "ORDER_NOT_FOUND");
    }

    const order = orderRows[0];
    if (expectedUserId !== null && Number(order.user_id) !== Number(expectedUserId)) {
      throw new SubscriptionError("Anda tidak memiliki akses ke transaksi ini.", 403, "FORBIDDEN");
    }

    if (
      hasOrderCode &&
      hasGatewayTrx &&
      String(order.gateway_trx_id || "").trim() !== gatewayTrxId.trim()
    ) {
      throw new SubscriptionError(
        "Referensi gateway transaksi tidak cocok dengan order.",
        409,
        "GATEWAY_TRX_MISMATCH"
      );
    }

    // Lock user row to serialize promo validation & subscription stacking
    await conn.execute(`SELECT id FROM users WHERE id = ? FOR UPDATE`, [order.user_id]);

    if (order.status === "PAID") {
      await syncUserSubscriptionAccess(order.user_id, conn);
      await conn.commit();
      return {
        alreadyProcessed: true,
        order: serializeSubscriptionOrder(order),
      };
    }

    if (["CANCELLED", "EXPIRED", "FAILED"].includes(order.status)) {
      throw new SubscriptionError(
        `Transaksi berstatus ${order.status}.`,
        409,
        "ORDER_TERMINAL"
      );
    }

    const nowUtc = new Date();
    if (Number(order.is_expired_utc) === 1) {
      await conn.execute(
        `UPDATE subscription_orders SET status = 'EXPIRED', updated_at = NOW() WHERE id = ?`,
        [order.id]
      );
      await conn.commit();
      throw new SubscriptionError(
        "Batas waktu pembayaran transaksi subscription telah berakhir (EXPIRED).",
        409,
        "ORDER_EXPIRED"
      );
    }

    if (
      amountIdr !== undefined &&
      amountIdr !== null &&
      Number(amountIdr) !== Number(order.total_idr)
    ) {
      throw new SubscriptionError(
        `Nominal pembayaran tidak sesuai (diharapkan ${formatRupiah(order.total_idr)}).`,
        422,
        "AMOUNT_MISMATCH"
      );
    }

    // Re-check promo eligibility under lock so two concurrent promo orders cannot both succeed
    if (Number(order.is_promo_applied) === 1) {
      const [[paidPromoCheck]] = await conn.execute(
        `SELECT COUNT(*) AS cnt
         FROM subscription_orders
         WHERE user_id = ? AND status = 'PAID' AND id <> ?`,
        [order.user_id, order.id]
      );
      if (Number(paidPromoCheck?.cnt || 0) > 0) {
        await conn.execute(
          `UPDATE subscription_orders SET status = 'CANCELLED', updated_at = NOW() WHERE id = ?`,
          [order.id]
        );
        await conn.commit();
        throw new SubscriptionError(
          "Promo berlangganan pertama sudah digunakan pada transaksi sebelumnya.",
          409,
          "PROMO_ALREADY_USED"
        );
      }
    }

    const paidAtMysql = toMysqlUtcDateTime(nowUtc);
    const safeExternalRef =
      typeof externalRef === "string" && externalRef.trim()
        ? externalRef.trim().slice(0, 120)
        : `GW-SUB-${Date.now()}`;

    await conn.execute(
      `UPDATE subscription_orders
       SET status = 'PAID', paid_at = ?, external_ref = ?, updated_at = NOW()
       WHERE id = ?`,
      [paidAtMysql, safeExternalRef, order.id]
    );

    // Expire any past-due subscription periods before calculating stacking baseDate
    await conn.execute(
      `UPDATE user_subscriptions
       SET status = 'EXPIRED', updated_at = NOW()
       WHERE user_id = ? AND status = 'ACTIVE' AND expires_at <= UTC_TIMESTAMP()`,
      [order.user_id]
    );

    const [activeSubRows] = await conn.execute(
      `SELECT id,
              DATE_FORMAT(expires_at, '%Y-%m-%dT%H:%i:%s.000Z') AS expires_at_utc
       FROM user_subscriptions
       WHERE user_id = ? AND status = 'ACTIVE' AND expires_at > UTC_TIMESTAMP()
       ORDER BY expires_at DESC, id DESC
       LIMIT 1
       FOR UPDATE`,
      [order.user_id]
    );

    const baseDate =
      activeSubRows.length > 0 ? new Date(activeSubRows[0].expires_at_utc) : nowUtc;
    const newExpiresAt = addCalendarMonthsUtc(baseDate, Number(order.duration_months));

    await conn.execute(
      `INSERT INTO user_subscriptions
         (user_id, plan_id, subscription_order_id, status, starts_at, expires_at)
       VALUES (?, ?, ?, 'ACTIVE', ?, ?)`,
      [
        order.user_id,
        order.plan_id,
        order.id,
        toMysqlUtcDateTime(baseDate),
        toMysqlUtcDateTime(newExpiresAt),
      ]
    );

    await syncUserSubscriptionAccess(order.user_id, conn);

    const [updatedRows] = await conn.execute(
      `SELECT ${ORDER_SELECT_FIELDS}
       FROM subscription_orders so
       JOIN subscription_plans sp ON sp.id = so.plan_id
       WHERE so.id = ?
       LIMIT 1`,
      [order.id]
    );

    await conn.commit();
    activatedResult = {
      alreadyProcessed: false,
      order: serializeSubscriptionOrder(updatedRows[0]),
    };
  } catch (error) {
    await conn.rollback().catch(() => {});
    throw error;
  } finally {
    conn.release();
  }

  if (activatedResult && !activatedResult.alreadyProcessed) {
    await recordUserActivity({
      userId: activatedResult.order.userId,
      activityType: "SUBSCRIPTION_ACTIVATED",
      title: "Mengaktifkan Paket Berlangganan",
      detail: `${activatedResult.order.planName} (${activatedResult.order.durationMonths} Bulan)`,
      targetType: "SUBSCRIPTION_ORDER",
      targetId: activatedResult.order.orderId,
      dedupeKey: `sub_order_paid:${activatedResult.order.orderId}`,
      dedupeWindowSeconds: 0,
    });

    await createNotificationIdempotent({
      userId: activatedResult.order.userId,
      type: "SUBSCRIPTION_ACTIVATED",
      title: `Langganan Aktif: ${activatedResult.order.planName}`,
      body: `Pembayaran ${activatedResult.order.orderCode} berhasil diverifikasi. Akses penuh seluruh program aktif selama ${activatedResult.order.durationMonths} bulan.`,
      linkUrl: "/profile?tab=subscription",
      eventKey: `sub_paid:${activatedResult.order.orderId}`,
      referenceType: "SUBSCRIPTION_ORDER",
      referenceId: activatedResult.order.orderId,
    });
  }

  return activatedResult;
}
