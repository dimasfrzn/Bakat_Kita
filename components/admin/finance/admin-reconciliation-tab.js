"use client";

import { CheckCircle2 } from "lucide-react";
import { formatIdr } from "@/components/admin/finance/finance-formatters";

export default function AdminReconciliationTab({
  anomalies = [],
  reconcilingCode = "",
  onReconcile,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]">
      <h3 className="text-sm font-extrabold text-public-navy">
        Pemeriksaan Sinkronisasi Transaksi PAID
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Mendeteksi transaksi berstatus PAID yang belum mengaktifkan enrollment atau subscription grant peserta.
      </p>

      {anomalies.length === 0 ? (
        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>Seluruh transaksi PAID sudah tersinkronisasi dengan hak akses peserta.</span>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          {anomalies.map((a) => (
            <div
              key={`${a.type}-${a.orderCode}`}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-mono font-extrabold text-public-navy">
                  [{a.type}] {a.orderCode} · {a.buyerName}
                </p>
                <p className="mt-0.5 text-slate-700">
                  {a.itemTitle} — {formatIdr(a.totalIdr)}
                </p>
                <p className="mt-0.5 font-semibold text-amber-800">{a.issue}</p>
              </div>
              <button
                type="button"
                disabled={reconcilingCode === a.orderCode}
                onClick={() => onReconcile(a)}
                className="h-9 shrink-0 rounded-xl bg-[#105fbe] px-4 font-bold text-white hover:bg-[#0b4f9c] disabled:opacity-50"
              >
                {reconcilingCode === a.orderCode ? "Menyinkronkan..." : "Sinkronkan Akses"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
