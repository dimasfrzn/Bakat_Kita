import "server-only";

import { randomUUID } from "node:crypto";
import prisma from "@/lib/db/prisma";
import { catalogSlugForCurriculumSlug } from "./curriculum-contract.js";

export const SUPPORTED_PAYMENT_METHODS = Object.freeze([
  "QRIS",
  "VIRTUAL_ACCOUNT",
  "CARD",
]);

export const SUPPORTED_BANKS = Object.freeze(["BCA", "MANDIRI", "BNI", "BRI"]);

export class PurchaseError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "PurchaseError";
    this.status = status;
  }
}

function generateCode(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomUUID()
    .replaceAll("-", "")
    .slice(0, 8)
    .toUpperCase()}`;
}

function normalizeCouponCode(code) {
  return typeof code === "string" ? code.trim().toUpperCase() : "";
}

function normalizeBankCode(bankCode) {
  return typeof bankCode === "string" ? bankCode.trim().toUpperCase() : null;
}

function serializePayment(payment) {
  return {
    id: String(payment.id),
    paymentCode: payment.payment_code,
    orderId: String(payment.order_id),
    amountIdr: payment.amount_idr,
    paymentMethod: payment.payment_method,
    bankCode: payment.bank_code,
    status: payment.status,
    externalRef: payment.external_ref,
    paidAt: payment.paid_at ? payment.paid_at.toISOString() : null,
    createdAt: payment.created_at.toISOString(),
  };
}

function serializeOrder(order) {
  return {
    id: String(order.id),
    orderCode: order.order_code,
    userId: String(order.user_id),
    programId: String(order.program_id),
    program: order.programs
      ? {
          id: String(order.programs.id),
          slug: order.programs.slug,
          title: order.programs.title,
          category: order.programs.category,
          categoryLabel: order.programs.category_label,
          imageUrl: order.programs.image_url,
        }
      : null,
    couponCode: order.coupon_code,
    originalPriceIdr: order.original_price_idr,
    discountIdr: order.discount_idr,
    totalIdr: order.total_idr,
    paymentMethod: order.payment_method,
    bankCode: order.bank_code,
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
 * Membuat order checkout baru di tabel program_orders.
 */
export async function createProgramOrder({
  userId,
  programSlug,
  couponCode,
  paymentMethod,
  bankCode,
}) {
  if (!SUPPORTED_PAYMENT_METHODS.includes(paymentMethod)) {
    throw new PurchaseError("Metode pembayaran tidak valid.", 400);
  }

  const normalizedBank = normalizeBankCode(bankCode);
  if (
    paymentMethod === "VIRTUAL_ACCOUNT" &&
    (!normalizedBank || !SUPPORTED_BANKS.includes(normalizedBank))
  ) {
    throw new PurchaseError(
      "Bank wajib dipilih untuk metode Virtual Account (BCA, MANDIRI, BNI, BRI).",
      400
    );
  }

  const userBigIntId = BigInt(userId);
  const normalizedCoupon = normalizeCouponCode(couponCode);

  const order = await prisma.$transaction(async (tx) => {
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
      throw new PurchaseError("Anda sudah memiliki program ini.", 409);
    }

    let coupon = null;
    if (normalizedCoupon) {
      coupon = await tx.coupons.findUnique({
        where: { code: normalizedCoupon },
      });
      const check = validateCouponRecord(coupon);
      if (!check.valid) {
        throw new PurchaseError(check.message, 400);
      }
    }

    const discountIdr = computeDiscountIdr(program.price_idr, coupon);
    const totalIdr = program.price_idr - discountIdr;
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    return tx.program_orders.create({
      data: {
        order_code: generateCode("ORD"),
        user_id: userBigIntId,
        program_id: program.id,
        coupon_id: coupon ? coupon.id : null,
        coupon_code: coupon ? coupon.code : null,
        original_price_idr: program.price_idr,
        discount_idr: discountIdr,
        total_idr: totalIdr,
        payment_method: paymentMethod,
        bank_code: normalizedBank,
        status: "PENDING",
        expires_at: expiresAt,
      },
      include: {
        programs: true,
        payments: true,
      },
    });
  });

  return serializeOrder(order);
}

/**
 * Mengambil detail program aktif untuk halaman checkout beserta status kepemilikan user.
 */
export async function getCheckoutProgramContext(userId, programSlug) {
  const program = await findActiveProgramBySlug(prisma, programSlug);
  if (!program) return null;

  const paidOrder = await prisma.program_orders.findFirst({
    where: {
      user_id: BigInt(userId),
      program_id: program.id,
      status: "PAID",
    },
    include: {
      programs: true,
      payments: { orderBy: { created_at: "desc" } },
    },
  });

  return {
    program: {
      id: String(program.id),
      slug: program.slug,
      title: program.title,
      description: program.description,
      pathName: program.category_label,
      category: program.category,
      price: program.price_idr,
      image: program.image_url || "/images/section-04-elearning/section4_course_html_css.png",
      skills: Array.isArray(program.skills) ? program.skills : [],
    },
    existingPaidOrder: paidOrder ? serializeOrder(paidOrder) : null,
  };
}

/**
 * Mengonversi order berstatus PAID menjadi format purchase untuk UI dashboard/roadmap/learning.
 */
export function toOwnedPurchaseDto(order) {
  const successPayment = order.payments?.find((p) => p.status === "SUCCESS") || order.payments?.[0] || null;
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
      image: order.program?.imageUrl || "/images/section-04-elearning/section4_course_html_css.png",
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
 * Mengambil detail satu order berdasarkan order_code milik pengguna yang sedang login.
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

  return order ? serializeOrder(order) : null;
}

/**
 * Memproses pembayaran order PENDING menjadi PAID dan mencatat transaksi ke program_payments.
 */
export async function confirmProgramPayment({ userId, orderCode, externalRef }) {
  if (typeof orderCode !== "string" || !orderCode.trim()) {
    throw new PurchaseError("Kode order wajib diisi.", 400);
  }

  const userBigIntId = BigInt(userId);
  const trimmedOrderCode = orderCode.trim();

  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.program_orders.findFirst({
      where: {
        order_code: trimmedOrderCode,
        user_id: userBigIntId,
      },
    });

    if (!order) {
      throw new PurchaseError("Order tidak ditemukan.", 404);
    }
    if (order.status === "PAID") {
      throw new PurchaseError("Order ini sudah dibayar.", 409);
    }
    if (order.status === "CANCELLED" || order.status === "EXPIRED") {
      throw new PurchaseError(`Order berstatus ${order.status}.`, 409);
    }
    if (order.expires_at && order.expires_at <= new Date()) {
      await tx.program_orders.update({
        where: { id: order.id },
        data: { status: "EXPIRED" },
      });
      throw new PurchaseError("Order sudah kedaluwarsa.", 409);
    }

    if (order.coupon_id) {
      const coupon = await tx.coupons.findUnique({
        where: { id: order.coupon_id },
      });
      const check = validateCouponRecord(coupon);
      if (!check.valid) {
        throw new PurchaseError(check.message, 409);
      }
      await tx.coupons.update({
        where: { id: coupon.id },
        data: { used_count: { increment: 1 } },
      });
    }

    const now = new Date();
    const payment = await tx.program_payments.create({
      data: {
        payment_code: generateCode("PAY"),
        order_id: order.id,
        amount_idr: order.total_idr,
        payment_method: order.payment_method,
        bank_code: order.bank_code,
        status: "SUCCESS",
        external_ref:
          typeof externalRef === "string" && externalRef.trim()
            ? externalRef.trim()
            : null,
        paid_at: now,
      },
    });

    const updatedOrder = await tx.program_orders.update({
      where: { id: order.id },
      data: {
        status: "PAID",
        paid_at: now,
      },
      include: {
        programs: true,
        payments: { orderBy: { created_at: "desc" } },
      },
    });

    return {
      order: serializeOrder(updatedOrder),
      payment: serializePayment(payment),
    };
  });

  return result;
}
