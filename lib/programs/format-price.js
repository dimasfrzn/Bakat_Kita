function priceAmount(value) {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value >= 0 ? BigInt(value) : null;
  }
  if (typeof value === "string" && /^\d+$/.test(value)) return BigInt(value);
  return null;
}

export function isFreeProgramPrice(value, currency) {
  return currency === "IDR" && priceAmount(value) === 0n;
}

export function isPaidProgramPrice(value, currency) {
  const amount = priceAmount(value);
  return currency === "IDR" && amount !== null && amount > 0n;
}

export function formatProgramPrice(value, currency) {
  if (value === null || value === undefined) return "Harga belum ditentukan";
  const amount = priceAmount(value);
  if (amount === null || currency !== "IDR") return "Belum tersedia";
  if (amount === 0n) return "Gratis";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}
