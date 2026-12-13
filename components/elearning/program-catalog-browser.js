"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import ProgramCard from "@/components/elearning/program-card";

const ALL_PATHS = "all";

export default function ProgramCatalogBrowser({ programs, initialPathSlug = ALL_PATHS }) {
  const [search, setSearch] = useState("");
  const [pathSlug, setPathSlug] = useState(initialPathSlug);
  const paths = useMemo(() => {
    const uniquePaths = new Map();
    for (const program of programs) {
      if (program.careerPath?.slug && program.careerPath?.name) {
        uniquePaths.set(program.careerPath.slug, program.careerPath.name);
      }
    }
    return [...uniquePaths].sort((a, b) => a[1].localeCompare(b[1], "id-ID"));
  }, [programs]);

  const visiblePrograms = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return programs.filter((program) => {
      const matchesPath = pathSlug === ALL_PATHS || program.careerPath?.slug === pathSlug;
      const searchableText = [program.name, program.description, program.careerPath?.name, program.curriculum?.title]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("id-ID");
      return matchesPath && (!query || searchableText.includes(query));
    });
  }, [programs, pathSlug, search]);

  return <>
    {programs.length > 0 && <section className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_8px_28px_rgba(16,43,85,.05)] sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(220px,.55fr)] md:items-end">
      <label className="block min-w-0" htmlFor="program-search"><span className="mb-2 block text-sm font-semibold text-public-navy">Cari program</span><span className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" /><input id="program-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nama, deskripsi, atau bidang" className="bk-input pl-10 pr-10 placeholder:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal" />{search && <button type="button" onClick={() => setSearch("")} className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-public-royal" aria-label="Hapus pencarian"><X className="h-4 w-4" /></button>}</span></label>
      {paths.length > 1 && <label className="block min-w-0" htmlFor="program-path-filter"><span className="mb-2 block text-sm font-semibold text-public-navy">Bidang pembelajaran</span><select id="program-path-filter" value={pathSlug} onChange={(event) => setPathSlug(event.target.value)} className="bk-input px-3"><option value={ALL_PATHS}>Semua bidang</option>{paths.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}</select></label>}
    </section>}

    {programs.length > 0 && <div className="mt-5 flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-slate-600" aria-live="polite">Menampilkan <strong className="text-public-navy">{visiblePrograms.length}</strong> dari {programs.length} program</p>{(search || pathSlug !== ALL_PATHS) && <button type="button" onClick={() => { setSearch(""); setPathSlug(ALL_PATHS); }} className="min-h-9 text-sm font-semibold text-public-royal hover:underline">Hapus filter</button>}</div>}

    {visiblePrograms.length ? <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{visiblePrograms.map((program) => <ProgramCard key={program.id} program={program} />)}</div> : <section className="mt-4 flex min-h-64 flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-6 text-center"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-50 text-public-royal"><Search className="h-5 w-5" aria-hidden="true" /></span><h2 className="mt-4 text-lg font-bold text-public-navy">{programs.length ? "Program belum ditemukan" : "Belum ada program tersedia"}</h2><p className="mt-2 max-w-md text-sm leading-6 text-slate-600">{programs.length ? "Coba kata kunci lain atau tampilkan semua bidang." : "Program yang memenuhi syarat publikasi akan muncul di sini."}</p>{programs.length > 0 && <button type="button" onClick={() => { setSearch(""); setPathSlug(ALL_PATHS); }} className="mt-4 min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-public-navy hover:bg-slate-50">Tampilkan semua program</button>}</section>}
  </>;
}
