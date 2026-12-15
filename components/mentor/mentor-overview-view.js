"use client";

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
      {/* Welcome Banner */}
      <section className="rounded-3xl border border-sky-100 bg-gradient-to-r from-[#0f4c9c] via-[#105fbe] to-[#1e7ae8] p-6 text-white shadow-[0_14px_34px_rgba(16,95,190,0.22)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Workspace Evaluasi Hybrid
            </span>
            <h2 className="mt-2.5 text-2xl font-extrabold">
              Selamat Datang, {profile?.name || "Mentor"}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-white/90 sm:text-sm">
              Tinjau karya akhir peserta, berikan skor per kriteria rubrik, dan bantu peserta meraih
              kelulusan serta sertifikat kompetensi BakatKita.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/mentor/reviews"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-xs font-extrabold text-[#105fbe] shadow-sm transition hover:bg-sky-50"
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              Buka Antrean Review
            </Link>
            <Link
              href="/mentor/rubrics"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <ListChecks className="h-4 w-4" aria-hidden="true" />
              Kelola Rubrik
            </Link>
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

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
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
