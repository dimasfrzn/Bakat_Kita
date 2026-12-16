import "server-only";

import { randomInt } from "node:crypto";
import prisma from "@/lib/db/prisma";
import { resolveProgramImage } from "@/lib/programs/program-images";
import { recordUserActivity } from "@/lib/activity/log-activity";
import {
  createNotificationIdempotent,
  notifyUsersByRole,
} from "@/lib/notifications/notification-service";
import { getActiveSubscriptionSummary } from "@/lib/subscriptions/subscription-access-service";
import { catalogSlugForCurriculumSlug } from "./curriculum-contract.js";
import {
  createLocalGatewayPaymentInstruction,
  generateInternalTrxCode,
} from "./payment-gateway-adapter.js";

import {
  SUPPORTED_BANKS,
  SUPPORTED_PAYMENT_METHODS,
  validatePaymentSelection,
} from "../payments/payment-method-validator.js";

export { SUPPORTED_PAYMENT_METHODS, SUPPORTED_BANKS };

const PAYMENT_TTL_MS = 15 * 60 * 1000;

export class PurchaseError extends Error {
  constructor(message, status = 400, code = null) {
    super(message);
    this.name = "PurchaseError";
    this.status = status;
    this.code = code;
  }
}

function normalizeCouponCode(code) {
  return typeof code === "string" ? code.trim().toUpperCase() : "";
}

function serializePayment(payment) {
  return {
    id: String(payment.id),
    paymentCode: payment.payment_code,
    orderId: String(payment.order_id),
    amountIdr: payment.amount_idr,
    paymentMethod: payment.payment_method,
    bankCode: payment.bank_code,
    vaNumber: payment.va_number || null,
    qrisPayload: payment.qris_payload || null,
    gatewayTrxId: payment.gateway_trx_id || null,
    status: payment.status,
    externalRef: payment.external_ref,
    expiredAt: payment.expired_at ? payment.expired_at.toISOString() : null,
    paidAt: payment.paid_at ? payment.paid_at.toISOString() : null,
    createdAt: payment.created_at.toISOString(),
  };
}

function serializeOrder(order) {
  const latestPayment = Array.isArray(order.payments) ? order.payments[0] || null : null;
  return {
    id: String(order.id),
    orderCode: order.order_code,
    gatewayTrxId: order.gateway_trx_id || latestPayment?.gateway_trx_id || null,
    userId: String(order.user_id),
    programId: String(order.program_id),
    program: order.programs
      ? {
          id: String(order.programs.id),
          slug: order.programs.slug,
          title: order.programs.title,
          category: order.programs.category,
          categoryLabel: order.programs.category_label,
          imageUrl: resolveProgramImage(order.programs.image_url, order.programs.slug),
        }
      : null,
    couponCode: order.coupon_code,
    originalPriceIdr: order.original_price_idr,
    discountIdr: order.discount_idr,
    totalIdr: order.total_idr,
    paymentMethod: order.payment_method,
    bankCode: order.bank_code,
    vaNumber: latestPayment?.va_number || null,
    qrisPayload: latestPayment?.qris_payload || null,
    status: order.status,
    expiresAt: order.expires_at ? order.expires_at.toISOString() : null,
    paidAt: order.paid_at ? order.paid_at.toISOString() : null,
    createdAt: order.created_at.toISOString(),
    payments: Array.isArray(order.payments)
      ? order.payments.map(serializePayment)
      : [],
  };
}

function validateCouponRecord(coupon, now = new Date()) {
  if (!coupon || !coupon.is_active) {
    return { valid: false, message: "Kode kupon tidak ditemukan atau tidak aktif." };
  }
  if (coupon.expires_at && coupon.expires_at <= now) {
    return { valid: false, message: "Kode kupon sudah kedaluwarsa." };
  }
  if (coupon.max_uses !== null && coupon.used_count >= coupon.max_uses) {
    return { valid: false, message: "Kuota penggunaan kupon sudah habis." };
  }
  return { valid: true, message: "Kupon valid." };
}

function computeDiscountIdr(priceIdr, coupon) {
  if (!coupon) return 0;
  if (coupon.discount_type === "PERCENT") {
    return Math.min(
      priceIdr,
      Math.round((priceIdr * coupon.discount_value) / 100)
    );
  }
  return Math.min(priceIdr, coupon.discount_value);
}

async function findActiveProgramBySlug(db, programSlug) {
  if (typeof programSlug !== "string" || !programSlug.trim()) return null;
  const slug = programSlug.trim();
  const normalized = catalogSlugForCurriculumSlug(slug);
  const candidates = slug === normalized ? [slug] : [slug, normalized];
  return db.programs.findFirst({
    where: {
      slug: { in: candidates },
      is_active: true,
    },
  });
}

async function generateUniqueTrxCode(tx, now = new Date()) {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const prefix = `BK-TRX-${yyyy}${mm}${dd}-`;

  const todayCount = await tx.program_orders.count({
    where: {
      order_code: { startsWith: prefix },
    },
  });

  for (let offset = 1; offset <= 25; offset += 1) {
    const candidate = generateInternalTrxCode(todayCount + offset, now);
    const exists = await tx.program_orders.findUnique({
      where: { order_code: candidate },
      select: { id: true },
    });
    if (!exists) return candidate;
  }

  return `${prefix}${randomInt(1000, 9999)}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

async function expireStaleOrderIfNeeded(tx, order, now = new Date()) {
  if (
    order &&
    order.status === "PENDING" &&
    order.expires_at &&
    order.expires_at <= now
  ) {
    await tx.program_orders.updateMany({
      where: { id: order.id, status: "PENDING" },
      data: { status: "EXPIRED" },
    });
    await tx.program_payments.updateMany({
      where: { order_id: order.id, status: "PENDING" },
      data: { status: "EXPIRED" },
    });
    return tx.program_orders.findUnique({
      where: { id: order.id },
      include: {
        programs: true,
        payments: { orderBy: { created_at: "desc" } },
      },
    });
  }
  return order;
}

/**
 * Memvalidasi kode kupon terhadap program tertentu dan mengembalikan rincian harga.
 */
export async function validateCouponForProgram({ programSlug, couponCode }) {
  const program = await findActiveProgramBySlug(prisma, programSlug);
  if (!program) {
    throw new PurchaseError("Program tidak ditemukan.", 404);
  }

  const normalizedCode = normalizeCouponCode(couponCode);
  if (!normalizedCode) {
    return {
      valid: false,
      message: "Kode kupon tidak boleh kosong.",
      pricing: {
        originalPriceIdr: program.price_idr,
        discountIdr: 0,
        totalIdr: program.price_idr,
        couponCode: null,
      },
    };
  }

  const coupon = await prisma.coupons.findUnique({
    where: { code: normalizedCode },
  });
  const check = validateCouponRecord(coupon);
  if (!check.valid) {
    return {
      valid: false,
      message: check.message,
      pricing: {
        originalPriceIdr: program.price_idr,
        discountIdr: 0,
        totalIdr: program.price_idr,
        couponCode: null,
      },
    };
  }

  const discountIdr = computeDiscountIdr(program.price_idr, coupon);
  return {
    valid: true,
    message: "Kupon berhasil diterapkan.",
    pricing: {
      originalPriceIdr: program.price_idr,
      discountIdr,
      totalIdr: program.price_idr - discountIdr,
      couponCode: coupon.code,
      discountType: coupon.discount_type,
      discountValue: coupon.discount_value,
    },
  };
}

/**
 * Membuat order & instruksi pembayaran dinamis (VA / QRIS) atau me-reuse transaksi PENDING yang masih aktif.
 */
export async function createProgramOrder({
  userId,
  programSlug,
  couponCode,
  paymentMethod,
  bankCode,
}) {
  const selection = validatePaymentSelection({ paymentMethod, bankCode });
  if (!selection.ok) {
    throw new PurchaseError(selection.message, 400, selection.code);
  }
  const normalizedMethod = selection.paymentMethod;
  const normalizedBank = selection.bankCode;

  const userBigIntId = BigInt(userId);
  const normalizedCoupon = normalizeCouponCode(couponCode);

  const result = await prisma.$transaction(async (tx) => {
    const now = new Date();

    // Serialize order creation per user to prevent duplicate PENDING orders under concurrency
    const lockedUsers = await tx.$queryRaw`
      SELECT id FROM users
      WHERE id = ${userBigIntId} AND deleted_at IS NULL
      LIMIT 1
      FOR UPDATE
    `;
    if (!Array.isArray(lockedUsers) || lockedUsers.length === 0) {
      throw new PurchaseError(
        "Akun pengguna tidak ditemukan atau sesi sudah tidak berlaku. Silakan login ulang.",
        401,
        "INVALID_USER"
      );
    }

    const activeSubs = await tx.$queryRaw`
      SELECT id FROM user_subscriptions
      WHERE user_id = ${userBigIntId}
        AND status = 'ACTIVE'
        AND starts_at <= UTC_TIMESTAMP()
        AND expires_at > UTC_TIMESTAMP()
      LIMIT 1
    `;
    if (Array.isArray(activeSubs) && activeSubs.length > 0) {
      throw new PurchaseError(
        "Pembelian program satuan diblokir selama paket subscription masih aktif. Kamu sudah dapat langsung mengakses program ini.",
        403,
        "ACTIVE_SUBSCRIPTION"
      );
    }

    const program = await findActiveProgramBySlug(tx, programSlug);
    if (!program) {
      throw new PurchaseError("Program tidak ditemukan.", 404);
    }

    const alreadyPaid = await tx.program_orders.findFirst({
      where: {
        user_id: userBigIntId,
        program_id: program.id,
        status: "PAID",
      },
      select: { id: true },
    });
    if (alreadyPaid) {
      throw new PurchaseError("Anda sudah terdaftar pada program ini.", 409);
    }

    // Lock any existing PENDING orders for this user+program
    await tx.$executeRaw`
      SELECT id FROM program_orders
      WHERE user_id = ${userBigIntId} AND program_id = ${program.id} AND status = 'PENDING'
      FOR UPDATE
    `;

    // Expire any stale PENDING orders and their PENDING payments atomically
    const staleOrders = await tx.program_orders.findMany({
      where: {
        user_id: userBigIntId,
        program_id: program.id,
        status: "PENDING",
        expires_at: { lte: now },
      },
      select: { id: true },
    });
    if (staleOrders.length > 0) {
      const staleOrderIds = staleOrders.map((o) => o.id);
      await tx.program_orders.updateMany({
        where: { id: { in: staleOrderIds }, status: "PENDING" },
        data: { status: "EXPIRED" },
      });
      await tx.program_payments.updateMany({
        where: { order_id: { in: staleOrderIds }, status: "PENDING" },
        data: { status: "EXPIRED" },
      });
    }

    // Check for an active non-expired PENDING order
    const existingPending = await tx.program_orders.findFirst({
      where: {
        user_id: userBigIntId,
        program_id: program.id,
        status: "PENDING",
        expires_at: { gt: now },
      },
      orderBy: { created_at: "desc" },
      include: {
        programs: true,
        payments: { orderBy: { created_at: "desc" } },
      },
    });

    if (existingPending) {
      const sameMethod =
        existingPending.payment_method === normalizedMethod &&
        (existingPending.bank_code || null) === (normalizedBank || null) &&
        (existingPending.coupon_code || null) === (normalizedCoupon || null);

      if (sameMethod) {
        return { order: existingPending, reused: true };
      }

      // User intentionally selected a different bank/method -> cancel old pending order first
      await tx.program_orders.update({
        where: { id: existingPending.id },
        data: { status: "CANCELLED" },
      });
      await tx.program_payments.updateMany({
        where: { order_id: existingPending.id, status: "PENDING" },
        data: { status: "FAILED" },
      });
    }

    let coupon = null;
    if (normalizedCoupon) {
      coupon = await tx.coupons.findUnique({
        where: { code: normalizedCoupon },
      });
      const check = validateCouponRecord(coupon, now);
      if (!check.valid) {
        throw new PurchaseError(check.message, 400);
      }
    }

    const discountIdr = computeDiscountIdr(program.price_idr, coupon);
    const totalIdr = Math.max(0, program.price_idr - discountIdr);
    const expiresAt = new Date(now.getTime() + PAYMENT_TTL_MS);
    const trxCode = await generateUniqueTrxCode(tx, now);
    const instruction = createLocalGatewayPaymentInstruction({
      trxCode,
      paymentMethod: normalizedMethod,
      bankCode: normalizedBank,
      amountIdr: totalIdr,
    });

    const createdOrder = await tx.program_orders.create({
      data: {
        order_code: trxCode,
        user_id: userBigIntId,
        program_id: program.id,
        coupon_id: coupon ? coupon.id : null,
        coupon_code: coupon ? coupon.code : null,
        original_price_idr: program.price_idr,
        discount_idr: discountIdr,
        total_idr: totalIdr,
        payment_method: normalizedMethod,
        bank_code: normalizedBank,
        gateway_trx_id: instruction.gatewayTrxId,
        status: "PENDING",
        expires_at: expiresAt,
      },
    });

    await tx.program_payments.create({
      data: {
        payment_code: `PAY-${trxCode}`,
        order_id: createdOrder.id,
        amount_idr: totalIdr,
        payment_method: normalizedMethod,
        bank_code: normalizedBank,
        va_number: instruction.vaNumber,
        qris_payload: instruction.qrisPayload,
        gateway_trx_id: instruction.gatewayTrxId,
        status: "PENDING",
        expired_at: expiresAt,
      },
    });

    const fullOrder = await tx.program_orders.findUnique({
      where: { id: createdOrder.id },
      include: {
        programs: true,
        payments: { orderBy: { created_at: "desc" } },
      },
    });

    return { order: fullOrder, reused: false };
  });

  return {
    ...serializeOrder(result.order),
    reused: result.reused,
  };
}

/**
 * Mengambil detail program aktif untuk halaman checkout beserta order PAID atau PENDING yang masih aktif.
 */
export async function getCheckoutProgramContext(userId, programSlug) {
  const program = await findActiveProgramBySlug(prisma, programSlug);
  if (!program) return null;

  const userBigIntId = BigInt(userId);
  const now = new Date();
  const activeSubscription = await getActiveSubscriptionSummary(userId);

  const paidOrder = await prisma.program_orders.findFirst({
    where: {
      user_id: userBigIntId,
      program_id: program.id,
      status: "PAID",
    },
    include: {
      programs: true,
      payments: { orderBy: { created_at: "desc" } },
    },
  });

  let pendingOrder = null;
  if (!paidOrder) {
    const candidate = await prisma.program_orders.findFirst({
      where: {
        user_id: userBigIntId,
        program_id: program.id,
        status: "PENDING",
      },
      orderBy: { created_at: "desc" },
      include: {
        programs: true,
        payments: { orderBy: { created_at: "desc" } },
      },
    });

    if (candidate) {
      const checked = await expireStaleOrderIfNeeded(prisma, candidate, now);
      if (checked?.status === "PENDING") {
        pendingOrder = checked;
      }
    }
  }

  return {
    program: {
      id: String(program.id),
      slug: program.slug,
      title: program.title,
      description: program.description,
      pathName: program.category_label,
      category: program.category,
      price: program.price_idr,
      image: resolveProgramImage(
        program.image_url,
        program.slug,
        "/images/section-04-elearning/section4_course_html_css.png"
      ),
      skills: Array.isArray(program.skills) ? program.skills : [],
    },
    existingPaidOrder: paidOrder ? serializeOrder(paidOrder) : null,
    activePendingOrder: pendingOrder ? serializeOrder(pendingOrder) : null,
    activeSubscription,
  };
}

/**
 * Mengonversi order berstatus PAID menjadi format purchase untuk UI dashboard/roadmap/learning.
 */
export function toOwnedPurchaseDto(order) {
  const successPayment =
    order.payments?.find((p) => p.status === "SUCCESS") ||
    order.payments?.[0] ||
    null;
  return {
    purchaseId: order.orderCode,
    userId: order.userId,
    programSlug: order.program?.slug || "",
    amount: order.totalIdr,
    paymentStatus: "SUCCESS",
    accessStatus: "ACTIVE",
    learningProgress: 0,
    paidAt: order.paidAt,
    transaction: {
      transactionId: successPayment?.paymentCode || order.orderCode,
      invoiceNumber: order.orderCode,
      userId: order.userId,
      status: "SUCCESS",
      paymentMethod: order.paymentMethod,
      bank: order.bankCode,
      total: order.totalIdr,
      paidAt: order.paidAt,
    },
    program: {
      slug: order.program?.slug || "",
      title: order.program?.title || "",
      pathName: order.program?.categoryLabel || "",
      image:
        order.program?.imageUrl ||
        "/images/section-04-elearning/section4_course_html_css.png",
    },
  };
}

/**
 * Mengambil seluruh daftar order milik pengguna yang sedang login.
 */
export async function listUserOrders(userId) {
  const orders = await prisma.program_orders.findMany({
    where: { user_id: BigInt(userId) },
    orderBy: { created_at: "desc" },
    include: {
      programs: true,
      payments: { orderBy: { created_at: "desc" } },
    },
  });

  return orders.map(serializeOrder);
}

/**
 * Mengambil detail satu order berdasarkan order_code milik pengguna yang sedang login,
 * sekaligus memperbarui status EXPIRED jika batas waktu sudah lewat.
 */
export async function getUserOrderByCode(userId, orderCode) {
  if (typeof orderCode !== "string" || !orderCode.trim()) return null;

  const order = await prisma.program_orders.findFirst({
    where: {
      order_code: orderCode.trim(),
      user_id: BigInt(userId),
    },
    include: {
      programs: true,
      payments: { orderBy: { created_at: "desc" } },
    },
  });

  if (!order) return null;
  const checked = await expireStaleOrderIfNeeded(prisma, order, new Date());
  return checked ? serializeOrder(checked) : null;
}

/**
 * Verifikasi webhook / callback pembayaran secara idempotent dan atomik:
 * 1. Mengubah program_orders -> PAID (hanya jika status saat ini PENDING)
 * 2. Mengubah program_payments -> SUCCESS
 * 3. Mengaktifkan enrollments -> ACTIVE (progres awal 0%)
 */
export async function processPaymentWebhook({
  orderCode,
  gatewayTrxId,
  amountIdr,
  externalRef,
  expectedUserId = null,
}) {
  const hasOrderCode = typeof orderCode === "string" && orderCode.trim().length > 0;
  const hasGatewayTrx =
    typeof gatewayTrxId === "string" && gatewayTrxId.trim().length > 0;

  if (!hasOrderCode && !hasGatewayTrx) {
    throw new PurchaseError("ID transaksi wajib diisi.", 400);
  }

  const txResult = await prisma.$transaction(async (tx) => {
    const now = new Date();
    // Row-level lock on program_orders to prevent concurrent double-settlement
    if (hasOrderCode) {
      await tx.$executeRaw`SELECT id FROM program_orders WHERE order_code = ${orderCode.trim()} LIMIT 1 FOR UPDATE`;
    } else {
      await tx.$executeRaw`SELECT id FROM program_orders WHERE gateway_trx_id = ${gatewayTrxId.trim()} LIMIT 1 FOR UPDATE`;
    }

    const order = await tx.program_orders.findFirst({
      where: hasOrderCode
        ? { order_code: orderCode.trim() }
        : { gateway_trx_id: gatewayTrxId.trim() },
      include: {
        programs: true,
        payments: { orderBy: { created_at: "desc" } },
      },
    });

    if (!order) {
      throw new PurchaseError("Transaksi tidak ditemukan.", 404);
    }

    if (expectedUserId !== null && order.user_id !== BigInt(expectedUserId)) {
      throw new PurchaseError("Anda tidak memiliki akses ke transaksi ini.", 403);
    }

    if (
      hasOrderCode &&
      hasGatewayTrx &&
      String(order.gateway_trx_id || "").trim() !== gatewayTrxId.trim()
    ) {
      throw new PurchaseError(
        "Referensi gateway transaksi tidak cocok dengan order.",
        409,
        "GATEWAY_TRX_MISMATCH"
      );
    }

    if (order.status === "PAID") {
      // Idempotent handling: do not re-process or re-mutate enrollments when already PAID
      const existingPayment = order.payments?.[0] || null;
      return {
        alreadyProcessed: true,
        order: serializeOrder(order),
        payment: existingPayment ? serializePayment(existingPayment) : null,
      };
    }

    if (order.status === "CANCELLED" || order.status === "EXPIRED" || order.status === "FAILED") {
      throw new PurchaseError(`Transaksi berstatus ${order.status}.`, 409);
    }

    if (order.expires_at && order.expires_at <= now) {
      const expiredOrder = await expireStaleOrderIfNeeded(tx, order, now);
      return {
        expired: true,
        alreadyProcessed: false,
        order: serializeOrder(expiredOrder),
        payment: expiredOrder?.payments?.[0]
          ? serializePayment(expiredOrder.payments[0])
          : null,
      };
    }

    if (
      amountIdr !== undefined &&
      amountIdr !== null &&
      Number(amountIdr) !== Number(order.total_idr)
    ) {
      throw new PurchaseError(
        `Nominal pembayaran tidak sesuai (diharapkan Rp ${order.total_idr}).`,
        422
      );
    }

    if (order.coupon_id) {
      // Current-read lock on coupons row (avoids stale REPEATABLE READ snapshot from findUnique)
      const couponRows = await tx.$queryRaw`
        SELECT id, code, discount_type, discount_value, max_uses, used_count, is_active, expires_at
        FROM coupons
        WHERE id = ${order.coupon_id}
        LIMIT 1
        FOR UPDATE
      `;
      const coupon = Array.isArray(couponRows) ? couponRows[0] || null : null;
      const check = validateCouponRecord(coupon, now);
      if (!check.valid) {
        throw new PurchaseError(check.message, 409);
      }
      const couponUpd = await tx.$executeRaw`
        UPDATE coupons
        SET used_count = used_count + 1
        WHERE id = ${coupon.id}
          AND is_active = 1
          AND (max_uses IS NULL OR used_count < max_uses)
      `;
      if (Number(couponUpd) !== 1) {
        throw new PurchaseError("Kuota penggunaan kupon sudah habis.", 409);
      }
    }

    const updatedCount = await tx.program_orders.updateMany({
      where: {
        id: order.id,
        status: "PENDING",
      },
      data: {
        status: "PAID",
        paid_at: now,
      },
    });

    if (updatedCount.count !== 1) {
      throw new PurchaseError("Transaksi sedang atau sudah diproses.", 409);
    }

    const pendingPayment = order.payments?.find((p) => p.status === "PENDING") || null;
    const safeExternalRef =
      typeof externalRef === "string" && externalRef.trim()
        ? externalRef.trim()
        : order.gateway_trx_id || null;

    let payment;
    if (pendingPayment) {
      payment = await tx.program_payments.update({
        where: { id: pendingPayment.id },
        data: {
          status: "SUCCESS",
          external_ref: safeExternalRef,
          paid_at: now,
        },
      });
    } else {
      payment = await tx.program_payments.create({
        data: {
          payment_code: `PAY-${order.order_code}`,
          order_id: order.id,
          amount_idr: order.total_idr,
          payment_method: order.payment_method,
          bank_code: order.bank_code,
          gateway_trx_id: order.gateway_trx_id,
          status: "SUCCESS",
          external_ref: safeExternalRef,
          paid_at: now,
        },
      });
    }

    // Atomically activate user enrollment for this program
    await tx.$executeRaw`
      INSERT INTO enrollments
        (status, user_id, class_id, program_id, order_id, payment_id, payment_verified_at, enrolled_at, updated_at)
      VALUES
        ('ACTIVE', ${order.user_id}, NULL, ${order.program_id}, ${order.id}, ${payment.id}, ${now}, ${now}, ${now})
      ON DUPLICATE KEY UPDATE
        status = IF(status = 'COMPLETED', 'COMPLETED', 'ACTIVE'),
        order_id = VALUES(order_id),
        payment_id = VALUES(payment_id),
        payment_verified_at = VALUES(payment_verified_at),
        updated_at = VALUES(updated_at)
    `;

    await tx.$executeRaw`
      INSERT IGNORE INTO program_access_grants
        (user_id, program_id, source_type, program_order_id, user_subscription_id, status, expires_at)
      VALUES
        (${order.user_id}, ${order.program_id}, 'PURCHASE', ${order.id}, NULL, 'ACTIVE', NULL)
    `;

    const updatedOrder = await tx.program_orders.findUnique({
      where: { id: order.id },
      include: {
        programs: true,
        payments: { orderBy: { created_at: "desc" } },
      },
    });

    return {
      alreadyProcessed: false,
      order: serializeOrder(updatedOrder),
      payment: serializePayment(payment),
    };
  });

  if (txResult.expired) {
    await notifyUsersByRole({
      role: "ADMIN",
      type: "ADMIN_PAYMENT_REVIEW",
      title: `Webhook Order Kedaluwarsa: ${txResult.order.orderCode}`,
      body: `Order ${txResult.order.orderCode} menerima konfirmasi setelah melewati batas waktu pembayaran.`,
      linkUrl: "/admin/finance",
      eventKeyPrefix: `admin_prog_exp_wh:${txResult.order.id}`,
      referenceType: "PROGRAM_ORDER",
      referenceId: txResult.order.id,
    });
    throw new PurchaseError("Batas waktu pembayaran transaksi ini telah berakhir (EXPIRED).", 409);
  }

  if (!txResult.alreadyProcessed && txResult.order) {
    await recordUserActivity({
      userId: txResult.order.userId,
      activityType: "PROGRAM_PURCHASED",
      title: "Membeli program belajar",
      detail: txResult.order.program?.title || "Program Belajar",
      targetType: "PROGRAM_ORDER",
      targetId: txResult.order.id,
      dedupeKey: `order_paid:${txResult.order.id}`,
      dedupeWindowSeconds: 0,
    });

    const progTitle = txResult.order.program?.title || "Program Belajar";
    const progSlug = txResult.order.program?.slug || "";
    await Promise.all([
      createNotificationIdempotent({
        userId: txResult.order.userId,
        type: "PAYMENT_VERIFIED",
        title: `Pembayaran Berhasil: ${progTitle}`,
        body: `Pembayaran order ${txResult.order.orderCode} telah terverifikasi. Terima kasih telah bergabung di BakatKita.`,
        linkUrl: "/profile?tab=transactions",
        eventKey: `prog_paid:${txResult.order.id}`,
        referenceType: "PROGRAM_ORDER",
        referenceId: txResult.order.id,
      }),
      createNotificationIdempotent({
        userId: txResult.order.userId,
        type: "PROGRAM_ACCESS_ACTIVATED",
        title: `Akses Program Aktif: ${progTitle}`,
        body: `Program ${progTitle} sudah aktif di akun Anda. Mulai belajar sekarang melalui Learning Roadmap.`,
        linkUrl: progSlug ? `/roadmap?program=${encodeURIComponent(progSlug)}` : "/roadmap",
        eventKey: `prog_access:${txResult.order.id}`,
        referenceType: "PROGRAM_ORDER",
        referenceId: txResult.order.id,
      }),
    ]);
  }

  return txResult;
}

export async function confirmProgramPayment({ userId, orderCode, externalRef }) {
  return processPaymentWebhook({
    orderCode,
    externalRef,
    expectedUserId: userId,
  });
}
