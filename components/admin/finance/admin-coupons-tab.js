"use client";

import { StatusBadge, formatDateTime, formatIdr } from "@/components/admin/finance/finance-formatters";

export default function AdminCouponsTab({ coupons = [], onToggleCoupon }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_20px_rgba(16,43,85,.04)]">
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-max border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Kode Kupon</th>
              <th className="px-4 py-3">Diskon</th>
              <th className="px-4 py-3">Penggunaan</th>
              <th className="px-4 py-3">Berlaku Hingga</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {coupons.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                  Belum ada kupon diskon. Klik <strong>Buat Kupon</strong> untuk menambahkan promo.
                </td>
              </tr>
            ) : (
              coupons.map((c) => (
                <tr key={c.id} className="hover:bg-sky-50/40">
                  <td className="px-4 py-3 font-mono font-extrabold text-[#105fbe]">{c.code}</td>
                  <td className="px-4 py-3 font-bold text-public-navy">
                    {c.discountType === "PERCENT" ? `${c.discountValue}%` : formatIdr(c.discountValue)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {c.usedCount} / {c.maxUses ?? "∞"}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {c.expiresAt ? formatDateTime(c.expiresAt) : "Tanpa batas"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={c.isActive ? "ACTIVE" : "EXPIRED"} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onToggleCoupon(c)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-[#105fbe] hover:text-[#105fbe]"
                    >
                      {c.isActive ? "Nonaktifkan" : "Aktifkan"}
                    </button>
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
