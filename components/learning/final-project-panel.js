"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  FileText,
  Info,
  LoaderCircle,
  LockKeyhole,
  MessageSquareText,
  RotateCcw,
  Send,
  Upload,
} from "lucide-react";

const STATUS_META = {
  LOCKED: { label: "Terkunci", cls: "bg-slate-100 text-slate-600" },
  NOT_SUBMITTED: { label: "Terbuka · Siap Dikerjakan", cls: "bg-sky-100 text-[#105fbe]" },
  SUBMITTED: { label: "Menunggu Review Mentor", cls: "bg-amber-100 text-amber-800" },
  IN_REVIEW: { label: "Sedang Direview Mentor", cls: "bg-sky-100 text-[#105fbe]" },
  REVISION_NEEDED: { label: "Perlu Revisi", cls: "bg-rose-100 text-rose-800" },
  APPROVED: { label: "Approved", cls: "bg-emerald-100 text-emerald-800" },
};

export default function FinalProjectPanel({
  programId,
  programSlug,
  allLearningCompleted,
  projectSummary,
  hasAchievementCertificate,
  onSubmitted,
}) {
  const [catalogItem, setCatalogItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [linkUrl, setLinkUrl] = useState("");
  const [note, setNote] = useState("");
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    let active = true;
    fetch("/api/submissions", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          throw new Error(json?.message || "Gagal memuat detail Final Project.");
        }
        return json;
      })
      .then((json) => {
        if (!active) return;
        const found = (json.data?.items || []).find(
          (item) => Number(item.programId) === Number(programId)
        );
        if (found) setCatalogItem(found);
      })
      .catch((err) => {
        if (active) {
          setFeedback({
            type: "error",
            text: err?.message || "Gagal memuat data Final Project. Silakan muat ulang halaman.",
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

  const title = catalogItem?.projectTitle || projectSummary?.title || "Final Project";
  const brief = catalogItem?.brief || projectSummary?.brief || "";
  const rules = catalogItem?.submissionRules || projectSummary?.submissionRules || "";
  const passingScore = catalogItem?.passingScore ?? projectSummary?.passingScore ?? 75;
  const rubrics = catalogItem?.rubrics || [];
  const submissions = catalogItem?.submissions || [];
  const latestStatus = !allLearningCompleted
    ? "LOCKED"
    : catalogItem?.latestStatus || projectSummary?.status || "NOT_SUBMITTED";
  const meta = STATUS_META[latestStatus] || STATUS_META.NOT_SUBMITTED;

  const canSubmit =
    allLearningCompleted &&
    (latestStatus === "NOT_SUBMITTED" || latestStatus === "REVISION_NEEDED");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setFeedback({ type: "", text: "" });

    try {
      const fd = new FormData();
      fd.append("programId", String(programId));
      if (linkUrl.trim()) fd.append("linkUrl", linkUrl.trim());
      if (note.trim()) fd.append("note", note.trim());
      if (file) fd.append("file", file);

      const res = await fetch("/api/submissions", { method: "POST", body: fd });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setFeedback({
          type: "error",
          text: json?.message || "Final Project belum dapat dikirim.",
        });
        return;
      }

      setLinkUrl("");
      setNote("");
      setFile(null);
      setFeedback({
        type: "success",
        text: json.message || "Final Project berhasil dikirim dan masuk antrean evaluasi Mentor.",
      });

      const reload = await fetch("/api/submissions", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
      const updated = (reload?.data?.items || []).find(
        (item) => Number(item.programId) === Number(programId)
      );
      if (updated) setCatalogItem(updated);
      await onSubmitted?.();
    } catch {
      setFeedback({ type: "error", text: "Koneksi terputus saat mengirim Final Project." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-[#fbfdff] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#105fbe]">
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            Tahap Akhir · Final Project
          </span>
          <span className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${meta.cls}`}>
            {meta.label}
          </span>
        </div>

        <h2 className="mt-2.5 text-lg font-extrabold text-public-navy sm:text-xl">{title}</h2>
        <p className="mt-2 text-xs leading-6 text-slate-600 sm:text-sm">{brief}</p>

        {rules && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-sky-50/80 p-3 text-xs leading-5 text-slate-700">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#105fbe]" aria-hidden="true" />
            <span>{rules}</span>
          </div>
        )}
      </div>

      {!allLearningCompleted ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
          <LockKeyhole className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
          <h3 className="mt-2.5 text-base font-extrabold text-public-navy">
            Final Project Masih Terkunci
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-600 sm:text-sm">
            Selesaikan seluruh materi pembelajaran, seluruh tahap, dan kuis wajib terlebih dahulu
            untuk membuka form pengumpulan Final Project.
          </p>
        </div>
      ) : loading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-600">
          <LoaderCircle className="h-4 w-4 animate-spin text-[#105fbe]" aria-hidden="true" />
          Memuat detail Final Project &amp; rubrik penilaian...
        </div>
      ) : (
        <>
          {/* Rubrik Penilaian */}
          {rubrics.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-public-navy">
                  Rubrik Penilaian Mentor
                </h3>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  Skor Minimal Lulus: {passingScore}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {rubrics.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-[#fbfdff] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-public-navy">{r.name}</p>
                      {r.description && (
                        <p className="mt-0.5 text-[11px] text-slate-500">{r.description}</p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-lg bg-sky-50 px-2.5 py-1 font-extrabold text-[#105fbe]">
                      {r.weightPercent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Status Approved -> Claim Certificate of Achievement */}
          {latestStatus === "APPROVED" && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-extrabold text-emerald-950">
                      Final Project Disetujui Mentor (APPROVED)
                    </p>
                    <p className="mt-0.5 text-xs text-emerald-900">
                      {hasAchievementCertificate
                        ? "Certificate of Achievement Anda sudah diterbitkan dan dapat diunduh di menu Achievements."
                        : "Anda kini berhak mengklaim Certificate of Achievement."}
                    </p>
                  </div>
                </div>
                <Link
                  href={
                    hasAchievementCertificate
                      ? "/achievements"
                      : `/program-belajar/${encodeURIComponent(programSlug)}?certType=ACHIEVEMENT#progress-sertifikat`
                  }
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  <Award className="h-4 w-4" aria-hidden="true" />
                  {hasAchievementCertificate
                    ? "Buka Achievements"
                    : "Klaim Certificate of Achievement"}
                </Link>
              </div>
            </div>
          )}

          {/* Waiting Review */}
          {(latestStatus === "SUBMITTED" || latestStatus === "IN_REVIEW") && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <p className="font-bold">
                  {latestStatus === "IN_REVIEW"
                    ? "Sedang Dievaluasi oleh Mentor"
                    : "Menunggu Antrean Evaluasi Mentor"}
                </p>
                <p className="mt-0.5">
                  Anda tetap dapat mengklaim Certificate of Completion sambil menunggu hasil evaluasi
                  Final Project.
                </p>
              </div>
            </div>
          )}

          {/* Form Submission / Revisi */}
          {canSubmit && (
            <form
              onSubmit={handleSubmit}
              className="space-y-3.5 rounded-2xl border border-sky-100 bg-sky-50/40 p-4"
            >
              <div className="flex items-center gap-2">
                {latestStatus === "REVISION_NEEDED" ? (
                  <RotateCcw className="h-4 w-4 text-rose-600" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4 text-[#105fbe]" aria-hidden="true" />
                )}
                <h3 className="text-sm font-extrabold text-public-navy">
                  {latestStatus === "REVISION_NEEDED"
                    ? `Kirim Revisi Final Project (Attempt #${
                        (submissions[0]?.attemptNo || 1) + 1
                      })`
                    : "Kumpulkan Final Project"}
                </h3>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Tautan Karya (GitHub / Figma / Google Drive / Sheets / Demo URL)
                </label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://github.com/... atau https://figma.com/... atau https://drive.google.com/..."
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-public-navy focus:border-[#105fbe] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  File Pendukung (Opsional — PDF atau ZIP berisi XLSX/PKT/PPTX/Dokumen, maks. 5 MB)
                </label>
                <label className="mt-1 flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-dashed border-sky-300 bg-white px-3.5 py-2.5 text-xs text-slate-600 hover:bg-sky-50/60">
                  <span className="inline-flex items-center gap-2 truncate">
                    <Upload className="h-4 w-4 shrink-0 text-[#105fbe]" aria-hidden="true" />
                    {file ? file.name : "Pilih file PDF atau ZIP dari perangkat Anda"}
                  </span>
                  <span className="shrink-0 rounded-lg bg-sky-100 px-2.5 py-1 font-bold text-[#105fbe]">
                    Pilih File
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.zip,application/pdf,application/zip"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="sr-only"
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Ringkasan Dokumentasi &amp; Catatan Proyek *
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Jelaskan secara singkat hasil karya, fitur utama, dan cara mengujinya (min. 10 karakter)..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-public-navy focus:border-[#105fbe] focus:outline-none sm:text-sm"
                />
              </div>

              {feedback.text && (
                <p
                  role="alert"
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                    feedback.type === "error"
                      ? "border border-rose-200 bg-rose-50 text-rose-800"
                      : "border border-emerald-200 bg-emerald-50 text-emerald-800"
                  }`}
                >
                  {feedback.text}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] disabled:opacity-60 sm:text-sm"
              >
                {submitting && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {submitting ? "Mengirim Final Project..." : "Kirim Final Project untuk Evaluasi"}
              </button>
            </form>
          )}

          {/* Riwayat Evaluasi Mentor */}
          {submissions.length > 0 && (
            <div className="space-y-2.5 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-public-navy">
                  Riwayat Submission &amp; Feedback Mentor
                </h3>
                <Link
                  href="/submissions"
                  className="text-xs font-bold text-[#105fbe] hover:underline"
                >
                  Lihat di Menu Submissions
                </Link>
              </div>
              {submissions.slice(0, 2).map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-extrabold text-public-navy">
                      Attempt #{sub.attemptNo}
                    </span>
                    {sub.totalScore !== null && (
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-extrabold text-[#105fbe]">
                        Skor: {sub.totalScore}
                        {sub.passingScore !== null && sub.passingScore !== undefined
                          ? ` (Min. ${sub.passingScore})`
                          : ""}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3">
                    {sub.linkUrl && (
                      <a
                        href={sub.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#105fbe] hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        Tautan Karya
                      </a>
                    )}
                    {sub.hasFile && (
                      <a
                        href={`/api/submissions/${sub.id}/file`}
                        className="inline-flex items-center gap-1 font-bold text-slate-700 hover:underline"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        {sub.fileName || "Lampiran"}
                      </a>
                    )}
                  </div>
                  {sub.feedback && (
                    <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-sky-50/70 p-2.5 text-slate-700">
                      <MessageSquareText
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#105fbe]"
                        aria-hidden="true"
                      />
                      <span>{sub.feedback}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
