"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  FileCheck2,
  FolderGit2,
  MessageSquareText,
  ShieldCheck,
  UserCheck,
  Wallet,
} from "lucide-react";
import { formatIdr } from "@/components/mentoring/mentoring-status-badge";
import {
  CATEGORY_DETAILS_MAP,
  categoryCodeToSlug,
} from "@/lib/mentoring/mentoring-category-meta";

const CATEGORY_ICONS = {
  CAREER_CONSULTATION: Briefcase,
  PROJECT_MENTORING: FolderGit2,
  HUMAN_CV_REVIEW: FileCheck2,
  INTERVIEW_PREP: MessageSquareText,
};

const HANGING_BENEFITS = [
  {
    title: "Bimbingan 1-on-1 Terfokus",
    description:
      "Diskusi privat penuh selama sesi berlangsung tanpa berbagi waktu dengan peserta lain, fokus pada target spesifik Anda.",
    topStrip: "bg-sky-200/80",
    cordColor: "bg-sky-500",
    ringColor: "border-sky-500",
    dividerColor: "bg-sky-200",
    glowShadow: "shadow-[0_14px_28px_rgba(37,99,235,0.12)]",
    tiltClass: "lg:-rotate-1 lg:mt-1",
  },
  {
    title: "Catatan Sesi & Action Items",
    description:
      "Setiap sesi dilengkapi ringkasan tertulis dari mentor sehingga rencana perbaikan setelah sesi tetap jelas dan terukur.",
    topStrip: "bg-amber-200/80",
    cordColor: "bg-amber-500",
    ringColor: "border-amber-500",
    dividerColor: "bg-amber-200",
    glowShadow: "shadow-[0_14px_28px_rgba(245,158,11,0.13)]",
    tiltClass: "lg:rotate-1 lg:mt-3",
  },
  {
    title: "Terhubung dengan Ekosistem Belajar",
    description:
      "Anda dapat melampirkan konteks progres LMS, hasil Career Discovery, atau hasil Review CV AI saat memesan sesi.",
    topStrip: "bg-purple-200/80",
    cordColor: "bg-purple-500",
    ringColor: "border-purple-500",
    dividerColor: "bg-purple-200",
    glowShadow: "shadow-[0_14px_28px_rgba(147,51,234,0.12)]",
    tiltClass: "lg:-rotate-1 lg:mt-0",
  },
  {
    title: "Jadwal Transparan Zona WIB",
    description:
      "Slot waktu yang tampil disinkronkan secara real-time dengan ketersediaan mentor terverifikasi tanpa proses tunggu manual.",
    topStrip: "bg-teal-200/80",
    cordColor: "bg-teal-500",
    ringColor: "border-teal-500",
    dividerColor: "bg-teal-200",
    glowShadow: "shadow-[0_14px_28px_rgba(20,184,166,0.13)]",
    tiltClass: "lg:rotate-1 lg:mt-2",
  },
];

const TIMELINE_STEPS = [
  {
    step: "01",
    title: "Pilih Layanan Mentoring",
    description:
      "Tentukan kategori konsultasi yang paling sesuai dengan kebutuhan karier, project, CV, atau persiapan interview Anda.",
    badgeBg: "bg-[#38BDF8]",
    barBg: "bg-[#38BDF8]",
    ringBorder: "border-[#38BDF8]",
    bottomWave: "bg-sky-100/80",
    cardTint: "bg-white",
    cableOffsetClass: "lg:mt-[29px]",
    cordHeightClass: "lg:h-8",
    tiltClass: "lg:-rotate-1",
  },
  {
    step: "02",
    title: "Pilih Mentor & Jadwal WIB",
    description:
      "Masuk ke halaman detail kategori, pilih mentor terverifikasi, lalu tentukan tanggal dan slot waktu yang tersedia.",
    badgeBg: "bg-[#2563EB]",
    barBg: "bg-[#2563EB]",
    ringBorder: "border-[#2563EB]",
    bottomWave: "bg-blue-100/75",
    cardTint: "bg-[#fbfdff]",
    cableOffsetClass: "lg:mt-[37px]",
    cordHeightClass: "lg:h-12",
    tiltClass: "lg:rotate-1",
  },
  {
    step: "03",
    title: "Pembayaran Aman & Terkonfirmasi",
    description:
      "Selesaikan pembayaran melalui Virtual Account atau E-Wallet. Jadwal sesi langsung terkonfirmasi setelah pembayaran berhasil.",
    badgeBg: "bg-[#1D4ED8]",
    barBg: "bg-[#1D4ED8]",
    ringBorder: "border-[#1D4ED8]",
    bottomWave: "bg-indigo-100/70",
    cardTint: "bg-[#fcfdff]",
    cableOffsetClass: "lg:mt-[37px]",
    cordHeightClass: "lg:h-7",
    tiltClass: "lg:-rotate-1",
  },
  {
    step: "04",
    title: "Ikuti Sesi & Terima Ringkasan",
    description:
      "Akses link meeting dari menu Sesi Mentoring Saya, ikuti bimbingan live 1-on-1, dan baca catatan hasil dari mentor.",
    badgeBg: "bg-[#0EA5E9]",
    barBg: "bg-[#0EA5E9]",
    ringBorder: "border-[#0EA5E9]",
    bottomWave: "bg-sky-100/75",
    cardTint: "bg-white",
    cableOffsetClass: "lg:mt-[29px]",
    cordHeightClass: "lg:h-11",
    tiltClass: "lg:rotate-1",
  },
];

const ADVANTAGES = [
  {
    title: "Mentor Praktisi Terverifikasi",
    description:
      "Hanya mentor berstatus VERIFIED yang dapat membuka layanan Mentoring dan menerima booking peserta.",
    icon: UserCheck,
    iconBox: "bg-sky-50 text-[#105fbe] shadow-[0_8px_18px_rgba(16,95,190,0.12)]",
    barColor: "bg-[#105fbe]",
    cornerTint: "from-transparent to-sky-50/70",
  },
  {
    title: "Perlindungan Pembatalan H-6 & Dispute",
    description:
      "Pembatalan mandiri hingga H-6 jam berhak atas pengembalian dana penuh, disertai mekanisme dispute 48 jam yang ditinjau Admin.",
    icon: ShieldCheck,
    iconBox: "bg-purple-50 text-purple-600 shadow-[0_8px_18px_rgba(147,51,234,0.12)]",
    barColor: "bg-purple-500",
    cornerTint: "from-transparent to-purple-50/70",
  },
  {
    title: "Biaya Jelas Tanpa Biaya Tersembunyi",
    description:
      "Tarif per kategori ditampilkan secara transparan sejak awal sebelum Anda memilih jadwal maupun metode pembayaran.",
    icon: Wallet,
    iconBox: "bg-emerald-50 text-emerald-600 shadow-[0_8px_18px_rgba(16,185,129,0.12)]",
    barColor: "bg-emerald-500",
    cornerTint: "from-transparent to-emerald-50/70",
  },
];

export default function MentoringCatalogView({
  initialCategories = [],
  isAuthenticated = false,
}) {
  function scrollToServices(event) {
    event.preventDefault();
    const target = document.getElementById("pilihan-layanan");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <main className="min-h-screen overflow-x-clip bg-[#f4f9ff] pb-16 pt-6 sm:pt-8">
      <div className="mx-auto max-w-6xl space-y-14 px-4 sm:px-6 lg:px-8">
        {/* 1. HERO BANNER — Target Desain mentoring.png */}
        <section
          aria-labelledby="mentoring-hero-title"
          className="relative overflow-hidden rounded-[26px] border border-white/85 shadow-[0_18px_48px_rgba(14,116,214,0.12)] sm:rounded-[32px]"
          style={{
            background:
              "linear-gradient(108deg, #F5FAFF 0%, #FFFFFF 34%, #DBF0FF 62%, #6AC8FF 84%, #1C8BFF 100%)",
          }}
        >
          {/* Decorative Soft Glow & Layered Waves */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <div
              className="absolute right-[6%] top-[4%] h-[320px] w-[320px] rounded-full blur-3xl sm:h-[380px] sm:w-[380px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(186,230,253,0.68) 0%, rgba(56,189,248,0.28) 52%, transparent 74%)",
              }}
            />

            <svg
              viewBox="0 0 1280 390"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="mentoringWaveBack" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#93D5FF" stopOpacity="0.18" />
                  <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.54" />
                </linearGradient>
                <linearGradient id="mentoringWaveFront" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.24" />
                  <stop offset="48%" stopColor="#38BDF8" stopOpacity="0.48" />
                  <stop offset="100%" stopColor="#086BFF" stopOpacity="0.74" />
                </linearGradient>
              </defs>

              <path
                d="M 480,390 C 630,330 740,235 920,210 C 1075,188 1180,130 1280,82 L 1280,390 Z"
                fill="url(#mentoringWaveBack)"
              />
              <path
                d="M 160,390 C 340,350 480,285 655,300 C 825,315 950,365 1110,338 C 1188,325 1236,288 1280,258 L 1280,390 Z"
                fill="url(#mentoringWaveFront)"
              />
              <path
                d="M 160,390 C 340,350 480,285 655,300 C 825,315 950,365 1110,338 C 1188,325 1236,288 1280,258"
                fill="none"
                stroke="rgba(255, 255, 255, 0.72)"
                strokeWidth="2.2"
              />
            </svg>
          </div>

          <div className="relative z-10 grid items-center gap-6 lg:min-h-[350px] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-4">
            {/* LEFT CONTENT */}
            <div className="px-6 pb-2 pt-7 sm:px-9 sm:pt-9 lg:py-10 lg:pl-12 lg:pr-2">
              <h1
                id="mentoring-hero-title"
                className="text-[26px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#092B70] sm:text-[34px] lg:text-[38px]"
              >
                <span className="block">Mentoring Privat 1-on-1 Bersama</span>
                <span className="mt-1 block">
                  Praktisi{" "}
                  <span className="relative inline-block pb-2 align-baseline">
                    <Image
                      src="/images/branding/font.png"
                      alt="BakatKita"
                      width={2172}
                      height={724}
                      priority
                      className="-my-[0.2em] inline-block h-[1.36em] w-auto align-[-0.12em] object-contain"
                    />
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 220 12"
                      fill="none"
                      className="pointer-events-none absolute -bottom-0.5 left-0 h-[7px] w-full overflow-visible"
                    >
                      <defs>
                        <linearGradient id="mentoringHeroUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#086BFF" stopOpacity="0.95" />
                          <stop offset="68%" stopColor="#38BDF8" stopOpacity="0.88" />
                          <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.28" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 2,8 C 66,3 154,2 218,7"
                        stroke="url(#mentoringHeroUnderline)"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </span>
              </h1>

              <p className="mt-3.5 max-w-[500px] text-[14px] font-medium leading-[1.6] text-[#3E5680] sm:text-[15px]">
                Dapatkan arahan langsung untuk perencanaan karier, review final project, bedah CV,
                hingga simulasi wawancara kerja bersama mentor terverifikasi sesuai jadwal pilihan
                Anda.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <a
                  href="#pilihan-layanan"
                  onClick={scrollToServices}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-[14px] bg-gradient-to-r from-[#086BFF] to-[#0055E6] px-6 text-[14px] font-bold text-white shadow-[0_10px_24px_rgba(8,107,255,0.3)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_14px_28px_rgba(8,107,255,0.38)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
                >
                  Pilih Layanan Mentoring
                </a>
                <Link
                  href={isAuthenticated ? "/mentoring/sessions" : "/login?redirect=%2Fmentoring%2Fsessions"}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-[14px] border border-[#CFE5FF] bg-white px-6 text-[14px] font-bold text-[#092B70] shadow-[0_6px_18px_rgba(14,116,214,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-[#7DD3FC] hover:text-[#086BFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
                >
                  Lihat Sesi Saya
                </Link>
              </div>
            </div>

            {/* RIGHT AVATAR */}
            <div className="relative flex h-[265px] w-full items-end justify-center px-4 sm:h-[310px] lg:h-[355px] lg:justify-end lg:px-0 lg:pr-4">
              <Image
                src="/images/mentoring/avatar-banner.png"
                alt="Mentor Praktisi BakatKita"
                width={1390}
                height={1132}
                priority
                sizes="(max-width: 1024px) 90vw, 450px"
                className="h-full w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_14px_28px_rgba(9,43,112,0.2)]"
              />
            </div>
          </div>
        </section>

        {/* 2. PILIH LAYANAN MENTORING — Referensi Gambar 2 */}
        <section id="pilihan-layanan" className="scroll-mt-24 space-y-6">
          <div>
            <h2 className="text-xl font-extrabold text-public-navy sm:text-2xl">
              Pilih Layanan Mentoring
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Pilih salah satu kategori layanan di bawah ini untuk melihat detail materi, daftar
              mentor, dan jadwal sesi yang tersedia.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {initialCategories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.code] || Briefcase;
              const slug = categoryCodeToSlug(cat.code);
              const meta = CATEGORY_DETAILS_MAP[cat.code];

              return (
                <Link
                  key={cat.code}
                  href={`/mentoring/${encodeURIComponent(slug)}`}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_4px_14px_rgba(16,43,85,0.04)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#105fbe] hover:bg-[#f8fbff] hover:shadow-[0_18px_36px_rgba(16,95,190,0.14)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105fbe]"
                >
                  <div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-[#105fbe] transition-colors duration-300 group-hover:bg-[#105fbe] group-hover:text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-extrabold text-public-navy transition-colors duration-300 group-hover:text-[#105fbe]">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-slate-600">
                      {meta?.tagline || cat.description}
                    </p>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {cat.durationMinutes} Menit
                      </span>
                      <span className="text-sm font-extrabold text-[#105fbe]">
                        {formatIdr(cat.priceIdr)}
                      </span>
                    </div>
                    <span className="inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-sky-50 px-3 text-xs font-extrabold text-[#105fbe] transition-colors duration-300 group-hover:bg-[#105fbe] group-hover:text-white">
                      Lihat Detail &amp; Pilih Jadwal
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3. BENEFIT YANG ANDA DAPATKAN — Referensi Gambar 3 (Hanging Cards) */}
        <section className="space-y-7">
          <div className="max-w-2xl">
            <h2 className="text-xl font-extrabold text-public-navy sm:text-2xl">
              Benefit yang{" "}
              <span className="relative inline-block text-[#105fbe]">
                Anda Dapatkan
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 12"
                  className="absolute -bottom-1.5 left-0 h-2.5 w-full"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 8 Q90 1 178 7"
                    fill="none"
                    stroke="#2b7de9"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
            <p className="mt-2.5 text-sm text-slate-600">
              Setiap sesi mentoring dirancang agar peserta pulang dengan kejelasan arah, evaluasi
              konkret, dan langkah tindak lanjut yang terdokumentasi.
            </p>
          </div>

          <div className="grid gap-6 pt-3 sm:grid-cols-2 lg:grid-cols-4">
            {HANGING_BENEFITS.map((item) => (
              <div key={item.title} className={`relative pt-6 ${item.tiltClass} transition-transform duration-200 hover:rotate-0`}>
                {/* Two thin hanging cords */}
                <div className="pointer-events-none absolute inset-x-7 top-0 flex justify-between" aria-hidden="true">
                  <div className="flex flex-col items-center">
                    <span className={`h-7 w-0.5 ${item.cordColor}`} />
                    <span className={`-mt-1 h-2.5 w-2.5 rounded-full border-2 bg-white ${item.ringColor}`} />
                  </div>
                  <div className="flex flex-col items-center">
                    <span className={`h-7 w-0.5 ${item.cordColor}`} />
                    <span className={`-mt-1 h-2.5 w-2.5 rounded-full border-2 bg-white ${item.ringColor}`} />
                  </div>
                </div>

                <div
                  className={`h-full overflow-hidden rounded-2xl border border-slate-100 bg-white ${item.glowShadow}`}
                >
                  <div className={`h-2.5 w-full ${item.topStrip}`} />
                  <div className="p-5 text-center sm:p-6">
                    <h3 className="text-sm font-extrabold text-public-navy sm:text-base">
                      {item.title}
                    </h3>
                    <div className={`mx-auto my-3 h-0.5 w-20 rounded-full ${item.dividerColor}`} />
                    <p className="text-xs leading-5 text-slate-600">{item.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. ALUR MENGIKUTI SESI MENTORING — Referensi Gambar 4 (Hanging Timeline) */}
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-extrabold text-public-navy sm:text-2xl">
              Alur Mengikuti{" "}
              <span className="relative inline-block text-[#105fbe]">
                Sesi Mentoring
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 12"
                  className="absolute -bottom-1.5 left-0 h-2.5 w-full"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 8 Q90 2 178 7"
                    fill="none"
                    stroke="#2b7de9"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
            <p className="mt-2.5 text-sm text-slate-600">
              Empat langkah sederhana dari pemilihan layanan hingga sesi bimbingan berlangsung.
            </p>
          </div>

          <div className="relative">
            {/* Desktop curved horizontal hanging cable (#38BDF8 -> #2563EB -> #1D4ED8) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 64"
              className="pointer-events-none absolute inset-x-0 top-0 hidden h-[64px] w-full lg:block"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="mentoring-cable-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="50%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>
              </defs>
              <path
                d="M 16 24 Q 500 52 984 24"
                fill="none"
                stroke="url(#mentoring-cable-grad)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle cx="16" cy="24" r="6" fill="#ffffff" stroke="#38BDF8" strokeWidth="3" />
              <circle cx="984" cy="24" r="6" fill="#ffffff" stroke="#1D4ED8" strokeWidth="3" />
            </svg>

            {/* Mobile & Tablet vertical gradient line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-6 left-4 top-6 w-1 rounded-full lg:hidden"
              style={{
                background: "linear-gradient(180deg, #38BDF8 0%, #2563EB 50%, #1D4ED8 100%)",
              }}
            />

            <div className="grid gap-5 pl-11 sm:pl-12 lg:grid-cols-4 lg:gap-5 lg:pl-0">
              {TIMELINE_STEPS.map((item) => (
                <div key={item.step} className="relative flex flex-col">
                  {/* Mobile & Tablet node connected to vertical gradient line */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-11 top-6 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-xs font-extrabold text-white shadow-sm sm:-left-12 lg:hidden ${item.badgeBg}`}
                  >
                    {item.step}
                  </span>

                  {/* Desktop vertical cord anchored right on the curved cable */}
                  <div
                    aria-hidden="true"
                    className={`relative hidden lg:flex lg:flex-col lg:items-center ${item.cableOffsetClass}`}
                  >
                    <span
                      className={`h-3 w-3 rounded-full border-2 bg-white shadow-2xs ${item.ringBorder}`}
                    />
                    <span
                      className={`w-0.5 bg-gradient-to-b from-blue-500/75 to-blue-600/85 ${item.cordHeightClass}`}
                    />
                  </div>

                  {/* Card + attached hanging clip badge */}
                  <div
                    className={`group relative flex-1 transition-transform duration-300 ease-out hover:-translate-y-1 hover:rotate-0 lg:-mt-1 ${item.tiltClass}`}
                  >
                    {/* Hanging number clip attached flush to top of card */}
                    <div className="relative z-20 flex justify-center">
                      <span
                        className={`inline-flex h-8 min-w-[54px] items-center justify-center rounded-xl border-2 border-white px-3 text-xs font-extrabold text-white shadow-md ${item.badgeBg}`}
                      >
                        {item.step}
                      </span>
                    </div>

                    <div
                      className={`relative -mt-3 h-full overflow-hidden rounded-2xl border border-slate-100 p-5 pt-7 shadow-[0_12px_28px_rgba(16,43,85,0.06)] transition-shadow duration-300 group-hover:shadow-[0_18px_34px_rgba(37,99,235,0.12)] ${item.cardTint}`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span className={`mt-0.5 h-5 w-1 shrink-0 rounded-full ${item.barBg}`} />
                        <h3 className="text-sm font-extrabold text-public-navy">{item.title}</h3>
                      </div>
                      <p className="mt-2.5 text-xs leading-5 text-slate-600">{item.description}</p>
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -bottom-3 right-0 h-6 w-3/4 rounded-tl-full opacity-75 ${item.bottomWave}`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. KEUNGGULAN MENTORING BAKATKITA — Referensi Gambar 5 */}
        <section className="relative overflow-hidden rounded-3xl border border-sky-100 bg-white p-6 shadow-[0_14px_34px_rgba(16,43,85,0.05)] sm:p-9">
          <div className="relative">
            <span className="block h-1 w-10 rounded-full bg-[#105fbe]" />
            <h2 className="mt-3 text-xl font-extrabold text-public-navy sm:text-2xl">
              Keunggulan Mentoring <span className="text-[#105fbe]">BakatKita</span>
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Alasan mengapa mentoring di BakatKita menjadi pilihan tepat untuk pengembangan karier Anda.
            </p>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {ADVANTAGES.map((adv) => {
              const Icon = adv.icon;
              return (
                <div
                  key={adv.title}
                  className={`relative overflow-hidden rounded-2xl border border-slate-100 bg-gradient-to-br p-5 shadow-[0_6px_18px_rgba(16,43,85,0.04)] ${adv.cornerTint}`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${adv.iconBox}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-start gap-2">
                        <span className={`mt-1 h-4 w-0.5 shrink-0 rounded-full ${adv.barColor}`} />
                        <h3 className="text-sm font-extrabold text-public-navy">{adv.title}</h3>
                      </div>
                      <p className="mt-2 text-xs leading-5 text-slate-600">{adv.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Blue CTA Banner */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#0d58be] via-[#1066d1] to-[#1d84e8] px-5 py-4 text-white shadow-[0_10px_24px_rgba(16,95,190,0.2)] sm:px-6">
            <div className="flex items-center gap-3 text-xs font-semibold sm:text-sm">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/35 bg-white/10">
                <CheckCircle2 className="h-4 w-4 text-white" aria-hidden="true" />
              </span>
              <span>
                Siap memulai? Pilih salah satu kategori layanan di atas untuk melihat jadwal mentor yang tersedia.
              </span>
            </div>
            <a
              href="#pilihan-layanan"
              onClick={scrollToServices}
              className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-white px-5 text-xs font-extrabold text-[#105fbe] shadow-sm transition hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Lihat Pilihan Layanan
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
