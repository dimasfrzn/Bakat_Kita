export function toPublicReviewerLabel(fullName, status) {
  if (status === "DELETED") return "Peserta BakatKita";

  const parts = typeof fullName === "string"
    ? fullName.trim().split(/\s+/).filter(Boolean)
    : [];
  if (!parts.length) return "Peserta BakatKita";
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${Array.from(parts.at(-1))[0]}.`;
}

export function buildRatingDistribution(rows = []) {
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const row of rows) {
    const rating = Number(row.rating);
    const count = Number(row.review_count);
    if (rating >= 1 && rating <= 5 && Number.isSafeInteger(rating) && Number.isSafeInteger(count) && count > 0) {
      distribution[rating] += count;
    }
  }
  return distribution;
}
