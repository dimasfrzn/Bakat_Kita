"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, BookOpen, CheckCircle2, Code2, FileText, LockKeyhole, Monitor, Star } from "lucide-react";
import ProgramEnrollmentAction from "@/components/elearning/program-enrollment-action";
import ProgramProgressStatus from "@/components/elearning/program-progress-status";
import ProgramCurriculumAccordion, {
  buildLearningLessonHref,
} from "@/components/elearning/program-curriculum-accordion";
import ProgramImage from "@/components/elearning/program-image";
import ProgramCard from "@/components/elearning/program-card";
import FloatingCheckoutModal from "@/components/elearning/floating-checkout-modal";
import ProgramReviewsModal from "@/components/elearning/program-reviews-modal";
import { formatProgramPrice } from "@/lib/programs/format-price";

const AVATAR_TONES = [
  "bg-slate-600 text-white",
  "bg-teal-600 text-white",
  "bg-indigo-600 text-white",
  "bg-sky-700 text-white",
];

const DUMMY_REVIEWS_PREVIEW = {
  averageRating: 4.8,
  reviewCount: 128,
  distribution: { 5: 100, 4: 19, 3: 6, 2: 2, 1: 1 },
  items: [
    {
      id: 1,
      reviewerLabel: "Rizky Pratama",
      rating: 5,
      createdAt: "2026-11-12T08:00:00.000Z",
      comment:
        "Materi sangat jelas dan mudah dipahami, cocok banget untuk pemula. Pembelajarannya runtut dengan contoh praktik yang relevan.",
    },
    {
      id: 2,
      reviewerLabel: "Aulia Rahma",
      rating: 5,
      createdAt: "2026-11-26T09:30:00.000Z",
      comment:
        "Programnya bagus dan terstruktur. Banyak praktik bertahap sehingga konsepnya jauh lebih mudah dimengerti.",
    },
    {
      id: 3,
      reviewerLabel: "Dimas Saputra",
      rating: 5,
      createdAt: "2026-11-25T14:15:00.000Z",
      comment:
        "Cocok untuk yang baru mulai belajar di bidang ini. Materinya lengkap, fokus ke inti, dan tidak bertele-tele.",
    },
    {
      id: 4,
      reviewerLabel: "Andi Pratama",
      rating: 4,
      createdAt: "2026-11-28T10:00:00.000Z",
      comment:
        "Penjelasan studi kasusnya membantu memahami alur kerja nyata dari awal sampai akhir.",
    },
    {
      id: 5,
      reviewerLabel: "Budi Santoso",
      rating: 3,
      createdAt: "2026-11-29T11:20:00.000Z",
      comment:
        "Cukup baik untuk pengenalan dasar, akan lebih bagus lagi jika latihan tambahannya diperbanyak.",
    },
  ],
};

function StarText({ rating }) {
  const value = Number.isFinite(Number(rating)) ? Math.min(5, Math.max(0, Math.round(Number(rating)))) : 0;
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} dari 5 bintang`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={`h-4 w-4 ${index < value ? "fill-amber-400 text-amber-500" : "text-slate-300"}`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function ReviewerAvatar({ label, index }) {
  const initial = (String(label || "P").trim().charAt(0) || "P").toUpperCase();
  const tone = AVATAR_TONES[index % AVATAR_TONES.length];
  return (
    <span
      aria-hidden="true"
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${tone}`}
    >
      {initial}
    </span>
  );
}

function ProgramHighlights({ program }) {
  return (
    <div className="mt-5">
      <h2 className="sr-only">Akan Didapatkan</h2>
      <ul className="grid gap-x-6 gap-y-3 text-sm font-medium text-slate-700 sm:grid-cols-2">
        <li className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[#105fbe]">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>{program.program.stats.moduleCount} Topik Pembelajaran</span>
        </li>
        {program.hasProject && (
          <li className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[#105fbe]">
              <Code2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Proyek Praktik</span>
          </li>
        )}
        <li className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[#105fbe]">
            <FileText className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>{program.program.stats.materialCount} Materi Pembelajaran</span>
        </li>
        <li className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[#105fbe]">
            <Award className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>Sertifikat Penyelesaian</span>
        </li>
      </ul>
    </div>
  );
}

export default function ProgramDetail({
  program,
  recommendations = [],
  recommendationsUnavailable = false,
  isAuthenticated,
  isRoleAllowed,
  initialOpenCheckout = false,
  allowLocalSimulation = false,
}) {
  const router = useRouter();
  const details = program.program;
  const price = formatProgramPrice(details.priceIdr, details.currency);
  const [progress, setProgress] = useState(null);
  const [progressState, setProgressState] = useState(
    isAuthenticated && isRoleAllowed ? "loading" : "ready"
  );
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(initialOpenCheckout);
  const [reviewsModalOpen, setReviewsModalOpen] = useState(false);
  const [enrollmentRefreshKey, setEnrollmentRefreshKey] = useState(0);

  // Clean ?checkout=1 from URL bar without triggering synchronous setState in effect
  useEffect(() => {
    if (!initialOpenCheckout) return;
    const params = new URLSearchParams(window.location.search);
    if (params.has("checkout")) {
      params.delete("checkout");
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}`;
      window.history.replaceState(null, "", nextUrl);
    }
  }, [initialOpenCheckout]);

  const loadProgress = useCallback(async () => {
    if (!isAuthenticated || !isRoleAllowed) {
      setProgress(null);
      setProgressState("ready");
      return;
    }
    try {
      const response = await fetch(`/api/programs/${details.id}/progress`, {
        cache: "no-store",
        credentials: "same-origin",
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success) {
        throw new Error(payload?.message || "Progress belum dapat dimuat.");
      }
      setProgress(payload.data);
      setProgressState("ready");
    } catch {
      setProgressState("error");
    }
  }, [details.id, isAuthenticated, isRoleAllowed]);

  useEffect(() => {
    if (!isAuthenticated || !isRoleAllowed) {
      return undefined;
    }

    const controller = new AbortController();
    fetch(`/api/programs/${details.id}/progress`, {
      cache: "no-store",
      credentials: "same-origin",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload?.success) {
          throw new Error(payload?.message || "Progress belum dapat dimuat.");
        }
        setProgress(payload.data);
        setProgressState("ready");
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setProgressState("error");
        }
      });

    return () => controller.abort();
  }, [details.id, isAuthenticated, isRoleAllowed]);

  const nextLessonTarget = (() => {
    const completedSet = new Set(progress?.completedLessonIds || []);
    const unlockedSet = new Set(progress?.unlockedLessonIds || []);
    for (const mod of program.modules || []) {
      for (let idx = 0; idx < (mod.materials || []).length; idx += 1) {
        const mat = mod.materials[idx];
        if (unlockedSet.has(mat.id) && !completedSet.has(mat.id)) {
          return {
            stageId: mod.id,
            lessonId: mat.id,
            lessonOrder: Number(mat.position ?? idx + 1),
          };
        }
      }
    }
    const firstMod = program.modules?.[0];
    const firstMat = firstMod?.materials?.[0];
    if (firstMod && firstMat) {
      return {
        stageId: firstMod.id,
        lessonId: firstMat.id,
        lessonOrder: Number(firstMat.position ?? 1),
      };
    }
    return null;
  })();

  const nextLearningHref = nextLessonTarget
    ? buildLearningLessonHref({
        programId: details.id,
        programSlug: details.slug,
        stageId: nextLessonTarget.stageId,
        lessonId: nextLessonTarget.lessonId,
        lessonOrder: nextLessonTarget.lessonOrder,
      })
    : `/learning?programId=${encodeURIComponent(details.id)}&programSlug=${encodeURIComponent(details.slug)}`;

  async function handleCertificateClaimed() {
    await loadProgress();
    router.refresh();
  }

  async function handlePaymentSuccess() {
    setEnrollmentRefreshKey((k) => k + 1);
    await loadProgress();
    router.refresh();
  }

  const hasRealReviews = details.stats.reviewCount > 0;
  const displayReviewCount = hasRealReviews ? details.stats.reviewCount : DUMMY_REVIEWS_PREVIEW.reviewCount;
  const displayAverage = hasRealReviews ? details.stats.averageRating : DUMMY_REVIEWS_PREVIEW.averageRating;
  const displayDistribution = hasRealReviews
    ? program.ratingDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    : DUMMY_REVIEWS_PREVIEW.distribution;
  const featuredDummyReviews = [...DUMMY_REVIEWS_PREVIEW.items]
    .sort((a, b) => b.rating - a.rating || new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 2);
  const displayReviews = hasRealReviews ? program.reviews.slice(0, 2) : featuredDummyReviews;
  const formattedAverage =
    displayAverage === null || displayAverage === undefined
      ? null
      : Number(displayAverage).toLocaleString("id-ID", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });

  const isHeroEnrolled = Boolean(progress?.enrolled && progress?.enrollmentStatus !== "ARCHIVED");
  const heroCompletedCount = Number(progress?.completedCount ?? 0);

  return <main className="public-page min-h-[60vh] bg-[#f8fbff] pb-12">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-600 sm:text-sm">
          <Link href="/" className="rounded-sm hover:text-public-royal focus-visible:outline-2 focus-visible:outline-public-royal">
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/program-belajar" className="rounded-sm hover:text-public-royal focus-visible:outline-2 focus-visible:outline-public-royal">
            Program
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-semibold text-public-navy">
            {details.name}
          </span>
        </nav>

        {/* HERO + KURIKULUM PROGRAM */}
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(330px,.85fr)]">
          <section className="relative overflow-hidden rounded-3xl border border-sky-200/80 bg-gradient-to-br from-white via-[#f4f9ff] to-[#dff0ff] shadow-[0_12px_34px_rgba(16,43,85,.07)]">
            <svg
              aria-hidden="true"
              viewBox="0 0 600 400"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-y-0 right-0 h-full w-3/4 text-[#cbe4ff]/55"
            >
              <path
                fill="currentColor"
                d="M190,0 C310,95 250,245 430,295 C520,320 570,355 600,385 L600,0 Z"
              />
              <path
                fill="currentColor"
                fillOpacity="0.45"
                d="M270,400 C360,310 470,330 600,220 L600,400 Z"
              />
            </svg>
            <div className="relative z-10 grid items-center gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1.1fr)_minmax(220px,.9fr)] lg:pr-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/90 bg-sky-50 px-3 py-1 text-xs font-bold text-[#105fbe] shadow-2xs">
                    <Monitor className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {program.careerPath?.name || "Program Belajar"}
                  </span>
                  {isHeroEnrolled ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 shadow-2xs">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      Program Aktif
                    </span>
                  ) : (
                    <span className="inline-flex rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-public-navy">
                      {price}
                    </span>
                  )}
                </div>

                <h1 className="mt-3.5 text-2xl font-extrabold leading-[1.15] tracking-tight text-public-navy sm:text-[32px]">
                  {details.name}
                </h1>

                {details.description && (
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {details.description}
                  </p>
                )}

                <ProgramHighlights program={program} />

                <ProgramEnrollmentAction
                  programId={details.id}
                  programSlug={details.slug}
                  learningHref={nextLearningHref}
                  completedCount={heroCompletedCount}
                  showInlineStatusBadge={false}
                  priceIdr={details.priceIdr}
                  currency={details.currency}
                  isAuthenticated={isAuthenticated}
                  isRoleAllowed={isRoleAllowed}
                  onOpenCheckout={() => setCheckoutModalOpen(true)}
                  refreshTrigger={enrollmentRefreshKey}
                />
              </div>

              <div className="relative mx-auto aspect-[1.12] w-full max-w-[380px] sm:max-w-[420px] md:max-w-none">
                <ProgramImage
                  src={details.image}
                  alt={`Ilustrasi ${details.name}`}
                  priority
                  sizes="(max-width: 768px) 100vw, 420px"
                  className="object-contain object-center md:object-right"
                />
              </div>
            </div>
          </section>

          <aside
            id="kurikulum"
            className="scroll-mt-28 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_10px_30px_rgba(16,43,85,.06)]"
          >
            <div className="mb-3.5 flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-extrabold text-public-navy">Kurikulum Program</h2>
              <span className="text-xs font-semibold text-slate-500">
                {program.modules.length} topik · {details.stats.materialCount} materi
              </span>
            </div>
            <ProgramCurriculumAccordion
              programId={details.id}
              programSlug={details.slug}
              modules={program.modules}
              progress={progress}
            />
            <p className="mt-3.5 flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
              <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
              Materi terbuka bertahap setelah pembayaran berhasil dan prasyarat selesai.
            </p>
          </aside>
        </div>

        {/* PROGRESS & SERTIFIKAT */}
        <section id="progress-sertifikat" className="mt-8 scroll-mt-28">
          <h2 className="mb-3.5 text-xl font-extrabold text-public-navy">Progress &amp; Sertifikat</h2>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.04)] sm:p-6">
            <ProgramProgressStatus
              programId={details.id}
              programSlug={details.slug}
              totalMaterials={details.stats.materialCount}
              isAuthenticated={isAuthenticated}
              isRoleAllowed={isRoleAllowed}
              progress={progress}
              progressState={progressState}
              onCertificateClaimed={handleCertificateClaimed}
              onOpenCheckout={() => setCheckoutModalOpen(true)}
            />
          </div>
        </section>

        {/* ULASAN PESERTA */}
        <section id="ulasan-peserta" className="mt-8 scroll-mt-28 border-t border-slate-200 pt-8">
          <div className="mb-4">
            <h2 className="text-xl font-extrabold text-public-navy">Ulasan Peserta</h2>
            <p className="mt-1 text-sm text-slate-600">
              {hasRealReviews
                ? "Ulasan terverifikasi dari peserta yang telah menyelesaikan program 100% dan mengklaim sertifikat."
                : "Pratinjau tampilan ulasan peserta. Ulasan asli hanya dapat dikirim peserta setelah menuntaskan program 100% dan mengklaim sertifikat."}
            </p>
          </div>

          <div className="grid items-start gap-5 lg:grid-cols-[minmax(300px,.9fr)_minmax(0,1.4fr)]">
            <aside
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.04)] sm:p-6"
              aria-label="Ringkasan rating"
            >
              <div className="grid items-center gap-5 sm:grid-cols-[auto_minmax(0,1fr)]">
                <div className="text-center sm:pr-4">
                  <span className="text-5xl font-extrabold tracking-tight text-public-navy">
                    {formattedAverage}
                  </span>
                  <div className="mt-2 flex justify-center">
                    <StarText rating={displayAverage} />
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-slate-600">
                    ({displayReviewCount} ulasan)
                  </p>
                </div>

                <ul className="space-y-2">
                  {[5, 4, 3, 2, 1].map((ratingValue) => {
                    const count = displayDistribution[ratingValue] || 0;
                    const percentage = displayReviewCount
                      ? Math.round((count / displayReviewCount) * 100)
                      : 0;
                    return (
                      <li
                        key={ratingValue}
                        className="grid grid-cols-[1rem_1rem_minmax(0,1fr)_2.25rem] items-center gap-1.5 text-xs text-slate-600"
                      >
                        <span className="font-semibold">{ratingValue}</span>
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                        <span className="h-2 overflow-hidden rounded-full bg-slate-100" aria-label={`${percentage}%`}>
                          <span className="block h-full rounded-full bg-[#105fbe]" style={{ width: `${percentage}%` }} />
                        </span>
                        <span className="text-right font-medium">{percentage}%</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <p className="mt-4 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs leading-5 text-slate-600">
                {hasRealReviews
                  ? "Lihat seluruh ulasan peserta yang telah menyelesaikan program."
                  : "Pratinjau ulasan. Ulasan asli tampil otomatis setelah peserta tuntas 100% dan klaim sertifikat."}
              </p>

              <button
                type="button"
                onClick={() => setReviewsModalOpen(true)}
                className="mt-3.5 inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-[#105fbe] px-4 text-sm font-bold text-white shadow-xs transition hover:bg-[#0b4f9c] active:scale-[0.99]"
              >
                Lihat Semua Ulasan
              </button>
            </aside>

            <ul className="space-y-3">
              {displayReviews.map((review, index) => (
                <li
                  key={`${review.createdAt}-${index}`}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.035)]"
                >
                  <div className="flex items-start gap-3.5">
                    <ReviewerAvatar label={review.reviewerLabel} index={index} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-bold text-public-navy">{review.reviewerLabel}</p>
                        {review.createdAt && (
                          <time className="text-xs text-slate-500" dateTime={review.createdAt}>
                            {new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(
                              new Date(review.createdAt)
                            )}
                          </time>
                        )}
                      </div>
                      <div className="mt-1">
                        <StarText rating={review.rating} />
                      </div>
                      <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-slate-700">
                        {review.comment}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* REKOMENDASI PROGRAM LAINNYA */}
        <section id="rekomendasi-program" className="mt-8 border-t border-slate-200 pt-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-public-navy">Rekomendasi Program Lainnya</h2>
              <p className="mt-1 text-sm text-slate-600">
                Program lain dengan kurikulum publik yang tersedia.
              </p>
            </div>
            <Link
              href="/program-belajar"
              className="text-sm font-bold text-public-royal underline underline-offset-4"
            >
              Lihat Semua Program
            </Link>
          </div>
          {recommendationsUnavailable ? (
            <p
              role="status"
              className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950"
            >
              Rekomendasi program belum dapat dimuat. Silakan lihat katalog untuk program yang tersedia.
            </p>
          ) : recommendations.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recommendations.slice(0, 4).map((item) => (
                <ProgramCard key={item.id} program={item} />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-6 text-slate-600">
              Belum ada program lain yang memenuhi kriteria rekomendasi.
            </p>
          )}
        </section>
      </div>

      <FloatingCheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        program={details}
        onPaymentSuccess={handlePaymentSuccess}
        allowLocalSimulation={allowLocalSimulation}
      />

      <ProgramReviewsModal
        isOpen={reviewsModalOpen}
        onClose={() => setReviewsModalOpen(false)}
        programId={details.id}
        hasRealReviews={hasRealReviews}
        averageRating={displayAverage}
        totalReviews={displayReviewCount}
        distribution={displayDistribution}
        previewFallbackReviews={DUMMY_REVIEWS_PREVIEW.items}
      />
    </main>;
}
