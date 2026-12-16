"use client";

import { LoaderCircle, LockKeyhole } from "lucide-react";

export default function StageQuizSection({
  activeStage,
  nextStage,
  activeStageMaterials = [],
  completedIds,
  isStageQuizUnlocked,
  isStageQuizPassed,
  isStageCompleted,
  allLearningCompleted,
  quizLoading,
  quizData,
  quizAnswers = {},
  quizSubmitting,
  quizEvaluation,
  stageCompleting,
  onSelectLesson,
  onSelectQuizOption,
  onSubmitQuiz,
  onRetryQuiz,
  onMarkStageComplete,
}) {
  if (!isStageQuizUnlocked) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7 text-center">
        <LockKeyhole className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
        <h2 className="mt-3 text-base font-extrabold text-public-navy">
          Quiz Topik Masih Terkunci
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-slate-600 sm:text-sm">
          Selesaikan seluruh materi pada topik ini dengan menekan{" "}
          <strong>Tandai Sudah Selesai</strong> terlebih dahulu sebelum mengerjakan quiz.
        </p>
        <button
          type="button"
          onClick={() => {
            const firstUnfinished =
              activeStageMaterials.find((m) => !completedIds.has(m.id)) ||
              activeStageMaterials[0];
            if (firstUnfinished) onSelectLesson(activeStage, firstUnfinished);
          }}
          className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white hover:bg-[#0b4f9c]"
        >
          Lanjutkan Materi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {quizLoading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
          <LoaderCircle className="h-4 w-4 animate-spin text-[#105fbe]" aria-hidden="true" />
          Memuat soal quiz topik...
        </div>
      ) : quizEvaluation ? (
        /* HASIL EVALUASI & REKOMENDASI DINAMIS */
        <div className="space-y-5">
          {/* 1. RINGKASAN NILAI AKHIR */}
          <div
            className={`rounded-2xl border p-5 ${
              quizEvaluation.passed
                ? "border-emerald-200 bg-emerald-50/70"
                : "border-amber-200 bg-amber-50/70"
            }`}
          >
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold ${
                quizEvaluation.passed
                  ? "bg-emerald-100 text-emerald-900"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {quizEvaluation.passed
                ? `Quiz Lulus (≥ ${quizEvaluation.passingScore ?? 75})`
                : `Belum Mencapai Nilai Kelulusan (< ${quizEvaluation.passingScore ?? 75})`}
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-public-navy">
              Nilai Akhir: {quizEvaluation.score} / 100
            </h2>
            <p className="mt-1 text-xs text-slate-700 sm:text-sm">
              Benar: <strong>{quizEvaluation.correctCount}</strong> soal · Salah:{" "}
              <strong>{quizEvaluation.wrongCount}</strong> soal · Batas lulus:{" "}
              <strong>{quizEvaluation.passingScore}</strong>
              {isStageQuizPassed && !quizEvaluation.passed && (
                <span className="ml-2 font-semibold text-emerald-700">
                  (Status lulus sebelumnya tetap tersimpan)
                </span>
              )}
            </p>
          </div>

          {/* 2. PEMBAHASAN PER SOAL */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-public-navy">
              Pembahasan Jawaban
            </h3>
            {(quizEvaluation.items || []).map((item) => (
              <article
                key={item.questionId}
                className={`rounded-2xl border p-4 text-xs leading-5 sm:text-sm ${
                  item.isCorrect
                    ? "border-emerald-200 bg-white"
                    : "border-rose-200 bg-rose-50/30"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-public-navy">
                    {item.order}. {item.question}
                  </p>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      item.isCorrect
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {item.isCorrect ? "Benar (+20)" : "Salah"}
                  </span>
                </div>
                <p className="mt-2 text-slate-700">
                  Jawaban Anda:{" "}
                  <strong className={item.isCorrect ? "text-emerald-700" : "text-rose-700"}>
                    {item.selectedText || item.selectedOption || "-"}
                  </strong>
                </p>
                {!item.isCorrect && (
                  <p className="mt-1 text-emerald-800">
                    Jawaban Benar: <strong>{item.correctText || item.correctOption}</strong>
                  </p>
                )}
                <p className="mt-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  {item.explanation}
                </p>
              </article>
            ))}
          </div>

          {/* 3. REKOMENDASI & TOMBOL AKSI DI BAGIAN PALING BAWAH */}
          <div className="space-y-4 rounded-2xl border border-sky-200 bg-[#f4f9ff] p-5">
            <div className="text-xs leading-6 text-slate-700 sm:text-sm">
              <p className="font-extrabold text-public-navy">
                Rekomendasi Aktivitas Berikutnya
              </p>
              {allLearningCompleted ? (
                <p className="mt-1">
                  Seluruh pembelajaran telah selesai (<strong>100%</strong>). Gunakan
                  menu <strong>Lihat Sertifikat Saya</strong> di panel kanan untuk
                  mengklaim Certificate of Completion, atau klik{" "}
                  <strong>Lanjut ke Final Project</strong> untuk mengumpulkan proyek
                  akhir.
                </p>
              ) : isStageCompleted && nextStage ? (
                <p className="mt-1">
                  Topik ini sudah diselesaikan. Lanjutkan pembelajaran ke topik
                  berikutnya: <strong>{nextStage.title}</strong>.
                </p>
              ) : isStageQuizPassed ? (
                <p className="mt-1">
                  Anda telah lulus quiz topik ini. Tekan tombol{" "}
                  <strong>Tandai Sudah Selesai</strong> untuk membuka topik berikutnya.
                </p>
              ) : (
                <p className="mt-1">
                  Nilai masih di bawah 75. Ulangi quiz atau pelajari kembali materi pada
                  topik ini.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onRetryQuiz}
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-public-navy transition hover:bg-slate-50"
              >
                Ulangi Quiz
              </button>

              {!isStageQuizPassed && (
                <button
                  type="button"
                  onClick={() =>
                    onSelectLesson(activeStage, activeStage.materials?.[0])
                  }
                  className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#105fbe] bg-white px-4 text-xs font-bold text-[#105fbe] transition hover:bg-sky-50"
                >
                  Pelajari Kembali Materi
                </button>
              )}

              {isStageQuizPassed && !isStageCompleted && (
                <button
                  type="button"
                  onClick={onMarkStageComplete}
                  disabled={stageCompleting}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  {stageCompleting && (
                    <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
                  Tandai Sudah Selesai
                </button>
              )}

              {!allLearningCompleted && isStageCompleted && nextStage ? (
                <button
                  type="button"
                  onClick={() =>
                    onSelectLesson(nextStage, nextStage.materials?.[0])
                  }
                  className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white transition hover:bg-[#0b4f9c]"
                >
                  Lanjutkan ke Topik Berikutnya
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : quizData ? (
        /* FORM PENGERJAAN QUIZ */
        <form onSubmit={onSubmitQuiz} className="space-y-5">
          <div className="rounded-2xl border border-sky-100 bg-[#f4f9ff] p-4 text-xs leading-5 text-slate-700 sm:text-sm">
            Jawab seluruh <strong>{quizData.questionCount} soal</strong> pilihan ganda di
            bawah ini. Nilai kelulusan minimal adalah{" "}
            <strong>{quizData.passingScore}</strong> (minimal{" "}
            {Math.ceil(((quizData.passingScore || 75) / 100) * (quizData.questionCount || 1))}{" "}
            jawaban benar).
          </div>

          {quizData.questions.map((q) => (
            <fieldset
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              <legend className="px-1 text-sm font-bold text-public-navy">
                {q.order}. {q.question}
              </legend>
              <div className="mt-3 space-y-2">
                {q.options.map((opt) => {
                  const optKey = typeof opt === "string" ? opt : String(opt.key);
                  const optLabel =
                    typeof opt === "string" ? opt : `${opt.key}. ${opt.text}`;
                  const checked = quizAnswers[q.id] === optKey;
                  return (
                    <label
                      key={optKey}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-xs transition sm:text-sm ${
                        checked
                          ? "border-[#105fbe] bg-sky-50/70 font-semibold text-public-navy"
                          : "border-slate-200 bg-white text-slate-700 hover:border-sky-200 hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`quiz-${q.id}`}
                        value={optKey}
                        checked={checked}
                        onChange={() => onSelectQuizOption(q.id, optKey)}
                        className="mt-0.5 h-4 w-4 accent-[#105fbe]"
                      />
                      <span>{optLabel}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-500">
              Terjawab: {Object.keys(quizAnswers).length} / {quizData.questionCount} soal
            </span>
            <button
              type="submit"
              disabled={quizSubmitting}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] disabled:opacity-60"
            >
              {quizSubmitting && (
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Kirim Jawaban Quiz
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
