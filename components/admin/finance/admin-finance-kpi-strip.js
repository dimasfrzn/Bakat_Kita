"use client";

import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Crown,
  FileText,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { formatIdr } from "@/components/admin/finance/finance-formatters";

export default function AdminFinanceKpiStrip({ summary = {} }) {
  const s = summary || {};
  const cards = [
    {
      label: "Pendapatan Program",
      value: formatIdr(s.programRevenueIdr),
      sub: `${s.programPaidCount ?? 0} order PAID`,
      icon: ShoppingBag,
      tone: "bg-sky-100 text-[#105fbe]",
      span: "lg:col-span-2",
    },
    {
      label: "Pendapatan Langganan",
      value: formatIdr(s.subscriptionRevenueIdr),
      sub: `${s.subscriptionPaidCount ?? 0} order PAID`,
      icon: Wallet,
      tone: "bg-indigo-100 text-indigo-700",
      span: "lg:col-span-2",
    },
    {
      label: "Pendapatan Review CV AI",
      value: formatIdr(s.cvReviewRevenueIdr),
      sub: `${s.cvReviewPaidCount ?? 0} order PAID`,
      icon: FileText,
      tone: "bg-violet-100 text-violet-700",
      span: "lg:col-span-2",
    },
    {
      label: "Pendapatan Mentoring 1-on-1",
      value: formatIdr(s.mentoringRevenueIdr),
      sub: `${s.mentoringPaidCount ?? 0} order PAID`,
      icon: CalendarClock,
      tone: "bg-teal-100 text-teal-700",
      span: "lg:col-span-2",
    },
    {
      label: "Subscription Aktif",
      value: String(s.activeSubscriptions ?? 0),
      sub: "Peserta berlangganan",
      icon: Crown,
      tone: "bg-amber-100 text-[#9a6a00]",
      span: "lg:col-span-2",
    },
    {
      label: "Kupon & Rekonsiliasi",
      value: `${s.activeCoupons ?? 0} Kupon · ${s.anomalyCount ?? 0} Anomali`,
      sub: (s.anomalyCount ?? 0) === 0 ? "Semua order tersinkronisasi" : "Order PAID perlu rekonsiliasi",
      icon: (s.anomalyCount ?? 0) === 0 ? CheckCircle2 : AlertTriangle,
      tone: (s.anomalyCount ?? 0) === 0 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700",
      span: "lg:col-span-2",
    },
  ];

  return (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-6">
      {cards.map(({ label, value, sub, icon: Icon, tone, span }) => (
        <div
          key={label}
          className={`${span} rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.04)] sm:p-5`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
              <p className="mt-1.5 text-xl font-extrabold leading-tight text-public-navy">{value}</p>
              <p className="mt-1 text-xs text-slate-500">{sub}</p>
            </div>
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
