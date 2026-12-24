"use client";

import Link from "next/link";
import { useState } from "react";
import { getCareerPathMeta } from "@/lib/programs/learning-paths";
import { getLevelLabel } from "@/lib/skill-assessment/rules";

const LEVEL_BADGE_STYLES = {
  Advanced: "bg-emerald-50 text-emerald-700",
  Intermediate: "bg-blue-50 text-brand",
  Beginner: "bg-slate-100 text-slate-600",
};

export default function CareerPathExplorer({
  careerPaths = [],
  loadError = false,
  initialSlug = "",
}) {
  const [selectedSlug, setSelectedSlug] = useState(() => {
    if (initialSlug && careerPaths.some((path) => path.slug === initialSlug)) {
      return initialSlug;
    }
    return careerPaths[0]?.slug || "";
  });

  const selectedPath =
    careerPaths.find((path) => path.slug === selectedSlug) || careerPaths[0] || null;
  const programCategory = selectedPath
    ? getCareerPathMeta(selectedPath.slug)?.categoryParam || selectedPath.slug
    : "";

  const careerMeta = selectedPath?.careerMeta || null;
  const hasCareerMeta =
    careerMeta &&
    (careerMeta.careerLevel || careerMeta.averageSalary || careerMeta.careerProspect);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-sm">
        <Link href="/dashboard" className="font-medium text-brand hover:underline">
          Dashboard
        </Link>
        <span aria-hidden="true" className="text-slate-400">
          /
        </span>
        <span className="font-medium text-ink">Career Path</span>
      </nav>

      <header className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand">
          Jalur Pengembangan Karier
        </p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Pilih Career Path
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-body sm:text-[15px]">
          Tentukan karier yang ingin kamu capai dan lihat kompetensi yang perlu kamu kuasai.
        </p>
      </header>

      {loadError ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" role="alert">
          <h2 className="font-semibold text-ink">Career Path belum dapat dimuat</h2>
          <p className="mt-2 text-sm text-body">
            Terjadi kendala saat mengambil katalog Career Path. Silakan muat ulang halaman.
          </p>
        </section>
      ) : careerPaths.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-ink">Belum ada Career Path aktif</h2>
          <p className="mt-2 text-sm text-body">
            Career Path akan muncul setelah tersedia di katalog BakatKita.
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start">
          {/* KOLOM KIRI: DAFTAR CAREER PATH */}
          <div className="min-w-0 space-y-4">
            {careerPaths.map((path) => {
              const isSelected = path.slug === selectedPath?.slug;
              return (
                <button
                  key={path.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedSlug(path.slug)}
                  className={`w-full rounded-2xl p-5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                    isSelected
                      ? "border-2 border-brand bg-[#eff6ff] shadow-[0_4px_14px_rgba(16,95,190,0.08)]"
                      : "border border-slate-200 bg-white shadow-[0_2px_8px_rgba(15,23,42,0.03)] hover:border-blue-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-base font-bold text-ink sm:text-lg">{path.name}</h2>
                    {isSelected && (
                      <span className="shrink-0 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-brand">
                        Dipilih
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-body">
                    {path.description || "Deskripsi jalur karier belum tersedia."}
                  </p>
                </button>
              );
            })}
          </div>

          {/* KOLOM KANAN: DETAIL CAREER PATH TERPILIH */}
          {selectedPath && (
            <section
              aria-labelledby="selected-career-path-title"
              className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)] sm:p-7"
            >
              <h2
                id="selected-career-path-title"
                className="text-xl font-bold text-ink sm:text-2xl"
              >
                {selectedPath.name}
              </h2>
              <p className="mt-2 text-sm leading-6 text-body sm:text-[15px]">
                {selectedPath.description || "Deskripsi jalur karier belum tersedia."}
              </p>

              {/* PANEL INFORMASI KARIER 3 KOLOM (TAMPIL JIKA DATA VALID TERSEDIA) */}
              {hasCareerMeta && (
                <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl bg-[#f4f8ff] px-5 py-4 sm:grid-cols-3 sm:divide-x sm:divide-blue-100">
                  {careerMeta.careerLevel && (
                    <div className="sm:pr-4">
                      <p className="text-xs font-medium text-muted">Tingkat Karier</p>
                      <p className="mt-1 text-sm font-bold text-ink">{careerMeta.careerLevel}</p>
                    </div>
                  )}
                  {careerMeta.averageSalary && (
                    <div className="sm:px-4">
                      <p className="text-xs font-medium text-muted">Rata-rata Gaji</p>
                      <p className="mt-1 text-sm font-bold text-ink">{careerMeta.averageSalary}</p>
                    </div>
                  )}
                  {careerMeta.careerProspect && (
                    <div className="sm:pl-4">
                      <p className="text-xs font-medium text-muted">Prospek Karier</p>
                      <p className="mt-1 text-sm font-bold text-ink">{careerMeta.careerProspect}</p>
                    </div>
                  )}
                </div>
              )}

              {/* KOMPETENSI YANG DIBUTUHKAN */}
              <div className="mt-6">
                <h3 className="text-base font-bold text-ink">Kompetensi yang Dibutuhkan</h3>
                {selectedPath.skills.length > 0 ? (
                  <ul className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white">
                    {selectedPath.skills.map((skill) => {
                      const hasTarget =
                        skill.targetLevel !== null && skill.targetLevel !== undefined;
                      const levelLabel = hasTarget ? getLevelLabel(skill.targetLevel) : null;
                      const badgeTone = levelLabel
                        ? LEVEL_BADGE_STYLES[levelLabel] || LEVEL_BADGE_STYLES.Beginner
                        : "";
                      return (
                        <li
                          key={skill.id}
                          className="flex items-center justify-between gap-3 px-4 py-3"
                        >
                          <span className="text-sm font-medium text-ink">{skill.name}</span>
                          {levelLabel && (
                            <span
                              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${badgeTone}`}
                            >
                              {levelLabel}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-3 rounded-xl border border-dashed border-slate-200 px-4 py-3 text-sm text-body">
                    Kompetensi untuk jalur ini belum tersedia.
                  </p>
                )}
              </div>

              {/* TOMBOL AKSI */}
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Link
                  href={`/program-belajar?category=${encodeURIComponent(programCategory)}`}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Lihat Program Relevan
                </Link>
                <Link
                  href={`/skill-assessment?path=${encodeURIComponent(selectedPath.slug)}&autostart=1`}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d4ea0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Mulai Skill Assessment
                </Link>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
