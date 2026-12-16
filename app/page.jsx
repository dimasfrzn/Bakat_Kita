import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import {
  BadgeCheck,
  BookOpen,
  ClipboardCheck,
  FileSearch,
  GraduationCap,
  Layers,
  Quote,
  ShieldCheck,
  Star,
  Target,
  UserCheck,
  Users,
} from "lucide-react";
import PublicSiteLayout from "@/components/landing-page/public-site-layout";
import { HeroVisual, HomeMotionProvider, Reveal } from "@/components/home/home-motion";
import HomeCareerExplorer from "@/components/home/home-career-explorer";
import HomeCareerBoostTabs from "@/components/home/home-career-boost-tabs";
import HomeFaq from "@/components/home/home-faq";
import HomeStatsStripClient from "@/components/home/home-stats-strip-client";
import { requireUser } from "@/lib/auth/require-user";
import {
  getHomepagePlatformStats,
  listHomepageCareerLearningExplorer,
  listHomepageTestimonials,
} from "@/lib/home/homepage-service";
import {
  listMentoringCategories,
  listVerifiedMentoringMentors,
} from "@/lib/mentoring/mentoring-config-service";

export const metadata = {
  title: "BakatKita — Platform Pengembangan Karier Terpadu",
  description:
    "Platform terpadu dari eksplorasi minat RIASEC, peta karier, belajar terstruktur dengan Final Project, Review CV AI, hingga Mentoring 1-on-1.",
};

const PRIMARY_CTA =
  "home-cta-primary inline-flex min-h-12 items-center justify-center rounded-[14px] bg-gradient-to-r from-[#086BFF] to-[#0055E6] px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(8,107,255,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal";
const SECONDARY_CTA =
  "home-cta-secondary inline-flex min-h-12 items-center justify-center rounded-[14px] border border-[#DCEEFF] bg-white px-6 text-sm font-bold text-[#092B70] shadow-[0_6px_18px_rgba(14,116,214,0.08)] hover:border-[#7DD3FC] hover:bg-sky-50/70 hover:text-[#086BFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal";

const TRUST_HIGHLIGHTS = [
  {
    label: "Tes Minat RIASEC",
    shortTop: "Tes Minat",
    shortBottom: "RIASEC",
    href: "/career-discovery",
    icon: ClipboardCheck,
    hangClass: "lg:mt-1 lg:rotate-[4.5deg]",
    swayDelay: "0s",
  },
  {
    label: "Career Path & Skill Target",
    shortTop: "Career Path",
    shortBottom: "& Skill Target",
    href: "/career-paths",
    icon: Target,
    hangClass: "lg:mt-4 lg:rotate-[2deg]",
    swayDelay: "-1.1s",
  },
  {
    label: "Final Project & Sertifikat",
    shortTop: "Final Project",
    shortBottom: "& Sertifikat",
    href: "/program",
    icon: Layers,
    hangClass: "lg:mt-5 lg:rotate-0",
    swayDelay: "-2.2s",
  },
  {
    label: "Review CV AI",
    shortTop: "Review",
    shortBottom: "CV AI",
    href: "/review-cv-ai",
    icon: FileSearch,
    hangClass: "lg:mt-4 lg:-rotate-[2deg]",
    swayDelay: "-3.3s",
  },
  {
    label: "Mentoring 1-on-1",
    shortTop: "Mentoring",
    shortBottom: "1-on-1",
    href: "/mentoring",
    icon: Users,
    hangClass: "lg:mt-1 lg:-rotate-[4.5deg]",
    swayDelay: "-4.4s",
  },
];

const ECOSYSTEM_PILLARS = [
  {
    title: "Career Discovery",
    description:
      "Kenali tipe minat dan potensi dirimu melalui asesmen RIASEC untuk mendapatkan rekomendasi jalur karier dan pemetaan Skill Gap yang akurat.",
    href: "/career-discovery",
    tone: "from-[#EAF6FF] to-[#D5EDFF] border-[#9BD9FF]",
    titleTone: "text-[#1765AD]",
    smokeColors: { primary: "#7DD3FC", secondary: "#38BDF8", highlight: "#FFFFFF" },
    bannerSrc: "/images/career-discovery/ava.png",
    bannerSizeClass: "w-[33%] max-w-[188px] sm:w-[31%] lg:w-[32%]",
    contentSafeClass: "pr-[32%] sm:pr-[30%] lg:pr-[31%]",
    linkLabel: "Mulai tes minat",
    spanClass: "lg:col-span-3",
  },
  {
    title: "Program Belajar & Sertifikat",
    description:
      "Belajar terstruktur lewat materi bertahap, quiz, dan Final Project yang dievaluasi langsung oleh mentor menggunakan rubrik hingga meraih sertifikat terverifikasi.",
    href: "/program",
    tone: "from-[#FFF9E9] to-[#FFF0C9] border-[#F5DEA0]",
    titleTone: "text-[#172F50]",
    smokeColors: { primary: "#FDE68A", secondary: "#FCD34D", highlight: "#FFFFFF" },
    bannerSrc: "/images/BA/daftar.png",
    bannerSizeClass: "w-[30%] max-w-[172px] sm:w-[28%] lg:w-[29%]",
    contentSafeClass: "pr-[29%] sm:pr-[27%] lg:pr-[28%]",
    linkLabel: "Jelajahi program",
    spanClass: "lg:col-span-3",
  },
  {
    title: "Career Path",
    description:
      "Temukan peta profesi lengkap beserta Core Skills dan Support Skills yang dibutuhkan industri.",
    href: "/career-paths",
    tone: "from-[#F4F0FF] to-[#E8E1FF] border-[#CFC1FF]",
    titleTone: "text-[#172F50]",
    smokeColors: { primary: "#DDD6FE", secondary: "#C4B5FD", highlight: "#FFFFFF" },
    bannerSrc: "/images/BA/login.png",
    bannerSizeClass: "w-[37%] max-w-[148px] sm:w-[35%] lg:w-[38%]",
    contentSafeClass: "pr-[36%] sm:pr-[34%] lg:pr-[36%]",
    linkLabel: "Lihat peta karier",
    spanClass: "lg:col-span-2",
  },
  {
    title: "Review CV AI",
    description:
      "Analisis CV otomatis untuk skor profesional, kesesuaian ATS, dan rekomendasi perbaikan terarah.",
    href: "/review-cv-ai",
    tone: "from-[#E9FAFA] to-[#D5F4F1] border-[#A5E9E2]",
    titleTone: "text-[#172F50]",
    smokeColors: { primary: "#99F6E4", secondary: "#5EEAD4", highlight: "#FFFFFF" },
    bannerSrc: "/images/Review_CV_AI/ava-banner.png",
    bannerSizeClass: "w-[39%] max-w-[158px] sm:w-[37%] lg:w-[40%]",
    contentSafeClass: "pr-[38%] sm:pr-[36%] lg:pr-[38%]",
    linkLabel: "Pelajari layanan",
    spanClass: "lg:col-span-2",
  },
  {
    title: "Mentoring 1-on-1",
    description:
      "Konsultasi karier, review proyek, bedah CV oleh mentor manusia, hingga simulasi wawancara bersama praktisi terverifikasi.",
    href: "/mentoring",
    tone: "from-[#EAF9F0] to-[#D4F2E1] border-[#A9E5C5]",
    titleTone: "text-[#172F50]",
    smokeColors: { primary: "#A7F3D0", secondary: "#6EE7B7", highlight: "#FFFFFF" },
    bannerSrc: "/images/mentoring/avatar-banner.png",
    bannerSizeClass: "w-[39%] max-w-[158px] sm:w-[37%] lg:w-[40%]",
    contentSafeClass: "pr-[38%] sm:pr-[36%] lg:pr-[38%]",
    linkLabel: "Pilih sesi mentoring",
    spanClass: "lg:col-span-2",
  },
];

const JOURNEY_STEPS = [
  {
    num: "01",
    title: "Temukan Minat",
    ctaLabel: "Mulai Tes Minat",
    href: "/career-discovery",
    avatarSrc: "/images/mentoring/pricing-career-consultation.png",
    orbOffsetClass: "lg:mt-[12px]",
    orbTone: "from-[#38BDF8] to-[#0284C7]",
    cardTone:
      "from-white via-[#F3FAFF] to-[#E0F2FE] border-[#9BD8FF] hover:border-[#38BDF8] hover:shadow-[0_18px_36px_rgba(14,165,233,0.22)]",
    smoke: { primary: "#7DD3FC", secondary: "#0EA5E9" },
  },
  {
    num: "02",
    title: "Petakan Skill",
    ctaLabel: "Lihat Career Path",
    href: "/career-paths",
    avatarSrc: "/images/journey/journey-02-petakan-skill.png",
    orbOffsetClass: "lg:mt-[60px]",
    orbTone: "from-[#38BDF8] to-[#086BFF]",
    cardTone:
      "from-white via-[#EFF7FF] to-[#D6EBFF] border-[#7CC4FF] hover:border-[#086BFF] hover:shadow-[0_18px_36px_rgba(8,107,255,0.22)]",
    smoke: { primary: "#93C5FD", secondary: "#086BFF" },
  },
  {
    num: "03",
    title: "Belajar & Final Project",
    ctaLabel: "Jelajahi Program",
    href: "/program",
    avatarSrc: "/images/mentoring/pricing-project-mentoring.png",
    orbOffsetClass: "lg:mt-[12px]",
    orbTone: "from-[#0EA5E9] to-[#0077E6]",
    cardTone:
      "from-white via-[#ECFBFF] to-[#D4F3FF] border-[#7CE0FF] hover:border-[#0099FF] hover:shadow-[0_18px_36px_rgba(0,136,255,0.22)]",
    smoke: { primary: "#67E8F9", secondary: "#0088FF" },
  },
  {
    num: "04",
    title: "Raih Sertifikat",
    ctaLabel: "Lihat Program",
    href: "/program",
    avatarSrc: "/images/journey/journey-04-raih-sertifikat.png",
    orbOffsetClass: "lg:mt-[60px]",
    orbTone: "from-[#3B82F6] to-[#1D4ED8]",
    cardTone:
      "from-white via-[#EFF5FF] to-[#DBE8FF] border-[#8AB8FF] hover:border-[#2563EB] hover:shadow-[0_18px_36px_rgba(37,99,235,0.22)]",
    smoke: { primary: "#93C5FD", secondary: "#2563EB" },
  },
  {
    num: "05",
    title: "Siap Melamar Kerja",
    ctaLabel: "Mulai Persiapan",
    href: "/mentoring",
    avatarSrc: "/images/mentoring/pricing-interview-prep.png",
    orbOffsetClass: "lg:mt-[12px]",
    orbTone: "from-[#4F46E5] to-[#1D4ED8]",
    cardTone:
      "from-white via-[#F1F3FF] to-[#DCE3FF] border-[#9BB0FF] hover:border-[#4F46E5] hover:shadow-[0_18px_36px_rgba(79,70,229,0.22)]",
    smoke: { primary: "#A5B4FC", secondary: "#4F46E5" },
  },
];

const FAQ_ITEMS = [
  {
    id: "career-discovery",
    question: "Bagaimana cara kerja Career Discovery dan hubungannya dengan Career Path?",
    answer:
      "Career Discovery berisi tes minat berbasis RIASEC. Hasil tes memetakan tipe minatmu ke Career Path yang paling relevan, lengkap dengan Core Skills dan Support Skills yang perlu dikuasai, serta rekomendasi program belajar untuk mulai mengembangkannya.",
  },
  {
    id: "purchase-vs-subscription",
    question: "Apa perbedaan pembelian program satuan dan langganan?",
    answer:
      "Pembelian program satuan memberikan akses ke satu program yang kamu pilih. Langganan memberikan akses ke seluruh program aktif di katalog selama masa aktif paket. Selama langganan aktif, kamu tidak perlu membeli program satuan.",
  },
  {
    id: "final-project",
    question: "Apakah ada Final Project dan bagaimana proses penilaiannya?",
    answer:
      "Ya. Program yang dilengkapi proyek akhir meminta peserta mengumpulkan Final Project sesuai brief. Pengumpulan proyek dievaluasi langsung oleh mentor menggunakan rubrik penilaian terstruktur, disertai catatan masukan yang dapat dilihat di area belajar.",
  },
  {
    id: "certificate",
    question: "Apa syarat kelulusan dan bagaimana cara klaim sertifikat?",
    answer:
      "Selesaikan seluruh tahap dan materi program, lalu lulus seluruh quiz. Setelah itu kamu dapat mengklaim sertifikat dari My Learning dengan mengisi nama pada sertifikat serta memberikan rating dan ulasan program.",
  },
  {
    id: "certificate-verification",
    question: "Apakah sertifikat BakatKita dapat diverifikasi?",
    answer:
      "Ya. Setiap sertifikat PDF memiliki tautan verifikasi publik sehingga rekruter atau pihak lain dapat memastikan keaslian sertifikat yang kamu miliki.",
  },
  {
    id: "review-cv",
    question: "Bagaimana cara kerja Review CV AI dan paket berlangganannya?",
    answer:
      "Kamu mengunggah CV dan memilih target posisi, lalu AI menganalisis struktur, keterampilan, dan relevansinya untuk menghasilkan skor serta rekomendasi perbaikan. Tersedia paket Starter (2x review, 30 hari), Professional (5x review, 60 hari), dan Ultimate (unlimited, 90 hari) yang terpisah dari langganan Program Belajar.",
  },
  {
    id: "mentoring-1on1",
    question: "Bagaimana cara kerja Mentoring 1-on-1 dan siapa mentornya?",
    answer:
      "Mentoring 1-on-1 adalah sesi bimbingan privat bersama mentor praktisi yang telah berstatus terverifikasi di BakatKita. Kamu memilih kategori layanan (konsultasi karier, review proyek, bedah CV manusia, atau persiapan interview), memilih mentor dan jadwal WIB secara real-time, lalu mengikuti sesi live dengan catatan hasil tertulis dari mentor.",
  },
  {
    id: "my-learning",
    question: "Di mana saya dapat memantau progres belajar dan jadwal mentoring?",
    answer:
      "Seluruh program yang kamu ikuti, progres tahap, materi, quiz, Final Project, sertifikat, hingga jadwal Sesi Mentoring Saya dapat dipantau melalui dashboard akun setelah kamu masuk ke BakatKita.",
  },
];

function SectionHeading({ title, description }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-public-navy sm:text-[2rem]">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
          {description}
        </p>
      )}
    </div>
  );
}

function DataNotice({ children }) {
  return (
    <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-dashed border-sky-200 bg-white px-6 py-6 text-center text-sm leading-6 text-slate-600">
      {children}
    </div>
  );
}

function ExplorerSkeleton() {
  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-wrap justify-center gap-2.5">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-11 w-40 animate-pulse rounded-full bg-white" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-96 animate-pulse rounded-[28px] border border-slate-200 bg-white" />
        <div className="h-96 animate-pulse rounded-[28px] border border-slate-200 bg-white" />
      </div>
    </div>
  );
}

function CardGridSkeleton({ count = 3, height = "h-64" }) {
  return (
    <div className="mt-9 grid gap-5 md:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={`${height} animate-pulse rounded-3xl border border-slate-200 bg-white`} />
      ))}
    </div>
  );
}

function getInitials(label) {
  const words = String(label || "")
    .replace(/[^\p{L}\s]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return "PB";
  return words
    .slice(0, 2)
    .map((word) => Array.from(word)[0].toUpperCase())
    .join("");
}

/* ---------- SECTION 01B: Live Platform Stats Strip (100% Real DB, anti-double-counting) ---------- */
async function PlatformStatsStrip() {
  await connection();
  let stats = null;
  try {
    stats = await getHomepagePlatformStats();
  } catch (error) {
    console.error("[home.stats] failed", error?.code || error?.name || "Error");
    return null;
  }

  if (!stats) return null;

  const metrics = [
    {
      key: "programs",
      value: stats.activePrograms,
      label: "Program Belajar Aktif",
    },
    {
      key: "paths",
      value: stats.careerPathCount,
      label: "Bidang Career Path",
    },
    {
      key: "participants",
      value: stats.uniqueParticipants,
      label: "Peserta Aktif & Lulus",
    },
    {
      key: "mentors",
      value: stats.verifiedMentors,
      label: "Mentor Terverifikasi",
    },
  ].filter((item) => Number(item.value) > 0);

  if (!metrics.length) return null;

  return <HomeStatsStripClient metrics={metrics} />;
}

/* ---------- SECTION 03: Interactive Career & Learning Explorer (Real DB) ---------- */
async function CareerLearningExplorerSection() {
  await connection();
  let items = [];
  let loadError = false;
  try {
    items = await listHomepageCareerLearningExplorer(3);
  } catch (error) {
    loadError = true;
    console.error("[home.explorer] failed", error?.code || error?.name || "Error");
  }

  if (loadError) {
    return (
      <DataNotice>
        <p>Data bidang karier dan program belajar belum dapat dimuat saat ini. Silakan muat ulang beberapa saat lagi.</p>
        <div className="mt-4 flex justify-center">
          <Link href="/program" className={SECONDARY_CTA}>
            Buka Halaman Program
          </Link>
        </div>
      </DataNotice>
    );
  }

  if (!items.length) {
    return <DataNotice>Bidang karier dan program belajar aktif belum tersedia saat ini.</DataNotice>;
  }

  return <HomeCareerExplorer items={items} />;
}

/* ---------- SECTION 04: Dual Spotlight — Review CV AI & Mentoring 1-on-1 (Real DB) ---------- */
async function CareerBoostSection() {
  await connection();
  let mentoringCategories = [];
  let verifiedMentorCount = 0;
  let mentoringError = false;

  try {
    const [categories, mentors] = await Promise.all([
      listMentoringCategories({ activeOnly: true }),
      listVerifiedMentoringMentors(),
    ]);
    mentoringCategories = categories;
    verifiedMentorCount = mentors.length;
  } catch (error) {
    mentoringError = true;
    console.error("[home.mentoring] failed", error?.code || error?.name || "Error");
  }

  return (
    <HomeCareerBoostTabs
      mentoringCategories={mentoringCategories}
      verifiedMentorCount={verifiedMentorCount}
      mentoringError={mentoringError}
    />
  );
}

/* ---------- SECTION 06: Testimoni Peserta & Fallback Sertifikat Terverifikasi ---------- */
async function TestimonialsGrid() {
  await connection();
  let testimonials = [];
  let loadError = false;
  try {
    testimonials = await listHomepageTestimonials(12);
  } catch (error) {
    loadError = true;
    console.error("[home.testimonials] failed", error?.code || error?.name || "Error");
  }

  if (loadError) {
    return (
      <DataNotice>
        Testimoni peserta belum dapat dimuat saat ini. Silakan coba beberapa saat lagi.
      </DataNotice>
    );
  }

  if (!testimonials.length) {
    return (
      <div className="mx-auto mt-9 grid max-w-5xl items-center gap-6 rounded-[28px] border border-sky-100 bg-white p-6 shadow-[0_12px_32px_rgba(16,43,85,0.06)] md:grid-cols-[0.95fr_1.05fr] sm:p-8">
        <div className="relative mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-[#f4f9ff] p-3">
          <Image
            src="/images/certificated/sertif.png"
            alt="Contoh tampilan Sertifikat Terverifikasi BakatKita"
            width={1024}
            height={724}
            sizes="(max-width: 767px) 88vw, 380px"
            className="h-auto w-full rounded-xl object-contain"
          />
        </div>
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Sertifikat Terverifikasi Publik
          </span>
          <h3 className="mt-3 text-xl font-extrabold leading-snug text-public-navy sm:text-2xl">
            Setiap Kelulusan Program Dilengkapi Sertifikat yang Dapat Diverifikasi
          </h3>
          <p className="mt-2.5 text-sm leading-6 text-slate-600">
            Testimoni di halaman ini hanya menampilkan ulasan asli dari peserta yang telah menyelesaikan seluruh materi, lulus quiz, dan mengklaim sertifikat resmi BakatKita.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/program" className={PRIMARY_CTA}>
              Mulai Program Pertamamu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Ensure enough items per half-track for a seamless infinite loop even on ultra-wide screens
  const baseTrack = [];
  while (baseTrack.length < Math.max(4, testimonials.length)) {
    baseTrack.push(...testimonials);
  }

  const cardThemes = [
    {
      card: "border-[#9BD8FF] from-white via-[#F4FAFF] to-[#E1F3FF] hover:border-[#38BDF8] hover:shadow-[0_18px_36px_rgba(14,165,233,0.20)]",
      avatar: "from-[#38BDF8] to-[#0284C7]",
      smoke: { primary: "#7DD3FC", secondary: "#0EA5E9" },
    },
    {
      card: "border-[#7CC4FF] from-white via-[#EFF7FF] to-[#D6EBFF] hover:border-[#086BFF] hover:shadow-[0_18px_36px_rgba(8,107,255,0.20)]",
      avatar: "from-[#38BDF8] to-[#086BFF]",
      smoke: { primary: "#93C5FD", secondary: "#086BFF" },
    },
    {
      card: "border-[#7CE0FF] from-white via-[#ECFBFF] to-[#D4F3FF] hover:border-[#0099FF] hover:shadow-[0_18px_36px_rgba(0,136,255,0.20)]",
      avatar: "from-[#06B6D4] to-[#0077E6]",
      smoke: { primary: "#67E8F9", secondary: "#0088FF" },
    },
  ];

  const renderCard = (item, idx, copyKey) => {
    const theme = cardThemes[idx % cardThemes.length];
    return (
      <figure
        key={`${copyKey}-${item.id}-${idx}`}
        className={`group relative flex w-[320px] shrink-0 flex-col overflow-hidden rounded-[24px] border bg-gradient-to-br p-5 shadow-[0_8px_24px_rgba(14,116,214,0.08)] transition-all duration-300 ease-out hover:-translate-y-1 sm:w-[375px] sm:p-6 ${theme.card}`}
      >
        {/* Subtle top-right smoke wave blooming on hover */}
        <svg
          aria-hidden="true"
          viewBox="0 0 280 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-24 w-full opacity-40 transition-all duration-300 ease-out group-hover:scale-[1.06] group-hover:opacity-95"
        >
          <defs>
            <linearGradient id={`testimoniSmoke-${copyKey}-${idx}`} x1="15%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="48%" stopColor={theme.smoke.primary} stopOpacity="0.42" />
              <stop offset="100%" stopColor={theme.smoke.secondary} stopOpacity="0.58" />
            </linearGradient>
          </defs>
          <path
            d="M55,0 C115,44 172,10 226,40 C248,54 264,46 285,20 L285,0 Z"
            fill={`url(#testimoniSmoke-${copyKey}-${idx})`}
          />
        </svg>

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex gap-0.5" role="img" aria-label={`Rating ${item.rating} dari 5`}>
            {Array.from({ length: 5 }, (_, starIndex) => (
              <Star
                key={starIndex}
                aria-hidden="true"
                className={`h-4 w-4 ${starIndex < item.rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`}
              />
            ))}
          </div>
          <Quote className="h-6 w-6 text-[#38BDF8]/55 transition-colors duration-300 group-hover:text-[#086BFF]/70" aria-hidden="true" />
        </div>

        <blockquote className="relative z-10 mt-3.5 flex-1 text-[13.5px] font-medium leading-[1.6] text-[#173566] [overflow-wrap:anywhere] sm:text-sm">
          “{item.comment}”
        </blockquote>

        <figcaption className="relative z-10 mt-4 flex items-center gap-3 border-t border-sky-200/70 pt-3.5">
          {item.avatarUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={item.avatarUrl}
              alt={item.reviewerLabel}
              className="h-10 w-10 shrink-0 rounded-full object-cover shadow-[0_4px_12px_rgba(8,107,255,0.28)] ring-2 ring-white"
            />
          ) : (
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-extrabold text-white shadow-[0_4px_12px_rgba(8,107,255,0.28)] ring-2 ring-white ${theme.avatar}`}
            >
              {getInitials(item.reviewerLabel)}
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13.5px] font-extrabold text-[#072B61]">
              {item.reviewerLabel}
            </span>
            <span className="block truncate text-[11.5px] font-medium text-[#52709B]">
              {item.programTitle}
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200/90 bg-emerald-50/95 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Lulus &amp; Bersertifikat
          </span>
        </figcaption>
      </figure>
    );
  };

  return (
    <div className="testimoni-marquee-wrap relative mt-9 overflow-hidden py-2">
      {/* Soft left & right edge fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-10 bg-gradient-to-r from-[#f4f9ff] to-transparent sm:w-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-20 w-10 bg-gradient-to-l from-[#f4f9ff] to-transparent sm:w-20"
      />

      <div className="testimoni-marquee-track flex w-max gap-5">
        <div className="flex shrink-0 gap-5">
          {baseTrack.map((item, idx) => renderCard(item, idx, "a"))}
        </div>
        <div className="flex shrink-0 gap-5" aria-hidden="true">
          {baseTrack.map((item, idx) => renderCard(item, idx, "b"))}
        </div>
      </div>
    </div>
  );
}

/* ---------- SECTION 08: Closing CTA Sadar-Login (Guest / USER / MENTOR / ADMIN) ---------- */
function ClosingCtaButtons({ role = null }) {
  let primaryHref = "/career-discovery";
  let primaryLabel = "Mulai Career Discovery";
  let secondaryHref = "/register";
  let secondaryLabel = "Daftar Akun Gratis";

  if (role === "USER") {
    primaryHref = "/dashboard";
    primaryLabel = "Lanjutkan di My Learning";
    secondaryHref = "/program";
    secondaryLabel = "Jelajahi Program";
  } else if (role === "MENTOR") {
    primaryHref = "/mentor";
    primaryLabel = "Buka Area Mentor";
    secondaryHref = "/program";
    secondaryLabel = "Jelajahi Program";
  } else if (role === "ADMIN") {
    primaryHref = "/admin";
    primaryLabel = "Buka Area Admin";
    secondaryHref = "/program";
    secondaryLabel = "Jelajahi Program";
  }

  return (
    <div className="mt-7 flex flex-col justify-center gap-3.5 sm:flex-row">
      <Link
        href={primaryHref}
        className="home-cta-primary relative inline-flex min-h-[46px] items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-[#0EA5E9] via-[#086BFF] to-[#0052D4] px-7 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(8,107,255,0.36),inset_0_1px_0_rgba(255,255,255,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
      >
        <span
          aria-hidden="true"
          className="home-cta-shine pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/75 to-transparent"
        />
        <span className="relative z-10">{primaryLabel}</span>
      </Link>
      <Link
        href={secondaryHref}
        className="home-cta-secondary inline-flex min-h-[46px] items-center justify-center rounded-full border border-white/90 bg-white/92 px-7 text-sm font-bold text-[#072B61] shadow-[0_8px_22px_rgba(8,107,255,0.16)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#086BFF] hover:bg-white hover:text-[#086BFF] hover:shadow-[0_12px_26px_rgba(8,107,255,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
      >
        {secondaryLabel}
      </Link>
    </div>
  );
}

async function ClosingCtaActions() {
  let role = null;
  try {
    const auth = await requireUser();
    const userRole = auth?.user?.userId ? String(auth.user.role || "").toUpperCase() : null;
    if (userRole === "USER" || userRole === "MENTOR" || userRole === "ADMIN") {
      role = userRole;
    }
  } catch {
    role = null;
  }

  return <ClosingCtaButtons role={role} />;
}

export default function Home() {
  return (
    <PublicSiteLayout>
      <HomeMotionProvider>
        <main id="top" className="public-page overflow-hidden bg-[#f4f9ff]">
          {/* SECTION 01 — HERO ROUNDED FLOATING BANNER + LIVE STATS */}
          <section className="pb-10 pt-4 sm:pb-12 sm:pt-6">
            <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
              <div
                className="relative isolate overflow-hidden rounded-[26px] border border-white/85 shadow-[0_22px_56px_rgba(14,116,214,0.16)] sm:rounded-[34px]"
                style={{
                  background:
                    "linear-gradient(108deg, #FFFFFF 0%, #F4FAFF 28%, #D8F1FF 52%, #59C4FF 74%, #117CF6 90%, #034CD4 100%)",
                }}
              >
                {/* Decorative Layered Waves, Ambient Glow & Four-Pointed Sparkles */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                  {/* Soft ambient sky glow behind left-center */}
                  <div
                    className="home-bg-glow absolute left-[34%] top-[-8%] h-[320px] w-[360px] rounded-full blur-3xl sm:h-[420px] sm:w-[460px]"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(255,255,255,0.88) 0%, rgba(186,230,253,0.45) 52%, transparent 76%)",
                    }}
                  />

                  <svg
                    viewBox="0 0 1440 560"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-full w-full"
                  >
                    <defs>
                      <linearGradient id="heroSkySweep" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#E0F4FF" stopOpacity="0.18" />
                        <stop offset="48%" stopColor="#7DD3FC" stopOpacity="0.38" />
                        <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.58" />
                      </linearGradient>
                      <linearGradient id="heroRoyalBand" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.25" />
                        <stop offset="50%" stopColor="#0E7CFF" stopOpacity="0.62" />
                        <stop offset="100%" stopColor="#0246CC" stopOpacity="0.92" />
                      </linearGradient>
                      <linearGradient id="heroRibbonLight" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
                        <stop offset="52%" stopColor="#BAE6FD" stopOpacity="0.52" />
                        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.72" />
                      </linearGradient>
                      <linearGradient id="heroBottomWave" x1="0%" y1="50%" x2="100%" y2="50%">
                        <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.55" />
                        <stop offset="32%" stopColor="#38BDF8" stopOpacity="0.78" />
                        <stop offset="68%" stopColor="#0B7BFF" stopOpacity="0.92" />
                        <stop offset="100%" stopColor="#0248CF" stopOpacity="0.98" />
                      </linearGradient>
                      <linearGradient id="heroWaveEdge" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.2" />
                        <stop offset="38%" stopColor="#E0F7FF" stopOpacity="0.9" />
                        <stop offset="76%" stopColor="#7DD3FC" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.25" />
                      </linearGradient>
                    </defs>

                    {/* Upper sweeping sky arc behind avatar */}
                    <path
                      d="M 620,560 C 700,320 840,120 1090,0 L 1440,0 L 1440,560 Z"
                      fill="url(#heroSkySweep)"
                    />

                    {/* Deep royal blue diagonal sweep on right */}
                    <path
                      d="M 880,560 C 990,360 1160,180 1440,65 L 1440,560 Z"
                      fill="url(#heroRoyalBand)"
                    />

                    {/* Soft luminous highlight ribbon sweeping upper-right */}
                    <path
                      d="M 1020,320 C 1170,225 1310,145 1440,95 L 1440,152 C 1315,202 1185,272 1045,358 Z"
                      fill="url(#heroRibbonLight)"
                    />

                    {/* Bottom sweeping cyan-to-royal wave */}
                    <path
                      d="M 0,492 C 150,536 285,544 455,520 C 610,498 730,495 920,516 C 1110,536 1280,510 1440,446 L 1440,560 L 0,560 Z"
                      fill="url(#heroBottomWave)"
                    />
                    <path
                      d="M 0,492 C 150,536 285,544 455,520 C 610,498 730,495 920,516 C 1110,536 1280,510 1440,446"
                      fill="none"
                      stroke="url(#heroWaveEdge)"
                      strokeWidth="3"
                    />
                  </svg>

                  {/* Soft animated smoke wave bridging center text to right mascot */}
                  <svg
                    viewBox="0 0 1440 560"
                    preserveAspectRatio="none"
                    className="home-smoke-drift pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <defs>
                      <linearGradient id="heroSmokeBridgeA" x1="15%" y1="100%" x2="88%" y2="0%">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                        <stop offset="46%" stopColor="#7DD3FC" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.46" />
                      </linearGradient>
                      <linearGradient id="heroSmokeRibbon" x1="10%" y1="80%" x2="95%" y2="20%">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                        <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.58" />
                        <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.18" />
                      </linearGradient>
                      <filter id="heroSmokeBlur" x="-10%" y="-10%" width="120%" height="120%">
                        <feGaussianBlur stdDeviation="22" />
                      </filter>
                    </defs>
                    <path
                      d="M 320,560 C 520,410 690,465 910,275 C 1070,138 1230,75 1440,20 L 1440,560 Z"
                      fill="url(#heroSmokeBridgeA)"
                      filter="url(#heroSmokeBlur)"
                    />
                    <path
                      d="M 410,545 C 630,395 810,435 1030,245 C 1170,124 1300,98 1440,58"
                      fill="none"
                      stroke="url(#heroSmokeRibbon)"
                      strokeWidth="38"
                      strokeLinecap="round"
                      filter="url(#heroSmokeBlur)"
                    />
                  </svg>

                  {/* Four-pointed white sparkles in sky */}
                  <svg
                    viewBox="0 0 24 24"
                    className="home-sparkle absolute left-[58%] top-[14%] hidden h-6 w-6 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.9)] lg:block"
                    fill="currentColor"
                  >
                    <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4Z" />
                  </svg>
                  <svg
                    viewBox="0 0 24 24"
                    className="home-sparkle absolute left-[44%] top-[34%] hidden h-4 w-4 text-white/90 drop-shadow-[0_0_6px_rgba(125,211,252,0.9)] [animation-delay:-1.6s] lg:block"
                    fill="currentColor"
                  >
                    <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4Z" />
                  </svg>
                </div>

                {/* Main Two-Column Composition */}
                <div className="relative z-10 grid items-center gap-6 px-5 pt-6 sm:px-9 sm:pt-8 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] lg:items-end lg:gap-4 lg:pl-12 lg:pr-6 lg:pt-8">
                  {/* LEFT SIDE: Logo, Italic Headline, Description, Pill CTAs, 5 Connected Feature Cards */}
                  <div className="pb-2 lg:self-center lg:pb-8 lg:pt-1">
                    {/* Official BakatKita Logo */}
                    <div className="inline-flex items-center">
                      <Image
                        src="/images/branding/BakatKita-logo.png"
                        alt="BakatKita"
                        width={2172}
                        height={724}
                        priority
                        className="h-9 w-auto object-contain object-left sm:h-10 lg:h-11"
                      />
                    </div>

                    {/* Expressive Bold Italic Headline (3 exact lines) */}
                    <h1 className="mt-4 text-[1.9rem] font-extrabold italic leading-[1.12] tracking-[-0.025em] text-[#072B61] sm:text-[2.55rem] lg:text-[2.95rem] xl:text-[3.25rem]">
                      <span className="block">Temukan Potensi,</span>
                      <span className="block">Kembangkan Skill,</span>
                      <span className="block">
                        dan{" "}
                        <span className="relative inline-block pb-2.5">
                          <span
                            className="home-text-shimmer inline-block bg-clip-text pr-1.5 text-transparent"
                            style={{
                              backgroundImage:
                                "linear-gradient(92deg, #00C2FF 0%, #0EA5E9 30%, #0B6BFF 62%, #00C2FF 100%)",
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent",
                            }}
                          >
                            Raih Karier Impian
                          </span>
                          {/* Curved cyan-blue decorative underline */}
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 320 16"
                            fill="none"
                            preserveAspectRatio="none"
                            className="pointer-events-none absolute -bottom-0.5 left-0 h-[10px] w-full overflow-visible drop-shadow-[0_2px_6px_rgba(14,165,233,0.45)]"
                          >
                            <defs>
                              <linearGradient id="heroHeadlineUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.18" />
                                <stop offset="32%" stopColor="#22D3EE" stopOpacity="0.95" />
                                <stop offset="72%" stopColor="#0B6BFF" stopOpacity="0.98" />
                                <stop offset="100%" stopColor="#0550D1" stopOpacity="0.92" />
                              </linearGradient>
                            </defs>
                            <path
                              d="M 4,12 C 95,5 215,3 316,9"
                              stroke="url(#heroHeadlineUnderline)"
                              strokeWidth="4.2"
                              strokeLinecap="round"
                            />
                          </svg>
                        </span>
                      </span>
                    </h1>

                    {/* Description */}
                    <p className="mt-3.5 max-w-[560px] text-[13.5px] font-medium leading-[1.6] text-[#1D3A66] sm:text-[15px] sm:leading-[1.65]">
                      Platform terpadu dari eksplorasi minat RIASEC, peta karier, belajar terstruktur dengan Final
                      Project, Review CV AI, hingga Mentoring 1-on-1 bersama praktisi.
                    </p>

                    {/* Two Horizontal Pill CTAs (No arrows, no chevrons) */}
                    <div className="mt-5 flex flex-wrap items-center gap-3.5">
                      <Link
                        href="/career-discovery"
                        className="home-cta-primary relative inline-flex min-h-[48px] items-center justify-center overflow-hidden rounded-full px-7 text-sm font-bold text-white shadow-[0_10px_26px_rgba(8,124,255,0.36),0_0_18px_rgba(18,200,255,0.28),inset_0_1px_0_rgba(255,255,255,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
                        style={{
                          background:
                            "linear-gradient(92deg, #16C8FF 0%, #0C92FF 48%, #0058EA 100%)",
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="home-cta-shine pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/70 to-transparent"
                        />
                        <span className="relative z-10">Mulai Career Discovery</span>
                      </Link>
                      <Link
                        href="/program"
                        className="home-cta-secondary inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full border border-[#7CC4FF] bg-white/95 px-6 text-sm font-bold text-[#072B61] shadow-[0_8px_22px_rgba(14,116,214,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] hover:-translate-y-0.5 hover:border-[#086BFF] hover:bg-white hover:text-[#086BFF] hover:shadow-[0_12px_26px_rgba(8,107,255,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
                      >
                        <BookOpen className="h-4 w-4 shrink-0 text-[#086BFF]" aria-hidden="true" />
                        <span>Jelajahi Program</span>
                      </Link>
                    </div>

                    {/* 5 Hanging Feature Cards on Curved Glowing Blue Cord */}
                    <div className="relative mt-6 lg:mt-8 lg:pt-4">
                      {/* Curved Glowing Blue Cord + Glossy End Push-Pins (Desktop lg+) */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-x-2 top-0 z-0 hidden lg:block"
                      >
                        <svg
                          viewBox="0 0 820 62"
                          preserveAspectRatio="none"
                          className="h-[58px] w-full overflow-visible"
                        >
                          <defs>
                            <linearGradient id="heroGarlandCord" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#38BDF8" />
                              <stop offset="50%" stopColor="#086BFF" />
                              <stop offset="100%" stopColor="#38BDF8" />
                            </linearGradient>
                            <linearGradient id="heroGarlandPulse" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.15" />
                              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                              <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.25" />
                            </linearGradient>
                            <radialGradient id="heroPinSphere" cx="35%" cy="30%" r="65%">
                              <stop offset="0%" stopColor="#E0F7FF" />
                              <stop offset="45%" stopColor="#38BDF8" />
                              <stop offset="100%" stopColor="#086BFF" />
                            </radialGradient>
                          </defs>
                          {/* Soft outer cyan glow */}
                          <path
                            d="M 14,12 Q 410,56 806,12"
                            fill="none"
                            stroke="#38BDF8"
                            strokeOpacity="0.32"
                            strokeWidth="8"
                            strokeLinecap="round"
                          />
                          {/* Main curved electric blue cord */}
                          <path
                            d="M 14,12 Q 410,56 806,12"
                            fill="none"
                            stroke="url(#heroGarlandCord)"
                            strokeWidth="2.8"
                            strokeLinecap="round"
                          />
                          {/* Traveling specular light pulse along the curved cord */}
                          <path
                            d="M 14,12 Q 410,56 806,12"
                            fill="none"
                            stroke="url(#heroGarlandPulse)"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                            className="home-connector-beam"
                          />
                          {/* Left & Right glossy 3D spherical anchor pins */}
                          <circle cx="14" cy="12" r="9" fill="#38BDF8" fillOpacity="0.24" />
                          <circle cx="14" cy="12" r="5.5" fill="url(#heroPinSphere)" />
                          <circle cx="806" cy="12" r="9" fill="#38BDF8" fillOpacity="0.24" />
                          <circle cx="806" cy="12" r="5.5" fill="url(#heroPinSphere)" />
                        </svg>
                      </div>

                      <ul
                        aria-label="Keunggulan utama platform BakatKita"
                        className="relative z-10 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:flex lg:flex-nowrap lg:items-start lg:justify-between lg:gap-2.5 lg:px-3"
                      >
                        {TRUST_HIGHLIGHTS.map(
                          ({ label, shortTop, shortBottom, href, icon: Icon, hangClass, swayDelay }, index) => (
                            <li
                              key={label}
                              className={`relative flex items-start lg:flex-1 ${hangClass}`}
                            >
                              <div
                                className="home-garland-sway relative w-full"
                                style={{ animationDelay: swayDelay }}
                              >
                                {/* 3D Glossy Blue Clip holding each card to the curved cord (Desktop lg+) */}
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute -top-3.5 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center lg:flex"
                                >
                                  <span className="h-5 w-2.5 rounded-full bg-gradient-to-b from-[#BAE6FD] via-[#38BDF8] to-[#086BFF] shadow-[0_3px_8px_rgba(8,107,255,0.45),inset_0_1px_1px_rgba(255,255,255,0.9)] ring-1 ring-white/80" />
                                </span>

                                {/* Accent burst rays on outer top-left of Card 1 */}
                                {index === 0 && (
                                  <svg
                                    aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    className="pointer-events-none absolute -left-3 -top-3 z-20 hidden h-5 w-5 text-[#38BDF8] lg:block"
                                  >
                                    <path d="M16 4L14 10M6 8L11 12M3 16L9 16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                                  </svg>
                                )}

                                {/* Accent burst rays on outer top-right of Card 5 */}
                                {index === TRUST_HIGHLIGHTS.length - 1 && (
                                  <svg
                                    aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    className="pointer-events-none absolute -right-3 -top-3 z-20 hidden h-5 w-5 text-[#38BDF8] lg:block"
                                  >
                                    <path d="M8 4L10 10M18 8L13 12M21 16L15 16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                                  </svg>
                                )}

                                <Link
                                  href={href}
                                  className="group flex w-full items-center gap-2 rounded-2xl border border-[#BCE3FF] bg-gradient-to-b from-white via-[#F9FDFF] to-[#EAF6FF] px-3 py-2.5 shadow-[0_8px_20px_rgba(14,140,235,0.14),inset_0_1px_0_rgba(255,255,255,0.98)] backdrop-blur-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.03] hover:border-[#086BFF] hover:shadow-[0_14px_28px_rgba(8,107,255,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF] lg:px-2.5 xl:px-3"
                                >
                                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-50 text-[#086BFF] ring-1 ring-sky-200/90 transition-all duration-300 group-hover:bg-gradient-to-br group-hover:from-[#38BDF8] group-hover:to-[#086BFF] group-hover:text-white group-hover:ring-transparent group-hover:shadow-[0_4px_12px_rgba(8,107,255,0.35)]">
                                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                  </span>
                                  <span className="min-w-0 text-[11px] font-bold leading-[1.2] text-[#072B61] transition-colors duration-200 group-hover:text-[#086BFF] xl:text-[11.5px]">
                                    <span className="block whitespace-nowrap">{shortTop}</span>
                                    <span className="block whitespace-nowrap">{shortBottom}</span>
                                  </span>
                                </Link>
                              </div>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>

                  {/* RIGHT SIDE: Avatar BakatKita (public/images/beranda/avatar-banner.png) */}
                  <HeroVisual />
                </div>
              </div>
            </div>

            <Suspense fallback={null}>
              <PlatformStatsStrip />
            </Suspense>
          </section>

          {/* SECTION 02 — BENTO EKOSISTEM BAKATKITA (5 PILAR) */}
          <section id="solusi" className="scroll-mt-24 bg-white py-14 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                <SectionHeading
                  title="Satu Platform untuk Perjalanan Kariermu"
                  description="Lima pilar terhubung yang membantumu mengenali potensi, memetakan skill, menyelesaikan proyek nyata, menyempurnakan CV, hingga berkonsultasi langsung bersama mentor."
                />
              </Reveal>
              <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                {ECOSYSTEM_PILLARS.map(
                  (
                    {
                      title,
                      description,
                      href,
                      tone,
                      titleTone,
                      smokeColors,
                      bannerSrc,
                      bannerSizeClass,
                      contentSafeClass,
                      linkLabel,
                      spanClass,
                    },
                    index
                  ) => (
                    <Reveal key={title} delay={index * 0.06} className={`h-full ${spanClass}`}>
                      <Link
                        href={href}
                        className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-gradient-to-br ${tone} p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:brightness-[1.02] hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal sm:px-6 sm:py-5`}
                      >
                        {/* Efek smoke berlapis yang mengalir lembut di belakang avatar & teks */}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 600 260"
                          preserveAspectRatio="none"
                          className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-90 transition-opacity duration-300 group-hover:opacity-100"
                        >
                          <defs>
                            <linearGradient id={`smokeWaveA-${index}`} x1="0%" y1="100%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor={smokeColors.highlight} stopOpacity="0.12" />
                              <stop offset="48%" stopColor={smokeColors.primary} stopOpacity="0.45" />
                              <stop offset="100%" stopColor={smokeColors.secondary} stopOpacity="0.58" />
                            </linearGradient>
                            <linearGradient id={`smokeWaveB-${index}`} x1="10%" y1="100%" x2="95%" y2="15%">
                              <stop offset="0%" stopColor={smokeColors.primary} stopOpacity="0.18" />
                              <stop offset="55%" stopColor={smokeColors.secondary} stopOpacity="0.42" />
                              <stop offset="100%" stopColor={smokeColors.highlight} stopOpacity="0.52" />
                            </linearGradient>
                            <linearGradient id={`smokeRibbon-${index}`} x1="0%" y1="50%" x2="100%" y2="50%">
                              <stop offset="0%" stopColor={smokeColors.highlight} stopOpacity="0" />
                              <stop offset="45%" stopColor={smokeColors.highlight} stopOpacity="0.55" />
                              <stop offset="100%" stopColor={smokeColors.highlight} stopOpacity="0.1" />
                            </linearGradient>
                            <filter id={`smokeBlur-${index}`} x="-15%" y="-15%" width="130%" height="130%">
                              <feGaussianBlur stdDeviation="14" />
                            </filter>
                            <filter id={`smokeSoft-${index}`} x="-15%" y="-15%" width="130%" height="130%">
                              <feGaussianBlur stdDeviation="7" />
                            </filter>
                          </defs>
                          <path
                            d="M-30,245 C110,185 250,250 390,150 C485,82 550,25 630,-10 L630,280 L-30,280 Z"
                            fill={`url(#smokeWaveA-${index})`}
                            filter={`url(#smokeBlur-${index})`}
                          />
                          <path
                            d="M-10,260 C150,210 270,145 415,185 C505,210 565,120 630,55 L630,280 L-10,280 Z"
                            fill={`url(#smokeWaveB-${index})`}
                            filter={`url(#smokeSoft-${index})`}
                          />
                          <path
                            d="M20,252 C175,198 295,232 435,148 C518,98 568,125 625,78"
                            fill="none"
                            stroke={`url(#smokeRibbon-${index})`}
                            strokeWidth="22"
                            strokeLinecap="round"
                            filter={`url(#smokeSoft-${index})`}
                          />
                          <path
                            d="M120,262 C255,228 360,175 495,188 C555,194 595,160 630,132"
                            fill="none"
                            stroke={`url(#smokeRibbon-${index})`}
                            strokeWidth="12"
                            strokeLinecap="round"
                            filter={`url(#smokeSoft-${index})`}
                          />
                        </svg>

                        {/* Ilustrasi karakter di pojok kanan bawah */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute bottom-0 right-0 z-[1] flex items-end justify-end ${bannerSizeClass}`}
                        >
                          <Image
                            src={bannerSrc}
                            alt=""
                            width={600}
                            height={520}
                            sizes="(max-width: 639px) 45vw, 240px"
                            className="h-auto w-full select-none object-contain object-bottom transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                          />
                        </div>

                        <div className={`relative z-10 flex flex-1 flex-col ${contentSafeClass}`}>
                          <h3 className={`text-[17px] font-extrabold leading-snug tracking-[-0.01em] ${titleTone}`}>
                            {title}
                          </h3>
                          <p className="mt-1.5 flex-1 text-[13.5px] leading-[1.55] text-slate-700">
                            {description}
                          </p>
                          <span className="mt-3.5 inline-flex w-fit items-center text-[13.5px] font-bold text-[#1765AD] underline-offset-4 transition-colors duration-200 group-hover:underline">
                            {linkLabel}
                          </span>
                        </div>
                      </Link>
                    </Reveal>
                  )
                )}
              </div>
            </div>
          </section>

          {/* SECTION 03 — INTERACTIVE CAREER & LEARNING EXPLORER (REAL DB) */}
          <section id="eksplorasi" className="scroll-mt-24 bg-[#f4f9ff] py-14 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                <SectionHeading
                  title="Eksplorasi Bidang Karier & Program Unggulan"
                  description="Pilih bidang yang kamu minati untuk melihat peta Core Skills, Support Skills, statistik pembelajaran, serta program belajar aktif yang siap kamu ikuti."
                />
              </Reveal>
              <Suspense fallback={<ExplorerSkeleton />}>
                <CareerLearningExplorerSection />
              </Suspense>
            </div>
          </section>

          {/* SECTION 04 — DUAL SPOTLIGHT: REVIEW CV AI & MENTORING 1-ON-1 */}
          <section id="akselerasi" className="scroll-mt-24 bg-white py-14 sm:py-16">
            <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
              <Reveal>
                <SectionHeading
                  title="Sempurnakan CV dengan AI & Bimbingan Mentor 1-on-1"
                  description="Kombinasikan evaluasi CV otomatis berbasis AI dan konsultasi privat bersama praktisi terverifikasi agar kamu melangkah lebih siap ke tahap rekrutmen."
                />
              </Reveal>
              <Suspense
                fallback={
                  <div className="mt-8 h-[420px] animate-pulse rounded-[32px] border border-slate-200 bg-[#f4f9ff]" />
                }
              >
                <CareerBoostSection />
              </Suspense>
            </div>
          </section>

          {/* SECTION 05 — ALUR PERJALANAN 5 LANGKAH (WAVY S-CURVE + FLYING PLANE + STAGGERED WAVE CARDS) */}
          <section id="perjalanan" className="scroll-mt-24 bg-white py-14 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                <SectionHeading
                  title="Perjalanan Menuju Karier Impianmu"
                  description="Lima langkah terarah dari mengenali potensi, menyelesaikan Final Project, hingga siap melamar kerja bersama mentor."
                />
              </Reveal>
              <div className="relative mt-10">
                {/* Wavy S-Curve Glowing Track + Animated Paper Plane + Finish Flag (Desktop lg+) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-0 hidden h-[130px] lg:block"
                >
                  <svg
                    viewBox="0 0 1200 130"
                    preserveAspectRatio="none"
                    className="h-full w-full overflow-visible"
                  >
                    <defs>
                      <linearGradient id="journeyTrackGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#7DD3FC" />
                        <stop offset="28%" stopColor="#38BDF8" />
                        <stop offset="56%" stopColor="#086BFF" />
                        <stop offset="82%" stopColor="#3B82F6" />
                        <stop offset="100%" stopColor="#6366F1" />
                      </linearGradient>
                      <linearGradient id="journeyPlaneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#E0F7FF" />
                        <stop offset="45%" stopColor="#38BDF8" />
                        <stop offset="100%" stopColor="#086BFF" />
                      </linearGradient>
                      <filter id="journeyTrackGlow" x="-6%" y="-30%" width="112%" height="160%">
                        <feGaussianBlur stdDeviation="6" />
                      </filter>
                    </defs>

                    {/* Outer ambient glow */}
                    <path
                      d="M 28,74 C 62,56 86,40 120,40 C 210,40 270,88 360,88 C 450,88 510,40 600,40 C 690,40 750,88 840,88 C 930,88 990,40 1080,40 C 1118,40 1142,46 1168,48"
                      fill="none"
                      stroke="url(#journeyTrackGrad)"
                      strokeOpacity="0.34"
                      strokeWidth="22"
                      strokeLinecap="round"
                      filter="url(#journeyTrackGlow)"
                    />

                    {/* Main glossy tubular S-curve track */}
                    <path
                      id="journeyFlightPath"
                      d="M 28,74 C 62,56 86,40 120,40 C 210,40 270,88 360,88 C 450,88 510,40 600,40 C 690,40 750,88 840,88 C 930,88 990,40 1080,40 C 1118,40 1142,46 1168,48"
                      fill="none"
                      stroke="url(#journeyTrackGrad)"
                      strokeWidth="13"
                      strokeLinecap="round"
                    />

                    {/* Specular top highlight */}
                    <path
                      d="M 28,74 C 62,56 86,40 120,40 C 210,40 270,88 360,88 C 450,88 510,40 600,40 C 690,40 750,88 840,88 C 930,88 990,40 1080,40 C 1118,40 1142,46 1168,48"
                      fill="none"
                      stroke="rgba(255,255,255,0.42)"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />

                    {/* Animated running white dashed road centerline */}
                    <path
                      d="M 28,74 C 62,56 86,40 120,40 C 210,40 270,88 360,88 C 450,88 510,40 600,40 C 690,40 750,88 840,88 C 930,88 990,40 1080,40 C 1118,40 1142,46 1168,48"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity="0.92"
                      strokeWidth="2.4"
                      strokeDasharray="10 14"
                      strokeLinecap="round"
                      className="journey-road-dash"
                    />

                    {/* Finish Flag + Celebration Rays at right end */}
                    <g transform="translate(1166, 48)">
                      <circle cx="0" cy="0" r="6" fill="#FFFFFF" fillOpacity="0.9" />
                      <line x1="0" y1="0" x2="0" y2="-30" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
                      <path d="M 0,-30 L 18,-23 L 0,-15 Z" fill="#F97316" />
                      <path
                        d="M 14,-10 L 24,-14 M 16,0 L 27,0 M 14,10 L 24,14"
                        stroke="#38BDF8"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Animated Glossy Blue Paper Plane flying smoothly along the S-curve */}
                    <g className="motion-reduce:hidden">
                      <ellipse cx="-14" cy="0" rx="14" ry="4" fill="#7DD3FC" fillOpacity="0.55" />
                      <path
                        d="M -16,-9 L 16,0 L -16,9 L -9,0 Z"
                        fill="url(#journeyPlaneGrad)"
                        stroke="#FFFFFF"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                      <path d="M -9,0 L 16,0 L -16,9 Z" fill="#0369A1" fillOpacity="0.35" />
                      <animateMotion
                        dur="7.5s"
                        repeatCount="indefinite"
                        rotate="auto"
                        keyPoints="0;1"
                        keyTimes="0;1"
                        calcMode="linear"
                      >
                        <mpath href="#journeyFlightPath" />
                      </animateMotion>
                    </g>
                  </svg>
                </div>

                <ol className="relative z-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:items-start lg:gap-4">
                  {JOURNEY_STEPS.map(
                    ({ num, title, ctaLabel, href, avatarSrc, orbOffsetClass, orbTone, cardTone, smoke }, index) => (
                      <Reveal
                        key={title}
                        as="li"
                        delay={index * 0.07}
                        className={`relative flex flex-col items-center text-center ${orbOffsetClass} ${index === JOURNEY_STEPS.length - 1
                          ? "sm:col-span-2 sm:mx-auto sm:w-1/2 lg:col-span-1 lg:w-auto"
                          : ""
                          }`}
                      >
                        {/* Glowing Milestone Orb (01 - 05) */}
                        <span
                          className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br ${orbTone} text-lg font-extrabold tabular-nums text-white shadow-[0_8px_22px_rgba(8,107,255,0.34),0_0_16px_rgba(56,189,248,0.45)] ring-4 ring-white`}
                        >
                          {num}
                        </span>

                        {/* Vertical Dashed Tether connecting Orb to Card */}
                        <span
                          aria-hidden="true"
                          className="h-6 border-l-2 border-dashed border-[#7CC4FF] lg:h-8"
                        />

                        {/* Staggered Wave Card — Clean: 3D Avatar + Title + CTA Link */}
                        <Link
                          href={href}
                          className={`group relative flex w-full flex-col items-center overflow-hidden rounded-[24px] border bg-gradient-to-br px-4 pb-5 pt-5 shadow-[0_8px_24px_rgba(14,116,214,0.08)] transition-all duration-300 ease-out hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF] ${cardTone}`}
                        >
                          {/* Top center tether anchor dot */}
                          <span
                            aria-hidden="true"
                            className="absolute left-1/2 top-2.5 z-10 h-2 w-2 -translate-x-1/2 rounded-full bg-gradient-to-br from-[#38BDF8] to-[#086BFF] ring-2 ring-white shadow-[0_0_8px_rgba(8,107,255,0.6)]"
                          />

                          {/* Subtle top-right smoke wave blooming on hover */}
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 240 130"
                            preserveAspectRatio="none"
                            className="pointer-events-none absolute inset-x-0 top-0 z-0 h-28 w-full opacity-45 transition-all duration-300 ease-out group-hover:scale-[1.06] group-hover:opacity-100"
                          >
                            <defs>
                              <linearGradient id={`journeySmoke-${index}`} x1="15%" y1="100%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                                <stop offset="48%" stopColor={smoke.primary} stopOpacity="0.45" />
                                <stop offset="100%" stopColor={smoke.secondary} stopOpacity="0.62" />
                              </linearGradient>
                            </defs>
                            <path
                              d="M45,0 C105,46 158,10 205,42 C224,54 235,46 248,22 L248,0 Z"
                              fill={`url(#journeySmoke-${index})`}
                            />
                          </svg>

                          {/* Tailored Uncropped 3D BakatKita Mascot */}
                          <div className="relative z-10 mt-1 flex h-[126px] w-full items-end justify-center border-b border-sky-200/70">
                            <Image
                              src={avatarSrc}
                              alt={title}
                              width={180}
                              height={180}
                              sizes="160px"
                              className="h-full w-auto max-w-full origin-bottom select-none object-contain object-bottom drop-shadow-[0_8px_14px_rgba(7,43,97,0.16)] transition-transform duration-300 ease-out group-hover:scale-[1.05]"
                            />
                          </div>

                          <h3 className="relative z-10 mt-3 text-[15px] font-extrabold leading-snug text-[#072B61] transition-colors duration-200 group-hover:text-[#086BFF]">
                            {title}
                          </h3>

                          <span className="relative z-10 mt-3 inline-flex items-center justify-center rounded-full bg-white/95 px-4 py-1.5 text-[12px] font-bold text-[#086BFF] shadow-2xs ring-1 ring-sky-200/90 transition-all duration-200 group-hover:bg-gradient-to-r group-hover:from-[#0EA5E9] group-hover:to-[#086BFF] group-hover:text-white group-hover:shadow-[0_6px_16px_rgba(8,107,255,0.28)] group-hover:ring-transparent">
                            {ctaLabel}
                          </span>
                        </Link>
                      </Reveal>
                    )
                  )}
                </ol>
              </div>
            </div>
          </section>

          {/* SECTION 06 — TESTIMONI PESERTA & BUKTI SERTIFIKAT */}
          <section id="testimoni" className="scroll-mt-24 bg-[#f4f9ff] py-14 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                <SectionHeading
                  title="Apa Kata Peserta BakatKita?"
                  description="Cerita nyata dari peserta yang telah menyelesaikan program dan mengklaim sertifikat terverifikasi."
                />
              </Reveal>
              <Suspense fallback={<CardGridSkeleton height="h-56" />}>
                <TestimonialsGrid />
              </Suspense>
            </div>
          </section>

          {/* SECTION 07 — FAQ */}
          <section id="faq" className="scroll-mt-24 bg-white py-14 sm:py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                <SectionHeading
                  title="Pertanyaan yang Sering Diajukan"
                  description="Informasi seputar Career Discovery, Program Belajar, Final Project, sertifikat, Review CV AI, dan Mentoring 1-on-1."
                />
              </Reveal>
              <HomeFaq items={FAQ_ITEMS} />
            </div>
          </section>

          {/* SECTION 08 — CLOSING CTA FUTURISTIC NEON-GLASS PORTAL */}
          <section id="cta" className="bg-white pb-16 sm:pb-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                {/* Outer Running-Light Luminous Cyan-Blue Frame (5s orbit) */}
                <div className="relative rounded-[2.1rem] p-[2.5px] shadow-[0_24px_64px_rgba(6,54,175,0.38),0_0_36px_rgba(56,189,248,0.28)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2.1rem]"
                  >
                    <div
                      className="stats-border-runner absolute left-1/2 top-1/2 h-[420%] w-[160%]"
                      style={{
                        background:
                          "conic-gradient(from 0deg, rgba(56,189,248,0.45) 0deg, rgba(125,211,252,0.6) 65deg, rgba(255,255,255,1) 88deg, rgba(56,229,255,1) 104deg, rgba(14,165,233,0.45) 145deg, rgba(56,189,248,0.45) 245deg, rgba(255,255,255,1) 268deg, rgba(56,229,255,1) 284deg, rgba(56,189,248,0.45) 360deg)",
                      }}
                    />
                  </div>

                  {/* Inner Sky Blue → Blue Electric Luminous Portal */}
                  <div
                    className="relative isolate overflow-hidden rounded-[1.95rem] px-6 py-11 text-center text-[#072B61] sm:px-10 sm:py-14 lg:px-16 lg:py-16"
                    style={{
                      background:
                        "radial-gradient(ellipse at 50% 34%, #EEF9FF 0%, #B8E6FF 36%, #38B6FF 72%, #086BFF 100%)",
                    }}
                  >
                    {/* Luminous Bottom Silk-Smoke Waves & Sparkles */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                      <div className="home-bg-glow absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(8,107,255,0.35),transparent_70%)] blur-2xl" />
                      <div className="home-bg-glow absolute -right-24 top-1/4 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(8,107,255,0.38),transparent_70%)] blur-2xl [animation-delay:-7s]" />

                      {/* Sweeping Sky Blue & Electric Blue Silk Smoke Ribbons at Bottom */}
                      <svg
                        viewBox="0 0 1280 380"
                        preserveAspectRatio="none"
                        className="home-smoke-drift absolute inset-0 h-full w-full"
                      >
                        <defs>
                          <linearGradient id="ctaSilkA" x1="0%" y1="50%" x2="100%" y2="50%">
                            <stop offset="0%" stopColor="#086BFF" stopOpacity="0.22" />
                            <stop offset="28%" stopColor="#38BDF8" stopOpacity="0.58" />
                            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.88" />
                            <stop offset="78%" stopColor="#38BDF8" stopOpacity="0.62" />
                            <stop offset="100%" stopColor="#086BFF" stopOpacity="0.3" />
                          </linearGradient>
                          <linearGradient id="ctaSilkB" x1="0%" y1="100%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#086BFF" stopOpacity="0.32" />
                            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.48" />
                            <stop offset="100%" stopColor="#0052D4" stopOpacity="0.44" />
                          </linearGradient>
                          <filter id="ctaSilkBlur" x="-10%" y="-15%" width="120%" height="130%">
                            <feGaussianBlur stdDeviation="14" />
                          </filter>
                          <filter id="ctaSilkGlow" x="-10%" y="-15%" width="120%" height="130%">
                            <feGaussianBlur stdDeviation="5" />
                          </filter>
                        </defs>
                        {/* Broad luminous bottom smoke veil */}
                        <path
                          d="M-40,340 C190,260 410,365 650,310 C890,255 1070,350 1320,235 L1320,400 L-40,400 Z"
                          fill="url(#ctaSilkB)"
                          filter="url(#ctaSilkBlur)"
                        />
                        {/* Primary glowing silk ribbon 1 */}
                        <path
                          d="M-40,290 C220,385 450,275 680,335 C900,392 1080,295 1320,165"
                          fill="none"
                          stroke="url(#ctaSilkA)"
                          strokeWidth="18"
                          strokeLinecap="round"
                          filter="url(#ctaSilkBlur)"
                        />
                        {/* Crisp bright white-cyan highlight core ribbon */}
                        <path
                          d="M-30,315 C240,375 460,292 690,340 C910,386 1095,285 1310,185"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeOpacity="0.88"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                          filter="url(#ctaSilkGlow)"
                        />
                        {/* Secondary intersecting bottom ribbon */}
                        <path
                          d="M-20,360 C270,295 510,380 770,318 C980,268 1140,335 1310,275"
                          fill="none"
                          stroke="url(#ctaSilkA)"
                          strokeWidth="10"
                          strokeLinecap="round"
                          filter="url(#ctaSilkGlow)"
                        />
                      </svg>

                      {/* Crisp 4-point white-cyan sparkles */}
                      <svg
                        viewBox="0 0 24 24"
                        className="home-sparkle absolute left-[24.5%] top-[13%] hidden h-5 w-5 text-[#086BFF] drop-shadow-[0_0_8px_rgba(255,255,255,0.95)] lg:block"
                        fill="currentColor"
                      >
                        <path d="M12 0L14.3 9.7L24 12L14.3 14.3L12 24L9.7 14.3L0 12L9.7 9.7Z" />
                      </svg>
                      <svg
                        viewBox="0 0 24 24"
                        className="home-sparkle absolute right-[25%] bottom-[26%] hidden h-5 w-5 text-white drop-shadow-[0_0_10px_rgba(8,107,255,0.7)] [animation-delay:-1.9s] lg:block"
                        fill="currentColor"
                      >
                        <path d="M12 0L14.3 9.7L24 12L14.3 14.3L12 24L9.7 14.3L0 12L9.7 9.7Z" />
                      </svg>
                    </div>

                    {/* 3-Column Composition on Desktop: Left 2 Tilted Cards | Center Copy & CTA | Right 2 Tilted Cards */}
                    <div className="relative z-10 grid items-center gap-7 lg:grid-cols-[minmax(205px,0.72fr)_minmax(0,1.56fr)_minmax(205px,0.72fr)] lg:gap-6">
                      {/* LEFT 2 3D SKY/ELECTRIC GLASS CARDS (Icon + Title only; "Tes Minat" without RIASEC) */}
                      <div className="hidden flex-col gap-6 lg:flex">
                        <div className="home-float-a">
                          <div className="flex items-center gap-3 rounded-[20px] border border-white/85 bg-gradient-to-br from-[#086BFF]/80 via-[#0C82FF]/75 to-[#38BDF8]/80 px-4 py-3.5 text-left shadow-[0_14px_30px_rgba(8,107,255,0.32),0_0_20px_rgba(125,211,252,0.45),inset_0_1.5px_2px_rgba(255,255,255,0.75)] backdrop-blur-md [transform:perspective(700px)_rotateY(14deg)_rotateZ(4deg)]">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/95 text-[#086BFF] ring-2 ring-[#BAE6FD]/80 shadow-[0_4px_14px_rgba(8,107,255,0.28)]">
                              <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="text-[14.5px] font-extrabold leading-tight tracking-[-0.01em] text-white drop-shadow-[0_1px_4px_rgba(4,24,68,0.25)]">
                              Tes Minat
                            </span>
                          </div>
                        </div>

                        <div className="home-float-c">
                          <div className="flex items-center gap-3 rounded-[20px] border border-white/85 bg-gradient-to-br from-[#086BFF]/80 via-[#0C82FF]/75 to-[#38BDF8]/80 px-4 py-3.5 text-left shadow-[0_14px_30px_rgba(8,107,255,0.32),0_0_20px_rgba(125,211,252,0.45),inset_0_1.5px_2px_rgba(255,255,255,0.75)] backdrop-blur-md [transform:perspective(700px)_rotateY(14deg)_rotateZ(-3deg)]">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/95 text-[#086BFF] ring-2 ring-[#BAE6FD]/80 shadow-[0_4px_14px_rgba(8,107,255,0.28)]">
                              <FileSearch className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="text-[14.5px] font-extrabold leading-tight tracking-[-0.01em] text-white drop-shadow-[0_1px_4px_rgba(4,24,68,0.25)]">
                              Review CV AI
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* CENTER COPY & AUTH-AWARE CTAs */}
                      <div className="mx-auto max-w-2xl">
                        <h2 className="text-[1.45rem] font-extrabold leading-[1.18] tracking-[-0.02em] text-[#072B61] sm:text-[1.95rem] lg:text-[2.05rem]">
                          <span className="block lg:whitespace-nowrap">
                            Mulai Bangun Masa Depan Kariermu
                          </span>
                          <span className="mt-2 inline-flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                            <span>Bersama</span>
                            <Image
                              src="/images/branding/font.png"
                              alt="BakatKita"
                              width={2172}
                              height={724}
                              sizes="(max-width: 639px) 190px, 260px"
                              className="-my-2 -mt-3 inline-block h-14 w-auto select-none object-contain drop-shadow-[0_4px_14px_rgba(255,255,255,0.8)] sm:h-[68px] lg:h-[78px]"
                            />
                          </span>
                        </h2>

                        <p className="mx-auto mt-3.5 max-w-xl text-sm font-medium leading-6 text-[#1B3A6B] sm:text-[15px]">
                          Kenali potensimu, tentukan jalur karier, tingkatkan skill lewat proyek nyata,
                          siapkan CV terbaikmu, dan berkonsultasi langsung bersama mentor dalam satu
                          platform.
                        </p>

                        <Suspense fallback={<ClosingCtaButtons role={null} />}>
                          <ClosingCtaActions />
                        </Suspense>

                        {/* Compact 2x2 Sky/Electric Glass Cards on Mobile/Tablet (< lg) */}
                        <div className="mt-7 grid grid-cols-2 gap-2.5 lg:hidden">
                          {[
                            { title: "Tes Minat", icon: ClipboardCheck },
                            { title: "Final Project & Sertifikat", icon: Layers },
                            { title: "Review CV AI", icon: FileSearch },
                            { title: "Mentoring 1-on-1", icon: Users },
                          ].map(({ title, icon: Icon }) => (
                            <div
                              key={title}
                              className="flex items-center gap-2.5 rounded-2xl border border-white/85 bg-gradient-to-br from-[#086BFF]/80 to-[#38BDF8]/80 px-3 py-2.5 text-left shadow-[0_6px_18px_rgba(8,107,255,0.22),inset_0_1px_1px_rgba(255,255,255,0.65)] backdrop-blur-md"
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/95 text-[#086BFF] ring-1 ring-[#BAE6FD]">
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <span className="text-xs font-extrabold leading-tight text-white">
                                {title}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* RIGHT 2 3D SKY/ELECTRIC GLASS CARDS (Icon + Title only) */}
                      <div className="hidden flex-col gap-6 lg:flex">
                        <div className="home-float-b">
                          <div className="flex items-center gap-3 rounded-[20px] border border-white/85 bg-gradient-to-br from-[#38BDF8]/80 via-[#0C82FF]/75 to-[#086BFF]/80 px-4 py-3.5 text-left shadow-[0_14px_30px_rgba(8,107,255,0.32),0_0_20px_rgba(125,211,252,0.45),inset_0_1.5px_2px_rgba(255,255,255,0.75)] backdrop-blur-md [transform:perspective(700px)_rotateY(-14deg)_rotateZ(-4deg)]">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/95 text-[#086BFF] ring-2 ring-[#BAE6FD]/80 shadow-[0_4px_14px_rgba(8,107,255,0.28)]">
                              <Layers className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="text-[14px] font-extrabold leading-tight tracking-[-0.01em] text-white drop-shadow-[0_1px_4px_rgba(4,24,68,0.25)]">
                              Final Project &amp; Sertifikat
                            </span>
                          </div>
                        </div>

                        <div className="home-float-d">
                          <div className="flex items-center gap-3 rounded-[20px] border border-white/85 bg-gradient-to-br from-[#38BDF8]/80 via-[#0C82FF]/75 to-[#086BFF]/80 px-4 py-3.5 text-left shadow-[0_14px_30px_rgba(8,107,255,0.32),0_0_20px_rgba(125,211,252,0.45),inset_0_1.5px_2px_rgba(255,255,255,0.75)] backdrop-blur-md [transform:perspective(700px)_rotateY(-14deg)_rotateZ(3deg)]">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/95 text-[#086BFF] ring-2 ring-[#BAE6FD]/80 shadow-[0_4px_14px_rgba(8,107,255,0.28)]">
                              <Users className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="text-[14.5px] font-extrabold leading-tight tracking-[-0.01em] text-white drop-shadow-[0_1px_4px_rgba(4,24,68,0.25)]">
                              Mentoring 1-on-1
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </section>
        </main>
      </HomeMotionProvider>
    </PublicSiteLayout>
  );
}
