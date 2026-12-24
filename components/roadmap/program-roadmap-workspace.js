"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Code2,
  GraduationCap,
  Info,
  LockKeyhole,
  Minus,
  Play,
  Plus,
  Target,
  Trophy,
} from "lucide-react";
import ProgramImage from "@/components/elearning/program-image";

function buildResumeHref(programItem) {
  const { programId, slug, progress } = programItem;
  const target = progress?.resumeTarget;
  const params = new URLSearchParams({
    programId: String(programId),
    programSlug: slug,
  });
  if (target?.stageId) params.set("stageId", String(target.stageId));
  if (target?.lessonId) params.set("lessonId", String(target.lessonId));
  if (target?.lessonOrder) params.set("lessonOrder", String(target.lessonOrder));
  if (
    target &&
    ["QUIZ_DRAFT", "QUIZ_FAILED", "QUIZ_PASSED", "QUIZ"].includes(target.type)
  ) {
    params.set("mode", "quiz");
  }
  return `/learning?${params.toString()}`;
}

function buildStageAction({
  programId,
  slug,
  stage,
  stageLessons,
  completedIds,
  learningState,
}) {
  const baseParams = new URLSearchParams({
    programId: String(programId),
    programSlug: slug,
    stageId: String(stage.stageId),
  });

  if (stage.stageCompleted) {
    const firstLesson = stageLessons[0];
    if (firstLesson) {
      baseParams.set("lessonId", String(firstLesson.id));
      baseParams.set("lessonOrder", String(firstLesson.order));
    }
    return {
      label: "Ulas Materi",
      href: `/learning?${baseParams.toString()}`,
    };
  }

  const completedCount = stageLessons.filter((l) => completedIds.has(l.id)).length;
  const allLessonsCompleted =
    stageLessons.length > 0 && completedCount >= stageLessons.length;

  if (stage.quizPassed) {
    baseParams.set("mode", "quiz");
    return {
      label: "Konfirmasi Selesai",
      href: `/learning?${baseParams.toString()}`,
    };
  }

  if (allLessonsCompleted) {
    baseParams.set("mode", "quiz");
    return {
      label: "Lanjut Belajar",
      href: `/learning?${baseParams.toString()}`,
    };
  }

  const savedLessonId =
    learningState?.lastStageId === stage.stageId ? learningState?.lastLessonId : null;
  const savedLesson = savedLessonId
    ? stageLessons.find((l) => l.id === savedLessonId && !completedIds.has(l.id))
    : null;
  const nextUncompleted =
    savedLesson ||
    stageLessons.find((l) => !completedIds.has(l.id)) ||
    stageLessons[0] ||
    null;

  if (nextUncompleted) {
    baseParams.set("lessonId", String(nextUncompleted.id));
    baseParams.set("lessonOrder", String(nextUncompleted.order));
  }

  const hasStartedStage =
    completedCount > 0 ||
    (learningState?.lastStageId === stage.stageId && Boolean(learningState?.lastLessonId));

  return {
    label: hasStartedStage ? "Lanjut Belajar" : "Mulai Belajar",
    href: `/learning?${baseParams.toString()}`,
  };
}

function CircularProgressRing({ percent }) {
  const safePercent = Math.min(100, Math.max(0, Number(percent) || 0));
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safePercent / 100) * circumference;

  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="5"
        />
        <circle
          cx="28"
          cy="28"
          r={radius}
          fill="none"
          stroke="#105fbe"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-xs font-extrabold text-public-navy">
        {safePercent}%
      </span>
    </div>
  );
}

export default function ProgramRoadmapWorkspace({
  roadmaps = [],
  requestedProgramSlug = "",
  requestedStageId = "",
}) {
  const router = useRouter();
  const selectedProgram =
    roadmaps.find((r) => r.slug === requestedProgramSlug) || roadmaps[0] || null;

  useEffect(() => {
    if (selectedProgram?.slug && typeof document !== "undefined") {
      document.cookie = `bakat_active_program=${encodeURIComponent(selectedProgram.slug)}; path=/; max-age=2592000; SameSite=Lax`;
    }
  }, [selectedProgram?.slug]);

  const defaultOpenStageId = (() => {
    if (!selectedProgram) return null;
    if (requestedStageId) {
      const matched = selectedProgram.progress?.stageStates?.find(
        (s) => String(s.stageId) === String(requestedStageId)
      );
      if (matched) return matched.stageId;
    }
    const resumeStageId = selectedProgram.progress?.resumeTarget?.stageId;
    if (resumeStageId) return resumeStageId;
    const firstActive = selectedProgram.progress?.stageStates?.find(
      (s) => s.unlocked && !s.stageCompleted
    );
    return (
      firstActive?.stageId ||
      selectedProgram.progress?.stageStates?.[0]?.stageId ||
      null
    );
  })();

  const [openStageIds, setOpenStageIds] = useState(() =>
    defaultOpenStageId ? new Set([defaultOpenStageId]) : new Set()
  );

  if (!selectedProgram) {
    return (
      <main className="min-h-full bg-[#f4f9ff] py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <section className="rounded-3xl border border-sky-200/80 bg-white p-8 text-center shadow-[0_10px_30px_rgba(16,43,85,.06)]">
            <h1 className="text-2xl font-extrabold text-public-navy">
              Belum Ada Roadmap Program
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Daftar ke salah satu program pembelajaran BakatKita untuk melihat peta belajar,
              progres topik, dan quiz Anda.
            </p>
            <Link
              href="/program"
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c]"
            >
              Jelajahi Program
            </Link>
          </section>
        </div>
      </main>
    );
  }

  const {
    programId,
    slug,
    name,
    description,
    image,
    careerPathName,
    totalLessons = 25,
    estimatedHours = 6,
    progress,
    lessonsByStageId,
  } = selectedProgram;

  const stageStates = progress?.stageStates || [];
  const completedIds = new Set(progress?.completedLessonIds || []);
  const unlockedIds = new Set(progress?.unlockedLessonIds || []);
  const completedStagesCount = stageStates.filter((s) => s.stageCompleted).length;
  const passedQuizzesCount = stageStates.filter((s) => s.quizPassed).length;
  const progressPercent = Number(progress?.progressPercent ?? 0);
  const resumeHref = buildResumeHref(selectedProgram);

  const activeStage =
    stageStates.find((s) => s.stageId === progress?.resumeTarget?.stageId) ||
    stageStates.find((s) => s.unlocked && !s.stageCompleted) ||
    stageStates[0] ||
    null;

  function toggleStageAccordion(stageId) {
    setOpenStageIds((prev) => {
      const next = new Set(prev);
      if (next.has(stageId)) next.delete(stageId);
      else next.add(stageId);
      return next;
    });
  }

  return (
    <main className="min-h-full bg-[#f4f9ff] py-5 sm:py-6">
      <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 sm:px-6 lg:px-8">
        {/* 1. HERO BANNER PROGRAM — FULL BACKGROUND IMAGE */}
        <section className="relative min-h-[220px] overflow-hidden rounded-3xl bg-[#0b2f66] p-6 text-white shadow-[0_14px_34px_rgba(16,95,190,0.22)] sm:min-h-[250px] sm:p-8 lg:min-h-[270px] lg:p-10">
          <ProgramImage
            slug={slug}
            src={image}
            alt={`Banner program ${name}`}
            priority
            sizes="(max-width: 768px) 100vw, 1440px"
            className="object-cover object-[75%_center] sm:object-[80%_center]"
          />

          {/* Gradient overlay untuk menjaga keterbacaan teks di sisi kiri */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#07214a]/95 via-[#0b336f]/85 to-[#0f4899]/30"
          />

          <div className="relative z-10 flex max-w-2xl flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                Learning Roadmap · {careerPathName}
              </span>

              {roadmaps.length > 1 && (
                <select
                  aria-label="Pilih program roadmap"
                  value={slug}
                  onChange={(e) => {
                    const nextSlug = e.target.value;
                    if (typeof document !== "undefined") {
                      document.cookie = `bakat_active_program=${encodeURIComponent(nextSlug)}; path=/; max-age=2592000; SameSite=Lax`;
                    }
                    router.replace(`/roadmap?program=${encodeURIComponent(nextSlug)}`, {
                      scroll: false,
                    });
                  }}
                  className="min-h-8 max-w-full rounded-full border border-white/30 bg-white/15 px-3 text-xs font-bold text-white outline-none backdrop-blur-xs focus-visible:ring-2 focus-visible:ring-white [&>option]:text-slate-900"
                >
                  {roadmaps.map((item) => (
                    <option key={item.programId} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-[2.25rem]">
              {name}
            </h1>

            {description && (
              <p className="mt-2.5 max-w-xl text-sm leading-6 text-sky-100/95">
                {description}
              </p>
            )}
          </div>
        </section>

        {/* 2. EMPAT KARTU RINGKASAN PROGRES */}
        <section
          aria-label="Ringkasan progres Learning Roadmap"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {/* 1. Progres Program */}
          <article className="flex items-center gap-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.045)]">
            <CircularProgressRing percent={progressPercent} />
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-public-navy">Progres Program</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {completedStagesCount} dari {stageStates.length} topik diselesaikan
              </p>
            </div>
          </article>

          {/* 2. Topik Diselesaikan */}
          <article className="flex items-center gap-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.045)]">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-[#105fbe]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">Topik Diselesaikan</p>
              <p className="mt-0.5 text-xl font-extrabold text-public-navy">
                {completedStagesCount} / {stageStates.length}
              </p>
            </div>
          </article>

          {/* 3. Kelulusan Quiz */}
          <article className="flex items-center gap-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.045)]">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Trophy className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">Kelulusan Quiz</p>
              <p className="mt-0.5 text-xl font-extrabold text-public-navy">
                {passedQuizzesCount} / {stageStates.length}
              </p>
              <p className="text-[11px] text-slate-500">Nilai lulus minimal 75%</p>
            </div>
          </article>

          {/* 4. Rekomendasi Topik Berikutnya */}
          <Link
            href={
              progress?.allStagesCompleted
                ? `/program-belajar/${encodeURIComponent(slug)}#progress-sertifikat`
                : resumeHref
            }
            className="group flex items-center gap-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.045)] transition hover:border-[#105fbe] hover:bg-sky-50/30"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Target className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">
                {progress?.allStagesCompleted
                  ? "Status Penyelesaian"
                  : "Rekomendasi Topik Berikutnya"}
              </p>
              <p className="mt-0.5 truncate text-sm font-extrabold text-[#105fbe] group-hover:underline">
                {progress?.allStagesCompleted
                  ? "Seluruh Topik Selesai · Klaim Sertifikat"
                  : activeStage
                    ? `Topik ${activeStage.stageNumber}: ${activeStage.stageTitle}`
                    : "Mulai Topik 1"}
              </p>
            </div>
          </Link>
        </section>

        {/* 3. LAYOUT UTAMA DUA KOLOM (TAHAPAN BELAJAR + INFORMASI PROGRAM) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          {/* KOLOM KIRI: TAHAPAN BELAJAR (MINIMALIS TANPA IKON DEKORATIF) */}
          <section className="min-w-0 rounded-3xl border border-sky-100 bg-white p-4 shadow-[0_8px_24px_rgba(16,43,85,.045)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-extrabold text-public-navy sm:text-xl">
                  Tahapan Belajar
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Ikuti urutan pembelajaran sesuai roadmap untuk menyelesaikan program.
                </p>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
                {stageStates.length} Topik · {totalLessons} Lesson · {stageStates.length} Quiz
              </span>
            </div>

            {/* DAFTAR TAHAPAN */}
            <div className="mt-5 space-y-4">
              {stageStates.map((stage, idx) => {
                const stageLessons = lessonsByStageId?.[stage.stageId] || [];
                const completedLessonsInStage = stageLessons.filter((l) =>
                  completedIds.has(l.id)
                ).length;
                const stagePct =
                  stageLessons.length > 0
                    ? Math.round((completedLessonsInStage / stageLessons.length) * 100)
                    : 0;
                const isOpen = openStageIds.has(stage.stageId);
                const isLast = idx === stageStates.length - 1 && !progress?.hasProject;

                const stageAction = stage.unlocked
                  ? buildStageAction({
                      programId,
                      slug,
                      stage,
                      stageLessons,
                      completedIds,
                      learningState: progress?.learningState || null,
                    })
                  : null;

                return (
                  <div key={stage.stageId} className="relative flex gap-3 sm:gap-4">
                    {/* INDIKATOR NOMOR URUTAN + GARIS TIMELINE */}
                    <div className="relative flex flex-col items-center">
                      <span
                        className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                          stage.stageCompleted
                            ? "bg-emerald-600 text-white"
                            : stage.unlocked
                              ? "bg-[#105fbe] text-white shadow-[0_4px_12px_rgba(16,95,190,0.28)]"
                              : "border border-slate-300 bg-slate-100 text-slate-500"
                        }`}
                      >
                        {stage.stageNumber}
                      </span>
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className={`mt-1 w-0.5 flex-1 ${
                            stage.stageCompleted ? "bg-emerald-300" : "bg-slate-200"
                          }`}
                        />
                      )}
                    </div>

                    {/* KARTU TOPIK + ACCORDION */}
                    <article
                      className={`min-w-0 flex-1 overflow-hidden rounded-2xl border transition ${
                        stage.unlocked && !stage.stageCompleted
                          ? "border-sky-300 bg-[#f9fcff]"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => toggleStageAccordion(stage.stageId)}
                          className="flex min-w-0 flex-1 flex-col text-left focus-visible:outline-2 focus-visible:outline-public-royal"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-extrabold text-public-navy sm:text-base">
                              {stage.stageTitle}
                            </h3>

                            {stage.stageCompleted ? (
                              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                                Selesai
                              </span>
                            ) : stage.quizPassed ? (
                              <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                                Quiz Lulus — Menunggu Konfirmasi
                              </span>
                            ) : stage.unlocked ? (
                              <>
                                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-[#105fbe]">
                                  Sedang Dipelajari
                                </span>
                                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                  Quiz Belum Lulus
                                </span>
                              </>
                            ) : (
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                                Terkunci
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-xs text-slate-500">
                            {stageLessons.length} Lesson · 1 Quiz
                          </p>
                        </button>

                        <div className="flex w-full flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3 sm:w-auto sm:justify-end sm:gap-3 sm:border-0 sm:pt-0">
                          <div className="min-w-[84px] flex-1 sm:w-24 sm:flex-none">
                            <p className="text-left text-[11px] font-semibold text-slate-600 sm:text-right">
                              {completedLessonsInStage}/{stageLessons.length} Lesson
                            </p>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className={`h-full rounded-full ${
                                  stage.stageCompleted ? "bg-emerald-500" : "bg-[#105fbe]"
                                }`}
                                style={{ width: `${stagePct}%` }}
                              />
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {stageAction ? (
                              <Link
                                href={stageAction.href}
                                className="inline-flex min-h-9 items-center justify-center rounded-xl bg-[#105fbe] px-3.5 text-xs font-bold text-white transition hover:bg-[#0b4f9c] sm:px-4"
                              >
                                {stageAction.label}
                              </Link>
                            ) : (
                              <span className="inline-flex min-h-9 items-center rounded-xl border border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-500">
                                Selesaikan Topik Sebelumnya
                              </span>
                            )}

                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-label={
                                isOpen
                                  ? `Tutup daftar materi ${stage.stageTitle}`
                                  : `Buka daftar materi ${stage.stageTitle}`
                              }
                              onClick={() => toggleStageAccordion(stage.stageId)}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-sky-200 hover:text-[#105fbe]"
                            >
                              {isOpen ? (
                                <Minus className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <Plus className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* ACCORDION DAFTAR MATERI & QUIZ (TANPA IKON DEKORATIF) */}
                      {isOpen && (
                        <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-3.5">
                          <ul className="space-y-2">
                            {stageLessons.map((lesson) => {
                              const lessonDone = completedIds.has(lesson.id);
                              const lessonUnlocked =
                                stage.unlocked &&
                                (lessonDone || unlockedIds.has(lesson.id));
                              const lessonUrl = `/learning?programId=${encodeURIComponent(
                                programId
                              )}&programSlug=${encodeURIComponent(
                                slug
                              )}&stageId=${encodeURIComponent(
                                stage.stageId
                              )}&lessonId=${encodeURIComponent(
                                lesson.id
                              )}&lessonOrder=${encodeURIComponent(lesson.order)}`;

                              if (!lessonUnlocked) {
                                return (
                                  <li
                                    key={lesson.id}
                                    className="flex items-start justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/70 px-3.5 py-2.5 text-xs text-slate-500 sm:items-center"
                                  >
                                    <span className="min-w-0 flex-1 break-words font-medium sm:truncate">
                                      {lesson.order}. {lesson.title}
                                    </span>
                                    <span className="shrink-0 text-[11px] font-semibold text-slate-400">
                                      Terkunci
                                    </span>
                                  </li>
                                );
                              }

                              return (
                                <li key={lesson.id}>
                                  <Link
                                    href={lessonUrl}
                                    className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-public-navy transition hover:border-[#105fbe] hover:bg-sky-50/40 sm:items-center"
                                  >
                                    <span className="min-w-0 flex-1 break-words font-semibold sm:truncate">
                                      {lesson.order}. {lesson.title}
                                    </span>
                                    <span
                                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                        lessonDone
                                          ? "bg-emerald-50 text-emerald-700"
                                          : "bg-sky-50 text-[#105fbe]"
                                      }`}
                                    >
                                      {lessonDone ? "Selesai" : "Tersedia"}
                                    </span>
                                  </Link>
                                </li>
                              );
                            })}

                            {/* BARIS QUIZ AKHIR TOPIK */}
                            <li>
                              {stage.quizUnlocked ? (
                                <Link
                                  href={`/learning?programId=${encodeURIComponent(
                                    programId
                                  )}&programSlug=${encodeURIComponent(
                                    slug
                                  )}&stageId=${encodeURIComponent(stage.stageId)}&mode=quiz`}
                                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-xs font-bold text-[#105fbe] transition hover:bg-sky-100/70"
                                >
                                  <span>
                                    Quiz Topik {stage.stageNumber} (5 Soal · Min. 75%)
                                  </span>
                                  <span className="shrink-0">
                                    {stage.quizPassed
                                      ? `Lulus (${stage.quizBestScore}%)`
                                      : "Kerjakan Quiz"}
                                  </span>
                                </Link>
                              ) : (
                                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-100/70 px-3.5 py-2.5 text-xs font-semibold text-slate-500">
                                  <span>
                                    Quiz Topik {stage.stageNumber} (5 Soal · Min. 75%)
                                  </span>
                                  <span className="shrink-0">
                                    {stage.unlocked
                                      ? "Selesaikan semua lesson dulu"
                                      : "Terkunci"}
                                  </span>
                                </div>
                              )}
                            </li>
                          </ul>
                        </div>
                      )}
                    </article>
                  </div>
                );
              })}

              {/* TAHAP TERAKHIR: FINAL PROJECT (TERKUNCI HINGGA SELURUH TOPIK SELESAI) */}
              {progress?.hasProject && progress?.project && (() => {
                const projectUnlocked = Boolean(progress?.allLearningCompleted);
                const pStatus = progress?.projectStatus || "NOT_SUBMITTED";
                const statusBadge = !projectUnlocked
                  ? { label: "Terkunci", cls: "bg-slate-100 text-slate-600" }
                  : pStatus === "APPROVED"
                    ? { label: "Approved", cls: "bg-emerald-100 text-emerald-800" }
                    : pStatus === "REVISION_NEEDED"
                      ? { label: "Perlu Revisi", cls: "bg-rose-100 text-rose-800" }
                      : pStatus === "SUBMITTED" || pStatus === "IN_REVIEW"
                        ? { label: "Menunggu Review", cls: "bg-amber-100 text-amber-800" }
                        : { label: "Terbuka", cls: "bg-sky-100 text-[#105fbe]" };

                return (
                  <div className="relative flex gap-3 sm:gap-4">
                    <div className="flex flex-col items-center">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold sm:h-9 sm:w-9 ${
                          pStatus === "APPROVED"
                            ? "bg-emerald-600 text-white"
                            : projectUnlocked
                              ? "bg-[#105fbe] text-white"
                              : "bg-slate-200 text-slate-500"
                        }`}
                      >
                        {projectUnlocked ? (
                          <ClipboardList className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                    </div>

                    <article className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#105fbe]">
                              Tahap Akhir · Final Project
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${statusBadge.cls}`}
                            >
                              {statusBadge.label}
                            </span>
                          </div>
                          <h3 className="mt-1 text-base font-extrabold text-public-navy">
                            {progress.project.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                            {progress.project.brief}
                          </p>
                        </div>

                        <Link
                          href={`/submissions?program=${encodeURIComponent(slug)}`}
                          className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white transition hover:bg-[#0b4f9c]"
                        >
                          {!projectUnlocked
                            ? "Lanjut ke Final Project"
                            : pStatus === "APPROVED"
                              ? "Lihat Final Project"
                              : pStatus === "REVISION_NEEDED"
                                ? "Perbaiki Project"
                                : pStatus === "SUBMITTED" || pStatus === "IN_REVIEW"
                                  ? "Pantau Evaluasi"
                                  : "Lanjut ke Final Project"}
                        </Link>
                      </div>
                    </article>
                  </div>
                );
              })()}
            </div>
          </section>

          {/* KOLOM KANAN: INFORMASI PROGRAM */}
          <aside className="min-w-0 space-y-5">
            <section className="rounded-3xl border border-sky-100 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.045)]">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#105fbe]">
                  <Info className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="text-base font-extrabold text-public-navy">
                  Informasi Program
                </h2>
              </div>

              <dl className="mt-3.5 space-y-3 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <BookOpen className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>Total Topik</span>
                  </dt>
                  <dd className="font-bold text-public-navy">{stageStates.length} Topik</dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <Play className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>Total Lesson</span>
                  </dt>
                  <dd className="font-bold text-public-navy">{totalLessons} Lesson</dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <ClipboardList className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>Total Quiz</span>
                  </dt>
                  <dd className="font-bold text-public-navy">{stageStates.length} Quiz</dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>Estimasi Belajar</span>
                  </dt>
                  <dd className="font-bold text-public-navy">± {estimatedHours} Jam</dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <Code2 className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span>Proyek Akhir</span>
                  </dt>
                  <dd className="font-bold text-public-navy">Tersedia</dd>
                </div>
              </dl>
            </section>

            {/* CARD SERTIFIKAT PROGRAM */}
            <section className="rounded-3xl border border-sky-100 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.045)]">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#105fbe]">
                  <Award className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="text-base font-extrabold text-public-navy">
                  Sertifikat Program
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                {/* Certificate of Completion */}
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        progress?.hasCompletionCertificate
                          ? "bg-emerald-100 text-emerald-700"
                          : progress?.canClaimCompletion
                          ? "bg-sky-100 text-[#105fbe]"
                          : "bg-slate-200/70 text-slate-500"
                      }`}
                    >
                      {progress?.hasCompletionCertificate ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : progress?.canClaimCompletion ? (
                        <Award className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold text-public-navy">
                        Certificate of Completion
                      </p>
                      {progress?.hasCompletionCertificate ? (
                        <>
                          <p className="mt-0.5 text-xs font-bold text-emerald-700">
                            Sudah Diterbitkan
                          </p>
                          <Link
                            href="/achievements"
                            className="mt-2.5 inline-flex h-8 items-center justify-center rounded-xl bg-[#105fbe] px-3.5 text-xs font-bold text-white transition hover:bg-[#0b4f9c]"
                          >
                            Lihat Sertifikat Saya
                          </Link>
                        </>
                      ) : progress?.canClaimCompletion ? (
                        <>
                          <p className="mt-0.5 text-xs font-bold text-[#105fbe]">
                            Siap Diklaim
                          </p>
                          <Link
                            href="/achievements"
                            className="mt-2.5 inline-flex h-8 items-center justify-center rounded-xl bg-[#105fbe] px-3.5 text-xs font-bold text-white transition hover:bg-[#0b4f9c]"
                          >
                            Lihat Sertifikat Saya
                          </Link>
                        </>
                      ) : (
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                          Selesaikan seluruh materi &amp; kuis untuk membuka
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Certificate of Achievement */}
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        progress?.hasAchievementCertificate
                          ? "bg-emerald-100 text-emerald-700"
                          : progress?.canClaimAchievement
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-200/70 text-slate-500"
                      }`}
                    >
                      {progress?.hasAchievementCertificate || progress?.canClaimAchievement ? (
                        <Trophy className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold text-public-navy">
                        Certificate of Achievement
                      </p>
                      {progress?.hasAchievementCertificate ? (
                        <>
                          <p className="mt-0.5 text-xs font-bold text-emerald-700">
                            Sudah Diterbitkan
                          </p>
                          <Link
                            href="/achievements"
                            className="mt-2.5 inline-flex h-8 items-center justify-center rounded-xl bg-[#105fbe] px-3.5 text-xs font-bold text-white transition hover:bg-[#0b4f9c]"
                          >
                            Lihat Sertifikat Saya
                          </Link>
                        </>
                      ) : progress?.canClaimAchievement ? (
                        <>
                          <p className="mt-0.5 text-xs font-bold text-amber-800">
                            Final Project Disetujui · Siap Diklaim
                          </p>
                          <Link
                            href="/achievements"
                            className="mt-2.5 inline-flex h-8 items-center justify-center rounded-xl bg-[#105fbe] px-3.5 text-xs font-bold text-white transition hover:bg-[#0b4f9c]"
                          >
                            Lihat Sertifikat Saya
                          </Link>
                        </>
                      ) : progress?.projectStatus === "REVISION_NEEDED" ? (
                        <>
                          <p className="mt-0.5 text-xs font-bold text-rose-700">
                            Perlu Revisi
                          </p>
                          <Link
                            href={`/submissions?program=${encodeURIComponent(slug)}`}
                            className="mt-2.5 inline-flex h-8 items-center justify-center rounded-xl border border-rose-200 bg-white px-3.5 text-xs font-bold text-rose-700 transition hover:bg-rose-50"
                          >
                            Lanjut ke Final Project
                          </Link>
                        </>
                      ) : progress?.projectStatus === "SUBMITTED" || progress?.projectStatus === "IN_REVIEW" ? (
                        <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
                          Menunggu Final Project disetujui Mentor
                        </p>
                      ) : progress?.allLearningCompleted ? (
                        <>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                            Belum Dikumpulkan
                          </p>
                          <Link
                            href={`/submissions?program=${encodeURIComponent(slug)}`}
                            className="mt-2.5 inline-flex h-8 items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-public-navy transition hover:border-[#105fbe] hover:text-[#105fbe]"
                          >
                            Lanjut ke Final Project
                          </Link>
                        </>
                      ) : (
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                          Terkunci · Selesaikan materi &amp; Final Project
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
