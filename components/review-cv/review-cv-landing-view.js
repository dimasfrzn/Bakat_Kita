"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Award,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  Lightbulb,
  Sparkles,
  Target,
  UploadCloud,
} from "lucide-react";
import PricingCardsGrid from "@/components/elearning/pricing-cards-grid";
import FloatingSubscriptionCheckoutModal from "@/components/elearning/floating-subscription-checkout-modal";

const REVIEW_CV_PLANS = [
  {
    id: "starter",
    duration: "Starter",
    subtitle: "Paket Review CV AI",
    priceTopLabel: "Harga konsep",
    offerPrice: "Rp 99.000",
    equivalent: "2x Review CV · Masa aktif 30 hari",
    featured: false,
    badge: null,
    headerGradientClass: "bg-gradient-to-br from-[#3678E8] to-[#8BB8FF]",
    features: [
      "2x Kuota Review CV",
      "Masa Aktif 30 Hari",
      "Analisis Dasar & CV Scoring",
      "Evaluasi Struktur CV",
      "Rekomendasi Perbaikan Dasar",
      "Riwayat Hasil Review",
    ],
  },
  {
    id: "professional",
    duration: "Professional",
    subtitle: "Paket Review CV AI",
    priceTopLabel: "Harga konsep",
    offerPrice: "Rp 199.000",
    equivalent: "5x Review CV · Masa aktif 60 hari",
    featured: true,
    badge: "Paling Hemat",
    headerGradientClass: "bg-gradient-to-br from-[#104A9B] to-[#2788E8]",
    features: [
      "5x Kuota Review CV",
      "Masa Aktif 60 Hari",
      "Semua Fitur Starter",
      "Analisis Kesesuaian ATS",
      "Evaluasi Berdasarkan Target Posisi",
      "Rekomendasi Lebih Detail",
      "Analisis Ulang Setelah Diperbaiki",
    ],
  },
  {
    id: "ultimate",
    duration: "Ultimate",
    subtitle: "Paket Review CV AI",
    priceTopLabel: "Harga konsep",
    offerPrice: "Rp 499.000",
    equivalent: "Unlimited (Fair-Use) · Aktif 90 hari",
    featured: false,
    badge: null,
    headerGradientClass: "bg-gradient-to-br from-[#079B9B] to-[#55C9C1]",
    features: [
      "Unlimited Review CV (Fair-Use)",
      "Masa Aktif 90 Hari",
      "Semua Fitur Professional",
      "AI-Assisted CV Improvement",
      "Perbandingan Hasil Antar Versi",
      "Laporan Analisis Dapat Diunduh",
      "Prioritas Pemrosesan",
    ],
  },
];

const ABOUT_BENEFITS = [
  {
    title: "Evaluasi Menyeluruh",
    icon: FileCheck2,
  },
  {
    title: "Skor Profesional",
    icon: BarChart3,
  },
  {
    title: "Rekomendasi Perbaikan",
    icon: Lightbulb,
  },
  {
    title: "Sesuai Target Karier",
    icon: Target,
  },
];

const WORKFLOW_STEPS = [
  {
    num: "1",
    title: "1. Upload CV",
    description: "Unggah dokumen CV kamu dalam format PDF, DOC, atau DOCX.",
    icon: UploadCloud,
  },
  {
    num: "2",
    title: "2. Pilih Target Posisi",
    description: "Tentukan bidang atau posisi karier yang sedang kamu tuju.",
    icon: Briefcase,
  },
  {
    num: "3",
    title: "3. Analisis AI",
    description: "AI mengevaluasi struktur, kelengkapan, dan relevansi CV secara otomatis.",
    icon: Sparkles,
  },
  {
    num: "4",
    title: "4. Lihat Hasil & Rekomendasi",
    description: "Terima CV Score, insight evaluasi, dan saran perbaikan yang terarah.",
    icon: Award,
  },
];

const COMPARISON_ROWS = [
  {
    feature: "Kuota Review CV",
    starter: "2x Review",
    professional: "5x Review",
    ultimate: "Unlimited (Fair-Use)",
  },
  {
    feature: "Masa Aktif Subscription",
    starter: "30 Hari",
    professional: "60 Hari",
    ultimate: "90 Hari",
  },
  {
    feature: "Analisis Dasar & CV Scoring",
    starter: true,
    professional: true,
    ultimate: true,
  },
  {
    feature: "Evaluasi Struktur & Riwayat Review",
    starter: true,
    professional: true,
    ultimate: true,
  },
  {
    feature: "Analisis Kesesuaian ATS",
    starter: false,
    professional: true,
    ultimate: true,
  },
  {
    feature: "Evaluasi Berdasarkan Target Posisi",
    starter: false,
    professional: true,
    ultimate: true,
  },
  {
    feature: "Analisis Ulang Setelah CV Diperbaiki",
    starter: false,
    professional: true,
    ultimate: true,
  },
  {
    feature: "AI-Assisted CV Improvement",
    starter: false,
    professional: false,
    ultimate: true,
  },
  {
    feature: "Perbandingan Antar Versi & Unduh Laporan",
    starter: false,
    professional: false,
    ultimate: true,
  },
  {
    feature: "Prioritas Pemrosesan",
    starter: false,
    professional: false,
    ultimate: true,
  },
];

const FAQ_ITEMS = [
  {
    id: "cara-kerja",
    question: "Bagaimana cara kerja Review CV AI di BakatKita?",
    answer:
      "Kamu cukup mengunggah file CV, memilih target posisi atau bidang karier, lalu sistem AI menganalisis struktur, keterampilan, dan relevansinya untuk menghasilkan skor serta rekomendasi perbaikan.",
  },
  {
    id: "pemisahan-paket",
    question: "Apakah paket Review CV AI terpisah dari paket Program Belajar?",
    answer:
      "Ya. Review CV AI dan Program Belajar memiliki subscription, masa aktif, kuota, transaksi, dan hak akses yang terpisah. Kamu bisa berlangganan salah satu atau keduanya sekaligus.",
  },
  {
    id: "format-dokumen",
    question: "Format dokumen CV apa saja yang didukung?",
    answer:
      "Layanan dirancang untuk mendukung dokumen CV standar seperti PDF, DOC, dan DOCX agar mudah dianalisis tanpa merusak isi teksnya.",
  },
  {
    id: "kuota-analisis",
    question: "Bagaimana ketentuan kuota analisis pada setiap paket?",
    answer:
      "Paket Starter memberikan 2x kuota review, Professional memberikan 5x kuota review, dan Ultimate memberikan kuota Unlimited dengan kebijakan fair-use.",
  },
  {
    id: "masa-aktif",
    question: "Berapa lama masa aktif masing-masing subscription?",
    answer:
      "Masa aktif berlaku 30 hari untuk Starter, 60 hari untuk Professional, dan 90 hari untuk Ultimate terhitung sejak pembayaran terverifikasi.",
  },
  {
    id: "kuota-habis",
    question: "Apa yang terjadi jika kuota habis sebelum masa aktif berakhir?",
    answer:
      "Kamu tetap dapat melihat riwayat hasil review yang sudah pernah dibuat, dan dapat membeli paket Review CV AI kembali untuk menambah kuota analisis baru.",
  },
  {
    id: "perbedaan-paket",
    question: "Apa perbedaan utama antara Starter, Professional, dan Ultimate?",
    answer:
      "Starter fokus pada evaluasi dasar dan scoring. Professional menambahkan analisis ATS serta evaluasi berbasis target posisi. Ultimate melengkapi dengan AI-assisted improvement, perbandingan versi, unduh laporan, dan prioritas pemrosesan.",
  },
  {
    id: "keamanan-cv",
    question: "Bagaimana keamanan dokumen CV saya?",
    answer:
      "Dokumen CV yang diunggah diproses secara terisolasi untuk akunmu sendiri dan tidak dibagikan ke pengguna lain.",
  },
];

function ComparisonCell({ value }) {
  if (typeof value === "string") {
    return <span className="text-xs font-bold text-public-navy sm:text-sm">{value}</span>;
  }
  if (value) {
    return (
      <span className="mx-auto flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <Check className="h-4 w-4" aria-hidden="true" />
      </span>
    );
  }
  return <span className="text-sm font-semibold text-slate-300">—</span>;
}

export default function ReviewCvLandingView() {
  const [openFaqId, setOpenFaqId] = useState("cara-kerja");
  const [selectedPlan, setSelectedPlan] = useState(null);

  return (
    <main className="bg-gradient-to-b from-[#f0f7ff] via-[#f7fbff] to-white text-public-navy">
      {/* A. HERO BANNER */}
      <div className="mx-auto max-w-[1380px] px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8">
        <section
          aria-labelledby="review-cv-hero-title"
          className="relative overflow-hidden rounded-[26px] border border-white/85 shadow-[0_18px_48px_rgba(14,116,214,0.12)] sm:rounded-[32px]"
          style={{
            background:
              "linear-gradient(108deg, #F5FAFF 0%, #FFFFFF 34%, #DBF0FF 64%, #7AD3FF 86%, #38BDF8 100%)",
          }}
        >
          {/* Decorative Soft Glow & Layered Bottom Waves */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <div
              className="absolute right-[8%] top-[6%] h-[310px] w-[310px] rounded-full blur-3xl sm:h-[360px] sm:w-[360px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(186,230,253,0.7) 0%, rgba(56,189,248,0.26) 52%, transparent 74%)",
              }}
            />

            <svg
              viewBox="0 0 1280 400"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="cvWaveBack" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#93D5FF" stopOpacity="0.18" />
                  <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.52" />
                </linearGradient>
                <linearGradient id="cvWaveFront" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.22" />
                  <stop offset="48%" stopColor="#38BDF8" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#086BFF" stopOpacity="0.68" />
                </linearGradient>
              </defs>

              <path
                d="M 520,400 C 670,342 790,248 960,232 C 1100,218 1190,165 1280,115 L 1280,400 Z"
                fill="url(#cvWaveBack)"
              />
              <path
                d="M 150,400 C 330,362 475,305 645,318 C 815,330 940,375 1105,348 C 1185,335 1235,298 1280,268 L 1280,400 Z"
                fill="url(#cvWaveFront)"
              />
              <path
                d="M 150,400 C 330,362 475,305 645,318 C 815,330 940,375 1105,348 C 1185,335 1235,298 1280,268"
                fill="none"
                stroke="rgba(255, 255, 255, 0.72)"
                strokeWidth="2.2"
              />
            </svg>
          </div>

          <div className="relative z-10 grid items-center gap-6 lg:min-h-[365px] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-4">
            {/* LEFT CONTENT */}
            <div className="px-6 pb-2 pt-7 sm:px-9 sm:pt-9 lg:py-10 lg:pl-12 lg:pr-2">
              <h1
                id="review-cv-hero-title"
                className="text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-[#092B70] sm:text-[36px] lg:text-[40px]"
              >
                <span className="block">Analisis &amp; Tingkatkan Kualitas</span>
                <span className="mt-0.5 block">
                  CV-mu{" "}
                  <span className="relative inline-block pb-2.5">
                    <span
                      className="inline-block bg-clip-text pr-1.5 font-extrabold italic text-transparent"
                      style={{
                        backgroundImage:
                          "linear-gradient(92deg, #0EA5E9 0%, #086BFF 58%, #0755D9 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      dengan AI
                    </span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 200 12"
                      fill="none"
                      className="pointer-events-none absolute -bottom-0.5 left-0 h-[8px] w-[104%] overflow-visible drop-shadow-[0_2px_6px_rgba(56,189,248,0.4)]"
                    >
                      <defs>
                        <linearGradient id="cvHeroUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#086BFF" stopOpacity="0.92" />
                          <stop offset="62%" stopColor="#38BDF8" stopOpacity="0.9" />
                          <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.25" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 2,9 C 58,3 138,2 198,7"
                        stroke="url(#cvHeroUnderline)"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </span>
              </h1>

              <p className="mt-3.5 max-w-[530px] text-[14px] font-normal leading-[1.65] text-[#4A638D] sm:text-[15px]">
                Dapatkan evaluasi menyeluruh, skor profesional, dan rekomendasi perbaikan agar
                CV-mu lebih relevan dengan posisi karier tujuan serta lebih menarik di mata
                rekruter.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <a
                  href="#paket-review-cv"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-[14px] bg-gradient-to-r from-[#0EA5E9] via-[#086BFF] to-[#0055E6] px-6 text-[14px] font-semibold text-white shadow-[0_10px_24px_rgba(8,107,255,0.3)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_14px_28px_rgba(8,107,255,0.38)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
                >
                  Pilihan Paket Berlangganan
                </a>
                <Link
                  href="/review-cv-ai/workspace"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-[14px] border border-[#CFE5FF] bg-white px-6 text-[14px] font-semibold text-[#092B70] shadow-[0_6px_18px_rgba(14,116,214,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-[#7DD3FC] hover:text-[#086BFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
                >
                  Buka Workspace Review CV
                </Link>
              </div>

              <ul className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] font-semibold text-[#092B70] sm:text-[13.5px]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0EA5E9]" aria-hidden="true" />
                  <span>Analisis Cepat</span>
                </li>
                <li aria-hidden="true" className="hidden h-3.5 w-px bg-[#CFE5FF] sm:block" />
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0EA5E9]" aria-hidden="true" />
                  <span>Rekomendasi Terarah</span>
                </li>
                <li aria-hidden="true" className="hidden h-3.5 w-px bg-[#CFE5FF] sm:block" />
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0EA5E9]" aria-hidden="true" />
                  <span>Sesuai Standar Industri</span>
                </li>
              </ul>
            </div>

            {/* RIGHT AVATAR */}
            <div className="relative flex h-[270px] w-full items-end justify-center px-4 sm:h-[320px] lg:h-[365px] lg:justify-end lg:px-0 lg:pr-6">
              <Image
                src="/images/Review_CV_AI/ava-banner.png"
                alt="Avatar BakatKita Review CV AI"
                width={1312}
                height={1199}
                priority
                sizes="(max-width: 1024px) 90vw, 440px"
                className="h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_14px_28px_rgba(9,43,112,0.18)]"
              />
            </div>
          </div>
        </section>
      </div>

      {/* B. TENTANG REVIEW CV AI */}
      <section id="tentang-review-cv" className="scroll-mt-24 py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-6 overflow-hidden rounded-3xl border border-sky-100 bg-white p-6 shadow-[0_10px_30px_rgba(16,43,85,.05)] sm:p-8 lg:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.15fr)] lg:gap-10">
            <div className="relative mx-auto h-[220px] w-full max-w-[380px] sm:h-[260px] lg:h-[280px]">
              <Image
                src="/images/Review_CV_AI/section-01.png"
                alt="Apa Itu Review CV AI BakatKita"
                fill
                sizes="(max-width: 1024px) 100vw, 400px"
                className="object-contain object-center"
              />
            </div>

            <div>
              <span className="inline-flex rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-[#105fbe]">
                Tentang Layanan
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-public-navy sm:text-3xl">
                Apa Itu Review CV AI?
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
                Review CV AI adalah layanan analisis CV berbasis kecerdasan buatan di BakatKita
                yang membantu kamu mengevaluasi kelengkapan struktur, keterampilan, pengalaman,
                dan relevansi CV terhadap posisi pekerjaan yang dituju sesuai standar industri.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {ABOUT_BENEFITS.map(({ title, icon: Icon }) => (
                  <div
                    key={title}
                    className="flex flex-col items-start gap-2 rounded-2xl border border-sky-100 bg-[#f7fbff] p-3.5"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#105fbe] shadow-xs">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="text-xs font-bold leading-4 text-public-navy">{title}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. CARA KERJA REVIEW CV AI */}
      <section className="pb-10 pt-2 sm:pb-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full bg-sky-100 px-3.5 py-1 text-xs font-bold text-[#105fbe]">
              Cara Kerja
            </span>
            <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-public-navy sm:text-3xl">
              Bagaimana Cara Kerjanya?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Prosesnya mudah, terstruktur, dan hasilnya dapat langsung kamu jadikan acuan
              perbaikan CV.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map(({ num, title, description, icon: Icon }) => (
              <article
                key={num}
                className="flex flex-col rounded-2xl border border-sky-100 bg-white p-5 text-center shadow-[0_8px_24px_rgba(16,43,85,.045)]"
              >
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#105fbe]">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-extrabold text-public-navy">{title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-slate-600 sm:text-sm">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* D. PAKET BERLANGGANAN REVIEW CV AI (SHARED PRICING COMPONENT) */}
      <PricingCardsGrid
        sectionId="paket-review-cv"
        eyebrow="Paket Berlangganan"
        title="Pilih Paket Review CV AI Sesuai Kebutuhanmu"
        subtitle="Tingkatkan peluang kariermu dengan paket analisis CV yang fleksibel, kuota terukur, dan terpisah dari langganan Program Belajar."
        plans={REVIEW_CV_PLANS}
        defaultFeaturedId="professional"
        onPlanSelect={(plan) => setSelectedPlan(plan)}
      />

      {/* E. PERBANDINGAN BENEFIT PAKET */}
      <section className="pb-12 pt-2 sm:pb-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-sky-100 bg-white p-5 shadow-[0_10px_30px_rgba(16,43,85,.05)] sm:p-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-extrabold leading-tight text-public-navy sm:text-3xl">
                Bandingkan Benefit Paket
              </h2>
              <p className="mt-2.5 text-sm leading-6 text-slate-600">
                Lihat perbedaan lengkap setiap paket Review CV AI dan pilih yang paling sesuai
                dengan kebutuhan persiapan kariermu.
              </p>
            </div>

            <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="py-3 pr-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Fitur
                      </th>
                      <th className="rounded-tl-xl bg-sky-50/70 px-4 py-3 text-center">
                        <span className="block text-sm font-extrabold text-public-navy">
                          Starter
                        </span>
                        <span className="text-[11px] font-medium text-slate-500">
                          2x Review · 30 Hari
                        </span>
                      </th>
                      <th className="bg-sky-100/70 px-4 py-3 text-center">
                        <span className="block text-sm font-extrabold text-[#105fbe]">
                          Professional
                        </span>
                        <span className="text-[11px] font-medium text-slate-600">
                          5x Review · 60 Hari
                        </span>
                      </th>
                      <th className="rounded-tr-xl bg-teal-50/70 px-4 py-3 text-center">
                        <span className="block text-sm font-extrabold text-teal-800">
                          Ultimate
                        </span>
                        <span className="text-[11px] font-medium text-slate-500">
                          Unlimited · 90 Hari
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {COMPARISON_ROWS.map((row) => (
                      <tr key={row.feature}>
                        <td className="py-3 pr-4 text-xs font-semibold text-slate-700 sm:text-sm">
                          {row.feature}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <ComparisonCell value={row.starter} />
                        </td>
                        <td className="bg-sky-50/35 px-4 py-3 text-center">
                          <ComparisonCell value={row.professional} />
                        </td>
                        <td className="px-4 py-3 text-center">
                          <ComparisonCell value={row.ultimate} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
            </div>
          </div>
        </div>
      </section>

      {/* F. FAQ */}
      <section className="pb-16 pt-2">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full bg-sky-100 px-3.5 py-1 text-xs font-bold text-[#105fbe]">
              FAQ
            </span>
            <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-public-navy sm:text-3xl">
              Pertanyaan yang Sering Diajukan
            </h2>
          </div>

          <div className="mt-8 grid items-start gap-3.5 md:grid-cols-2">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-xs"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId((prev) => (prev === item.id ? null : item.id))}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-bold text-public-navy transition hover:bg-sky-50/50"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#105fbe]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                    aria-hidden={!isOpen}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-slate-100 px-5 py-3.5 text-xs leading-6 text-slate-600 sm:text-sm">
                        {item.answer}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <FloatingSubscriptionCheckoutModal
        mode="cv-review"
        plan={selectedPlan}
        isOpen={Boolean(selectedPlan)}
        onClose={() => setSelectedPlan(null)}
      />
    </main>
  );
}
