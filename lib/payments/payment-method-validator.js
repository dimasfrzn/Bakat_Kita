export const SUPPORTED_PAYMENT_METHODS = Object.freeze([
  "VIRTUAL_ACCOUNT",
  "QRIS",
]);

export const SUPPORTED_BANKS = Object.freeze(["BCA", "BNI", "BRI", "MANDIRI"]);

export const SUPPORTED_QRIS_CHANNELS = Object.freeze([
  "QRIS",
  "GOPAY",
  "OVO",
  "DANA",
]);

export function normalizeBankCode(bankCode) {
  if (typeof bankCode !== "string") return "";
  return bankCode.trim().toUpperCase();
}

export function validatePaymentSelection({ paymentMethod, bankCode } = {}) {
  const normalizedMethod =
    typeof paymentMethod === "string" ? paymentMethod.trim().toUpperCase() : "";

  if (!SUPPORTED_PAYMENT_METHODS.includes(normalizedMethod)) {
    return {
      ok: false,
      code: "INVALID_PAYMENT_METHOD",
      message: "Metode pembayaran hanya mendukung Virtual Account atau QRIS.",
    };
  }

  const normalizedBank = normalizeBankCode(bankCode);

  if (normalizedMethod === "VIRTUAL_ACCOUNT") {
    if (!normalizedBank || !SUPPORTED_BANKS.includes(normalizedBank)) {
      return {
        ok: false,
        code: "INVALID_BANK_CODE",
        message: "Bank wajib dipilih untuk metode Virtual Account (BCA, BNI, BRI, MANDIRI).",
      };
    }
    return {
      ok: true,
      paymentMethod: "VIRTUAL_ACCOUNT",
      bankCode: normalizedBank,
    };
  }

  const qrisChannel = normalizedBank || "QRIS";
  if (!SUPPORTED_QRIS_CHANNELS.includes(qrisChannel)) {
    return {
      ok: false,
      code: "INVALID_BANK_CODE",
      message: "Kanal QRIS atau E-Wallet tidak didukung (QRIS, GOPAY, OVO, DANA).",
    };
  }

  return {
    ok: true,
    paymentMethod: "QRIS",
    bankCode: qrisChannel,
  };
}
