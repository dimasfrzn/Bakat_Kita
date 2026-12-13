import { calculateProgramPrice, findCourseBySlug, normalizeCouponCode } from "./course-catalog.js";

const STORE_KEY = "bakatkita.mock-purchase-store.v2";
const LEGACY_CHECKOUT_KEY = "bakatkita.mock-checkout.v1";
const LEGACY_TRANSACTION_KEY = "bakatkita.mock-transaction.v1";
const MOCK_BANKS = ["BCA", "Mandiri", "BNI", "BRI"];
const PAYMENT_METHODS = ["QRIS", "VIRTUAL_ACCOUNT", "CARD"];

function emptyStore() {
  return { checkouts: [], transactions: [], purchases: [] };
}

function readJson(key) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStore(store) {
  if (typeof window === "undefined") return false;
  try {
    const existingRaw = window.localStorage.getItem(STORE_KEY);
    if (existingRaw !== null) {
      let existing;
      try {
        existing = JSON.parse(existingRaw);
      } catch {
        existing = null;
      }
      if (!isStoredStore(existing) && !preserveCorruptStore(existingRaw)) return false;
    }
    window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isStoredStore(value) {
  return isRecord(value)
    && ["checkouts", "transactions", "purchases"].every((key) => Array.isArray(value[key]) && value[key].every(isRecord));
}

function preserveCorruptStore(raw) {
  if (typeof window === "undefined") return false;
  const backupKey = `${STORE_KEY}.preserved-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  try {
    window.localStorage.setItem(backupKey, raw);
    return window.localStorage.getItem(backupKey) === raw;
  } catch {
    return false;
  }
}

function migrateLegacyStore() {
  const store = emptyStore();
  const legacyCheckout = readJson(LEGACY_CHECKOUT_KEY);
  const legacyTransaction = readJson(LEGACY_TRANSACTION_KEY);

  // v1 data had no account identity. Keep it for old receipt lookups, but never
  // assign it to whichever account happens to open this browser next.
  if (isRecord(legacyCheckout) && typeof legacyCheckout.checkoutId === "string") {
    store.checkouts.push({ ...legacyCheckout, userId: null, legacy: true });
  }
  if (isRecord(legacyTransaction) && typeof legacyTransaction.transactionId === "string") {
    store.transactions.push({ ...legacyTransaction, userId: null, legacy: true });
  }
  if (store.checkouts.length || store.transactions.length) writeStore(store);
  return store;
}

function readStore() {
  const stored = readJson(STORE_KEY);
  if (isStoredStore(stored)) {
    return {
      checkouts: stored.checkouts,
      transactions: stored.transactions,
      purchases: stored.purchases,
    };
  }
  return migrateLegacyStore();
}

function requireAccountId(userId) {
  return typeof userId === "string" && userId.trim() ? userId.trim() : null;
}

function createId(prefix) {
  const randomPart = typeof window !== "undefined" && typeof window.crypto?.randomUUID === "function"
    ? window.crypto.randomUUID().replaceAll("-", "")
    : Math.random().toString(36).slice(2, 12);
  return `${prefix}-${Date.now().toString(36)}-${randomPart}`;
}

function normalizeCheckout(checkout) {
  if (!isRecord(checkout) || typeof checkout.programSlug !== "string") return null;
  const program = findCourseBySlug(checkout.programSlug);
  const coupon = normalizeCouponCode(checkout.coupon);
  const pricing = calculateProgramPrice(program, coupon);
  if (!program || !pricing || checkout.total !== pricing.total) return null;
  return { ...checkout, coupon, program, ...pricing };
}

function getPurchaseRecords(store, userId) {
  return store.purchases.filter((purchase) => purchase.userId === userId
    && typeof purchase.purchaseId === "string"
    && typeof purchase.programSlug === "string"
    && typeof purchase.transactionId === "string"
    && typeof purchase.purchasedAt === "string"
    && Number.isFinite(purchase.amount)
    && Number.isFinite(purchase.learningProgress)
    && purchase.paymentStatus === "SUCCESS"
    && purchase.accessStatus === "ACTIVE"
    && store.transactions.some((transaction) => transaction.transactionId === purchase.transactionId
      && transaction.userId === userId
      && transaction.status === "SUCCESS"));
}

export function getMockCheckout(checkoutId, userId) {
  const accountId = requireAccountId(userId);
  if (!accountId) return null;
  const store = readStore();
  const checkout = store.checkouts.find((item) => item.checkoutId === checkoutId
    && item.userId === accountId
    && item.status === "PENDING");
  return normalizeCheckout(checkout);
}

export function createMockCheckout(programSlug, userId) {
  const accountId = requireAccountId(userId);
  if (!accountId) return { ok: false, reason: "AUTH_REQUIRED" };
  const program = findCourseBySlug(programSlug);
  if (!program) return { ok: false, reason: "PROGRAM_NOT_FOUND" };

  const store = readStore();
  const existingPurchase = getPurchaseRecords(store, accountId).find((purchase) => purchase.programSlug === programSlug);
  if (existingPurchase) return { ok: false, reason: "DUPLICATE_PURCHASE", purchase: existingPurchase };

  const existingCheckout = store.checkouts.find((checkout) => checkout.userId === accountId
    && checkout.programSlug === programSlug
    && checkout.status === "PENDING");
  if (existingCheckout) return { ok: true, checkout: normalizeCheckout(existingCheckout) };

  const checkout = {
    checkoutId: createId("mock-checkout"),
    userId: accountId,
    programSlug,
    coupon: "",
    paymentMethod: "QRIS",
    bank: "BCA",
    status: "PENDING",
    createdAt: new Date().toISOString(),
    ...calculateProgramPrice(program),
  };
  const nextStore = { ...store, checkouts: [...store.checkouts, checkout] };
  if (!writeStore(nextStore)) return { ok: false, reason: "STORAGE_UNAVAILABLE" };
  return { ok: true, checkout: normalizeCheckout(checkout) };
}

export function updateMockCheckout({ checkoutId, userId, paymentMethod, bank, coupon }) {
  const accountId = requireAccountId(userId);
  if (!accountId) return { ok: false, reason: "AUTH_REQUIRED" };
  const store = readStore();
  const index = store.checkouts.findIndex((item) => item.checkoutId === checkoutId
    && item.userId === accountId
    && item.status === "PENDING");
  const current = index >= 0 ? normalizeCheckout(store.checkouts[index]) : null;
  if (!current) return { ok: false, reason: "CHECKOUT_NOT_FOUND" };
  if (paymentMethod && !PAYMENT_METHODS.includes(paymentMethod)) return { ok: false, reason: "INVALID_PAYMENT_METHOD" };
  if (bank && !MOCK_BANKS.includes(bank)) return { ok: false, reason: "INVALID_BANK" };

  const nextCoupon = normalizeCouponCode(coupon === undefined ? current.coupon : coupon);
  const pricing = calculateProgramPrice(current.program, nextCoupon);
  if (nextCoupon && !pricing.discount) return { ok: false, reason: "INVALID_COUPON" };
  const updated = {
    ...store.checkouts[index],
    ...pricing,
    coupon: nextCoupon,
    paymentMethod: paymentMethod || current.paymentMethod,
    bank: bank || current.bank,
  };
  const checkouts = [...store.checkouts];
  checkouts[index] = updated;
  if (!writeStore({ ...store, checkouts })) return { ok: false, reason: "STORAGE_UNAVAILABLE" };
  return { ok: true, checkout: normalizeCheckout(updated) };
}

export function simulateMockPayment(checkoutId, userId) {
  const accountId = requireAccountId(userId);
  if (!accountId) return { ok: false, reason: "AUTH_REQUIRED" };
  const store = readStore();
  const priorTransaction = store.transactions.find((transaction) => transaction.userId === accountId
    && transaction.checkoutId === checkoutId
    && transaction.status === "SUCCESS");
  if (priorTransaction) return { ok: true, transaction: priorTransaction };

  const checkoutIndex = store.checkouts.findIndex((item) => item.checkoutId === checkoutId
    && item.userId === accountId
    && item.status === "PENDING");
  const current = checkoutIndex >= 0 ? normalizeCheckout(store.checkouts[checkoutIndex]) : null;
  if (!current) return { ok: false, reason: "CHECKOUT_NOT_FOUND" };

  if (getPurchaseRecords(store, accountId).some((purchase) => purchase.programSlug === current.programSlug)) {
    return { ok: false, reason: "DUPLICATE_PURCHASE" };
  }

  const paidAt = new Date().toISOString();
  const transactionId = createId("mock-txn");
  const transaction = {
    transactionId,
    checkoutId,
    userId: accountId,
    invoiceNumber: `INV-BK-${paidAt.slice(0, 10).replaceAll("-", "")}-${transactionId.slice(-8).toUpperCase()}`,
    programSlug: current.programSlug,
    programTitle: current.program.title,
    careerPath: current.program.pathName,
    paymentMethod: current.paymentMethod,
    bank: current.paymentMethod === "VIRTUAL_ACCOUNT" ? current.bank : null,
    originalPrice: current.originalPrice,
    discount: current.discount,
    total: current.total,
    amount: current.total,
    status: "SUCCESS",
    paidAt,
    mock: true,
  };
  const purchase = {
    purchaseId: createId("mock-purchase"),
    userId: accountId,
    programSlug: current.programSlug,
    transactionId,
    invoiceNumber: transaction.invoiceNumber,
    paymentMethod: transaction.paymentMethod,
    paymentStatus: "SUCCESS",
    amount: transaction.amount,
    purchasedAt: paidAt,
    accessStatus: "ACTIVE",
    learningProgress: 0,
  };
  const checkouts = [...store.checkouts];
  checkouts[checkoutIndex] = { ...store.checkouts[checkoutIndex], status: "SUCCESS", transactionId };
  const nextStore = {
    ...store,
    checkouts,
    transactions: [...store.transactions, transaction],
    purchases: [...store.purchases, purchase],
  };
  if (!writeStore(nextStore)) return { ok: false, reason: "STORAGE_UNAVAILABLE" };
  return { ok: true, transaction, purchase };
}

export function getMockTransaction(transactionId, userId) {
  if (typeof transactionId !== "string" || !transactionId) return null;
  const transaction = readStore().transactions.find((item) => item.transactionId === transactionId && item.status === "SUCCESS" && item.mock === true);
  if (!transaction) return null;
  const accountId = requireAccountId(userId);
  if (!accountId || transaction.userId !== accountId) return null;
  return transaction;
}

export function getMockPurchaseByTransaction(transactionId, userId) {
  const accountId = requireAccountId(userId);
  if (!accountId || typeof transactionId !== "string") return null;
  const store = readStore();
  const purchase = getPurchaseRecords(store, accountId).find((item) => item.transactionId === transactionId);
  const program = purchase ? findCourseBySlug(purchase.programSlug) : null;
  return purchase && program ? { ...purchase, program } : null;
}

export function getMockPurchases(userId) {
  return getMockPurchaseSummary(userId).purchases;
}

export function getMockPurchaseSummary(userId) {
  const accountId = requireAccountId(userId);
  if (!accountId) return { purchases: [], unmappedPurchaseCount: 0 };
  const store = readStore();
  const records = getPurchaseRecords(store, accountId);
  const purchases = records
    .map((purchase) => {
      const program = findCourseBySlug(purchase.programSlug);
      const transaction = store.transactions.find((item) => item.transactionId === purchase.transactionId && item.userId === accountId);
      return program && transaction ? { ...purchase, program, transaction } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt));
  return {
    purchases,
    unmappedPurchaseCount: records.filter((purchase) => !findCourseBySlug(purchase.programSlug)).length,
  };
}

export function getMockTransactions(userId) {
  const accountId = requireAccountId(userId);
  if (!accountId) return [];
  return readStore().transactions
    .filter((transaction) => transaction.userId === accountId
      && typeof transaction.transactionId === "string"
      && typeof transaction.paidAt === "string"
      && transaction.status === "SUCCESS")
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt));
}

export const mockPaymentOptions = {
  methods: PAYMENT_METHODS,
  banks: MOCK_BANKS,
};
