export default function ProgramRating({ averageRating, reviewCount, compact = false }) {
  const average = averageRating !== null && averageRating !== undefined && Number.isFinite(Number(averageRating))
    ? Number(averageRating)
    : null;
  const stars = average === null ? 0 : Math.round(average);
  const accessibleLabel = average === null
    ? "Belum ada ulasan"
    : compact
      ? `Rating ${average.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} dari 5 bintang`
      : `Rating ${average.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} dari 5, ${reviewCount} ulasan`;
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm" aria-label={accessibleLabel}>
      <span className="tracking-wide text-amber-500" aria-hidden="true">{"★".repeat(stars)}<span className="text-slate-300">{"★".repeat(5 - stars)}</span></span>
      {average === null
        ? <span className="text-slate-600">Belum ada ulasan</span>
        : <span className="font-semibold text-public-navy">{average.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} {!compact && <span className="font-normal text-slate-600">({reviewCount} ulasan)</span>}</span>}
    </div>
  );
}
