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
    <div
      className="min-h-screen w-full"
      style={{
        background:
          "linear-gradient(180deg, #ECF6FF 0%, #F4F9FF 44%, #F8FBFF 100%)",
      }}
    >
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* 1. HERO BANNER PENGERJAAN ASSESSMENT */}
      <section
        aria-labelledby="workspace-hero-title"
        className="relative overflow-hidden rounded-[26px] border border-white/85 shadow-[0_18px_46px_rgba(14,116,214,0.12)] sm:rounded-[30px]"
        style={{
          background:
            "linear-gradient(108deg, #F5FAFF 0%, #FFFFFF 36%, #E3F3FF 67%, #B8E3FF 100%)",
        }}
      >
        {/* Decorative Layered Waves & Soft Sky Glow (selaras dengan CareerDiscoveryIntro) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div
            className="absolute right-[6%] top-[6%] h-[280px] w-[280px] rounded-full blur-3xl sm:h-[340px] sm:w-[340px]"
            style={{
              background:
                "radial-gradient(circle, rgba(125,211,252,0.58) 0%, rgba(56,189,248,0.22) 50%, transparent 74%)",
            }}
          />

          <svg
            viewBox="0 0 1200 380"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="cdWsWaveBack" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#93D5FF" stopOpacity="0.18" />
                <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.48" />
              </linearGradient>
              <linearGradient id="cdWsWaveMid" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.2" />
                <stop offset="48%" stopColor="#7DD3FC" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#2589FF" stopOpacity="0.52" />
              </linearGradient>
              <linearGradient id="cdWsWaveRightSwoosh" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#1D7AFC" stopOpacity="0.78" />
              </linearGradient>
            </defs>

            <path
              d="M 610,380 C 760,340 880,255 1015,215 C 1095,192 1155,155 1200,115 L 1200,380 Z"
              fill="url(#cdWsWaveRightSwoosh)"
            />
            <path
              d="M 110,380 C 290,345 435,280 595,285 C 745,290 830,350 970,330 C 1075,315 1145,260 1200,225 L 1200,380 Z"
              fill="url(#cdWsWaveBack)"
            />
            <path
              d="M 240,380 C 415,355 520,295 660,305 C 795,315 895,372 1045,355 C 1120,346 1165,320 1200,298 L 1200,380 Z"
              fill="url(#cdWsWaveMid)"
            />
            <path
              d="M 240,380 C 415,355 520,295 660,305 C 795,315 895,372 1045,355 C 1120,346 1165,320 1200,298"
              fill="none"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="2.2"
            />
          </svg>
        </div>

        <div className="relative z-10 grid items-center gap-4 lg:min-h-[260px] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
          <div className="px-6 pb-2 pt-7 sm:px-9 sm:pt-8 lg:py-9 lg:pl-11 lg:pr-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-200/90 bg-white/90 px-3.5 py-1 text-xs font-bold text-[#086BFF] shadow-[0_4px_14px_rgba(14,116,214,0.1)]">
              <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              Career Discovery
            </span>

            <h1
              id="workspace-hero-title"
              className="mt-3.5 text-[26px] font-extrabold leading-[1.16] tracking-[-0.02em] text-[#092B70] sm:text-[32px] lg:text-[34px]"
            >
              Pengerjaan Assessment Minat Karier
            </h1>

            <p className="mt-2.5 max-w-lg text-[14px] font-medium leading-[1.6] text-[#4A638D] sm:text-[15px]">
              Jawab setiap pertanyaan dengan jujur sesuai dengan minat dan preferensimu.
            </p>
          </div>

          <div className="relative flex h-[210px] items-end justify-center px-4 sm:h-[240px] lg:h-[265px] lg:justify-end lg:px-0 lg:pr-5">
            <Image
              src="/images/career-discovery/ava.png"
              alt="Avatar BakatKita Career Discovery"
              width={1312}
              height={1199}
              priority
              sizes="(max-width: 1024px) 92vw, 420px"
              className="h-full w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_14px_28px_rgba(9,43,112,0.18)]"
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
    </div>
  );
}
