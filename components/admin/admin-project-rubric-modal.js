"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, Plus, Trash2, X } from "lucide-react";

const DEFAULT_RUBRIC = { name: "", description: "", weightPercent: 25 };

export default function AdminProjectRubricModal({ programId, onClose }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [programTitle, setProgramTitle] = useState("");
  const [activeVersion, setActiveVersion] = useState(1);
  const [submissionCount, setSubmissionCount] = useState(0);

  const [form, setForm] = useState({
    title: "",
    brief: "",
    instructions: "",
    submissionRules: "",
    submissionMode: "LINK_OR_FILE",
    allowedExtensions: "pdf,zip",
    maxFileMb: 5,
    referenceUrl: "",
    passingScore: 75,
    isActive: true,
    rubrics: [{ ...DEFAULT_RUBRIC, weightPercent: 100 }],
  });

  useEffect(() => {
    if (!programId) return undefined;
    let active = true;
    fetch(`/api/admin/programs/${programId}/project`, {
      cache: "no-store",
      credentials: "same-origin",
    })
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (!active) return;
        if (!res.ok || !json?.success) {
          setError(json?.message || "Konfigurasi Final Project belum dapat dimuat.");
          return;
        }
        const d = json.data;
        setProgramTitle(d.program?.title || "");
        if (d.project) {
          setActiveVersion(Number(d.project.activeRubricVersion ?? 1));
          setSubmissionCount(Number(d.project.submissionCount ?? 0));
          setForm({
            title: d.project.title || "",
            brief: d.project.brief || "",
            instructions: d.project.instructions || "",
            submissionRules: d.project.submissionRules || "",
            submissionMode: d.project.submissionMode || "LINK_OR_FILE",
            allowedExtensions: d.project.allowedExtensions || "pdf,zip",
            maxFileMb: Number(d.project.maxFileMb ?? 5),
            referenceUrl: d.project.referenceUrl || "",
            passingScore: Number(d.project.passingScore ?? 75),
            isActive: Boolean(d.project.isActive),
            rubrics: d.rubrics?.length
              ? d.rubrics.map((r) => ({
                  name: r.name,
                  description: r.description || "",
                  weightPercent: Number(r.weightPercent),
                }))
              : [{ ...DEFAULT_RUBRIC, weightPercent: 100 }],
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [programId]);

  const totalWeight = form.rubrics.reduce((sum, r) => sum + Number(r.weightPercent || 0), 0);

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/programs/${programId}/project`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.message || "Konfigurasi Final Project belum dapat disimpan.");
        return;
      }
      const nextVer = Number(json.data?.project?.activeRubricVersion ?? activeVersion);
      setActiveVersion(nextVer);
      setSuccess("Konfigurasi Final Project & Rubrik Master berhasil disimpan dan dicatat di Audit Log.");
    } catch {
      setError("Terjadi gangguan jaringan saat menyimpan konfigurasi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-proj-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 id="admin-proj-modal-title" className="text-base font-extrabold text-public-navy sm:text-lg">
              Kelola Final Project &amp; Rubrik Master
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              {programTitle || "Memuat program..."} · Rubrik Aktif:{" "}
              <strong className="text-[#105fbe]">v{activeVersion}</strong> · Total Submission:{" "}
              <strong>{submissionCount}</strong>
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 py-10 text-xs font-semibold text-slate-500">
            <LoaderCircle className="h-4 w-4 animate-spin text-[#105fbe]" />
            Memuat konfigurasi Final Project...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <div>
                <label className="font-bold text-public-navy">Judul Final Project *</label>
                <input
                  type="text"
                  required
                  minLength={4}
                  maxLength={180}
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy outline-none focus:border-[#105fbe]"
                />
              </div>
              <div>
                <label className="font-bold text-public-navy">Status Publikasi</label>
                <select
                  value={form.isActive ? "1" : "0"}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.value === "1" }))}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 font-semibold text-public-navy outline-none focus:border-[#105fbe]"
                >
                  <option value="1">Aktif (Dipublikasikan)</option>
                  <option value="0">Nonaktif (Disembunyikan)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold text-public-navy">Deskripsi &amp; Brief Proyek *</label>
              <textarea
                rows={3}
                required
                minLength={20}
                maxLength={5000}
                value={form.brief}
                onChange={(e) => setForm((f) => ({ ...f, brief: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-public-navy outline-none focus:border-[#105fbe]"
              />
            </div>

            <div>
              <label className="font-bold text-public-navy">Instruksi Pengerjaan (Opsional)</label>
              <textarea
                rows={2}
                maxLength={5000}
                value={form.instructions}
                onChange={(e) => setForm((f) => ({ ...f, instructions: e.target.value }))}
                placeholder="Langkah pengerjaan detail untuk peserta..."
                className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-public-navy outline-none focus:border-[#105fbe]"
              />
            </div>

            <div>
              <label className="font-bold text-public-navy">Persyaratan Pengumpulan</label>
              <input
                type="text"
                maxLength={500}
                value={form.submissionRules}
                onChange={(e) => setForm((f) => ({ ...f, submissionRules: e.target.value }))}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy outline-none focus:border-[#105fbe]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="font-bold text-public-navy">Metode Submission</label>
                <select
                  value={form.submissionMode}
                  onChange={(e) => setForm((f) => ({ ...f, submissionMode: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 font-semibold text-public-navy outline-none focus:border-[#105fbe]"
                >
                  <option value="LINK_OR_FILE">Link atau File</option>
                  <option value="LINK_ONLY">Khusus Link (HTTPS)</option>
                  <option value="FILE_ONLY">Khusus Upload File</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-public-navy">Format File Diizinkan</label>
                <select
                  value={form.allowedExtensions}
                  onChange={(e) => setForm((f) => ({ ...f, allowedExtensions: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 font-semibold text-public-navy outline-none focus:border-[#105fbe]"
                >
                  <option value="pdf,zip">PDF &amp; ZIP</option>
                  <option value="pdf">Khusus PDF</option>
                  <option value="zip">Khusus ZIP</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-public-navy">Batas File (MB)</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={form.maxFileMb}
                  onChange={(e) => setForm((f) => ({ ...f, maxFileMb: Number(e.target.value) }))}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy outline-none focus:border-[#105fbe]"
                />
              </div>
              <div>
                <label className="font-bold text-public-navy">Nilai Lulus Minimal</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={form.passingScore}
                  onChange={(e) => setForm((f) => ({ ...f, passingScore: Number(e.target.value) }))}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy outline-none focus:border-[#105fbe]"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-public-navy">Link Referensi / Template (Opsional)</label>
              <input
                type="url"
                maxLength={500}
                value={form.referenceUrl}
                onChange={(e) => setForm((f) => ({ ...f, referenceUrl: e.target.value }))}
                placeholder="https://..."
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy outline-none focus:border-[#105fbe]"
              />
            </div>

            {/* Rubrik Penilaian */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-public-navy">Rubrik Penilaian Master</p>
                  <p className="text-[11px] text-slate-500">
                    Perubahan rubrik otomatis membuat versi baru tanpa memengaruhi riwayat penilaian Mentor sebelumnya.
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    totalWeight === 100
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  Total Bobot: {totalWeight}% / 100%
                </span>
              </div>

              {form.rubrics.map((r, idx) => (
                <div key={idx} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-[1fr_1.4fr_88px_auto]">
                  <input
                    type="text"
                    required
                    placeholder="Nama kriteria"
                    value={r.name}
                    onChange={(e) => {
                      const next = [...form.rubrics];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setForm((f) => ({ ...f, rubrics: next }));
                    }}
                    className="h-9 rounded-lg border border-slate-200 px-2.5 text-public-navy outline-none focus:border-[#105fbe]"
                  />
                  <input
                    type="text"
                    placeholder="Deskripsi kriteria"
                    value={r.description}
                    onChange={(e) => {
                      const next = [...form.rubrics];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setForm((f) => ({ ...f, rubrics: next }));
                    }}
                    className="h-9 rounded-lg border border-slate-200 px-2.5 text-public-navy outline-none focus:border-[#105fbe]"
                  />
                  <input
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={r.weightPercent}
                    onChange={(e) => {
                      const next = [...form.rubrics];
                      next[idx] = { ...next[idx], weightPercent: Number(e.target.value) };
                      setForm((f) => ({ ...f, rubrics: next }));
                    }}
                    className="h-9 rounded-lg border border-slate-200 px-2.5 text-center font-bold text-public-navy outline-none focus:border-[#105fbe]"
                  />
                  <button
                    type="button"
                    disabled={form.rubrics.length <= 1}
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        rubrics: f.rubrics.filter((_, i) => i !== idx),
                      }))
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                    aria-label="Hapus kriteria"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}

              {form.rubrics.length < 10 && (
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      rubrics: [...f.rubrics, { ...DEFAULT_RUBRIC }],
                    }))
                  }
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-public-navy hover:bg-slate-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Kriteria Rubrik
                </button>
              )}
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 font-bold text-rose-800">
                {error}
              </p>
            )}
            {success && (
              <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 font-bold text-emerald-800">
                {success}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 items-center rounded-xl border border-slate-200 px-4 font-bold text-slate-700 hover:bg-slate-50"
              >
                Tutup
              </button>
              <button
                type="submit"
                disabled={saving || totalWeight !== 100}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#105fbe] px-5 font-bold text-white hover:bg-[#0b4f9c] disabled:opacity-60"
              >
                {saving && <LoaderCircle className="h-4 w-4 animate-spin" />}
                Simpan Final Project &amp; Rubrik
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
