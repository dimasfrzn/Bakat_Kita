import test from "node:test";
import assert from "node:assert/strict";
import { calculateProgramPrice, courseCatalog, normalizeCouponCode } from "../lib/elearning/course-catalog.js";
import {
  createMockCheckout,
  getMockPurchaseByTransaction,
  getMockPurchases,
  getMockPurchaseSummary,
  getMockTransaction,
  getMockTransactions,
  simulateMockPayment,
  updateMockCheckout,
} from "../lib/elearning/mock-purchase-service.js";

const STORE_KEY = "bakatkita.mock-purchase-store.v2";

function makeStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
    keys() { return [...values.keys()]; },
    clear() { values.clear(); },
  };
}

function withStorage(callback) {
  globalThis.window = { localStorage: makeStorage() };
  try {
    callback(window.localStorage);
  } finally {
    delete globalThis.window;
  }
}

test("coupon normalization, catalog prices, and MULAI10 remain unchanged", () => {
  const program = courseCatalog.find((item) => item.slug === "javascript-programming");
  assert.deepEqual(courseCatalog.map((item) => item.price), [299000, 399000, 599000, 699000, 399000, 299000, 499000, 249000, 399000, 499000]);
  for (const coupon of [null, undefined, "", "   ", 10, {}, false]) {
    assert.equal(normalizeCouponCode(coupon), "");
    assert.equal(calculateProgramPrice(program, coupon).total, 399000);
  }
  assert.equal(calculateProgramPrice(program, "  mulai10 ").total, 359100);
});

test("one account can purchase multiple programs without overwriting records or progress", () => {
  withStorage((storage) => {
    const userId = "user-101";
    const programA = "html-css-fundamentals";
    const programB = "javascript-programming";
    const checkoutA = createMockCheckout(programA, userId);
    assert.equal(checkoutA.ok, true);
    assert.equal(checkoutA.checkout.paymentMethod, "QRIS");
    assert.deepEqual(getMockPurchases(userId), []);
    assert.equal(simulateMockPayment(checkoutA.checkout.checkoutId, "user-other").reason, "CHECKOUT_NOT_FOUND");

    const couponResult = updateMockCheckout({ checkoutId: checkoutA.checkout.checkoutId, userId, coupon: "MULAI10" });
    assert.equal(couponResult.ok, true);
    assert.equal(couponResult.checkout.total, 269100);
    const paymentA = simulateMockPayment(checkoutA.checkout.checkoutId, userId);
    assert.equal(paymentA.ok, true);
    assert.equal(paymentA.transaction.total, 269100);
    assert.equal(paymentA.purchase.learningProgress, 0);

    const firstStore = JSON.parse(storage.getItem(STORE_KEY));
    firstStore.purchases[0].learningProgress = 42;
    storage.setItem(STORE_KEY, JSON.stringify(firstStore));

    const checkoutB = createMockCheckout(programB, userId);
    assert.equal(checkoutB.ok, true);
    assert.notEqual(checkoutA.checkout.checkoutId, checkoutB.checkout.checkoutId);
    assert.deepEqual(getMockPurchases(userId).map((purchase) => purchase.programSlug), [programA]);
    assert.equal(getMockTransactions(userId).length, 1);

    const paymentB = simulateMockPayment(checkoutB.checkout.checkoutId, userId);
    assert.equal(paymentB.ok, true);
    assert.notEqual(paymentA.transaction.transactionId, paymentB.transaction.transactionId);
    assert.notEqual(paymentA.transaction.invoiceNumber, paymentB.transaction.invoiceNumber);
    const purchases = getMockPurchases(userId);
    assert.equal(purchases.length, 2);
    assert.deepEqual(new Set(purchases.map((purchase) => purchase.programSlug)), new Set([programA, programB]));
    assert.equal(purchases.find((purchase) => purchase.programSlug === programA).learningProgress, 42);
    assert.equal(purchases.find((purchase) => purchase.programSlug === programB).learningProgress, 0);
    assert.notEqual(purchases[0].purchaseId, purchases[1].purchaseId);
    assert.deepEqual(getMockTransactions(userId).map((transaction) => transaction.programSlug).sort(), [programA, programB].sort());
  });
});

test("duplicate purchases are blocked and pending checkouts do not grant access", () => {
  withStorage(() => {
    const userId = "user-201";
    const checkout = createMockCheckout("figma-prototyping", userId);
    assert.equal(checkout.ok, true);
    assert.deepEqual(getMockPurchases(userId), []);
    assert.deepEqual(getMockTransactions(userId), []);

    const paid = simulateMockPayment(checkout.checkout.checkoutId, userId);
    assert.equal(paid.ok, true);
    const duplicate = createMockCheckout("figma-prototyping", userId);
    assert.equal(duplicate.ok, false);
    assert.equal(duplicate.reason, "DUPLICATE_PURCHASE");
    assert.equal(duplicate.purchase.purchaseId, paid.purchase.purchaseId);
    assert.equal(getMockPurchases(userId).length, 1);
  });
});

test("success lookup is transaction-specific and isolated by account", () => {
  withStorage(() => {
    const checkout = createMockCheckout("sql-data-analytics", "user-a");
    const paid = simulateMockPayment(checkout.checkout.checkoutId, "user-a");
    const transactionId = paid.transaction.transactionId;

    assert.equal(getMockTransaction(transactionId, "user-a").programSlug, "sql-data-analytics");
    assert.equal(getMockPurchaseByTransaction(transactionId, "user-a").program.slug, "sql-data-analytics");
    assert.equal(getMockTransaction(transactionId, "user-b"), null);
    assert.equal(getMockPurchaseByTransaction(transactionId, "user-b"), null);
    assert.deepEqual(getMockPurchases("user-b"), []);
    assert.equal(getMockTransaction("not-a-transaction", "user-a"), null);

    const otherAccountCheckout = createMockCheckout("sql-data-analytics", "user-b");
    const otherAccountPayment = simulateMockPayment(otherAccountCheckout.checkout.checkoutId, "user-b");
    assert.equal(otherAccountPayment.ok, true);
    assert.equal(getMockPurchases("user-b")[0].programSlug, "sql-data-analytics");
    assert.equal(getMockTransactions("user-a").length, 1);
  });
});

test("all three mock payment methods create independent successful purchase records", () => {
  withStorage(() => {
    const userId = "user-methods";
    const cases = [
      ["html-css-fundamentals", "QRIS"],
      ["javascript-programming", "VIRTUAL_ACCOUNT"],
      ["sql-data-analytics", "CARD"],
    ];
    const results = cases.map(([slug, method]) => {
      const checkout = createMockCheckout(slug, userId);
      assert.equal(checkout.ok, true);
      const update = updateMockCheckout({ checkoutId: checkout.checkout.checkoutId, userId, paymentMethod: method, bank: "BNI" });
      assert.equal(update.ok, true);
      return simulateMockPayment(checkout.checkout.checkoutId, userId);
    });
    assert.deepEqual(results.map((result) => result.transaction.paymentMethod), ["QRIS", "VIRTUAL_ACCOUNT", "CARD"]);
    assert.equal(results[1].transaction.bank, "BNI");
    assert.equal("cardNumber" in results[2].transaction, false);
    assert.equal("cvv" in results[2].transaction, false);
    assert.equal(getMockPurchases(userId).length, 3);
  });
});

test("legacy singleton data is retained but never assigned to an unknown account", () => {
  withStorage((storage) => {
    const legacyTransaction = {
      transactionId: "legacy-transaction-1",
      checkoutId: "legacy-checkout-1",
      programSlug: "html-css-fundamentals",
      status: "SUCCESS",
      mock: true,
      total: 299000,
    };
    const legacyCheckout = { checkoutId: "legacy-checkout-1", programSlug: "html-css-fundamentals", status: "SUCCESS", total: 299000 };
    storage.setItem("bakatkita.mock-transaction.v1", JSON.stringify(legacyTransaction));
    storage.setItem("bakatkita.mock-checkout.v1", JSON.stringify(legacyCheckout));

    assert.equal(getMockTransaction("legacy-transaction-1", "new-user"), null);
    assert.deepEqual(getMockPurchases("new-user"), []);
    assert.equal(JSON.parse(storage.getItem(STORE_KEY)).transactions[0].userId, null);
    assert.notEqual(storage.getItem("bakatkita.mock-transaction.v1"), null);
  });
});

test("successful purchase records without catalog mapping are reported but never shown as owned programs", () => {
  withStorage((storage) => {
    const userId = "user-unmapped";
    storage.setItem(STORE_KEY, JSON.stringify({
      checkouts: [],
      transactions: [{ transactionId: "txn-unmapped", userId, status: "SUCCESS" }],
      purchases: [{
        purchaseId: "purchase-unmapped",
        userId,
        programSlug: "missing-catalog-program",
        transactionId: "txn-unmapped",
        purchasedAt: "2026-01-01T00:00:00.000Z",
        amount: 100,
        learningProgress: 0,
        paymentStatus: "SUCCESS",
        accessStatus: "ACTIVE",
      }],
    }));
    const summary = getMockPurchaseSummary(userId);
    assert.deepEqual(summary.purchases, []);
    assert.equal(summary.unmappedPurchaseCount, 1);
    assert.deepEqual(getMockPurchases(userId), []);
  });
});

test("malformed storage is preserved before writes; unauthenticated and invalid requests fail safely", () => {
  withStorage((storage) => {
    storage.setItem(STORE_KEY, "not-json");
    assert.deepEqual(getMockPurchases("user-1"), []);
    assert.equal(createMockCheckout("html-css-fundamentals").reason, "AUTH_REQUIRED");
    assert.equal(createMockCheckout("missing-program", "user-1").reason, "PROGRAM_NOT_FOUND");
    assert.deepEqual(getMockTransactions("user-1"), []);
    assert.equal(createMockCheckout("html-css-fundamentals", "user-1").ok, true);
    const backupKey = storage.keys().find((key) => key.startsWith(`${STORE_KEY}.preserved-`));
    assert.equal(storage.getItem(backupKey), "not-json");
  });
});
