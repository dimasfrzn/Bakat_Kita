export function validateProgramReviewInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false, message: "Data ulasan tidak valid." };
  if (Object.keys(input).some((key) => !["rating", "comment"].includes(key))) return { ok: false, message: "Request ulasan memuat field yang tidak diizinkan." };
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) return { ok: false, message: "Rating harus berupa bilangan bulat antara 1 dan 5." };
  if (typeof input.comment !== "string") return { ok: false, message: "Komentar wajib diisi." };
  const comment = input.comment.trim();
  const length = [...comment].length;
  if (length < 10 || length > 1000) return { ok: false, message: "Ulasan harus berisi 10–1.000 karakter setelah dirapikan." };
  return { ok: true, value: { rating: input.rating, comment } };
}
