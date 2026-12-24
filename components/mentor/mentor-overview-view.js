"use client";

import Image from "next/image";
import Link from "next/link";
import { Award, ClipboardCheck, Clock, ListChecks, Sparkles, Star } from "lucide-react";

const STATUS_BADGE = {
  SUBMITTED: "bg-amber-100 text-amber-800",
  IN_REVIEW: "bg-sky-100 text-[#105fbe]",
};

function formatTimeWib(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return `${new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(d)} WIB`;
}

export default function MentorOverviewView({ initialData }) {
  const profile = initialData?.profile;
  const kpis = initialData?.kpis || {};
  const recentQueue = initialData?.recentQueue || [];

  return (
    <div className="space-y-6">
      {/* Welcome Banner — Unified Sky Blue → Blue Electric Portal with Official Mascot */}
      <section className="relative min-w-0 rounded-[1.85rem] p-[2px] shadow-[0_16px_40px_rgba(8,107,255,0.16),0_0_20px_rgba(56,189,248,0.16)]">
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
          className="relative isolate grid min-w-0 items-center gap-4 overflow-hidden rounded-[1.72rem] px-5 pt-5 sm:grid-cols-[minmax(0,1.28fr)_minmax(225px,0.72fr)] sm:gap-6 sm:px-8 sm:pt-6 lg:px-10"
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
                <linearGradient id="mentorSmokeRibbonA" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.06" />
                  <stop offset="42%" stopColor="#7DD3FC" stopOpacity="0.34" />
                  <stop offset="72%" stopColor="#FFFFFF" stopOpacity="0.68" />
                  <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.32" />
                </linearGradient>
                <linearGradient id="mentorSmokeVeil" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.16" />
                  <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#086BFF" stopOpacity="0.42" />
                </linearGradient>
                <filter id="mentorSmokeBlur" x="-10%" y="-15%" width="120%" height="130%">
                  <feGaussianBlur stdDeviation="10" />
                </filter>
              </defs>
              <path
                d="M-30,215 C180,170 360,225 560,165 C730,115 845,165 990,85 L990,250 L-30,250 Z"
                fill="url(#mentorSmokeVeil)"
                filter="url(#mentorSmokeBlur)"
              />
              <path
                d="M120,220 C310,165 480,220 660,155 C795,105 885,120 990,45"
                fill="none"
                stroke="url(#mentorSmokeRibbonA)"
                strokeWidth="14"
                strokeLinecap="round"
                filter="url(#mentorSmokeBlur)"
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
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Workspace Evaluasi Hybrid</span>
              </span>
              <span aria-hidden="true" className="h-3.5 w-px bg-[#93C5FD]" />
              <span className="text-xs font-extrabold tracking-wide text-[#086BFF]">
                Mentor
              </span>
            </div>

            <h2 className="mt-3 text-[1.45rem] font-extrabold leading-[1.18] tracking-[-0.025em] text-[#072B61] sm:text-[1.9rem] lg:text-[2.1rem]">
              Selamat Datang,{" "}
              <span className="bg-gradient-to-r from-[#086BFF] via-[#0B84FF] to-[#0EA5E9] bg-clip-text text-transparent">
                {profile?.name || "Mentor"}
              </span>
              !
            </h2>

            <p className="mt-2 max-w-[35rem] text-[13.5px] font-medium leading-[1.6] text-[#35527A] sm:text-[14.5px]">
              Tinjau karya akhir peserta, berikan skor per kriteria rubrik, dan bantu peserta meraih
              kelulusan serta sertifikat kompetensi BakatKita.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <Link
                href="/mentor/reviews"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#086BFF] to-[#0B84FF] px-4 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(8,107,255,0.28)] transition hover:brightness-105"
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                Buka Antrean Review
              </Link>
              <Link
                href="/mentor/rubrics"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-sky-200/90 bg-white/90 px-4 text-xs font-bold text-[#072B61] shadow-[0_4px_12px_rgba(8,107,255,0.08)] backdrop-blur-sm transition hover:border-[#38BDF8] hover:text-[#086BFF]"
              >
                <ListChecks className="h-4 w-4" aria-hidden="true" />
                Kelola Rubrik
              </Link>
            </div>
          </div>

          {/* Right Visual Zone — Official BakatKita Mascot Flush at Bottom */}
          <div className="relative z-10 mx-auto h-[190px] w-full max-w-[290px] self-end sm:h-[222px] sm:max-w-none lg:h-[238px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 bottom-0 top-3 rounded-full bg-[radial-gradient(circle_at_54%_60%,rgba(255,255,255,0.52),rgba(186,230,253,0.22)_48%,transparent_72%)] blur-xl"
            />
            <Image
              src="/images/profile/ava-user.png"
              alt="Ilustrasi Mentor BakatKita"
              fill
              sizes="(max-width: 640px) 290px, 360px"
              className="object-contain object-bottom drop-shadow-[0_10px_20px_rgba(4,24,68,0.24)]"
              priority
            />
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Antrean Terbuka
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Clock className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-public-navy">{kpis.openQueue ?? 0}</p>
          <p className="mt-1 text-xs text-slate-500">Siap diambil dari Auto-Pool</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Sedang Saya Review
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-[#105fbe]">
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-public-navy">{kpis.myInReview ?? 0}</p>
          <p className="mt-1 text-xs text-slate-500">Menunggu skor &amp; feedback Anda</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Selesai Dinilai
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Award className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-public-navy">
            {kpis.totalReviewedByMe ?? 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">{kpis.approvedByMe ?? 0} project lulus</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Rata-Rata Skor
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
              <Star className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-public-navy">
            {kpis.avgScoreByMe !== null && kpis.avgScoreByMe !== undefined
              ? kpis.avgScoreByMe
              : "-"}
          </p>
          <p className="mt-1 text-xs text-slate-500">Rata-rata nilai yang Anda berikan</p>
        </div>
      </section>

      {/* Recent Queue */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_20px_rgba(16,43,85,.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-sm font-extrabold text-public-navy sm:text-base">
              Antrean Submission Terbaru
            </h3>
            <p className="text-xs text-slate-500">
              Submission peserta yang menunggu diambil atau sedang Anda tinjau.
            </p>
          </div>
          <Link
            href="/mentor/reviews"
            className="text-xs font-extrabold text-[#105fbe] hover:underline"
          >
            Lihat Semua Antrean
          </Link>
        </div>

        {/* TAMPILAN MOBILE (< md): CARD STACK */}
        <div className="divide-y divide-slate-100 md:hidden">
          {recentQueue.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500">
              Belum ada antrean submission yang menunggu review saat ini.
            </p>
          ) : (
            recentQueue.map((row) => (
              <div key={row.id} className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-public-navy">{row.learnerName}</p>
                    <p className="mt-0.5 text-xs font-semibold text-slate-700">{row.projectTitle}</p>
                    <p className="text-[11px] text-slate-500">{row.programTitle}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      STATUS_BADGE[row.status] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {row.status === "IN_REVIEW" ? "Sedang Direview" : "Menunggu Review"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-600">Attempt #{row.attemptNo}</span>
                  <span>{formatTimeWib(row.submittedAt)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* TAMPILAN DESKTOP (md: KE ATAS): TETAP TABEL */}
        <div className="hidden w-full overflow-x-auto md:block">
          <table className="w-full min-w-max border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Peserta</th>
                <th className="px-4 py-3">Program &amp; Project</th>
                <th className="px-4 py-3">Attempt</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Dikirim</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentQueue.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                    Belum ada antrean submission yang menunggu review saat ini.
                  </td>
                </tr>
              ) : (
                recentQueue.map((row) => (
                  <tr key={row.id} className="hover:bg-sky-50/40">
                    <td className="px-4 py-3 font-bold text-public-navy">{row.learnerName}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-public-navy">{row.projectTitle}</p>
                      <p className="text-[11px] text-slate-500">{row.programTitle}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-600">#{row.attemptNo}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          STATUS_BADGE[row.status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {row.status === "IN_REVIEW" ? "Sedang Direview" : "Menunggu Review"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{formatTimeWib(row.submittedAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
