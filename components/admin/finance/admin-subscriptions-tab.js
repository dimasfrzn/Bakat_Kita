"use client";

import { Pencil } from "lucide-react";
import { StatusBadge, formatDateTime, formatIdr } from "@/components/admin/finance/finance-formatters";

export default function AdminSubscriptionsTab({ plans = [], orders = [], onEditPlan }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-public-navy">{plan.name}</h3>
                <p className="text-xs text-slate-500">{plan.durationMonths} Bulan Akses Penuh</p>
              </div>
              <StatusBadge status={plan.isActive ? "ACTIVE" : "EXPIRED"} />
            </div>
            <div className="mt-3">
              <p className="text-xs text-slate-400 line-through">{formatIdr(plan.normalPriceIdr)}</p>
              <p className="text-xl font-extrabold text-[#105fbe]">{formatIdr(plan.promoPriceIdr)}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
              <span className="font-bold text-slate-600">{plan.activeSubscribers} subscriber aktif</span>
              <button
                type="button"
                onClick={() => onEditPlan({ ...plan })}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1.5 font-bold text-[#105fbe] hover:bg-sky-100"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit Paket
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_20px_rgba(16,43,85,.04)]">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h3 className="text-sm font-extrabold text-public-navy">Riwayat Order Subscription</h3>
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
                    Belum ada order subscription.
                  </td>
                </tr>
              ) : (
                orders.map((so) => (
                  <tr key={so.id} className="hover:bg-sky-50/40">
                    <td className="px-4 py-3 font-mono font-bold text-public-navy">{so.orderCode}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-public-navy">{so.buyerName}</p>
                      <p className="text-[11px] text-slate-400">{so.buyerEmail}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-700">{so.planName}</td>
                    <td className="px-4 py-3 font-extrabold text-public-navy">{formatIdr(so.totalIdr)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={so.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {formatDateTime(so.paidAt || so.createdAt)}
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
