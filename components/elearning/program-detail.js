import Link from "next/link";
import { BookOpen, Check, FileText, GraduationCap, LockKeyhole, Star } from "lucide-react";
import ProgramEnrollmentAction from "@/components/elearning/program-enrollment-action";
import ProgramProgressStatus from "@/components/elearning/program-progress-status";
import ProgramCurriculumAccordion from "@/components/elearning/program-curriculum-accordion";
import ProgramImage from "@/components/elearning/program-image";
import ProgramCard from "@/components/elearning/program-card";
import { formatProgramPrice } from "@/lib/programs/format-price";

function SectionHeading({ eyebrow, title, description }) {
  return <div className="mb-5">
    <p className="text-xs font-extrabold uppercase tracking-[.14em] text-public-royal">{eyebrow}</p>
    <h2 className="mt-1 text-xl font-bold text-public-navy sm:text-2xl">{title}</h2>
    {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{description}</p>}
  </div>;
}

function StarText({ rating }) {
  const value = Number.isFinite(Number(rating)) ? Math.min(5, Math.max(0, Math.round(Number(rating)))) : 0;
  return <span className="inline-flex items-center gap-0.5" aria-label={`${value} dari 5 bintang`}>
    {Array.from({ length: 5 }, (_, index) => <Star key={index} className={`h-4 w-4 ${index < value ? "fill-amber-400 text-amber-500" : "text-slate-300"}`} aria-hidden="true" />)}
  </span>;
}

function ReviewSection({ program }) {
  const distribution = program.ratingDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  const reviewCount = program.program.stats.reviewCount;
  const average = program.program.stats.averageRating;
  const formattedAverage = average === null || average === undefined
    ? null
    : Number(average).toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return <section id="ulasan-peserta" className="scroll-mt-28 border-t border-slate-200 pt-8 sm:pt-10">
    <SectionHeading eyebrow="Ulasan peserta" title="Ulasan Peserta" description="Ulasan yang dikirim sebagai bagian dari klaim sertifikat yang memenuhi syarat." />
    {reviewCount === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-6 text-slate-600">
      Belum ada ulasan untuk program ini.
    </div> : <div className="grid gap-5 lg:grid-cols-[minmax(260px,.78fr)_minmax(0,1.5fr)]">
      <aside className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6" aria-label="Ringkasan rating">
        <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
          <span className="text-5xl font-extrabold tracking-tight text-public-navy">{formattedAverage}</span>
          <span className="pb-1 text-sm text-slate-600">dari {reviewCount} ulasan</span>
        </div>
        <div className="mt-2"><StarText rating={average} /></div>
        <ul className="mt-6 space-y-2.5">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = distribution[rating] || 0;
            const percentage = reviewCount ? Math.round((count / reviewCount) * 100) : 0;
            return <li key={rating} className="grid grid-cols-[1.5rem_1rem_minmax(0,1fr)_2.25rem] items-center gap-2 text-xs text-slate-600">
              <span>{rating}</span><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
              <span className="h-2 overflow-hidden rounded-full bg-slate-100" aria-label={`${percentage}%`}>
                <span className="block h-full rounded-full bg-public-royal" style={{ width: `${percentage}%` }} />
              </span>
              <span className="text-right">{percentage}%</span>
            </li>;
          })}
        </ul>
      </aside>
      <ul className="space-y-3">
        {program.reviews.map((review, index) => <li key={`${review.createdAt}-${index}`} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-bold text-public-navy">{review.reviewerLabel}</p>
              <StarText rating={review.rating} />
            </div>
            {review.createdAt && <time className="shrink-0 text-xs text-slate-500" dateTime={review.createdAt}>
              {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(review.createdAt))}
            </time>}
          </div>
          <p className="mt-3 whitespace-pre-line break-words text-sm leading-6 text-slate-700">{review.comment}</p>
        </li>)}
      </ul>
    </div>}
  </section>;
}

function ProgramHighlights({ program }) {
  const benefits = [...program.practicalActivities, ...program.benefits].filter((item) => typeof item === "string" && item.trim());
  return <div className="mt-6">
    <h2 className="text-sm font-bold text-public-navy">Akan didapatkan</h2>
    <ul className="mt-3 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
      <li className="flex items-center gap-2"><BookOpen className="h-4 w-4 shrink-0 text-public-royal" aria-hidden="true" />{program.program.stats.moduleCount} topik pembelajaran</li>
      <li className="flex items-center gap-2"><FileText className="h-4 w-4 shrink-0 text-public-royal" aria-hidden="true" />{program.program.stats.materialCount} materi disetujui</li>
      {program.hasProject && <li className="flex items-center gap-2"><Check className="h-4 w-4 shrink-0 text-public-royal" aria-hidden="true" />Proyek praktik tersedia</li>}
      {benefits.map((item, index) => <li key={`${index}-${item}`} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-public-royal" aria-hidden="true" /><span>{item}</span></li>)}
    </ul>
  </div>;
}

export default function ProgramDetail({ program, recommendations = [], recommendationsUnavailable = false, isAuthenticated, isRoleAllowed }) {
  const details = program.program;
  const price = formatProgramPrice(details.priceIdr, details.currency);

  return <main className="public-page min-h-[60vh] bg-[#f8fbff] pb-12">
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-600">
        <Link href="/" className="rounded-sm hover:text-public-royal focus-visible:outline-2 focus-visible:outline-public-royal">Beranda</Link>
        <span aria-hidden="true">/</span>
        <Link href="/program-belajar" className="rounded-sm hover:text-public-royal focus-visible:outline-2 focus-visible:outline-public-royal">Program</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="font-semibold text-public-navy">{details.name}</span>
      </nav>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(330px,.85fr)]">
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_10px_32px_rgba(16,43,85,.06)]">
          <div className="grid min-h-[250px] items-center gap-5 bg-[#edf6ff] p-5 sm:p-7 md:grid-cols-[minmax(0,1.1fr)_minmax(220px,.9fr)] md:p-8">
            <div className="min-w-0">
              {details.priceIdr === 0 && <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">Gratis</span>}
              <p className="mt-3 text-xs font-bold uppercase tracking-[.13em] text-public-royal">{careerPathName(program)}</p>
              <h1 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight text-public-navy sm:text-4xl">{details.name}</h1>
              {details.description && <p className="mt-3 line-clamp-5 whitespace-pre-line text-sm leading-6 text-slate-700">{details.description}</p>}
              <ProgramHighlights program={program} />
              <div className="mt-5">
                <p className="text-xs font-semibold text-slate-600">Harga program</p>
                <p className="mt-1 text-2xl font-extrabold text-public-navy">{price}</p>
              </div>
              <ProgramEnrollmentAction
                programId={details.id}
                programSlug={details.slug}
                priceIdr={details.priceIdr}
                currency={details.currency}
                isAuthenticated={isAuthenticated}
                isRoleAllowed={isRoleAllowed}
              />
            </div>
            <div className="relative mx-auto aspect-[1.25] w-full max-w-md overflow-hidden rounded-2xl bg-white/55">
              <ProgramImage src={details.image} alt={`Ilustrasi ${details.name}`} priority sizes="(max-width: 768px) 100vw, 38vw" className="object-contain p-2" />
            </div>
          </div>
          {program.class.title && <div className="flex items-start gap-3 border-t border-slate-200 px-5 py-4 sm:px-7">
            <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-public-royal" aria-hidden="true" />
            <div><p className="text-sm font-bold text-public-navy">{program.class.title}</p>{program.class.description && <p className="mt-1 text-sm leading-6 text-slate-600">{program.class.description}</p>}</div>
          </div>}
        </section>

        <aside id="kurikulum" className="scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_10px_32px_rgba(16,43,85,.06)] sm:p-5">
          <SectionHeading eyebrow={`Kurikulum · Versi ${program.curriculumVersion.versionNo}`} title="Kurikulum Program" description={program.curriculumVersion.title || undefined} />
          <p className="mb-4 text-xs text-slate-600">Versi {program.curriculumVersion.versionNo} · {program.modules.length} topik · {details.stats.materialCount} materi disetujui</p>
          <ProgramCurriculumAccordion modules={program.modules} />
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />Seluruh materi hanya tersedia bagi peserta dengan enrollment yang memenuhi syarat.
          </p>
        </aside>
      </div>

      <section id="progress-sertifikat" className="mt-6 scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_28px_rgba(16,43,85,.045)] sm:p-7">
        <SectionHeading eyebrow="Status belajar" title="Progress & Sertifikat" />
        <ProgramProgressStatus programId={details.id} isAuthenticated={isAuthenticated} isRoleAllowed={isRoleAllowed} />
      </section>

      <div className="mt-8 space-y-8 sm:mt-10">
        <ReviewSection program={program} />

        <section id="rekomendasi-program" className="border-t border-slate-200 pt-8 sm:pt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <SectionHeading eyebrow="Pilihan belajar lainnya" title="Rekomendasi Program Lainnya" description="Program lain dengan kurikulum publik yang tersedia." />
            <Link href="/program-belajar" className="mb-5 text-sm font-bold text-public-royal underline underline-offset-4">Lihat Semua Program</Link>
          </div>
          {recommendationsUnavailable
            ? <p role="status" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950">Rekomendasi program belum dapat dimuat. Silakan lihat katalog untuk program yang tersedia.</p>
            : recommendations.length > 0
              ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {recommendations.slice(0, 4).map((item) => <ProgramCard key={item.id} program={item} />)}
              </div>
              : <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-6 text-slate-600">Belum ada program lain yang memenuhi kriteria rekomendasi.</p>}
        </section>
      </div>
    </div>
  </main>;
}

function careerPathName(program) {
  return program.careerPath?.name || "";
}
