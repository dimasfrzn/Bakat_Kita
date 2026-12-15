"use client";

import { X } from "lucide-react";

export default function AdminCreateProgramModal({
  open,
  form,
  creating,
  careerPaths = [],
  onChangeForm,
  onSubmit,
  onClose,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-extrabold text-public-navy">Tambah Program Belajar</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="mt-4 space-y-3 text-xs">
          <div>
            <label className="font-bold text-slate-600">Judul Program</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => onChangeForm({ ...form, title: e.target.value })}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="font-bold text-slate-600">Career Path</label>
              <select
                value={form.careerPathId}
                onChange={(e) => onChangeForm({ ...form, careerPathId: e.target.value })}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
              >
                <option value="">Umum</option>
                {careerPaths.map((cp) => (
                  <option key={cp.id} value={cp.id}>
                    {cp.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-600">Harga Program (IDR)</label>
              <input
                type="number"
                min="0"
                required
                value={form.priceIdr}
                onChange={(e) => onChangeForm({ ...form, priceIdr: e.target.value })}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
              />
            </div>
          </div>
          <div>
            <label className="font-bold text-slate-600">Deskripsi Singkat</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => onChangeForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-public-navy"
            />
          </div>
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
              disabled={creating}
              className="h-10 rounded-xl bg-[#105fbe] px-4 font-bold text-white"
            >
              {creating ? "Menyimpan..." : "Simpan Program"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
