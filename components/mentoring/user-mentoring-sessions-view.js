"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, LoaderCircle, ShieldAlert, Wallet, XCircle } from "lucide-react";
import {
  formatIdr,
  formatWibDateTime,
  MentoringStatusBadge,
} from "@/components/mentoring/mentoring-status-badge";

const USER_FILTER_TABS = [
  { id: "ALL", label: "Semua" },
  { id: "UPCOMING", label: "Mendatang & Aktif" },
  { id: "PENDING_PAYMENT", label: "Menunggu Bayar" },
  { id: "COMPLETED", label: "Selesai" },
  { id: "OTHER", label: "Batal / Lainnya" },
];

function isWithinDisputeWindow(booking) {
  if (!booking?.scheduledEndUtc) return false;
  const endMs = new Date(booking.scheduledEndUtc).getTime();
  if (Number.isNaN(endMs)) return false;
  return Date.now() <= endMs + 48 * 3600 * 1000;
}

export default function UserMentoringSessionsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [busyKey, setBusyKey] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [pendingPaymentDetail, setPendingPaymentDetail] = useState(null);
  const [disputeTarget, setDisputeTarget] = useState(null);
  const [disputeReasonCode, setDisputeReasonCode] = useState("SESSION_ISSUE");
  const [disputeDesc, setDisputeDesc] = useState("");
  const [selectedDetail, setSelectedDetail] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/mentoring/sessions", { credentials: "same-origin" });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Gagal memuat sesi mentoring." });
        return;
      }
      setBookings(json.bookings || []);
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat memuat sesi mentoring." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/mentoring/sessions", { credentials: "same-origin" })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (ok && json?.success) {
          setBookings(json.bookings || []);
        } else {
          setFeedback({ type: "error", message: json?.message || "Gagal memuat sesi mentoring." });
        }
      })
      .catch(() => {
        if (active) setFeedback({ type: "error", message: "Koneksi bermasalah saat memuat sesi." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredBookings = useMemo(() => {
    if (statusFilter === "ALL") return bookings;
    if (statusFilter === "UPCOMING") {
      return bookings.filter((b) => ["CONFIRMED", "IN_SESSION"].includes(b.bookingStatus));
    }
    if (statusFilter === "PENDING_PAYMENT") {
      return bookings.filter((b) => b.bookingStatus === "PENDING_PAYMENT");
    }
    if (statusFilter === "COMPLETED") {
      return bookings.filter((b) => b.bookingStatus === "COMPLETED");
    }
    return bookings.filter(
      (b) => !["CONFIRMED", "IN_SESSION", "PENDING_PAYMENT", "COMPLETED"].includes(b.bookingStatus)
    );
  }, [bookings, statusFilter]);

  async function handleConfirmCancel(e) {
    e.preventDefault();
    if (!cancelTarget || busyKey) return;
    setBusyKey(`cancel-${cancelTarget.id}`);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/mentoring/sessions/${cancelTarget.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ reason: cancelReason.trim() || "Dibatalkan peserta" }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Gagal membatalkan sesi." });
        return;
      }
      setCancelTarget(null);
      setCancelReason("");
      setPendingPaymentDetail(null);
      setFeedback({
        type: "success",
        message:
          json.refundStatus === "REQUESTED"
            ? "Booking dibatalkan. Permintaan full refund manual telah dicatat untuk Admin."
            : "Booking berhasil dibatalkan.",
      });
      await loadBookings();
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat membatalkan sesi." });
    } finally {
      setBusyKey("");
    }
  }

  async function handleViewDetail(bookingId) {
    if (busyKey) return;
    setBusyKey(`detail-${bookingId}`);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/mentoring/sessions/${bookingId}`, { credentials: "same-origin" });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Gagal memuat detail sesi." });
        return;
      }
      setSelectedDetail(json.booking);
    } catch {
      setFeedback({ type: "error", message: "Gagal mengambil detail sesi." });
    } finally {
      setBusyKey("");
    }
  }

  async function handleResumePayment(booking) {
    if (!booking?.orderId || busyKey) return;
    setBusyKey(`pay-${booking.id}`);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/mentoring/orders/${booking.orderId}`, {
        credentials: "same-origin",
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Gagal memuat instruksi pembayaran." });
        return;
      }
      if (json.order?.status === "EXPIRED") {
        setFeedback({
          type: "error",
          message: "Batas waktu pembayaran order ini sudah berakhir. Silakan pesan slot baru.",
        });
        await loadBookings();
        return;
      }
      setPendingPaymentDetail({
        bookingCode: booking.bookingCode,
        categoryName: booking.categoryName,
        order: json.order,
        instruction: json.payment?.instruction || null,
      });
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat memuat instruksi pembayaran." });
    } finally {
      setBusyKey("");
    }
  }

  async function handleSubmitDispute(e) {
    e.preventDefault();
    if (!disputeTarget || busyKey) return;
    setBusyKey(`dispute-${disputeTarget.id}`);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/mentoring/sessions/${disputeTarget.id}/dispute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ reasonCode: disputeReasonCode, description: disputeDesc }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Gagal membuka dispute." });
        return;
      }
      setDisputeTarget(null);
      setDisputeDesc("");
      setFeedback({ type: "success", message: "Dispute berhasil dibuka dan menunggu tinjauan Admin." });
      await loadBookings();
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat mengirim dispute." });
    } finally {
      setBusyKey("");
    }
  }

  return (
    <main className="min-h-[calc(100vh-68px)] bg-[var(--bk-secondary)] px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3 sm:items-center">
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold text-ink sm:text-2xl">Sesi Mentoring Saya</h1>
            <p className="mt-1 text-sm leading-6 text-body">
              Pantau jadwal konsultasi, link meeting, catatan sesi, pembatalan H-6, dan status refund.
            </p>
          </div>
          <Link
            href="/mentoring"
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white transition hover:bg-[#0b4f9c]"
          >
            Pesan Sesi Baru
          </Link>
        </div>

      {feedback.message && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {USER_FILTER_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setStatusFilter(t.id)}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
              statusFilter === t.id
                ? "bg-[#105fbe] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:border-sky-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-body">Memuat sesi mentoring...</p>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-body">
            {bookings.length === 0
              ? "Anda belum memiliki sesi mentoring."
              : "Tidak ada sesi mentoring pada kategori filter ini."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((b) => (
            <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-500">{b.bookingCode}</p>
                  <h2 className="text-base font-extrabold text-ink">
                    {b.categoryName} • {b.mentorName}
                  </h2>
                  <p className="mt-1 text-xs text-body">
                    {formatWibDateTime(b.scheduledStartUtc)} • {formatIdr(b.priceIdr)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <MentoringStatusBadge status={b.bookingStatus} kind="booking" />
                  {b.refundStatus !== "NONE" && (
                    <MentoringStatusBadge status={b.refundStatus} kind="refund" />
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {b.meetingUrl && (
                  <a
                    href={b.meetingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-sky-50 px-3.5 py-2 text-xs font-bold text-[#105fbe] hover:bg-sky-100"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Buka Meeting
                  </a>
                )}
                {b.bookingStatus === "PENDING_PAYMENT" && (
                  <button
                    type="button"
                    disabled={Boolean(busyKey)}
                    onClick={() => handleResumePayment(b)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[#105fbe] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0b4f9c] disabled:opacity-60"
                  >
                    {busyKey === `pay-${b.id}` ? (
                      <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Wallet className="h-3.5 w-3.5" />
                    )}
                    Lanjutkan Pembayaran
                  </button>
                )}
                <button
                  type="button"
                  disabled={Boolean(busyKey)}
                  onClick={() => handleViewDetail(b.id)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  {busyKey === `detail-${b.id}` ? (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileText className="h-3.5 w-3.5" />
                  )}
                  Detail &amp; Catatan
                </button>
                {["PENDING_PAYMENT", "CONFIRMED"].includes(b.bookingStatus) && (
                  <button
                    type="button"
                    disabled={Boolean(busyKey)}
                    onClick={() => {
                      setCancelTarget(b);
                      setCancelReason("");
                    }}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-200 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Batalkan
                  </button>
                )}
                {[
                  "CONFIRMED",
                  "IN_SESSION",
                  "COMPLETED",
                  "NO_SHOW_USER",
                  "NO_SHOW_MENTOR",
                  "NO_SHOW_BOTH",
                ].includes(b.bookingStatus) &&
                  isWithinDisputeWindow(b) && (
                    <button
                      type="button"
                      disabled={Boolean(busyKey)}
                      onClick={() => setDisputeTarget(b)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 px-3 py-1.5 text-xs font-bold text-purple-700 hover:bg-purple-50 disabled:opacity-60"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" /> Ajukan Dispute
                    </button>
                  )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedDetail && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50/50 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-public-navy">
              Detail & Catatan Sesi ({selectedDetail.bookingCode})
            </h3>
            <button
              type="button"
              onClick={() => setSelectedDetail(null)}
              className="text-xs font-bold text-slate-600"
            >
              Tutup
            </button>
          </div>
          <dl className="mt-3 grid gap-2 rounded-xl border border-sky-100 bg-white p-3.5 text-xs text-slate-700 sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-slate-500">Kode Transaksi</dt>
              <dd className="mt-0.5 font-mono font-bold text-public-navy">
                {selectedDetail.trxCode || "-"}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Metode Pembayaran</dt>
              <dd className="mt-0.5 font-semibold text-public-navy">
                {selectedDetail.paymentMethod || "-"}
                {selectedDetail.bankCode ? ` (${selectedDetail.bankCode})` : ""}
              </dd>
            </div>
            {selectedDetail.topicSummary && (
              <div className="sm:col-span-2">
                <dt className="font-semibold text-slate-500">Topik / Pertanyaan Anda</dt>
                <dd className="mt-0.5 text-slate-800">{selectedDetail.topicSummary}</dd>
              </div>
            )}
            {selectedDetail.refundReference && (
              <div className="sm:col-span-2">
                <dt className="font-semibold text-slate-500">Referensi Refund</dt>
                <dd className="mt-0.5 font-mono font-bold text-emerald-700">
                  {selectedDetail.refundReference}
                </dd>
              </div>
            )}
          </dl>

          {selectedDetail.sessionNote ? (
            <div className="mt-3 space-y-2.5 text-xs text-slate-700">
              <div>
                <p className="font-bold text-public-navy">Ringkasan Mentor:</p>
                <p className="mt-1 whitespace-pre-line rounded-xl bg-white p-3">
                  {selectedDetail.sessionNote.sessionSummary}
                </p>
              </div>
              {Array.isArray(selectedDetail.sessionNote.actionItems) &&
                selectedDetail.sessionNote.actionItems.length > 0 && (
                  <div>
                    <p className="font-bold text-public-navy">Action Items:</p>
                    <ul className="mt-1 list-disc space-y-1 rounded-xl bg-white py-2.5 pl-7 pr-3">
                      {selectedDetail.sessionNote.actionItems.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-600">Belum ada catatan sesi yang dipublikasikan.</p>
          )}
        </div>
      )}

      {pendingPaymentDetail && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-amber-950">
              Instruksi Pembayaran ({pendingPaymentDetail.bookingCode})
            </h3>
            <button
              type="button"
              onClick={() => setPendingPaymentDetail(null)}
              className="text-xs font-bold text-slate-600"
            >
              Tutup
            </button>
          </div>
          <p className="text-xs text-slate-700">
            {pendingPaymentDetail.categoryName} • Transaksi{" "}
            <strong className="font-mono">{pendingPaymentDetail.order?.trxCode}</strong> • Total{" "}
            <strong>{formatIdr(pendingPaymentDetail.order?.amountIdr)}</strong>
          </p>
          <p className="text-xs text-slate-700">
            Metode:{" "}
            <strong>
              {pendingPaymentDetail.order?.paymentMethod} ({pendingPaymentDetail.order?.bankCode})
            </strong>
            {pendingPaymentDetail.instruction?.vaNumber && (
              <>
                {" "}
                • Nomor VA:{" "}
                <strong className="font-mono text-[#105fbe]">
                  {pendingPaymentDetail.instruction.vaNumber}
                </strong>
              </>
            )}
          </p>
          <p className="text-[11px] font-medium text-amber-900">
            Batas waktu bayar: {formatWibDateTime(pendingPaymentDetail.order?.expiresAt)}
          </p>
        </div>
      )}

      {cancelTarget && (
        <form
          onSubmit={handleConfirmCancel}
          className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 space-y-3"
        >
          <h3 className="text-sm font-extrabold text-rose-900">
            Konfirmasi Pembatalan ({cancelTarget.bookingCode})
          </h3>
          <p className="text-xs text-slate-700">
            {cancelTarget.bookingStatus === "CONFIRMED"
              ? "Pembatalan mandiri hanya berlaku maksimal H-6 jam sebelum sesi dimulai. Jika memenuhi syarat, dana akan diajukan untuk Full Refund manual oleh Admin."
              : "Booking yang belum dibayar akan dibatalkan dan slot waktu dilepas kembali."}
          </p>
          <textarea
            rows={2}
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Alasan pembatalan (opsional)..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busyKey === `cancel-${cancelTarget.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
            >
              {busyKey === `cancel-${cancelTarget.id}` && (
                <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
              )}
              Konfirmasi Batalkan
            </button>
            <button
              type="button"
              onClick={() => setCancelTarget(null)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {disputeTarget && (
        <form
          onSubmit={handleSubmitDispute}
          className="rounded-2xl border border-purple-200 bg-white p-5 space-y-3"
        >
          <h3 className="text-sm font-extrabold text-purple-900">
            Ajukan Dispute untuk {disputeTarget.bookingCode}
          </h3>
          <select
            value={disputeReasonCode}
            onChange={(e) => setDisputeReasonCode(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          >
            <option value="SESSION_ISSUE">Kendala Teknis / Sesi Tidak Terlaksana</option>
            <option value="MENTOR_NO_SHOW">Mentor Tidak Hadir</option>
            <option value="ATTENDANCE_DISPUTE">Keberatan Status Kehadiran</option>
          </select>
          <textarea
            required
            rows={3}
            value={disputeDesc}
            onChange={(e) => setDisputeDesc(e.target.value)}
            placeholder="Jelaskan kronologi kendala Anda..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busyKey === `dispute-${disputeTarget.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
            >
              {busyKey === `dispute-${disputeTarget.id}` && (
                <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
              )}
              Kirim Dispute
            </button>
            <button
              type="button"
              onClick={() => setDisputeTarget(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700"
            >
              Batal
            </button>
          </div>
        </form>
      )}
      </div>
    </main>
  );
}
