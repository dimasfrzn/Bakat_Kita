"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LoaderCircle } from "lucide-react";
import {
  formatIdr,
  formatWibDateTime,
  MentoringStatusBadge,
} from "@/components/mentoring/mentoring-status-badge";

const TABS = [
  { id: "sessions", label: "Monitoring Sesi & Dispute" },
  { id: "refunds", label: "Refund & Late Payment" },
  { id: "payouts", label: "Payout Batch & Adjustment" },
  { id: "categories", label: "Kategori & Tarif" },
];

const SESSION_FILTERS = [
  { id: "ALL", label: "Semua Status" },
  { id: "CONFIRMED", label: "Terkonfirmasi" },
  { id: "IN_SESSION", label: "Sedang Berlangsung" },
  { id: "COMPLETED", label: "Selesai" },
  { id: "PENDING_PAYMENT", label: "Menunggu Bayar" },
  { id: "DISPUTED", label: "Dalam Dispute" },
  { id: "CANCELLED", label: "Dibatalkan / No-Show" },
];

export default function AdminMentoringView() {
  const [tab, setTab] = useState("sessions");
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [busyKey, setBusyKey] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [catDrafts, setCatDrafts] = useState({});
  const [selectedForBatch, setSelectedForBatch] = useState({});
  const [sessionSearch, setSessionSearch] = useState("");
  const [sessionStatusFilter, setSessionStatusFilter] = useState("ALL");

  // Unified Action Modal State
  const [actionModal, setActionModal] = useState(null);

  const loadOverview = useCallback(async () => {
    setLoadError("");
    try {
      const res = await fetch("/api/admin/mentoring/overview", { credentials: "same-origin" });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setLoadError(json?.message || "Gagal memuat data Mentoring Admin.");
        return;
      }
      setData(json);
    } catch {
      setLoadError("Koneksi bermasalah saat memuat data Mentoring Admin.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/mentoring/overview", { credentials: "same-origin" })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (ok && json?.success) {
          setData(json);
        } else {
          setLoadError(json?.message || "Gagal memuat data Mentoring Admin.");
        }
      })
      .catch(() => {
        if (active) setLoadError("Koneksi bermasalah saat memuat data Mentoring Admin.");
      });
    return () => {
      active = false;
    };
  }, []);

  async function postAction(key, url, body = {}, successMsg = "Berhasil diperbarui.") {
    if (busyKey) return false;
    setBusyKey(key);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Aksi gagal dijalankan." });
        return false;
      }
      setFeedback({ type: "success", message: successMsg });
      await loadOverview();
      return true;
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat menjalankan aksi." });
      return false;
    } finally {
      setBusyKey("");
    }
  }

  async function saveCategory(cat) {
    if (busyKey) return;
    setFeedback({ type: "", message: "" });
    const d = catDrafts[cat.id] || {};
    const priceIdr = Number(d.priceIdr ?? cat.priceIdr);
    const mentorFeeIdr = Number(d.mentorFeeIdr ?? cat.mentorFeeIdr);
    const platformFeeIdr = Number(d.platformFeeIdr ?? cat.platformFeeIdr);
    const isActive = d.isActive !== undefined ? Boolean(d.isActive) : Boolean(cat.isActive);

    if (!Number.isInteger(priceIdr) || priceIdr <= 0 || mentorFeeIdr < 0 || platformFeeIdr < 0) {
      setFeedback({ type: "error", message: "Nominal harga dan fee harus berupa angka bulat valid." });
      return;
    }
    if (priceIdr !== mentorFeeIdr + platformFeeIdr) {
      setFeedback({
        type: "error",
        message: "Harga peserta wajib sama dengan Fee Mentor + Fee Platform.",
      });
      return;
    }

    setBusyKey(`cat-${cat.id}`);
    try {
      const res = await fetch(`/api/admin/mentoring/categories/${cat.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ priceIdr, mentorFeeIdr, platformFeeIdr, isActive }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Gagal memperbarui kategori." });
        return;
      }
      setFeedback({ type: "success", message: `Tarif ${cat.name} berhasil diperbarui.` });
      await loadOverview();
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat menyimpan kategori." });
    } finally {
      setBusyKey("");
    }
  }

  const sessions = useMemo(() => data?.sessions || [], [data]);
  const eligibleBookings = useMemo(
    () => sessions.filter((s) => s.payout_status === "ELIGIBLE"),
    [sessions]
  );

  const selectedBookingIds = useMemo(
    () =>
      Object.entries(selectedForBatch)
        .filter(([, checked]) => checked)
        .map(([id]) => Number(id)),
    [selectedForBatch]
  );

  const selectedBatchMentorId = useMemo(() => {
    if (selectedBookingIds.length === 0) return null;
    const first = eligibleBookings.find((b) => b.id === selectedBookingIds[0]);
    return first ? Number(first.mentor_user_id) : null;
  }, [eligibleBookings, selectedBookingIds]);

  const filteredSessions = useMemo(() => {
    const q = sessionSearch.trim().toLowerCase();
    return sessions.filter((s) => {
      if (sessionStatusFilter !== "ALL") {
        if (sessionStatusFilter === "CANCELLED") {
          if (
            ![
              "CANCELLED_BY_USER",
              "CANCELLED_BY_ADMIN",
              "NO_SHOW_USER",
              "NO_SHOW_MENTOR",
              "NO_SHOW_BOTH",
              "EXPIRED_UNPAID",
              "PAYMENT_FAILED",
            ].includes(s.booking_status)
          ) {
            return false;
          }
        } else if (s.booking_status !== sessionStatusFilter) {
          return false;
        }
      }
      if (!q) return true;
      return (
        String(s.booking_code || "").toLowerCase().includes(q) ||
        String(s.learner_name || "").toLowerCase().includes(q) ||
        String(s.mentor_name || "").toLowerCase().includes(q) ||
        String(s.category_name || "").toLowerCase().includes(q)
      );
    });
  }, [sessions, sessionSearch, sessionStatusFilter]);

  async function handleCreateBatch() {
    if (selectedBookingIds.length === 0 || !selectedBatchMentorId) return;
    const ok = await postAction(
      "create-batch",
      "/api/admin/mentoring/payout-batches",
      { mentorUserId: selectedBatchMentorId, bookingIds: selectedBookingIds },
      "Batch payout DRAFT berhasil dibuat."
    );
    if (ok) setSelectedForBatch({});
  }

  async function handleSubmitActionModal(e) {
    e.preventDefault();
    if (!actionModal || busyKey) return;

    let ok = false;
    if (actionModal.type === "CANCEL_BOOKING") {
      ok = await postAction(
        `cancel-${actionModal.bookingId}`,
        `/api/admin/mentoring/sessions/${actionModal.bookingId}/cancel`,
        { reason: actionModal.reason || "Dibatalkan Admin" },
        "Booking berhasil dibatalkan."
      );
    } else if (actionModal.type === "RESCHEDULE_BOOKING") {
      ok = await postAction(
        `reschedule-${actionModal.bookingId}`,
        `/api/admin/mentoring/sessions/${actionModal.bookingId}/reschedule`,
        {
          newDateWib: actionModal.newDateWib,
          newStartTimeWib: actionModal.newStartTimeWib,
          notes: actionModal.notes || "Dijadwalkan ulang oleh Admin",
        },
        "Jadwal sesi berhasil diperbarui."
      );
    } else if (actionModal.type === "NO_SHOW") {
      ok = await postAction(
        `noshow-${actionModal.bookingId}`,
        `/api/admin/mentoring/sessions/${actionModal.bookingId}/no-show`,
        { outcome: actionModal.outcome, notes: actionModal.notes || "Ditetapkan Admin" },
        `Status ${actionModal.outcome} berhasil ditetapkan.`
      );
    } else if (actionModal.type === "VERIFY_PAYOUT") {
      ok = await postAction(
        `verify-${actionModal.bookingId}`,
        `/api/admin/mentoring/sessions/${actionModal.bookingId}/verify-payout`,
        {
          approve: actionModal.approve,
          notes: actionModal.notes || (actionModal.approve ? "Terverifikasi Admin" : "Ditolak Admin"),
        },
        actionModal.approve
          ? "Payout diverifikasi menjadi Siap Dicairkan."
          : "Payout ditolak dan ditandai Void."
      );
    } else if (actionModal.type === "RESOLVE_DISPUTE") {
      ok = await postAction(
        `dispute-${actionModal.disputeId}`,
        `/api/admin/mentoring/disputes/${actionModal.disputeId}/resolve`,
        {
          resolution: actionModal.resolution,
          resolutionNotes: actionModal.resolutionNotes || "Diselesaikan Admin",
        },
        "Dispute berhasil diselesaikan."
      );
    } else if (actionModal.type === "PROCESS_REFUND") {
      ok = await postAction(
        `refund-${actionModal.bookingId}`,
        `/api/admin/mentoring/sessions/${actionModal.bookingId}/refund`,
        {
          approve: actionModal.approve,
          refundReference: actionModal.refundReference,
          refundNotes: actionModal.refundNotes || "Diproses Admin",
        },
        actionModal.approve ? "Refund ditandai Selesai." : "Permintaan refund ditolak."
      );
    } else if (actionModal.type === "RESOLVE_LATE_PAYMENT") {
      ok = await postAction(
        `late-${actionModal.latePaymentId}`,
        `/api/admin/mentoring/late-payments/${actionModal.latePaymentId}/resolve`,
        {
          resolutionStatus: actionModal.resolutionStatus,
          resolutionNotes: actionModal.resolutionNotes || "Diselesaikan Admin",
        },
        "Pembayaran terlambat berhasil diselesaikan."
      );
    } else if (actionModal.type === "MARK_BATCH_PAID") {
      ok = await postAction(
        `paid-${actionModal.batchId}`,
        `/api/admin/mentoring/payout-batches/${actionModal.batchId}/mark-paid`,
        {
          transferReference: actionModal.transferReference,
          paymentChannelNote: actionModal.paymentChannelNote || "",
          notes: actionModal.notes || "",
        },
        "Batch payout ditandai Sudah Dibayar."
      );
    } else if (actionModal.type === "CANCEL_BATCH") {
      ok = await postAction(
        `cancel-batch-${actionModal.batchId}`,
        `/api/admin/mentoring/payout-batches/${actionModal.batchId}/cancel`,
        { cancelReason: actionModal.cancelReason || "Dibatalkan Admin" },
        "Batch payout DRAFT dibatalkan."
      );
    } else if (actionModal.type === "SETTLE_ADJUSTMENT") {
      ok = await postAction(
        `settle-${actionModal.adjustmentId}`,
        `/api/admin/mentoring/payout-adjustments/${actionModal.adjustmentId}/settle-offline`,
        {
          settlementReference: actionModal.settlementReference,
          settlementNotes: actionModal.settlementNotes || "",
        },
        "Adjustment berhasil diselesaikan offline."
      );
    }

    if (ok) setActionModal(null);
  }

  if (loadError && !data) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-xs text-rose-800 space-y-3">
        <p className="font-bold">{loadError}</p>
        <button
          type="button"
          onClick={loadOverview}
          className="rounded-xl bg-rose-700 px-4 py-2 font-bold text-white"
        >
          Muat Ulang
        </button>
      </div>
    );
  }

  if (!data) return <p className="text-sm text-slate-600">Memuat data Mentoring Admin...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setFeedback({ type: "", message: "" });
            }}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === t.id
                ? "bg-[#105fbe] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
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

      {actionModal && (
        <form
          onSubmit={handleSubmitActionModal}
          className="rounded-2xl border-2 border-[#105fbe]/30 bg-sky-50/40 p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-public-navy">{actionModal.title}</h3>
            <button
              type="button"
              onClick={() => setActionModal(null)}
              className="text-xs font-bold text-slate-600"
            >
              Tutup
            </button>
          </div>
          {actionModal.description && (
            <p className="text-xs text-slate-600">{actionModal.description}</p>
          )}

          {actionModal.type === "RESCHEDULE_BOOKING" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700">Tanggal Baru (WIB)</label>
                <input
                  type="date"
                  required
                  value={actionModal.newDateWib}
                  onChange={(e) => setActionModal((m) => ({ ...m, newDateWib: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700">Jam Mulai Baru (HH:MM)</label>
                <input
                  type="time"
                  required
                  value={actionModal.newStartTimeWib}
                  onChange={(e) =>
                    setActionModal((m) => ({ ...m, newStartTimeWib: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700">Catatan Reschedule</label>
                <input
                  type="text"
                  value={actionModal.notes}
                  onChange={(e) => setActionModal((m) => ({ ...m, notes: e.target.value }))}
                  placeholder="Alasan penjadwalan ulang..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
          )}

          {actionModal.type === "CANCEL_BOOKING" && (
            <textarea
              required
              rows={2}
              value={actionModal.reason}
              onChange={(e) => setActionModal((m) => ({ ...m, reason: e.target.value }))}
              placeholder="Alasan pembatalan oleh Admin..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
          )}

          {actionModal.type === "NO_SHOW" && (
            <div className="space-y-2">
              <select
                value={actionModal.outcome}
                onChange={(e) => setActionModal((m) => ({ ...m, outcome: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="NO_SHOW_MENTOR">NO_SHOW_MENTOR (Refund Peserta, Payout Void)</option>
                <option value="NO_SHOW_BOTH">NO_SHOW_BOTH (Keduanya Tidak Hadir, Payout Void)</option>
              </select>
              <input
                type="text"
                value={actionModal.notes}
                onChange={(e) => setActionModal((m) => ({ ...m, notes: e.target.value }))}
                placeholder="Catatan penetapan Admin..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
            </div>
          )}

          {actionModal.type === "VERIFY_PAYOUT" && (
            <div className="space-y-2">
              <select
                value={actionModal.approve ? "true" : "false"}
                onChange={(e) =>
                  setActionModal((m) => ({ ...m, approve: e.target.value === "true" }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="true">Setujui Payout (ELIGIBLE)</option>
                <option value="false">Tolak Payout (VOIDED)</option>
              </select>
              <input
                type="text"
                value={actionModal.notes}
                onChange={(e) => setActionModal((m) => ({ ...m, notes: e.target.value }))}
                placeholder="Catatan verifikasi kehadiran mentor..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
            </div>
          )}

          {actionModal.type === "RESOLVE_DISPUTE" && (
            <div className="space-y-2">
              <select
                value={actionModal.resolution}
                onChange={(e) => setActionModal((m) => ({ ...m, resolution: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="RESOLVED_PAYOUT_ELIGIBLE">Setujui Payout Mentor (ELIGIBLE)</option>
                <option value="RESOLVED_REFUND_FULL">Full Refund Peserta (Clawback jika PAID)</option>
                <option value="RESOLVED_NO_PAYOUT_NO_REFUND">
                  Tanpa Payout &amp; Tanpa Refund
                </option>
              </select>
              <textarea
                required
                rows={2}
                value={actionModal.resolutionNotes}
                onChange={(e) =>
                  setActionModal((m) => ({ ...m, resolutionNotes: e.target.value }))
                }
                placeholder="Catatan keputusan penyelesaian dispute..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
            </div>
          )}

          {actionModal.type === "PROCESS_REFUND" && (
            <div className="space-y-2">
              <select
                value={actionModal.approve ? "true" : "false"}
                onChange={(e) =>
                  setActionModal((m) => ({ ...m, approve: e.target.value === "true" }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="true">Setujui &amp; Tandai Refund Selesai (PROCESSED)</option>
                <option value="false">Tolak Permintaan Refund (REJECTED)</option>
              </select>
              {actionModal.approve && (
                <input
                  type="text"
                  required
                  value={actionModal.refundReference}
                  onChange={(e) =>
                    setActionModal((m) => ({ ...m, refundReference: e.target.value }))
                  }
                  placeholder="Nomor referensi transfer refund (wajib)"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              )}
              <input
                type="text"
                value={actionModal.refundNotes}
                onChange={(e) => setActionModal((m) => ({ ...m, refundNotes: e.target.value }))}
                placeholder="Catatan refund..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
            </div>
          )}

          {actionModal.type === "RESOLVE_LATE_PAYMENT" && (
            <div className="space-y-2">
              <select
                value={actionModal.resolutionStatus}
                onChange={(e) =>
                  setActionModal((m) => ({ ...m, resolutionStatus: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="REFUNDED_MANUAL">Dana Direfund Manual (REFUNDED_MANUAL)</option>
                <option value="RESOLVED_MANUAL">Diselesaikan Manual (RESOLVED_MANUAL)</option>
              </select>
              <textarea
                required
                rows={2}
                value={actionModal.resolutionNotes}
                onChange={(e) =>
                  setActionModal((m) => ({ ...m, resolutionNotes: e.target.value }))
                }
                placeholder="Catatan penyelesaian pembayaran terlambat..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
            </div>
          )}

          {actionModal.type === "MARK_BATCH_PAID" && (
            <div className="space-y-2">
              <input
                type="text"
                required
                value={actionModal.transferReference}
                onChange={(e) =>
                  setActionModal((m) => ({ ...m, transferReference: e.target.value }))
                }
                placeholder="Nomor referensi transfer bank (wajib)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={actionModal.paymentChannelNote}
                onChange={(e) =>
                  setActionModal((m) => ({ ...m, paymentChannelNote: e.target.value }))
                }
                placeholder="Channel transfer (mis. BCA / Mandiri)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={actionModal.notes}
                onChange={(e) => setActionModal((m) => ({ ...m, notes: e.target.value }))}
                placeholder="Catatan transfer (opsional)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
            </div>
          )}

          {actionModal.type === "CANCEL_BATCH" && (
            <input
              type="text"
              required
              value={actionModal.cancelReason}
              onChange={(e) => setActionModal((m) => ({ ...m, cancelReason: e.target.value }))}
              placeholder="Alasan pembatalan batch DRAFT..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
          )}

          {actionModal.type === "SETTLE_ADJUSTMENT" && (
            <div className="space-y-2">
              <input
                type="text"
                required
                value={actionModal.settlementReference}
                onChange={(e) =>
                  setActionModal((m) => ({ ...m, settlementReference: e.target.value }))
                }
                placeholder="Nomor referensi pelunasan offline (wajib)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={actionModal.settlementNotes}
                onChange={(e) =>
                  setActionModal((m) => ({ ...m, settlementNotes: e.target.value }))
                }
                placeholder="Catatan penyelesaian offline..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={Boolean(busyKey)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#105fbe] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
            >
              {busyKey && <LoaderCircle className="h-3.5 w-3.5 animate-spin" />}
              Konfirmasi &amp; Simpan
            </button>
            <button
              type="button"
              onClick={() => setActionModal(null)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {tab === "sessions" && (
        <div className="space-y-6">
          {(data.unavailableReports || []).filter((r) => r.status === "PENDING_ADMIN").length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-2">
              <h3 className="text-sm font-extrabold text-amber-900">Laporan Mentor Berhalangan Hadir</h3>
              {data.unavailableReports
                .filter((r) => r.status === "PENDING_ADMIN")
                .map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 text-xs">
                    <div>
                      <p className="font-bold">{r.booking_code}</p>
                      <p className="text-slate-600">Alasan: {r.reason}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        disabled={Boolean(busyKey)}
                        onClick={() =>
                          setActionModal({
                            type: "RESCHEDULE_BOOKING",
                            bookingId: r.booking_id,
                            title: `Reschedule Sesi (${r.booking_code})`,
                            description: `Laporan mentor: ${r.reason}`,
                            newDateWib: "",
                            newStartTimeWib: "",
                            notes: `Reschedule karena mentor berhalangan: ${r.reason}`,
                          })
                        }
                        className="rounded-lg bg-[#105fbe] px-3 py-1.5 font-bold text-white disabled:opacity-60"
                      >
                        Reschedule
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busyKey)}
                        onClick={() =>
                          setActionModal({
                            type: "CANCEL_BOOKING",
                            bookingId: r.booking_id,
                            title: `Batalkan & Full Refund (${r.booking_code})`,
                            description: "Sesi akan dibatalkan dan antrean full refund dibuka untuk peserta.",
                            reason: `Mentor berhalangan: ${r.reason}`,
                          })
                        }
                        className="rounded-lg bg-rose-600 px-3 py-1.5 font-bold text-white disabled:opacity-60"
                      >
                        Batalkan &amp; Full Refund
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {(data.disputes || []).filter((d) => d.status === "OPEN").length > 0 && (
            <div className="rounded-2xl border border-purple-200 bg-purple-50/40 p-4 space-y-2">
              <h3 className="text-sm font-extrabold text-purple-900">Dispute Terbuka</h3>
              {data.disputes
                .filter((d) => d.status === "OPEN")
                .map((d) => (
                  <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 text-xs">
                    <div>
                      <p className="font-bold">
                        {d.booking_code} • Oleh {d.opened_by_role} ({d.reason_code})
                      </p>
                      <p className="text-slate-600">{d.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(busyKey)}
                      onClick={() =>
                        setActionModal({
                          type: "RESOLVE_DISPUTE",
                          disputeId: d.id,
                          title: `Selesaikan Dispute (${d.booking_code})`,
                          description: `${d.opened_by_role}: ${d.description}`,
                          resolution: "RESOLVED_PAYOUT_ELIGIBLE",
                          resolutionNotes: "",
                        })
                      }
                      className="rounded-lg bg-purple-700 px-3 py-1.5 font-bold text-white disabled:opacity-60"
                    >
                      Tinjau &amp; Selesaikan
                    </button>
                  </div>
                ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={sessionSearch}
              onChange={(e) => setSessionSearch(e.target.value)}
              placeholder="Cari kode booking, peserta, mentor, atau kategori..."
              className="min-w-[240px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs"
            />
            <select
              value={sessionStatusFilter}
              onChange={(e) => setSessionStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
            >
              {SESSION_FILTERS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            {filteredSessions.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-600">
                Tidak ada sesi mentoring yang cocok dengan filter.
              </div>
            ) : (
              filteredSessions.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs"
                >
                  <div>
                    <p className="font-bold text-public-navy">
                      {s.booking_code} • {s.category_name}
                    </p>
                    <p className="text-slate-600">
                      Peserta: {s.learner_name || "-"} • Mentor: {s.mentor_name || "-"} •{" "}
                      {formatWibDateTime(s.scheduled_start_utc)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <MentoringStatusBadge status={s.booking_status} kind="booking" />
                    <MentoringStatusBadge status={s.payout_status} kind="payout" />
                    {s.payout_status === "PENDING_VERIFICATION" && (
                      <button
                        type="button"
                        disabled={Boolean(busyKey)}
                        onClick={() =>
                          setActionModal({
                            type: "VERIFY_PAYOUT",
                            bookingId: s.id,
                            title: `Verifikasi Payout (${s.booking_code})`,
                            description: "Tinjau kehadiran mentor pada kasus peserta tidak hadir.",
                            approve: true,
                            notes: "Kehadiran mentor terverifikasi",
                          })
                        }
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white disabled:opacity-60"
                      >
                        Verifikasi Payout
                      </button>
                    )}
                    {s.booking_status === "CONFIRMED" && (
                      <button
                        type="button"
                        disabled={Boolean(busyKey)}
                        onClick={() =>
                          setActionModal({
                            type: "RESCHEDULE_BOOKING",
                            bookingId: s.id,
                            title: `Reschedule Sesi (${s.booking_code})`,
                            newDateWib: "",
                            newStartTimeWib: "",
                            notes: "",
                          })
                        }
                        className="rounded-lg border border-sky-200 px-2.5 py-1 font-bold text-[#105fbe] disabled:opacity-60"
                      >
                        Reschedule
                      </button>
                    )}
                    {["CONFIRMED", "IN_SESSION"].includes(s.booking_status) && (
                      <>
                        <button
                          type="button"
                          disabled={Boolean(busyKey)}
                          onClick={() =>
                            setActionModal({
                              type: "NO_SHOW",
                              bookingId: s.id,
                              title: `Tetapkan Status No-Show (${s.booking_code})`,
                              outcome: "NO_SHOW_MENTOR",
                              notes: "Ditetapkan Admin",
                            })
                          }
                          className="rounded-lg border border-rose-200 px-2.5 py-1 font-bold text-rose-700 disabled:opacity-60"
                        >
                          No-Show
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(busyKey)}
                          onClick={() =>
                            setActionModal({
                              type: "CANCEL_BOOKING",
                              bookingId: s.id,
                              title: `Batalkan Sesi (${s.booking_code})`,
                              description: "Jika sudah dibayar, peserta akan masuk antrean full refund.",
                              reason: "",
                            })
                          }
                          className="rounded-lg border border-slate-200 px-2.5 py-1 font-bold text-slate-700 disabled:opacity-60"
                        >
                          Batalkan
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "refunds" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-public-navy">Antrean Full Refund Manual</h3>
            {sessions.filter((s) => s.refund_status === "REQUESTED").length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                Tidak ada antrean refund saat ini.
              </p>
            ) : (
              sessions
                .filter((s) => s.refund_status === "REQUESTED")
                .map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold">
                        {s.booking_code} • {formatIdr(s.price_idr)}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-slate-600">
                        <span>Peserta: {s.learner_name}</span>
                        <MentoringStatusBadge status={s.booking_status} kind="booking" />
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(busyKey)}
                      onClick={() =>
                        setActionModal({
                          type: "PROCESS_REFUND",
                          bookingId: s.id,
                          title: `Proses Refund (${s.booking_code})`,
                          description: `Nominal: ${formatIdr(s.price_idr)} untuk ${s.learner_name || "Peserta"}.`,
                          approve: true,
                          refundReference: "",
                          refundNotes: "Full refund manual",
                        })
                      }
                      className="rounded-lg bg-[#105fbe] px-3 py-1.5 font-bold text-white disabled:opacity-60"
                    >
                      Proses Refund
                    </button>
                  </div>
                ))
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-public-navy">
              Pembayaran Terlambat (Setelah Expired)
            </h3>
            {(data.latePayments || []).length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                Tidak ada pembayaran terlambat.
              </p>
            ) : (
              (data.latePayments || []).map((lp) => (
                <div
                  key={lp.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 text-xs"
                >
                  <div>
                    <p className="font-bold">
                      {lp.trx_code} • {lp.booking_code} • {formatIdr(lp.amount_idr)}
                    </p>
                    <p className="text-slate-600">
                      Gateway: {lp.gateway_trx_id} • Status:{" "}
                      <span className="font-semibold">{lp.resolution_status}</span>
                    </p>
                  </div>
                  {lp.resolution_status === "PENDING_ADMIN_REVIEW" && (
                    <button
                      type="button"
                      disabled={Boolean(busyKey)}
                      onClick={() =>
                        setActionModal({
                          type: "RESOLVE_LATE_PAYMENT",
                          latePaymentId: lp.id,
                          title: `Selesaikan Pembayaran Terlambat (${lp.trx_code})`,
                          resolutionStatus: "REFUNDED_MANUAL",
                          resolutionNotes: "",
                        })
                      }
                      className="rounded-lg bg-amber-600 px-3 py-1.5 font-bold text-white disabled:opacity-60"
                    >
                      Tindak Lanjuti
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "payouts" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-public-navy">
                  Booking Siap Masuk Batch (Siap Dicairkan)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Pilih booking milik 1 mentor yang sama untuk membuat batch pencairan DRAFT.
                </p>
              </div>
              {selectedBookingIds.length > 0 && (
                <button
                  type="button"
                  disabled={Boolean(busyKey)}
                  onClick={handleCreateBatch}
                  className="rounded-lg bg-[#105fbe] px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60"
                >
                  {busyKey === "create-batch"
                    ? "Membuat Batch..."
                    : `Buat Batch Payout (${selectedBookingIds.length})`}
                </button>
              )}
            </div>
            {eligibleBookings.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                Belum ada booking yang siap masuk batch payout saat ini.
              </p>
            ) : (
              eligibleBookings.map((b) => {
                const disabledByMentor =
                  selectedBatchMentorId !== null &&
                  Number(b.mentor_user_id) !== selectedBatchMentorId &&
                  !selectedForBatch[b.id];
                return (
                  <label
                    key={b.id}
                    className={`flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs ${
                      disabledByMentor ? "opacity-50" : ""
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        disabled={disabledByMentor}
                        checked={Boolean(selectedForBatch[b.id])}
                        onChange={(e) =>
                          setSelectedForBatch((m) => ({ ...m, [b.id]: e.target.checked }))
                        }
                      />
                      <strong>{b.booking_code}</strong> • {b.mentor_name} •{" "}
                      {formatIdr(b.mentor_fee_idr)}
                    </span>
                    <MentoringStatusBadge status={b.payout_status} kind="payout" />
                  </label>
                );
              })
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-public-navy">Daftar Payout Batch</h3>
            {(data.batches || []).length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                Belum ada batch payout.
              </p>
            ) : (
              (data.batches || []).map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 text-xs"
                >
                  <div>
                    <p className="font-bold">
                      {b.batch_code} • Gross: {formatIdr(b.gross_amount_idr)} • Potongan:{" "}
                      {formatIdr(b.adjustment_amount_idr)} • Net: {formatIdr(b.net_amount_idr)}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-slate-600">
                      <MentoringStatusBadge
                        status={b.status === "PAID" ? "PAID" : b.status === "DRAFT" ? "IN_BATCH" : "VOIDED"}
                        kind="payout"
                      />
                      <span>({b.status})</span>
                      {b.transfer_reference && (
                        <span className="font-mono text-[11px] text-slate-500">
                          Ref: {b.transfer_reference}
                        </span>
                      )}
                    </div>
                  </div>
                  {b.status === "DRAFT" && (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={Boolean(busyKey)}
                        onClick={() =>
                          setActionModal({
                            type: "MARK_BATCH_PAID",
                            batchId: b.id,
                            title: `Tandai Batch PAID (${b.batch_code})`,
                            description: `Total transfer bersih: ${formatIdr(b.net_amount_idr)}`,
                            transferReference: "",
                            paymentChannelNote: "",
                            notes: "",
                          })
                        }
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white disabled:opacity-60"
                      >
                        Tandai PAID
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busyKey)}
                        onClick={() =>
                          setActionModal({
                            type: "CANCEL_BATCH",
                            batchId: b.id,
                            title: `Batalkan Batch DRAFT (${b.batch_code})`,
                            description: "Seluruh item booking akan dikembalikan ke status Siap Dicairkan.",
                            cancelReason: "",
                          })
                        }
                        className="rounded-lg border border-rose-200 px-3 py-1.5 font-bold text-rose-700 disabled:opacity-60"
                      >
                        Batalkan DRAFT
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-public-navy">
              Penyesuaian Kompensasi (Clawback &amp; Adjustment)
            </h3>
            {(data.adjustments || []).length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                Tidak ada adjustment kompensasi.
              </p>
            ) : (
              (data.adjustments || []).map((adj) => (
                <div
                  key={adj.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 text-xs"
                >
                  <div>
                    <p className="font-bold">
                      Booking #{adj.booking_id} • {adj.adjustment_type} •{" "}
                      {formatIdr(adj.amount_idr)}
                    </p>
                    <p className="text-slate-600">
                      Status: <span className="font-semibold">{adj.status}</span>
                      {adj.settlement_reference ? ` • Ref: ${adj.settlement_reference}` : ""}
                    </p>
                  </div>
                  {adj.status === "OPEN" && (
                    <button
                      type="button"
                      disabled={Boolean(busyKey)}
                      onClick={() =>
                        setActionModal({
                          type: "SETTLE_ADJUSTMENT",
                          adjustmentId: adj.id,
                          title: `Selesaikan Adjustment Offline (#${adj.id})`,
                          description: `Nominal clawback: ${formatIdr(adj.amount_idr)}`,
                          settlementReference: "",
                          settlementNotes: "",
                        })
                      }
                      className="rounded-lg bg-slate-800 px-3 py-1.5 font-bold text-white disabled:opacity-60"
                    >
                      Selesaikan Offline
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "categories" && (
        <div className="space-y-3">
          {(data.categories || []).map((cat) => {
            const d = catDrafts[cat.id] || {};
            const isActiveVal = d.isActive !== undefined ? Boolean(d.isActive) : Boolean(cat.isActive);
            return (
              <div
                key={cat.id}
                className="grid items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs sm:grid-cols-6"
              >
                <div>
                  <p className="font-extrabold text-public-navy">{cat.name}</p>
                  <p className="text-slate-500">{cat.code}</p>
                </div>
                <div>
                  <label className="font-bold">Harga Peserta</label>
                  <input
                    type="number"
                    value={d.priceIdr ?? cat.priceIdr}
                    onChange={(e) =>
                      setCatDrafts((m) => ({
                        ...m,
                        [cat.id]: { ...m[cat.id], priceIdr: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold">Fee Mentor</label>
                  <input
                    type="number"
                    value={d.mentorFeeIdr ?? cat.mentorFeeIdr}
                    onChange={(e) =>
                      setCatDrafts((m) => ({
                        ...m,
                        [cat.id]: { ...m[cat.id], mentorFeeIdr: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="font-bold">Fee Platform</label>
                  <input
                    type="number"
                    value={d.platformFeeIdr ?? cat.platformFeeIdr}
                    onChange={(e) =>
                      setCatDrafts((m) => ({
                        ...m,
                        [cat.id]: { ...m[cat.id], platformFeeIdr: e.target.value },
                      }))
                    }
                    className="mt-1 w-full rounded-lg border px-2.5 py-1.5"
                  />
                </div>
                <label className="inline-flex items-center gap-2 py-2 font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={isActiveVal}
                    onChange={(e) =>
                      setCatDrafts((m) => ({
                        ...m,
                        [cat.id]: { ...m[cat.id], isActive: e.target.checked },
                      }))
                    }
                  />
                  Aktif
                </label>
                <button
                  type="button"
                  disabled={Boolean(busyKey)}
                  onClick={() => saveCategory(cat)}
                  className="rounded-lg bg-[#105fbe] px-3 py-2 font-bold text-white disabled:opacity-60"
                >
                  {busyKey === `cat-${cat.id}` ? "Menyimpan..." : "Simpan Tarif"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
