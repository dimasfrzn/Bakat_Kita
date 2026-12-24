"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import AssessmentHeader from "./assessment-header";
import AssessmentTimer from "./assessment-timer";
import AssessmentProgressCard from "./assessment-progress-card";
import QuestionNavigatorGrid from "./question-navigator-grid";
import QuestionCard from "./question-card";
import AssessmentResultsView from "./assessment-results-view";

async function requestJson(url, options) {
  const response = await fetch(url, {
    credentials: "same-origin",
    cache: "no-store",
    ...options,
    headers: { "content-type": "application/json", ...options?.headers },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success) {
    const error = new Error(payload?.message || "Permintaan belum berhasil. Coba kembali.");
    error.code = payload?.code || null;
    error.availableAt = payload?.availableAt || null;
    throw error;
  }
  return payload.data;
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

const LEVEL_BADGE_TONES = {
  Advanced: "bg-emerald-50 text-emerald-700",
  Intermediate: "bg-blue-50 text-brand",
  Beginner: "bg-slate-100 text-slate-600",
};

export default function SkillAssessmentPreview({
  careerPaths,
  openAttempts = [],
  completedHistory = [],
  loadError,
  defaultPathSlug = "",
  autostart = false,
  initialAttemptId = "",
}) {
  const defaultPath = careerPaths.find((path) => path.slug === defaultPathSlug) || null;
  const [attempt, setAttempt] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [cooldownNotice, setCooldownNotice] = useState("");
  const [saveFeedback, setSaveFeedback] = useState("");
  const dialogRef = useRef(null);
  const completingRef = useRef(false);

  const questions = attempt?.questions || [];
  const currentQuestion = questions[currentIndex];
  const answeredCount = questions.filter((question) => Boolean(question.selectedOptionId)).length;
  const unansweredCount = questions.length - answeredCount;

  const syncAttemptUrl = useCallback((data) => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.delete("autostart");
    if (data.careerPathSlug) url.searchParams.set("path", data.careerPathSlug);
    url.searchParams.set("attemptId", String(data.attemptId));
    window.history.replaceState(null, "", url.pathname + url.search);
  }, []);

  const loadAttempt = useCallback(
    async (attemptId, shouldSyncUrl = true) => {
      const data = await requestJson(
        `/api/skill-assessment/attempts/${encodeURIComponent(attemptId)}`
      );
      setAttempt(data);
      const firstUnanswered = data.questions.findIndex((question) => !question.selectedOptionId);
      setCurrentIndex(firstUnanswered < 0 ? 0 : firstUnanswered);
      if (shouldSyncUrl) syncAttemptUrl(data);
    },
    [syncAttemptUrl]
  );

  // Memuat attempt saat refresh halaman (?attemptId=...)
  useEffect(() => {
    if (!initialAttemptId) return undefined;
    const controller = new AbortController();
    fetch(`/api/skill-assessment/attempts/${encodeURIComponent(initialAttemptId)}`, {
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload?.success) {
          throw new Error(payload?.message || "Attempt assessment tidak dapat dimuat.");
        }
        const data = payload.data;
        setAttempt(data);
        const firstUnanswered = data.questions.findIndex((question) => !question.selectedOptionId);
        setCurrentIndex(firstUnanswered < 0 ? 0 : firstUnanswered);
      })
      .catch((failure) => {
        if (failure.name !== "AbortError") setError(failure.message);
      });
    return () => controller.abort();
  }, [initialAttemptId]);

  // Autostart langsung ke Workspace ketika user klik "Mulai Skill Assessment" di Career Path
  useEffect(() => {
    if (!autostart || !defaultPath || initialAttemptId) return undefined;
    const controller = new AbortController();

    fetch("/api/skill-assessment/attempts", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ careerPathId: defaultPath.id }),
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (response.status === 429 && payload?.code === "RETAKE_COOLDOWN") {
          const statusRes = await fetch(
            `/api/skill-assessment/status?careerPathId=${encodeURIComponent(defaultPath.id)}`,
            { credentials: "same-origin", cache: "no-store", signal: controller.signal }
          );
          const statusPayload = await statusRes.json().catch(() => null);
          const latestId = statusPayload?.data?.latestAttemptId;
          if (!latestId) {
            throw new Error(payload?.message || "Assessment sedang dalam masa jeda retake.");
          }
          const untilText = payload?.availableAt ? formatDate(payload.availableAt) : "";
          setCooldownNotice(
            untilText
              ? `Assessment ${defaultPath.name} baru dapat diulang pada ${untilText}. Menampilkan hasil terakhirmu.`
              : `Assessment ${defaultPath.name} sedang dalam masa jeda retake. Menampilkan hasil terakhirmu.`
          );
          const attemptRes = await fetch(
            `/api/skill-assessment/attempts/${encodeURIComponent(latestId)}`,
            { credentials: "same-origin", cache: "no-store", signal: controller.signal }
          );
          const attemptPayload = await attemptRes.json().catch(() => null);
          if (!attemptRes.ok || !attemptPayload?.success) {
            throw new Error(attemptPayload?.message || "Hasil terakhir belum dapat dimuat.");
          }
          setAttempt(attemptPayload.data);
          syncAttemptUrl(attemptPayload.data);
          return;
        }

        if (!response.ok || !payload?.success) {
          throw new Error(payload?.message || "Gagal memulai assessment.");
        }

        const attemptRes = await fetch(
          `/api/skill-assessment/attempts/${encodeURIComponent(payload.data.attemptId)}`,
          { credentials: "same-origin", cache: "no-store", signal: controller.signal }
        );
        const attemptPayload = await attemptRes.json().catch(() => null);
        if (!attemptRes.ok || !attemptPayload?.success) {
          throw new Error(attemptPayload?.message || "Soal assessment belum dapat dimuat.");
        }
        const data = attemptPayload.data;
        setAttempt(data);
        const firstUnanswered = data.questions.findIndex((question) => !question.selectedOptionId);
        setCurrentIndex(firstUnanswered < 0 ? 0 : firstUnanswered);
        syncAttemptUrl(data);
      })
      .catch((failure) => {
        if (failure.name !== "AbortError") setError(failure.message);
      });

    return () => controller.abort();
  }, [autostart, defaultPath, initialAttemptId, syncAttemptUrl]);

  useEffect(() => {
    if (!confirmSubmit) return undefined;
    const previousFocus = document.activeElement;
    dialogRef.current?.querySelector("button")?.focus();
    function onKeyDown(event) {
      if (event.key === "Escape") setConfirmSubmit(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus?.();
    };
  }, [confirmSubmit]);

  async function openExistingAttempt(attemptId) {
    if (!attemptId || busy) return;
    setBusy(true);
    setError("");
    setCooldownNotice("");
    try {
      await loadAttempt(attemptId, true);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function selectOption(optionId) {
    if (!attempt || !currentQuestion || busy || attempt.status !== "IN_PROGRESS") return;
    setBusy(true);
    setError("");
    setSaveFeedback("");
    try {
      await requestJson(
        `/api/skill-assessment/attempts/${encodeURIComponent(attempt.attemptId)}/answers`,
        {
          method: "PATCH",
          body: JSON.stringify({
            answers: [{ questionId: currentQuestion.id, optionId }],
          }),
        }
      );
      setAttempt((previous) => ({
        ...previous,
        questions: previous.questions.map((question) =>
          question.id === currentQuestion.id
            ? { ...question, selectedOptionId: optionId }
            : question
        ),
      }));
      setSaveFeedback("Jawaban tersimpan.");
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  const completeAssessment = useCallback(async () => {
    if (!attempt || completingRef.current || attempt.status === "COMPLETED") return;
    completingRef.current = true;
    setBusy(true);
    setError("");
    setConfirmSubmit(false);
    try {
      await requestJson(
        `/api/skill-assessment/attempts/${encodeURIComponent(attempt.attemptId)}/complete`,
        { method: "POST", body: "{}" }
      );
      await loadAttempt(attempt.attemptId, true);
    } catch (failure) {
      setError(failure.message);
    } finally {
      completingRef.current = false;
      setBusy(false);
    }
  }, [attempt, loadAttempt]);

  function resetToOverview() {
    setAttempt(null);
    setError("");
    setCooldownNotice("");
    setSaveFeedback("");
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "/skill-assessment");
    }
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" role="alert">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand">
            Data belum tersedia
          </p>
          <h1 className="mt-2 text-2xl font-bold text-ink">Career Path belum dapat dimuat</h1>
          <p className="mt-2 text-sm text-body">
            Daftar Career Path dan kompetensi dari database belum bisa ditampilkan.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex min-h-10 items-center rounded-xl bg-brand px-5 py-2 text-sm font-semibold text-white"
          >
            Coba lagi
          </button>
        </section>
      </div>
    );
  }

  if (careerPaths.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand">Skill Assessment</p>
          <h1 className="mt-2 text-2xl font-bold text-ink">Belum ada Career Path aktif</h1>
          <p className="mt-2 text-sm text-body">
            Career Path dan kompetensi akan muncul setelah tersedia pada katalog.
          </p>
          <Link
            href="/career-paths"
            className="mt-5 inline-flex min-h-10 items-center rounded-xl border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-ink"
          >
            Pilih Career Path
          </Link>
        </section>
      </div>
    );
  }

  /* 1. HALAMAN HASIL ASSESSMENT */
  if (attempt?.status === "COMPLETED") {
    return (
      <>
        {cooldownNotice && (
          <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 lg:px-8">
            <div className="rounded-xl border border-blue-200 bg-[#eff6ff] px-4 py-3 text-sm text-ink">
              {cooldownNotice}
            </div>
          </div>
        )}
        <AssessmentResultsView attempt={attempt} onChooseOtherPath={resetToOverview} />
      </>
    );
  }

  /* 2. HALAMAN PENGERJAAN ASSESSMENT (WORKSPACE) */
  if (attempt?.status === "IN_PROGRESS" && currentQuestion) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <AssessmentHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Skill Assessment", href: "/skill-assessment" },
          ]}
          eyebrow="Skill Assessment"
          title={`Assessment ${attempt.careerPathName}`}
          description="Kerjakan setiap soal dengan teliti dan pilih jawaban yang paling tepat."
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.75fr)] lg:items-start">
          <QuestionCard
            question={currentQuestion}
            questionNumber={currentIndex + 1}
            totalQuestions={questions.length}
            busy={busy}
            saveFeedback={saveFeedback}
            onSelectOption={selectOption}
            onPrevious={() => {
              setSaveFeedback("");
              setCurrentIndex((idx) => Math.max(0, idx - 1));
            }}
            onNext={() => {
              setSaveFeedback("");
              setCurrentIndex((idx) => Math.min(questions.length - 1, idx + 1));
            }}
            onRequestSubmit={() => setConfirmSubmit(true)}
            isFirst={currentIndex === 0}
            isLast={currentIndex === questions.length - 1}
          />

          <aside className="min-w-0 space-y-4">
            <AssessmentTimer
              deadlineAt={attempt.deadlineAt}
              disabled={busy}
              onExpire={completeAssessment}
            />
            <AssessmentProgressCard
              answeredCount={answeredCount}
              totalCount={questions.length}
            />
            <QuestionNavigatorGrid
              questions={questions}
              currentIndex={currentIndex}
              disabled={busy}
              onSelect={(idx) => {
                setSaveFeedback("");
                setCurrentIndex(idx);
              }}
            />
          </aside>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {error}
            <button
              type="button"
              onClick={() => setError("")}
              className="ml-2 font-semibold underline"
            >
              Tutup
            </button>
          </div>
        )}

        {confirmSubmit && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-5"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setConfirmSubmit(false);
            }}
          >
            <section
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirm-title"
              className="w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-6 shadow-xl sm:rounded-3xl"
            >
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand">
                Konfirmasi
              </p>
              <h2 id="confirm-title" className="mt-1.5 text-xl font-bold text-ink">
                Selesaikan assessment?
              </h2>
              <p className="mt-2.5 text-sm leading-6 text-body">
                {unansweredCount > 0
                  ? `Masih ada ${unansweredCount} soal yang belum dijawab. Lengkapi seluruh soal sebelum menyelesaikan assessment.`
                  : `Seluruh ${questions.length} jawaban akan dinilai untuk masing-masing kompetensi. Setelah selesai, jawaban tidak dapat diubah.`}
              </p>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(false)}
                  className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-slate-50"
                >
                  Periksa kembali
                </button>
                {unansweredCount === 0 && (
                  <button
                    type="button"
                    onClick={completeAssessment}
                    disabled={busy}
                    className="inline-flex min-h-10 items-center justify-center rounded-xl bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-[#0d4ea0] disabled:opacity-60"
                  >
                    {busy ? "Menyimpan…" : "Ya, selesaikan"}
                  </button>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    );
  }

  /* 3. LOADING SAAT AUTOSTART ATAU MEMUAT ATTEMPT */
  if ((initialAttemptId || (autostart && defaultPath)) && !attempt && !error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <AssessmentHeader
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Skill Assessment" },
          ]}
          eyebrow="Skill Assessment"
          title={defaultPath ? `Menyiapkan Assessment ${defaultPath.name}` : "Memuat Skill Assessment"}
          description="Sistem sedang menyiapkan 25 soal acak sesuai kompetensi Career Path pilihanmu."
        />
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
          <div className="h-2 w-48 animate-pulse rounded-full bg-blue-100" />
          <p className="mt-3 text-sm font-medium text-body">
            Mengambil snapshot soal dan menyinkronkan waktu pengerjaan 35 menit…
          </p>
        </section>
      </div>
    );
  }

  /* 4. HALAMAN SKILL ASSESSMENT SAAT DIBUKA LANGSUNG DARI SIDEBAR */
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <AssessmentHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Skill Assessment" },
        ]}
        eyebrow="Skill Assessment"
        title="Evaluasi Kompetensi Career Path"
        description="Pilih Career Path terlebih dahulu untuk memulai assessment 25 soal dan memetakan kemampuan awalmu."
      />

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
          <button
            type="button"
            onClick={() => setError("")}
            className="ml-2 font-semibold underline"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="space-y-5">
        {/* JIKA ADA ATTEMPT AKTIF (1 ATAU LEBIH) */}
        {openAttempts.length > 0 ? (
          <section
            aria-labelledby="active-attempts-title"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)] sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="active-attempts-title" className="text-lg font-bold text-ink">
                  Assessment yang Sedang Berjalan
                </h2>
                <p className="mt-1 text-sm text-body">
                  {openAttempts.length > 1
                    ? "Kamu memiliki lebih dari satu assessment yang belum selesai. Pilih assessment yang ingin dilanjutkan."
                    : "Kamu memiliki assessment yang belum selesai dan dapat dilanjutkan sekarang."}
                </p>
              </div>
              <Link
                href="/career-paths"
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-slate-50"
              >
                Pilih Career Path Lain
              </Link>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {openAttempts.map((item) => {
                const percent =
                  item.totalQuestions > 0
                    ? Math.round((item.answeredCount / item.totalQuestions) * 100)
                    : 0;
                return (
                  <article
                    key={item.attemptId}
                    className="flex flex-col justify-between rounded-xl border border-blue-200/80 bg-[#f8fbff] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-bold text-ink">{item.careerPathName}</h3>
                        <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-brand">
                          Sedang Berjalan
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-body">
                        {item.answeredCount} dari {item.totalQuestions} soal terjawab ({percent}%)
                      </p>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-brand"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => openExistingAttempt(item.attemptId)}
                      className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0d4ea0] disabled:opacity-60"
                    >
                      {busy ? "Membuka…" : "Lanjutkan Assessment"}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        ) : (
          /* JIKA BELUM MEMILIH CAREER PATH & BELUM ADA ATTEMPT AKTIF */
          <section
            aria-labelledby="choose-path-guide-title"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_16px_rgba(15,23,42,0.04)] sm:p-7"
          >
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-2xl">
                <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand">
                  Pilih Career Path Terlebih Dahulu
                </span>
                <h2
                  id="choose-path-guide-title"
                  className="mt-3 text-xl font-bold text-ink"
                >
                  Belum ada Career Path yang dipilih untuk assessment
                </h2>
                <p className="mt-2 text-sm leading-6 text-body">
                  Tentukan Career Path tujuanmu terlebih dahulu di halaman Career Path (Web Development, UI/UX Design, atau Data Analytics) untuk langsung memulai 25 soal Skill Assessment.
                </p>
              </div>
              <Link
                href="/career-paths"
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d4ea0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Pilih Career Path
              </Link>
            </div>
          </section>
        )}

        {/* RIWAYAT ASSESSMENT SELESAI (UNTUK USER LAMA) */}
        {completedHistory.length > 0 && (
          <section
            aria-labelledby="history-title"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)] sm:p-6"
          >
            <h2 id="history-title" className="text-lg font-bold text-ink">
              Riwayat Skill Assessment
            </h2>
            <p className="mt-1 text-sm text-body">
              Seluruh hasil percobaan tersimpan. Hasil terbaru menjadi acuan perhitungan Skill Gap.
            </p>
            <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200/80">
              {completedHistory.map((item) => {
                const badgeTone =
                  LEVEL_BADGE_TONES[item.levelLabel] || LEVEL_BADGE_TONES.Beginner;
                return (
                  <div
                    key={item.attemptId}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div>
                      <p className="font-semibold text-ink">{item.careerPathName}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        Selesai {formatDate(item.completedAt)} · {item.totalCorrect} dari{" "}
                        {item.totalQuestions} benar
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold tabular-nums text-ink">
                        {item.overallScore}/100
                      </span>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badgeTone}`}>
                        {item.levelLabel}
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => openExistingAttempt(item.attemptId)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-slate-50"
                      >
                        Lihat Hasil
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
