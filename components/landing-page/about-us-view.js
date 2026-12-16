"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeftRight,
  Award,
  Cpu,
  Sparkles,
  Users,
} from "lucide-react";

const ECOSYSTEM_NODES = [
  {
    id: "discovery",
    step: "01",
    label: "Career Discovery",
    title: "Kenali Minat & Peta Skill",
    summary:
      "Asesmen minat RIASEC dan pemetaan Skill Gap membantu peserta mengetahui profesi yang paling cocok sebelum mulai belajar.",
    output: "Rekomendasi Career Path & Peta Kesenjangan Skill",
    href: "/career-discovery",
    cta: "Coba Career Discovery",
    bannerSrc: "/images/career-discovery/ava.png",
    bannerAlt: "Banner Career Discovery BakatKita",
    bannerBg: "linear-gradient(108deg, #F5FAFF 0%, #FFFFFF 36%, #E3F3FF 67%, #B8E3FF 100%)",
  },
  {
    id: "learning",
    step: "02",
    label: "Program & LMS",
    title: "Belajar Terstruktur & Proyek Akhir",
    summary:
      "Kurikulum bertahap dengan video materi, quiz tanpa batas percobaan, dan Final Project yang dievaluasi langsung oleh mentor dengan rubrik.",
    output: "Completion & Achievement Certificate Terverifikasi",
    href: "/program",
    cta: "Lihat Katalog Program",
    bannerSrc: "/images/BA/daftar.png",
    bannerAlt: "Banner Program & LMS BakatKita",
    bannerBg: "linear-gradient(108deg, #F5FAFF 0%, #FFFFFF 34%, #DBF0FF 64%, #7AD3FF 86%, #38BDF8 100%)",
  },
  {
    id: "cv",
    step: "03",
    label: "Review CV AI",
    title: "Audit CV Berbasis ATS & Rekomendasi",
    summary:
      "Unggah CV untuk mendapatkan skor ATS, analisis kekuatan dan kekurangan, serta saran perbaikan konkret agar siap melamar kerja.",
    output: "Skor ATS & Daftar Perbaikan Terukur",
    href: "/review-cv-ai",
    cta: "Buka Review CV AI",
    bannerSrc: "/images/Review_CV_AI/ava-banner.png",
    bannerAlt: "Banner Review CV AI BakatKita",
    bannerBg: "linear-gradient(108deg, #F5FAFF 0%, #FFFFFF 34%, #DBF0FF 64%, #7AD3FF 86%, #38BDF8 100%)",
  },
  {
    id: "mentoring",
    step: "04",
    label: "Mentoring 1-on-1",
    title: "Konsultasi Privat Bersama Praktisi",
    summary:
      "Sesi privat 1-on-1 untuk konsultasi karier, review proyek, bedah CV langsung oleh mentor manusia, hingga simulasi wawancara kerja.",
    output: "Action Plan & Catatan Sesi dari Mentor",
    href: "/mentoring",
    cta: "Pilih Layanan Mentoring",
    bannerSrc: "/images/mentoring/avatar-banner.png",
    bannerAlt: "Banner Mentoring 1-on-1 BakatKita",
    bannerBg: "linear-gradient(108deg, #F5FAFF 0%, #FFFFFF 34%, #DBF0FF 62%, #6AC8FF 84%, #1C8BFF 100%)",
  },
];

const VISION_MISSION = {
  visi: {
    badge: "Visi BakatKita",
    headline: "Menjadi jembatan paling tepercaya antara potensi talenta Indonesia dan kesiapan karier profesional.",
    points: [
      "Setiap pembelajar memiliki arah karier yang jelas berbasis data potensi diri.",
      "Kualitas keterampilan tidak hanya diukur dari teori, tetapi dari proyek nyata yang tervalidasi.",
      "Akses bimbingan praktisi industri tersedia secara terstruktur dan transparan.",
    ],
  },
  misi: {
    badge: "Misi BakatKita",
    headline: "Menyatukan pemetaan karier, pembelajaran praktik, audit CV, dan mentoring dalam satu ekosistem terhubung.",
    points: [
      "Menyediakan asesmen minat & skill gap yang mudah dipahami oleh pemula maupun career switcher.",
      "Menghadirkan kurikulum terkurasi dengan evaluasi rubrik mentor dan sertifikat kredibel.",
      "Menggabungkan kecerdasan AI dengan sentuhan human mentoring untuk akselerasi kesiapan kerja.",
    ],
  },
};

const CORE_PILLARS = [
  {
    num: "01",
    title: "Terarah Sejak Langkah Pertama",
    desc: "Peserta tidak dibiarkan memilih kelas secara acak. Semua dimulai dari pemetaan minat RIASEC, pilihan Career Path, dan analisis Skill Gap.",
    featured: false,
    floatDuration: "5.2s",
    floatDelay: "0s",
    surfaceClass: "from-[#F4FAFF] via-[#E1F3FF] to-[#C2E7FF] text-[#072B61]",
    blurGlowClass: "from-[#38BDF8]/45 via-[#0EA5E9]/30 to-[#086BFF]/35",
  },
  {
    num: "02",
    title: "Evaluasi Nyata Berbasis Rubrik",
    desc: "Final Project diperiksa oleh mentor terverifikasi menggunakan rubrik penilaian objektif—memastikan standar kompetensi benar-benar tercapai.",
    featured: true,
    floatDuration: "4.6s",
    floatDelay: "-1.6s",
    surfaceClass: "from-[#0EA5E9] via-[#086BFF] to-[#004CE6] text-white",
    blurGlowClass: "from-[#38BDF8]/65 via-[#086BFF]/55 to-[#0052D4]/60",
  },
  {
    num: "03",
    title: "Kredibilitas yang Dapat Diverifikasi",
    desc: "Sertifikat kelulusan dan pencapaian memiliki token verifikasi publik, sehingga portofolio peserta lebih meyakinkan di mata rekruter.",
    featured: false,
    floatDuration: "5.8s",
    floatDelay: "-3.1s",
    surfaceClass: "from-[#F0F7FF] via-[#DCEEFF] to-[#BADFFF] text-[#072B61]",
    blurGlowClass: "from-[#086BFF]/40 via-[#38BDF8]/35 to-[#0EA5E9]/40",
  },
];

export default function AboutUsView() {
  const prefersReducedMotion = useReducedMotion();
  const [activeNodeId, setActiveNodeId] = useState(ECOSYSTEM_NODES[0].id);
  const [visionTab, setVisionTab] = useState("visi");

  const activeNode =
    ECOSYSTEM_NODES.find((node) => node.id === activeNodeId) || ECOSYSTEM_NODES[0];
  const activeStatement = VISION_MISSION[visionTab];

  return (
    <main className="bg-[#f4f8ff] text-public-navy">
      {/* HERO SECTION */}
      <section
        className="relative overflow-hidden py-14 text-[#092B70] sm:py-16 lg:py-20"
        style={{
          background:
            "linear-gradient(112deg, #F6FAFF 0%, #FFFFFF 36%, #DCF0FF 68%, #93D5FF 88%, #5BB8FF 100%)",
        }}
      >
        {/* Decorative background glows & layered sky-blue waves */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div
            className="absolute right-[8%] top-[8%] h-[360px] w-[360px] rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(186,230,253,0.68) 0%, rgba(56,189,248,0.24) 52%, transparent 74%)",
            }}
          />

          <svg
            viewBox="0 0 1440 560"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="aboutHeroWaveBack" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.22" />
                <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.52" />
              </linearGradient>
              <linearGradient id="aboutHeroWaveFront" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.24" />
                <stop offset="52%" stopColor="#7DD3FC" stopOpacity="0.46" />
                <stop offset="100%" stopColor="#086BFF" stopOpacity="0.52" />
              </linearGradient>
            </defs>

            <path
              d="M 520,560 C 700,455 835,280 1050,210 C 1215,156 1340,95 1440,35 L 1440,560 Z"
              fill="url(#aboutHeroWaveBack)"
            />
            <path
              d="M 180,560 C 420,490 615,390 835,410 C 1030,428 1190,485 1350,435 C 1400,418 1425,395 1440,378 L 1440,560 Z"
              fill="url(#aboutHeroWaveFront)"
            />
            <path
              d="M 180,560 C 420,490 615,390 835,410 C 1030,428 1190,485 1350,435 C 1400,418 1425,395 1440,378"
              fill="none"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="2.4"
            />
          </svg>
        </div>

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:px-8">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <h1 className="text-[32px] font-extrabold leading-[1.12] tracking-[-0.02em] text-[#092B70] sm:text-[40px] lg:text-[44px]">
              <span className="block">Bukan Sekadar Tempat</span>
              <span className="block">Belajar, Melainkan</span>
              <span className="block">
                Ekosistem{" "}
                <span className="relative inline-block pb-2">
                  <span className="bg-gradient-to-r from-[#0EA5E9] to-[#086BFF] bg-clip-text text-transparent">
                    Karier.
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 180 12"
                    fill="none"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-[8px] w-full overflow-visible"
                  >
                    <defs>
                      <linearGradient id="aboutHeroUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#086BFF" stopOpacity="0.95" />
                        <stop offset="68%" stopColor="#38BDF8" stopOpacity="0.88" />
                        <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.28" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 3,9 C 52,3 126,2 177,7"
                      stroke="url(#aboutHeroUnderline)"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </span>
            </h1>

            <p className="mt-4 max-w-[520px] text-[14.5px] font-medium leading-[1.65] text-[#3E5680] sm:text-[15.5px]">
              BakatKita lahir dari satu masalah sederhana: banyak orang bersemangat belajar,
              tetapi bingung memilih jalur karier, tidak punya proyek tervalidasi, dan kurang siap
              menghadapi proses rekrutmen. Kami menyatukan semuanya dalam satu perjalanan yang utuh.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/career-discovery"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-gradient-to-r from-[#086BFF] to-[#0055E6] px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(8,107,255,0.28)] transition hover:-translate-y-0.5 hover:brightness-105"
              >
                Mulai Career Discovery
              </Link>
              <Link
                href="/program"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#CFE5FF] bg-white/95 px-6 text-sm font-bold text-[#092B70] shadow-[0_6px_18px_rgba(14,116,214,0.08)] transition hover:-translate-y-0.5 hover:border-[#7DD3FC] hover:text-[#086BFF]"
              >
                Jelajahi Program
              </Link>
            </div>
          </motion.div>

          {/* Interactive 4-Pillar Ecosystem Panel */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: "easeOut" }}
            className="rounded-[28px] border border-white/85 bg-gradient-to-b from-[#E6F3FF]/85 via-[#D8ECFF]/80 to-[#CBE6FF]/85 p-4 shadow-[0_22px_54px_rgba(14,116,214,0.14)] backdrop-blur-xl sm:p-5"
          >
            <div className="flex flex-wrap gap-2">
              {ECOSYSTEM_NODES.map((node) => {
                const selected = node.id === activeNode.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveNodeId(node.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${selected
                      ? "bg-white text-[#086BFF] shadow-[0_6px_16px_rgba(14,116,214,0.14)]"
                      : "bg-[#BEDFFF]/65 text-[#092B70] hover:bg-[#B0D7FF]/90"
                      }`}
                  >
                    {node.step} · {node.label}
                  </button>
                );
              })}
            </div>

            {/* Inner Program Card with Service Banner Background */}
            <motion.div
              key={activeNode.id}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="relative mt-4 overflow-hidden rounded-[22px] border border-white/95 p-5 text-public-navy shadow-[0_14px_34px_rgba(9,43,112,0.1)] sm:p-6"
              style={{ background: activeNode.bannerBg }}
            >
              {/* Service-specific banner visual layer */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
                <div className="absolute inset-y-0 right-0 flex w-[62%] items-end justify-end pr-1 pt-3 sm:w-[56%] sm:pr-3">
                  <Image
                    src={activeNode.bannerSrc}
                    alt={activeNode.bannerAlt}
                    width={1312}
                    height={1199}
                    className="h-full w-auto max-w-full object-contain object-right-bottom opacity-95 drop-shadow-[0_10px_20px_rgba(9,43,112,0.16)]"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-transparent" />
              </div>

              <div className="relative z-10 max-w-[74%] sm:max-w-[68%]">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#086BFF]">
                  Tahap {activeNode.step} — {activeNode.label}
                </p>
                <h2 className="mt-1 text-lg font-extrabold leading-snug text-[#092B70] sm:text-xl">
                  {activeNode.title}
                </h2>

                <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#243E6B]">
                  {activeNode.summary}
                </p>

                <div className="mt-3.5 rounded-xl border border-[#C7E2FF] bg-white/95 px-3.5 py-2.5 shadow-[0_4px_12px_rgba(8,107,255,0.06)] backdrop-blur-xs">
                  <p className="text-[12px] leading-[1.5] text-[#173566]">
                    <span className="font-extrabold text-[#086BFF]">Hasil Utama: </span>
                    <span className="font-semibold">{activeNode.output}</span>
                  </p>
                </div>

                <div className="mt-4">
                  <Link
                    href={activeNode.href}
                    className="inline-flex items-center justify-center rounded-full bg-[#E8F2FF] px-4 py-2 text-xs font-bold text-[#105fbe] shadow-2xs transition hover:bg-[#d5e7ff]"
                  >
                    {activeNode.cta}
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* BENTO GRID: VISI MISI & KEUNGGULAN */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#086BFF]">
            Filosofi &amp; Arah Kami
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#092B70] sm:text-3xl">
            Dirancang Agar Belajar Selalu Berujung pada Kesiapan Kerja
          </h2>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          {/* Interactive Vision & Mission Card (6 cols) */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#9BD8FF] bg-gradient-to-br from-white via-[#F5FAFF] to-[#E2F3FF] p-6 shadow-[0_14px_38px_rgba(14,116,214,0.10)] sm:p-7 lg:col-span-6">
            {/* Subtle bottom-right smoke wave */}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 260"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-44 w-full opacity-70"
            >
              <defs>
                <linearGradient id="aboutVisiSmoke" x1="10%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                  <stop offset="52%" stopColor="#7DD3FC" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.48" />
                </linearGradient>
                <filter id="aboutVisiBlur" x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur stdDeviation="12" />
                </filter>
              </defs>
              <path
                d="M120,260 C250,180 380,230 510,125 C555,88 585,68 620,40 L620,280 L120,280 Z"
                fill="url(#aboutVisiSmoke)"
                filter="url(#aboutVisiBlur)"
              />
            </svg>

            <div className="relative z-10">
              <div className="inline-flex rounded-full border border-sky-200/90 bg-white/90 p-1 shadow-[0_4px_14px_rgba(8,107,255,0.08)]">
                {[
                  { key: "visi", label: "Visi Kami" },
                  { key: "misi", label: "Misi Kami" },
                ].map((tab) => {
                  const isSelected = visionTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setVisionTab(tab.key)}
                      className={`relative rounded-full px-5 py-2 text-xs font-bold transition ${isSelected ? "text-white" : "text-[#4A638D] hover:text-[#072B61]"
                        }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId={prefersReducedMotion ? undefined : "about-vision-pill"}
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#086BFF] shadow-[0_6px_16px_rgba(8,107,255,0.3)]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <p className="mt-5 text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-[#086BFF]">
                {activeStatement.badge}
              </p>
              <h3 className="mt-1.5 text-xl font-extrabold leading-snug tracking-[-0.015em] text-[#072B61] sm:text-[1.6rem]">
                {activeStatement.headline}
              </h3>

              {/* 3 Frosted Numbered Pill Rows (matching reference 2) */}
              <ol className="mt-5 space-y-2.5">
                {activeStatement.points.map((point, idx) => (
                  <li
                    key={point}
                    className="flex items-center gap-3 rounded-2xl border border-white/95 bg-gradient-to-r from-white/95 via-[#F6FBFF]/92 to-[#EAF5FF]/90 px-3.5 py-2.5 shadow-[0_6px_18px_rgba(14,116,214,0.08),inset_0_1px_0_rgba(255,255,255,0.98)] backdrop-blur-xs"
                  >
                    <span className="flex h-7 min-w-[42px] shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#38BDF8] via-[#0C8BFF] to-[#086BFF] text-xs font-extrabold tabular-nums text-white shadow-[0_4px_12px_rgba(8,107,255,0.34)]">
                      0{idx + 1}
                    </span>
                    <span aria-hidden="true" className="h-6 w-px shrink-0 bg-sky-200/90" />
                    <span className="text-[13px] font-semibold leading-snug text-[#0B2A5B]">
                      {point}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Right Stacked Bento Cards (6 cols — sub-cards + uncropped 3D mascots) */}
          <div className="relative flex flex-col gap-4 lg:col-span-6">
            {/* Top Card: Dua Tingkatan Sertifikat (Electric Blue → Sky Blue) + Mascot Raih Sertifikat */}
            <div className="group relative flex flex-1 items-stretch justify-between gap-2 overflow-hidden rounded-[26px] border border-[#6BC8FF]/85 bg-gradient-to-br from-[#0545C8] via-[#086BFF] to-[#1DA4FF] pl-5 text-white shadow-[0_18px_40px_rgba(8,107,255,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_46px_rgba(8,107,255,0.32)] sm:pl-6">
              {/* Flowing soft light smoke inside top card */}
              <svg
                aria-hidden="true"
                viewBox="0 0 420 220"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-50 transition-opacity duration-300 group-hover:opacity-85"
              >
                <defs>
                  <linearGradient id="certCardSmoke" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                    <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.42" />
                  </linearGradient>
                </defs>
                <path
                  d="M120,220 C210,150 295,180 385,80 C405,58 418,40 430,20 L430,230 L120,230 Z"
                  fill="url(#certCardSmoke)"
                />
              </svg>

              <div className="relative z-10 min-w-0 flex-1 self-center py-5 pr-1">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#56CCFF] to-[#086BFF] ring-2 ring-white/50 shadow-[0_4px_14px_rgba(2,20,66,0.28)]">
                    <Award className="h-4.5 w-4.5 text-white" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-extrabold leading-tight text-white">
                      Dua Tingkatan Sertifikat
                    </h3>
                    <p className="mt-1 text-[11.5px] leading-[1.45] text-sky-100/95">
                      Memisahkan <strong className="text-white">Completion Certificate</strong> (materi &amp; quiz) dan{" "}
                      <strong className="text-white">Achievement Certificate</strong> (proyek akhir mentor).
                    </p>
                  </div>
                </div>

                {/* 2 Inner White Glass Certificate Cards */}
                <div className="mt-3.5 grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2 rounded-2xl border border-white/95 bg-gradient-to-br from-white via-[#F4FAFF] to-[#DFF2FF] px-2.5 py-2 text-left shadow-[0_6px_16px_rgba(4,24,68,0.18)]">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-100/80">
                      <svg viewBox="0 0 36 36" fill="none" className="h-6 w-6">
                        <rect x="4" y="6" width="28" height="20" rx="4" fill="#E0F2FE" stroke="#086BFF" strokeWidth="2.2" />
                        <line x1="9" y1="12" x2="21" y2="12" stroke="#086BFF" strokeWidth="2" strokeLinecap="round" />
                        <line x1="9" y1="16.5" x2="17" y2="16.5" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
                        <circle cx="25" cy="21" r="5" fill="#086BFF" stroke="#FFFFFF" strokeWidth="1.5" />
                        <path d="M23 25.5L22 31L25 29L28 31L27 25.5" fill="#38BDF8" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold leading-tight text-[#072B61]">
                        Completion Certificate
                      </p>
                      <p className="mt-0.5 text-[10px] font-semibold text-[#4A638D]">
                        Materi &amp; Quiz
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-2xl border border-white/95 bg-gradient-to-br from-white via-[#F4FAFF] to-[#DFF2FF] px-2.5 py-2 text-left shadow-[0_6px_16px_rgba(4,24,68,0.18)]">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50/90">
                      <svg viewBox="0 0 36 36" fill="none" className="h-7 w-7">
                        <path d="M13 22L10 33L15.5 29.5L18 33V22H13Z" fill="#086BFF" />
                        <path d="M23 22L26 33L20.5 29.5L18 33V22H23Z" fill="#38BDF8" />
                        <circle cx="18" cy="14.5" r="10" fill="#FBBF24" stroke="#FDE68A" strokeWidth="2" />
                        <path
                          d="M18 8.5L19.9 12.4L24.2 13L21.1 16L21.8 20.3L18 18.3L14.2 20.3L14.9 16L11.8 13L16.1 12.4L18 8.5Z"
                          fill="#FEF3C7"
                        />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold leading-tight text-[#072B61]">
                        Achievement Certificate
                      </p>
                      <p className="mt-0.5 text-[10px] font-semibold text-[#4A638D]">
                        Final Project
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Uncropped 3D Mascot: Raih Sertifikat */}
              <div
                aria-hidden="true"
                className="relative z-10 hidden h-[178px] w-[142px] shrink-0 self-end sm:block sm:h-[196px] sm:w-[156px]"
              >
                <Image
                  src="/images/journey/journey-04-raih-sertifikat.png"
                  alt=""
                  fill
                  sizes="160px"
                  className="origin-bottom select-none object-contain object-bottom pr-1.5 drop-shadow-[0_8px_16px_rgba(2,20,66,0.3)] transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                />
              </div>
            </div>

            {/* Single Center Vertical Glowing Connector Pin between Top & Bottom Right Cards */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            >
              <span className="h-3 w-3 rounded-full bg-gradient-to-br from-[#7DD3FC] to-[#086BFF] ring-2 ring-white shadow-[0_0_10px_rgba(8,107,255,0.65)]" />
              <span className="-my-0.5 h-3.5 w-1 bg-gradient-to-b from-[#38BDF8] to-[#086BFF]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#086BFF] ring-2 ring-white shadow-[0_0_8px_rgba(8,107,255,0.55)]" />
            </div>

            {/* Bottom Card: Sinergi AI + Mentor (Ice Sky → Sky Blue) + Mascot Interview/Mentor */}
            <div className="group relative flex flex-1 items-stretch justify-between gap-2 overflow-hidden rounded-[26px] border border-[#8BD2FF] bg-gradient-to-br from-white via-[#F3FAFF] to-[#DCEEFF] pl-5 shadow-[0_12px_32px_rgba(14,116,214,0.10)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#38BDF8] hover:shadow-[0_18px_38px_rgba(8,107,255,0.18)] sm:pl-6">
              {/* Flowing light smoke inside bottom card */}
              <svg
                aria-hidden="true"
                viewBox="0 0 420 220"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-50 transition-opacity duration-300 group-hover:opacity-90"
              >
                <defs>
                  <linearGradient id="sinergiCardSmoke" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                    <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#086BFF" stopOpacity="0.42" />
                  </linearGradient>
                </defs>
                <path
                  d="M120,220 C210,150 295,180 385,80 C405,58 418,40 430,20 L430,230 L120,230 Z"
                  fill="url(#sinergiCardSmoke)"
                />
              </svg>

              <div className="relative z-10 min-w-0 flex-1 self-center py-5 pr-1">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#38BDF8] to-[#086BFF] text-white ring-2 ring-white shadow-[0_4px_14px_rgba(8,107,255,0.3)]">
                    <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-extrabold leading-tight text-[#072B61]">
                      Sinergi AI + Mentor
                    </h3>
                    <p className="mt-1 text-[11.5px] leading-[1.45] text-[#35507A]">
                      Kecepatan analisis otomatis Review CV AI dipadukan dengan sesi konsultasi privat.
                    </p>
                  </div>
                </div>

                {/* 2 Connected Frosted Sub-Cards with Center ⇄ Bridge */}
                <div className="relative mt-3.5 grid grid-cols-2 items-center gap-5 sm:gap-6">
                  {/* Horizontal connector line + center ⇄ badge */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 items-center"
                  >
                    <span className="h-0.5 w-2.5 bg-[#38BDF8]" />
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#38BDF8] to-[#086BFF] text-white ring-2 ring-white shadow-[0_4px_12px_rgba(8,107,255,0.38)]">
                      <ArrowLeftRight className="h-3 w-3" />
                    </span>
                    <span className="h-0.5 w-2.5 bg-[#38BDF8]" />
                  </div>

                  <div className="flex items-center gap-2 rounded-2xl border border-white/95 bg-white/92 px-2.5 py-2 text-left shadow-[0_6px_16px_rgba(14,116,214,0.09)]">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#38BDF8] to-[#086BFF] text-white shadow-[0_4px_12px_rgba(8,107,255,0.3)]">
                      <Cpu className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold leading-tight text-[#072B61]">
                        Review CV AI
                      </p>
                      <p className="mt-0.5 text-[9.5px] font-semibold leading-tight text-[#4A638D]">
                        Cepat &amp; Objektif
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-2xl border border-white/95 bg-white/92 px-2.5 py-2 text-left shadow-[0_6px_16px_rgba(14,116,214,0.09)]">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#38BDF8] to-[#086BFF] text-white shadow-[0_4px_12px_rgba(8,107,255,0.3)]">
                      <Users className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold leading-tight text-[#072B61]">
                        Mentor 1-on-1
                      </p>
                      <p className="mt-0.5 text-[9.5px] font-semibold leading-tight text-[#4A638D]">
                        Personal &amp; Relevan
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Uncropped 3D Mascot: Interview / Mentor */}
              <div
                aria-hidden="true"
                className="relative z-10 hidden h-[178px] w-[142px] shrink-0 self-end sm:block sm:h-[196px] sm:w-[156px]"
              >
                <Image
                  src="/images/mentoring/pricing-interview-prep.png"
                  alt=""
                  fill
                  sizes="160px"
                  className="origin-bottom select-none object-contain object-bottom pr-1.5 drop-shadow-[0_8px_16px_rgba(7,43,97,0.18)] transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CORE PILLARS — Floating Depth Cards + Running Light Border + Bottom 3-Node Track */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EDF7FF] via-[#F7FBFF] to-[#E6F4FF] py-16 sm:py-20">
        {/* Silky Cyan-Blue Corner & Bottom Wave Backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <svg viewBox="0 0 1440 520" preserveAspectRatio="none" className="h-full w-full">
            <defs>
              <linearGradient id="pillarBgWaveTop" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.42" />
                <stop offset="55%" stopColor="#BAE6FD" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="pillarBgWaveBot" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.34" />
                <stop offset="50%" stopColor="#BAE6FD" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#086BFF" stopOpacity="0.38" />
              </linearGradient>
            </defs>
            <path d="M0,0 L420,0 C280,95 160,150 0,210 Z" fill="url(#pillarBgWaveTop)" />
            <path d="M1440,0 L1020,0 C1180,85 1300,135 1440,190 Z" fill="url(#pillarBgWaveTop)" />
            <path
              d="M0,445 C260,505 520,420 820,470 C1080,512 1280,445 1440,415 L1440,520 L0,520 Z"
              fill="url(#pillarBgWaveBot)"
            />
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Flanked Pill Eyebrow + Two-Tone Heading with Curved Underline */}
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-3">
              <span
                aria-hidden="true"
                className="hidden h-[2px] w-12 rounded-full bg-gradient-to-r from-transparent to-[#086BFF] sm:inline-block"
              />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/95 bg-white/90 px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#086BFF] shadow-[0_6px_18px_rgba(8,107,255,0.12)] backdrop-blur-xs">
                <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 text-[#086BFF]" fill="currentColor" aria-hidden="true">
                  <path d="M10 1L12.4 7.6L19 10L12.4 12.4L10 19L7.6 12.4L1 10L7.6 7.6L10 1Z" />
                </svg>
                Standar Kualitas BakatKita
              </span>
              <span
                aria-hidden="true"
                className="hidden h-[2px] w-12 rounded-full bg-gradient-to-l from-transparent to-[#086BFF] sm:inline-block"
              />
            </div>

            <h2 className="mt-3.5 text-2xl font-extrabold tracking-[-0.02em] text-[#072B61] sm:text-[2.1rem]">
              Prinsip yang Menjaga{" "}
              <span className="relative inline-block pb-2 text-[#086BFF]">
                Pengalaman Belajarmu
                <svg
                  aria-hidden="true"
                  viewBox="0 0 240 12"
                  fill="none"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -bottom-0.5 left-0 h-[7px] w-full"
                >
                  <path
                    d="M 4,8 C 76,2 164,2 236,8"
                    stroke="#38BDF8"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
          </div>

          {/* 3 Floating Depth Cards with Running Light Borders & Hover Lift */}
          <div className="mt-11 grid items-center gap-6 md:grid-cols-3 lg:gap-7">
            {CORE_PILLARS.map(({ num, title, desc, featured, floatDuration, floatDelay, surfaceClass, blurGlowClass }) => (
              <div
                key={num}
                className={`pillar-float-depth relative ${featured ? "md:-translate-y-3" : ""}`}
                style={{
                  animationDuration: floatDuration,
                  animationDelay: floatDelay,
                }}
              >
                {/* Hover-Lift Wrapper (isolated from float keyframe transform) */}
                <div className="group relative transition-transform duration-300 ease-out hover:-translate-y-2.5">
                  {/* Soft Blurred Sky Blue & Blue Electric Aura Behind Card */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -inset-2 rounded-[30px] bg-gradient-to-br opacity-55 blur-2xl transition-opacity duration-300 group-hover:opacity-95 ${blurGlowClass}`}
                  />

                  {/* Offset frosted ghost card behind for layered 3D depth */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 translate-x-1.5 translate-y-2 rounded-[26px] border transition-transform duration-300 group-hover:translate-x-2 group-hover:translate-y-2.5 ${
                      featured
                        ? "border-[#38BDF8]/45 bg-[#086BFF]/22 blur-[2px]"
                        : "border-sky-200/80 bg-white/60"
                    }`}
                  />

                  {/* Running Light Border Frame (stronger cyan glow on Center Card 02 & on hover) */}
                  <div
                    className={`relative rounded-[26px] p-[2.5px] transition-shadow duration-300 ${
                      featured
                        ? "shadow-[0_22px_54px_rgba(8,107,255,0.42),0_0_34px_rgba(56,217,255,0.52)] group-hover:shadow-[0_28px_64px_rgba(8,107,255,0.52),0_0_44px_rgba(56,217,255,0.68)]"
                        : "shadow-[0_14px_34px_rgba(14,116,214,0.16),0_0_18px_rgba(56,189,248,0.24)] group-hover:shadow-[0_24px_48px_rgba(8,107,255,0.28),0_0_30px_rgba(56,189,248,0.45)]"
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[26px]"
                    >
                      <div
                        className="stats-border-runner absolute left-1/2 top-1/2 h-[380%] w-[200%]"
                        style={{
                          background: featured
                            ? "conic-gradient(from 0deg, rgba(56,217,255,0.45) 0deg, rgba(255,255,255,1) 82deg, rgba(124,238,255,1) 108deg, rgba(8,107,255,0.45) 155deg, rgba(56,217,255,0.45) 245deg, rgba(255,255,255,1) 272deg, rgba(124,238,255,1) 298deg, rgba(56,217,255,0.45) 360deg)"
                            : "conic-gradient(from 0deg, rgba(125,211,252,0.45) 0deg, rgba(8,107,255,0.85) 85deg, rgba(255,255,255,1) 105deg, rgba(56,189,248,0.45) 150deg, rgba(125,211,252,0.45) 245deg, rgba(8,107,255,0.85) 275deg, rgba(255,255,255,1) 295deg, rgba(125,211,252,0.45) 360deg)",
                        }}
                      />
                    </div>

                    {/* Inner Card Surface (Sky Blue & Blue Electric Combination) */}
                    <div
                      className={`relative overflow-hidden rounded-[23.5px] bg-gradient-to-br p-6 sm:p-7 ${
                        featured ? "min-h-[300px]" : "min-h-[268px]"
                      } ${surfaceClass}`}
                    >
                      {/* Bottom-right silky corner wave accent */}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 260 110"
                        preserveAspectRatio="none"
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-24 w-full"
                      >
                        <defs>
                          <linearGradient id={`pillarCorner-${num}`} x1="0%" y1="100%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor={featured ? "#38D9FF" : "#7DD3FC"} stopOpacity="0" />
                            <stop offset="55%" stopColor={featured ? "#7CEEFF" : "#38BDF8"} stopOpacity={featured ? "0.45" : "0.4"} />
                            <stop offset="100%" stopColor={featured ? "#FFFFFF" : "#086BFF"} stopOpacity={featured ? "0.55" : "0.55"} />
                          </linearGradient>
                        </defs>
                        <path
                          d="M70,110 C135,72 195,90 260,32 L260,110 Z"
                          fill={`url(#pillarCorner-${num})`}
                        />
                      </svg>

                      {/* Top Row: Glossy Number Pill + Thin Accent Line */}
                      <div className="relative z-10 flex items-center gap-3">
                        <span
                          className={`inline-flex h-8 min-w-[48px] items-center justify-center rounded-xl px-3 text-[15px] font-black italic tabular-nums shadow-sm transition-transform duration-300 group-hover:scale-105 ${
                            featured
                              ? "bg-white text-[#086BFF] shadow-[0_6px_16px_rgba(2,20,66,0.24)]"
                              : "bg-gradient-to-r from-[#38BDF8] to-[#086BFF] text-white shadow-[0_6px_14px_rgba(8,107,255,0.28)]"
                          }`}
                        >
                          {num}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`h-[1.5px] flex-1 rounded-full ${
                            featured
                              ? "bg-gradient-to-r from-white/75 to-transparent"
                              : "bg-gradient-to-r from-[#086BFF]/55 to-transparent"
                          }`}
                        />
                      </div>

                      {/* Title + Short Accent Bar + Description */}
                      <h3
                        className={`relative z-10 mt-5 text-[19px] font-extrabold leading-snug tracking-[-0.015em] ${
                          featured ? "text-white" : "text-[#072B61]"
                        }`}
                      >
                        {title}
                      </h3>

                      <div
                        aria-hidden="true"
                        className={`relative z-10 mt-3 h-[3px] w-10 rounded-full transition-all duration-300 group-hover:w-14 ${
                          featured ? "bg-[#7CEEFF]" : "bg-[#086BFF]"
                        }`}
                      />

                      <p
                        className={`relative z-10 mt-3 text-[13.5px] leading-[1.6] ${
                          featured ? "text-sky-50/92" : "text-[#284470]"
                        }`}
                      >
                        {desc}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom 3-Node Luminous Progress Track (Desktop md+) */}
          <div
            aria-hidden="true"
            className="relative mx-auto mt-9 hidden max-w-4xl items-center justify-between px-12 md:flex"
          >
            <span className="absolute inset-x-14 top-1/2 h-[2px] -translate-y-1/2 bg-gradient-to-r from-[#7DD3FC] via-[#086BFF] to-[#7DD3FC] opacity-70" />
            <span className="relative z-10 h-4 w-4 rounded-full bg-gradient-to-br from-[#38BDF8] to-[#086BFF] ring-4 ring-white shadow-[0_0_12px_rgba(56,189,248,0.65)]" />
            <span className="relative z-10 h-5 w-5 rounded-full bg-gradient-to-br from-[#7CEEFF] via-[#086BFF] to-[#0052D4] ring-4 ring-white shadow-[0_0_18px_rgba(8,107,255,0.85)]" />
            <span className="relative z-10 h-4 w-4 rounded-full bg-gradient-to-br from-[#38BDF8] to-[#086BFF] ring-4 ring-white shadow-[0_0_12px_rgba(56,189,248,0.65)]" />
          </div>
        </div>
      </section>

      {/* CLOSING CTA — DUAL-MASCOT LAUNCHPAD PORTAL (KONSEP A) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Outer Running-Light Frame (5s orbit) */}
        <div className="relative rounded-[2.15rem] p-[2.5px] shadow-[0_22px_58px_rgba(8,107,255,0.26),0_0_28px_rgba(56,189,248,0.22)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2.15rem]"
          >
            <div
              className="stats-border-runner absolute left-1/2 top-1/2 h-[420%] w-[160%]"
              style={{
                background:
                  "conic-gradient(from 0deg, rgba(56,189,248,0.45) 0deg, rgba(125,211,252,0.6) 68deg, rgba(255,255,255,1) 90deg, rgba(56,229,255,1) 106deg, rgba(8,107,255,0.45) 148deg, rgba(56,189,248,0.45) 248deg, rgba(255,255,255,1) 270deg, rgba(56,229,255,1) 286deg, rgba(56,189,248,0.45) 360deg)",
              }}
            />
          </div>

          {/* Inner Luminous Sky Blue → Blue Electric Portal */}
          <div
            className="relative isolate overflow-hidden rounded-[2rem] px-6 text-center text-[#072B61] sm:px-10 lg:px-8"
            style={{
              background:
                "radial-gradient(ellipse at 50% 34%, #F2FAFF 0%, #C2E9FF 38%, #47BDFF 74%, #086BFF 100%)",
            }}
          >
            {/* Flowing Silk-Smoke Waves & Sparkles */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
              <div className="home-bg-glow absolute -left-20 top-1/4 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(8,107,255,0.34),transparent_70%)] blur-2xl" />
              <div className="home-bg-glow absolute -right-20 top-1/4 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(8,107,255,0.36),transparent_70%)] blur-2xl [animation-delay:-7s]" />

              <svg
                viewBox="0 0 1280 340"
                preserveAspectRatio="none"
                className="home-smoke-drift absolute inset-0 h-full w-full"
              >
                <defs>
                  <linearGradient id="aboutCtaSilkA" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#086BFF" stopOpacity="0.24" />
                    <stop offset="28%" stopColor="#38BDF8" stopOpacity="0.56" />
                    <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.88" />
                    <stop offset="78%" stopColor="#38BDF8" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#086BFF" stopOpacity="0.3" />
                  </linearGradient>
                  <linearGradient id="aboutCtaSilkB" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#086BFF" stopOpacity="0.3" />
                    <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.46" />
                    <stop offset="100%" stopColor="#0052D4" stopOpacity="0.42" />
                  </linearGradient>
                  <filter id="aboutCtaBlur" x="-10%" y="-15%" width="120%" height="130%">
                    <feGaussianBlur stdDeviation="14" />
                  </filter>
                  <filter id="aboutCtaGlow" x="-10%" y="-15%" width="120%" height="130%">
                    <feGaussianBlur stdDeviation="5" />
                  </filter>
                </defs>
                <path
                  d="M-40,300 C200,225 420,320 650,268 C880,218 1070,305 1320,205 L1320,360 L-40,360 Z"
                  fill="url(#aboutCtaSilkB)"
                  filter="url(#aboutCtaBlur)"
                />
                <path
                  d="M-40,260 C230,340 460,242 690,295 C910,342 1090,255 1320,145"
                  fill="none"
                  stroke="url(#aboutCtaSilkA)"
                  strokeWidth="16"
                  strokeLinecap="round"
                  filter="url(#aboutCtaBlur)"
                />
                <path
                  d="M-30,280 C245,335 465,258 695,302 C915,340 1095,250 1310,162"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.88"
                  strokeWidth="4"
                  strokeLinecap="round"
                  filter="url(#aboutCtaGlow)"
                />
              </svg>

              {/* Twinkling 4-point sparkles */}
              <svg
                viewBox="0 0 24 24"
                className="home-sparkle absolute left-[22%] top-[16%] hidden h-5 w-5 text-[#086BFF] drop-shadow-[0_0_8px_rgba(255,255,255,0.95)] lg:block"
                fill="currentColor"
              >
                <path d="M12 0L14.3 9.7L24 12L14.3 14.3L12 24L9.7 14.3L0 12L9.7 9.7Z" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                className="home-sparkle absolute right-[22%] top-[18%] hidden h-5 w-5 text-white drop-shadow-[0_0_10px_rgba(8,107,255,0.75)] [animation-delay:-1.9s] lg:block"
                fill="currentColor"
              >
                <path d="M12 0L14.3 9.7L24 12L14.3 14.3L12 24L9.7 14.3L0 12L9.7 9.7Z" />
              </svg>
            </div>

            {/* 3-Column Dual-Mascot Composition: Left Compass Mascot | Center Copy & CTAs | Right Certificate Mascot */}
            <div className="relative z-10 grid items-end gap-4 lg:grid-cols-[minmax(185px,0.52fr)_minmax(0,1.46fr)_minmax(185px,0.52fr)]">
              {/* LEFT MASCOT: Memulai Perjalanan (Kompas) */}
              <div
                aria-hidden="true"
                className="relative hidden h-[265px] w-full items-end justify-start pt-4 lg:flex xl:h-[285px]"
              >
                <Image
                  src="/images/mentoring/pricing-career-consultation.png"
                  alt=""
                  width={340}
                  height={340}
                  sizes="220px"
                  className="h-full w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_14px_24px_rgba(7,43,97,0.22)]"
                />
              </div>

              {/* CENTER CONTENT */}
              <div className="mx-auto max-w-2xl self-center py-9 sm:py-11">
                <h2 className="text-[1.45rem] font-extrabold leading-[1.18] tracking-[-0.02em] text-[#072B61] sm:text-[1.95rem] lg:text-[2.05rem]">
                  <span className="block lg:whitespace-nowrap">
                    Siap Mulai Perjalanan Kariermu
                  </span>
                  <span className="mt-2 inline-flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                    <span>Bersama</span>
                    <Image
                      src="/images/branding/font.png"
                      alt="BakatKita"
                      width={2172}
                      height={724}
                      sizes="(max-width: 639px) 180px, 250px"
                      className="-my-2 -mt-3 inline-block h-14 w-auto select-none object-contain drop-shadow-[0_4px_14px_rgba(255,255,255,0.85)] sm:h-[64px] lg:h-[74px]"
                    />
                    <span>?</span>
                  </span>
                </h2>

                <p className="mx-auto mt-3.5 max-w-xl text-sm font-medium leading-6 text-[#1B3A6B] sm:text-[15px]">
                  Temukan potensi terbaikmu lewat Career Discovery, ikuti program terstruktur, atau
                  konsultasikan langsung rencana kariermu bersama mentor praktisi.
                </p>

                <div className="mt-6 flex flex-col justify-center gap-3.5 sm:flex-row">
                  <Link
                    href="/career-discovery"
                    className="home-cta-primary relative inline-flex min-h-[46px] items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-[#0EA5E9] via-[#086BFF] to-[#0052D4] px-7 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(8,107,255,0.36),inset_0_1px_0_rgba(255,255,255,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
                  >
                    <span
                      aria-hidden="true"
                      className="home-cta-shine pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/75 to-transparent"
                    />
                    <span className="relative z-10">Mulai Career Discovery</span>
                  </Link>
                  <Link
                    href="/mentoring"
                    className="home-cta-secondary inline-flex min-h-[46px] items-center justify-center rounded-full border border-white/90 bg-white/92 px-7 text-sm font-bold text-[#072B61] shadow-[0_8px_22px_rgba(8,107,255,0.16)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#086BFF] hover:bg-white hover:text-[#086BFF] hover:shadow-[0_12px_26px_rgba(8,107,255,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
                  >
                    Lihat Layanan Mentoring
                  </Link>
                </div>
              </div>

              {/* RIGHT MASCOT: Mencapai Karier Impian (Selebrasi Sertifikat) */}
              <div
                aria-hidden="true"
                className="relative hidden h-[265px] w-full items-end justify-end pt-4 lg:flex xl:h-[285px]"
              >
                <Image
                  src="/images/journey/journey-04-raih-sertifikat.png"
                  alt=""
                  width={340}
                  height={340}
                  sizes="220px"
                  className="h-full w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_14px_24px_rgba(7,43,97,0.22)]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
