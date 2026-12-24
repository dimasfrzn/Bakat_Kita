"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ClipboardList,
  LoaderCircle,
  LockKeyhole,
  Play,
} from "lucide-react";
import FinalProjectPanel from "@/components/learning/final-project-panel";
import LessonPlayerSection from "@/components/learning/workspace/lesson-player-section";
import StageQuizSection from "@/components/learning/workspace/stage-quiz-section";
import WorkspaceCurriculumSidebar from "@/components/learning/workspace/workspace-curriculum-sidebar";
import WorkspaceProgressCard from "@/components/learning/workspace/workspace-progress-card";

const FALLBACK_VIDEO_SRC = "/api/videos/video1";

export default function ProgramLessonWorkspace({
  program,
  requestedStageId = "",
  requestedLessonId = "",
  requestedLessonOrder = "",
  requestedMode = "",
}) {
  const details = program?.program || program?.details || null;
  const modules = useMemo(() => program?.modules || [], [program]);

  const [progress, setProgress] = useState(null);
  const [progressState, setProgressState] = useState("loading");
  const [selectedStageId, setSelectedStageId] = useState(() => {
    const parsed = Number(requestedStageId);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  });
  const [selectedLessonId, setSelectedLessonId] = useState(() => {
    const parsed = Number(requestedLessonId);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  });
  const [activeMode, setActiveMode] = useState(() =>
    requestedMode === "quiz" ? "quiz" : requestedMode === "project" ? "project" : "lesson"
  );

  const [quizData, setQuizData] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizEvaluation, setQuizEvaluation] = useState(null);
  const [stageCompleting, setStageCompleting] = useState(false);
  const [completingLessonId, setCompletingLessonId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [lessonTab, setLessonTab] = useState("summary");
  const [openStageIds, setOpenStageIds] = useState(() =>
    requestedStageId ? { [Number(requestedStageId)]: true } : {}
  );
  const programId = details?.id;
  const resumeAppliedRef = useRef(false);

  useEffect(() => {
    if (details?.slug && typeof document !== "undefined") {
      document.cookie = `bakat_active_program=${encodeURIComponent(details.slug)}; path=/; max-age=2592000; SameSite=Lax`;
    }
  }, [details?.slug]);

  useEffect(() => {
    if (!programId) return undefined;
    let active = true;
    fetch(`/api/programs/${programId}/progress`, {
      cache: "no-store",
      credentials: "same-origin",
    })
      .then(async (res) => {
        const payload = await res.json().catch(() => null);
        if (!res.ok || !payload?.success) {
          throw new Error(payload?.message || "Progres belajar belum dapat dimuat.");
        }
        return payload.data;
      })
      .then((snapshot) => {
        if (!active || !snapshot) return;
        setProgress(snapshot);
        setProgressState("ready");
        if (resumeAppliedRef.current) return;
        resumeAppliedRef.current = true;

        const hasExplicitTarget = Boolean(
          Number(requestedStageId) > 0 || Number(requestedLessonId) > 0
        );
        if (!hasExplicitTarget && snapshot.resumeTarget) {
          const target = snapshot.resumeTarget;
          if (target.stageId) setSelectedStageId(target.stageId);
          if (target.lessonId) setSelectedLessonId(target.lessonId);
          if (["QUIZ_DRAFT", "QUIZ_FAILED", "QUIZ_PASSED", "QUIZ"].includes(target.type)) {
            setActiveMode("quiz");
          }
        }
      })
      .catch((err) => {
        if (active) {
          setProgressState("error");
          setActionError(err instanceof Error ? err.message : "Progres belajar belum dapat dimuat.");
        }
      });
    return () => {
      active = false;
    };
  }, [programId, requestedLessonId, requestedStageId]);

  const stageStateMap = useMemo(() => {
    const map = new Map();
    for (const s of progress?.stageStates || []) {
      map.set(s.stageId, s);
    }
    return map;
  }, [progress?.stageStates]);

  const activeStage = useMemo(() => {
    if (selectedStageId) {
      const found = modules.find((mod) => mod.id === selectedStageId);
      if (found) return found;
    }
    return modules[0] || null;
  }, [modules, selectedStageId]);

  const activeStageState = activeStage ? stageStateMap.get(activeStage.id) || null : null;

  const activeLesson = useMemo(() => {
    if (!activeStage?.materials?.length) return null;
    if (selectedLessonId) {
      const found = activeStage.materials.find((mat) => mat.id === selectedLessonId);
      if (found) return found;
    }
    const parsedOrder = Number(requestedLessonOrder);
    if (Number.isSafeInteger(parsedOrder) && parsedOrder > 0) {
      const byOrder = activeStage.materials.find(
        (mat) => Number(mat.position) === parsedOrder
      );
      if (byOrder) return byOrder;
    }
    return activeStage.materials[0];
  }, [activeStage, requestedLessonOrder, selectedLessonId]);

  const isEnrolled = Boolean(progress?.enrolled && progress?.enrollmentStatus !== "ARCHIVED");
  const completedIds = useMemo(
    () => new Set(progress?.completedLessonIds || []),
    [progress?.completedLessonIds]
  );
  const unlockedIds = useMemo(
    () => new Set(progress?.unlockedLessonIds || []),
    [progress?.unlockedLessonIds]
  );

  const isStageUnlocked = activeStageState ? activeStageState.unlocked : false;
  const isStageCompleted = activeStageState ? activeStageState.stageCompleted : false;
  const isStageQuizPassed = activeStageState ? activeStageState.quizPassed : false;
  const isStageQuizUnlocked = Boolean(activeStageState?.quizUnlocked);

  // Save last opened lesson to DB whenever user navigates to an unlocked lesson
  useEffect(() => {
    if (
      !programId ||
      progressState !== "ready" ||
      !isEnrolled ||
      !isStageUnlocked ||
      activeMode !== "lesson" ||
      !activeStage?.id ||
      !activeLesson?.id ||
      (!completedIds.has(activeLesson.id) && !unlockedIds.has(activeLesson.id))
    ) {
      return;
    }
    fetch(`/api/programs/${programId}/learning-state`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({
        stageId: activeStage.id,
        lessonId: activeLesson.id,
        activityType: "LESSON",
      }),
    }).catch(() => null);
  }, [activeLesson?.id, activeMode, activeStage?.id, details?.id, isEnrolled, isStageUnlocked, progressState]);

  // Load stage quiz when entering quiz mode
  useEffect(() => {
    if (
      !details?.id ||
      progressState !== "ready" ||
      !isEnrolled ||
      !isStageUnlocked ||
      activeMode !== "quiz" ||
      !activeStage?.id
    ) {
      return undefined;
    }
    let active = true;
    fetch(`/api/programs/${programId}/stages/${activeStage.id}/quiz`, {
      cache: "no-store",
      credentials: "same-origin",
    })
      .then(async (res) => {
        const payload = await res.json().catch(() => null);
        if (!res.ok || !payload?.success) {
          throw new Error(payload?.message || "Quiz topik belum dapat dimuat.");
        }
        if (!active) return;
        setQuizData(payload.data.quiz);
        const draft = payload.data.draftAnswers || {};
        setQuizAnswers(draft);
        const lastAttempt = payload.data.stageState?.lastAttempt || null;
        setQuizEvaluation(Object.keys(draft).length > 0 ? null : lastAttempt);
        setQuizLoading(false);
      })
      .catch((err) => {
        if (active) {
          setActionError(err instanceof Error ? err.message : "Quiz topik belum dapat dimuat.");
          setQuizLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [activeMode, activeStage?.id, programId, isEnrolled, isStageUnlocked, progressState]);

  function handleSelectLesson(stage, lesson) {
    setActionError("");
    setActionSuccess("");
    setSelectedStageId(stage.id);
    setSelectedLessonId(lesson.id);
    setActiveMode("lesson");
  }

  function handleSelectQuiz(stage) {
    setActionError("");
    setActionSuccess("");
    setQuizLoading(true);
    setSelectedStageId(stage.id);
    setActiveMode("quiz");
  }

  function handleSelectQuizOption(questionId, optionText) {
    const nextAnswers = { ...quizAnswers, [questionId]: optionText };
    setQuizAnswers(nextAnswers);
    if (details?.id && activeStage?.id) {
      fetch(`/api/programs/${details.id}/learning-state`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          stageId: activeStage.id,
          activityType: "QUIZ_DRAFT",
          quizStageId: activeStage.id,
          quizAnswers: nextAnswers,
        }),
      }).catch(() => null);
    }
  }

  async function handleSubmitQuiz(event) {
    event.preventDefault();
    if (!details?.id || !activeStage?.id || !quizData?.questions?.length || quizSubmitting) return;
    const unanswered = quizData.questions.some((q) => !quizAnswers[q.id]);
    if (unanswered) {
      setActionError(
        `Harap jawab seluruh ${quizData.questions.length} soal quiz sebelum mengirim jawaban.`
      );
      return;
    }

    setActionError("");
    setActionSuccess("");
    setQuizSubmitting(true);
    try {
      const res = await fetch(
        `/api/programs/${details.id}/stages/${activeStage.id}/quiz`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ answers: quizAnswers }),
        }
      );
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || "Penilaian quiz belum dapat diproses.");
      }
      setQuizEvaluation(payload.data.evaluation);
      setProgress(payload.data.progress);
      const isLastStage = activeStageIndex >= 0 && activeStageIndex === modules.length - 1;
      if (isLastStage && payload.data.evaluation?.passed) {
        setActionSuccess(
          "Selamat! Anda lulus kuis topik terakhir. Klik 'Tandai Sudah Selesai' untuk memilih klaim Certificate of Completion atau lanjut ke Final Project."
        );
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Penilaian quiz belum dapat diproses.");
    } finally {
      setQuizSubmitting(false);
    }
  }

  async function handleRetryQuiz() {
    setActionError("");
    setActionSuccess("");
    setQuizEvaluation(null);
    setQuizAnswers({});
    if (details?.id && activeStage?.id) {
      await fetch(`/api/programs/${details.id}/learning-state`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          stageId: activeStage.id,
          activityType: "QUIZ_DRAFT",
          quizStageId: activeStage.id,
          quizAnswers: {},
        }),
      }).catch(() => null);
    }
  }

  async function handleMarkStageComplete() {
    if (!details?.id || !activeStage?.id || stageCompleting) return;
    setActionError("");
    setActionSuccess("");
    setStageCompleting(true);
    try {
      const res = await fetch(
        `/api/programs/${details.id}/stages/${activeStage.id}/complete`,
        {
          method: "POST",
          credentials: "same-origin",
        }
      );
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || "Topik belum dapat ditandai selesai.");
      }
      setProgress(payload.data);
      const isLastStage = activeStageIndex >= 0 && activeStageIndex === modules.length - 1;
      if (isLastStage && payload.data?.allLearningCompleted) {
        setActionSuccess(
          "Selamat! Seluruh pembelajaran program selesai (100%). Anda kini dapat mengklaim Certificate of Completion atau lanjut ke Final Project."
        );
      } else {
        setActionSuccess(
          `Topik "${activeStage.title}" berhasil ditandai selesai! Topik berikutnya kini terbuka.`
        );
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Topik belum dapat ditandai selesai.");
    } finally {
      setStageCompleting(false);
    }
  }

  async function handleCompleteSingleLesson(lessonId) {
    if (!details?.id || completingLessonId) return;
    setActionError("");
    setCompletingLessonId(lessonId);
    try {
      const res = await fetch(`/api/programs/${details.id}/lessons/${lessonId}/complete`, {
        method: "POST",
        credentials: "same-origin",
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || "Progres materi belum dapat disimpan.");
      }
      setProgress(payload.data);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Progres materi belum dapat disimpan.");
    } finally {
      setCompletingLessonId(null);
    }
  }

  if (!details) {
    return (
      <main className="bk-page">
        <div className="bk-container py-12">
          <section className="bk-surface p-8">
            <h1 className="text-2xl font-bold text-ink">Program tidak ditemukan</h1>
            <p className="mt-2 text-sm text-body">
              Program yang diminta tidak tersedia atau belum dipublikasikan.
            </p>
            <Link href="/program-belajar" className="bk-button-primary mt-5 inline-flex">
              Kembali ke Katalog Program
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const totalMaterials = Number(details.stats?.materialCount ?? 0);
  const completedCount = Number(progress?.completedCount ?? 0);
  const progressPct = Number(progress?.progressPercent ?? 0);
  const allLearningCompleted = Boolean(progress?.allLearningCompleted);
  const hasProject = Boolean(progress?.hasProject);
  const projectApproved = Boolean(progress?.projectApproved);
  const hasCompletionCertificate = Boolean(progress?.hasCompletionCertificate);
  const hasAchievementCertificate = Boolean(progress?.hasAchievementCertificate);

  const activeStageIndex = modules.findIndex((m) => m.id === activeStage?.id);
  const nextStage = activeStageIndex >= 0 ? modules[activeStageIndex + 1] || null : null;

  const activeStageMaterials = activeStage?.materials || [];
  const activeLessonIndex = activeLesson
    ? activeStageMaterials.findIndex((m) => m.id === activeLesson.id)
    : -1;
  const prevLesson = activeLessonIndex > 0 ? activeStageMaterials[activeLessonIndex - 1] : null;
  const nextLesson =
    activeLessonIndex >= 0 && activeLessonIndex < activeStageMaterials.length - 1
      ? activeStageMaterials[activeLessonIndex + 1]
      : null;
  const isCurrentLessonCompleted = Boolean(activeLesson && completedIds.has(activeLesson.id));
  const isCurrentLessonAccessible = Boolean(
    activeLesson && (isCurrentLessonCompleted || unlockedIds.has(activeLesson.id))
  );

  return (
    <main className="min-h-full bg-[#f4f9ff] py-6">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-600 sm:text-sm"
        >
          <Link href="/dashboard" className="hover:text-[#105fbe]">
            Dashboard
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/roadmap" className="hover:text-[#105fbe]">
            Learning Roadmap
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/program-belajar/${encodeURIComponent(details.slug)}`}
            className="hover:text-[#105fbe]"
          >
            {details.name}
          </Link>
          {activeStage && (
            <>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-public-navy">{activeStage.title}</span>
            </>
          )}
        </nav>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          {/* AREA BELAJAR & QUIZ UTAMA */}
          <section className="min-w-0 space-y-5 rounded-3xl border border-sky-200/80 bg-white p-4 shadow-[0_10px_30px_rgba(16,43,85,.06)] sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="min-w-0">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#105fbe]">
                  {activeMode === "project"
                    ? `Final Project · ${details.name}`
                    : activeMode === "quiz"
                      ? `Quiz Akhir Topik · ${activeStage?.title || "Topik"}`
                      : `Learning Modul · ${activeStage?.title || "Kurikulum"}`}
                </p>
                <h1 className="mt-1 text-xl font-extrabold text-public-navy sm:text-2xl">
                  {activeMode === "project"
                    ? progress?.project?.title || `Final Project: ${details.name}`
                    : activeMode === "quiz"
                      ? quizData?.title || `Evaluasi Topik: ${activeStage?.title || ""}`
                      : activeLesson?.title || details.name}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isEnrolled && isStageUnlocked && activeStage && activeMode === "quiz" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectLesson(activeStage, activeLesson || activeStage.materials?.[0])
                    }
                    className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-xl border border-[#105fbe] bg-sky-50 px-3.5 text-xs font-bold text-[#105fbe] transition hover:bg-[#105fbe] hover:text-white"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    Kembali ke Materi
                  </button>
                )}
                {isEnrolled && isStageQuizUnlocked && activeStage && activeMode === "lesson" && (
                  <button
                    type="button"
                    onClick={() => handleSelectQuiz(activeStage)}
                    className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-xl border border-[#105fbe] bg-sky-50 px-3.5 text-xs font-bold text-[#105fbe] transition hover:bg-[#105fbe] hover:text-white"
                  >
                    <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                    Kerjakan Quiz Topik
                  </button>
                )}
                <Link
                  href={`/program-belajar/${encodeURIComponent(details.slug)}`}
                  className="inline-flex min-h-9 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-public-navy hover:bg-slate-50"
                >
                  Detail Program
                </Link>
              </div>
            </div>

            {progressState === "loading" && (
              <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                <LoaderCircle className="h-4 w-4 animate-spin text-[#105fbe]" aria-hidden="true" />
                Memuat progres dan aktivitas terakhir Anda...
              </div>
            )}

            {progressState === "ready" && !isEnrolled && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
                <p className="font-bold">Anda belum terdaftar pada program ini.</p>
                <p className="mt-1 text-xs leading-5">
                  Selesaikan pendaftaran pada halaman Detail Program terlebih dahulu untuk mengakses
                  video pembelajaran, quiz, dan sertifikat.
                </p>
                <Link
                  href={`/program-belajar/${encodeURIComponent(details.slug)}#enrollment-action`}
                  className="mt-3 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white hover:bg-[#0b4f9c]"
                >
                  Daftar Program Sekarang
                </Link>
              </div>
            )}

            {progressState === "ready" && isEnrolled && !isStageUnlocked && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7 text-center">
                <LockKeyhole className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
                <h2 className="mt-3 text-base font-extrabold text-public-navy">
                  Topik Ini Masih Terkunci
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-slate-600 sm:text-sm">
                  Lulus quiz (minimal nilai 75) dan tekan tombol{" "}
                  <strong>Tandai Sudah Selesai</strong> pada topik sebelumnya untuk membuka topik ini.
                </p>
              </div>
            )}

            {actionError && (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800 sm:text-sm"
              >
                {actionError}
              </p>
            )}

            {actionSuccess && (
              <p
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 sm:text-sm"
              >
                {actionSuccess}
              </p>
            )}

            {/* MODE FINAL PROJECT */}
            {progressState === "ready" && isEnrolled && activeMode === "project" && (
              <FinalProjectPanel
                programId={details.id}
                programSlug={details.slug}
                allLearningCompleted={allLearningCompleted}
                projectSummary={progress?.project}
                hasAchievementCertificate={hasAchievementCertificate}
                onSubmitted={async () => {
                  const res = await fetch(`/api/programs/${details.id}/progress`, {
                    cache: "no-store",
                    credentials: "same-origin",
                  });
                  const json = await res.json().catch(() => null);
                  if (res.ok && json?.success && json.data) {
                    setProgress(json.data);
                  }
                }}
              />
            )}

            {/* MODE MATERI VIDEO (BERURUTAN) */}
            {progressState === "ready" &&
              isEnrolled &&
              isStageUnlocked &&
              activeMode === "lesson" &&
              activeLesson && (
                <LessonPlayerSection
                  programId={programId}
                  activeStage={activeStage}
                  activeLesson={activeLesson}
                  isCurrentLessonAccessible={isCurrentLessonAccessible}
                  isCurrentLessonCompleted={isCurrentLessonCompleted}
                  prevLesson={prevLesson}
                  nextLesson={nextLesson}
                  isStageQuizUnlocked={isStageQuizUnlocked}
                  hasStageQuiz={activeStageState?.hasQuiz !== false}
                  isStageCompleted={isStageCompleted}
                  allStageLessonsCompleted={Boolean(activeStageState?.allLessonsCompleted)}
                  stageCompleting={stageCompleting}
                  completingLessonId={completingLessonId}
                  lessonTab={lessonTab}
                  fallbackVideoSrc={FALLBACK_VIDEO_SRC}
                  onSelectLesson={handleSelectLesson}
                  onCompleteLesson={handleCompleteSingleLesson}
                  onSelectQuiz={handleSelectQuiz}
                  onMarkStageComplete={handleMarkStageComplete}
                  onChangeLessonTab={setLessonTab}
                />
              )}

            {/* MODE QUIZ AKHIR TOPIK */}
            {progressState === "ready" &&
              isEnrolled &&
              isStageUnlocked &&
              activeMode === "quiz" &&
              activeStage && (
                <StageQuizSection
                  activeStage={activeStage}
                  nextStage={nextStage}
                  activeStageMaterials={activeStageMaterials}
                  completedIds={completedIds}
                  isStageQuizUnlocked={isStageQuizUnlocked}
                  isStageQuizPassed={isStageQuizPassed}
                  isStageCompleted={isStageCompleted}
                  allLearningCompleted={allLearningCompleted}
                  quizLoading={quizLoading}
                  quizData={quizData}
                  quizAnswers={quizAnswers}
                  quizSubmitting={quizSubmitting}
                  quizEvaluation={quizEvaluation}
                  stageCompleting={stageCompleting}
                  onSelectLesson={handleSelectLesson}
                  onSelectQuizOption={handleSelectQuizOption}
                  onSubmitQuiz={handleSubmitQuiz}
                  onRetryQuiz={handleRetryQuiz}
                  onMarkStageComplete={handleMarkStageComplete}
                />
              )}
          </section>

          {/* SIDEBAR KANAN: CARD DAFTAR TOPIK (ACCORDION) & CARD PROGRES PROGRAM TERPISAH */}
          <aside className="space-y-4">
            {/* CARD 1: DAFTAR TOPIK, MATERI & QUIZ (DROPDOWN PER TOPIK) */}
            <WorkspaceCurriculumSidebar
              modules={modules}
              stageStateMap={stageStateMap}
              activeMode={activeMode}
              activeStageId={activeStage?.id || null}
              activeLessonId={activeLesson?.id || null}
              openStageIds={openStageIds}
              isEnrolled={isEnrolled}
              completedIds={completedIds}
              unlockedIds={unlockedIds}
              hasProject={hasProject}
              project={progress?.project || null}
              allLearningCompleted={allLearningCompleted}
              projectApproved={projectApproved}
              programSlug={details.slug}
              onToggleStage={(stageId, isExpanded) =>
                setOpenStageIds((prev) => ({
                  ...prev,
                  [stageId]: !isExpanded,
                }))
              }
              onSelectLesson={handleSelectLesson}
              onSelectQuiz={handleSelectQuiz}
            />

            {/* CARD 2: PROGRES PROGRAM (TERPISAH DI BAWAH) */}
            <WorkspaceProgressCard
              progressPct={progressPct}
              completedCount={completedCount}
              totalMaterials={totalMaterials}
              hasProject={hasProject}
              allLearningCompleted={allLearningCompleted}
              projectApproved={projectApproved}
              projectStatus={progress?.projectStatus}
              hasCompletionCertificate={hasCompletionCertificate}
              hasAchievementCertificate={hasAchievementCertificate}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}
