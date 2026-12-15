"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  LockKeyhole,
  LockOpen,
  Minus,
  Play,
  Plus,
} from "lucide-react";

function MaterialTypeIcon({ type }) {
  if (type === "VIDEO_LINK") {
    return <Play className="h-3.5 w-3.5 shrink-0 text-public-royal" aria-hidden="true" />;
  }
  if (type === "FILE") {
    return <FileText className="h-3.5 w-3.5 shrink-0 text-public-royal" aria-hidden="true" />;
  }
  return <BookOpen className="h-3.5 w-3.5 shrink-0 text-public-royal" aria-hidden="true" />;
}

export function buildLearningLessonHref({ programId, programSlug, stageId, lessonId, lessonOrder }) {
  const params = new URLSearchParams();
  if (programId) params.set("programId", String(programId));
  if (programSlug) params.set("programSlug", String(programSlug));
  if (stageId) params.set("stageId", String(stageId));
  if (lessonId) params.set("lessonId", String(lessonId));
  if (lessonOrder) params.set("lessonOrder", String(lessonOrder));
  return `/learning?${params.toString()}`;
}

export function buildRoadmapStageHref({ programId, programSlug, stageId }) {
  const params = new URLSearchParams();
  if (programId) params.set("programId", String(programId));
  if (programSlug) params.set("program", String(programSlug));
  if (stageId) params.set("stage", String(stageId));
  return `/roadmap?${params.toString()}`;
}

export default function ProgramCurriculumAccordion({
  programId,
  programSlug,
  modules = [],
  progress = null,
}) {
  const [openModules, setOpenModules] = useState(() => new Set(modules[0] ? [modules[0].id] : []));
  const [selectedMaterial, setSelectedMaterial] = useState(null);

  const isEnrolled = Boolean(progress?.enrolled && progress?.enrollmentStatus !== "ARCHIVED");
  const completedIds = new Set(progress?.completedLessonIds || []);
  const unlockedIds = new Set(progress?.unlockedLessonIds || []);

  function toggleModule(moduleId) {
    setOpenModules((current) => {
      const next = new Set(current);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return next;
    });
  }

  if (!modules.length) {
    return (
      <p className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
        Kurikulum publik belum memiliki topik atau materi yang tersedia.
      </p>
    );
  }

  return (
    <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {modules.map((module, index) => {
        const isOpen = openModules.has(module.id);
        const panelId = `program-module-${module.id}`;
        const totalMinutes = module.materials.reduce(
          (sum, item) => sum + Number(item.durationMinutes ?? 12),
          0
        );

        return (
          <section key={module.id}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleModule(module.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-sky-50/70 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-public-royal"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-public-navy">
                    {index + 1}. {module.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {module.materials.length} Materi · {totalMinutes} Menit
                  </span>
                </span>
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-sky-200 text-public-royal"
                  aria-hidden="true"
                >
                  {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                </span>
              </button>
            </h3>

            {isOpen && (
              <div id={panelId} className="border-t border-slate-100 bg-slate-50/40 px-3 py-1.5">
                {module.materials.length ? (
                  <ul className="divide-y divide-slate-100">
                    {module.materials.map((material, materialIndex) => {
                      const selected = selectedMaterial === material.id;
                      const accessId = `material-access-${material.id}`;
                      const isCompleted = isEnrolled && completedIds.has(material.id);
                      const isUnlocked = isEnrolled && unlockedIds.has(material.id);
                      const lessonOrder = Number(material.position ?? materialIndex + 1);
                      const learningHref = buildLearningLessonHref({
                        programId,
                        programSlug,
                        stageId: module.id,
                        lessonId: material.id,
                        lessonOrder,
                      });
                      const roadmapHref = buildRoadmapStageHref({
                        programId,
                        programSlug,
                        stageId: module.id,
                      });

                      const statusLabel = isCompleted
                        ? "Materi sudah diselesaikan"
                        : isUnlocked
                          ? "Materi sudah bisa diakses"
                          : "Materi terkunci karena prasyarat belum selesai";

                      return (
                        <li key={material.id}>
                          <button
                            type="button"
                            aria-expanded={selected}
                            aria-controls={accessId}
                            aria-label={`${material.title}, ${statusLabel}`}
                            onClick={() => {
                              setSelectedMaterial((current) =>
                                current === material.id ? null : material.id
                              );
                            }}
                            className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2.5 text-left text-xs text-slate-700 hover:bg-white focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-public-royal sm:text-[13px]"
                          >
                            <MaterialTypeIcon type={material.type} />
                            <span className="min-w-0 flex-1 truncate font-medium text-public-navy">
                              {material.title}
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-slate-500">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              {Number(material.durationMinutes ?? 12)}:00
                            </span>

                            {isCompleted ? (
                              <CheckCircle2
                                className="h-4 w-4 shrink-0 text-emerald-600"
                                aria-label="Sudah diselesaikan"
                              />
                            ) : isUnlocked ? (
                              <LockOpen
                                className="h-4 w-4 shrink-0 text-emerald-600"
                                aria-label="Sudah bisa diakses"
                              />
                            ) : (
                              <LockKeyhole
                                className="h-4 w-4 shrink-0 text-slate-400"
                                aria-label="Terkunci"
                              />
                            )}
                          </button>

                          {selected && (
                            <div
                              id={accessId}
                              className="mb-2.5 ml-6 rounded-xl border border-slate-200 bg-white p-3 text-xs leading-5 text-slate-700"
                            >
                              {!isEnrolled && (
                                <>
                                  <p>
                                    Materi ini terkunci. Selesaikan pendaftaran program untuk mulai
                                    mengakses pembelajaran di Dashboard Peserta.
                                  </p>
                                  <Link
                                    href="#enrollment-action"
                                    className="mt-1.5 inline-flex items-center font-bold text-public-royal underline underline-offset-2"
                                  >
                                    Lihat pilihan pendaftaran
                                  </Link>
                                </>
                              )}

                              {isEnrolled && !isUnlocked && !isCompleted && (
                                <p className="text-slate-600">
                                  Materi terkunci karena materi prasyarat sebelumnya belum
                                  diselesaikan di Learning Modul.
                                </p>
                              )}

                              {isEnrolled && (isUnlocked || isCompleted) && (
                                <div className="space-y-2.5">
                                  <p
                                    className={`font-semibold ${
                                      isCompleted ? "text-emerald-800" : "text-public-navy"
                                    }`}
                                  >
                                    {isCompleted
                                      ? "Materi ini sudah Anda selesaikan. Anda dapat meninjaunya kembali melalui Dashboard Peserta."
                                      : `Materi terbuka: ${material.title}. Akses video dan latihan melalui Dashboard Peserta.`}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <Link
                                      href={learningHref}
                                      className="inline-flex min-h-9 items-center justify-center rounded-lg bg-[#105fbe] px-3.5 text-xs font-bold text-white transition hover:bg-[#0b4f9c]"
                                    >
                                      Buka di Learning Modul
                                    </Link>
                                    <Link
                                      href={roadmapHref}
                                      className="inline-flex min-h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-public-navy transition hover:border-sky-200 hover:bg-sky-50"
                                    >
                                      Lihat Learning Roadmap
                                    </Link>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="px-2 py-3 text-xs text-slate-600">
                    Belum ada materi pada topik ini.
                  </p>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
