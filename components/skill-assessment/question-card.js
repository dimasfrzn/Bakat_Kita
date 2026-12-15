"use client";

function QuestionPrompt({ text }) {
  const parts = String(text || "").split(/(```[\s\S]*?```)/g);
  return (
    <div className="mt-4 space-y-3">
      {parts.map((part, idx) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const code = part.replace(/^```[^\n]*\n?/, "").replace(/\n?```$/, "");
          const lines = code.split("\n");
          return (
            <pre
              key={idx}
              className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-6 text-ink sm:text-[13px]"
            >
              {lines.map((line, lineIdx) => (
                <div key={lineIdx} className="flex gap-4">
                  <span className="w-4 shrink-0 select-none text-right text-slate-400">
                    {lineIdx + 1}
                  </span>
                  <span>{line}</span>
                </div>
              ))}
            </pre>
          );
        }
        const trimmed = part.trim();
        if (!trimmed) return null;
        return (
          <h2
            key={idx}
            className="text-base font-bold leading-7 text-ink sm:text-lg"
          >
            {trimmed}
          </h2>
        );
      })}
    </div>
  );
}

export default function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  busy,
  saveFeedback,
  onSelectOption,
  onPrevious,
  onNext,
  onRequestSubmit,
  isFirst,
  isLast,
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted sm:text-sm">
          Soal {questionNumber} dari {totalQuestions}
        </span>
        {question.skillName && (
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand">
            {question.skillName}
          </span>
        )}
      </div>

      <QuestionPrompt text={question.text} />

      <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Pilihan jawaban">
        {question.options.map((option) => {
          const isSelected = question.selectedOptionId === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={busy}
              onClick={() => onSelectOption(option.id)}
              className={`flex w-full items-center gap-3.5 rounded-xl border px-4 py-3 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-75 ${
                isSelected
                  ? "border-brand bg-[#eff6ff]"
                  : "border-slate-200 bg-white hover:border-blue-300"
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  isSelected ? "border-brand bg-brand" : "border-slate-300 bg-white"
                }`}
              >
                {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </span>
              <span className="text-sm leading-6 text-ink">{option.text}</span>
            </button>
          );
        })}
      </div>

      {saveFeedback && (
        <p className="mt-3 text-xs font-medium text-brand" role="status">
          {saveFeedback}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onPrevious}
          disabled={isFirst || busy}
          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-ink transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Sebelumnya
        </button>

        <div className="flex items-center gap-2.5">
          {!isLast ? (
            <button
              type="button"
              onClick={onNext}
              disabled={busy}
              className="inline-flex min-h-10 items-center justify-center rounded-xl bg-brand px-6 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d4ea0] disabled:opacity-60"
            >
              Selanjutnya
            </button>
          ) : (
            <button
              type="button"
              onClick={onRequestSubmit}
              disabled={busy}
              className="inline-flex min-h-10 items-center justify-center rounded-xl bg-brand px-6 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d4ea0] disabled:opacity-60"
            >
              Selesaikan Assessment
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
