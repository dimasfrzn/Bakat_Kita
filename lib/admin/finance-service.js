import "server-only";

import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { logAdminAuditWithConn } from "@/lib/admin/audit-service";
import { syncUserSubscriptionAccess } from "@/lib/subscriptions/subscription-access-service";

function toIso(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

export async function getAdminFinanceWorkspace({ search = "", status = "" } = {}) {
  const like = search.trim() ? `%${search.trim().slice(0, 80)}%` : null;
  const safeStatus = ["PENDING", "PAID", "EXPIRED", "CANCELLED", "FAILED"].includes(status)
    ? status
    : "";

  const poConds = [];
  const poParams = [];
  if (safeStatus && safeStatus !== "FAILED") {
    poConds.push("po.status = ?");
    poParams.push(safeStatus);
  }
  if (like) {
    poConds.push("(po.order_code LIKE ? OR p.title LIKE ? OR u.email LIKE ? OR pr.full_name LIKE ?)");
    poParams.push(like, like, like, like);
  }
  const poWhere = poConds.length ? `WHERE ${poConds.join(" AND ")}` : "";

  const soConds = [];
  const soParams = [];
  if (safeStatus) {
    soConds.push("so.status = ?");
    soParams.push(safeStatus);
  }
  if (like) {
    soConds.push("(so.order_code LIKE ? OR sp.name LIKE ? OR u.email LIKE ? OR pr.full_name LIKE ?)");
    soParams.push(like, like, like, like);
  }
  const soWhere = soConds.length ? `WHERE ${soConds.join(" AND ")}` : "";

  const [
    summaryRows,
    programOrders,
    subscriptionPlans,
    subscriptionOrders,
    userSubscriptions,
    coupons,
    unsyncedProgramOrders,
    unsyncedSubOrders,
    cvPlans,
    cvOrders,
  ] = await Promise.all([
    query(
      `SELECT
         (SELECT COALESCE(SUM(total_idr), 0) FROM program_orders WHERE status = 'PAID') AS program_rev,
         (SELECT COUNT(*) FROM program_orders WHERE status = 'PAID') AS program_paid_count,
         (SELECT COALESCE(SUM(total_idr), 0) FROM subscription_orders WHERE status = 'PAID') AS sub_rev,
         (SELECT COUNT(*) FROM subscription_orders WHERE status = 'PAID') AS sub_paid_count,
         (SELECT COALESCE(SUM(total_idr), 0) FROM cv_review_orders WHERE status = 'PAID') AS cv_rev,
         (SELECT COUNT(*) FROM cv_review_orders WHERE status = 'PAID') AS cv_paid_count,
         (SELECT COALESCE(SUM(amount_idr), 0) FROM mentoring_orders WHERE status = 'PAID') AS mentoring_rev,
         (SELECT COUNT(*) FROM mentoring_orders WHERE status = 'PAID') AS mentoring_paid_count,
         (SELECT COUNT(*) FROM user_subscriptions WHERE status = 'ACTIVE' AND expires_at > UTC_TIMESTAMP()) AS active_subs,
         (SELECT COUNT(*) FROM coupons WHERE is_active = 1) AS active_coupons`,
      []
    ),
    query(
      `SELECT po.id, po.order_code, po.original_price_idr, po.discount_idr, po.total_idr,
              po.coupon_code, po.payment_method, po.bank_code, po.gateway_trx_id,
              po.status, po.paid_at, po.created_at,
              p.title AS program_title,
              u.email AS buyer_email, COALESCE(pr.full_name, u.email) AS buyer_name
       FROM program_orders po
       JOIN programs p ON p.id = po.program_id
       JOIN users u ON u.id = po.user_id
       LEFT JOIN profiles pr ON pr.user_id = u.id
       ${poWhere}
       ORDER BY po.created_at DESC, po.id DESC
       LIMIT 40`,
      poParams
    ),
    query(
      `SELECT sp.*,
              (SELECT COUNT(*) FROM user_subscriptions us WHERE us.plan_id = sp.id AND us.status = 'ACTIVE' AND us.expires_at > UTC_TIMESTAMP()) AS active_count
       FROM subscription_plans sp
       ORDER BY sp.sort_order ASC, sp.id ASC`,
      []
    ),
    query(
      `SELECT so.id, so.order_code, so.duration_months, so.normal_price_idr, so.discount_idr,
              so.total_idr, so.payment_method, so.bank_code, so.gateway_trx_id,
              so.status, so.paid_at, so.created_at,
              sp.name AS plan_name,
              u.email AS buyer_email, COALESCE(pr.full_name, u.email) AS buyer_name
       FROM subscription_orders so
       JOIN subscription_plans sp ON sp.id = so.plan_id
       JOIN users u ON u.id = so.user_id
       LEFT JOIN profiles pr ON pr.user_id = u.id
       ${soWhere}
       ORDER BY so.created_at DESC, so.id DESC
       LIMIT 40`,
      soParams
    ),
    query(
      `SELECT us.id, us.status, us.starts_at, us.expires_at,
              sp.name AS plan_name,
              u.email AS user_email, COALESCE(pr.full_name, u.email) AS user_name
       FROM user_subscriptions us
       JOIN subscription_plans sp ON sp.id = us.plan_id
       JOIN users u ON u.id = us.user_id
       LEFT JOIN profiles pr ON pr.user_id = u.id
       ORDER BY us.created_at DESC, us.id DESC
       LIMIT 40`,
      []
    ),
    query(`SELECT * FROM coupons ORDER BY is_active DESC, id DESC`, []),
    query(
      `SELECT po.id, po.order_code, po.user_id, po.program_id, po.total_idr, po.paid_at,
              p.title AS item_title, COALESCE(pr.full_name, u.email) AS buyer_name
       FROM program_orders po
       JOIN programs p ON p.id = po.program_id
       JOIN users u ON u.id = po.user_id
       LEFT JOIN profiles pr ON pr.user_id = u.id
       WHERE po.status = 'PAID'
         AND (
           NOT EXISTS (
             SELECT 1 FROM enrollments e
             WHERE e.user_id = po.user_id AND e.program_id = po.program_id AND e.status IN ('ACTIVE','COMPLETED')
           )
           OR NOT EXISTS (
             SELECT 1 FROM program_access_grants pag
             WHERE pag.user_id = po.user_id AND pag.program_id = po.program_id
               AND pag.source_type = 'PURCHASE' AND pag.status = 'ACTIVE'
           )
         )
       ORDER BY po.paid_at DESC`,
      []
    ),
    query(
      `SELECT so.id, so.order_code, so.user_id, so.plan_id, so.total_idr, so.paid_at,
              sp.name AS item_title, COALESCE(pr.full_name, u.email) AS buyer_name
       FROM subscription_orders so
       JOIN subscription_plans sp ON sp.id = so.plan_id
       JOIN users u ON u.id = so.user_id
       LEFT JOIN profiles pr ON pr.user_id = u.id
       WHERE so.status = 'PAID'
         AND NOT EXISTS (
           SELECT 1 FROM user_subscriptions us
           WHERE us.subscription_order_id = so.id
         )
       ORDER BY so.paid_at DESC`,
      []
    ),
    query(
      `SELECT p.*,
              (SELECT COUNT(*) FROM cv_review_subscriptions s WHERE s.plan_id = p.id AND s.status = 'ACTIVE' AND s.expires_at > UTC_TIMESTAMP()) AS active_count
       FROM cv_review_plans p
       ORDER BY p.sort_order ASC, p.id ASC`,
      []
    ),
    query(
      `SELECT o.id, o.order_code, o.total_idr, o.payment_method, o.bank_code, o.status, o.paid_at, o.created_at,
              p.name AS plan_name, u.email AS buyer_email, COALESCE(pr.full_name, u.email) AS buyer_name
       FROM cv_review_orders o
       JOIN cv_review_plans p ON p.id = o.plan_id
       JOIN users u ON u.id = o.user_id
       LEFT JOIN profiles pr ON pr.user_id = u.id
       ORDER BY o.created_at DESC, o.id DESC
       LIMIT 30`,
      []
    ),
  ]);

  const s = summaryRows[0] || {};
  const anomalies = [
    ...unsyncedProgramOrders.map((r) => ({
      type: "PROGRAM",
      orderId: Number(r.id),
      orderCode: r.order_code,
      buyerName: r.buyer_name,
      itemTitle: r.item_title,
      totalIdr: Number(r.total_idr ?? 0),
      paidAt: toIso(r.paid_at),
      issue: "Order PAID belum memiliki enrollment / purchase grant aktif",
    })),
    ...unsyncedSubOrders.map((r) => ({
      type: "SUBSCRIPTION",
      orderId: Number(r.id),
      orderCode: r.order_code,
      buyerName: r.buyer_name,
      itemTitle: r.item_title,
      totalIdr: Number(r.total_idr ?? 0),
      paidAt: toIso(r.paid_at),
      issue: "Order subscription PAID belum tercatat di user_subscriptions",
    })),
  ];

  return {
    summary: {
      programRevenueIdr: Number(s.program_rev ?? 0),
      programPaidCount: Number(s.program_paid_count ?? 0),
      subscriptionRevenueIdr: Number(s.sub_rev ?? 0),
      subscriptionPaidCount: Number(s.sub_paid_count ?? 0),
      cvReviewRevenueIdr: Number(s.cv_rev ?? 0),
      cvReviewPaidCount: Number(s.cv_paid_count ?? 0),
      mentoringRevenueIdr: Number(s.mentoring_rev ?? 0),
      mentoringPaidCount: Number(s.mentoring_paid_count ?? 0),
      totalRevenueIdr:
        Number(s.program_rev ?? 0) +
        Number(s.sub_rev ?? 0) +
        Number(s.cv_rev ?? 0) +
        Number(s.mentoring_rev ?? 0),
      activeSubscriptions: Number(s.active_subs ?? 0),
      activeCoupons: Number(s.active_coupons ?? 0),
      anomalyCount: anomalies.length,
    },
    programOrders: programOrders.map((r) => ({
      id: Number(r.id),
      orderCode: r.order_code,
      programTitle: r.program_title,
      buyerName: r.buyer_name,
      buyerEmail: r.buyer_email,
      originalPriceIdr: Number(r.original_price_idr ?? 0),
      discountIdr: Number(r.discount_idr ?? 0),
      totalIdr: Number(r.total_idr ?? 0),
      couponCode: r.coupon_code || "",
      paymentMethod: r.payment_method,
      bankCode: r.bank_code || "",
      gatewayTrxId: r.gateway_trx_id || "",
      status: r.status,
      paidAt: toIso(r.paid_at),
      createdAt: toIso(r.created_at),
    })),
    subscriptionPlans: subscriptionPlans.map((sp) => ({
      id: Number(sp.id),
      slug: sp.slug,
      name: sp.name,
      subtitle: sp.subtitle || "",
      durationMonths: Number(sp.duration_months),
      normalPriceIdr: Number(sp.normal_price_idr),
      promoPriceIdr: Number(sp.promo_price_idr),
      isFeatured: Number(sp.is_featured) === 1,
      badgeText: sp.badge_text || "",
      isActive: Number(sp.is_active) === 1,
      activeSubscribers: Number(sp.active_count ?? 0),
    })),
    subscriptionOrders: subscriptionOrders.map((r) => ({
      id: Number(r.id),
      orderCode: r.order_code,
      planName: r.plan_name,
      durationMonths: Number(r.duration_months),
      buyerName: r.buyer_name,
      buyerEmail: r.buyer_email,
      totalIdr: Number(r.total_idr ?? 0),
      paymentMethod: r.payment_method,
      bankCode: r.bank_code || "",
      status: r.status,
      paidAt: toIso(r.paid_at),
      createdAt: toIso(r.created_at),
    })),
    userSubscriptions: userSubscriptions.map((us) => ({
      id: Number(us.id),
      planName: us.plan_name,
      userName: us.user_name,
      userEmail: us.user_email,
      status: us.status,
      startsAt: toIso(us.starts_at),
      expiresAt: toIso(us.expires_at),
    })),
    coupons: coupons.map((c) => ({
      id: Number(c.id),
      code: c.code,
      discountType: c.discount_type,
      discountValue: Number(c.discount_value),
      maxUses: c.max_uses === null ? null : Number(c.max_uses),
      usedCount: Number(c.used_count ?? 0),
      isActive: Number(c.is_active) === 1,
      expiresAt: toIso(c.expires_at),
    })),
    reconciliation: anomalies,
    cvReviewPlans: cvPlans.map((p) => ({
      id: Number(p.id),
      slug: p.slug,
      name: p.name,
      durationDays: Number(p.duration_days),
      quotaLimit: p.quota_limit === null ? null : Number(p.quota_limit),
      priceIdr: Number(p.price_idr),
      badgeText: p.badge_text || "",
      isFeatured: Number(p.is_featured) === 1,
      isActive: Number(p.is_active) === 1,
      activeSubscribers: Number(p.active_count ?? 0),
    })),
    cvReviewOrders: cvOrders.map((o) => ({
      id: Number(o.id),
      orderCode: o.order_code,
      planName: o.plan_name,
      buyerName: o.buyer_name,
      buyerEmail: o.buyer_email,
      totalIdr: Number(o.total_idr),
      paymentMethod: o.payment_method,
      status: o.status,
      paidAt: toIso(o.paid_at),
      createdAt: toIso(o.created_at),
    })),
  };
}

export async function updateSubscriptionPlan({ actorId, id, body }) {
  if (!/^\d+$/.test(String(id))) return { ok: false, status: 400, message: "ID paket tidak valid." };
  const planId = Number(id);
  const [rows] = await pool.execute(`SELECT * FROM subscription_plans WHERE id = ? LIMIT 1`, [planId]);
  const current = rows[0];
  if (!current) return { ok: false, status: 404, message: "Paket langganan tidak ditemukan." };

  const name = typeof body.name === "string" && body.name.trim() ? body.name.trim().slice(0, 120) : current.name;
  const durationMonths =
    body.durationMonths !== undefined ? Number(body.durationMonths) : Number(current.duration_months);
  if (!Number.isInteger(durationMonths) || durationMonths < 1 || durationMonths > 36) {
    return { ok: false, status: 400, message: "Durasi paket harus antara 1 sampai 36 bulan." };
  }
  const normalPriceIdr = Number(body.normalPriceIdr ?? current.normal_price_idr);
  const promoPriceIdr = Number(body.promoPriceIdr ?? current.promo_price_idr);
  if (!Number.isInteger(normalPriceIdr) || normalPriceIdr < 0 || !Number.isInteger(promoPriceIdr) || promoPriceIdr < 0) {
    return { ok: false, status: 400, message: "Nominal harga paket tidak valid." };
  }
  const badgeText = typeof body.badgeText === "string" ? body.badgeText.trim().slice(0, 60) : current.badge_text;
  const isFeatured = typeof body.isFeatured === "boolean" ? (body.isFeatured ? 1 : 0) : Number(current.is_featured);
  const isActive = typeof body.isActive === "boolean" ? (body.isActive ? 1 : 0) : Number(current.is_active);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute(
      `UPDATE subscription_plans
       SET name = ?, duration_months = ?, normal_price_idr = ?, promo_price_idr = ?, badge_text = ?, is_featured = ?, is_active = ?
       WHERE id = ?`,
      [name, durationMonths, normalPriceIdr, promoPriceIdr, badgeText || null, isFeatured, isActive, planId]
    );

    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_SUBSCRIPTION_PLAN_UPDATE",
      module: "TRANSACTIONS",
      targetType: "SUBSCRIPTION_PLAN",
      targetId: planId,
      before: {
        name: current.name,
        durationMonths: Number(current.duration_months),
        normalPriceIdr: Number(current.normal_price_idr),
        promoPriceIdr: Number(current.promo_price_idr),
        isActive: Number(current.is_active) === 1,
      },
      after: { name, durationMonths, normalPriceIdr, promoPriceIdr, isActive: isActive === 1 },
    });

    await conn.commit();
    return { ok: true, status: 200 };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export async function updateCvReviewPlan({ actorId, id, body }) {
  if (!/^\d+$/.test(String(id))) return { ok: false, status: 400, message: "ID paket Review CV tidak valid." };
  const planId = Number(id);
  const [rows] = await pool.execute(`SELECT * FROM cv_review_plans WHERE id = ? LIMIT 1`, [planId]);
  const current = rows[0];
  if (!current) return { ok: false, status: 404, message: "Paket Review CV AI tidak ditemukan." };

  const name = typeof body.name === "string" && body.name.trim() ? body.name.trim().slice(0, 120) : current.name;
  const durationDays =
    body.durationDays !== undefined ? Number(body.durationDays) : Number(current.duration_days);
  if (!Number.isInteger(durationDays) || durationDays < 1 || durationDays > 365) {
    return { ok: false, status: 400, message: "Masa aktif paket harus antara 1 sampai 365 hari." };
  }

  let quotaLimit = current.quota_limit === null ? null : Number(current.quota_limit);
  if (body.quotaLimit !== undefined) {
    if (body.quotaLimit === null || body.quotaLimit === "") {
      quotaLimit = null;
    } else {
      const parsedQuota = Number(body.quotaLimit);
      if (!Number.isInteger(parsedQuota) || parsedQuota < 1 || parsedQuota > 1000) {
        return { ok: false, status: 400, message: "Kuota review harus antara 1 sampai 1000 atau kosongkan untuk Unlimited." };
      }
      quotaLimit = parsedQuota;
    }
  }

  const priceIdr = Number(body.priceIdr ?? current.price_idr);
  if (!Number.isInteger(priceIdr) || priceIdr < 0 || priceIdr > 100_000_000) {
    return { ok: false, status: 400, message: "Nominal harga paket Review CV tidak valid." };
  }

  const badgeText = typeof body.badgeText === "string" ? body.badgeText.trim().slice(0, 60) : current.badge_text;
  const isFeatured = typeof body.isFeatured === "boolean" ? (body.isFeatured ? 1 : 0) : Number(current.is_featured);
  const isActive = typeof body.isActive === "boolean" ? (body.isActive ? 1 : 0) : Number(current.is_active);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute(
      `UPDATE cv_review_plans
       SET name = ?, duration_days = ?, quota_limit = ?, price_idr = ?, badge_text = ?, is_featured = ?, is_active = ?
       WHERE id = ?`,
      [name, durationDays, quotaLimit, priceIdr, badgeText || null, isFeatured, isActive, planId]
    );

    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_CV_PLAN_UPDATE",
      module: "TRANSACTIONS",
      targetType: "CV_REVIEW_PLAN",
      targetId: planId,
      before: {
        name: current.name,
        durationDays: Number(current.duration_days),
        quotaLimit: current.quota_limit === null ? null : Number(current.quota_limit),
        priceIdr: Number(current.price_idr),
        isFeatured: Number(current.is_featured) === 1,
        isActive: Number(current.is_active) === 1,
      },
      after: {
        name,
        durationDays,
        quotaLimit,
        priceIdr,
        isFeatured: isFeatured === 1,
        isActive: isActive === 1,
      },
    });

    await conn.commit();
    return { ok: true, status: 200 };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export async function saveCoupon({ actorId, id, body }) {
  const code = typeof body?.code === "string" ? body.code.trim().toUpperCase().slice(0, 40) : "";
  const discountType = body?.discountType === "FIXED" ? "FIXED" : "PERCENT";
  const discountValue = Number(body?.discountValue ?? 0);
  const maxUses =
    body?.maxUses === "" || body?.maxUses === null || body?.maxUses === undefined
      ? null
      : Number(body.maxUses);
  const isActive = body?.isActive === false ? 0 : 1;
  const expiresAt =
    typeof body?.expiresAt === "string" && /^\d{4}-\d{2}-\d{2}/.test(body.expiresAt)
      ? `${body.expiresAt.slice(0, 10)} 23:59:59`
      : null;

  if (id) {
    if (!/^\d+$/.test(String(id))) return { ok: false, status: 400, message: "ID kupon tidak valid." };
    const cid = Number(id);
    const [rows] = await pool.execute(`SELECT * FROM coupons WHERE id = ? LIMIT 1`, [cid]);
    const current = rows[0];
    if (!current) return { ok: false, status: 404, message: "Kupon tidak ditemukan." };

    const nextActive = typeof body.isActive === "boolean" ? (body.isActive ? 1 : 0) : Number(current.is_active);
    const nextMax = body.maxUses !== undefined ? maxUses : current.max_uses;
    const nextVal =
      body.discountValue !== undefined && Number.isInteger(discountValue) && discountValue > 0
        ? discountValue
        : Number(current.discount_value);
    const nextType = body.discountType ? discountType : current.discount_type;
    if (nextType === "PERCENT" && (nextVal < 1 || nextVal > 100)) {
      return { ok: false, status: 400, message: "Diskon persen harus antara 1–100%." };
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute(
        `UPDATE coupons SET discount_type = ?, discount_value = ?, max_uses = ?, is_active = ?, expires_at = ? WHERE id = ?`,
        [nextType, nextVal, nextMax, nextActive, expiresAt ?? current.expires_at, cid]
      );
      await logAdminAuditWithConn(conn, {
        actorId,
        actorRole: "ADMIN",
        action: "ADMIN_COUPON_UPDATE",
        module: "TRANSACTIONS",
        targetType: "COUPON",
        targetId: cid,
        before: { code: current.code, isActive: Number(current.is_active) === 1 },
        after: { code: current.code, isActive: nextActive === 1, discountType: nextType, discountValue: nextVal },
      });
      await conn.commit();
      return { ok: true, status: 200 };
    } catch (err) {
      await conn.rollback().catch(() => {});
      throw err;
    } finally {
      conn.release();
    }
  }

  if (code.length < 3 || !/^[A-Z0-9_-]+$/.test(code)) {
    return { ok: false, status: 400, message: "Kode kupon minimal 3 karakter (huruf kapital, angka, -/_)." };
  }
  if (!Number.isInteger(discountValue) || discountValue <= 0) {
    return { ok: false, status: 400, message: "Nilai diskon harus lebih dari 0." };
  }
  if (discountType === "PERCENT" && discountValue > 100) {
    return { ok: false, status: 400, message: "Diskon persen maksimal 100%." };
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [exists] = await conn.execute(`SELECT id FROM coupons WHERE code = ? LIMIT 1 FOR UPDATE`, [code]);
    if (exists.length > 0) {
      await conn.rollback();
      return { ok: false, status: 409, message: "Kode kupon sudah digunakan." };
    }

    const [res] = await conn.execute(
      `INSERT INTO coupons (code, discount_type, discount_value, max_uses, used_count, is_active, expires_at)
       VALUES (?, ?, ?, ?, 0, ?, ?)`,
      [code, discountType, discountValue, maxUses, isActive, expiresAt]
    );

    const createdId = Number(res.insertId);
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_COUPON_CREATE",
      module: "TRANSACTIONS",
      targetType: "COUPON",
      targetId: createdId,
      after: { code, discountType, discountValue, maxUses, isActive: isActive === 1 },
    });
    await conn.commit();
    return { ok: true, status: 201, id: createdId };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

/**
 * Sinkronisasi akses untuk order yang sudah berstatus PAID namun aksesnya belum terbentuk.
 * Tidak pernah mengubah status PAID menjadi status lain.
 */
export async function reconcilePaidOrder({ actorId, type, orderCode }) {
  if (!orderCode || typeof orderCode !== "string") {
    return { ok: false, status: 400, message: "Kode order wajib diisi." };
  }

  if (type === "SUBSCRIPTION") {
    const [rows] = await pool.execute(
      `SELECT id, user_id, plan_id, duration_months, status, paid_at
       FROM subscription_orders
       WHERE order_code = ? AND status = 'PAID' LIMIT 1`,
      [orderCode]
    );
    const order = rows[0];
    if (!order) return { ok: false, status: 404, message: "Order subscription PAID tidak ditemukan." };

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [existingSub] = await conn.execute(
        `SELECT id FROM user_subscriptions WHERE subscription_order_id = ? LIMIT 1`,
        [order.id]
      );
      if (existingSub.length === 0) {
        await conn.execute(
          `INSERT INTO user_subscriptions (user_id, plan_id, subscription_order_id, status, starts_at, expires_at)
           VALUES (?, ?, ?, 'ACTIVE', COALESCE(?, UTC_TIMESTAMP()), DATE_ADD(COALESCE(?, UTC_TIMESTAMP()), INTERVAL ? MONTH))`,
          [order.user_id, order.plan_id, order.id, order.paid_at, order.paid_at, Number(order.duration_months || 1)]
        );
      }
      await syncUserSubscriptionAccess(order.user_id, conn);
      await logAdminAuditWithConn(conn, {
        actorId,
        actorRole: "ADMIN",
        action: "ADMIN_PAYMENT_RECONCILE",
        module: "TRANSACTIONS",
        targetType: "SUBSCRIPTION_ORDER",
        targetId: Number(order.id),
        after: { orderCode, synced: true },
      });
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    return { ok: true, status: 200 };
  }

  const [rows] = await pool.execute(
    `SELECT id, user_id, program_id, status, paid_at
     FROM program_orders
     WHERE order_code = ? AND status = 'PAID' LIMIT 1`,
    [orderCode]
  );
  const order = rows[0];
  if (!order) return { ok: false, status: 404, message: "Order program PAID tidak ditemukan." };

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute(
      `INSERT IGNORE INTO enrollments (user_id, program_id, order_id, status, payment_verified_at, enrolled_at)
       VALUES (?, ?, ?, 'ACTIVE', COALESCE(?, UTC_TIMESTAMP()), COALESCE(?, UTC_TIMESTAMP()))`,
      [order.user_id, order.program_id, order.id, order.paid_at, order.paid_at]
    );
    await conn.execute(
      `INSERT IGNORE INTO program_access_grants
         (user_id, program_id, source_type, program_order_id, user_subscription_id, status, expires_at)
       VALUES (?, ?, 'PURCHASE', ?, NULL, 'ACTIVE', NULL)`,
      [order.user_id, order.program_id, order.id]
    );
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_PAYMENT_RECONCILE",
      module: "TRANSACTIONS",
      targetType: "PROGRAM_ORDER",
      targetId: Number(order.id),
      after: { orderCode, synced: true },
    });
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return { ok: true, status: 200 };
}
