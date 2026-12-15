"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Hand,
  LoaderCircle,
  Search,
  Send,
} from "lucide-react";

const TABS = [
  { id: "pool", label: "Antrean Terbuka" },
  { id: "mine", label: "Review Saya" },
  { id: "revision", label: "Perlu Revisi" },
  { id: "approved", label: "Lulus" },
  { id: "all", label: "Semua" },
];

const STATUS_META = {
  SUBMITTED: { label: "Menunggu Review", badgeClass: "bg-amber-100 text-amber-800" },
  IN_REVIEW: { label: "Sedang Direview", badgeClass: "bg-sky-100 text-[#105fbe]" },
  REVISION_NEEDED: { label: "Perlu Revisi", badgeClass: "bg-rose-100 text-rose-800" },
  APPROVED: { label: "Lulus", badgeClass: "bg-emerald-100 text-emerald-800" },
};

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

function buildInitialScores(item) {
  const map = {};
  if (!item) return map;
  const prevMap = new Map((item.criterionScores || []).map((c) => [Number(c.criterionId), c.score]));
  for (const r of item.rubrics || []) {
    map[r.id] = prevMap.has(r.id) ? String(prevMap.get(r.id)) : "80";
  }
  return map;
}

export default function MentorReviewsView({ initialItems = [] }) {
  const [items, setItems] = useState(initialItems);
  const [tab, setTab] = useState("pool");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [selectedId, setSelectedId] = useState(initialItems[0]?.id || null);
  const [scores, setScores] = useState(() => buildInitialScores(initialItems[0] || null));
  const [feedbackText, setFeedbackText] = useState(initialItems[0]?.feedback || "");
  const [decision, setDecision] = useState("AUTO");
  const [claiming, setClaiming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState({ type: "", text: "" });

  const activeItem = items.find((i) => i.id === selectedId) || items[0] || null;

  function selectItem(item) {
    setSelectedId(item?.id || null);
    setScores(buildInitialScores(item));
    setFeedbackText(item?.feedback || "");
    setDecision("AUTO");
    setAlert({ type: "", text: "" });
  }

  async function fetchQueue(nextTab = tab, nextSearch = search) {
    setLoading(true);
    try {
      const sp = new URLSearchParams({ tab: nextTab });
      if (nextSearch.trim()) sp.set("search", nextSearch.trim());
      const res = await fetch(`/api/mentor/reviews?${sp.toString()}`, { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) {
        const list = json.data?.items || [];
        setItems(list);
        const keep = list.find((i) => i.id === selectedId) || list[0] || null;
        selectItem(keep);
      } else {
        setAlert({ type: "error", text: json?.message || "Gagal memuat antrean review." });
      }
    } catch {
      setAlert({ type: "error", text: "Terjadi kesalahan jaringan saat memuat antrean review." });
    } finally {
      setLoading(false);
    }
  }

  async function handleClaim(submissionId) {
    if (claiming) return;
    setClaiming(true);
    setAlert({ type: "", text: "" });
    try {
      const res = await fetch("/api/mentor/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "claim", submissionId }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setAlert({ type: "error", text: json?.message || "Gagal mengambil review." });
        return;
      }
      setAlert({ type: "success", text: json.message });
      setTab("mine");
      await fetchQueue("mine", search);
    } catch {
      setAlert({ type: "error", text: "Terjadi kesalahan jaringan saat mengambil review." });
    } finally {
      setClaiming(false);
    }
  }

  // Live hybrid weighted score preview
  const computedScore = (() => {
    if (!activeItem?.rubrics?.length) return 0;
    let sum = 0;
    let totalW = 0;
    for (const r of activeItem.rubrics) {
      const val = Number(scores[r.id] ?? 0);
      const safeVal = Number.isFinite(val) ? Math.max(0, Math.min(100, val)) : 0;
      sum += safeVal * r.weightPercent;
      totalW += r.weightPercent;
    }
    return totalW > 0 ? Number((sum / totalW).toFixed(2)) : 0;
  })();

  const recommendedStatus =
    computedScore >= (activeItem?.passingScore ?? 75) ? "APPROVED" : "REVISION_NEEDED";

  async function handleEvaluate(e) {
    e.preventDefault();
    if (!activeItem || submitting) return;
    setSubmitting(true);
    setAlert({ type: "", text: "" });

    try {
      const scoreArray = (activeItem.rubrics || []).map((r) => ({
        criterionId: r.id,
        score: Number(scores[r.id] ?? 0),
      }));

      const res = await fetch("/api/mentor/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "evaluate",
          submissionId: activeItem.id,
          scores: scoreArray,
          feedback: feedbackText,
          decision: decision === "AUTO" ? undefined : decision,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setAlert({ type: "error", text: json?.message || "Penilaian gagal disimpan." });
        return;
      }

      setAlert({
        type: "success",
        text: `${json.message} (Skor Akhir: ${json.data?.totalScore ?? computedScore})`,
      });
      await fetchQueue(tab, search);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Tabs & Search */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                fetchQueue(t.id, search);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? "bg-[#105fbe] text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-[#105fbe]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchQueue(tab, search);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1 sm:w-64">
            <Search
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari peserta atau program..."
              className="h-9 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs text-public-navy focus:border-[#105fbe] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-9 rounded-xl bg-slate-900 px-3.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            Cari
          </button>
        </form>
      </div>

      {alert.text && (
        <div
          role="alert"
          className={`rounded-2xl border px-4 py-3 text-xs font-semibold ${
            alert.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {alert.text}
        </div>
      )}

      {/* Main Split View */}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)]">
        {/* Left: Submission List */}
        <div className="space-y-2.5">
          {loading ? (
            <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-xs text-slate-500">
              <LoaderCircle className="mr-2 h-4 w-4 animate-spin text-[#105fbe]" />
              Memuat antrean review...
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
              Tidak ada submission pada kategori ini.
            </div>
          ) : (
            items.map((item) => {
              const sm = STATUS_META[item.status] || STATUS_META.SUBMITTED;
              const selected = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectItem(item)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    selected
                      ? "border-[#105fbe] bg-sky-50/60 shadow-[0_8px_22px_rgba(16,95,190,0.12)]"
                      : "border-slate-200 bg-white hover:border-sky-300"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#105fbe]">
                      {item.learnerName}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${sm.badgeClass}`}>
                      {sm.label}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-extrabold text-public-navy">
                    {item.projectTitle}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Attempt #{item.attemptNo} · {formatDateWib(item.submittedAt)}
                    {item.totalScore !== null ? ` · Skor ${item.totalScore}` : ""}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Right: Evaluation Workspace */}
        {activeItem ? (
          <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_10px_28px_rgba(16,43,85,.05)] sm:p-6">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#105fbe]">{activeItem.programTitle}</p>
                  <h2 className="mt-0.5 text-lg font-extrabold text-public-navy">
                    {activeItem.projectTitle}
                  </h2>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${
                    (STATUS_META[activeItem.status] || STATUS_META.SUBMITTED).badgeClass
                  }`}
                >
                  {(STATUS_META[activeItem.status] || STATUS_META.SUBMITTED).label}
                </span>
              </div>

              <div className="mt-3 rounded-2xl bg-slate-50 p-3.5 text-xs">
                <p className="font-bold text-public-navy">
                  Peserta: {activeItem.learnerName} ({activeItem.learnerEmail}) · Attempt #
                  {activeItem.attemptNo}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-3">
                  {activeItem.linkUrl && (
                    <a
                      href={activeItem.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#105fbe] px-3 py-1.5 font-bold text-white hover:bg-[#0b4f9c]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Buka Tautan Karya
                    </a>
                  )}
                  {activeItem.hasFile && (
                    <a
                      href={`/api/submissions/${activeItem.id}/file`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-bold text-public-navy hover:bg-slate-100"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      Unduh {activeItem.fileName || "Lampiran"}
                    </a>
                  )}
                </div>
                {activeItem.note && (
                  <p className="mt-2.5 text-slate-600">
                    <strong className="text-public-navy">Catatan Peserta:</strong> {activeItem.note}
                  </p>
                )}
              </div>
            </div>

            {/* Claim button for Pool items */}
            {activeItem.status === "SUBMITTED" && !activeItem.assignedMentorId && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs">
                <p className="font-semibold text-amber-950">
                  Submission ini berada di Auto-Pool. Ambil review terlebih dahulu untuk mengunci dan
                  menilai karya peserta.
                </p>
                <button
                  type="button"
                  disabled={claiming}
                  onClick={() => handleClaim(activeItem.id)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#105fbe] px-4 font-bold text-white hover:bg-[#0b4f9c] disabled:opacity-60"
                >
                  <Hand className="h-4 w-4" aria-hidden="true" />
                  {claiming ? "Mengambil..." : "Ambil Review"}
                </button>
              </div>
            )}

            {/* Hybrid Evaluation Form */}
            <form onSubmit={handleEvaluate} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-public-navy">
                  <ClipboardCheck className="h-4 w-4 text-[#105fbe]" aria-hidden="true" />
                  Penilaian Rubrik Hybrid
                </h3>
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-lg bg-sky-50 px-2.5 py-1 font-extrabold text-[#105fbe]">
                    Skor Berbobot: {computedScore} / 100
                  </span>
                  <span
                    className={`rounded-lg px-2.5 py-1 font-extrabold ${
                      recommendedStatus === "APPROVED"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    Rekomendasi: {recommendedStatus === "APPROVED" ? "LULUS" : "REVISI"} (Min{" "}
                    {activeItem.passingScore})
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {(activeItem.rubrics || []).map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-slate-200 bg-[#fbfdff] p-3.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-extrabold text-public-navy">
                          {r.name}{" "}
                          <span className="font-bold text-[#105fbe]">({r.weightPercent}%)</span>
                        </p>
                        {r.description && (
                          <p className="mt-0.5 text-[11px] text-slate-500">{r.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          required
                          value={scores[r.id] ?? "80"}
                          onChange={(e) => setScores({ ...scores, [r.id]: e.target.value })}
                          className="h-9 w-20 rounded-xl border border-slate-200 bg-white px-2.5 text-center font-extrabold text-public-navy"
                        />
                        <span className="text-[11px] font-bold text-slate-500">/ 100</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700">Keputusan Akhir</label>
                  <select
                    value={decision}
                    onChange={(e) => setDecision(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-public-navy"
                  >
                    <option value="AUTO">
                      Otomatis Sesuai Skor ({recommendedStatus === "APPROVED" ? "LULUS" : "REVISI"})
                    </option>
                    <option value="APPROVED">Setujui Lulus (APPROVED)</option>
                    <option value="REVISION_NEEDED">Minta Revisi (REVISION_NEEDED)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Feedback &amp; Catatan Evaluasi untuk Peserta *
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Berikan apresiasi, poin kekuatan karya, serta catatan perbaikan yang konkret jika perlu revisi..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-public-navy focus:border-[#105fbe] focus:outline-none sm:text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] disabled:opacity-60 sm:text-sm"
              >
                {submitting ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                {submitting ? "Menyimpan Evaluasi..." : "Kirim Hasil Evaluasi ke Peserta"}
              </button>
            </form>
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
            <CheckCircle2 className="mx-auto h-10 w-10 text-sky-300" aria-hidden="true" />
            <p className="mt-2 font-bold text-public-navy">Pilih salah satu submission di kiri</p>
            <p className="mt-1">Detail karya peserta dan form rubrik akan tampil di sini.</p>
          </div>
        )}
      </div>
    </div>
  );
}
