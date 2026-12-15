"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  FileSearch,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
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
    icon: Compass,
    accent: "from-[#38BDF8] to-[#086BFF]",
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
    icon: BookOpen,
    accent: "from-[#0EA5E9] to-[#0755D9]",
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
    icon: FileSearch,
    accent: "from-[#22D3EE] to-[#0284C7]",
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
    icon: Users,
    accent: "from-[#086BFF] to-[#1D4ED8]",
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
    title: "Terarah Sejak Langkah Pertama",
    desc: "Peserta tidak dibiarkan memilih kelas secara acak. Semua dimulai dari pemetaan minat RIASEC, pilihan Career Path, dan analisis Skill Gap.",
    icon: Target,
  },
  {
    title: "Evaluasi Nyata Berbasis Rubrik",
    desc: "Final Project diperiksa oleh mentor terverifikasi menggunakan rubrik penilaian objektif—memastikan standar kompetensi benar-benar tercapai.",
    icon: Layers,
  },
  {
    title: "Kredibilitas yang Dapat Diverifikasi",
    desc: "Sertifikat kelulusan dan pencapaian memiliki token verifikasi publik, sehingga portofolio peserta lebih meyakinkan di mata rekruter.",
    icon: ShieldCheck,
  },
];

export default function AboutUsView() {
  const prefersReducedMotion = useReducedMotion();
  const [activeNodeId, setActiveNodeId] = useState(ECOSYSTEM_NODES[0].id);
  const [visionTab, setVisionTab] = useState("visi");

  const activeNode =
    ECOSYSTEM_NODES.find((node) => node.id === activeNodeId) || ECOSYSTEM_NODES[0];
  const ActiveNodeIcon = activeNode.icon;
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
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      selected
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
                <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/82 to-transparent" />
              </div>

              <div className="relative z-10 max-w-[82%] sm:max-w-[76%]">
                <div className="flex items-start gap-4">
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${activeNode.accent} text-white shadow-md`}
                  >
                    <ActiveNodeIcon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#086BFF]">
                      Tahap {activeNode.step} — {activeNode.label}
                    </p>
                    <h2 className="mt-1 text-lg font-extrabold text-[#092B70] sm:text-xl">
                      {activeNode.title}
                    </h2>
                  </div>
                </div>

                <p className="mt-3.5 max-w-[92%] text-sm leading-relaxed text-[#2C4570]">
                  {activeNode.summary}
                </p>

                <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#CFE5FF] bg-white/90 px-3.5 py-2.5 text-xs font-semibold text-[#0755D9] backdrop-blur-xs">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Output: {activeNode.output}</span>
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
          {/* Interactive Vision & Mission Card (7 cols) */}
          <div className="rounded-[28px] border border-sky-100 bg-white p-6 shadow-[0_14px_38px_rgba(16,95,190,0.07)] sm:p-8 lg:col-span-7">
            <div className="inline-flex rounded-full bg-sky-50 p-1">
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
                    className={`relative rounded-full px-5 py-2 text-xs font-bold transition ${
                      isSelected ? "text-[#105fbe]" : "text-slate-500 hover:text-[#092B70]"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId={prefersReducedMotion ? undefined : "about-vision-pill"}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.14em] text-[#086BFF]">
              {activeStatement.badge}
            </p>
            <h3 className="mt-2 text-xl font-extrabold leading-snug text-[#092B70] sm:text-2xl">
              {activeStatement.headline}
            </h3>

            <ul className="mt-5 space-y-3">
              {activeStatement.points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-slate-600">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#086BFF]" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Stacked Bento Cards (5 cols) */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            <div className="flex-1 rounded-[28px] bg-gradient-to-br from-[#092B70] to-[#086BFF] p-6 text-white shadow-[0_18px_40px_rgba(8,107,255,0.22)] sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
                  <Award className="h-5 w-5 text-[#77E9FF]" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-extrabold">Dua Tingkatan Sertifikat</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-white/85">
                BakatKita memisahkan{" "}
                <strong className="text-white">Completion Certificate</strong> (menyelesaikan materi
                &amp; quiz) dan <strong className="text-white">Achievement Certificate</strong>{" "}
                (proyek akhir disetujui mentor dengan skor rubrik).
              </p>
            </div>

            <div className="flex-1 rounded-[28px] border border-sky-100 bg-gradient-to-br from-white to-[#EAF4FF] p-6 shadow-[0_12px_32px_rgba(16,95,190,0.06)] sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F2FF] text-[#105fbe]">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-extrabold text-[#092B70]">Sinergi AI + Mentor</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Kecepatan analisis otomatis Review CV AI dipadukan dengan sesi konsultasi privat
                bersama praktisi agar keputusan karier tetap manusiawi dan relevan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CORE PILLARS */}
      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#086BFF]">
              Standar Kualitas BakatKita
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#092B70] sm:text-3xl">
              Prinsip yang Menjaga Pengalaman Belajarmu
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {CORE_PILLARS.map(({ title, desc, icon: Icon }) => (
              <div
                key={title}
                className="group rounded-[26px] border border-slate-200/90 bg-gradient-to-b from-white to-[#F5FAFF] p-6 shadow-[0_10px_28px_rgba(16,43,85,0.05)] transition duration-300 hover:-translate-y-1.5 hover:border-sky-300 hover:shadow-[0_18px_40px_rgba(8,107,255,0.14)] sm:p-7"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F2FF] text-[#105fbe] transition-transform duration-300 group-hover:scale-105">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-extrabold text-[#092B70]">{title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-[#38BDF8] via-[#1D7AFC] to-[#086BFF] px-6 py-12 text-center text-white shadow-[0_22px_54px_rgba(8,107,255,0.28)] sm:px-10">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Siap Mulai Perjalanan Kariermu Bersama BakatKita?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
            Temukan potensi terbaikmu lewat Career Discovery, ikuti program terstruktur, atau
            konsultasikan langsung rencana kariermu bersama mentor praktisi.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/career-discovery"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-white px-6 text-sm font-bold text-[#0755D9] shadow-md transition hover:bg-[#E8F2FF]"
            >
              Mulai Career Discovery
            </Link>
            <Link
              href="/mentoring"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-white/45 bg-white/10 px-6 text-sm font-bold text-white transition hover:bg-white/20"
            >
              Lihat Layanan Mentoring
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
