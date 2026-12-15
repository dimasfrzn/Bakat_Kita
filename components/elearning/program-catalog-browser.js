"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, List, Search, X } from "lucide-react";
import ProgramCard from "@/components/elearning/program-card";

const ALL_PATHS = "all";
const DEFAULT_SORT = "newest";
const PAGE_SIZE = 9;

export default function ProgramCatalogBrowser({ programs, initialPathSlug = ALL_PATHS }) {
  const [search, setSearch] = useState("");
  const [pathSlug, setPathSlug] = useState(initialPathSlug);
  const [sortBy, setSortBy] = useState(DEFAULT_SORT);
  const [viewMode, setViewMode] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);

  const paths = useMemo(() => {
    const uniquePaths = new Map();
    for (const program of programs) {
      if (program.careerPath?.slug && program.careerPath?.name) {
        uniquePaths.set(program.careerPath.slug, program.careerPath.name);
      }
    }
    return [...uniquePaths].sort((a, b) => a[1].localeCompare(b[1], "id-ID"));
  }, [programs]);

  const filteredPrograms = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return programs.filter((program) => {
      const matchesPath = pathSlug === ALL_PATHS || program.careerPath?.slug === pathSlug;
      const searchableText = [
        program.name,
        program.description,
        program.careerPath?.name,
        program.curriculum?.title,
        program.stageTitles,
        program.lessonTitles,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("id-ID");
      return matchesPath && (!query || searchableText.includes(query));
    });
  }, [programs, pathSlug, search]);

  const sortedPrograms = useMemo(() => {
    const list = [...filteredPrograms];
    switch (sortBy) {
      case "name-asc":
        return list.sort((a, b) => a.name.localeCompare(b.name, "id-ID"));
      case "name-desc":
        return list.sort((a, b) => b.name.localeCompare(a.name, "id-ID"));
      case "price-asc":
        return list.sort((a, b) => Number(a.priceIdr ?? 0) - Number(b.priceIdr ?? 0));
      case "price-desc":
        return list.sort((a, b) => Number(b.priceIdr ?? 0) - Number(a.priceIdr ?? 0));
      case "newest":
      default:
        return list.sort((a, b) => Number(b.id) - Number(a.id));
    }
  }, [filteredPrograms, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sortedPrograms.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPrograms = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return sortedPrograms.slice(start, start + PAGE_SIZE);
  }, [sortedPrograms, safePage]);

  const hasActiveFilter = Boolean(search || pathSlug !== ALL_PATHS || sortBy !== DEFAULT_SORT);

  function resetAllFilters() {
    setSearch("");
    setPathSlug(ALL_PATHS);
    setSortBy(DEFAULT_SORT);
    setCurrentPage(1);
  }

  function handlePageChange(nextPage) {
    setCurrentPage(nextPage);
    const catalogSection = document.getElementById("program-katalog");
    if (catalogSection) {
      catalogSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <>
      {programs.length > 0 && (
        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_8px_28px_rgba(16,43,85,.05)] sm:p-5">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_210px_190px_auto] md:items-end">
            <label className="block min-w-0" htmlFor="program-search">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
                Cari Program
              </span>
              <span className="relative block">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="program-search"
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Cari program (nama, deskripsi, atau topik)"
                  className="bk-input pl-10 pr-10 text-sm placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setCurrentPage(1);
                    }}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-public-royal"
                    aria-label="Hapus pencarian"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </span>
            </label>

            <label className="block min-w-0" htmlFor="program-path-filter">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
                Bidang Pembelajaran
              </span>
              <select
                id="program-path-filter"
                value={pathSlug}
                onChange={(event) => {
                  setPathSlug(event.target.value);
                  setCurrentPage(1);
                }}
                className="bk-input px-3 text-sm"
              >
                <option value={ALL_PATHS}>Semua Bidang</option>
                {paths.map(([slug, name]) => (
                  <option key={slug} value={slug}>
                    {name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block min-w-0" htmlFor="program-sort">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
                Urutkan
              </span>
              <select
                id="program-sort"
                value={sortBy}
                onChange={(event) => {
                  setSortBy(event.target.value);
                  setCurrentPage(1);
                }}
                className="bk-input px-3 text-sm"
              >
                <option value="newest">Terbaru</option>
                <option value="name-asc">Nama A–Z</option>
                <option value="name-desc">Nama Z–A</option>
                <option value="price-asc">Harga Terendah</option>
                <option value="price-desc">Harga Tertinggi</option>
              </select>
            </label>

            <div className="flex items-center gap-1.5" role="group" aria-label="Tampilan katalog">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                aria-label="Tampilan grid"
                className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal ${
                  viewMode === "grid"
                    ? "border-[#105fbe] bg-[#105fbe] text-white shadow-2xs"
                    : "border-slate-200 bg-white text-slate-600 hover:border-sky-200 hover:text-public-royal"
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                aria-label="Tampilan daftar"
                className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal ${
                  viewMode === "list"
                    ? "border-[#105fbe] bg-[#105fbe] text-white shadow-2xs"
                    : "border-slate-200 bg-white text-slate-600 hover:border-sky-200 hover:text-public-royal"
                }`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      )}

      {programs.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-600" aria-live="polite">
            Menampilkan <strong className="text-public-navy">{paginatedPrograms.length}</strong>{" "}
            dari <strong className="text-public-navy">{sortedPrograms.length}</strong> program
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="min-h-9 text-sm font-semibold text-public-royal hover:underline"
            >
              Hapus filter
            </button>
          )}
        </div>
      )}

      {paginatedPrograms.length ? (
        <div
          className={
            viewMode === "list"
              ? "mt-4 flex flex-col gap-4"
              : "mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {paginatedPrograms.map((program) => (
            <ProgramCard key={program.id} program={program} layout={viewMode} />
          ))}
        </div>
      ) : (
        <section className="mt-4 flex min-h-64 flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-6 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-50 text-public-royal">
            <Search className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-public-navy">
            {programs.length ? "Program belum ditemukan" : "Belum ada program tersedia"}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
            {programs.length
              ? "Coba kata kunci lain atau tampilkan semua bidang."
              : "Program yang memenuhi syarat publikasi akan muncul di sini."}
          </p>
          {programs.length > 0 && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-4 min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-public-navy hover:bg-slate-50"
            >
              Tampilkan semua program
            </button>
          )}
        </section>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman katalog program"
          className="mt-8 flex flex-wrap items-center justify-center gap-2"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => handlePageChange(safePage - 1)}
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-public-navy transition hover:border-sky-200 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Sebelumnya
          </button>

          {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => {
            const isActive = pageNumber === safePage;
            return (
              <button
                key={pageNumber}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => handlePageChange(pageNumber)}
                className={`inline-flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 text-xs font-bold transition ${
                  isActive
                    ? "border-[#105fbe] bg-[#105fbe] text-white shadow-2xs"
                    : "border-slate-200 bg-white text-public-navy hover:border-sky-200 hover:bg-sky-50"
                }`}
              >
                {pageNumber}
              </button>
            );
          })}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => handlePageChange(safePage + 1)}
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-public-navy transition hover:border-sky-200 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Berikutnya
          </button>
        </nav>
      )}
    </>
  );
}
