"use client";

import { Upload } from "lucide-react";

export default function ProgramInfoTabForm({
  infoForm,
  savingInfo,
  uploadingThumb,
  onChangeInfoForm,
  onUploadThumbnail,
  onSaveInfo,
}) {
  return (
    <form onSubmit={onSaveInfo} className="space-y-3 text-xs">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="font-bold text-slate-600">Judul Program</label>
          <input
            type="text"
            required
            value={infoForm.title}
            onChange={(e) => onChangeInfoForm({ ...infoForm, title: e.target.value })}
            className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="font-bold text-slate-600">Harga (IDR)</label>
            <input
              type="number"
              min="0"
              value={infoForm.priceIdr}
              onChange={(e) => onChangeInfoForm({ ...infoForm, priceIdr: e.target.value })}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
            />
          </div>
          <div>
            <label className="font-bold text-slate-600">Status</label>
            <select
              value={infoForm.isActive ? "ACTIVE" : "ARCHIVED"}
              onChange={(e) => onChangeInfoForm({ ...infoForm, isActive: e.target.value === "ACTIVE" })}
              className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-2.5 text-public-navy"
            >
              <option value="ACTIVE">AKTIF</option>
              <option value="ARCHIVED">ARSIP</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <label className="font-bold text-slate-600">Deskripsi</label>
        <textarea
          rows={2}
          value={infoForm.description}
          onChange={(e) => onChangeInfoForm({ ...infoForm, description: e.target.value })}
          className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-public-navy"
        />
      </div>

      <div>
        <label className="font-bold text-slate-600">Thumbnail Program (URL atau Unggah Gambar)</label>
        <div className="mt-1 flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={infoForm.imageUrl}
            onChange={(e) => onChangeInfoForm({ ...infoForm, imageUrl: e.target.value })}
            placeholder="/images/section-04-elearning/... atau /api/programs/thumbnail/..."
            className="h-10 min-w-[220px] flex-1 rounded-xl border border-slate-200 px-3 text-public-navy"
          />
          <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 font-bold text-[#105fbe] hover:bg-sky-100">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {uploadingThumb ? "Mengunggah..." : "Unggah Gambar"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={uploadingThumb}
              onChange={onUploadThumbnail}
              className="sr-only"
            />
          </label>
        </div>
        {infoForm.imageUrl && (
          <div className="mt-2 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={infoForm.imageUrl}
              alt="Preview thumbnail program"
              className="h-12 w-20 rounded-lg object-cover"
            />
            <span className="max-w-[260px] truncate pr-2 text-[11px] text-slate-500">
              {infoForm.imageUrl}
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="font-bold text-slate-600">Skills (1 per baris)</label>
          <textarea
            rows={4}
            value={infoForm.skillsText}
            onChange={(e) => onChangeInfoForm({ ...infoForm, skillsText: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-public-navy"
          />
        </div>
        <div>
          <label className="font-bold text-slate-600">Outcomes (1 per baris)</label>
          <textarea
            rows={4}
            value={infoForm.outcomesText}
            onChange={(e) => onChangeInfoForm({ ...infoForm, outcomesText: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-public-navy"
          />
        </div>
        <div>
          <label className="font-bold text-slate-600">Benefits (1 per baris)</label>
          <textarea
            rows={4}
            value={infoForm.benefitsText}
            onChange={(e) => onChangeInfoForm({ ...infoForm, benefitsText: e.target.value })}
            className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-public-navy"
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={savingInfo}
          className="h-10 rounded-xl bg-[#105fbe] px-5 font-bold text-white hover:bg-[#0b4f9c]"
        >
          {savingInfo ? "Menyimpan..." : "Simpan Info Program"}
        </button>
      </div>
    </form>
  );
}
