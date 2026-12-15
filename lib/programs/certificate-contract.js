export function validateCertificateClaimInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, message: "Data klaim sertifikat tidak valid." };
  }
  const allowed = new Set(["recipientName", "rating", "comment", "certificateType"]);
  if (Object.keys(input).some((key) => !allowed.has(key))) {
    return { ok: false, message: "Request memuat field yang tidak diizinkan." };
  }
  const certificateType =
    input.certificateType === "ACHIEVEMENT" ? "ACHIEVEMENT" : "COMPLETION";

  if (typeof input.recipientName !== "string") {
    return { ok: false, message: "Nama penerima sertifikat wajib diisi." };
  }
  const recipientName = input.recipientName.trim();
  if (!recipientName || [...recipientName].length > 120) {
    return { ok: false, message: "Nama penerima harus berisi 1–120 karakter." };
  }

  const hasRating = input.rating !== undefined && input.rating !== null;
  const hasComment = typeof input.comment === "string" && input.comment.trim().length > 0;

  let rating = null;
  let comment = "";
  if (hasRating || hasComment) {
    if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
      return { ok: false, message: "Rating harus berupa bilangan bulat antara 1 dan 5." };
    }
    if (typeof input.comment !== "string") {
      return { ok: false, message: "Komentar wajib diisi." };
    }
    comment = input.comment.trim();
    const length = [...comment].length;
    if (length < 10 || length > 1000) {
      return { ok: false, message: "Ulasan harus berisi 10–1.000 karakter setelah dirapikan." };
    }
    rating = input.rating;
  }

  return { ok: true, value: { recipientName, rating, comment, certificateType } };
}
