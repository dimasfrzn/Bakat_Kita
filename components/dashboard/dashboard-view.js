"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  CalendarDays,
  CircleCheck,
  CirclePlay,
  Compass,
  Layers3,
  Map,
  Sparkles,
  Target,
  Trophy,
  User,
  X,
} from "lucide-react";
import ProgramImage from "@/components/elearning/program-image";

function subscribeToClock() {
  return () => {};
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

function getServerGreeting() {
  return "Selamat datang";
}

export function formatRelativeActivityTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const diffMs = Date.now() - date.getTime();
  if (diffMs < 60_000) return "Baru saja";

  const diffMinutes = Math.floor(diffMs / 60_000);
  if (diffMinutes < 60) return `${diffMinutes} menit yang lalu`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} jam yang lalu`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Kemarin";
  if (diffDays < 7) return `${diffDays} hari yang lalu`;

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function SummaryCard({ icon: Icon, tone, label, value }) {
  return (
    <article className="flex min-h-[96px] min-w-0 items-center gap-4 rounded-2xl border border-[var(--bk-border)] bg-white p-4 shadow-sm sm:p-5">
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${tone}`}
      >
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-2xl font-bold leading-none tracking-tight text-slate-950 sm:text-[1.75rem]">
          {value}
        </p>
        <p className="mt-1.5 text-sm font-medium leading-5 text-slate-600">
          {label}
        </p>
      </div>
    </article>
  );
}

function ProgramCard({ program }) {
  const percent = Math.min(100, Math.max(0, Number(program.progressPercent) || 0));

  return (
    <article className="grid min-w-0 gap-4 rounded-2xl border border-[var(--bk-border)] bg-white p-4 shadow-sm md:grid-cols-[140px_minmax(0,1.2fr)_minmax(200px,0.9fr)_auto] md:items-center md:gap-6 md:px-5">
      <div className="relative h-24 overflow-hidden rounded-xl bg-slate-100 md:h-[78px]">
        <ProgramImage
          slug={program.slug}
          src={program.image}
          alt={`Ilustrasi ${program.title}`}
          fill
          sizes="(max-width: 768px) 100vw, 140px"
          className="object-cover"
        />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-bold uppercase leading-5 tracking-wider text-[#105fbe]">
          {program.categoryLabel}
        </p>
        <h3 className="mt-0.5 truncate text-lg font-bold leading-6 tracking-tight text-slate-950">
          {program.title}
        </h3>
      </div>

      <div className="min-w-0 md:border-l md:border-[var(--bk-border)] md:pl-6">
        <p className="text-xs font-medium text-slate-500">Progres belajar</p>
        <div className="mt-2 flex items-center gap-3">
          <div
            className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progres belajar ${program.title}`}
          >
            <div
              className="h-full rounded-full bg-[#105fbe] transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="shrink-0 text-sm font-bold text-slate-700">
            {percent}%
          </span>
        </div>
      </div>

      <Link
        href={program.resumeUrl}
        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105fbe] md:min-w-[144px]"
      >
        Lanjut Belajar
      </Link>
    </article>
  );
}

const ONBOARDING_STEPS = [
  {
    step: "01",
    title: "Kenali Arah Karier",
    description: "Ikuti Career Discovery untuk menemukan jalur karier yang paling cocok.",
    href: "/career-discovery",
    cta: "Mulai Tes",
    icon: Compass,
  },
  {
    step: "02",
    title: "Ukur Level Skill",
    description: "Kerjakan Skill Assessment agar kamu tahu kekuatan dan celah skill-mu.",
    href: "/skill-assessment",
    cta: "Cek Skill",
    icon: Target,
  },
  {
    step: "03",
    title: "Lihat Peta Belajar",
    description: "Susun langkah belajarmu lewat Learning Roadmap yang terarah.",
    href: "/roadmap",
    cta: "Buka Roadmap",
    icon: Map,
  },
  {
    step: "04",
    title: "Pilih Program Belajar",
    description: "Ikuti program terstruktur untuk membangun portofolio dan sertifikat.",
    href: "/program-belajar",
    cta: "Lihat Katalog",
    icon: Sparkles,
  },
];

export default function DashboardView({
  participantName,
  userId,
  initialOverview = null,
}) {
  const [overview, setOverview] = useState(initialOverview);
  const [onboardingDismissed, setOnboardingDismissed] = useState(false);
  const greeting = useSyncExternalStore(
    subscribeToClock,
    getGreeting,
    getServerGreeting
  );

  useEffect(() => {
    let active = true;
    async function refreshOverview() {
      try {
        const res = await fetch("/api/dashboard", {
          credentials: "same-origin",
          cache: "no-store",
        });
        const payload = await res.json().catch(() => null);
        if (active && res.ok && payload?.success && payload?.data?.summary) {
          setOverview({
            summary: payload.data.summary,
            myPrograms: payload.data.myPrograms || [],
            recentActivities: payload.data.recentActivities || [],
          });
        }
      } catch {
        // Keep server-rendered overview if client refresh fails
      }
    }
    refreshOverview();
    return () => {
      active = false;
    };
  }, [userId]);

  const summary = overview?.summary || {
    ownedProgramsCount: 0,
    inProgressProgramsCount: 0,
    completedProgramsCount: 0,
    earnedAchievementsCount: 0,
  };
  const myPrograms = overview?.myPrograms || [];
  const recentActivities = (overview?.recentActivities || []).slice(0, 3);
  const showOnboarding =
    !onboardingDismissed &&
    summary.ownedProgramsCount === 0 &&
    summary.completedProgramsCount === 0;

  return (
    <main className="min-h-[calc(100vh-68px)] bg-[var(--bk-secondary)] px-4 py-5 text-ink sm:px-7 sm:py-7">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Head Banner — Unified Sky Blue → Blue Electric Portal with Official Mascot */}
        <section
          className="relative min-w-0 rounded-[1.85rem] p-[2px] shadow-[0_16px_40px_rgba(8,107,255,0.16),0_0_20px_rgba(56,189,248,0.16)]"
          aria-labelledby="welcome-title"
        >
          {/* Running-Light Luminous Cyan-Blue Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[1.85rem]"
          >
            <div
              className="stats-border-runner absolute left-1/2 top-1/2 h-[420%] w-[160%]"
              style={{
                background:
                  "conic-gradient(from 0deg, rgba(125,211,252,0.45) 0deg, rgba(186,230,253,0.7) 65deg, rgba(255,255,255,1) 88deg, rgba(56,229,255,1) 104deg, rgba(8,107,255,0.45) 145deg, rgba(125,211,252,0.45) 245deg, rgba(255,255,255,1) 268deg, rgba(56,229,255,1) 284deg, rgba(125,211,252,0.45) 360deg)",
              }}
            />
          </div>

          {/* Inner Surface: Crisp Ice Sky Blue (Left) → Luminous Sky Blue & Blue Electric (Right) */}
          <div
            className="relative isolate grid min-w-0 items-center gap-4 overflow-hidden rounded-[1.72rem] px-5 pt-5 sm:grid-cols-[minmax(0,1.28fr)_minmax(230px,0.72fr)] sm:gap-6 sm:px-8 sm:pt-6 lg:px-10"
            style={{
              background:
                "linear-gradient(112deg, #F5FAFF 0%, #E7F4FF 34%, #B4E4FF 62%, #38B2FF 84%, #086BFF 100%)",
            }}
          >
            {/* Animated Flowing Silk-Smoke Waves & Subtle Ambient Accents */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
              <div className="home-bg-glow absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(8,107,255,0.38),transparent_70%)] blur-2xl" />
              <div className="home-bg-glow absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.28),transparent_70%)] blur-2xl [animation-delay:-6s]" />

              <svg
                viewBox="0 0 960 240"
                preserveAspectRatio="none"
                className="home-smoke-drift absolute inset-0 h-full w-full opacity-95"
              >
                <defs>
                  <linearGradient id="dashboardSmokeRibbonA" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.06" />
                    <stop offset="42%" stopColor="#7DD3FC" stopOpacity="0.34" />
                    <stop offset="72%" stopColor="#FFFFFF" stopOpacity="0.68" />
                    <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.32" />
                  </linearGradient>
                  <linearGradient id="dashboardSmokeVeil" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.16" />
                    <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#086BFF" stopOpacity="0.42" />
                  </linearGradient>
                  <filter id="dashboardSmokeBlur" x="-10%" y="-15%" width="120%" height="130%">
                    <feGaussianBlur stdDeviation="10" />
                  </filter>
                </defs>
                <path
                  d="M-30,215 C180,170 360,225 560,165 C730,115 845,165 990,85 L990,250 L-30,250 Z"
                  fill="url(#dashboardSmokeVeil)"
                  filter="url(#dashboardSmokeBlur)"
                />
                <path
                  d="M120,220 C310,165 480,220 660,155 C795,105 885,120 990,45"
                  fill="none"
                  stroke="url(#dashboardSmokeRibbonA)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  filter="url(#dashboardSmokeBlur)"
                />
                <path
                  d="M180,225 C365,180 515,215 685,160 C815,118 895,125 990,65"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.62"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </svg>

              {/* Crisp 4-point luminous sparkles in the Sky/Electric zone */}
              <svg
                viewBox="0 0 24 24"
                className="home-sparkle absolute right-[34%] top-[16%] hidden h-4 w-4 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.95)] sm:block"
                fill="currentColor"
              >
                <path d="M12 0L14.3 9.7L24 12L14.3 14.3L12 24L9.7 14.3L0 12L9.7 9.7Z" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                className="home-sparkle absolute right-[4%] top-[22%] hidden h-3.5 w-3.5 text-sky-100 drop-shadow-[0_0_8px_rgba(255,255,255,0.9)] [animation-delay:-1.8s] sm:block"
                fill="currentColor"
              >
                <path d="M12 0L14.3 9.7L24 12L14.3 14.3L12 24L9.7 14.3L0 12L9.7 9.7Z" />
              </svg>
            </div>

            {/* Left Content Zone */}
            <div className="relative z-10 min-w-0 pb-5 sm:pb-6">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-sky-200/90 bg-white/85 p-1 pr-4 shadow-[0_4px_14px_rgba(8,107,255,0.08)] backdrop-blur-md">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#E0F2FE] to-[#DBEAFE] px-3 py-1 text-xs font-extrabold text-[#086BFF]">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Dashboard</span>
                </span>
                <span aria-hidden="true" className="h-3.5 w-px bg-[#93C5FD]" />
                <span className="text-xs font-extrabold tracking-wide text-[#086BFF]">
                  Peserta
                </span>
              </div>

              <h1
                id="welcome-title"
                className="mt-3 text-[1.45rem] font-extrabold leading-[1.18] tracking-[-0.025em] text-[#072B61] sm:text-[1.9rem] lg:text-[2.15rem]"
              >
                {greeting},{" "}
                <span className="bg-gradient-to-r from-[#086BFF] via-[#0B84FF] to-[#0EA5E9] bg-clip-text text-transparent">
                  {participantName}
                </span>
                !
              </h1>

              <p className="mt-2 text-[15px] font-bold leading-6 text-[#10326B] sm:text-[16.5px]">
                Siap belajar dan kembangkan potensimu hari ini?
              </p>

              <p className="mt-1.5 max-w-[35rem] text-[13.5px] font-medium leading-[1.6] text-[#35527A] sm:text-[14.5px]">
                Lanjutkan perjalanan belajarmu, capai target, selesaikan program,
                dan wujudkan karier impianmu bersama BakatKita!
              </p>
            </div>

            {/* Right Visual Zone — Official BakatKita Mascot Flush at Bottom */}
            <div className="relative z-10 mx-auto h-[190px] w-full max-w-[290px] self-end sm:h-[220px] sm:max-w-none lg:h-[236px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 bottom-0 top-3 rounded-full bg-[radial-gradient(circle_at_54%_60%,rgba(255,255,255,0.52),rgba(186,230,253,0.22)_48%,transparent_72%)] blur-xl"
              />
              <Image
                src="/images/profile/ava-user.png"
                alt="Ilustrasi peserta BakatKita"
                fill
                sizes="(max-width: 640px) 290px, 360px"
                className="object-contain object-bottom drop-shadow-[0_10px_20px_rgba(4,24,68,0.24)]"
                priority
              />
            </div>
          </div>
        </section>

        {/* Ringkasan Belajarmu */}
        <section aria-labelledby="learning-summary-title">
          <header className="mb-3.5">
            <h2
              id="learning-summary-title"
              className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl"
            >
              Ringkasan Belajarmu
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Gambaran singkat progres dan pencapaian belajarmu di BakatKita.
            </p>
          </header>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard
              icon={Layers3}
              tone="bg-blue-100 text-[#105fbe]"
              label="Program Dimiliki"
              value={summary.ownedProgramsCount}
            />
            <SummaryCard
              icon={CirclePlay}
              tone="bg-emerald-100 text-emerald-700"
              label="Sedang Dipelajari"
              value={summary.inProgressProgramsCount}
            />
            <SummaryCard
              icon={CircleCheck}
              tone="bg-violet-100 text-violet-700"
              label="Program Selesai"
              value={summary.completedProgramsCount}
            />
            <SummaryCard
              icon={Trophy}
              tone="bg-amber-100 text-amber-600"
              label="Pencapaian"
              value={summary.earnedAchievementsCount}
            />
          </div>
        </section>

        {/* Langkah Awal Peserta Baru */}
        {showOnboarding && (
          <section
            aria-labelledby="onboarding-steps-title"
            className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-white via-[#f7fbff] to-[#eef6ff] p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 rounded-full bg-blue-100/80 px-3 py-1 text-xs font-bold text-[#105fbe]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Panduan Langkah Awal
                </p>
                <h2
                  id="onboarding-steps-title"
                  className="mt-2.5 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl"
                >
                  Mulai Perjalanan Kariermu
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Ikuti 4 langkah singkat ini supaya proses belajarmu lebih terarah.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOnboardingDismissed(true)}
                aria-label="Tutup panduan langkah awal"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
              {ONBOARDING_STEPS.map(({ step, title, description, href, cta, icon: StepIcon }) => (
                <Link
                  key={step}
                  href={href}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-[#105fbe]/50 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105fbe]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#105fbe]">
                        <StepIcon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="text-xs font-extrabold tracking-wider text-slate-400">
                        {step}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-950">
                      {title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      {description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#105fbe] group-hover:underline">
                    {cta}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Program Saya */}
        <section
          id="program-saya"
          className="scroll-mt-24 pt-1"
          aria-labelledby="my-programs-title"
        >
          <header className="mb-3.5">
            <h2
              id="my-programs-title"
              className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl"
            >
              Program Saya
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Daftar program yang telah kamu miliki.
            </p>
          </header>

          {myPrograms.length > 0 ? (
            <div className="space-y-3">
              {myPrograms.map((program) => (
                <ProgramCard key={program.programId} program={program} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-blue-200 bg-white px-5 py-8 text-center sm:px-8">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#105fbe]">
                <Layers3 className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-3 font-bold text-slate-950">
                Belum ada program yang kamu miliki
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Program yang berhasil kamu beli akan muncul di sini beserta
                progres belajarnya.
              </p>
              <Link
                href="/program"
                className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white transition hover:bg-[#0b4f9c]"
              >
                Jelajahi Program Belajar
              </Link>
            </div>
          )}
        </section>

        {/* Aktivitas Terbaru */}
        <section
          className="rounded-2xl border border-[var(--bk-border)] bg-white p-5 shadow-sm sm:p-6"
          aria-labelledby="recent-activity-title"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#105fbe]">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="recent-activity-title"
                  className="text-xl font-bold tracking-tight text-slate-950"
                >
                  Aktivitas Terbaru
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  3 aktivitas terakhir yang kamu lakukan di BakatKita.
                </p>
              </div>
            </div>

            <Link
              href="/activities"
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-blue-200 bg-white px-4 text-sm font-bold text-[#105fbe] transition hover:border-[#105fbe] hover:bg-blue-50"
            >
              Lihat Semua Aktivitas
            </Link>
          </div>

          {recentActivities.length > 0 ? (
            <ol className="relative mt-5 space-y-4 before:absolute before:bottom-4 before:left-[7px] before:top-2 before:w-[2px] before:bg-emerald-500">
              {recentActivities.map((activity) => (
                <li
                  key={activity.id}
                  className="relative flex items-start gap-4 border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
                >
                  <span
                    className="relative z-[1] mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 border-emerald-500 bg-white"
                    aria-hidden="true"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  </span>
                  <div className="min-w-0 flex-1 sm:flex sm:items-start sm:justify-between sm:gap-5">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-950">
                        {activity.title}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {activity.detail}
                      </p>
                    </div>
                    <time
                      className="mt-1 block shrink-0 text-xs font-medium text-slate-500 sm:mt-0 sm:text-sm"
                      dateTime={activity.createdAt}
                    >
                      {formatRelativeActivityTime(activity.createdAt)}
                    </time>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">
                Belum ada aktivitas tercatat
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Aktivitasmu seperti mengikuti Career Discovery, Skill Assessment,
                membeli program, atau belajar akan tercatat di sini.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
