"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  ChartNoAxesCombined,
  CheckCircle2,
  CircleHelp,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Gift,
  GraduationCap,
  Layers,
} from "lucide-react";

const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    title: "Kerjakan Assessment",
    description: "Jawab pertanyaan singkat sesuai minat dan preferensimu.",
    icon: ClipboardCheck,
  },
  {
    step: 2,
    title: "Lihat Hasil Analisis",
    description: "Dapatkan profil kepribadian dan rekomendasi arah karier.",
    icon: ChartNoAxesCombined,
  },
  {
    step: 3,
    title: "Mulai Kembangkan Diri",
    description: "Jelajahi program belajar sesuai rekomendasi kariermu.",
    icon: GraduationCap,
  },
];

const ASSESSMENT_INFO_ROWS = [
  { label: "Jumlah Pertanyaan", value: "36 Pertanyaan", icon: CircleHelp },
  { label: "Dimensi Penilaian", value: "6 Dimensi", icon: Layers },
  { label: "Estimasi Waktu", value: "± 10–15 Menit", icon: Clock },
];

const OUTCOME_ITEMS = [
  "Profil minat karier (RIASEC).",
  "Rekomendasi arah karier.",
  "Saran pengembangan skill yang relevan.",
];

export default function CareerDiscoveryIntro({
  starting = false,
  onStart,
  error = "",
  notice = "",
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="min-h-screen w-full"
      style={{
        background:
          "linear-gradient(180deg, #ECF6FF 0%, #F4F9FF 44%, #F8FBFF 100%)",
      }}
    >
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
      {/* HERO BANNER */}
      <section
        aria-labelledby="career-discovery-hero-title"
        className="relative overflow-hidden rounded-[26px] border border-white/85 shadow-[0_18px_46px_rgba(14,116,214,0.12)] sm:rounded-[30px]"
        style={{
          background:
            "linear-gradient(108deg, #F5FAFF 0%, #FFFFFF 36%, #E3F3FF 67%, #B8E3FF 100%)",
        }}
      >
        {/* Decorative Layered Waves & Soft Sky Glow */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div
            className="absolute right-[6%] top-[6%] h-[300px] w-[300px] rounded-full blur-3xl sm:h-[360px] sm:w-[360px]"
            style={{
              background:
                "radial-gradient(circle, rgba(125,211,252,0.58) 0%, rgba(56,189,248,0.22) 50%, transparent 74%)",
            }}
          />

          <svg
            viewBox="0 0 1200 380"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="cdWaveBack" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#93D5FF" stopOpacity="0.18" />
                <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.48" />
              </linearGradient>
              <linearGradient id="cdWaveMid" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.2" />
                <stop offset="48%" stopColor="#7DD3FC" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#2589FF" stopOpacity="0.52" />
              </linearGradient>
              <linearGradient id="cdWaveRightSwoosh" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#1D7AFC" stopOpacity="0.78" />
              </linearGradient>
            </defs>

            {/* Subtle right-side rising wave behind avatar */}
            <path
              d="M 610,380 C 760,340 880,255 1015,215 C 1095,192 1155,155 1200,115 L 1200,380 Z"
              fill="url(#cdWaveRightSwoosh)"
            />

            {/* Soft mid wave sweeping across bottom */}
            <path
              d="M 110,380 C 290,345 435,280 595,285 C 745,290 830,350 970,330 C 1075,315 1145,260 1200,225 L 1200,380 Z"
              fill="url(#cdWaveBack)"
            />

            {/* Front luminous wave + delicate white crest */}
            <path
              d="M 240,380 C 415,355 520,295 660,305 C 795,315 895,372 1045,355 C 1120,346 1165,320 1200,298 L 1200,380 Z"
              fill="url(#cdWaveMid)"
            />
            <path
              d="M 240,380 C 415,355 520,295 660,305 C 795,315 895,372 1045,355 C 1120,346 1165,320 1200,298"
              fill="none"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="2.2"
            />
          </svg>
        </div>

        <div className="relative z-10 grid items-center gap-6 lg:min-h-[340px] lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] lg:gap-4">
          {/* LEFT CONTENT */}
          <div className="px-6 pb-2 pt-7 sm:px-9 sm:pt-9 lg:py-10 lg:pl-11 lg:pr-4">
            <h1
              id="career-discovery-hero-title"
              className="text-[28px] font-extrabold leading-[1.16] tracking-[-0.02em] text-[#092B70] sm:text-[35px] lg:text-[38px]"
            >
              <span className="block">Temukan Arah Karier yang</span>
              <span className="mt-0.5 block">
                <span className="relative inline-block pb-2.5">
                  <span
                    className="inline-block bg-clip-text pr-1.5 italic text-transparent"
                    style={{
                      backgroundImage:
                        "linear-gradient(92deg, #0EA5E9 0%, #086BFF 58%, #0755D9 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Paling Cocok
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 240 14"
                    fill="none"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-[10px] w-[104%] overflow-visible"
                  >
                    <defs>
                      <linearGradient id="cdHeroUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#0755D9" stopOpacity="0.92" />
                        <stop offset="45%" stopColor="#086BFF" stopOpacity="0.95" />
                        <stop offset="82%" stopColor="#38BDF8" stopOpacity="0.82" />
                        <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.2" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 2,11 C 68,3 162,2 236,8"
                      stroke="url(#cdHeroUnderline)"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{" "}
                <span className="text-[#092B70]">untukmu</span>
              </span>
            </h1>

            <p className="mt-3 max-w-[490px] text-[14px] font-medium leading-[1.6] text-[#4A638D] sm:text-[15px]">
              Kenali minat dan kepribadianmu, lalu dapatkan rekomendasi arah karier yang sesuai
              dengan potensimu.
            </p>

            <button
              type="button"
              onClick={onStart}
              disabled={starting}
              className="mt-6 inline-flex min-h-[46px] items-center justify-center rounded-[14px] bg-gradient-to-r from-[#086BFF] to-[#0055E6] px-7 py-3 text-[14px] font-bold text-white shadow-[0_10px_24px_rgba(8,107,255,0.32)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_14px_28px_rgba(8,107,255,0.38)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {starting ? "Memulai asesmen…" : "Mulai Assessment Sekarang"}
            </button>
          </div>

          {/* RIGHT AVATAR */}
          <div className="relative flex h-[250px] items-end justify-center px-4 sm:h-[295px] lg:h-[340px] lg:justify-end lg:px-0 lg:pr-5">
            <Image
              src="/images/career-discovery/ava.png"
              alt="Avatar BakatKita Career Discovery"
              width={1312}
              height={1199}
              priority
              sizes="(max-width: 1024px) 90vw, 420px"
              className="h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_14px_28px_rgba(9,43,112,0.18)]"
            />
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          <CircleHelp className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}

      {notice && !error && (
        <div
          role="status"
          className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{notice}</p>
        </div>
      )}

      {/* BAGAIMANA CARA KERJANYA? */}
      <section
        aria-labelledby="how-it-works-title"
        className="relative mt-7 overflow-hidden rounded-[26px] border border-[#E2F0FF] px-5 pb-12 pt-7 shadow-[0_12px_36px_rgba(14,116,214,0.06)] sm:rounded-[30px] sm:px-8 sm:pb-14 sm:pt-8"
        style={{
          background:
            "linear-gradient(180deg, #F0F7FF 0%, #F7FBFF 56%, #FFFFFF 100%)",
        }}
      >
        {/* Decorative Bottom Multi-Layer Blue Waves */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[84px] overflow-hidden sm:h-[108px]"
        >
          <svg
            viewBox="0 0 1200 140"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="cdHowWaveFront" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.62" />
                <stop offset="48%" stopColor="#38BDF8" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.7" />
              </linearGradient>
            </defs>
            <path
              d="M 0,72 C 180,30 340,95 540,78 C 740,60 920,18 1200,56 L 1200,140 L 0,140 Z"
              fill="rgba(125, 211, 252, 0.28)"
            />
            <path
              d="M 0,94 C 220,52 410,115 640,92 C 850,70 1020,38 1200,76 L 1200,140 L 0,140 Z"
              fill="rgba(56, 189, 248, 0.3)"
            />
            <path
              d="M 0,112 C 190,68 380,126 620,104 C 860,82 1030,52 1200,92 L 1200,140 L 0,140 Z"
              fill="url(#cdHowWaveFront)"
            />
            <path
              d="M 0,112 C 190,68 380,126 620,104 C 860,82 1030,52 1200,92"
              fill="none"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="2"
            />
          </svg>
        </div>

        {/* Heading with Curved Underline & Subtle 3-Ray Accent */}
        <div className="relative z-10 flex items-start gap-2">
          <h2
            id="how-it-works-title"
            className="relative inline-block pb-2 text-[20px] font-extrabold tracking-[-0.015em] text-[#092B70] sm:text-[23px]"
          >
            Bagaimana Cara Kerjanya?
            <svg
              aria-hidden="true"
              viewBox="0 0 180 10"
              fill="none"
              className="pointer-events-none absolute bottom-0 right-1 h-[6px] w-[54%] overflow-visible"
            >
              <defs>
                <linearGradient id="cdHowUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#086BFF" stopOpacity="0.9" />
                  <stop offset="65%" stopColor="#38BDF8" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.25" />
                </linearGradient>
              </defs>
              <path
                d="M 2,7 C 52,2 124,2 178,6"
                stroke="url(#cdHowUnderline)"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
          </h2>

          {/* Subtle 3-ray burst accent on right of heading */}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="-mt-1 h-5 w-5 shrink-0 text-[#086BFF]/80"
          >
            <path d="M4 9 L8 3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M9 12 L16 8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M11 17 L18 17" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>

        {/* 3 Cards + Curved Cyan Connectors */}
        <div className="relative z-10 mt-6 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-7 lg:gap-9">
          {HOW_IT_WORKS_STEPS.map(({ step, title, description, icon: Icon }, index) => {
            const isMiddleCard = step === 2;
            return (
              <motion.div
                key={step}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.48, delay: index * 0.12, ease: "easeOut" }}
                className="relative"
              >
                {/* Curved cyan connector between cards on desktop */}
                {index < HOW_IT_WORKS_STEPS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-7 top-1/2 z-0 hidden w-7 -translate-y-1/2 md:block lg:-right-9 lg:w-9"
                  >
                    <svg viewBox="0 0 44 26" fill="none" className="h-6 w-full overflow-visible">
                      <path
                        d="M 0,18 C 12,18 14,7 22,10 C 30,13 32,7 44,7"
                        stroke="#38BDF8"
                        strokeOpacity="0.65"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      {!prefersReducedMotion && (
                        <motion.path
                          d="M 0,18 C 12,18 14,7 22,10 C 30,13 32,7 44,7"
                          stroke="#7DD3FC"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeDasharray="6 18"
                          animate={{ strokeDashoffset: [24, 0] }}
                          transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
                        />
                      )}
                      <circle
                        cx="22"
                        cy="10"
                        r="3.5"
                        fill="#38BDF8"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>
                )}

                {/* Subtle cyan glow under Card 2 */}
                {isMiddleCard && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-2.5 left-1/2 h-4 w-[82%] -translate-x-1/2 rounded-full bg-[#38BDF8]/45 blur-md"
                  />
                )}

                <article
                  className={`group relative z-10 flex h-full flex-col items-center rounded-[24px] border bg-white/92 px-5 py-7 text-center backdrop-blur-sm transition duration-300 hover:-translate-y-1.5 sm:px-6 ${
                    isMiddleCard
                      ? "border-[#BEE3FF] shadow-[0_16px_38px_rgba(56,189,248,0.18)] hover:border-[#7DD3FC] hover:shadow-[0_20px_44px_rgba(8,107,255,0.2)]"
                      : "border-[#DCEEFF] shadow-[0_12px_32px_rgba(14,116,214,0.08)] hover:border-[#93D5FF] hover:shadow-[0_18px_38px_rgba(8,107,255,0.14)]"
                  }`}
                >
                  {/* Step Number Badge */}
                  <span className="absolute left-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#38BDF8] to-[#086BFF] text-xs font-extrabold text-white shadow-[0_6px_14px_rgba(8,107,255,0.28)]">
                    {step}
                  </span>

                  {/* Icon Box */}
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EEF6FF] text-[#086BFF] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9)] transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-7 w-7" strokeWidth={2} aria-hidden="true" />
                  </div>

                  {/* Title + Short Blue Line */}
                  <h3 className="mt-5 text-[16px] font-extrabold tracking-[-0.01em] text-[#092B70]">
                    {title}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="mx-auto mt-1.5 block h-[2.5px] w-14 rounded-full bg-gradient-to-r from-[#086BFF]/85 via-[#38BDF8] to-[#7DD3FC]/35"
                  />

                  {/* Description */}
                  <p className="mt-3 text-[13.5px] font-medium leading-[1.6] text-[#4A638D]">
                    {description}
                  </p>
                </article>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ASSESSMENT MINAT KARIER & HASILNYA */}
      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,0.92fr)] lg:items-stretch">
        <section
          aria-labelledby="assessment-card-title"
          className="flex flex-col justify-between rounded-[26px] border border-[#DCEEFF] bg-gradient-to-b from-white/95 to-[#F6FAFF]/95 p-6 shadow-[0_14px_36px_rgba(14,116,214,0.08)] sm:rounded-[28px] sm:p-7"
        >
          <div>
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EEF6FF] text-[#086BFF] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9)]">
                <ClipboardList className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="assessment-card-title"
                  className="text-[20px] font-extrabold leading-snug tracking-[-0.015em] text-[#092B70] sm:text-[22px]"
                >
                  Assessment{" "}
                  <span className="relative inline-block pb-1.5">
                    <span
                      className="inline-block bg-clip-text pr-1 italic text-transparent"
                      style={{
                        backgroundImage:
                          "linear-gradient(92deg, #0EA5E9 0%, #086BFF 65%, #0755D9 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      Minat Karier
                    </span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 140 10"
                      fill="none"
                      className="pointer-events-none absolute bottom-0 left-0 h-[6px] w-full overflow-visible"
                    >
                      <defs>
                        <linearGradient id="cdAssessUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#086BFF" stopOpacity="0.9" />
                          <stop offset="68%" stopColor="#38BDF8" stopOpacity="0.82" />
                          <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.2" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 2,7 C 40,2 98,2 138,6"
                        stroke="url(#cdAssessUnderline)"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h2>
                <p className="mt-1.5 text-[13.5px] font-medium leading-[1.6] text-[#4A638D] sm:text-[14px]">
                  Ikuti assessment untuk mengenali minat, potensi, dan arah karier yang paling sesuai
                  untukmu.
                </p>
              </div>
            </div>

            <ul className="mt-5 divide-y divide-[#E6F1FF] border-y border-[#E6F1FF]">
              {ASSESSMENT_INFO_ROWS.map(({ label, value, icon: Icon }) => (
                <li
                  key={label}
                  className="flex items-center justify-between gap-3 py-3.5 text-sm"
                >
                  <span className="inline-flex items-center gap-3 font-medium text-[#4A638D]">
                    <Icon className="h-4 w-4 shrink-0 text-[#086BFF]/80" aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                  <span className="font-extrabold text-[#092B70]">{value}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={onStart}
            disabled={starting}
            className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center rounded-[14px] bg-gradient-to-r from-[#086BFF] to-[#0055E6] px-6 py-3 text-[14px] font-bold text-white shadow-[0_10px_24px_rgba(8,107,255,0.28)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_14px_28px_rgba(8,107,255,0.36)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {starting ? "Memulai asesmen…" : "Mulai Assessment Sekarang"}
          </button>
        </section>

        <section
          aria-labelledby="outcomes-card-title"
          className="flex flex-col justify-between rounded-[26px] border border-[#DCEEFF] bg-gradient-to-b from-white/95 to-[#F2F8FF]/95 p-6 shadow-[0_14px_36px_rgba(14,116,214,0.08)] sm:rounded-[28px] sm:p-7"
        >
          <div>
            <div className="flex items-center gap-3 rounded-2xl border border-[#DCEEFF] bg-[#EEF6FF]/85 px-4 py-3.5">
              <Gift className="h-5 w-5 shrink-0 text-[#086BFF]" strokeWidth={2} aria-hidden="true" />
              <h2
                id="outcomes-card-title"
                className="text-[16px] font-extrabold tracking-[-0.01em] text-[#092B70]"
              >
                Hasilnya, kamu akan mendapatkan:
              </h2>
            </div>

            <ul className="mt-5 space-y-3">
              {OUTCOME_ITEMS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 rounded-xl border border-[#E6F1FF] bg-white/90 px-4 py-3 text-[13.5px] font-semibold text-[#092B70] shadow-[0_4px_12px_rgba(14,116,214,0.04)]"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#086BFF]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 rounded-2xl border border-[#D8ECFF] bg-gradient-to-r from-[#EAF4FF] to-[#E0F2FE] px-4 py-3.5 text-xs font-medium leading-relaxed text-[#31558C]">
            Hasil analisis langsung tersimpan dan bisa kamu gunakan untuk memilih Career Path serta
            program belajar yang paling relevan.
          </div>
        </section>
      </div>
      </div>
    </div>
  );
}
