"use client";

import { X } from "lucide-react";

export default function SubscriptionPlanEditModal({
  plan,
  saving,
  onChange,
  onSubmit,
  onClose,
}) {
  if (!plan) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-extrabold text-public-navy">Edit Paket Langganan</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="mt-4 space-y-3 text-xs">
          <div className="grid grid-cols-[1fr_110px] gap-2">
            <div>
              <label className="font-bold text-slate-600">Nama Paket</label>
              <input
                type="text"
                required
                value={plan.name}
                onChange={(e) => onChange({ ...plan, name: e.target.value })}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
              />
            </div>
            <div>
              <label className="font-bold text-slate-600">Durasi (Bulan)</label>
              <input
                type="number"
                min="1"
                max="36"
                required
                value={plan.durationMonths}
                onChange={(e) => onChange({ ...plan, durationMonths: e.target.value })}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold text-slate-600">Harga Normal (IDR)</label>
              <input
                type="number"
                min="0"
                required
                value={plan.normalPriceIdr}
                onChange={(e) => onChange({ ...plan, normalPriceIdr: e.target.value })}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
              />
            </div>
            <div>
              <label className="font-bold text-slate-600">Harga Promo (IDR)</label>
              <input
                type="number"
                min="0"
                required
                value={plan.promoPriceIdr}
                onChange={(e) => onChange({ ...plan, promoPriceIdr: e.target.value })}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
              />
            </div>
          </div>
          <div>
            <label className="font-bold text-slate-600">Badge Teks</label>
            <input
              type="text"
              value={plan.badgeText}
              onChange={(e) => onChange({ ...plan, badgeText: e.target.value })}
              placeholder="Contoh: Paling Hemat"
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
            />
          </div>
          <label className="flex items-center gap-2 font-bold text-slate-700">
            <input
              type="checkbox"
              checked={plan.isActive}
              onChange={(e) => onChange({ ...plan, isActive: e.target.checked })}
            />
            Paket Aktif
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-xl border border-slate-200 px-4 font-bold text-slate-600"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-xl bg-[#105fbe] px-4 font-bold text-white"
            >
              {saving ? "Menyimpan..." : "Simpan Paket"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
