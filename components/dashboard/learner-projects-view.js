"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  FileText,
  FolderGit2,
  Info,
  LoaderCircle,
  LockKeyhole,
  MessageSquareText,
  RotateCcw,
  Send,
  Upload,
} from "lucide-react";

const STATUS_META = {
  LOCKED: {
    label: "Terkunci",
    badgeClass: "bg-slate-200 text-slate-600",
  },
  NOT_SUBMITTED: {
    label: "Terbuka",
    badgeClass: "bg-sky-100 text-[#105fbe]",
  },
  SUBMITTED: {
    label: "Menunggu Review",
    badgeClass: "bg-amber-100 text-amber-800",
  },
  IN_REVIEW: {
    label: "Sedang Direview",
    badgeClass: "bg-sky-100 text-[#105fbe]",
  },
  REVISION_NEEDED: {
    label: "Perlu Revisi",
    badgeClass: "bg-rose-100 text-rose-800",
  },
  APPROVED: {
    label: "Lulus Project",
    badgeClass: "bg-emerald-100 text-emerald-800",
  },
};

const FILTERS = [
  { id: "ALL", label: "Semua" },
  { id: "LOCKED", label: "Terkunci" },
  { id: "NOT_SUBMITTED", label: "Terbuka" },
  { id: "PENDING", label: "Menunggu Review" },
  { id: "REVISION_NEEDED", label: "Perlu Revisi" },
  { id: "APPROVED", label: "Approved" },
];

function formatDateWib(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return `${new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(d)} WIB`;
}

export default function LearnerProjectsView({ initialData, initialProgramSlug = "" }) {
  const [data, setData] = useState(initialData);
  const [filter, setFilter] = useState("ALL");
  const [selectedProgramId, setSelectedProgramId] = useState(() => {
    const items = initialData?.items || [];
    if (initialProgramSlug) {
      const match = items.find((i) => i.programSlug === initialProgramSlug);
      if (match) return match.programId;
    }
    return items[0]?.programId || null;
  });

  const [linkUrl, setLinkUrl] = useState("");
  const [note, setNote] = useState("");
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const items = data?.items || [];
  const summary = data?.summary || {
    total: 0,
    notSubmitted: 0,
    pendingReview: 0,
    revisionNeeded: 0,
    approved: 0,
  };

  const filteredItems = items.filter((item) => {
    if (filter === "ALL") return true;
    if (filter === "PENDING") {
      return item.latestStatus === "SUBMITTED" || item.latestStatus === "IN_REVIEW";
    }
    return item.latestStatus === filter;
  });

  const activeItem =
    items.find((i) => i.programId === selectedProgramId) ||
    filteredItems[0] ||
    items[0] ||
    null;

  async function refreshCatalog() {
    const res = await fetch("/api/submissions", { cache: "no-store" });
    const json = await res.json().catch(() => null);
    if (res.ok && json?.success && json.data) {
      setData(json.data);
    }
  }

  async function handleSubmitProject(e) {
    e.preventDefault();
    if (!activeItem || submitting) return;
    setSubmitting(true);
    setFeedback({ type: "", text: "" });

    try {
      const fd = new FormData();
      fd.append("programId", String(activeItem.programId));
      if (linkUrl.trim()) fd.append("linkUrl", linkUrl.trim());
      if (note.trim()) fd.append("note", note.trim());
      if (file) fd.append("file", file);

      const res = await fetch("/api/submissions", {
        method: "POST",
        body: fd,
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setFeedback({
          type: "error",
          text: json?.message || "Project belum dapat dikirim. Periksa kembali isian Anda.",
        });
        return;
      }

      setLinkUrl("");
      setNote("");
      setFile(null);
      setFeedback({
        type: "success",
        text: json.message || "Project berhasil dikirim ke antrean review Mentor.",
      });
      await refreshCatalog();
    } catch {
      setFeedback({
        type: "error",
        text: "Koneksi terputus saat mengirim project. Silakan coba lagi.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit =
    activeItem &&
    activeItem.isUnlocked &&
    (activeItem.latestStatus === "NOT_SUBMITTED" ||
      activeItem.latestStatus === "REVISION_NEEDED");

  return (
    <main className="min-h-[calc(100vh-68px)] bg-[var(--bk-secondary)] px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header Banner */}
      <section className="rounded-3xl border border-sky-100 bg-gradient-to-r from-[#eef6ff] via-[#f5faff] to-white p-5 shadow-[0_10px_30px_rgba(16,43,85,.05)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-[#105fbe]">
              <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
              Project Akhir Program
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-public-navy">
              Project &amp; Submission
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-600 sm:text-sm">
              Kumpulkan karya akhir dari program yang Anda ikuti untuk dinilai langsung oleh Mentor
              BakatKita. Kelulusan project menjadi syarat utama sebelum klaim sertifikat program.
            </p>
          </div>
          <Link
            href="/achievements"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-sky-200 bg-white px-4 text-xs font-bold text-[#105fbe] shadow-2xs transition hover:bg-sky-50"
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            Lihat Sertifikat Saya
          </Link>
        </div>
      </section>

      {/* Summary KPI */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Total Project Program
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-public-navy">{summary.total}</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
            Menunggu Review
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-amber-700">
            {summary.pendingReview}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
            Perlu Revisi
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-rose-700">
            {summary.revisionNeeded}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Lulus Project
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-700">{summary.approved}</p>
        </div>
      </section>

      {items.length === 0 ? (
        <section className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-2xs">
          <FolderGit2 className="mx-auto h-11 w-11 text-sky-400" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-extrabold text-public-navy">
            Belum Ada Program dengan Project Aktif
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-slate-600 sm:text-sm">
            Anda belum mengikuti program belajar apa pun. Pilih program atau paket berlangganan
            terlebih dahulu untuk mulai belajar dan mengerjakan project.
          </p>
          <Link
            href="/program"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white hover:bg-[#0b4f9c]"
          >
            Jelajahi Program Belajar
          </Link>
        </section>
      ) : (
        <>
          {/* Filter Pills */}
          <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  filter === f.id
                    ? "bg-[#105fbe] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* 2-Column Workspace */}
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.32fr)]">
            {/* Left: Program Project List */}
            <div className="min-w-0 space-y-3">
              {filteredItems.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                  Tidak ada project dengan filter status tersebut.
                </div>
              ) : (
                filteredItems.map((item) => {
                  const meta = STATUS_META[item.latestStatus] || STATUS_META.NOT_SUBMITTED;
                  const selected = activeItem?.programId === item.programId;
                  return (
                    <button
                      key={item.programId}
                      type="button"
                      onClick={() => {
                        setSelectedProgramId(item.programId);
                        setFeedback({ type: "", text: "" });
                      }}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        selected
                          ? "border-[#105fbe] bg-sky-50/60 shadow-[0_8px_22px_rgba(16,95,190,0.12)]"
                          : "border-slate-200 bg-white hover:border-sky-300"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#105fbe]">
                          {item.categoryLabel}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-extrabold text-public-navy">
                        {item.projectTitle}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Materi: {item.completedLessons}/{item.totalLessons} selesai
                        {item.latestSubmission?.totalScore !== null &&
                        item.latestSubmission?.totalScore !== undefined
                          ? ` · Nilai: ${item.latestSubmission.totalScore}`
                          : ""}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            {/* Right: Project Workspace */}
            {activeItem && (
              <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_10px_28px_rgba(16,43,85,.05)] sm:p-6">
                <div className="border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-sky-100 px-3 py-0.5 text-[11px] font-bold text-[#105fbe]">
                      {activeItem.programTitle}
                    </span>
                    <span
                      className={`rounded-full px-3 py-0.5 text-[11px] font-extrabold ${
                        (STATUS_META[activeItem.latestStatus] || STATUS_META.NOT_SUBMITTED)
                          .badgeClass
                      }`}
                    >
                      {(STATUS_META[activeItem.latestStatus] || STATUS_META.NOT_SUBMITTED).label}
                    </span>
                  </div>
                  <h2 className="mt-2.5 text-lg font-extrabold text-public-navy sm:text-xl">
                    {activeItem.projectTitle}
                  </h2>
                  <p className="mt-2 text-xs leading-6 text-slate-600 sm:text-sm">
                    {activeItem.brief}
                  </p>
                  {activeItem.submissionRules && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-sky-50/75 p-3 text-xs leading-5 text-slate-700">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#105fbe]" aria-hidden="true" />
                      <span>{activeItem.submissionRules}</span>
                    </div>
                  )}
                </div>

                {/* Rubrik Penilaian */}
                <div className="rounded-2xl border border-slate-200 bg-[#fbfdff] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-public-navy">
                      Rubrik Penilaian Mentor
                    </h3>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      Skor Minimal Lulus: {activeItem.passingScore}
                    </span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {activeItem.rubrics.map((rubric) => (
                      <div
                        key={rubric.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-white px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-bold text-public-navy">{rubric.name}</p>
                          {rubric.description && (
                            <p className="mt-0.5 text-[11px] text-slate-500">
                              {rubric.description}
                            </p>
                          )}
                        </div>
                        <span className="shrink-0 rounded-lg bg-sky-50 px-2.5 py-1 font-extrabold text-[#105fbe]">
                          {rubric.weightPercent}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status Lulus -> Klaim Sertifikat */}
                {activeItem.latestStatus === "APPROVED" && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-sm font-extrabold text-emerald-950">
                            Selamat! Project Anda Dinyatakan Lulus
                          </p>
                          <p className="mt-0.5 text-xs text-emerald-900">
                            {activeItem.certificateIssued
                              ? "Sertifikat program ini sudah diterbitkan dan dapat diunduh di menu Achievements."
                              : activeItem.allLessonsCompleted
                                ? "Seluruh materi sudah selesai. Anda kini dapat mengisi rating & ulasan untuk klaim sertifikat."
                                : `Selesaikan sisa materi (${activeItem.completedLessons}/${activeItem.totalLessons}) terlebih dahulu lalu klaim sertifikat Anda.`}
                          </p>
                        </div>
                      </div>
                      {activeItem.certificateIssued || activeItem.allLessonsCompleted ? (
                        <Link
                          href="/achievements"
                          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800"
                        >
                          <Award className="h-4 w-4" aria-hidden="true" />
                          Lihat Sertifikat Saya
                        </Link>
                      ) : (
                        <Link
                          href={`/learning?programSlug=${encodeURIComponent(activeItem.programSlug)}`}
                          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800"
                        >
                          <Award className="h-4 w-4" aria-hidden="true" />
                          Lanjutkan Belajar
                        </Link>
                      )}
                    </div>
                  </div>
                )}

                {/* Waiting Review Banner */}
                {(activeItem.latestStatus === "SUBMITTED" ||
                  activeItem.latestStatus === "IN_REVIEW") && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                    <div>
                      <p className="font-bold">
                        {activeItem.latestStatus === "IN_REVIEW"
                          ? "Project Sedang Ditinjau oleh Mentor"
                          : "Project Masuk Antrean Review Mentor"}
                      </p>
                      <p className="mt-0.5">
                        Anda akan menerima notifikasi begitu hasil skor dan feedback selesai
                        diberikan oleh Mentor.
                      </p>
                    </div>
                  </div>
                )}

                {/* Locked Banner */}
                {!activeItem.isUnlocked && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
                    <LockKeyhole className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
                    <p className="mt-2 text-sm font-extrabold text-public-navy">
                      Belum Dapat Dikumpulkan (Materi Belum 100%)
                    </p>
                    <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-600">
                      Selesaikan seluruh materi ({activeItem.completedLessons}/
                      {activeItem.totalLessons}) dan seluruh topik pembelajaran (
                      {activeItem.completedStages}/{activeItem.totalStages}) serta kuis wajib
                      terlebih dahulu sebelum mengumpulkan Final Project ini.
                    </p>
                    <Link
                      href={`/learning?programSlug=${encodeURIComponent(activeItem.programSlug)}`}
                      className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white hover:bg-[#0b4f9c]"
                    >
                      Lanjutkan Belajar
                    </Link>
                  </div>
                )}

                {/* Submission / Revision Form */}
                {canSubmit && (
                  <form
                    onSubmit={handleSubmitProject}
                    className="space-y-3.5 rounded-2xl border border-sky-100 bg-sky-50/40 p-4"
                  >
                    <div className="flex items-center gap-2">
                      {activeItem.latestStatus === "REVISION_NEEDED" ? (
                        <RotateCcw className="h-4 w-4 text-rose-600" aria-hidden="true" />
                      ) : (
                        <Send className="h-4 w-4 text-[#105fbe]" aria-hidden="true" />
                      )}
                      <h3 className="text-sm font-extrabold text-public-navy">
                        {activeItem.latestStatus === "REVISION_NEEDED"
                          ? `Kirim Revisi Project (Attempt #${
                              (activeItem.latestSubmission?.attemptNo || 1) + 1
                            })`
                          : "Kumpulkan Project"}
                      </h3>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Tautan Repository / Demo / Portofolio (HTTPS)
                      </label>
                      <input
                        type="url"
                        value={linkUrl}
                        onChange={(e) => setLinkUrl(e.target.value)}
                        placeholder="https://github.com/username/project atau https://figma.com/..."
                        className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-public-navy focus:border-[#105fbe] focus:outline-none sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Lampiran File Pendukung (Opsional — PDF atau ZIP, maks. 5 MB)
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
                        Catatan untuk Mentor (Opsional)
                      </label>
                      <textarea
                        rows={3}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Jelaskan secara singkat fitur yang dibuat atau perbaikan yang sudah dilakukan..."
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
                      {submitting && (
                        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                      )}
                      {submitting
                        ? "Mengirim Project..."
                        : activeItem.latestStatus === "REVISION_NEEDED"
                          ? "Kirim Revisi ke Mentor"
                          : "Kirim Project ke Mentor"}
                    </button>
                  </form>
                )}

                {/* Riwayat Pengumpulan & Hasil Review */}
                {activeItem.submissions.length > 0 && (
                  <div className="space-y-3 border-t border-slate-100 pt-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-public-navy">
                      Riwayat Pengumpulan &amp; Evaluasi Mentor
                    </h3>
                    {activeItem.submissions.map((sub) => {
                      const sm = STATUS_META[sub.status] || STATUS_META.SUBMITTED;
                      return (
                        <div
                          key={sub.id}
                          className="rounded-2xl border border-slate-200 bg-white p-4 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-extrabold text-public-navy">
                              Attempt #{sub.attemptNo} · {formatDateWib(sub.submittedAt)}
                            </span>
                            <div className="flex items-center gap-2">
                              {sub.totalScore !== null && (
                                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-extrabold text-[#105fbe]">
                                  Skor: {sub.totalScore}
                                  {sub.passingScore !== null && sub.passingScore !== undefined
                                    ? ` (Min. ${sub.passingScore})`
                                    : ""}
                                </span>
                              )}
                              <span
                                className={`rounded-full px-2.5 py-0.5 font-bold ${sm.badgeClass}`}
                              >
                                {sm.label}
                              </span>
                            </div>
                          </div>

                          <div className="mt-2.5 flex flex-wrap gap-3">
                            {sub.linkUrl && (
                              <a
                                href={sub.linkUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-bold text-[#105fbe] hover:underline"
                              >
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                Buka Tautan Project
                              </a>
                            )}
                            {sub.hasFile && (
                              <a
                                href={`/api/submissions/${sub.id}/file`}
                                className="inline-flex items-center gap-1 font-bold text-slate-700 hover:text-[#105fbe] hover:underline"
                              >
                                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                {sub.fileName || "Unduh Lampiran"}
                              </a>
                            )}
                          </div>

                          {sub.note && (
                            <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-slate-600">
                              <strong className="text-public-navy">Catatan Anda:</strong> {sub.note}
                            </p>
                          )}

                          {sub.feedback && (
                            <div className="mt-3 rounded-xl border border-sky-100 bg-sky-50/70 p-3">
                              <p className="flex items-center gap-1.5 font-extrabold text-public-navy">
                                <MessageSquareText
                                  className="h-3.5 w-3.5 text-[#105fbe]"
                                  aria-hidden="true"
                                />
                                Feedback Mentor{sub.mentorName ? ` (${sub.mentorName})` : ""}
                              </p>
                              <p className="mt-1 leading-5 text-slate-700">{sub.feedback}</p>
                              {Array.isArray(sub.criterionScores) &&
                                sub.criterionScores.length > 0 && (
                                  <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                                    {sub.criterionScores.map((cs) => (
                                      <div
                                        key={cs.criterionId || cs.name}
                                        className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-[11px]"
                                      >
                                        <span className="truncate pr-2 font-semibold text-slate-700">
                                          {cs.name} ({cs.weightPercent}%)
                                        </span>
                                        <span className="shrink-0 font-extrabold text-[#105fbe]">
                                          {cs.score}/100
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
      </div>
    </main>
  );
}
