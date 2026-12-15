"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  CalendarDays,
  CircleCheck,
  CirclePlay,
  Layers3,
  Trophy,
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

export default function DashboardView({
  participantName,
  userId,
  initialOverview = null,
}) {
  const [overview, setOverview] = useState(initialOverview);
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

  return (
    <main className="min-h-[calc(100vh-68px)] bg-[var(--bk-secondary)] px-4 py-5 text-ink sm:px-7 sm:py-7">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Head Banner */}
        <section
          className="grid min-w-0 items-center gap-4 overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-r from-[#eef5ff] via-[#e7f1ff] to-[#dceaff] px-5 pt-6 sm:grid-cols-[minmax(0,1.25fr)_minmax(240px,0.75fr)] sm:gap-6 sm:px-8 sm:pt-6 lg:px-10"
          aria-labelledby="welcome-title"
        >
          <div className="min-w-0 pb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#105fbe]">
              DASHBOARD PESERTA
            </p>
            <h1
              id="welcome-title"
              className="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-[2rem]"
            >
              {greeting}, {participantName}!
            </h1>
            <p className="mt-2 text-base font-semibold leading-6 text-slate-800 sm:text-lg">
              Siap belajar dan kembangkan potensimu hari ini?
            </p>
            <p className="mt-2.5 max-w-xl text-sm leading-6 text-slate-600">
              Lanjutkan perjalanan belajarmu, capai target, selesaikan program,
              dan wujudkan karier impianmu bersama BakatKita!
            </p>
          </div>

          <div className="relative mx-auto h-[200px] w-full max-w-[360px] self-end sm:h-[225px] sm:max-w-none lg:h-[245px]">
            <Image
              src="/images/hero-landing-page/hero-dashboard.png"
              alt="Ilustrasi peserta BakatKita"
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 40vw, 420px"
              className="object-contain object-bottom"
              priority
            />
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
