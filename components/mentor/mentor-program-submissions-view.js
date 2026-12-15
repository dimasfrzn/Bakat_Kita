"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Send,
  Upload,
} from "lucide-react";

const STATUS_BADGE = {
  DRAFT: "bg-slate-100 text-slate-700 border-slate-200",
  SUBMITTED: "bg-sky-50 text-sky-700 border-sky-200",
  UNDER_REVIEW: "bg-indigo-50 text-indigo-700 border-indigo-200",
  REVISION_REQUIRED: "bg-amber-50 text-amber-800 border-amber-200",
  APPROVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  IMPORTED: "bg-teal-50 text-teal-800 border-teal-200",
  REJECTED: "bg-rose-50 text-rose-700 border-rose-200",
};

const STATUS_LABEL = {
  DRAFT: "Draft",
  SUBMITTED: "Menunggu Review Admin",
  UNDER_REVIEW: "Sedang Ditinjau",
  REVISION_REQUIRED: "Perlu Revisi",
  APPROVED: "Disetujui Admin",
  IMPORTED: "Sudah Diimpor",
  REJECTED: "Ditolak",
};

export default function MentorProgramSubmissionsView({ initialSubmissions = [] }) {
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [selectedFile, setSelectedFile] = useState(null);
  const [mentorNotes, setMentorNotes] = useState("");
  const [revisingId, setRevisingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submittingId, setSubmittingId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [lastUploadReport, setLastUploadReport] = useState(null);

  async function refreshList() {
    try {
      const res = await fetch("/api/mentor/program-submissions", { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setSubmissions(data.submissions || []);
      } else {
        setFeedback({ type: "error", text: data?.message || "Gagal memuat daftar pengajuan." });
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat memuat daftar pengajuan." });
    }
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (uploading) return;
    if (!selectedFile) {
      setFeedback({ type: "error", text: "Pilih file Excel (.xlsx) terlebih dahulu." });
      return;
    }

    setUploading(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      if (revisingId) formData.append("submissionId", String(revisingId));
      if (mentorNotes.trim()) formData.append("mentorNotes", mentorNotes.trim());

      const res = await fetch("/api/mentor/program-submissions", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: "error", text: data.message || "Gagal mengunggah file Excel." });
        return;
      }

      setLastUploadReport({
        submissionId: data.submissionId,
        versionNumber: data.versionNumber,
        isValid: data.isValid,
        report: data.validationReport,
      });
      setFeedback({
        type: data.isValid ? "success" : "warning",
        text: data.isValid
          ? `File berhasil diunggah (Versi ${data.versionNumber}) dan lolos seluruh validasi! Anda dapat langsung mengirim pengajuan.`
          : `File diunggah sebagai Draft (Versi ${data.versionNumber}), namun masih ada kesalahan struktur yang perlu diperbaiki.`,
      });
      setSelectedFile(null);
      setMentorNotes("");
      setRevisingId(null);
      await refreshList();
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat mengunggah." });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(submissionId) {
    if (submittingId !== null) return;
    setSubmittingId(submissionId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/mentor/program-submissions/${submissionId}/submit`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: "error", text: data.message || "Gagal mengirim pengajuan." });
        return;
      }
      setFeedback({ type: "success", text: data.message || "Pengajuan berhasil dikirim ke Admin." });
      await refreshList();
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan." });
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Template Download */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#105fbe]">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Program Submission Template
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-[#102B55]">
              Pengajuan Program Pembelajaran Baru
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Susun 5 tahapan, 25 materi, 5 quiz (25 soal), 1 Final Project, dan 3 kriteria rubrik
              menggunakan template resmi Excel. Harga, benefit, thumbnail, dan publikasi diatur Admin.
            </p>
          </div>
          <a
            href="/templates/BAKATKITA_PROGRAM_TEMPLATE.xlsx"
            download="BAKATKITA_PROGRAM_TEMPLATE.xlsx"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl border border-[#105fbe] bg-white px-4 py-2.5 text-sm font-bold text-[#105fbe] transition hover:bg-[#105fbe] hover:text-white"
          >
            <Download className="h-4 w-4" />
            Unduh Template Resmi (.xlsx)
          </a>
        </div>
      </section>

      {feedback && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : feedback.type === "warning"
                ? "border-amber-200 bg-amber-50 text-amber-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Upload Form */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-[#102B55]">
            {revisingId ? `Unggah Revisi Pengajuan #${revisingId}` : "Unggah File Pengajuan (.xlsx)"}
          </h2>
          {revisingId && (
            <button
              type="button"
              onClick={() => setRevisingId(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              Batal Revisi (Buat Pengajuan Baru)
            </button>
          )}
        </div>

        <form onSubmit={handleUpload} className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                File Excel (.xlsx, maks 5 MB)
              </label>
              <input
                type="file"
                accept=".xlsx"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="block w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-[#105fbe] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Catatan Mentor (Opsional)
              </label>
              <input
                type="text"
                value={mentorNotes}
                onChange={(e) => setMentorNotes(e.target.value)}
                placeholder="Mis: Pengajuan awal atau ringkasan perbaikan versi ini"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#105fbe] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={uploading || !selectedFile}
            className="inline-flex items-center gap-2 rounded-xl bg-[#105fbe] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0b4f9c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Upload className="h-4 w-4" />
            {uploading ? "Memvalidasi & Mengunggah..." : "Unggah & Validasi Workbook"}
          </button>
        </form>

        {lastUploadReport && (
          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-extrabold text-[#102B55]">
              Laporan Validasi Versi {lastUploadReport.versionNumber}
            </p>
            {lastUploadReport.report?.summary && (
              <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold text-slate-700">
                <span className="rounded-lg bg-white px-2.5 py-1 border border-slate-200">
                  Tahapan: {lastUploadReport.report.summary.stagesCount}/5
                </span>
                <span className="rounded-lg bg-white px-2.5 py-1 border border-slate-200">
                  Materi: {lastUploadReport.report.summary.materialsCount}/25
                </span>
                <span className="rounded-lg bg-white px-2.5 py-1 border border-slate-200">
                  Quiz: {lastUploadReport.report.summary.quizzesCount}/5
                </span>
                <span className="rounded-lg bg-white px-2.5 py-1 border border-slate-200">
                  Soal: {lastUploadReport.report.summary.questionsCount}/25
                </span>
                <span className="rounded-lg bg-white px-2.5 py-1 border border-slate-200">
                  Rubrik: {lastUploadReport.report.summary.rubricCount}/3 ({lastUploadReport.report.summary.rubricWeightTotal}%)
                </span>
              </div>
            )}
            {Array.isArray(lastUploadReport.report?.errors) && lastUploadReport.report.errors.length > 0 && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-rose-700">
                {lastUploadReport.report.errors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* Submission History */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-extrabold text-[#102B55]">Riwayat Pengajuan Program</h2>
        {submissions.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            Belum ada pengajuan program. Unduh template di atas lalu unggah file Excel Anda.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {submissions.map((item) => {
              const canEdit = ["DRAFT", "REVISION_REQUIRED"].includes(item.status);
              const badgeCls = STATUS_BADGE[item.status] || STATUS_BADGE.DRAFT;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 p-4 transition hover:border-sky-200"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-[#102B55]">
                          {item.proposedTitle}
                        </h3>
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${badgeCls}`}>
                          {STATUS_LABEL[item.status] || item.status}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                          v{item.currentVersion}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Bidang Usulan: <span className="font-semibold text-slate-700">{item.proposedCategory}</span>
                        {item.originalFilename ? ` · File: ${item.originalFilename}` : ""}
                      </p>
                      {item.reviewNotes && (
                        <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                          <span className="font-bold">Catatan Admin:</span> {item.reviewNotes}
                        </div>
                      )}
                      {!item.isValid && item.validationReport?.errors?.length > 0 && (
                        <div className="mt-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                          <p className="font-bold">Error Validasi ({item.validationReport.errors.length}):</p>
                          <ul className="mt-1 list-disc pl-4">
                            {item.validationReport.errors.slice(0, 5).map((err, idx) => (
                              <li key={idx}>{err}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => setRevisingId(item.id)}
                          className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-[#105fbe] hover:text-[#105fbe]"
                        >
                          Unggah Versi Baru
                        </button>
                      )}
                      {canEdit && item.isValid && (
                        <button
                          type="button"
                          disabled={submittingId === item.id}
                          onClick={() => handleSubmit(item.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                        >
                          <Send className="h-3.5 w-3.5" />
                          {submittingId === item.id ? "Mengirim..." : "Kirim ke Admin"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
