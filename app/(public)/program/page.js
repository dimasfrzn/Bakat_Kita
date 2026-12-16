import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { BookOpen, Star, Users } from "lucide-react";
import ScrollToFieldsButton from "@/components/elearning/scroll-to-fields-button";
import ProgramHeroBanner from "@/components/elearning/program-hero-banner";
import ProgramPricingSection from "@/components/elearning/program-pricing-section";
import { listPublicLearningPaths } from "@/lib/programs/catalog-service";

async function LearningFieldsGrid() {
  await connection();
  let paths = [];
  try {
    paths = await listPublicLearningPaths();
  } catch (error) {
    console.error("[program-hub.fields] failed", error?.code || error?.name || "Error");
  }

  return (
    <div className="mt-7 grid gap-5 md:grid-cols-3">
      {paths.map((path) => {
        const ratingLabel =
          path.stats.averageRating === null || path.stats.averageRating === undefined
            ? "Belum ada rating"
            : Number(path.stats.averageRating).toLocaleString("id-ID", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              });
        const targetCategory = path.categoryParam || path.slug;

        return (
          <article
            key={path.slug}
            className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_8px_24px_rgba(16,43,85,.05)] transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-lg sm:p-5"
          >
            <div className="relative aspect-[1.68] w-full overflow-hidden rounded-2xl bg-sky-50">
              <Image
                src={path.avatar}
                alt={`Ilustrasi bidang ${path.name}`}
                fill
                sizes="(max-width: 767px) 100vw, 33vw"
                className="object-cover"
              />
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <h3 className="text-lg font-extrabold text-public-navy sm:text-xl">
                {path.name}
              </h3>
              <span className="shrink-0 rounded-full bg-[#fff7d9] px-3 py-1 text-xs font-bold text-[#765300]">
                {path.stats.programCount} program
              </span>
            </div>

            <div className="mt-3 space-y-2 text-xs font-medium text-slate-600 sm:text-sm">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 shrink-0 text-[#0ea5a4]" aria-hidden="true" />
                <span>{path.stats.participantCount.toLocaleString("id-ID")} peserta</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 shrink-0 text-[#0ea5a4]" aria-hidden="true" />
                <span>
                  {path.stats.moduleCount.toLocaleString("id-ID")} Topik ·{" "}
                  {path.stats.materialCount.toLocaleString("id-ID")} Materi
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 shrink-0 text-[#0ea5a4]" aria-hidden="true" />
                <span>{ratingLabel}</span>
              </div>
            </div>

            <Link
              href={`/program-belajar?category=${encodeURIComponent(targetCategory)}`}
              className="mt-5 inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-[#105fbe] bg-white px-4 text-sm font-bold text-[#105fbe] transition hover:bg-[#105fbe] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
            >
              Jelajahi Program
            </Link>
          </article>
        );
      })}
    </div>
  );
}

export default function ProgramHubPage() {
  return (
    <main className="public-page min-h-[60vh] bg-[#f4f9ff]">
      {/* 1. HERO BANNER PROGRAM */}
      <ProgramHeroBanner
        ariaLabelledBy="program-hero-title"
        idPrefix="prog"
        avatarAlt="Avatar BakatKita Program Pembelajaran"
      >
        <h1
          id="program-hero-title"
          className="text-[30px] font-extrabold leading-[1.12] tracking-[-0.02em] text-[#092B70] sm:text-[38px] lg:text-[42px]"
        >
          <span className="block">Jelajahi Program</span>
          <span className="block">Pembelajaran</span>
          <span className="mt-1 inline-block">
            <span className="relative inline-block pb-2.5">
              <Image
                src="/images/branding/font.png"
                alt="BakatKita"
                width={2172}
                height={724}
                priority
                className="-my-[0.2em] block h-[1.36em] w-auto object-contain object-left"
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 240 12"
                fill="none"
                className="pointer-events-none absolute -bottom-0.5 left-0 h-[7px] w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="progHeroUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#086BFF" stopOpacity="0.95" />
                    <stop offset="68%" stopColor="#38BDF8" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.3" />
                  </linearGradient>
                </defs>
                <path
                  d="M 2,8 C 72,3 168,2 238,7"
                  stroke="url(#progHeroUnderline)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </span>
        </h1>

        <p className="mt-4 max-w-[430px] text-[14px] font-medium leading-[1.6] text-[#1E3A6D] sm:text-[15px]">
          Temukan berbagai bidang pembelajaran yang dirancang untuk mengembangkan skill,
          membangun portofolio, dan mempersiapkan karier impianmu.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3.5">
          <ScrollToFieldsButton
            targetId="pilih-bidang"
            className="inline-flex min-h-[46px] items-center justify-center rounded-[14px] bg-gradient-to-r from-[#086BFF] to-[#0055E6] px-6 text-[14px] font-bold text-white shadow-[0_10px_24px_rgba(8,107,255,0.3)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_14px_28px_rgba(8,107,255,0.36)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
          >
            Pilih Bidang Sekarang
          </ScrollToFieldsButton>
          <Link
            href="/program-belajar"
            className="inline-flex min-h-[46px] items-center justify-center rounded-[14px] border border-[#DCEEFF] bg-white px-6 text-[14px] font-bold text-[#092B70] shadow-[0_6px_18px_rgba(14,116,214,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-[#7DD3FC] hover:text-[#086BFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
          >
            Lihat Semua Program
          </Link>
        </div>
      </ProgramHeroBanner>

      {/* 2. PILIH ARAH BELAJAR */}
      <section id="pilih-bidang" className="scroll-mt-24 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[.16em] text-public-royal">
              PILIH ARAH BELAJAR
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-public-navy sm:text-3xl">
              Temukan bidang yang sesuai dengan minatmu
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              BakatKita mengelompokkan program ke berbagai bidang pembelajaran utama. Pilih bidang yang
              kamu minati dan mulai perjalanan belajarmu sekarang.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="mt-7 grid gap-5 md:grid-cols-3">
                {[1, 2, 3].map((slot) => (
                  <div
                    key={slot}
                    className="h-80 animate-pulse rounded-3xl border border-slate-200 bg-white p-5"
                  />
                ))}
              </div>
            }
          >
            <LearningFieldsGrid />
          </Suspense>
        </div>
      </section>

      {/* 3. PAKET BERLANGGANAN (PRICING UI) */}
      <ProgramPricingSection />
    </main>
  );
}
