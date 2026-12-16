"use client";

import Image from "next/image";
import Link from "next/link";
import { Briefcase, Clock, FileCheck2, FolderGit2, MessageSquareText } from "lucide-react";
import { formatIdr } from "@/components/mentoring/mentoring-status-badge";
import { categoryCodeToSlug } from "@/lib/mentoring/mentoring-category-meta";

const CATEGORY_ICONS = {
  CAREER_CONSULTATION: Briefcase,
  PROJECT_MENTORING: FolderGit2,
  HUMAN_CV_REVIEW: FileCheck2,
  INTERVIEW_PREP: MessageSquareText,
};

const CATEGORY_AVATARS = {
  CAREER_CONSULTATION: "/images/mentoring/pricing-career-consultation.png",
  PROJECT_MENTORING: "/images/mentoring/pricing-project-mentoring.png",
  HUMAN_CV_REVIEW: "/images/mentoring/pricing-human-cv-review.png",
  INTERVIEW_PREP: "/images/mentoring/pricing-interview-prep.png",
};

const PRICING_THEMES = [
  {
    cardClass:
      "border-[#9BD8FF] bg-gradient-to-br from-white via-[#F2FAFF] to-[#E1F3FF] shadow-[0_6px_20px_rgba(14,165,233,0.10)] hover:border-[#38BDF8] hover:shadow-[0_18px_38px_rgba(14,165,233,0.24)]",
    iconBoxClass:
      "bg-gradient-to-br from-[#E0F2FE] to-[#BAE6FD] text-[#0284C7] ring-1 ring-[#7DD3FC]/60",
    titleClass: "text-[#082F6E]",
    clockClass: "text-[#0284C7]",
    pricePillClass:
      "bg-gradient-to-r from-[#38BDF8] to-[#0284C7] shadow-[0_4px_12px_rgba(14,165,233,0.26)]",
    ctaClass:
      "bg-gradient-to-r from-[#0EA5E9] via-[#0284C7] to-[#0369A1] shadow-[0_6px_16px_rgba(14,165,233,0.28)]",
    smoke: { primary: "#7DD3FC", secondary: "#0EA5E9", highlight: "#FFFFFF" },
  },
  {
    cardClass:
      "border-[#7CC4FF] bg-gradient-to-br from-white via-[#EEF7FF] to-[#D6ECFF] shadow-[0_6px_20px_rgba(8,107,255,0.10)] hover:border-[#086BFF] hover:shadow-[0_18px_38px_rgba(8,107,255,0.24)]",
    iconBoxClass:
      "bg-gradient-to-br from-[#DBEAFE] to-[#BFDBFE] text-[#086BFF] ring-1 ring-[#93C5FD]/60",
    titleClass: "text-[#072B61]",
    clockClass: "text-[#086BFF]",
    pricePillClass:
      "bg-gradient-to-r from-[#38BDF8] to-[#086BFF] shadow-[0_4px_12px_rgba(8,107,255,0.26)]",
    ctaClass:
      "bg-gradient-to-r from-[#1D9BF0] via-[#086BFF] to-[#0052D4] shadow-[0_6px_16px_rgba(8,107,255,0.28)]",
    smoke: { primary: "#93C5FD", secondary: "#086BFF", highlight: "#FFFFFF" },
  },
  {
    cardClass:
      "border-[#7CE0FF] bg-gradient-to-br from-white via-[#ECFBFF] to-[#D4F3FF] shadow-[0_6px_20px_rgba(0,136,255,0.10)] hover:border-[#0099FF] hover:shadow-[0_18px_38px_rgba(0,136,255,0.24)]",
    iconBoxClass:
      "bg-gradient-to-br from-[#CFFAFE] to-[#BAE6FD] text-[#0077CC] ring-1 ring-[#67E8F9]/60",
    titleClass: "text-[#092B70]",
    clockClass: "text-[#0077CC]",
    pricePillClass:
      "bg-gradient-to-r from-[#06B6D4] to-[#0077E6] shadow-[0_4px_12px_rgba(0,119,230,0.26)]",
    ctaClass:
      "bg-gradient-to-r from-[#00B4F0] via-[#0077E6] to-[#0051B3] shadow-[0_6px_16px_rgba(0,119,230,0.28)]",
    smoke: { primary: "#67E8F9", secondary: "#0088FF", highlight: "#FFFFFF" },
  },
  {
    cardClass:
      "border-[#8AB8FF] bg-gradient-to-br from-white via-[#EFF5FF] to-[#DCEAFF] shadow-[0_6px_20px_rgba(29,78,216,0.10)] hover:border-[#1D4ED8] hover:shadow-[0_18px_38px_rgba(29,78,216,0.24)]",
    iconBoxClass:
      "bg-gradient-to-br from-[#E0E7FF] to-[#BFDBFE] text-[#0055E6] ring-1 ring-[#93C5FD]/60",
    titleClass: "text-[#062254]",
    clockClass: "text-[#0055E6]",
    pricePillClass:
      "bg-gradient-to-r from-[#2563EB] to-[#0044CC] shadow-[0_4px_12px_rgba(37,99,235,0.26)]",
    ctaClass:
      "bg-gradient-to-r from-[#2563EB] via-[#0856E8] to-[#003EB3] shadow-[0_6px_16px_rgba(37,99,235,0.28)]",
    smoke: { primary: "#93C5FD", secondary: "#1D4ED8", highlight: "#FFFFFF" },
  },
];

export default function MentoringPricingCard({
  category,
  description,
  index = 0,
  idPrefix = "mentoring",
  compact = false,
}) {
  const theme = PRICING_THEMES[index % PRICING_THEMES.length];
  const Icon = CATEGORY_ICONS[category.code] || Briefcase;
  const avatarSrc = CATEGORY_AVATARS[category.code] || "/images/career-discovery/ava.png";
  const slug = categoryCodeToSlug(category.code);
  const href = slug ? `/mentoring/${encodeURIComponent(slug)}` : "/mentoring";
  const uid = `${idPrefix}-${index}`;

  return (
    <Link
      href={href}
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] border transition-all duration-300 ease-out hover:-translate-y-1.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF] ${
        compact ? "p-3.5 sm:p-4" : "p-4"
      } ${theme.cardClass}`}
    >
      {/* Top-right smoke wave — subtly visible at rest, blooms on hover */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[128px] w-full opacity-50 transition-all duration-300 ease-out group-hover:scale-[1.05] group-hover:opacity-100"
      >
        <defs>
          <linearGradient id={`${uid}-smokeA`} x1="15%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={theme.smoke.highlight} stopOpacity="0" />
            <stop offset="48%" stopColor={theme.smoke.primary} stopOpacity="0.45" />
            <stop offset="100%" stopColor={theme.smoke.secondary} stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id={`${uid}-smokeB`} x1="25%" y1="90%" x2="100%" y2="5%">
            <stop offset="0%" stopColor={theme.smoke.highlight} stopOpacity="0" />
            <stop offset="55%" stopColor={theme.smoke.highlight} stopOpacity="0.58" />
            <stop offset="100%" stopColor={theme.smoke.primary} stopOpacity="0.4" />
          </linearGradient>
          <filter id={`${uid}-blur`} x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        <path
          d="M70,0 C135,55 215,15 275,58 C318,88 340,72 365,42 L365,0 Z"
          fill={`url(#${uid}-smokeA)`}
          filter={`url(#${uid}-blur)`}
        />
        <path
          d="M125,0 C185,48 245,8 300,45 C330,65 348,54 365,30"
          fill="none"
          stroke={`url(#${uid}-smokeB)`}
          strokeWidth="16"
          strokeLinecap="round"
          filter={`url(#${uid}-blur)`}
        />
        <path
          d="M175,0 C225,38 272,18 320,36 C340,44 352,32 365,18"
          fill="none"
          stroke={theme.smoke.highlight}
          strokeOpacity="0.55"
          strokeWidth="7"
          strokeLinecap="round"
          filter={`url(#${uid}-blur)`}
        />
      </svg>

      {/* Top: Left (Icon + Title + Description) & Right (Uncropped Avatar seated flush above Price Pill) */}
      <div className="relative z-10 flex flex-1 items-end justify-between gap-2">
        <div className="min-w-0 flex-1 self-start pb-2.5">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-xl shadow-[0_4px_12px_rgba(8,107,255,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] transition-transform duration-300 group-hover:scale-105 ${theme.iconBoxClass}`}
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </div>
          <h3
            className={`mt-2.5 font-extrabold leading-snug tracking-[-0.015em] ${
              compact ? "text-[14.5px]" : "text-[15.5px]"
            } ${theme.titleClass}`}
          >
            {category.name}
          </h3>
          <p className="mt-1 line-clamp-3 text-[12px] leading-[1.45] text-[#475F84]">
            {description}
          </p>
        </div>

        <div
          className={`relative shrink-0 self-end ${
            compact ? "h-[96px] w-[88px]" : "h-[110px] w-[100px]"
          }`}
        >
          <Image
            src={avatarSrc}
            alt={category.name}
            fill
            sizes="110px"
            className="origin-bottom select-none object-contain object-bottom drop-shadow-[0_6px_12px_rgba(8,47,110,0.16)] transition-transform duration-300 ease-out group-hover:scale-[1.05]"
          />
        </div>
      </div>

      {/* Bottom: Duration | Price Pill + Full-width CTA (No Arrow Icon) */}
      <div className="relative z-10 space-y-2.5 border-t border-sky-100/90 pt-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#475F84]">
            <Clock className={`h-3.5 w-3.5 shrink-0 ${theme.clockClass}`} aria-hidden="true" />
            <span>{category.durationMinutes} Menit</span>
          </span>
          <span aria-hidden="true" className="h-3.5 w-px bg-sky-200/90" />
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-[11.5px] font-extrabold text-white ${theme.pricePillClass}`}
          >
            {formatIdr(category.priceIdr)}
          </span>
        </div>

        <span
          className={`inline-flex min-h-[38px] w-full items-center justify-center rounded-full px-4 text-[12.5px] font-bold text-white transition-all duration-300 group-hover:brightness-105 ${theme.ctaClass}`}
        >
          Lihat Detail &amp; Pilih Jadwal
        </span>
      </div>
    </Link>
  );
}
