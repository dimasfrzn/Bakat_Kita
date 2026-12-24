"use client";

import { Pencil } from "lucide-react";
import { StatusBadge, formatDateTime, formatIdr } from "@/components/admin/finance/finance-formatters";

export default function AdminCvReviewTab({
  plans = [],
  orders = [],
  separationLabel = "Terpisah dari Langganan Program Belajar",
  onEditCvPlan,
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]">
        <span className="rounded-full bg-sky-100 px-3 py-0.5 text-[11px] font-extrabold text-[#105fbe]">
          {separationLabel}
        </span>
        <h3 className="mt-2 text-base font-extrabold text-public-navy">
          Paket &amp; Transaksi Review CV AI
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          Data diambil dari tabel khusus <code>cv_review_plans</code>, <code>cv_review_orders</code>, dan{" "}
          <code>cv_review_subscriptions</code>.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <h4 className="text-base font-extrabold text-public-navy">{plan.name}</h4>
                  {plan.badgeText && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      {plan.badgeText}
                    </span>
                  )}
                  {!plan.isActive && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                      Nonaktif
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {plan.quotaLimit === null ? "Unlimited" : `${plan.quotaLimit}x Review`} · {plan.durationDays} Hari
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onEditCvPlan({
                    ...plan,
                    quotaLimit: plan.quotaLimit === null ? "" : String(plan.quotaLimit),
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs font-bold text-[#105fbe] hover:bg-sky-100"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
            </div>
            <p className="mt-3 text-xl font-extrabold text-[#105fbe]">{formatIdr(plan.priceIdr)}</p>
            <p className="mt-2 border-t border-slate-100 pt-2 text-xs font-bold text-slate-600">
              {plan.activeSubscribers} subscriber aktif
            </p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_20px_rgba(16,43,85,.04)]">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h4 className="text-sm font-extrabold text-public-navy">Riwayat Order Review CV AI</h4>
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Kode Order</th>
                <th className="px-4 py-3">Peserta</th>
                <th className="px-4 py-3">Paket</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                    Belum ada transaksi Review CV AI.
                  </td>
                </tr>
              ) : (
                orders.map((co) => (
                  <tr key={co.id} className="hover:bg-sky-50/40">
                    <td className="px-4 py-3 font-mono font-bold text-public-navy">{co.orderCode}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-public-navy">{co.buyerName}</p>
                      <p className="text-[11px] text-slate-400">{co.buyerEmail}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-700">{co.planName}</td>
                    <td className="px-4 py-3 font-extrabold text-public-navy">{formatIdr(co.totalIdr)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={co.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {formatDateTime(co.paidAt || co.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
