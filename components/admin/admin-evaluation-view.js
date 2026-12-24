"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Award,
  BadgeCheck,
  ExternalLink,
  MessageSquareQuote,
  Pencil,
  Search,
  ShieldAlert,
  Star,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

function formatDateTime(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

export default function AdminEvaluationView({ initialData }) {
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState("certificates"); // certificates | reviews
  const [search, setSearch] = useState("");
  const [certStatus, setCertStatus] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Certificate Modal
  const [certModal, setCertModal] = useState(null); // { cert, mode: 'CORRECT_NAME' | 'REVOKE', recipientName, revokeReason, revokeNote }
  const [savingCert, setSavingCert] = useState(false);

  async function refreshEvaluation(nextSearch = search, nextStatus = certStatus, nextRating = ratingFilter) {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (nextSearch.trim()) sp.set("search", nextSearch.trim());
      if (nextStatus) sp.set("certStatus", nextStatus);
      if (nextRating) sp.set("rating", nextRating);
      const res = await fetch(`/api/admin/evaluation?${sp.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json.success) setData(json.data);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveCert(e) {
    e.preventDefault();
    if (!certModal || savingCert) return;
    setSavingCert(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch("/api/admin/evaluation", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certificateId: certModal.cert.id,
          mode: certModal.mode,
          recipientName: certModal.recipientName,
          revokeReason: certModal.revokeReason,
          revokeNote: certModal.revokeNote,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal memperbarui sertifikat." });
      } else {
        setFeedback({ type: "success", text: "Data sertifikat berhasil diperbarui." });
        setCertModal(null);
        await refreshEvaluation();
      }
    } finally {
      setSavingCert(false);
    }
  }

  async function handleDeleteReview(reviewId) {
    setFeedback({ type: "", text: "" });
    const res = await fetch(`/api/admin/evaluation?reviewId=${reviewId}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setFeedback({ type: "error", text: json.message || "Gagal menghapus ulasan." });
    } else {
      setFeedback({ type: "success", text: "Ulasan berhasil dihapus dan dicatat di audit log." });
      await refreshEvaluation();
    }
  }

  const s = data?.summary || {};
  const certs = data?.certificates || [];
  const reviews = data?.reviews || [];

  return (
    <div className="space-y-4">
      {/* KPI Strip (4 balanced cards, zero truncation) */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Sertifikat Terbit", value: s.issuedCount ?? 0, sub: "Status ISSUED aktif", icon: BadgeCheck, tone: "bg-emerald-100 text-emerald-700" },
          { label: "Sertifikat Dicabut", value: s.revokedCount ?? 0, sub: "Status REVOKED", icon: XCircle, tone: "bg-rose-100 text-rose-700" },
          { label: "Total Ulasan Resmi", value: s.reviewCount ?? 0, sub: "Dari klaim sertifikat", icon: MessageSquareQuote, tone: "bg-sky-100 text-[#105fbe]" },
          { label: "Rata-rata Rating", value: `${s.averageRating ?? 0} / 5`, sub: "Kepuasan peserta", icon: Star, tone: "bg-amber-100 text-[#9a6a00]" },
        ].map(({ label, value, sub, icon: Icon, tone }) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.04)] sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
                <p className="mt-1.5 text-2xl font-extrabold leading-tight text-public-navy">{value}</p>
                <p className="mt-1 text-xs text-slate-500">{sub}</p>
              </div>
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs + Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.04)] sm:p-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("certificates")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "certificates"
                ? "bg-[#105fbe] text-white"
                : "border border-slate-200 bg-slate-50 text-slate-600 hover:text-[#105fbe]"
            }`}
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            Sertifikat ({certs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("reviews")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === "reviews"
                ? "bg-[#105fbe] text-white"
                : "border border-slate-200 bg-slate-50 text-slate-600 hover:text-[#105fbe]"
            }`}
          >
            <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
            Ulasan &amp; Rating ({reviews.length})
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            refreshEvaluation();
          }}
          className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[1fr_180px_110px]"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama peserta, kode sertifikat, program, atau ulasan..."
              className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs text-public-navy"
            />
          </div>

          {tab === "certificates" ? (
            <select
              value={certStatus}
              onChange={(e) => {
                setCertStatus(e.target.value);
                refreshEvaluation(search, e.target.value, ratingFilter);
              }}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-public-navy"
            >
              <option value="">Semua Status</option>
              <option value="ISSUED">ISSUED</option>
              <option value="REVOKED">REVOKED</option>
            </select>
          ) : (
            <select
              value={ratingFilter}
              onChange={(e) => {
                setRatingFilter(e.target.value);
                refreshEvaluation(search, certStatus, e.target.value);
              }}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-public-navy"
            >
              <option value="">Semua Rating</option>
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  Rating {r} Bintang
                </option>
              ))}
            </select>
          )}

          <button
            type="submit"
            disabled={loading}
            className="h-10 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white"
          >
            {loading ? "..." : "Cari"}
          </button>
        </form>
      </div>

      {feedback.text && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* TAB 1: CERTIFICATES */}
      {tab === "certificates" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_20px_rgba(16,43,85,.04)]">
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-max border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Penerima</th>
                  <th className="px-4 py-3">Program</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Terbit</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {certs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                      Tidak ada sertifikat yang ditemukan.
                    </td>
                  </tr>
                ) : (
                  certs.map((c) => (
                    <tr key={c.id} className="hover:bg-sky-50/40">
                      <td className="px-4 py-3 font-mono font-bold text-[#105fbe]">{c.certificateCode}</td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-public-navy">{c.holderName}</p>
                        <p className="text-[11px] text-slate-400">{c.userEmail}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-700">{c.programTitle}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            c.status === "ISSUED"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDateTime(c.issuedAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/certificates/verify/${encodeURIComponent(c.verificationToken)}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:border-[#105fbe] hover:text-[#105fbe]"
                          >
                            Verifikasi
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              setCertModal({
                                cert: c,
                                mode: "CORRECT_NAME",
                                recipientName: c.holderName,
                                revokeReason: "POLICY_VIOLATION",
                                revokeNote: "",
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-[#105fbe] hover:bg-sky-100"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            Koreksi
                          </button>
                          {c.status === "ISSUED" && (
                            <button
                              type="button"
                              onClick={() =>
                                setCertModal({
                                  cert: c,
                                  mode: "REVOKE",
                                  recipientName: c.holderName,
                                  revokeReason: "POLICY_VIOLATION",
                                  revokeNote: "",
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                            >
                              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                              Cabut
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: REVIEWS */}
      {tab === "reviews" && (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Belum ada ulasan peserta yang tercatat.
            </div>
          ) : (
            reviews.map((r) => (
              <div
                key={r.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-extrabold text-public-navy">{r.reviewerName}</p>
                      <p className="text-[11px] text-slate-400">
                        {r.programTitle} · Sertifikat {r.certificateCode}
                      </p>
                    </div>
                    <div className="flex items-center gap-0.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-amber-700">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                      <span>{r.rating}</span>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-6 text-slate-700 [overflow-wrap:anywhere]">
                    “{r.comment || "Tanpa komentar teks."}”
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                  <span>{formatDateTime(r.createdAt)}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteReview(r.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    Hapus Ulasan
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Certificate Action Modal */}
      {certModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-public-navy">
                {certModal.mode === "REVOKE" ? "Cabut Sertifikat" : "Koreksi Nama Penerima"}
              </h3>
              <button type="button" onClick={() => setCertModal(null)} className="rounded-lg p-1 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCert} className="mt-4 space-y-3 text-xs">
              <p className="rounded-xl bg-slate-50 p-3 font-mono font-bold text-public-navy">
                {certModal.cert.certificateCode} — {certModal.cert.programTitle}
              </p>

              {certModal.mode === "CORRECT_NAME" ? (
                <div>
                  <label className="font-bold text-slate-600">Nama Penerima pada Sertifikat</label>
                  <input
                    type="text"
                    required
                    value={certModal.recipientName}
                    onChange={(e) => setCertModal({ ...certModal, recipientName: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                  />
                </div>
              ) : (
                <>
                  <div>
                    <label className="font-bold text-slate-600">Alasan Pencabutan</label>
                    <select
                      value={certModal.revokeReason}
                      onChange={(e) => setCertModal({ ...certModal, revokeReason: e.target.value })}
                      className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                    >
                      <option value="POLICY_VIOLATION">POLICY_VIOLATION</option>
                      <option value="PLAGIARISM">PLAGIARISM</option>
                      <option value="ISSUED_IN_ERROR">ISSUED_IN_ERROR</option>
                      <option value="DATA_CORRECTION">DATA_CORRECTION</option>
                      <option value="OWNER_REQUEST">OWNER_REQUEST</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-600">Catatan Pencabutan</label>
                    <textarea
                      rows={3}
                      value={certModal.revokeNote}
                      onChange={(e) => setCertModal({ ...certModal, revokeNote: e.target.value })}
                      placeholder="Jelaskan alasan pencabutan untuk audit log..."
                      className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-public-navy"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCertModal(null)}
                  className="h-10 rounded-xl border border-slate-200 px-4 font-bold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingCert}
                  className={`h-10 rounded-xl px-4 font-bold text-white ${
                    certModal.mode === "REVOKE" ? "bg-rose-600 hover:bg-rose-700" : "bg-[#105fbe] hover:bg-[#0b4f9c]"
                  }`}
                >
                  {savingCert ? "Memproses..." : certModal.mode === "REVOKE" ? "Cabut Sertifikat" : "Simpan Koreksi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
