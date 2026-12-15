import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  normalizeBankCode,
  SUPPORTED_BANKS,
  SUPPORTED_PAYMENT_METHODS,
  validatePaymentSelection,
} from "../lib/payments/payment-method-validator.js";
import { createLocalGatewayPaymentInstruction } from "../lib/elearning/payment-gateway-adapter.js";

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");

test("W3B-3B Unit: normalizeBankCode handles lowercase, whitespace, and invalid inputs", () => {
  assert.equal(normalizeBankCode("bca"), "BCA");
  assert.equal(normalizeBankCode(" BCA "), "BCA");
  assert.equal(normalizeBankCode("gopay"), "GOPAY");
  assert.equal(normalizeBankCode(" qris "), "QRIS");
  assert.equal(normalizeBankCode("   "), "");
  assert.equal(normalizeBankCode(null), "");
  assert.equal(normalizeBankCode(undefined), "");
  assert.equal(normalizeBankCode(12345), "");
});

test("W3B-3B Unit: validatePaymentSelection validates VA banks, QRIS/E-Wallet channels, and rejects invalid combinations", () => {
  assert.deepEqual(SUPPORTED_PAYMENT_METHODS, ["VIRTUAL_ACCOUNT", "QRIS"]);
  assert.deepEqual(SUPPORTED_BANKS, ["BCA", "BNI", "BRI", "MANDIRI"]);

  // Valid VA + bank normalization
  for (const bank of ["bca", " BNI ", "bri", "Mandiri"]) {
    const res = validatePaymentSelection({ paymentMethod: "virtual_account", bankCode: bank });
    assert.equal(res.ok, true);
    assert.equal(res.paymentMethod, "VIRTUAL_ACCOUNT");
    assert.equal(res.bankCode, bank.trim().toUpperCase());
  }

  // Invalid VA bank
  for (const badBank of ["", "   ", null, "GOPAY", "CIMB"]) {
    const res = validatePaymentSelection({ paymentMethod: "VIRTUAL_ACCOUNT", bankCode: badBank });
    assert.equal(res.ok, false);
    assert.equal(res.code, "INVALID_BANK_CODE");
  }

  // Valid QRIS + E-Wallet channels (GOPAY, OVO, DANA, QRIS, or empty default)
  for (const [input, expected] of [
    ["gopay", "GOPAY"],
    [" ovo ", "OVO"],
    ["DANA", "DANA"],
    [" qris ", "QRIS"],
    ["", "QRIS"],
    [undefined, "QRIS"],
  ]) {
    const res = validatePaymentSelection({ paymentMethod: "QRIS", bankCode: input });
    assert.equal(res.ok, true);
    assert.equal(res.paymentMethod, "QRIS");
    assert.equal(res.bankCode, expected);
  }

  // Invalid QRIS channel
  const badQris = validatePaymentSelection({ paymentMethod: "QRIS", bankCode: "SHOPEEPAY" });
  assert.equal(badQris.ok, false);
  assert.equal(badQris.code, "INVALID_BANK_CODE");

  // Invalid payment method
  for (const badMethod of ["", "BANK_TRANSFER", null, undefined]) {
    const res = validatePaymentSelection({ paymentMethod: badMethod, bankCode: "BCA" });
    assert.equal(res.ok, false);
    assert.equal(res.code, "INVALID_PAYMENT_METHOD");
  }
});

test("W3B-3B & W4-04 Compatibility: createLocalGatewayPaymentInstruction preserves QRIS/E-Wallet channel and VA behavior", () => {
  for (const channel of ["QRIS", "GOPAY", "OVO", "DANA"]) {
    const instr = createLocalGatewayPaymentInstruction({
      trxCode: "BK-TRX-20261212-0001",
      paymentMethod: "QRIS",
      bankCode: channel.toLowerCase(),
      amountIdr: 99000,
    });
    assert.equal(instr.paymentMethod, "QRIS");
    assert.equal(instr.bankCode, channel);
    assert.equal(instr.vaNumber, null);
    assert.ok(instr.qrisPayload.startsWith("000201"));
    assert.ok(instr.qrisPayload.includes("BK-TRX-20261212-0001"));
  }

  // Legacy / omitted bankCode for QRIS still defaults safely to "QRIS"
  const legacyInstr = createLocalGatewayPaymentInstruction({
    trxCode: "BK-TRX-20261212-0003",
    paymentMethod: "QRIS",
    bankCode: "",
    amountIdr: 99000,
  });
  assert.equal(legacyInstr.paymentMethod, "QRIS");
  assert.equal(legacyInstr.bankCode, "QRIS");

  // Unsupported QRIS/E-Wallet channel is rejected
  assert.throws(
    () =>
      createLocalGatewayPaymentInstruction({
        trxCode: "BK-TRX-20261212-0004",
        paymentMethod: "QRIS",
        bankCode: "SHOPEEPAY",
        amountIdr: 99000,
      }),
    /tidak didukung/
  );

  for (const bank of ["BCA", "BNI", "BRI", "MANDIRI"]) {
    const vaInstr = createLocalGatewayPaymentInstruction({
      trxCode: "BK-TRX-20261212-0002",
      paymentMethod: "VIRTUAL_ACCOUNT",
      bankCode: bank,
      amountIdr: 199000,
    });
    assert.equal(vaInstr.paymentMethod, "VIRTUAL_ACCOUNT");
    assert.equal(vaInstr.bankCode, bank);
    assert.ok(vaInstr.vaNumber && vaInstr.vaNumber.length >= 10);
    assert.equal(vaInstr.qrisPayload, null);
  }
});

test("W3B-3B & 3B-3C Contract: all 3 services use shared validator, enforce gatewayTrxId cross-check, and guard FAILED", () => {
  const purchaseSrc = read("lib/elearning/purchase-service.js");
  const subSrc = read("lib/subscriptions/subscription-service.js");
  const cvSrc = read("lib/review-cv/cv-subscription-service.js");

  for (const [name, src] of [
    ["purchase-service.js", purchaseSrc],
    ["subscription-service.js", subSrc],
    ["cv-subscription-service.js", cvSrc],
  ]) {
    assert.ok(src.includes("validatePaymentSelection("), `${name} must use shared validatePaymentSelection`);
  }

  // CV review stores normalizedMethod & normalizedBank (preserving E-Wallet choice)
  assert.ok(cvSrc.includes("normalizedMethod,\n            normalizedBank,"), "cv-subscription-service must store normalizedMethod & normalizedBank");

  // gatewayTrxId cross-check when both orderCode and gatewayTrxId are non-empty, placed BEFORE settlement
  const purchaseWebhookSrc = purchaseSrc.slice(purchaseSrc.indexOf("export async function processPaymentWebhook"));
  const subWebhookSrc = subSrc.slice(subSrc.indexOf("export async function processSubscriptionPaymentWebhook"));

  for (const [name, fnSrc] of [
    ["purchase-service.js", purchaseWebhookSrc],
    ["subscription-service.js", subWebhookSrc],
  ]) {
    const crossCheckIdx = fnSrc.indexOf("GATEWAY_TRX_MISMATCH");
    const paidUpdateIdx =
      fnSrc.indexOf('status: "PAID"') !== -1
        ? fnSrc.indexOf('status: "PAID"')
        : fnSrc.indexOf("SET status = 'PAID'");
    assert.ok(crossCheckIdx > 0, `${name} must enforce GATEWAY_TRX_MISMATCH cross-check`);
    assert.ok(fnSrc.includes("hasOrderCode &&\n      hasGatewayTrx"), `${name} must only cross-check when both orderCode & gatewayTrxId are non-empty`);
    assert.ok(paidUpdateIdx > crossCheckIdx, `${name} must cross-check before PAID settlement`);
  }

  // Explicit FAILED terminal guard in purchase-service.js before settlement
  assert.ok(
    purchaseSrc.includes('order.status === "CANCELLED" || order.status === "EXPIRED" || order.status === "FAILED"'),
    "purchase-service.js must explicitly reject FAILED terminal status with 409"
  );
});
