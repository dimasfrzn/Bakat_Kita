"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import PricingCardsGrid from "@/components/elearning/pricing-cards-grid";
import FloatingSubscriptionCheckoutModal from "@/components/elearning/floating-subscription-checkout-modal";

const DEFAULT_REVIEW_CV_PLANS = [
  {
    id: "starter",
    duration: "Starter",
    subtitle: "Paket Review CV AI",
    priceTopLabel: "Sekali Bayar",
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
    priceTopLabel: "Sekali Bayar",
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
    priceTopLabel: "Sekali Bayar",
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
    num: "01",
    title: "Evaluasi Menyeluruh",
    desc: "Cek struktur, kelengkapan section, hingga kualitas diksi pengalaman kerja.",
    innerTone: "from-white via-[#F4FAFF] to-[#DFF2FF]",
    badgeTone: "from-[#38BDF8] via-[#0EA5E9] to-[#0284C7]",
    smoke: { primary: "#7DD3FC", secondary: "#0EA5E9" },
  },
  {
    num: "02",
    title: "Skor Profesional & ATS",
    desc: "Ukur kesiapan CV lolos sistem screening otomatis perusahaan secara objektif.",
    innerTone: "from-white via-[#EFF7FF] to-[#D6EBFF]",
    badgeTone: "from-[#38BDF8] via-[#086BFF] to-[#0052D4]",
    smoke: { primary: "#93C5FD", secondary: "#086BFF" },
  },
  {
    num: "03",
    title: "Rekomendasi Konkret",
    desc: "Saran revisi langsung per poin agar dampak pencapaianmu lebih menonjol.",
    innerTone: "from-white via-[#EDF9FF] to-[#D4EEFF]",
    badgeTone: "from-[#00B4F0] via-[#0077E6] to-[#0051B3]",
    smoke: { primary: "#67E8F9", secondary: "#0088FF" },
  },
  {
    num: "04",
    title: "Sesuai Target Karier",
    desc: "Menyelaraskan kata kunci dan keahlian CV dengan peran yang sedang dilamar.",
    innerTone: "from-white via-[#F0F5FF] to-[#D9E7FF]",
    badgeTone: "from-[#3B82F6] via-[#1D4ED8] to-[#003EB3]",
    smoke: { primary: "#93C5FD", secondary: "#1D4ED8" },
  },
];

const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "Upload CV",
    description: "Unggah dokumen CV kamu dalam format PDF, DOC, atau DOCX dengan cepat.",
    icon: UploadCloud,
    cardTone:
      "from-white via-[#F2FAFF] to-[#E1F3FF] border-[#9BD8FF] hover:border-[#38BDF8] hover:shadow-[0_18px_36px_rgba(14,165,233,0.22)]",
    badgeTone: "from-[#38BDF8] to-[#0284C7]",
    smoke: { primary: "#7DD3FC", secondary: "#0EA5E9" },
  },
  {
    num: "02",
    title: "Pilih Target Posisi",
    description: "Tentukan bidang atau jabatan karier yang sedang kamu incar saat ini.",
    icon: Briefcase,
    cardTone:
      "from-white via-[#EEF7FF] to-[#D6ECFF] border-[#7CC4FF] hover:border-[#086BFF] hover:shadow-[0_18px_36px_rgba(8,107,255,0.22)]",
    badgeTone: "from-[#38BDF8] to-[#086BFF]",
    smoke: { primary: "#93C5FD", secondary: "#086BFF" },
  },
  {
    num: "03",
    title: "Analisis AI Instan",
    description: "AI memindai struktur, skor ATS, kata kunci, dan relevansi CV secara otomatis.",
    icon: Sparkles,
    cardTone:
      "from-white via-[#ECFBFF] to-[#D4F3FF] border-[#7CE0FF] hover:border-[#0099FF] hover:shadow-[0_18px_36px_rgba(0,136,255,0.22)]",
    badgeTone: "from-[#06B6D4] to-[#0077E6]",
    smoke: { primary: "#67E8F9", secondary: "#0088FF" },
  },
  {
    num: "04",
    title: "Hasil & Rekomendasi",
    description: "Terima CV Score lengkap, insight evaluasi, dan daftar perbaikan siap pakai.",
    icon: Award,
    cardTone:
      "from-white via-[#EFF5FF] to-[#DCEAFF] border-[#8AB8FF] hover:border-[#1D4ED8] hover:shadow-[0_18px_36px_rgba(29,78,216,0.22)]",
    badgeTone: "from-[#2563EB] to-[#0044CC]",
    smoke: { primary: "#93C5FD", secondary: "#1D4ED8" },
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
    return <span className="text-xs font-extrabold text-[#072B61] sm:text-sm">{value}</span>;
  }
  if (value) {
    return (
      <span className="mx-auto flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80">
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    );
  }
  return <span className="text-sm font-semibold text-slate-300">—</span>;
}

const PLAN_GRADIENTS = [
  "bg-gradient-to-br from-[#3678E8] to-[#8BB8FF]",
  "bg-gradient-to-br from-[#104A9B] to-[#2788E8]",
  "bg-gradient-to-br from-[#079B9B] to-[#55C9C1]",
];

function formatPlanEquivalent(plan) {
  const quotaText =
    plan.quotaLimit && Number(plan.quotaLimit) > 0
      ? `${plan.quotaLimit}x Review CV`
      : "Unlimited (Fair-Use)";
  return `${quotaText} · Masa aktif ${plan.durationDays} hari`;
}

function formatPlanQuotaShort(plan, fallbackText) {
  if (!plan) return fallbackText;
  if (plan.quotaLimit && Number(plan.quotaLimit) > 0) {
    return `${plan.quotaLimit}x Review`;
  }
  return "Unlimited (Fair-Use)";
}

function buildDisplayPlans(initialPlans) {
  if (!Array.isArray(initialPlans) || initialPlans.length === 0) {
    return DEFAULT_REVIEW_CV_PLANS;
  }

  const fallbackBySlug = new Map(DEFAULT_REVIEW_CV_PLANS.map((item) => [item.id, item]));

  return initialPlans.map((plan, index) => {
    const slug = String(plan.slug || plan.id);
    const fallback = fallbackBySlug.get(slug);
    const priceIdr = Number(plan.priceIdr || 0);
    const features =
      Array.isArray(plan.features) && plan.features.length > 0
        ? plan.features
        : fallback?.features || [];

    return {
      id: slug,
      slug,
      duration: plan.name || fallback?.duration || slug,
      durationDays: Number(plan.durationDays || 30),
      quotaLimit: plan.quotaLimit ?? null,
      subtitle: "Paket Review CV AI",
      priceTopLabel: "Sekali Bayar",
      offerPrice: `Rp ${priceIdr.toLocaleString("id-ID")}`,
      effectivePriceIdr: priceIdr,
      equivalent: formatPlanEquivalent(plan),
      featured: Boolean(plan.isFeatured),
      badge: plan.badgeText || null,
      headerGradientClass:
        fallback?.headerGradientClass || PLAN_GRADIENTS[index % PLAN_GRADIENTS.length],
      features,
    };
  });
}

export default function ReviewCvLandingView({ initialPlans = [] }) {
  const [openFaqId, setOpenFaqId] = useState("cara-kerja");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const plans = buildDisplayPlans(initialPlans);
  const starterPlan = plans.find((p) => p.slug === "starter") || plans[0];
  const professionalPlan = plans.find((p) => p.slug === "professional") || plans[1];
  const ultimatePlan = plans.find((p) => p.slug === "ultimate") || plans[2];

  const starterQuota = formatPlanQuotaShort(starterPlan, "2x Review");
  const proQuota = formatPlanQuotaShort(professionalPlan, "5x Review");
  const ultQuota = formatPlanQuotaShort(ultimatePlan, "Unlimited (Fair-Use)");

  const starterDays = starterPlan?.durationDays ? `${starterPlan.durationDays} Hari` : "30 Hari";
  const proDays = professionalPlan?.durationDays ? `${professionalPlan.durationDays} Hari` : "60 Hari";
  const ultDays = ultimatePlan?.durationDays ? `${ultimatePlan.durationDays} Hari` : "90 Hari";

  const dynamicComparisonRows = [
    {
      feature: "Kuota Review CV",
      starter: starterQuota,
      professional: proQuota,
      ultimate: ultQuota,
    },
    {
      feature: "Masa Aktif Subscription",
      starter: starterDays,
      professional: proDays,
      ultimate: ultDays,
    },
    ...COMPARISON_ROWS.slice(2),
  ];

  return (
    <main className="bg-gradient-to-b from-[#eef6ff] via-[#f7fbff] to-white text-public-navy">
      {/* A. HERO BANNER — Sky Blue & Electric Blue + Animated Smoke + Live AI HUD */}
      <div className="mx-auto max-w-[1380px] px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8">
        <section
          aria-labelledby="review-cv-hero-title"
          className="relative overflow-hidden rounded-[28px] border border-white/90 shadow-[0_20px_54px_rgba(8,107,255,0.16)] sm:rounded-[34px]"
          style={{
            background:
              "linear-gradient(108deg, #F5FAFF 0%, #FFFFFF 34%, #DBF0FF 62%, #7AD3FF 85%, #1E88FF 100%)",
          }}
        >
          {/* Animated Smoke Wave + Soft Glow Backdrop */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <div
              className="home-hero-glow absolute right-[8%] top-[6%] h-[320px] w-[320px] rounded-full blur-3xl sm:h-[380px] sm:w-[380px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.78) 0%, rgba(125,211,252,0.42) 48%, transparent 74%)",
              }}
            />

            <svg
              viewBox="0 0 1280 420"
              preserveAspectRatio="none"
              className="home-smoke-drift absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="cvSmokeBack" x1="10%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                  <stop offset="48%" stopColor="#7DD3FC" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="#086BFF" stopOpacity="0.58" />
                </linearGradient>
                <linearGradient id="cvSmokeRibbon" x1="0%" y1="70%" x2="100%" y2="20%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.62" />
                  <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.24" />
                </linearGradient>
                <filter id="cvSmokeBlur" x="-12%" y="-12%" width="124%" height="124%">
                  <feGaussianBlur stdDeviation="18" />
                </filter>
              </defs>
              <path
                d="M 380,420 C 560,315 720,350 920,210 C 1060,115 1175,65 1280,25 L 1280,420 Z"
                fill="url(#cvSmokeBack)"
                filter="url(#cvSmokeBlur)"
              />
              <path
                d="M 240,415 C 460,340 660,375 880,235 C 1020,145 1165,120 1280,82"
                fill="none"
                stroke="url(#cvSmokeRibbon)"
                strokeWidth="32"
                strokeLinecap="round"
                filter="url(#cvSmokeBlur)"
              />
            </svg>
          </div>

          <div className="relative z-10 grid items-end gap-6 lg:min-h-[385px] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-4">
            {/* LEFT CONTENT */}
            <div className="px-6 pb-2 pt-7 sm:px-9 sm:pt-9 lg:py-10 lg:pl-12 lg:pr-2">
              <h1
                id="review-cv-hero-title"
                className="text-[28px] font-extrabold leading-[1.14] tracking-[-0.025em] text-[#072B61] sm:text-[36px] lg:text-[42px]"
              >
                <span className="block">Analisis &amp; Tingkatkan Kualitas</span>
                <span className="mt-0.5 block">
                  CV-mu{" "}
                  <span className="relative inline-block pb-2.5">
                    <span
                      className="home-text-shimmer inline-block bg-clip-text pr-1.5 italic text-transparent"
                      style={{
                        backgroundImage:
                          "linear-gradient(92deg, #00C2FF 0%, #0EA5E9 30%, #086BFF 65%, #00C2FF 100%)",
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
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute -bottom-0.5 left-0 h-[8px] w-full overflow-visible drop-shadow-[0_2px_6px_rgba(56,189,248,0.45)]"
                    >
                      <defs>
                        <linearGradient id="cvHeroUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#086BFF" stopOpacity="0.95" />
                          <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.92" />
                          <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.4" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 2,9 C 58,3 138,2 198,7"
                        stroke="url(#cvHeroUnderline)"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </span>
              </h1>

              <p className="mt-3 max-w-[530px] text-[14px] font-medium leading-[1.65] text-[#284470] sm:text-[15px]">
                Dapatkan evaluasi menyeluruh, skor ATS profesional, dan rekomendasi perbaikan
                konkret agar CV-mu lebih relevan dengan target posisi serta lebih menonjol di mata
                rekruter.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <a
                  href="#paket-review-cv"
                  className="home-cta-primary relative inline-flex min-h-[48px] items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-[#16C8FF] via-[#086BFF] to-[#0052D4] px-7 text-[14px] font-bold text-white shadow-[0_10px_26px_rgba(8,107,255,0.34),inset_0_1px_0_rgba(255,255,255,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
                >
                  <span
                    aria-hidden="true"
                    className="home-cta-shine pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/70 to-transparent"
                  />
                  <span className="relative z-10">Pilihan Paket Berlangganan</span>
                </a>
                <Link
                  href="/review-cv-ai/workspace"
                  className="home-cta-secondary inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#7CC4FF] bg-white/95 px-6 text-[14px] font-bold text-[#072B61] shadow-[0_8px_22px_rgba(14,116,214,0.14)] hover:-translate-y-0.5 hover:border-[#086BFF] hover:text-[#086BFF] hover:shadow-[0_12px_26px_rgba(8,107,255,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
                >
                  Buka Workspace Review CV
                </Link>
              </div>

              {/* 3 Glass Trust Chips */}
              <ul className="mt-6 flex flex-wrap items-center gap-2.5 text-[12px] font-bold text-[#072B61]">
                {["Analisis Instan", "Audit Kesesuaian ATS", "Rekomendasi Siap Pakai"].map((label) => (
                  <li
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/90 bg-white/85 px-3.5 py-1.5 shadow-[0_4px_12px_rgba(14,116,214,0.08)] backdrop-blur-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#086BFF]" aria-hidden="true" />
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* RIGHT AVATAR + FLOATING LIVE AI SCORE HUD */}
            <div className="relative flex h-[290px] w-full items-end justify-center self-end px-4 pt-4 sm:h-[340px] lg:h-[390px] lg:justify-end lg:px-0 lg:pr-8 lg:pt-5">
              {/* Floating ATS Score Micro HUD */}
              <div
                aria-hidden="true"
                className="home-float-b pointer-events-none absolute left-4 top-8 z-20 hidden items-center gap-2.5 rounded-2xl border border-white/95 bg-white/90 px-3.5 py-2.5 shadow-[0_12px_28px_rgba(8,107,255,0.22)] backdrop-blur-md sm:flex lg:left-2 lg:top-12"
              >
                <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#16C8FF] to-[#086BFF] text-xs font-extrabold text-white shadow-sm">
                  94
                </span>
                <div>
                  <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#072B61]">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                    ATS Score Optimal
                  </p>
                  <p className="text-[10.5px] font-semibold text-[#52709B]">Siap Lolos Screening</p>
                </div>
              </div>

              <Image
                src="/images/Review_CV_AI/ava-banner.png"
                alt="Avatar BakatKita Review CV AI"
                width={1312}
                height={1199}
                priority
                sizes="(max-width: 1024px) 90vw, 450px"
                className="-mb-1.5 h-full w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_18px_32px_rgba(4,48,128,0.24)]"
              />
            </div>
          </div>
        </section>
      </div>

      {/* B. TENTANG REVIEW CV AI — Glowing Glass Frame + 2x2 Numbered Cards with Center Sparkle */}
      <section id="tentang-review-cv" className="scroll-mt-24 py-12 sm:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[30px] border border-sky-100/90 bg-gradient-to-b from-white via-[#F7FBFF] to-[#EAF5FF] p-6 shadow-[0_16px_42px_rgba(14,116,214,0.08)] sm:p-9 lg:p-10">
            {/* Soft bottom sky-blue wave accent */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 120"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-20 w-full opacity-75"
            >
              <defs>
                <linearGradient id="aboutCvBottomWave" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.4" />
                  <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.5" />
                </linearGradient>
              </defs>
              <path
                d="M0,55 C240,105 460,15 740,68 C940,105 1090,65 1200,32 L1200,120 L0,120 Z"
                fill="url(#aboutCvBottomWave)"
              />
            </svg>

            <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[minmax(280px,0.78fr)_minmax(0,1.22fr)] lg:gap-10">
              {/* Left: Glowing Sky-Blue Frosted Square Frame */}
              <div className="relative mx-auto flex h-[280px] w-full max-w-[350px] items-center justify-center rounded-[28px] border border-[#8BD5FF] bg-gradient-to-b from-[#EAF6FF] via-white to-[#F2F9FF] p-5 shadow-[0_14px_36px_rgba(14,165,233,0.18),0_0_24px_rgba(125,211,252,0.28),inset_0_2px_0_rgba(255,255,255,0.95)] sm:h-[320px]">
                <div className="relative h-full w-full">
                  <Image
                    src="/images/Review_CV_AI/section-01.png"
                    alt="Apa Itu Review CV AI BakatKita"
                    fill
                    sizes="(max-width: 1024px) 100vw, 360px"
                    className="select-none object-contain object-center"
                  />
                </div>
              </div>

              {/* Right: Clean Heading + Subtle Blue Line + 2x2 Numbered Glass Cards */}
              <div>
                <p className="text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-[#086BFF]">
                  Tentang Layanan
                </p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#072B61] sm:text-[32px]">
                  Apa Itu Review CV AI?
                </h2>
                <div
                  aria-hidden="true"
                  className="mt-2.5 h-[3px] w-56 rounded-full bg-gradient-to-r from-[#086BFF] via-[#38BDF8] to-transparent"
                />
                <p className="mt-3.5 text-[13.5px] font-medium leading-[1.6] text-[#35507A] sm:text-[14.5px]">
                  Layanan audit CV berbasis kecerdasan buatan di BakatKita yang mengevaluasi
                  struktur, keterampilan, pengalaman, dan relevansi CV terhadap posisi target secara
                  cepat dan terukur.
                </p>

                {/* 2x2 Numbered Cards with Central 4-Point Glowing Star */}
                <div className="relative mt-6 grid gap-4 sm:grid-cols-2">
                  {/* Center Glowing 4-Point Star Connector (Desktop sm+) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 sm:flex"
                  >
                    <svg
                      viewBox="0 0 36 36"
                      className="home-sparkle h-9 w-9 drop-shadow-[0_0_12px_rgba(56,189,248,0.85)]"
                      fill="none"
                    >
                      <defs>
                        <linearGradient id="cvCenterStar" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#7DD3FC" />
                          <stop offset="50%" stopColor="#086BFF" />
                          <stop offset="100%" stopColor="#38BDF8" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M18 2L22 14L34 18L22 22L18 34L14 22L2 18L14 14L18 2Z"
                        fill="url(#cvCenterStar)"
                      />
                      <path
                        d="M18 8L20.2 15.8L28 18L20.2 20.2L18 28L15.8 20.2L8 18L15.8 15.8L18 8Z"
                        fill="#FFFFFF"
                      />
                    </svg>
                  </div>

                  {ABOUT_BENEFITS.map(({ num, title, desc, innerTone, badgeTone, smoke }, idx) => (
                    <div
                      key={num}
                      className="group rounded-[22px] border border-white/95 bg-white/75 p-1.5 shadow-[0_10px_26px_rgba(14,116,214,0.10)] backdrop-blur-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#7CC4FF] hover:shadow-[0_18px_36px_rgba(8,107,255,0.20)]"
                    >
                      <div
                        className={`relative h-full overflow-hidden rounded-[17px] border border-sky-100/90 bg-gradient-to-br p-4 pt-3.5 ${innerTone}`}
                      >
                        {/* Layered Sky Blue & Blue Electric smoke wave — blooms on hover */}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 280 130"
                          preserveAspectRatio="none"
                          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-28 w-full opacity-45 transition-all duration-300 ease-out group-hover:scale-[1.06] group-hover:opacity-100"
                        >
                          <defs>
                            <linearGradient id={`aboutSmokeA-${idx}`} x1="15%" y1="100%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                              <stop offset="48%" stopColor={smoke.primary} stopOpacity="0.45" />
                              <stop offset="100%" stopColor={smoke.secondary} stopOpacity="0.62" />
                            </linearGradient>
                            <filter id={`aboutSmokeBlur-${idx}`} x="-15%" y="-15%" width="130%" height="130%">
                              <feGaussianBlur stdDeviation="7" />
                            </filter>
                          </defs>
                          <path
                            d="M55,0 C115,48 175,10 228,44 C252,60 266,50 285,24 L285,0 Z"
                            fill={`url(#aboutSmokeA-${idx})`}
                            filter={`url(#aboutSmokeBlur-${idx})`}
                          />
                          <path
                            d="M105,0 C158,38 205,12 252,32 C268,38 276,28 285,16"
                            fill="none"
                            stroke="#FFFFFF"
                            strokeOpacity="0.55"
                            strokeWidth="8"
                            strokeLinecap="round"
                            filter={`url(#aboutSmokeBlur-${idx})`}
                          />
                        </svg>

                        {/* Top-left glossy animated numbered corner tab */}
                        <span
                          className={`absolute left-0 top-0 z-10 inline-flex h-8 w-12 items-center justify-center overflow-hidden rounded-br-[18px] bg-gradient-to-r text-[13px] font-extrabold tabular-nums tracking-tight text-white shadow-[0_4px_14px_rgba(8,107,255,0.32),inset_0_1px_0_rgba(255,255,255,0.55)] transition-all duration-300 ease-out group-hover:scale-[1.08] group-hover:shadow-[0_6px_20px_rgba(8,107,255,0.48)] ${badgeTone}`}
                        >
                          <span
                            aria-hidden="true"
                            className="home-cta-shine pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-transparent via-white/75 to-transparent"
                            style={{ animationDelay: `${idx * 0.9}s` }}
                          />
                          <span className="relative z-10">{num}</span>
                        </span>

                        <div className="relative z-10 pl-11">
                          <h3 className="text-[14.5px] font-extrabold leading-snug text-[#072B61] transition-colors duration-200 group-hover:text-[#086BFF]">
                            {title}
                          </h3>
                          <p className="mt-1.5 text-[12px] leading-[1.5] text-[#475F84]">{desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. CARA KERJA REVIEW CV AI — Connected 4-Stage Pipeline with Running Light */}
      <section className="pb-12 pt-2 sm:pb-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-[#086BFF]">
              Alur Analisis Otomatis
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#072B61] sm:text-3xl">
              Bagaimana Cara Kerjanya?
            </h2>
            <p className="mt-2 text-sm text-[#4A638D]">
              Empat langkah ringkas dari unggah CV hingga menerima rekomendasi perbaikan terarah.
            </p>
          </div>

          <div className="relative mt-9">
            {/* Horizontal Running-Light Pipeline Beam (Desktop lg+) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-16 top-10 z-0 hidden lg:block"
            >
              <svg viewBox="0 0 900 12" preserveAspectRatio="none" className="h-3 w-full">
                <defs>
                  <linearGradient id="cvPipeBase" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7DD3FC" />
                    <stop offset="50%" stopColor="#086BFF" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>
                <line
                  x1="0"
                  y1="6"
                  x2="900"
                  y2="6"
                  stroke="url(#cvPipeBase)"
                  strokeOpacity="0.35"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <line
                  x1="0"
                  y1="6"
                  x2="900"
                  y2="6"
                  stroke="#38BDF8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="home-connector-beam"
                />
              </svg>
            </div>

            <div className="relative z-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map(({ num, title, description, icon: Icon, cardTone, badgeTone, smoke }, idx) => (
                <article
                  key={num}
                  className={`group relative flex flex-col overflow-hidden rounded-[22px] border bg-gradient-to-br p-5 shadow-[0_6px_20px_rgba(14,116,214,0.08)] transition-all duration-300 ease-out hover:-translate-y-1.5 ${cardTone}`}
                >
                  {/* Subtle top-right smoke wave blooming on hover */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 260 120"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-x-0 top-0 z-0 h-24 w-full opacity-45 transition-all duration-300 group-hover:scale-105 group-hover:opacity-95"
                  >
                    <defs>
                      <linearGradient id={`cvStepSmoke-${idx}`} x1="15%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                        <stop offset="50%" stopColor={smoke.primary} stopOpacity="0.45" />
                        <stop offset="100%" stopColor={smoke.secondary} stopOpacity="0.6" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M60,0 C115,45 170,12 220,42 C242,56 254,48 265,26 L265,0 Z"
                      fill={`url(#cvStepSmoke-${idx})`}
                    />
                  </svg>

                  <div className="relative z-10 flex items-center justify-between">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-[0_6px_16px_rgba(8,107,255,0.28)] transition-transform duration-300 group-hover:scale-105 ${badgeTone}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xl font-black tracking-tight text-[#086BFF]/25 transition-colors duration-300 group-hover:text-[#086BFF]/45">
                      {num}
                    </span>
                  </div>

                  <h3 className="relative z-10 mt-4 text-[15.5px] font-extrabold text-[#072B61]">
                    {title}
                  </h3>
                  <p className="relative z-10 mt-1.5 text-[12.5px] leading-[1.55] text-[#475F84]">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* D. PAKET BERLANGGANAN REVIEW CV AI (SHARED PRICING COMPONENT) */}
      <PricingCardsGrid
        sectionId="paket-review-cv"
        eyebrow="Paket Berlangganan"
        title="Pilih Paket Review CV AI Sesuai Kebutuhanmu"
        subtitle="Tingkatkan peluang kariermu dengan paket analisis CV yang fleksibel, kuota terukur, dan terpisah dari langganan Program Belajar."
        plans={plans}
        defaultFeaturedId="professional"
        onPlanSelect={(plan) => setSelectedPlan(plan)}
      />

      {/* E. PERBANDINGAN BENEFIT PAKET — Spotlight Matrix */}
      <section className="pb-12 pt-2 sm:pb-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[28px] border border-sky-100 bg-white p-5 shadow-[0_14px_38px_rgba(14,116,214,0.07)] sm:p-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-[#086BFF]">
                Transparansi Fitur
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold leading-tight text-[#072B61] sm:text-3xl">
                Bandingkan Benefit Paket
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#4A638D]">
                Lihat perbedaan lengkap setiap paket Review CV AI dan pilih yang paling sesuai
                dengan target kariermu.
              </p>
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="py-3.5 pr-4 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Fitur
                    </th>
                    <th className="rounded-tl-2xl bg-sky-50/70 px-4 py-3.5 text-center">
                      <span className="block text-sm font-extrabold text-[#072B61]">
                        {starterPlan?.duration || "Starter"}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {starterQuota} · {starterDays}
                      </span>
                    </th>
                    <th className="relative border-t-2 border-[#086BFF] bg-gradient-to-b from-[#E5F2FF] to-[#F2F8FF] px-4 py-3.5 text-center">
                      <span className="mb-1 inline-block rounded-full bg-[#086BFF] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                        {professionalPlan?.badge || "Rekomendasi"}
                      </span>
                      <span className="block text-sm font-extrabold text-[#086BFF]">
                        {professionalPlan?.duration || "Professional"}
                      </span>
                      <span className="text-[11px] font-semibold text-[#3E5680]">
                        {proQuota} · {proDays}
                      </span>
                    </th>
                    <th className="rounded-tr-2xl bg-teal-50/75 px-4 py-3.5 text-center">
                      <span className="block text-sm font-extrabold text-teal-800">
                        {ultimatePlan?.duration || "Ultimate"}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {ultQuota === "Unlimited (Fair-Use)" ? "Unlimited" : ultQuota} · {ultDays}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dynamicComparisonRows.map((row) => (
                    <tr
                      key={row.feature}
                      className="transition-colors duration-150 hover:bg-sky-50/55"
                    >
                      <td className="py-3.5 pr-4 text-xs font-semibold text-[#1E355E] sm:text-sm">
                        {row.feature}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <ComparisonCell value={row.starter} />
                      </td>
                      <td className="bg-sky-50/55 px-4 py-3.5 text-center">
                        <ComparisonCell value={row.professional} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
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

      {/* F. CROSS-SELL BRIDGE TO HUMAN CV REVIEW 1-ON-1 */}
      <section className="pb-12 pt-1 sm:pb-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div
            className="relative overflow-hidden rounded-[28px] border border-[#7CE0FF] shadow-[0_16px_40px_rgba(0,119,230,0.14)]"
            style={{
              background:
                "linear-gradient(112deg, #F0FBFF 0%, #FFFFFF 38%, #D2F3FF 68%, #38D9F5 88%, #0077E6 100%)",
            }}
          >
            <div className="relative z-10 grid items-end gap-5 px-6 pt-6 sm:px-9 sm:pt-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:py-0">
              <div className="pb-2 lg:py-8">
                <h2 className="text-xl font-extrabold tracking-tight text-[#072B61] sm:text-2xl">
                  Ingin Bedah CV &amp; Portfolio Secara Privat 1-on-1?
                </h2>
                <p className="mt-2 max-w-xl text-[13.5px] font-medium leading-[1.6] text-[#284470] sm:text-[14.5px]">
                  Kombinasikan hasil skor Review CV AI dengan sesi <strong>Human CV Review</strong>{" "}
                  bersama mentor industri terverifikasi untuk revisi menyeluruh sesuai posisi incaranmu.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link
                    href="/mentoring/human-cv-review"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-gradient-to-r from-[#00B4F0] via-[#0077E6] to-[#0051B3] px-6 text-[13px] font-bold text-white shadow-[0_8px_20px_rgba(0,119,230,0.3)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105"
                  >
                    Lihat Layanan Human CV Review
                  </Link>
                  <Link
                    href="/mentoring"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-sky-200 bg-white/95 px-5 text-[13px] font-bold text-[#072B61] transition duration-200 hover:-translate-y-0.5 hover:border-[#38BDF8] hover:text-[#086BFF]"
                  >
                    Semua Layanan Mentoring
                  </Link>
                </div>
              </div>

              <div className="relative flex h-[215px] w-full items-end justify-center pt-4 sm:h-[235px] lg:h-[260px] lg:justify-end lg:pt-4">
                <Image
                  src="/images/mentoring/pricing-human-cv-review.png"
                  alt="Mentor Human CV Review BakatKita"
                  width={340}
                  height={340}
                  sizes="260px"
                  className="h-full w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_12px_22px_rgba(7,43,97,0.2)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* G. FAQ — Clean 2-Column Electric-Blue Accordion */}
      <section className="pb-16 pt-2">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-[#086BFF]">
              Pusat Bantuan
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#072B61] sm:text-3xl">
              Pertanyaan yang Sering Diajukan
            </h2>
          </div>

          <div className="mt-8 grid items-start gap-3.5 md:grid-cols-2">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className={`overflow-hidden rounded-2xl border transition-all duration-200 ${isOpen
                    ? "border-[#38BDF8] bg-[#F7FBFF] shadow-[0_10px_24px_rgba(8,107,255,0.12)]"
                    : "border-sky-100 bg-white shadow-xs hover:border-sky-200"
                    }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId((prev) => (prev === item.id ? null : item.id))}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-bold text-[#072B61] transition hover:text-[#086BFF]"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 text-[#086BFF]" : "text-slate-400"
                        }`}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows] duration-200 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    aria-hidden={!isOpen}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-sky-100/90 px-5 py-3.5 text-xs leading-6 text-[#415B84] sm:text-sm">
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
