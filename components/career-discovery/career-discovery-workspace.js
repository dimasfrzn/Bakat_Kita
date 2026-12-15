"use client";

import Image from "next/image";
import { ClipboardList, Clock, FileText } from "lucide-react";

const WORKSPACE_SCALE = [
  { value: 5, label: "Sangat Sesuai" },
  { value: 4, label: "Sesuai" },
  { value: 3, label: "Cukup Sesuai" },
  { value: 2, label: "Kurang Sesuai" },
  { value: 1, label: "Tidak Sesuai" },
];

export default function CareerDiscoveryWorkspace({
  questions,
  currentIndex,
  answers,
  answeredCount,
  saving,
  completing,
  error,
  onSelectAnswer,
  onPrevious,
  onNext,
  onComplete,
}) {
  const currentQuestion = questions[currentIndex];
  if (!currentQuestion) return null;

  const totalQuestions = questions.length;
  const percent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;
  const currentValue = answers[String(currentQuestion.id)];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalQuestions - 1;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* 1. HERO BANNER PENGERJAAN ASSESSMENT */}
      <section
        aria-labelledby="workspace-hero-title"
        className="overflow-hidden rounded-2xl border border-sky-100 bg-gradient-to-r from-[#eef5ff] via-[#f4f8ff] to-[#e6f0ff] shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
      >
        <div className="grid items-center gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div className="p-6 sm:p-8 lg:py-8 lg:pl-9 lg:pr-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1 text-xs font-semibold text-brand shadow-2xs">
              <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              Career Discovery
            </span>

            <h1
              id="workspace-hero-title"
              className="mt-3.5 text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl"
            >
              Pengerjaan Assessment Minat Karier
            </h1>

            <p className="mt-2.5 max-w-lg text-sm leading-6 text-body sm:text-[15px]">
              Jawab setiap pertanyaan dengan jujur sesuai dengan minat dan preferensimu.
            </p>
          </div>

          <div className="relative flex h-full min-h-[190px] items-end justify-end sm:min-h-[230px]">
            <Image
              src="/images/hero-landing-page/hero-career-discovery.png"
              alt="Ilustrasi Career Discovery BakatKita"
              width={800}
              height={500}
              priority
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="h-full w-full object-cover object-right"
            />
          </div>
        </div>
      </section>

      {/* 2. RINGKASAN PROGRESS PENGERJAAN */}
      <section
        aria-label="Ringkasan progres pengerjaan"
        className="mt-5 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
      >
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1.4fr)_auto_auto] sm:items-center sm:gap-6">
          <div className="min-w-0">
            <p className="text-sm font-bold text-ink">Progress Pengerjaan</p>
            <div className="mt-2 flex items-center gap-3">
              <div
                className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-label="Progress pengerjaan assessment"
                aria-valuemin={0}
                aria-valuemax={totalQuestions}
                aria-valuenow={answeredCount}
              >
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <span className="shrink-0 text-sm font-bold tabular-nums text-ink">
                {percent}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm font-semibold text-ink sm:border-l sm:border-slate-200 sm:pl-6">
            <FileText className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
            <span>
              {currentIndex + 1} dari {totalQuestions} Pertanyaan
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm font-medium text-body sm:border-l sm:border-slate-200 sm:pl-6">
            <Clock className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
            <span>± 10–15 Menit</span>
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      {/* 3. CARD PERTANYAAN ASSESSMENT */}
      <section
        aria-label="Pertanyaan assessment"
        className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_16px_rgba(15,23,42,0.04)] sm:p-7"
      >
        <div className="inline-flex items-center gap-2 rounded-lg bg-[#eff6ff] px-3 py-1.5 text-xs font-semibold text-brand">
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          <span>Assessment Minat Karier</span>
        </div>

        <p className="mt-4 text-sm font-medium text-muted">
          Pertanyaan {currentIndex + 1} dari {totalQuestions}
        </p>

        <h2 className="mt-2 text-lg font-bold leading-8 text-ink sm:text-xl">
          {currentQuestion.statement}
        </h2>

        <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Pilihan jawaban">
          {WORKSPACE_SCALE.map((option) => {
            const isSelected = currentValue === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={saving || completing}
                onClick={() => onSelectAnswer(option.value)}
                className={`flex w-full items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-75 ${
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
                <span className="text-sm font-semibold text-ink">{option.label}</span>
              </button>
            );
          })}
        </div>

        {saving && (
          <p className="mt-3 text-xs font-medium text-brand" role="status">
            Menyimpan jawaban…
          </p>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={onPrevious}
            disabled={isFirst || saving || completing}
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-ink transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Sebelumnya
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={onNext}
              disabled={currentValue === undefined || saving || completing}
              className="inline-flex min-h-10 items-center justify-center rounded-xl bg-brand px-6 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d4ea0] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Selanjutnya
            </button>
          ) : (
            <button
              type="button"
              onClick={onComplete}
              disabled={answeredCount !== totalQuestions || saving || completing}
              className="inline-flex min-h-10 items-center justify-center rounded-xl bg-brand px-6 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d4ea0] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {completing ? "Menghitung hasil…" : "Selesaikan Assessment"}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
