"use client";

import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock,
  LockKeyhole,
  LockOpen,
} from "lucide-react";

export default function WorkspaceCurriculumSidebar({
  modules = [],
  stageStateMap,
  activeMode,
  activeStageId,
  activeLessonId,
  openStageIds = {},
  isEnrolled,
  completedIds,
  unlockedIds,
  hasProject,
  project,
  allLearningCompleted,
  projectApproved,
  programSlug,
  onToggleStage,
  onSelectLesson,
  onSelectQuiz,
}) {
  return (
    <div className="space-y-3 rounded-3xl border border-sky-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(16,43,85,.06)]">
      <h2 className="flex items-center gap-2 text-sm font-extrabold text-public-navy">
        <BookOpen className="h-4 w-4 text-[#105fbe]" aria-hidden="true" />
        Daftar Topik, Materi &amp; Quiz
      </h2>

      <div className="space-y-2.5">
        {modules.map((mod, modIndex) => {
          const st = stageStateMap.get(mod.id);
          const unlocked = st ? st.unlocked : modIndex === 0;
          const stageDone = Boolean(st?.stageCompleted);
          const quizPassed = Boolean(st?.quizPassed);
          const isCurrentStageQuiz =
            activeMode === "quiz" && activeStageId === mod.id;
          const isActiveStage = activeStageId === mod.id;
          const isExpanded =
            openStageIds[mod.id] !== undefined ? Boolean(openStageIds[mod.id]) : isActiveStage;
          const stageMaterials = mod.materials || [];
          const completedInStage = stageMaterials.filter((m) => completedIds.has(m.id)).length;

          return (
            <div
              key={mod.id}
              className={`rounded-2xl border p-3 transition ${
                unlocked
                  ? "border-slate-200 bg-slate-50/50"
                  : "border-slate-200/70 bg-slate-50/30 opacity-75"
              }`}
            >
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => onToggleStage(mod.id, isExpanded)}
                className="flex w-full items-center justify-between gap-2 text-left"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-public-navy">
                    {modIndex + 1}. {mod.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {completedInStage}/{stageMaterials.length} materi selesai
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {stageDone ? (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      Selesai
                    </span>
                  ) : unlocked ? (
                    <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-[#105fbe]">
                      Terbuka
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      Terkunci
                    </span>
                  )}
                  <ChevronDown
                    className={`h-4 w-4 text-slate-500 transition-transform ${
                      isExpanded ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </button>

              {isExpanded && (
                <ul className="mt-2.5 space-y-1 border-t border-slate-200/70 pt-2">
                  {stageMaterials.map((mat) => {
                    const isActive =
                      activeMode === "lesson" && activeLessonId === mat.id;
                    const completed = isEnrolled && completedIds.has(mat.id);
                    const lessonUnlocked =
                      isEnrolled && (completed || unlockedIds.has(mat.id));

                    return (
                      <li key={mat.id}>
                        <button
                          type="button"
                          disabled={!lessonUnlocked}
                          onClick={() => {
                            onSelectLesson(mod, mat);
                          }}
                          className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition disabled:cursor-not-allowed disabled:opacity-60 ${
                            isActive
                              ? "bg-[#105fbe] font-bold text-white"
                              : "text-slate-700 hover:bg-white"
                          }`}
                        >
                          {completed ? (
                            <CheckCircle2
                              className={`h-3.5 w-3.5 shrink-0 ${
                                isActive ? "text-white" : "text-emerald-600"
                              }`}
                              aria-hidden="true"
                            />
                          ) : lessonUnlocked ? (
                            <LockOpen
                              className={`h-3.5 w-3.5 shrink-0 ${
                                isActive ? "text-white" : "text-[#105fbe]"
                              }`}
                              aria-hidden="true"
                            />
                          ) : (
                            <LockKeyhole
                              className="h-3.5 w-3.5 shrink-0 text-slate-400"
                              aria-hidden="true"
                            />
                          )}
                          <span className="min-w-0 flex-1 truncate">{mat.title}</span>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 text-[10px] ${
                              isActive ? "text-sky-100" : "text-slate-400"
                            }`}
                          >
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {Number(mat.durationMinutes ?? 12)}m
                          </span>
                        </button>
                      </li>
                    );
                  })}

                  {/* TOMBOL QUIZ AKHIR TOPIK */}
                  <li className="pt-1">
                    <button
                      type="button"
                      disabled={!st?.quizUnlocked || !isEnrolled}
                      onClick={() => onSelectQuiz(mod)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        isCurrentStageQuiz
                          ? "border-[#105fbe] bg-[#105fbe] text-white"
                          : quizPassed
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100/70"
                            : st?.quizUnlocked
                              ? "border-sky-200 bg-white text-[#105fbe] hover:bg-sky-50"
                              : "border-slate-200 bg-slate-100 text-slate-500"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <ClipboardList className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Quiz Topik {modIndex + 1}
                      </span>
                      <span className="text-[10px]">
                        {quizPassed
                          ? `Lulus (${st?.quizBestScore || 100}%)`
                          : st?.quizUnlocked
                            ? "Min. 75%"
                            : "Selesaikan materi"}
                      </span>
                    </button>
                  </li>
                </ul>
              )}
            </div>
          );
        })}

        {/* TAHAP AKHIR DI SIDEBAR: FINAL PROJECT */}
        {hasProject && project && (
          <div
            className={`rounded-2xl border p-3 ${
              activeMode === "project"
                ? "border-[#105fbe] bg-sky-50"
                : allLearningCompleted
                  ? "border-sky-200 bg-[#fbfdff]"
                  : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-public-navy">
                Tahap Akhir · Final Project
              </p>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  !allLearningCompleted
                    ? "bg-slate-200 text-slate-600"
                    : projectApproved
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-sky-100 text-[#105fbe]"
                }`}
              >
                {!allLearningCompleted
                  ? "Terkunci"
                  : projectApproved
                    ? "Approved"
                    : "Terbuka"}
              </span>
            </div>
            <p className="mt-1 line-clamp-2 text-[11px] text-slate-600">
              {project.title}
            </p>
            <Link
              href={`/submissions?program=${encodeURIComponent(programSlug)}`}
              className={`mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                allLearningCompleted
                  ? "bg-[#105fbe] text-white hover:bg-[#0b4f9c]"
                  : "border border-slate-200 bg-white text-public-navy hover:border-[#105fbe] hover:text-[#105fbe]"
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              Lanjut ke Final Project
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
