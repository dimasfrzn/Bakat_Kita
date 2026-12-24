"use client";

import Link from "next/link";
import AssessmentHeader from "./assessment-header";

const LEVEL_BADGE_TONES = {
  Advanced: "bg-emerald-50 text-emerald-700",
  Intermediate: "bg-blue-50 text-brand",
  Beginner: "bg-slate-100 text-slate-600",
};

const LEVEL_BAR_TONES = {
  Advanced: "bg-emerald-500",
  Intermediate: "bg-brand",
  Beginner: "bg-slate-400",
};

function formatDuration(elapsedSeconds) {
  const secs = Math.max(0, Number(elapsedSeconds || 0));
  if (secs < 60) return "Kurang dari 1 menit";
  const mins = Math.round(secs / 60);
  return `${mins} menit`;
}

function formatCompletedAt(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function overallDescription(levelLabel, careerPathName) {
  if (levelLabel === "Advanced") {
    return `Kamu sudah memiliki penguasaan yang sangat kuat pada jalur ${careerPathName}. Pertahankan dan lanjutkan ke analisis Skill Gap untuk memastikan seluruh target terpenuhi.`;
  }
  if (levelLabel === "Intermediate") {
    return `Kamu sudah memiliki dasar yang baik pada jalur ${careerPathName}. Terus tingkatkan kemampuan pada area yang masih perlu dikembangkan.`;
  }
  return `Kamu telah memetakan kemampuan awal pada jalur ${careerPathName}. Gunakan rekomendasi belajar untuk membangun fondasi kompetensi secara bertahap.`;
}

export default function AssessmentResultsView({ attempt, onChooseOtherPath }) {
  const skillResults = attempt.skillResults || (attempt.result ? [attempt.result] : []);
  const overallSummary = attempt.overallSummary || {
    totalCorrect: skillResults.reduce((acc, item) => acc + item.correctCount, 0),
    totalQuestions: skillResults.reduce((acc, item) => acc + item.totalCount, 0),
    overallScore: 0,
    levelLabel: "Beginner",
  };
  const totalQuestions = overallSummary.totalQuestions || attempt.totalQuestions || skillResults.length * 5;
  const durationText = formatDuration(attempt.elapsedSeconds);
  const completedText = formatCompletedAt(attempt.completedAt);

  const strongSkills = skillResults
    .filter((item) => item.levelLabel === "Advanced")
    .map((item) => item.skillName);
  const improveSkills = skillResults
    .filter((item) => item.levelLabel !== "Advanced")
    .map((item) => item.skillName);

  const recommendationText =
    improveSkills.length === 0
      ? "Seluruh kompetensi berada pada level Advanced. Kamu siap melanjutkan ke tahap roadmap dan proyek."
      : `Prioritaskan penguatan pada ${improveSkills.join(", ")} sesuai analisis Skill Gap.`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <AssessmentHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Skill Assessment", href: "/skill-assessment" },
          { label: "Hasil Assessment" },
        ]}
        eyebrow="Hasil Skill Assessment"
        title={`Assessment ${attempt.careerPathName}`}
        description="Kamu telah menyelesaikan seluruh soal. Berikut adalah hasil assessment dan tingkat kemampuanmu."
      />

      {/* BANNER ASSESSMENT SELESAI */}
      <section
        aria-label="Ringkasan penyelesaian assessment"
        className="rounded-2xl border border-emerald-200/80 bg-[#f0fdf4] px-5 py-4"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-bold text-emerald-900">Assessment Selesai</h2>
            <p className="mt-0.5 text-sm text-emerald-800">
              Terima kasih, kamu telah menyelesaikan {totalQuestions} soal dalam {durationText.toLowerCase()}.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 sm:gap-7">
            <div>
              <p className="text-xs font-medium text-emerald-800/80">Jumlah Soal</p>
              <p className="mt-0.5 text-base font-bold text-ink">{totalQuestions}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-emerald-800/80">Waktu Pengerjaan</p>
              <p className="mt-0.5 text-base font-bold text-ink">{durationText}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-emerald-800/80">Tanggal Selesai</p>
              <p className="mt-0.5 text-base font-bold text-ink">{completedText}</p>
            </div>
          </div>
        </div>
      </section>

      {/* LAYOUT DUA KOLOM */}
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)] lg:items-start">
        {/* KOLOM KIRI */}
        <div className="space-y-5">
          {/* SKOR KESELURUHAN */}
          <section
            aria-labelledby="overall-score-title"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="overall-score-title" className="text-sm font-medium text-muted">
                  Skor Keseluruhan
                </h2>
                <p className="mt-1 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  {overallSummary.overallScore}
                  <span className="text-xl font-semibold text-muted">/100</span>
                </p>
              </div>
              <div className="rounded-xl bg-[#eff6ff] px-4 py-2.5 text-center">
                <p className="text-[11px] font-medium text-muted">Level Kompetensi</p>
                <p className="mt-0.5 text-sm font-bold text-brand">
                  {overallSummary.levelLabel}
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 text-body">
              {overallDescription(overallSummary.levelLabel, attempt.careerPathName)}
            </p>
          </section>

          {/* RINGKASAN HASIL */}
          <section
            aria-labelledby="result-summary-title"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
          >
            <h2 id="result-summary-title" className="text-base font-bold text-ink">
              Ringkasan Hasil
            </h2>
            <div className="mt-4 space-y-3.5 text-sm">
              <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[140px_1fr] sm:gap-3">
                <span className="inline-flex w-fit justify-center rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:w-auto">
                  Kompetensi Kuat
                </span>
                <p className="pt-0.5 font-medium text-ink">
                  {strongSkills.length > 0 ? strongSkills.join(", ") : "Belum ada kompetensi pada level Advanced"}
                </p>
              </div>
              <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[140px_1fr] sm:gap-3">
                <span className="inline-flex w-fit justify-center rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 sm:w-auto">
                  Perlu Ditingkatkan
                </span>
                <p className="pt-0.5 font-medium text-ink">
                  {improveSkills.length > 0 ? improveSkills.join(", ") : "Tidak ada"}
                </p>
              </div>
              <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[140px_1fr] sm:gap-3">
                <span className="inline-flex w-fit justify-center rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-brand sm:w-auto">
                  Rekomendasi
                </span>
                <p className="pt-0.5 leading-6 text-body">{recommendationText}</p>
              </div>
            </div>
          </section>
        </div>

        {/* KOLOM KANAN */}
        <div className="min-w-0 space-y-5">
          {/* HASIL PER KOMPETENSI */}
          <section
            aria-labelledby="competency-table-title"
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)] sm:p-5"
          >
            <h2 id="competency-table-title" className="text-base font-bold text-ink">
              Hasil per Kompetensi
            </h2>

            {/* TAMPILAN MOBILE (< md): CARD STACK */}
            <ul className="mt-4 space-y-3 md:hidden">
              {skillResults.map((item) => {
                const badgeTone =
                  LEVEL_BADGE_TONES[item.levelLabel] || LEVEL_BADGE_TONES.Beginner;
                const barTone =
                  LEVEL_BAR_TONES[item.levelLabel] || LEVEL_BAR_TONES.Beginner;
                return (
                  <li
                    key={item.skillId}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <span className="text-sm font-semibold leading-5 text-ink">
                        {item.skillName}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeTone}`}
                      >
                        {item.levelLabel}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                        <div
                          className={`h-full rounded-full ${barTone}`}
                          style={{ width: `${Math.min(100, Math.max(0, item.score))}%` }}
                        />
                      </div>
                      <span className="shrink-0 text-xs font-bold tabular-nums text-ink">
                        {item.score}%
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* TAMPILAN DESKTOP (md: KE ATAS): TETAP TABEL */}
            <div className="mt-4 hidden overflow-x-auto md:block">
              <div className="min-w-[420px]">
                <div className="grid grid-cols-[minmax(130px,1.2fr)_56px_minmax(90px,1fr)_96px] items-center gap-3 border-b border-slate-100 pb-2.5 text-xs font-semibold text-muted">
                  <span>Kompetensi</span>
                  <span>Skor</span>
                  <span className="sr-only">Progres</span>
                  <span className="text-right">Level</span>
                </div>
                <ul className="divide-y divide-slate-100">
                  {skillResults.map((item) => {
                    const badgeTone =
                      LEVEL_BADGE_TONES[item.levelLabel] || LEVEL_BADGE_TONES.Beginner;
                    const barTone =
                      LEVEL_BAR_TONES[item.levelLabel] || LEVEL_BAR_TONES.Beginner;
                    return (
                      <li
                        key={item.skillId}
                        className="grid grid-cols-[minmax(130px,1.2fr)_56px_minmax(90px,1fr)_96px] items-center gap-3 py-3"
                      >
                        <span className="text-sm font-semibold text-ink">{item.skillName}</span>
                        <span className="text-sm font-semibold tabular-nums text-ink">
                          {item.score}%
                        </span>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${barTone}`}
                            style={{ width: `${Math.min(100, Math.max(0, item.score))}%` }}
                          />
                        </div>
                        <div className="text-right">
                          <span
                            className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${badgeTone}`}
                          >
                            {item.levelLabel}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </section>

          {/* LANGKAH SELANJUTNYA */}
          <section
            aria-labelledby="next-step-title"
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
          >
            <div className="flex flex-col gap-4 rounded-xl bg-[#f4f8ff] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="next-step-title" className="text-base font-bold text-ink">
                  Langkah Selanjutnya
                </h2>
                <p className="mt-1 text-sm leading-6 text-body">
                  Lihat analisis kesenjangan skill (Skill Gap) untuk mengetahui kemampuan yang masih perlu ditingkatkan sesuai target kariermu.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-2 sm:items-end">
                <Link
                  href={`/skill-gaps?careerPathId=${encodeURIComponent(attempt.careerPathId)}`}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d4ea0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Lihat Skill Gap
                </Link>
                {onChooseOtherPath && (
                  <button
                    type="button"
                    onClick={onChooseOtherPath}
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    Pilih Career Path lain
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
