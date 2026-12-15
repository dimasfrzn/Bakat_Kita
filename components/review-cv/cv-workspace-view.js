"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CheckCircle2,
  Crown,
  FileText,
  History,
  Lightbulb,
  Printer,
  ScanSearch,
  Sparkles,
  Target,
  UploadCloud,
} from "lucide-react";

function formatDate(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

export default function CvWorkspaceView({ initialStatus, initialReviews }) {
  const [status, setStatus] = useState(initialStatus);
  const [reviews, setReviews] = useState(initialReviews || []);
  const [selectedReview, setSelectedReview] = useState(initialReviews?.[0] || null);

  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const activeSub = status?.activeSubscription;

  async function handleAnalyze(e) {
    e.preventDefault();
    if (analyzing) return;
    setErrorMsg("");
    setSuccessMsg("");

    if (!file) {
      setErrorMsg("Silakan pilih file CV berformat PDF atau DOCX terlebih dahulu.");
      return;
    }
    if (!targetRole.trim()) {
      setErrorMsg("Target posisi atau bidang karier wajib diisi.");
      return;
    }

    setAnalyzing(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("targetRole", targetRole.trim());

      const res = await fetch("/api/review-cv/analyze", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.message || "Gagal menganalisis CV.");
      } else {
        setStatus({
          activeSubscription: json.data.activeSubscription,
          latestSubscription: json.data.latestSubscription,
          pendingOrder: json.data.pendingOrder,
        });
        setReviews(json.data.reviews || []);
        setSelectedReview(json.data.review);
        setFile(null);
        setTargetRole("");
        setSuccessMsg("Analisis CV selesai! Hasil evaluasi telah disimpan ke riwayat Anda.");
      }
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan saat menghubungi layanan AI.");
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <main className="min-h-[80vh] bg-[#f4f8ff] py-8 sm:py-10">
      <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
        {/* Top Status Banner */}
        <section className="flex flex-col justify-between gap-4 rounded-3xl border border-sky-100 bg-white p-6 shadow-[0_10px_30px_rgba(16,43,85,.05)] sm:flex-row sm:items-center print:hidden">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-[#105fbe]">
              <Sparkles className="h-3.5 w-3.5" />
              Workspace Review CV AI
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-public-navy">
              Analisis &amp; Evaluasi CV Berbasis AI
            </h1>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Unggah CV (PDF/DOCX) dan tentukan target posisi untuk mendapatkan skor, analisis ATS, serta saran perbaikan.
            </p>
          </div>

          {activeSub ? (
            <div className="shrink-0 rounded-2xl border border-sky-200 bg-sky-50/70 px-5 py-3.5 text-xs">
              <div className="flex items-center gap-2 font-extrabold text-[#105fbe]">
                <Crown className="h-4 w-4" />
                <span>Paket {activeSub.planName} Aktif</span>
              </div>
              <p className="mt-1 font-bold text-public-navy">
                Sisa Kuota:{" "}
                {activeSub.isUnlimited
                  ? "Unlimited (Fair-Use)"
                  : `${activeSub.quotaRemaining} / ${activeSub.quotaTotal} review`}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Berlaku s/d {formatDate(activeSub.expiresAt)}
              </p>
            </div>
          ) : (
            <Link
              href="/review-cv-ai#paket-review-cv"
              className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white shadow-sm hover:bg-[#0b4f9c]"
            >
              Pilih Paket Review CV AI
            </Link>
          )}
        </section>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          {/* Left Column: Upload Form + History */}
          <div className="space-y-6 print:hidden">
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.04)]">
              <h2 className="text-base font-extrabold text-public-navy">Mulai Analisis Baru</h2>
              {!activeSub ? (
                <div className="mt-4 rounded-2xl border border-dashed border-sky-200 bg-sky-50/50 p-5 text-center text-xs text-slate-600">
                  <p className="font-bold text-public-navy">
                    {status?.latestSubscription
                      ? "Kuota habis atau masa aktif paket Anda telah berakhir."
                      : "Anda belum memiliki paket Review CV AI aktif."}
                  </p>
                  <p className="mt-1">
                    Silakan berlangganan paket Starter, Professional, atau Ultimate untuk mulai menganalisis CV.
                  </p>
                  <Link
                    href="/review-cv-ai#paket-review-cv"
                    className="mt-4 inline-flex h-9 items-center rounded-xl bg-[#105fbe] px-4 font-bold text-white"
                  >
                    Lihat Paket Berlangganan
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleAnalyze} className="mt-4 space-y-4 text-xs">
                  {errorMsg && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 font-semibold text-rose-700">
                      {errorMsg}
                    </div>
                  )}
                  {successMsg && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 font-semibold text-emerald-700">
                      {successMsg}
                    </div>
                  )}

                  <div>
                    <label className="font-bold text-slate-600">Target Posisi / Bidang Karier</label>
                    <input
                      type="text"
                      required
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="Contoh: Frontend Developer, UI/UX Designer..."
                      className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy focus:border-[#105fbe] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-600">Upload File CV (PDF / DOCX, maks. 5 MB)</label>
                    <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/40 px-4 py-6 text-center transition hover:border-[#105fbe] hover:bg-sky-50">
                      <UploadCloud className="h-8 w-8 text-[#105fbe]" />
                      <span className="mt-2 font-bold text-public-navy">
                        {file ? file.name : "Klik untuk memilih file CV"}
                      </span>
                      <span className="mt-0.5 text-[11px] text-slate-500">
                        {file ? `${Math.round(file.size / 1024)} KB` : "Format .pdf atau .docx"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        className="sr-only"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={analyzing}
                    className="h-11 w-full rounded-xl bg-[#105fbe] text-sm font-bold text-white shadow-[0_10px_24px_rgba(16,95,190,.22)] transition hover:bg-[#0b4f9c] disabled:opacity-60"
                  >
                    {analyzing ? "Menganalisis CV dengan AI..." : "Analisis CV Sekarang"}
                  </button>
                </form>
              )}
            </section>

            {/* History List */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.04)]">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#105fbe]" />
                <h2 className="text-sm font-extrabold text-public-navy">Riwayat Review ({reviews.length})</h2>
              </div>
              <div className="mt-3 space-y-2">
                {reviews.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-400">Belum ada riwayat analisis CV.</p>
                ) : (
                  reviews.map((r) => {
                    const isSelected = selectedReview?.id === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedReview(r)}
                        className={`w-full rounded-2xl border p-3 text-left text-xs transition ${
                          isSelected
                            ? "border-[#105fbe] bg-sky-50/70"
                            : "border-slate-100 bg-slate-50 hover:border-sky-200"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-extrabold text-public-navy">{r.targetRole}</span>
                          <span className="shrink-0 rounded-full bg-[#105fbe] px-2 py-0.5 text-[10px] font-extrabold text-white">
                            {r.overallScore}/100
                          </span>
                        </div>
                        <p className="mt-1 truncate text-[11px] text-slate-500">{r.fileName}</p>
                        <p className="mt-0.5 text-[10px] text-slate-400">{formatDate(r.createdAt)}</p>
                      </button>
                    );
                  })
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Evaluation Result */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(16,43,85,.05)] sm:p-8">
            {!selectedReview ? (
              <div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center">
                <FileText className="h-12 w-12 text-sky-200" />
                <h2 className="mt-4 text-lg font-extrabold text-public-navy">
                  Belum Ada Hasil Analisis yang Dipilih
                </h2>
                <p className="mt-1 max-w-md text-xs leading-6 text-slate-500">
                  Unggah CV Anda pada panel di sebelah kiri untuk mendapatkan evaluasi menyeluruh dari AI, atau pilih
                  salah satu riwayat review yang sudah tersimpan.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-[11px] font-bold text-[#105fbe]">
                      <Target className="h-3.5 w-3.5" />
                      {selectedReview.targetRole}
                    </span>
                    <h2 className="mt-2 text-xl font-extrabold text-public-navy">{selectedReview.fileName}</h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Dianalisis pada {formatDate(selectedReview.createdAt)} · Model: {selectedReview.modelUsed}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-gradient-to-br from-[#105fbe] to-[#55b9f5] px-5 py-3 text-center text-white">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-sky-100">Skor CV</p>
                      <p className="text-2xl font-extrabold">{selectedReview.overallScore}</p>
                    </div>
                    {selectedReview.atsScore !== null && (
                      <div className="rounded-2xl border border-cyan-200 bg-cyan-50 px-5 py-3 text-center">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#0e8f89]">Skor ATS</p>
                        <p className="text-2xl font-extrabold text-public-navy">{selectedReview.atsScore}</p>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 text-xs font-bold text-slate-700 hover:border-[#105fbe] hover:text-[#105fbe] print:hidden"
                    >
                      <Printer className="h-4 w-4" />
                      Unduh PDF
                    </button>
                  </div>
                </div>

                {/* Summary */}
                <div className="rounded-2xl bg-sky-50/60 p-4 text-sm leading-6 text-slate-700">
                  {selectedReview.summary}
                </div>

                {/* Strengths & Improvements */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-5">
                    <h3 className="flex items-center gap-2 text-sm font-extrabold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" />
                      Kekuatan Utama CV
                    </h3>
                    <ul className="mt-3 space-y-2 text-xs leading-5 text-slate-700">
                      {(selectedReview.strengths || []).map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-amber-100 bg-amber-50/40 p-5">
                    <h3 className="flex items-center gap-2 text-sm font-extrabold text-amber-800">
                      <Lightbulb className="h-4 w-4" />
                      Rekomendasi Perbaikan
                    </h3>
                    <ul className="mt-3 space-y-2 text-xs leading-5 text-slate-700">
                      {(selectedReview.improvements || []).map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* ATS Notes (Pro/Ultimate) */}
                {(selectedReview.atsNotes || []).length > 0 && (
                  <div className="rounded-2xl border border-cyan-100 bg-cyan-50/40 p-5">
                    <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#0e8f89]">
                      <ScanSearch className="h-4 w-4" />
                      Analisis Kesesuaian ATS
                    </h3>
                    <ul className="mt-3 space-y-2 text-xs leading-5 text-slate-700">
                      {selectedReview.atsNotes.map((note, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0e8f89]" />
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* AI Rewrite Suggestions (Ultimate) */}
                {(selectedReview.rewriteSuggestions || []).length > 0 && (
                  <div className="space-y-3 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5">
                    <h3 className="flex items-center gap-2 text-sm font-extrabold text-indigo-800">
                      <Sparkles className="h-4 w-4" />
                      Saran Penulisan Ulang (AI Improvement)
                    </h3>
                    {selectedReview.rewriteSuggestions.map((rw, i) => (
                      <div key={i} className="rounded-xl bg-white p-3.5 text-xs shadow-2xs">
                        <p className="font-extrabold text-public-navy">{rw.section}</p>
                        <p className="mt-1.5 text-rose-700">
                          <strong>Sebelum:</strong> {rw.before}
                        </p>
                        <p className="mt-1 text-emerald-700">
                          <strong>Rekomendasi:</strong> {rw.after}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
