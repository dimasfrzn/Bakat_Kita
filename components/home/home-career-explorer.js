"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Layers, MapPinned, Star, Users } from "lucide-react";
import { formatProgramPrice } from "@/lib/programs/format-price";

function formatRating(averageRating, reviewCount) {
  if (averageRating === null || averageRating === undefined) return "Belum ada rating";
  const score = Number(averageRating).toLocaleString("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return `${score} (${Number(reviewCount || 0).toLocaleString("id-ID")} ulasan)`;
}

export default function HomeCareerExplorer({ items = [] }) {
  const [selectedSlug, setSelectedSlug] = useState(items[0]?.slug || "");
  const baseId = useId();

  if (!items.length) return null;

  const active = items.find((item) => item.slug === selectedSlug) || items[0];
  const activeTabId = `${baseId}-tab-${active.slug}`;
  const panelId = `${baseId}-panel`;

  return (
    <div className="mt-8">
      {/* Pill Selector Bidang */}
      <div
        role="tablist"
        aria-label="Pilih bidang karier dan pembelajaran"
        className="flex flex-wrap justify-center gap-2.5"
      >
        {items.map((item) => {
          const isSelected = item.slug === active.slug;
          return (
            <button
              key={item.slug}
              id={`${baseId}-tab-${item.slug}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              onClick={() => setSelectedSlug(item.slug)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition sm:px-5 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal ${
                isSelected
                  ? "border-[#086BFF] bg-gradient-to-r from-[#086BFF] to-[#0055E6] text-white shadow-[0_8px_20px_rgba(8,107,255,0.26)]"
                  : "border-slate-200 bg-white text-public-navy hover:border-sky-300 hover:bg-sky-50/70"
              }`}
            >
              <span>{item.name}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                  isSelected ? "bg-white/20 text-white" : "bg-sky-50 text-[#105fbe]"
                }`}
              >
                {Number(item.stats?.programCount ?? 0).toLocaleString("id-ID")}
              </span>
            </button>
          );
        })}
      </div>

      {/* Konten Explorer Terpadu */}
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={activeTabId}
        className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]"
      >
        {/* Kiri: Ringkasan Career Path + Core & Support Skills + Statistik Bidang */}
        <article className="flex flex-col rounded-[28px] border border-slate-200/90 bg-white p-5 shadow-[0_12px_32px_rgba(16,43,85,0.06)] sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {active.image && (
              <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-2xl bg-sky-50 sm:h-24 sm:w-32 sm:aspect-auto">
                <Image
                  src={active.image}
                  alt={`Ilustrasi bidang ${active.name}`}
                  fill
                  sizes="(max-width: 639px) 92vw, 128px"
                  className="object-cover"
                />
              </div>
            )}
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-[11px] font-extrabold text-[#105fbe]">
                <MapPinned className="h-3.5 w-3.5" aria-hidden="true" />
                Career Path &amp; Skill Map
              </span>
              <h3 className="mt-2 text-xl font-extrabold leading-snug text-public-navy sm:text-2xl">
                {active.careerPathName || active.name}
              </h3>
            </div>
          </div>

          {active.description && (
            <p className="mt-4 text-sm leading-6 text-slate-600">{active.description}</p>
          )}

          {/* Statistik Bidang Real dari DB */}
          <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-sky-100 bg-[#f4f9ff] p-4 sm:grid-cols-4 lg:grid-cols-2">
            <div>
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <Layers className="h-3.5 w-3.5 text-[#0ea5a4]" aria-hidden="true" />
                Program Aktif
              </dt>
              <dd className="mt-1 text-base font-extrabold text-public-navy">
                {Number(active.stats?.programCount ?? 0).toLocaleString("id-ID")} Program
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <Users className="h-3.5 w-3.5 text-[#0ea5a4]" aria-hidden="true" />
                Peserta Bidang
              </dt>
              <dd className="mt-1 text-base font-extrabold text-public-navy">
                {Number(active.stats?.participantCount ?? 0).toLocaleString("id-ID")} Peserta
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <BookOpen className="h-3.5 w-3.5 text-[#0ea5a4]" aria-hidden="true" />
                Kurikulum
              </dt>
              <dd className="mt-1 text-sm font-extrabold text-public-navy">
                {Number(active.stats?.moduleCount ?? 0).toLocaleString("id-ID")} Topik ·{" "}
                {Number(active.stats?.materialCount ?? 0).toLocaleString("id-ID")} Materi
              </dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                Rating Ulasan
              </dt>
              <dd className="mt-1 text-sm font-extrabold text-public-navy">
                {formatRating(active.stats?.averageRating, active.stats?.reviewCount)}
              </dd>
            </div>
          </dl>

          {/* Core & Support Skills */}
          <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[.12em] text-[#105fbe]">
                Core Skills
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {active.coreSkills?.length ? (
                  active.coreSkills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-public-navy"
                    >
                      {skill}
                    </li>
                  ))
                ) : (
                  <li className="text-xs text-slate-500">Belum ada data Core Skills.</li>
                )}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[.12em] text-[#4f46e5]">
                Support Skills
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {active.supportSkills?.length ? (
                  active.supportSkills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-[#3730a3]"
                    >
                      {skill}
                    </li>
                  ))
                ) : (
                  <li className="text-xs text-slate-500">Belum ada data Support Skills.</li>
                )}
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3 pt-1">
            <Link
              href={`/career-paths?path=${encodeURIComponent(active.slug)}`}
              className="home-cta-primary inline-flex min-h-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#00D2FF] via-[#0A98FF] to-[#005CE6] px-5 text-sm font-bold text-white shadow-[0_8px_22px_rgba(0,115,255,0.28)] transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
            >
              Lihat Peta Karier
            </Link>
            <Link
              href={`/program-belajar?category=${encodeURIComponent(active.categoryParam)}`}
              className="home-cta-secondary inline-flex min-h-11 items-center justify-center rounded-xl border border-sky-200 bg-white px-5 text-sm font-bold text-public-navy hover:border-[#105fbe] hover:bg-sky-50 hover:text-[#105fbe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
            >
              Semua Program {active.name}
            </Link>
          </div>
        </article>

        {/* Kanan: Program Unggulan Real dari DB pada Bidang Terpilih */}
        <div className="flex flex-col rounded-[28px] border border-slate-200/90 bg-white p-5 shadow-[0_12px_32px_rgba(16,43,85,0.06)] sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[.12em] text-[#105fbe]">
                Program Unggulan
              </p>
              <h3 className="mt-1 text-lg font-extrabold text-public-navy sm:text-xl">
                Mulai Belajar di Bidang {active.name}
              </h3>
            </div>
            <span className="rounded-full bg-[#fff7d9] px-3 py-1 text-xs font-bold text-[#765300]">
              {active.featuredPrograms?.length || 0} Pilihan Tersedia
            </span>
          </div>

          {active.featuredPrograms?.length ? (
            <ul className="mt-5 flex-1 space-y-3.5">
              {active.featuredPrograms.map((program) => {
                const priceLabel = formatProgramPrice(program.priceIdr, program.currency);
                return (
                  <li key={program.id}>
                    <Link
                      href={`/program-belajar/${encodeURIComponent(program.slug)}`}
                      className="home-card-lift group flex flex-col gap-3.5 rounded-2xl border border-slate-200 bg-[#fbfdff] p-3.5 sm:flex-row sm:items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
                    >
                      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-sky-50 sm:h-24 sm:w-36 sm:aspect-auto">
                        <Image
                          src={program.image}
                          alt={`Thumbnail program ${program.name}`}
                          fill
                          sizes="(max-width: 639px) 90vw, 144px"
                          className="object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="line-clamp-2 text-sm font-extrabold leading-snug text-public-navy group-hover:text-[#105fbe] sm:text-base">
                          {program.name}
                        </h4>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="h-3.5 w-3.5 text-[#0ea5a4]" aria-hidden="true" />
                            {Number(program.stats?.moduleCount ?? 0).toLocaleString("id-ID")} Topik ·{" "}
                            {Number(program.stats?.materialCount ?? 0).toLocaleString("id-ID")} Materi
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-[#0ea5a4]" aria-hidden="true" />
                            {Number(program.stats?.participantCount ?? 0).toLocaleString("id-ID")} Peserta
                          </span>
                          {program.stats?.averageRating !== null &&
                            program.stats?.averageRating !== undefined && (
                              <span className="inline-flex items-center gap-1">
                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                                {Number(program.stats.averageRating).toLocaleString("id-ID", {
                                  minimumFractionDigits: 1,
                                  maximumFractionDigits: 1,
                                })}
                              </span>
                            )}
                        </div>
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-[#105fbe]">{priceLabel}</span>
                          <span className="text-xs font-bold text-[#105fbe] underline-offset-4 group-hover:underline">
                            Lihat Detail
                          </span>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-sky-200 bg-[#f4f9ff] px-6 py-8 text-center">
              <p className="text-sm font-semibold text-public-navy">
                Program untuk bidang {active.name} sedang disiapkan.
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                Kamu tetap dapat menjelajahi peta karier atau melihat seluruh katalog program aktif BakatKita.
              </p>
            </div>
          )}

          <div className="mt-5 border-t border-slate-100 pt-4">
            <Link
              href="/program-belajar"
              className="home-cta-secondary inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-sky-200 bg-white px-5 text-sm font-bold text-public-navy hover:border-[#105fbe] hover:bg-sky-50 hover:text-[#105fbe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
            >
              Lihat Semua Program
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
