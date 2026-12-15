import { randomInt, randomUUID } from "node:crypto";
import { getBankMeta } from "./payment-instructions.js";
import {
  SUPPORTED_QRIS_CHANNELS,
  normalizeBankCode,
} from "../payments/payment-method-validator.js";

function randomDigitsString(length) {
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += String(randomInt(0, 10));
  }
  return out;
}

/**
 * Generates an internal BakatKita transaction ID: BK-TRX-YYYYMMDD-XXXX
 */
export function generateInternalTrxCode(sequenceNumber, now = new Date()) {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const seq = String(sequenceNumber).padStart(4, "0");
  return `BK-TRX-${yyyy}${mm}${dd}-${seq}`;
}

/**
 * Generates a unique local gateway transaction reference (ready to swap to Midtrans/Xendit).
 */
export function generateGatewayTransactionId() {
  return `GW-LOCAL-${randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
}

/**
 * Localhost payment gateway adapter:
 * Produces dynamic Virtual Account numbers and dynamic QRIS payloads bound to trxCode & amountIdr.
 */
export function createLocalGatewayPaymentInstruction({
  trxCode,
  paymentMethod,
  bankCode,
  amountIdr,
}) {
  const gatewayTrxId = generateGatewayTransactionId();

  if (paymentMethod === "VIRTUAL_ACCOUNT") {
    const bank = getBankMeta(bankCode);
    if (!bank) {
      throw new Error(`Bank Virtual Account tidak didukung: ${bankCode}`);
    }
    const vaNumber = `${bank.prefix}${randomDigitsString(bank.randomDigits)}`;
    return {
      provider: "LOCAL_SIMULATOR",
      gatewayTrxId,
      paymentMethod: "VIRTUAL_ACCOUNT",
      bankCode: bank.code,
      vaNumber,
      qrisPayload: null,
    };
  }

  if (paymentMethod === "QRIS") {
    const normalizedChannel = normalizeBankCode(bankCode) || "QRIS";
    if (!SUPPORTED_QRIS_CHANNELS.includes(normalizedChannel)) {
      throw new Error(`Kanal QRIS atau E-Wallet tidak didukung: ${bankCode}`);
    }
    const amountStr = String(amountIdr);
    const payload = [
      "000201",
      "010212",
      `26580014ID.CO.QRIS.WWW01189360000000000000000215${trxCode.replaceAll("-", "")}`,
      "52048299",
      "5303360",
      `54${String(amountStr.length).padStart(2, "0")}${amountStr}`,
      "5802ID",
      "5909BAKATKITA",
      "6013JAKARTA PUSAT",
      `62${String(trxCode.length + 4).padStart(2, "0")}05${String(trxCode.length).padStart(2, "0")}${trxCode}`,
      "6304LOCAL",
    ].join("");

    return {
      provider: "LOCAL_SIMULATOR",
      gatewayTrxId,
      paymentMethod: "QRIS",
      bankCode: normalizedChannel,
      vaNumber: null,
      qrisPayload: payload,
    };
  }

  throw new Error(`Metode pembayaran tidak didukung: ${paymentMethod}`);
}
