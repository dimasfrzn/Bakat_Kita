"use client";

export default function AssessmentProgressCard({ answeredCount, totalCount }) {
  const percent = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;

  return (
    <section
      aria-label="Progres pengerjaan"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-ink">Progres Pengerjaan</h2>
        <span className="text-xs font-medium text-muted">
          {answeredCount} dari {totalCount} soal
        </span>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-label="Progres pengerjaan soal"
        aria-valuemin={0}
        aria-valuemax={totalCount}
        aria-valuenow={answeredCount}
      >
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-2 text-xs font-semibold text-muted">{percent}%</p>
    </section>
  );
}
