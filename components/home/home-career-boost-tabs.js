"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FileSearch,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import MentoringPricingCard from "@/components/mentoring/mentoring-pricing-card";
import { CATEGORY_DETAILS_MAP } from "@/lib/mentoring/mentoring-category-meta";

const CV_BENEFITS = [
  {
    num: "01",
    title: "Skor & Analisis Menyeluruh",
    description: "Nilai kualitas struktur, isi, dan kelengkapan CV-mu secara cepat.",
    innerTone: "from-white via-[#F4FAFF] to-[#DFF2FF]",
    badgeTone: "from-[#38BDF8] via-[#0EA5E9] to-[#0284C7]",
    smoke: { primary: "#7DD3FC", secondary: "#0EA5E9" },
  },
  {
    num: "02",
    title: "Cek Kesesuaian ATS",
    description: "Pastikan CV mudah dibaca sistem rekrutmen otomatis perusahaan.",
    innerTone: "from-white via-[#EFF7FF] to-[#D6EBFF]",
    badgeTone: "from-[#38BDF8] via-[#086BFF] to-[#0052D4]",
    smoke: { primary: "#93C5FD", secondary: "#086BFF" },
  },
  {
    num: "03",
    title: "Evaluasi Target Posisi",
    description: "Ukur relevansi pengalaman dan skill CV dengan posisi yang kamu incar.",
    innerTone: "from-white via-[#EDF9FF] to-[#D4EEFF]",
    badgeTone: "from-[#00B4F0] via-[#0077E6] to-[#0051B3]",
    smoke: { primary: "#67E8F9", secondary: "#0088FF" },
  },
  {
    num: "04",
    title: "Saran Perbaikan AI",
    description: "Dapatkan rekomendasi perbaikan konkret yang jelas dan terarah.",
    innerTone: "from-white via-[#F0F5FF] to-[#D9E7FF]",
    badgeTone: "from-[#3B82F6] via-[#1D4ED8] to-[#003EB3]",
    smoke: { primary: "#93C5FD", secondary: "#1D4ED8" },
  },
];

const CV_BANNER_STYLE = {
  background:
    "linear-gradient(108deg, #F5FAFF 0%, #FFFFFF 34%, #DBF0FF 64%, #7AD3FF 86%, #38BDF8 100%)",
};

const MENTORING_BANNER_STYLE = {
  background:
    "linear-gradient(108deg, #F5FAFF 0%, #FFFFFF 34%, #DBF0FF 62%, #6AC8FF 84%, #1C8BFF 100%)",
};

function ReviewCvBannerBackdrop({ idPrefix }) {
  return (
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
          <linearGradient id={`${idPrefix}-cvWaveBack`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#93D5FF" stopOpacity="0.18" />
            <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.52" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-cvWaveFront`} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.22" />
            <stop offset="48%" stopColor="#38BDF8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#086BFF" stopOpacity="0.68" />
          </linearGradient>
        </defs>
        <path
          d="M 520,400 C 670,342 790,248 960,232 C 1100,218 1190,165 1280,115 L 1280,400 Z"
          fill={`url(#${idPrefix}-cvWaveBack)`}
        />
        <path
          d="M 150,400 C 330,362 475,305 645,318 C 815,330 940,375 1105,348 C 1185,335 1235,298 1280,268 L 1280,400 Z"
          fill={`url(#${idPrefix}-cvWaveFront)`}
        />
        <path
          d="M 150,400 C 330,362 475,305 645,318 C 815,330 940,375 1105,348 C 1185,335 1235,298 1280,268"
          fill="none"
          stroke="rgba(255, 255, 255, 0.72)"
          strokeWidth="2.2"
        />
      </svg>
    </div>
  );
}

function MentoringBannerBackdrop({ idPrefix }) {
  return (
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
          <linearGradient id={`${idPrefix}-mentoringWaveBack`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#93D5FF" stopOpacity="0.18" />
            <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.54" />
          </linearGradient>
          <linearGradient id={`${idPrefix}-mentoringWaveFront`} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.24" />
            <stop offset="48%" stopColor="#38BDF8" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#086BFF" stopOpacity="0.74" />
          </linearGradient>
        </defs>
        <path
          d="M 480,390 C 630,330 740,235 920,210 C 1075,188 1180,130 1280,82 L 1280,390 Z"
          fill={`url(#${idPrefix}-mentoringWaveBack)`}
        />
        <path
          d="M 160,390 C 340,350 480,285 655,300 C 825,315 950,365 1110,338 C 1188,325 1236,288 1280,258 L 1280,390 Z"
          fill={`url(#${idPrefix}-mentoringWaveFront)`}
        />
        <path
          d="M 160,390 C 340,350 480,285 655,300 C 825,315 950,365 1110,338 C 1188,325 1236,288 1280,258"
          fill="none"
          stroke="rgba(255, 255, 255, 0.72)"
          strokeWidth="2.2"
        />
      </svg>
    </div>
  );
}

export default function HomeCareerBoostTabs({
  mentoringCategories = [],
  verifiedMentorCount = 0,
  mentoringError = false,
}) {
  const [activeTab, setActiveTab] = useState("review-cv");
  const baseId = useId();
  const safeSvgId = baseId.replace(/[^a-zA-Z0-9_-]/g, "");

  const cvTabId = `${baseId}-tab-cv`;
  const mentoringTabId = `${baseId}-tab-mentoring`;
  const panelId = `${baseId}-panel`;
  const isReviewCv = activeTab === "review-cv";

  return (
    <div className="mt-8">
      {/* Segmented Switcher */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="Layanan akselerasi karier BakatKita"
          className="inline-flex rounded-2xl border border-sky-200/90 bg-white p-1.5 shadow-[0_10px_28px_rgba(16,43,85,0.08)]"
        >
          <button
            id={cvTabId}
            type="button"
            role="tab"
            aria-selected={isReviewCv}
            aria-controls={panelId}
            onClick={() => setActiveTab("review-cv")}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:px-6 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal ${
              isReviewCv
                ? "bg-gradient-to-r from-[#0EA5E9] via-[#086BFF] to-[#0055E6] text-white shadow-[0_8px_20px_rgba(14,165,233,0.32)]"
                : "text-public-navy hover:bg-sky-50"
            }`}
          >
            <FileSearch className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Review CV AI</span>
          </button>
          <button
            id={mentoringTabId}
            type="button"
            role="tab"
            aria-selected={!isReviewCv}
            aria-controls={panelId}
            onClick={() => setActiveTab("mentoring")}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:px-6 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal ${
              !isReviewCv
                ? "bg-gradient-to-r from-[#086BFF] to-[#0055E6] text-white shadow-[0_8px_20px_rgba(8,107,255,0.32)]"
                : "text-public-navy hover:bg-sky-50"
            }`}
          >
            <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Mentoring 1-on-1</span>
          </button>
        </div>
      </div>

      {/* Dedicated Service Banner Spotlight */}
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={isReviewCv ? cvTabId : mentoringTabId}
        className="relative mt-7 overflow-hidden rounded-[26px] border border-white/90 shadow-[0_18px_48px_rgba(14,116,214,0.14)] sm:rounded-[32px]"
        style={isReviewCv ? CV_BANNER_STYLE : MENTORING_BANNER_STYLE}
      >
        {isReviewCv ? (
          <ReviewCvBannerBackdrop idPrefix={safeSvgId} />
        ) : (
          <MentoringBannerBackdrop idPrefix={safeSvgId} />
        )}

        {isReviewCv ? (
          <div className="relative z-10 grid items-center gap-6 px-5 pt-7 sm:px-8 sm:pt-9 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-8 lg:px-11 lg:pt-10">
            {/* Left Content + Glowing Feature Cards */}
            <div className="pb-2 lg:pb-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/90 bg-white/90 px-3 py-1 text-xs font-bold text-[#0284c7] shadow-[0_4px_14px_rgba(14,165,233,0.12)]">
                <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                Analisis CV Berbasis AI
              </span>
              <h3 className="mt-3 text-xl font-extrabold leading-snug text-[#092B70] sm:text-2xl lg:text-[1.75rem]">
                Siapkan CV Profesional dengan Bantuan AI
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#3E5680] sm:text-base">
                Tingkatkan kualitas CV-mu agar lebih menarik di mata rekruter dengan evaluasi berbasis AI yang cepat dan terarah.
              </p>

              <div className="relative mt-5">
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
                      <linearGradient id={`${safeSvgId}-cvCenterStar`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#7DD3FC" />
                        <stop offset="50%" stopColor="#086BFF" />
                        <stop offset="100%" stopColor="#38BDF8" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M18 2L22 14L34 18L22 22L18 34L14 22L2 18L14 14L18 2Z"
                      fill={`url(#${safeSvgId}-cvCenterStar)`}
                    />
                    <path
                      d="M18 8L20.2 15.8L28 18L20.2 20.2L18 28L15.8 20.2L8 18L15.8 15.8L18 8Z"
                      fill="#FFFFFF"
                    />
                  </svg>
                </div>

                <ul className="grid gap-4 sm:grid-cols-2">
                  {CV_BENEFITS.map(({ num, title, description, innerTone, badgeTone, smoke }, idx) => (
                    <li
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
                            <linearGradient id={`${safeSvgId}-homeCvSmoke-${idx}`} x1="15%" y1="100%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                              <stop offset="48%" stopColor={smoke.primary} stopOpacity="0.45" />
                              <stop offset="100%" stopColor={smoke.secondary} stopOpacity="0.62" />
                            </linearGradient>
                            <filter id={`${safeSvgId}-homeCvBlur-${idx}`} x="-15%" y="-15%" width="130%" height="130%">
                              <feGaussianBlur stdDeviation="7" />
                            </filter>
                          </defs>
                          <path
                            d="M55,0 C115,48 175,10 228,44 C252,60 266,50 285,24 L285,0 Z"
                            fill={`url(#${safeSvgId}-homeCvSmoke-${idx})`}
                            filter={`url(#${safeSvgId}-homeCvBlur-${idx})`}
                          />
                          <path
                            d="M105,0 C158,38 205,12 252,32 C268,38 276,28 285,16"
                            fill="none"
                            stroke="#FFFFFF"
                            strokeOpacity="0.55"
                            strokeWidth="8"
                            strokeLinecap="round"
                            filter={`url(#${safeSvgId}-homeCvBlur-${idx})`}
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
                          <h4 className="text-[14.5px] font-extrabold leading-snug text-[#072B61] transition-colors duration-200 group-hover:text-[#086BFF]">
                            {title}
                          </h4>
                          <p className="mt-1.5 text-[12px] leading-[1.5] text-[#475F84]">
                            {description}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex justify-center lg:justify-start">
                <Link
                  href="/review-cv-ai"
                  className="home-cta-primary inline-flex min-h-12 items-center justify-center rounded-[14px] bg-gradient-to-r from-[#0EA5E9] via-[#086BFF] to-[#0055E6] px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(8,107,255,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
                >
                  Pelajari Review CV AI
                </Link>
              </div>
            </div>

            {/* Right Avatar — Wajib public/images/Review_CV_AI/ava-banner.png */}
            <div className="relative flex h-[270px] w-full items-end justify-center sm:h-[330px] lg:h-[420px] lg:justify-end">
              <Image
                src="/images/Review_CV_AI/ava-banner.png"
                alt="Avatar BakatKita Review CV AI"
                width={1312}
                height={1199}
                sizes="(max-width: 1023px) 88vw, 440px"
                className="-mb-1.5 h-full w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_14px_28px_rgba(9,43,112,0.18)]"
              />
            </div>
          </div>
        ) : (
          <div className="relative z-10 grid items-center gap-6 px-5 pt-7 sm:px-8 sm:pt-9 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-8 lg:px-11 lg:pt-10">
            {/* Left Content + Glowing Category Cards */}
            <div className="pb-2 lg:pb-10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/90 bg-white/90 px-3 py-1 text-xs font-bold text-[#086BFF] shadow-[0_4px_14px_rgba(8,107,255,0.12)]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Sesi Privat Live 1-on-1
                </span>
                {!mentoringError && verifiedMentorCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/90 bg-white/90 px-3 py-1 text-xs font-bold text-emerald-700 shadow-[0_4px_14px_rgba(16,185,129,0.12)]">
                    <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {verifiedMentorCount.toLocaleString("id-ID")} Mentor Terverifikasi
                  </span>
                )}
              </div>

              <h3 className="mt-3 text-xl font-extrabold leading-snug text-[#092B70] sm:text-2xl lg:text-[1.75rem]">
                Konsultasi Privat Bersama Mentor Praktisi
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#3E5680] sm:text-base">
                Diskusikan arah karier, review proyek akhir, bedah CV langsung oleh mentor manusia, hingga simulasi wawancara kerja sesuai jadwal WIB yang transparan.
              </p>

              {mentoringError ? (
                <div className="mt-5 rounded-2xl border border-dashed border-blue-200 bg-white/90 px-5 py-4 text-xs leading-5 text-[#3E5680]">
                  Daftar layanan mentoring sedang tidak dapat dimuat saat ini. Kamu tetap dapat membuka halaman Mentoring untuk melihat ketersediaan terbaru.
                </div>
              ) : mentoringCategories.length > 0 ? (
                <ul className="mt-5 grid gap-5 sm:grid-cols-2">
                  {mentoringCategories.slice(0, 4).map((category, index, list) => {
                    const meta = CATEGORY_DETAILS_MAP[category.code];
                    const hasBottomCard = index < 2 && list.length > index + 2;

                    return (
                      <li key={category.id} className="relative h-full">
                        <MentoringPricingCard
                          category={category}
                          description={meta?.tagline || category.description}
                          index={index}
                          idPrefix={`${safeSvgId}-home-mentoring`}
                          compact
                        />
                        {hasBottomCard && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-2.5 inset-x-0 z-20 hidden translate-y-1/2 items-center justify-between px-9 sm:flex"
                          >
                            <span className="h-7 w-2.5 rounded-full bg-gradient-to-b from-[#38BDF8] via-[#086BFF] to-[#38BDF8] ring-2 ring-white shadow-[0_0_12px_rgba(8,107,255,0.55)]" />
                            <span className="h-7 w-2.5 rounded-full bg-gradient-to-b from-[#38BDF8] via-[#086BFF] to-[#38BDF8] ring-2 ring-white shadow-[0_0_12px_rgba(8,107,255,0.55)]" />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="mt-5 rounded-2xl border border-dashed border-blue-200 bg-white/90 px-5 py-4 text-xs leading-5 text-[#3E5680]">
                  Layanan Mentoring 1-on-1 terhubung langsung dengan progres belajar, hasil Career Discovery, dan Review CV AI kamu.
                </div>
              )}

              <div className="mt-6 flex justify-center lg:justify-start">
                <Link
                  href="/mentoring"
                  className="home-cta-primary inline-flex min-h-12 items-center justify-center rounded-[14px] bg-gradient-to-r from-[#086BFF] to-[#0055E6] px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(8,107,255,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
                >
                  Pilih Layanan Mentoring
                </Link>
              </div>
            </div>

            {/* Right Avatar — public/images/mentoring/avatar-banner.png */}
            <div className="relative flex h-[270px] w-full items-end justify-center sm:h-[330px] lg:h-[420px] lg:justify-end">
              <Image
                src="/images/mentoring/avatar-banner.png"
                alt="Mentor Praktisi BakatKita"
                width={1390}
                height={1132}
                sizes="(max-width: 1023px) 88vw, 450px"
                className="h-full w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_14px_28px_rgba(9,43,112,0.2)]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
