import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Award, BookOpen, BookOpenCheck, Home, Layers3, PlaySquare } from "lucide-react";
import ProgramCatalogBrowser from "@/components/elearning/program-catalog-browser";
import CategoryProgramShelf from "@/components/elearning/category-program-shelf";
import {
  listCategoryProgramsWithStages,
  listPublicPrograms,
} from "@/lib/programs/catalog-service";
import { normalizeCategorySlug } from "@/lib/programs/learning-paths";
import { getCatalogLearningPathBySlug } from "@/lib/career/readiness-service";

async function ProgramCatalogContent({ searchParams }) {
  await connection();
  const params = await searchParams;
  const requestedPath = Array.isArray(params?.category)
    ? params.category[0]
    : params?.category;
  const canonicalCategory = normalizeCategorySlug(
    typeof requestedPath === "string" ? requestedPath : "all"
  );
  const categoryMeta =
    canonicalCategory === "all" ? null : await getCatalogLearningPathBySlug(canonicalCategory);

  const requestedProgramsRaw = Array.isArray(params?.programs)
    ? params.programs[0]
    : params?.programs;
  const requestedProgramSlugs = typeof requestedProgramsRaw === "string"
    ? requestedProgramsRaw.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  if (categoryMeta && requestedProgramSlugs.length === 0) {
    const programs = await listCategoryProgramsWithStages(canonicalCategory);
    const totalMaterials = programs.reduce(
      (sum, item) => sum + Number(item.stats?.materialCount ?? 0),
      0
    );

    return (
      <main className="public-page min-h-[60vh] bg-[#f8fbff] pb-14">
        {/* HERO BANNER BIDANG PEMBELAJARAN */}
        <section className="relative w-full overflow-hidden border-b border-sky-100 bg-gradient-to-r from-[#e6f2ff] via-[#eef6ff] to-[#e1f0ff]">
          <div className="mx-auto max-w-[1440px] px-4 pt-8 pb-4 sm:px-6 sm:pt-10 sm:pb-6 lg:px-10 lg:py-6 xl:px-14">
            <nav
              aria-label="Breadcrumb"
              className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-600 sm:text-sm"
            >
              <Link
                href="/"
                className="rounded-sm hover:text-public-royal focus-visible:outline-2 focus-visible:outline-public-royal"
              >
                Beranda
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                href="/program"
                className="rounded-sm hover:text-public-royal focus-visible:outline-2 focus-visible:outline-public-royal"
              >
                Program
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="font-semibold text-public-navy">
                {categoryMeta.label}
              </span>
            </nav>

            <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-4">
              <div className="relative z-10 max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/95 px-3.5 py-1.5 text-xs font-bold text-public-royal shadow-2xs">
                  Bidang Pembelajaran
                </span>
                <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-public-navy sm:text-4xl lg:text-[2.75rem]">
                  {categoryMeta.label}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                  {categoryMeta.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <span className="inline-flex items-center gap-2 rounded-xl border border-sky-200/80 bg-white/95 px-3.5 py-2 text-xs font-bold text-public-navy shadow-2xs">
                    <Layers3 className="h-4 w-4 text-[#105fbe]" aria-hidden="true" />
                    {programs.length} Program
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-xl border border-sky-200/80 bg-white/95 px-3.5 py-2 text-xs font-bold text-public-navy shadow-2xs">
                    <BookOpenCheck className="h-4 w-4 text-[#105fbe]" aria-hidden="true" />
                    {totalMaterials} Materi
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-xl border border-sky-200/80 bg-white/95 px-3.5 py-2 text-xs font-bold text-public-navy shadow-2xs">
                    <PlaySquare className="h-4 w-4 text-[#105fbe]" aria-hidden="true" />
                    Video Pembelajaran
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-xl border border-sky-200/80 bg-white/95 px-3.5 py-2 text-xs font-bold text-public-navy shadow-2xs">
                    <Award className="h-4 w-4 text-[#105fbe]" aria-hidden="true" />
                    E-Certificate
                  </span>
                </div>
              </div>

              <div className="relative flex w-full items-center justify-center lg:justify-end">
                <Image
                  src={categoryMeta.avatar}
                  alt={`Ilustrasi bidang ${categoryMeta.label}`}
                  width={1200}
                  height={760}
                  priority
                  sizes="(max-width: 1024px) 100vw, 56vw"
                  className="h-auto w-full max-w-[660px] object-contain object-center [mask-image:linear-gradient(to_bottom,black_92%,transparent_100%)] lg:max-w-[700px] lg:object-right lg:[mask-image:linear-gradient(to_right,transparent_0%,black_6%,black_98%,transparent_100%)]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* DAFTAR PROGRAM & TOPIK HORIZONTAL */}
        <section
          id="program-katalog"
          className="mx-auto max-w-7xl px-4 pt-9 sm:px-6 sm:pt-11 lg:px-8"
        >
          <CategoryProgramShelf programs={programs} />
        </section>
      </main>
    );
  }

  const allPrograms = await listPublicPrograms();
  const filteredBySlug = requestedProgramSlugs.length > 0
    ? allPrograms.filter((item) => requestedProgramSlugs.includes(item.slug))
    : [];
  const isGapFiltered = filteredBySlug.length > 0;
  const programs = isGapFiltered ? filteredBySlug : allPrograms;
  const totalModules = programs.reduce(
    (sum, item) => sum + Number(item.stats?.moduleCount ?? 0),
    0
  );
  const totalMaterials = programs.reduce(
    (sum, item) => sum + Number(item.stats?.materialCount ?? 0),
    0
  );

  return (
    <main className="public-page min-h-[60vh] bg-[#f4f9ff]">
      {/* HERO BANNER KATALOG SEMUA PROGRAM (KONSISTEN DENGAN /program) */}
      <section className="relative w-full overflow-hidden border-b border-sky-100 bg-gradient-to-r from-[#e6f2ff] via-[#eef6ff] to-[#e1f0ff]">
        <div className="mx-auto max-w-[1440px] px-4 pt-8 pb-4 sm:px-6 sm:pt-10 sm:pb-6 lg:px-10 lg:py-6 xl:px-14">
          <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-4">
            <div className="relative z-10 max-w-xl">
              <nav
                aria-label="Breadcrumb"
                className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-600 sm:text-sm"
              >
                <Link
                  href="/program"
                  className="inline-flex items-center gap-1.5 rounded-sm hover:text-public-royal focus-visible:outline-2 focus-visible:outline-public-royal"
                >
                  <Home className="h-3.5 w-3.5" aria-hidden="true" />
                  Program
                </Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page" className="font-semibold text-public-navy">
                  Katalog Program
                </span>
              </nav>

              <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight text-public-navy sm:text-4xl lg:text-[2.85rem]">
                {isGapFiltered ? (
                  <>Program Rekomendasi <span className="text-[#105fbe]">Skill Gap</span></>
                ) : (
                  <>Katalog Semua <span className="text-[#105fbe]">Program</span></>
                )}
              </h1>

              <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                {isGapFiltered
                  ? "Menampilkan program BakatKita yang paling relevan untuk menutup kesenjangan kompetensi berdasarkan hasil Skill Gap kamu."
                  : "Temukan berbagai program pembelajaran BakatKita sesuai minat dan tujuan kariermu. Pilih program, pelajari materi terstruktur, dan raih sertifikatnya."}
              </p>

              <div className="mt-6 grid max-w-lg grid-cols-3 gap-2.5 sm:gap-3">
                <div className="flex items-center gap-2.5 rounded-2xl border border-sky-200/80 bg-white/95 px-3 py-2.5 shadow-2xs sm:px-4 sm:py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#105fbe]">
                    <Layers3 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-base font-extrabold leading-none text-public-navy sm:text-lg">
                      {programs.length.toLocaleString("id-ID")}
                    </p>
                    <p className="mt-1 truncate text-[11px] font-medium text-slate-500">
                      Program Tersedia
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-2xl border border-sky-200/80 bg-white/95 px-3 py-2.5 shadow-2xs sm:px-4 sm:py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#105fbe]">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-base font-extrabold leading-none text-public-navy sm:text-lg">
                      {totalModules.toLocaleString("id-ID")}
                    </p>
                    <p className="mt-1 truncate text-[11px] font-medium text-slate-500">
                      Total Topik
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-2xl border border-sky-200/80 bg-white/95 px-3 py-2.5 shadow-2xs sm:px-4 sm:py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#105fbe]">
                    <PlaySquare className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-base font-extrabold leading-none text-public-navy sm:text-lg">
                      {totalMaterials.toLocaleString("id-ID")}
                    </p>
                    <p className="mt-1 truncate text-[11px] font-medium text-slate-500">
                      Total Materi
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative flex w-full items-center justify-center lg:justify-end">
              <Image
                src="/images/hero-landing-page/hero-program.png"
                alt="Ilustrasi program pembelajaran Web Development, UI/UX Design, dan Data Analytics BakatKita"
                width={1200}
                height={760}
                priority
                sizes="(max-width: 1024px) 100vw, 62vw"
                className="h-auto w-full max-w-[780px] object-contain object-center [mask-image:linear-gradient(to_bottom,black_92%,transparent_100%)] lg:max-w-none lg:object-right lg:[mask-image:linear-gradient(to_right,transparent_0%,black_6%,black_98%,transparent_100%)]"
              />
            </div>
          </div>
        </div>
      </section>

      <section
        id="program-katalog"
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
      >
        <ProgramCatalogBrowser
          key={canonicalCategory}
          programs={programs}
          initialPathSlug={canonicalCategory}
        />
      </section>
    </main>
  );
}

export default function ProgramCatalogPage({ searchParams }) {
  return (
    <Suspense
      fallback={
        <main className="public-page min-h-[60vh] px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl rounded-3xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
            Memuat katalog program...
          </div>
        </main>
      }
    >
      <ProgramCatalogContent searchParams={searchParams} />
    </Suspense>
  );
}
