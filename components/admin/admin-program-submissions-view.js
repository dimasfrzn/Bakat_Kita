"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Eye,
  FileSpreadsheet,
  Search,
  XCircle,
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

export default function AdminProgramSubmissionsView({
  initialSubmissions = [],
  careerPaths = [],
}) {
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [previewTab, setPreviewTab] = useState("overview");
  const [reviewNotes, setReviewNotes] = useState("");
  const [overrideTitle, setOverrideTitle] = useState("");
  const [overrideDescription, setOverrideDescription] = useState("");
  const [overrideCareerPathId, setOverrideCareerPathId] = useState("");
  const [busyAction, setBusyAction] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function refreshList(nextStatus = statusFilter, nextSearch = search) {
    try {
      const params = new URLSearchParams();
      if (nextStatus !== "ALL") params.set("status", nextStatus);
      if (nextSearch.trim()) params.set("search", nextSearch.trim());
      const res = await fetch(`/api/admin/program-submissions?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setSubmissions(data.submissions || []);
      } else {
        setFeedback({ type: "error", text: data?.message || "Gagal memuat daftar pengajuan program." });
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat memuat pengajuan program." });
    }
  }

  async function openDetail(id) {
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/program-submissions/${id}`, { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success && data.submission) {
        setSelectedDetail(data.submission);
        setPreviewTab("overview");
        setReviewNotes(data.submission.reviewNotes || "");
        const latest = data.submission.versions?.[0];
        const info = latest?.parsedPayload?.programInfo || {};
        setOverrideTitle(info.title || data.submission.proposedTitle || "");
        setOverrideDescription(info.description || "");
        const matchedCp = careerPaths.find(
          (cp) => cp.name.toLowerCase() === String(info.proposedCategory || "").toLowerCase()
        );
        setOverrideCareerPathId(matchedCp ? String(matchedCp.id) : "");
      } else {
        setFeedback({ type: "error", text: data?.message || "Gagal memuat detail pengajuan." });
      }
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat memuat detail pengajuan." });
    }
  }

  async function handleReview(action) {
    if (!selectedDetail || busyAction) return;
    setBusyAction(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/program-submissions/${selectedDetail.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, notes: reviewNotes }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setFeedback({ type: "error", text: data?.message || "Gagal memperbarui status." });
        return;
      }
      setFeedback({ type: "success", text: `Status berhasil diubah menjadi ${action}.` });
      await Promise.all([refreshList(), openDetail(selectedDetail.id)]);
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat memperbarui status." });
    } finally {
      setBusyAction(false);
    }
  }

  async function handleImport() {
    if (!selectedDetail || busyAction) return;
    setBusyAction(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/program-submissions/${selectedDetail.id}/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: overrideTitle,
          description: overrideDescription,
          careerPathId: overrideCareerPathId ? Number(overrideCareerPathId) : undefined,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setFeedback({ type: "error", text: data?.message || "Gagal mengimpor program." });
        return;
      }
      setFeedback({ type: "success", text: data.message });
      await Promise.all([refreshList(), openDetail(selectedDetail.id)]);
    } catch {
      setFeedback({ type: "error", text: "Terjadi kesalahan jaringan saat mengimpor program." });
    } finally {
      setBusyAction(false);
    }
  }

  const latestVersion = selectedDetail?.versions?.[0] || null;
  const payload = latestVersion?.parsedPayload || {};
  const valReport = latestVersion?.validationReport || {};

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-[#105fbe]">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Automated Content Import
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-[#102B55]">
              Pengajuan Program dari Mentor
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Tinjau workbook Excel Mentor, setujui konten, lalu impor otomatis sebagai draft ke
              Kelola Pembelajaran untuk pengaturan harga, benefit, thumbnail, dan publikasi.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                refreshList(e.target.value, search);
              }}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
            >
              <option value="ALL">Semua Status</option>
              <option value="SUBMITTED">SUBMITTED</option>
              <option value="UNDER_REVIEW">UNDER_REVIEW</option>
              <option value="APPROVED">APPROVED</option>
              <option value="REVISION_REQUIRED">REVISION_REQUIRED</option>
              <option value="IMPORTED">IMPORTED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") refreshList(statusFilter, search);
                }}
                placeholder="Cari judul / mentor..."
                className="rounded-xl border border-slate-300 py-2 pr-3 pl-9 text-sm text-slate-700"
              />
            </div>
          </div>
        </div>
      </section>

      {feedback && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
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

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
        {/* Daftar Pengajuan */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-base font-extrabold text-[#102B55]">
            Antrean Pengajuan ({submissions.length})
          </h2>
          <div className="mt-4 space-y-3">
            {submissions.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada pengajuan sesuai filter.</p>
            ) : (
              submissions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openDetail(item.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    selectedDetail?.id === item.id
                      ? "border-[#105fbe] bg-sky-50/50"
                      : "border-slate-200 hover:border-sky-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-[#102B55]">
                        {item.proposedTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.mentorName} · v{item.currentVersion} · {item.proposedCategory}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        STATUS_BADGE[item.status] || STATUS_BADGE.DRAFT
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </section>

        {/* Detail & Preview */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          {!selectedDetail ? (
            <div className="flex min-h-72 flex-col items-center justify-center text-center text-slate-500">
              <Eye className="h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm font-semibold">
                Pilih pengajuan di sebelah kiri untuk melihat preview isi workbook.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#102B55]">
                    {selectedDetail.proposedTitle}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Oleh {selectedDetail.mentorName} ({selectedDetail.mentorEmail}) · Versi{" "}
                    {selectedDetail.currentVersion}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${
                    STATUS_BADGE[selectedDetail.status] || STATUS_BADGE.DRAFT
                  }`}
                >
                  {selectedDetail.status}
                </span>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "overview", label: "Ringkasan & Validasi" },
                  { id: "stages", label: `Tahap & Materi (${payload.stages?.length || 0})` },
                  { id: "quizzes", label: "Quiz & Kunci Jawaban" },
                  { id: "project", label: "Final Project & Rubrik" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPreviewTab(tab.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      previewTab === tab.id
                        ? "bg-[#105fbe] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {previewTab === "overview" && (
                <div className="space-y-4 text-sm">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="font-bold text-[#102B55]">Informasi Program</p>
                    <p className="mt-1 text-slate-700">{payload.programInfo?.description}</p>
                    <div className="mt-3 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
                      <div>
                        <span className="font-bold">Level:</span> {payload.programInfo?.level}
                      </div>
                      <div>
                        <span className="font-bold">Bidang Usulan:</span>{" "}
                        {payload.programInfo?.proposedCategory}
                      </div>
                      <div>
                        <span className="font-bold">Skill:</span>{" "}
                        {(payload.programInfo?.skills || []).join(", ")}
                      </div>
                      <div>
                        <span className="font-bold">Tools:</span>{" "}
                        {(payload.programInfo?.tools || []).join(", ")}
                      </div>
                    </div>
                  </div>

                  {valReport?.summary && (
                    <div className="rounded-2xl border border-slate-200 p-4">
                      <p className="font-bold text-[#102B55]">Laporan Validasi Otomatis</p>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                          Tahap: {valReport.summary.stagesCount}/5
                        </span>
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                          Materi: {valReport.summary.materialsCount}/25
                        </span>
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                          Quiz: {valReport.summary.quizzesCount}/5
                        </span>
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                          Soal: {valReport.summary.questionsCount}/25
                        </span>
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                          Rubrik: {valReport.summary.rubricCount}/3 ({valReport.summary.rubricWeightTotal}%)
                        </span>
                      </div>
                      {valReport.errors?.length > 0 && (
                        <ul className="mt-2 list-disc pl-5 text-xs text-rose-700">
                          {valReport.errors.map((err, i) => (
                            <li key={i}>{err}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}

              {previewTab === "stages" && (
                <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
                  {(payload.stages || []).map((st) => (
                    <div key={st.stageNumber} className="rounded-2xl border border-slate-200 p-4">
                      <p className="text-sm font-extrabold text-[#102B55]">
                        Tahap {st.stageNumber}: {st.title} ({st.level})
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">Goal: {st.goal}</p>
                      <ul className="mt-2 space-y-1 text-xs text-slate-700">
                        {st.materials.map((m) => (
                          <li key={m.orderNo}>
                            {m.orderNo}. <span className="font-semibold">{m.title}</span> —{" "}
                            {m.description}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {previewTab === "quizzes" && (
                <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
                  {(payload.stages || []).map((st) => (
                    <div key={st.stageNumber} className="rounded-2xl border border-slate-200 p-4">
                      <p className="text-sm font-extrabold text-[#102B55]">
                        {st.quiz?.title} (Lulus ≥ {st.quiz?.passingScore})
                      </p>
                      <div className="mt-2 space-y-2 text-xs">
                        {(st.quiz?.questions || []).map((q) => (
                          <div key={q.orderNo} className="rounded-xl bg-slate-50 p-2.5">
                            <p className="font-semibold text-slate-800">
                              {q.orderNo}. {q.questionText}
                            </p>
                            <p className="mt-1 text-emerald-700 font-bold">
                              Kunci: {q.correctOptionKey}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {previewTab === "project" && (
                <div className="space-y-3 text-xs text-slate-700">
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <p className="text-sm font-extrabold text-[#102B55]">
                      {payload.finalProject?.title}
                    </p>
                    <p className="mt-1">{payload.finalProject?.brief}</p>
                    <p className="mt-2">
                      <span className="font-bold">Mode:</span> {payload.finalProject?.submissionMode}{" "}
                      · <span className="font-bold">Ekstensi:</span>{" "}
                      {payload.finalProject?.allowedExtensions} ·{" "}
                      <span className="font-bold">Maks:</span> {payload.finalProject?.maxFileMb} MB
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <p className="text-sm font-bold text-[#102B55]">Rubrik Penilaian</p>
                    <ul className="mt-2 space-y-1.5">
                      {(payload.finalProject?.rubrics || []).map((r) => (
                        <li key={r.position} className="flex justify-between gap-2">
                          <span>
                            {r.position}. <span className="font-semibold">{r.name}</span> —{" "}
                            {r.description}
                          </span>
                          <span className="shrink-0 font-bold text-[#105fbe]">
                            {r.weightPercent}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Panel Keputusan & Import */}
              {selectedDetail.status === "IMPORTED" ? (
                <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900">
                  <p className="font-bold">Program sudah diimpor ke database.</p>
                  <Link
                    href="/admin/learning"
                    className="mt-2 inline-flex items-center gap-1.5 font-bold text-[#105fbe] underline"
                  >
                    Buka Kelola Pembelajaran untuk atur harga, thumbnail & publikasi
                  </Link>
                </div>
              ) : (
                <div className="space-y-4 border-t border-slate-200 pt-4">
                  {selectedDetail.status !== "APPROVED" ? (
                    <>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-600">
                          Catatan Review Admin (Wajib untuk Revisi / Tolak)
                        </label>
                        <textarea
                          rows={2}
                          value={reviewNotes}
                          onChange={(e) => setReviewNotes(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                          placeholder="Tulis catatan persetujuan atau poin revisi untuk Mentor..."
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() => handleReview("UNDER_REVIEW")}
                          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          Tandai Ditinjau
                        </button>
                        <button
                          type="button"
                          disabled={busyAction || !latestVersion?.isValid}
                          onClick={() => handleReview("APPROVED")}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Setujui Konten
                        </button>
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() => handleReview("REVISION_REQUIRED")}
                          className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600"
                        >
                          Minta Revisi
                        </button>
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() => handleReview("REJECTED")}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Tolak
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                      <p className="text-sm font-extrabold text-emerald-900">
                        Konten Disetujui — Siap Diimpor ke Database
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-slate-700">
                            Judul Final Program
                          </label>
                          <input
                            type="text"
                            value={overrideTitle}
                            onChange={(e) => setOverrideTitle(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-bold text-slate-700">
                            Bidang Pembelajaran Final
                          </label>
                          <select
                            value={overrideCareerPathId}
                            onChange={(e) => setOverrideCareerPathId(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                          >
                            <option value="">Otomatis sesuai usulan</option>
                            {careerPaths.map((cp) => (
                              <option key={cp.id} value={cp.id}>
                                {cp.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={handleImport}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#105fbe] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0b4f9c] disabled:opacity-60"
                      >
                        <Database className="h-4 w-4" />
                        {busyAction ? "Mengimpor ke Database..." : "Import Program ke Database"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
