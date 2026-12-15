"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock, MessageSquare, Send, ShieldCheck } from "lucide-react";

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(d);
}

export default function LessonDiscussionPanel({ programId, lessonId, lessonTitle }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterLessonOnly, setFilterLessonOnly] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState({});
  const [replyingId, setReplyingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const loadDiscussions = useCallback(async () => {
    if (!programId) return;
    const qs = filterLessonOnly && lessonId ? `?lessonId=${lessonId}` : "";
    const res = await fetch(`/api/programs/${programId}/discussions${qs}`, {
      cache: "no-store",
      credentials: "same-origin",
    });
    const json = await res.json().catch(() => null);
    if (res.ok && json?.success) {
      setItems(json.data?.items || []);
    }
    setLoading(false);
  }, [programId, lessonId, filterLessonOnly]);

  useEffect(() => {
    if (!programId) return undefined;
    let active = true;
    const qs = filterLessonOnly && lessonId ? `?lessonId=${lessonId}` : "";
    fetch(`/api/programs/${programId}/discussions${qs}`, {
      cache: "no-store",
      credentials: "same-origin",
    })
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (active && res.ok && json?.success) {
          setItems(json.data?.items || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [programId, lessonId, filterLessonOnly]);

  async function handleCreateThread(e) {
    e.preventDefault();
    if (submitting) return;
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/programs/${programId}/discussions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          lessonId: lessonId || null,
          title: title.trim(),
          body: body.trim(),
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", text: json?.message || "Pertanyaan belum dapat dikirim." });
        return;
      }
      setTitle("");
      setBody("");
      setFeedback({ type: "success", text: "Pertanyaan berhasil dikirim ke forum diskusi." });
      await loadDiscussions();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReply(discussionId) {
    const replyBody = (replyDrafts[discussionId] || "").trim();
    if (replyBody.length < 3) {
      setFeedback({ type: "error", text: "Balasan minimal 3 karakter." });
      return;
    }
    setReplyingId(discussionId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/programs/${programId}/discussions/${discussionId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ body: replyBody }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", text: json?.message || "Balasan gagal dikirim." });
        return;
      }
      setReplyDrafts((prev) => ({ ...prev, [discussionId]: "" }));
      await loadDiscussions();
    } finally {
      setReplyingId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Form Tanya Baru */}
      <form onSubmit={handleCreateThread} className="space-y-3 rounded-2xl border border-sky-100 bg-sky-50/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-public-navy sm:text-sm">
            Ajukan Pertanyaan atau Kendala Belajar
          </p>
          {lessonTitle && (
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#105fbe]">
              Terkait: {lessonTitle}
            </span>
          )}
        </div>

        <input
          type="text"
          required
          minLength={4}
          maxLength={180}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ringkasan pertanyaan (contoh: Cara menentukan hierarchy tipografi di Figma?)"
          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-public-navy outline-none focus:border-[#105fbe]"
        />
        <textarea
          rows={3}
          required
          minLength={10}
          maxLength={3000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Jelaskan bagian yang membingungkan agar Mentor atau peserta lain bisa membantu..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-public-navy outline-none focus:border-[#105fbe]"
        />

        {feedback && (
          <p
            role="status"
            className={`text-xs font-bold ${
              feedback.type === "error" ? "text-rose-700" : "text-emerald-700"
            }`}
          >
            {feedback.text}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600">
            <input
              type="checkbox"
              checked={filterLessonOnly}
              onChange={(e) => setFilterLessonOnly(e.target.checked)}
              className="rounded border-slate-300 text-[#105fbe]"
            />
            Tampilkan diskusi materi ini saja
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white transition hover:bg-[#0b4f9c] disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            {submitting ? "Mengirim..." : "Kirim Pertanyaan"}
          </button>
        </div>
      </form>

      {/* Daftar Thread */}
      {loading ? (
        <p className="py-4 text-center text-xs font-semibold text-slate-500">
          Memuat diskusi program...
        </p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-6 text-center">
          <MessageSquare className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
          <p className="mt-2 text-xs font-bold text-public-navy">Belum ada diskusi di topik ini</p>
          <p className="mt-0.5 text-xs text-slate-500">
            Jadilah yang pertama bertanya — Mentor dan sesama peserta program ini dapat ikut menjawab.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((thread) => (
            <article
              key={thread.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-extrabold text-public-navy">{thread.authorName}</span>
                  {thread.authorRole === "MENTOR" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#105fbe] px-2 py-0.5 text-[10px] font-bold text-white">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      Mentor
                    </span>
                  )}
                  <span className="text-[11px] text-slate-400">· {formatDate(thread.createdAt)}</span>
                </div>

                {thread.status === "RESOLVED" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Resolved
                  </span>
                ) : thread.status === "ANSWERED" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-bold text-[#105fbe]">
                    Dijawab Mentor
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    Terbuka
                  </span>
                )}
              </div>

              <h4 className="mt-1.5 text-sm font-extrabold text-public-navy">{thread.title}</h4>
              <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-slate-700">{thread.body}</p>

              {thread.replies?.length > 0 && (
                <div className="mt-3 space-y-2 border-l-2 border-sky-200 pl-3">
                  {thread.replies.map((reply) => (
                    <div key={reply.id} className="rounded-xl bg-slate-50 p-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-public-navy">{reply.authorName}</span>
                        {reply.authorRole === "MENTOR" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#105fbe] px-2 py-0.5 text-[10px] font-bold text-white">
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            Mentor
                          </span>
                        )}
                        <span className="text-[10px] text-slate-400">{formatDate(reply.createdAt)}</span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-slate-700">
                        {reply.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={replyDrafts[thread.id] || ""}
                  onChange={(e) =>
                    setReplyDrafts((prev) => ({ ...prev, [thread.id]: e.target.value }))
                  }
                  placeholder="Tulis balasan untuk membantu atau menanggapi..."
                  className="h-9 flex-1 rounded-xl border border-slate-200 px-3 text-xs text-public-navy outline-none focus:border-[#105fbe]"
                />
                <button
                  type="button"
                  disabled={replyingId === thread.id}
                  onClick={() => handleReply(thread.id)}
                  className="inline-flex h-9 items-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-public-navy transition hover:border-[#105fbe] hover:text-[#105fbe] disabled:opacity-60"
                >
                  {replyingId === thread.id ? "..." : "Balas"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
