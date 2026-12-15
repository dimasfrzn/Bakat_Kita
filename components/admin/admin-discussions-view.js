"use client";

import { useState } from "react";
import {
  Eye,
  EyeOff,
  LoaderCircle,
  MessageSquare,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";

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

export default function AdminDiscussionsView({ initialData }) {
  const [data, setData] = useState(initialData);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [visibilityFilter, setVisibilityFilter] = useState("ALL");
  const [programFilter, setProgramFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  // Modal konfirmasi moderasi
  const [modal, setModal] = useState(null); // { id, title, preview, action: 'HIDE'|'UNHIDE'|'DELETE' }
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  async function reload(
    nextSearch = search,
    nextStatus = statusFilter,
    nextVisibility = visibilityFilter,
    nextProgram = programFilter
  ) {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (nextSearch.trim()) sp.set("search", nextSearch.trim());
      if (nextStatus !== "ALL") sp.set("status", nextStatus);
      if (nextVisibility !== "ALL") sp.set("visibility", nextVisibility);
      if (nextProgram) sp.set("programId", nextProgram);

      const res = await fetch(`/api/admin/discussions?${sp.toString()}`, {
        cache: "no-store",
        credentials: "same-origin",
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) {
        setData(json.data);
      } else {
        setNotice({ type: "error", text: json?.message || "Gagal memuat daftar diskusi." });
      }
    } catch {
      setNotice({ type: "error", text: "Terjadi kesalahan jaringan saat memuat daftar diskusi." });
    } finally {
      setLoading(false);
    }
  }

  async function executeModeration(e) {
    e.preventDefault();
    if (!modal || busy) return;
    setBusy(true);
    setNotice(null);

    try {
      const isDelete = modal.action === "DELETE";
      const res = await fetch(`/api/admin/discussions/${modal.id}`, {
        method: isDelete ? "DELETE" : "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ action: modal.action, reason: reason.trim() }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setNotice({ type: "error", text: json?.message || "Tindakan moderasi gagal diproses." });
        return;
      }

      setNotice({
        type: "success",
        text: isDelete
          ? "Konten diskusi berhasil dihapus dan dicatat di Audit Log."
          : modal.action === "HIDE"
            ? "Konten diskusi berhasil disembunyikan dan dicatat di Audit Log."
            : "Konten diskusi berhasil ditampilkan kembali dan dicatat di Audit Log.",
      });
      setModal(null);
      setReason("");
      await reload();
    } catch {
      setNotice({ type: "error", text: "Terjadi kesalahan jaringan saat memproses moderasi." });
    } finally {
      setBusy(false);
    }
  }

  const summary = data?.summary || { total: 0, open: 0, answered: 0, hidden: 0 };
  const programs = data?.programs || [];
  const items = data?.items || [];

  return (
    <div className="space-y-6">
      {/* KPI */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Topik</p>
          <p className="mt-1 text-2xl font-extrabold text-public-navy">{summary.total}</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">Terbuka (Open)</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-900">{summary.open}</p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#105fbe]">Dijawab Mentor</p>
          <p className="mt-1 text-2xl font-extrabold text-[#105fbe]">{summary.answered}</p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-rose-800">Disembunyikan</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-900">{summary.hidden}</p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            reload();
          }}
          className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto_auto]"
        >
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
            <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul, isi pertanyaan, atau nama pembuat..."
              className="h-10 w-full bg-transparent text-xs text-public-navy outline-none sm:text-sm"
            />
          </div>

          <select
            aria-label="Filter Program"
            value={programFilter}
            onChange={(e) => {
              const val = e.target.value;
              setProgramFilter(val);
              reload(search, statusFilter, visibilityFilter, val);
            }}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-public-navy outline-none focus:border-[#105fbe]"
          >
            <option value="">Semua Program</option>
            {programs.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Status Diskusi"
            value={statusFilter}
            onChange={(e) => {
              const val = e.target.value;
              setStatusFilter(val);
              reload(search, val, visibilityFilter, programFilter);
            }}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-public-navy outline-none focus:border-[#105fbe]"
          >
            <option value="ALL">Semua Status</option>
            <option value="OPEN">Terbuka</option>
            <option value="ANSWERED">Dijawab Mentor</option>
            <option value="RESOLVED">Resolved</option>
          </select>

          <select
            aria-label="Filter Visibilitas"
            value={visibilityFilter}
            onChange={(e) => {
              const val = e.target.value;
              setVisibilityFilter(val);
              reload(search, statusFilter, val, programFilter);
            }}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-public-navy outline-none focus:border-[#105fbe]"
          >
            <option value="ALL">Semua Visibilitas</option>
            <option value="VISIBLE">Tampil Publik</option>
            <option value="HIDDEN">Disembunyikan</option>
          </select>

          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white hover:bg-[#0b4f9c]"
          >
            Terapkan
          </button>
        </form>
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

      {/* Daftar Thread */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs font-semibold text-slate-500">
          Memuat daftar diskusi...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <MessageSquare className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
          <p className="mt-2 text-sm font-bold text-public-navy">Tidak ada diskusi ditemukan</p>
          <p className="mt-1 text-xs text-slate-500">
            Coba ubah filter atau kata kunci pencarian.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((thread) => (
            <article
              key={thread.id}
              className={`rounded-2xl border p-5 shadow-2xs ${
                thread.isHidden
                  ? "border-rose-200 bg-rose-50/40"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                      {thread.programName}
                    </span>
                    {thread.lessonTitle && (
                      <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#105fbe]">
                        {thread.lessonTitle}
                      </span>
                    )}
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                      {thread.status}
                    </span>
                    {thread.isHidden && (
                      <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800">
                        Disembunyikan
                      </span>
                    )}
                  </div>

                  <h2 className="text-base font-extrabold text-public-navy">{thread.title}</h2>
                  <p className="text-xs text-slate-500">
                    Pembuat: <strong className="text-public-navy">{thread.authorName}</strong> (
                    {thread.authorRole}) · {formatDateWib(thread.createdAt)}
                  </p>
                  {thread.isHidden && thread.moderationReason && (
                    <p className="text-xs font-semibold text-rose-700">
                      Alasan moderasi: {thread.moderationReason}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReason("");
                      setModal({
                        id: thread.id,
                        title: thread.title,
                        preview: thread.body,
                        action: thread.isHidden ? "UNHIDE" : "HIDE",
                      });
                    }}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-public-navy hover:bg-slate-50"
                  >
                    {thread.isHidden ? (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Tampilkan
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> Sembunyikan
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReason("");
                      setModal({
                        id: thread.id,
                        title: thread.title,
                        preview: thread.body,
                        action: "DELETE",
                      });
                    }}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Hapus
                  </button>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3.5 text-xs leading-6 text-slate-700 sm:text-sm">
                {thread.body}
              </p>

              {/* Balasan */}
              {thread.replies?.length > 0 && (
                <div className="mt-3 space-y-2 border-l-2 border-slate-200 pl-3.5">
                  {thread.replies.map((reply) => (
                    <div
                      key={reply.id}
                      className={`flex flex-wrap items-start justify-between gap-2 rounded-xl border p-3 ${
                        reply.isHidden
                          ? "border-rose-200 bg-rose-50/50"
                          : "border-slate-100 bg-slate-50/70"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-public-navy">
                            {reply.authorName}
                          </span>
                          {reply.authorRole === "MENTOR" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#105fbe] px-2 py-0.5 text-[10px] font-bold text-white">
                              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                              Mentor
                            </span>
                          )}
                          <span className="text-[11px] text-slate-400">
                            {formatDateWib(reply.createdAt)}
                          </span>
                          {reply.isHidden && (
                            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                              Disembunyikan
                            </span>
                          )}
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-slate-700">
                          {reply.body}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setReason("");
                            setModal({
                              id: reply.id,
                              title: `Balasan oleh ${reply.authorName}`,
                              preview: reply.body,
                              action: reply.isHidden ? "UNHIDE" : "HIDE",
                            });
                          }}
                          className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] font-bold text-public-navy hover:bg-slate-50"
                        >
                          {reply.isHidden ? "Tampilkan" : "Sembunyikan"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReason("");
                            setModal({
                              id: reply.id,
                              title: `Balasan oleh ${reply.authorName}`,
                              preview: reply.body,
                              action: "DELETE",
                            });
                          }}
                          className="inline-flex h-7 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Modal Konfirmasi Moderasi */}
      {modal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mod-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 id="mod-dialog-title" className="text-base font-extrabold text-public-navy">
              {modal.action === "DELETE"
                ? "Konfirmasi Hapus Konten Diskusi"
                : modal.action === "HIDE"
                  ? "Konfirmasi Sembunyikan Konten"
                  : "Konfirmasi Tampilkan Kembali"}
            </h3>
            <p className="mt-1 text-xs font-bold text-slate-600">{modal.title}</p>
            <p className="mt-2 line-clamp-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
              {modal.preview}
            </p>

            <form onSubmit={executeModeration} className="mt-4 space-y-3">
              <div>
                <label htmlFor="mod-reason" className="block text-xs font-bold text-public-navy">
                  Catatan / Alasan Moderasi
                </label>
                <input
                  id="mod-reason"
                  type="text"
                  maxLength={255}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Contoh: Mengandung spam / tidak sesuai etika forum"
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-xs text-public-navy outline-none focus:border-[#105fbe]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="inline-flex h-9 items-center rounded-xl border border-slate-200 px-4 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-bold text-white disabled:opacity-60 ${
                    modal.action === "DELETE"
                      ? "bg-rose-600 hover:bg-rose-700"
                      : "bg-[#105fbe] hover:bg-[#0b4f9c]"
                  }`}
                >
                  {busy && <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  Konfirmasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
