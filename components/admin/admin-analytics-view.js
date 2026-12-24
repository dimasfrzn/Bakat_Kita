"use client";

import { useState } from "react";
import { BarChart3, Download, Printer, TrendingUp, Users, Wallet } from "lucide-react";

const PERIODS = [
  { value: "7d", label: "7 Hari" },
  { value: "30d", label: "30 Hari" },
  { value: "12m", label: "12 Bulan" },
];

function formatIdr(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export default function AdminAnalyticsView({ initialData }) {
  const [data, setData] = useState(initialData);
  const [period, setPeriod] = useState(initialData?.period || "30d");
  const [loading, setLoading] = useState(false);

  async function handlePeriodChange(nextPeriod) {
    if (nextPeriod === period || loading) return;
    setPeriod(nextPeriod);
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?period=${encodeURIComponent(nextPeriod)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok && json.success) setData(json.data);
    } finally {
      setLoading(false);
    }
  }

  const rev = data?.revenue || {};
  const usr = data?.users || {};
  const programs = data?.programs || [];

  return (
    <div className="space-y-4">
      {/* Header + Controls */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.04)] sm:flex-row sm:items-center sm:p-5 print:shadow-none">
        <div>
          <h2 className="text-base font-extrabold text-public-navy sm:text-lg">
            Analitik Platform &amp; Laporan Ekspor
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Ringkasan pendapatan, pertumbuhan pengguna, performa program, serta ekspor CSV / PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                type="button"
                disabled={loading}
                onClick={() => handlePeriodChange(p.value)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  period === p.value ? "bg-[#105fbe] text-white" : "text-slate-600 hover:text-[#105fbe]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <a
            href={`/api/admin/analytics?period=${period}&format=csv&type=programs`}
            download={`bakatkita-laporan-programs-${period}.csv`}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 text-xs font-bold text-[#105fbe] hover:bg-sky-100"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            CSV Program
          </a>
          <a
            href={`/api/admin/analytics?period=${period}&format=csv&type=revenue`}
            download={`bakatkita-laporan-revenue-${period}.csv`}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 text-xs font-bold text-[#105fbe] hover:bg-sky-100"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            CSV Pendapatan
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Cetak PDF
          </button>
        </div>
      </div>

      {/* Revenue & User Stats */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-public-navy">Laporan Pendapatan ({period})</h3>
              <p className="text-[11px] text-slate-500">
                Total kumulatif all-time:{" "}
                {formatIdr((rev.programAllTimeIdr ?? 0) + (rev.subscriptionAllTimeIdr ?? 0) + (rev.reviewCvAllTimeIdr ?? 0))}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <span className="font-semibold text-slate-600">Program Satuan ({rev.programOrdersPeriod ?? 0} order)</span>
              <span className="font-extrabold text-public-navy">{formatIdr(rev.programPeriodIdr)}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <span className="font-semibold text-slate-600">Subscription Program Belajar ({rev.subscriptionOrdersPeriod ?? 0} order)</span>
              <span className="font-extrabold text-public-navy">{formatIdr(rev.subscriptionPeriodIdr)}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <span className="font-semibold text-slate-600">Subscription Review CV AI ({rev.reviewCvOrdersPeriod ?? 0} order)</span>
              <span className="font-extrabold text-public-navy">{formatIdr(rev.reviewCvPeriodIdr)}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-sky-50 px-4 py-3 text-[#105fbe]">
              <span className="font-extrabold">Total Pendapatan Periode</span>
              <span className="text-base font-extrabold">{formatIdr(rev.totalPeriodIdr)}</span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-[#105fbe]">
              <Users className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-public-navy">Statistik Pengguna</h3>
              <p className="text-[11px] text-slate-500">Pengguna baru pada periode: +{usr.newInPeriod ?? 0}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
            <div className="rounded-xl bg-sky-50 p-3">
              <p className="text-xl font-extrabold text-[#105fbe]">{usr.learners ?? 0}</p>
              <p className="mt-0.5 font-bold text-slate-600">Peserta</p>
            </div>
            <div className="rounded-xl bg-cyan-50 p-3">
              <p className="text-xl font-extrabold text-[#0e8f89]">{usr.mentors ?? 0}</p>
              <p className="mt-0.5 font-bold text-slate-600">Mentor</p>
            </div>
            <div className="rounded-xl bg-indigo-50 p-3">
              <p className="text-xl font-extrabold text-indigo-700">{usr.admins ?? 0}</p>
              <p className="mt-0.5 font-bold text-slate-600">Admin</p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
            <div className="rounded-xl border border-slate-100 py-2">
              <span className="font-bold text-emerald-700">ACTIVE: {usr.byStatus?.ACTIVE ?? 0}</span>
            </div>
            <div className="rounded-xl border border-slate-100 py-2">
              <span className="font-bold text-amber-700">UNVERIFIED: {usr.byStatus?.UNVERIFIED ?? 0}</span>
            </div>
            <div className="rounded-xl border border-slate-100 py-2">
              <span className="font-bold text-rose-700">SUSPENDED: {usr.byStatus?.SUSPENDED ?? 0}</span>
            </div>
          </div>
        </section>
      </div>

      {/* Program Performance Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_20px_rgba(16,43,85,.04)]">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#105fbe]" aria-hidden="true" />
            <h3 className="text-sm font-extrabold text-public-navy">Performa Program Belajar</h3>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            {programs.length} Program Aktif
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Program</th>
                <th className="px-4 py-3">Career Path</th>
                <th className="px-4 py-3">Peserta</th>
                <th className="px-4 py-3">Penyelesaian</th>
                <th className="px-4 py-3">Sertifikat</th>
                <th className="px-4 py-3">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {programs.map((p) => (
                <tr key={p.id} className="hover:bg-sky-50/40">
                  <td className="px-4 py-3 font-bold text-public-navy">{p.title}</td>
                  <td className="px-4 py-3 text-slate-600">{p.careerPathName}</td>
                  <td className="px-4 py-3 font-bold text-public-navy">{p.enrollments}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-[#105fbe]" style={{ width: `${p.completionRate}%` }} />
                      </div>
                      <span className="font-bold text-slate-700">{p.completionRate}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-bold text-emerald-700">{p.issuedCertificates}</td>
                  <td className="px-4 py-3 font-bold text-amber-700">
                    {p.reviewCount > 0 ? `${p.avgRating} (${p.reviewCount})` : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
