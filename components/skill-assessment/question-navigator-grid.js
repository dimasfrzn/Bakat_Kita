"use client";

export default function QuestionNavigatorGrid({
  questions,
  currentIndex,
  onSelect,
  disabled = false,
}) {
  return (
    <section
      aria-label="Navigasi nomor soal"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
    >
      <h2 className="text-sm font-bold text-ink">Nomor Soal</h2>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {questions.map((question, index) => {
          const isCurrent = index === currentIndex;
          const isAnswered = Boolean(question.selectedOptionId);
          return (
            <button
              key={question.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(index)}
              aria-current={isCurrent ? "step" : undefined}
              aria-label={`Soal ${index + 1}${isAnswered ? ", sudah dijawab" : ", belum dijawab"}`}
              className={`flex h-9 w-full items-center justify-center rounded-lg border text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                isCurrent
                  ? "border-brand bg-brand text-white"
                  : isAnswered
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-300"
                    : "border-slate-200 bg-white text-ink hover:border-blue-300"
              }`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-medium text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-emerald-200 bg-emerald-50" aria-hidden="true" />
          Sudah dijawab
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-brand bg-brand" aria-hidden="true" />
          Sedang dikerjakan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-slate-200 bg-white" aria-hidden="true" />
          Belum dijawab
        </span>
      </div>
    </section>
  );
}
