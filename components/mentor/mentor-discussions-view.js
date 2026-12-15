"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  MessageSquare,
  Send,
  ShieldCheck,
} from "lucide-react";

function formatDate(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(d);
}

function StatusBadge({ status }) {
  if (status === "RESOLVED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        Selesai (Resolved)
      </span>
    );
  }
  if (status === "ANSWERED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-[#105fbe]">
        <MessageSquare className="h-3 w-3" aria-hidden="true" />
        Sudah Dijawab
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
      <Clock className="h-3 w-3" aria-hidden="true" />
      Menunggu Jawaban
    </span>
  );
}

export default function MentorDiscussionsView({ initialData }) {
  const [data, setData] = useState(initialData);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [programFilter, setProgramFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState(null);

  async function reload(nextStatus = statusFilter, nextProgram = programFilter) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (nextStatus && nextStatus !== "ALL") params.set("status", nextStatus);
      if (nextProgram) params.set("programId", nextProgram);
      const res = await fetch(`/api/mentor/discussions?${params.toString()}`, {
        cache: "no-store",
        credentials: "same-origin",
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) {
        setData(json.data);
      }
    } finally {
      setLoading(false);
    }
  }

  async function submitReply(discussionId) {
    const body = (replyDrafts[discussionId] || "").trim();
    if (body.length < 3) {
      setNotice({ type: "error", text: "Balasan minimal 3 karakter." });
      return;
    }
    setBusyId(discussionId);
    setNotice(null);
    try {
      const res = await fetch("/api/mentor/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ discussionId, body }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setNotice({ type: "error", text: json?.message || "Gagal mengirim balasan." });
        return;
      }
      setReplyDrafts((prev) => ({ ...prev, [discussionId]: "" }));
      setNotice({ type: "success", text: "Balasan Mentor berhasil dikirim." });
      await reload();
    } finally {
      setBusyId(null);
    }
  }

  async function updateStatus(discussionId, status) {
    setBusyId(discussionId);
    setNotice(null);
    try {
      const res = await fetch("/api/mentor/discussions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ discussionId, status }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setNotice({ type: "error", text: json?.message || "Gagal memperbarui status diskusi." });
        return;
      }
      setNotice({
        type: "success",
        text: status === "RESOLVED" ? "Diskusi ditandai selesai (Resolved)." : "Status diskusi diperbarui.",
      });
      await reload();
    } finally {
      setBusyId(null);
    }
  }

  const summary = data?.summary || { total: 0, open: 0, answered: 0, resolved: 0 };
  const items = data?.items || [];
  const programs = data?.programs || [];

  return (
    <div className="space-y-6">
      {/* KPI Ringkasan */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Pertanyaan</p>
          <p className="mt-1 text-2xl font-extrabold text-public-navy">{summary.total}</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">Menunggu Jawaban</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-900">{summary.open}</p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#105fbe]">Sudah Dijawab</p>
          <p className="mt-1 text-2xl font-extrabold text-[#105fbe]">{summary.answered}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">Resolved</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-900">{summary.resolved}</p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: "ALL", label: "Semua" },
            { key: "OPEN", label: "Belum Dijawab" },
            { key: "ANSWERED", label: "Sudah Dijawab" },
            { key: "RESOLVED", label: "Resolved" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setStatusFilter(tab.key);
                reload(tab.key, programFilter);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                statusFilter === tab.key
                  ? "bg-[#105fbe] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter Program"
          value={programFilter}
          onChange={(e) => {
            const val = e.target.value;
            setProgramFilter(val);
            reload(statusFilter, val);
          }}
          className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-public-navy outline-none focus:border-[#105fbe]"
        >
          <option value="">Semua Program</option>
          {programs.map((p) => (
            <option key={p.id} value={String(p.id)}>
              {p.title}
            </option>
          ))}
        </select>
      </section>

      {notice && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-2.5 text-xs font-bold ${
            notice.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Daftar Diskusi */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs font-semibold text-slate-500">
          Memuat forum diskusi peserta...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <MessageSquare className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
          <p className="mt-2 text-sm font-bold text-public-navy">Belum ada pertanyaan pada filter ini</p>
          <p className="mt-1 text-xs text-slate-500">
            Pertanyaan atau kendala peserta dari Learning Module akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((thread) => (
            <article
              key={thread.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={thread.status} />
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                      {thread.programName}
                    </span>
                    {thread.lessonTitle && (
                      <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#105fbe]">
                        Materi: {thread.lessonTitle}
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-extrabold text-public-navy">{thread.title}</h2>
                  <p className="text-xs text-slate-500">
                    Ditanyakan oleh <strong className="text-public-navy">{thread.authorName}</strong> ·{" "}
                    {formatDate(thread.createdAt)} WIB
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {thread.status !== "RESOLVED" ? (
                    <button
                      type="button"
                      disabled={busyId === thread.id}
                      onClick={() => updateStatus(thread.id, "RESOLVED")}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Tandai Resolved
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === thread.id}
                      onClick={() => updateStatus(thread.id, "ANSWERED")}
                      className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
                    >
                      Buka Kembali
                    </button>
                  )}
                </div>
              </div>

              <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3.5 text-xs leading-6 text-slate-700 sm:text-sm">
                {thread.body}
              </p>

              {/* Balasan */}
              {thread.replies?.length > 0 && (
                <div className="mt-3 space-y-2 border-l-2 border-sky-200 pl-3.5">
                  {thread.replies.map((reply) => (
                    <div key={reply.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-public-navy">{reply.authorName}</span>
                        {reply.authorRole === "MENTOR" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#105fbe] px-2 py-0.5 text-[10px] font-bold text-white">
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            Mentor
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400">{formatDate(reply.createdAt)} WIB</span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-slate-700">
                        {reply.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Form Balas Mentor */}
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={replyDrafts[thread.id] || ""}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [thread.id]: e.target.value }))
                  }
                  placeholder="Tulis jawaban atau solusi untuk peserta..."
                  className="h-10 flex-1 rounded-xl border border-slate-200 px-3.5 text-xs text-public-navy outline-none focus:border-[#105fbe]"
                />
                <button
                  type="button"
                  disabled={busyId === thread.id}
                  onClick={() => submitReply(thread.id)}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white hover:bg-[#0b4f9c] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  Kirim Jawaban
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
