"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  Award,
  BookOpenCheck,
  CreditCard,
  Crown,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react";

const PERIOD_OPTIONS = [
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

function formatDateTime(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }) {
  const s = String(status || "").toUpperCase();
  const tone =
    s === "PAID" || s === "SUCCESS" || s === "ACTIVE"
      ? "bg-emerald-50 text-emerald-700"
      : s === "PENDING"
        ? "bg-amber-50 text-amber-700"
        : "bg-rose-50 text-rose-700";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${tone}`}>
      {s || "-"}
    </span>
  );
}

function SimpleBarChart({ title, subtitle, series, valueKey, formatValue }) {
  const maxVal = Math.max(...series.map((s) => Number(s[valueKey] || 0)), 1);
  const labelStep = series.length > 14 ? Math.ceil(series.length / 7) : 1;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.04)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-public-navy">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>

      <div className="mt-6 flex h-44 items-end gap-1.5 sm:gap-2">
        {series.map((item, idx) => {
          const val = Number(item[valueKey] || 0);
          const pct = val > 0 ? Math.max(8, Math.round((val / maxVal) * 100)) : 4;
          const showLabel = idx % labelStep === 0 || idx === series.length - 1;
          return (
            <div key={item.key} className="group relative flex h-full flex-1 flex-col items-center justify-end">
              <div
                title={`${item.label}: ${formatValue(val)}`}
                style={{ height: `${pct}%` }}
                className={`w-full max-w-[24px] rounded-t-lg transition-all ${
                  val > 0
                    ? "bg-gradient-to-t from-[#105fbe] to-[#55b9f5] group-hover:brightness-110"
                    : "bg-slate-100"
                }`}
              />
              <span className="mt-2 h-4 truncate text-[10px] font-medium text-slate-400">
                {showLabel ? item.label : ""}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function AdminOverviewView({ initialData }) {
  const [data, setData] = useState(initialData);
  const [period, setPeriod] = useState(initialData?.period || "30d");
  const [loadingPeriod, setLoadingPeriod] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handlePeriodChange(nextPeriod) {
    if (nextPeriod === period || loadingPeriod) return;
    setPeriod(nextPeriod);
    setLoadingPeriod(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/admin/overview?period=${encodeURIComponent(nextPeriod)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.message || "Gagal memuat statistik periode.");
      } else {
        setData(json.data);
      }
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan saat memuat statistik.");
    } finally {
      setLoadingPeriod(false);
    }
  }

  const kpis = data?.kpis || {};
  const roleDistribution = data?.charts?.roleDistribution || [];
  const totalUsersForPct = Math.max(kpis.totalUsers || 0, 1);

  const kpiCards = [
    {
      label: "Total Pengguna",
      value: (kpis.totalUsers ?? 0).toLocaleString("id-ID"),
      sub: `${kpis.roleCounts?.USER ?? 0} Peserta · ${kpis.roleCounts?.MENTOR ?? 0} Mentor · ${kpis.roleCounts?.ADMIN ?? 0} Admin`,
      icon: Users,
      tone: "bg-sky-100 text-[#105fbe]",
    },
    {
      label: "Program Belajar Aktif",
      value: (kpis.activePrograms ?? 0).toLocaleString("id-ID"),
      sub: "Tersedia di katalog publik",
      icon: BookOpenCheck,
      tone: "bg-indigo-100 text-[#4f46e5]",
    },
    {
      label: "Transaksi Program Satuan",
      value: (kpis.programOrdersPaid ?? 0).toLocaleString("id-ID"),
      sub: formatIdr(kpis.programRevenueIdr),
      icon: ShoppingBag,
      tone: "bg-cyan-100 text-[#0e8f89]",
    },
    {
      label: "Transaksi Subscription",
      value: (kpis.subscriptionOrdersPaid ?? 0).toLocaleString("id-ID"),
      sub: formatIdr(kpis.subscriptionRevenueIdr),
      icon: CreditCard,
      tone: "bg-blue-100 text-[#105fbe]",
    },
    {
      label: "Total Pendapatan Terbayar",
      value: formatIdr(kpis.totalRevenueIdr),
      sub: "Program satuan + Subscription",
      icon: Wallet,
      tone: "bg-emerald-100 text-emerald-700",
    },
    {
      label: "Subscription Aktif & Sertifikat",
      value: `${(kpis.activeSubscriptions ?? 0).toLocaleString("id-ID")} / ${(kpis.issuedCertificates ?? 0).toLocaleString("id-ID")}`,
      sub: "Langganan aktif / Sertifikat terbit",
      icon: Award,
      tone: "bg-amber-100 text-[#9a6a00]",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header + Period Filter */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.04)] sm:flex-row sm:items-center sm:p-5">
        <div>
          <h2 className="text-base font-extrabold text-public-navy sm:text-lg">
            Ringkasan Ekosistem BakatKita
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Seluruh metrik diambil langsung dari database aktual secara real-time.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/users"
            className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-[#105fbe] transition hover:bg-sky-100"
          >
            Kelola Pengguna
          </Link>
          <Link
            href="/admin/mentors"
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-[#105fbe] hover:text-[#105fbe]"
          >
            Kelola Mentor
          </Link>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                disabled={loadingPeriod}
                onClick={() => handlePeriodChange(opt.value)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  period === opt.value
                    ? "bg-[#105fbe] text-white shadow-xs"
                    : "text-slate-600 hover:text-[#105fbe]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpiCards.map(({ label, value, sub, icon: Icon, tone }) => (
          <div
            key={label}
            className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.04)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-extrabold leading-tight text-public-navy">{value}</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">{sub}</p>
              </div>
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tone}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <SimpleBarChart
          title="Pertumbuhan Pengguna"
          subtitle={`Pendaftaran akun baru (${PERIOD_OPTIONS.find((p) => p.value === period)?.label})`}
          series={data?.charts?.userGrowthSeries || []}
          valueKey="count"
          formatValue={(v) => `${v} pengguna`}
        />
        <SimpleBarChart
          title="Pendapatan Berdasarkan Periode"
          subtitle={`Transaksi terbayar (${PERIOD_OPTIONS.find((p) => p.value === period)?.label})`}
          series={data?.charts?.revenueSeries || []}
          valueKey="totalIdr"
          formatValue={formatIdr}
        />
      </div>

      {/* Role Distribution + Top Programs */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.04)] sm:p-6">
          <h2 className="text-base font-extrabold text-public-navy">Distribusi Pengguna per Role</h2>
          <p className="mt-0.5 text-xs text-slate-500">Proporsi akun aktif &amp; terdaftar</p>
          <div className="mt-5 space-y-4">
            {roleDistribution.map((item) => {
              const pct = Math.round((item.count / totalUsersForPct) * 100);
              const barColor =
                item.role === "ADMIN"
                  ? "bg-indigo-600"
                  : item.role === "MENTOR"
                    ? "bg-[#0e8f89]"
                    : "bg-[#105fbe]";
              return (
                <div key={item.role}>
                  <div className="flex items-center justify-between text-xs font-bold text-public-navy">
                    <span>{item.label}</span>
                    <span>
                      {item.count.toLocaleString("id-ID")} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.04)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-public-navy">Program Paling Diminati</h2>
              <p className="mt-0.5 text-xs text-slate-500">Berdasarkan jumlah enrollment aktif &amp; selesai</p>
            </div>
            <Crown className="h-5 w-5 text-amber-500" aria-hidden="true" />
          </div>
          <ul className="mt-4 divide-y divide-slate-100">
            {(data?.topPrograms || []).length === 0 ? (
              <li className="py-6 text-center text-xs text-slate-500">Belum ada data enrollment program.</li>
            ) : (
              data.topPrograms.map((prog, index) => (
                <li key={prog.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-xs font-extrabold text-[#105fbe]">
                      {index + 1}
                    </span>
                    <span className="truncate font-bold text-public-navy">{prog.title}</span>
                  </div>
                  <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                    {prog.enrollments.toLocaleString("id-ID")} peserta
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>

      {/* Recent Transactions, User Activities & Admin Activity Logs */}
      <div className="grid gap-4 xl:grid-cols-3">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.04)] sm:p-6">
          <h2 className="text-base font-extrabold text-public-navy">Transaksi Terbaru</h2>
          <p className="mt-0.5 text-xs text-slate-500">Program satuan &amp; subscription</p>
          <ul className="mt-4 divide-y divide-slate-100">
            {(data?.recentTransactions || []).length === 0 ? (
              <li className="py-6 text-center text-xs text-slate-500">Belum ada transaksi tercatat.</li>
            ) : (
              data.recentTransactions.map((tx) => (
                <li key={tx.orderCode} className="py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-bold text-public-navy">{tx.buyerName}</span>
                    <StatusBadge status={tx.status} />
                  </div>
                  <p className="mt-1 truncate text-slate-600">{tx.itemTitle}</p>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{formatIdr(tx.totalIdr)}</span>
                    <span>{formatDateTime(tx.createdAt)}</span>
                  </div>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.04)] sm:p-6">
          <h2 className="text-base font-extrabold text-public-navy">Aktivitas Pengguna Terbaru</h2>
          <p className="mt-0.5 text-xs text-slate-500">Log aktivitas belajar &amp; akun</p>
          <ul className="mt-4 divide-y divide-slate-100">
            {(data?.recentUserActivities || []).length === 0 ? (
              <li className="py-6 text-center text-xs text-slate-500">Belum ada aktivitas pengguna.</li>
            ) : (
              data.recentUserActivities.map((act) => (
                <li key={act.id} className="py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-bold text-public-navy">{act.userName}</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {act.userRole}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-slate-600">{act.title}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(act.createdAt)}</p>
                </li>
              ))
            )}
          </ul>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.04)] sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-public-navy">Aktivitas Admin Terbaru</h2>
              <p className="mt-0.5 text-xs text-slate-500">Append-only audit trail</p>
            </div>
            <Link
              href="/admin/activity-logs"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#105fbe] hover:underline"
            >
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              Semua Log
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-slate-100">
            {(data?.recentAdminLogs || []).length === 0 ? (
              <li className="py-6 text-center text-xs text-slate-500">Belum ada aktivitas admin tercatat.</li>
            ) : (
              data.recentAdminLogs.map((log) => (
                <li key={log.id} className="py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-bold text-public-navy">{log.actorName}</span>
                    <StatusBadge status={log.status} />
                  </div>
                  <p className="mt-1 truncate font-medium text-slate-700">
                    [{log.module}] {log.action}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(log.createdAt)}</p>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
