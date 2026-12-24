"use client";

import { StatusBadge, formatDateTime, formatIdr } from "@/components/admin/finance/finance-formatters";

export default function AdminProgramOrdersTab({ orders = [] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_20px_rgba(16,43,85,.04)]">
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-max border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Kode Order</th>
              <th className="px-4 py-3">Peserta</th>
              <th className="px-4 py-3">Program</th>
              <th className="px-4 py-3">Metode</th>
              <th className="px-4 py-3">Total Bayar</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Waktu</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">
                  Belum ada transaksi pembelian program satuan.
                </td>
              </tr>
            ) : (
              orders.map((po) => (
                <tr key={po.id} className="hover:bg-sky-50/40">
                  <td className="px-4 py-3 font-mono font-bold text-public-navy">{po.orderCode}</td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-public-navy">{po.buyerName}</p>
                    <p className="text-[11px] text-slate-400">{po.buyerEmail}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-700">{po.programTitle}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {po.paymentMethod}
                    {po.bankCode ? ` (${po.bankCode})` : ""}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-extrabold text-public-navy">{formatIdr(po.totalIdr)}</p>
                    {po.discountIdr > 0 && (
                      <p className="text-[10px] text-emerald-700">
                        Diskon {formatIdr(po.discountIdr)} ({po.couponCode})
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={po.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                    {formatDateTime(po.paidAt || po.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
