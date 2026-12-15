"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarClock, CheckCircle2, LoaderCircle, ShieldAlert, Video } from "lucide-react";
import {
  formatIdr,
  formatWibDateTime,
  MentoringStatusBadge,
} from "@/components/mentoring/mentoring-status-badge";

const MENTOR_FILTER_TABS = [
  { id: "ALL", label: "Semua" },
  { id: "ACTIVE", label: "Terkonfirmasi & Aktif" },
  { id: "COMPLETED", label: "Selesai" },
  { id: "OTHER", label: "Batal / Dispute / Lainnya" },
];

const ACTION_SUCCESS_MESSAGES = {
  SET_MEETING_URL: "Link meeting berhasil disimpan.",
  CHECK_IN: "Check-in kehadiran mentor tercatat.",
  START_SESSION: "Sesi berhasil dimulai.",
  COMPLETE_SESSION: "Sesi ditandai selesai.",
  MARK_NO_SHOW_USER: "Status peserta tidak hadir dicatat (menunggu verifikasi payout Admin).",
};

function isWithinDisputeWindow(booking) {
  if (!booking?.scheduledEndUtc) return false;
  const endMs = new Date(booking.scheduledEndUtc).getTime();
  if (Number.isNaN(endMs)) return false;
  return Date.now() <= endMs + 48 * 3600 * 1000;
}

export default function MentorSessionsView() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [busyKey, setBusyKey] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [meetingDrafts, setMeetingDrafts] = useState({});
  const [confirmAction, setConfirmAction] = useState(null);
  const [noteTarget, setNoteTarget] = useState(null);
  const [noteSummary, setNoteSummary] = useState("");
  const [noteActionItems, setNoteActionItems] = useState("");
  const [notePrivate, setNotePrivate] = useState("");
  const [notePublishToUser, setNotePublishToUser] = useState(true);
  const [unavailTarget, setUnavailTarget] = useState(null);
  const [unavailReason, setUnavailReason] = useState("");
  const [disputeTarget, setDisputeTarget] = useState(null);
  const [disputeReasonCode, setDisputeReasonCode] = useState("SESSION_ISSUE");
  const [disputeDesc, setDisputeDesc] = useState("");

  const loadBookings = useCallback(async () => {
    try {
      const res = await fetch("/api/mentor/mentoring/sessions", { credentials: "same-origin" });
      const json = await res.json();
      if (res.ok && json?.success) {
        setBookings(json.bookings || []);
      } else {
        setFeedback({ type: "error", message: json?.message || "Gagal memuat sesi mentoring." });
      }
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat memuat sesi mentoring." });
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/mentor/mentoring/sessions", { credentials: "same-origin" })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (ok && json?.success) {
          setBookings(json.bookings || []);
        } else {
          setFeedback({ type: "error", message: json?.message || "Gagal memuat daftar sesi mentoring." });
        }
      })
      .catch(() => {
        if (active) setFeedback({ type: "error", message: "Terjadi kendala koneksi saat memuat sesi mentoring." });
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
    if (statusFilter === "ACTIVE") {
      return bookings.filter((b) => ["CONFIRMED", "IN_SESSION"].includes(b.bookingStatus));
    }
    if (statusFilter === "COMPLETED") {
      return bookings.filter((b) => b.bookingStatus === "COMPLETED");
    }
    return bookings.filter(
      (b) => !["CONFIRMED", "IN_SESSION", "COMPLETED"].includes(b.bookingStatus)
    );
  }, [bookings, statusFilter]);

  async function runAction(bookingId, action, extra = {}) {
    if (busyKey) return;
    setBusyKey(`${action}-${bookingId}`);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/mentor/mentoring/sessions/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ action, ...extra }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Aksi gagal dijalankan." });
        return;
      }
      setConfirmAction(null);
      setFeedback({
        type: "success",
        message: ACTION_SUCCESS_MESSAGES[action] || "Aksi berhasil dijalankan.",
      });
      await loadBookings();
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat menjalankan aksi." });
    } finally {
      setBusyKey("");
    }
  }

  async function saveNotes(e) {
    e.preventDefault();
    if (!noteTarget || busyKey) return;
    setBusyKey(`notes-${noteTarget.id}`);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/mentor/mentoring/sessions/${noteTarget.id}/notes`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          sessionSummary: noteSummary,
          actionItems: noteActionItems
            .split("\n")
            .map((item) => item.trim())
            .filter(Boolean),
          mentorPrivateNote: notePrivate,
          publishToUser: notePublishToUser,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Gagal menyimpan catatan." });
        return;
      }
      setNoteTarget(null);
      setFeedback({ type: "success", message: "Catatan sesi berhasil disimpan." });
      await loadBookings();
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat menyimpan catatan." });
    } finally {
      setBusyKey("");
    }
  }

  async function submitUnavailable(e) {
    e.preventDefault();
    if (!unavailTarget || busyKey) return;
    setBusyKey(`unavail-${unavailTarget.id}`);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/mentor/mentoring/sessions/${unavailTarget.id}/report-unavailable`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ reason: unavailReason }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Gagal mengirim laporan." });
        return;
      }
      setUnavailTarget(null);
      setUnavailReason("");
      setFeedback({
        type: "success",
        message: "Laporan berhalangan terkirim ke Admin. Booking menunggu keputusan pembatalan/reschedule Admin.",
      });
      await loadBookings();
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat mengirim laporan." });
    } finally {
      setBusyKey("");
    }
  }

  async function submitMentorDispute(e) {
    e.preventDefault();
    if (!disputeTarget || busyKey) return;
    setBusyKey(`dispute-${disputeTarget.id}`);
    setFeedback({ type: "", message: "" });
    try {
      const res = await fetch(`/api/mentor/mentoring/sessions/${disputeTarget.id}/dispute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ reasonCode: disputeReasonCode, description: disputeDesc }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setFeedback({ type: "error", message: json?.message || "Gagal mengajukan dispute." });
        return;
      }
      setDisputeTarget(null);
      setDisputeDesc("");
      setFeedback({ type: "success", message: "Dispute berhasil diajukan untuk ditinjau Admin." });
      await loadBookings();
    } catch {
      setFeedback({ type: "error", message: "Koneksi bermasalah saat mengajukan dispute." });
    } finally {
      setBusyKey("");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-white p-5">
        <div>
          <h1 className="text-lg font-extrabold text-public-navy">Sesi Mentoring 1-on-1</h1>
          <p className="mt-1 text-xs text-slate-600">
            Kelola link meeting, check-in kehadiran, jalankan sesi, isi catatan, atau laporkan ketidakhadiran ke Admin.
          </p>
        </div>
        <Link
          href="/mentor/mentoring/availability"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-public-navy hover:bg-sky-50"
        >
          <CalendarClock className="h-4 w-4 text-[#105fbe]" />
          Atur Jadwal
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

      <div className="flex flex-wrap gap-2">
        {MENTOR_FILTER_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setStatusFilter(t.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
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
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Memuat daftar sesi mentoring...
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <Video className="mx-auto h-9 w-9 text-slate-400" />
          <h2 className="mt-3 text-base font-extrabold text-public-navy">
            Belum Ada Sesi Mentoring Terjadwal
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Pastikan layanan Mentoring sudah diaktifkan dan jadwal mingguan Anda tersedia agar peserta dapat memesan sesi.
          </p>
          <Link
            href="/mentor/mentoring/availability"
            className="mt-4 inline-flex items-center rounded-xl bg-[#105fbe] px-4 py-2 text-xs font-bold text-white hover:bg-[#0b4f9c]"
          >
            Kelola Jadwal &amp; Opt-In
          </Link>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-600">
          Tidak ada sesi pada kategori filter ini.
        </div>
      ) : null}

      {filteredBookings.map((b) => {
        const draftUrl = String(meetingDrafts[b.id] ?? b.meetingUrl ?? "").trim();
        return (
        <div key={b.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-slate-500">{b.bookingCode}</p>
              <h3 className="text-base font-extrabold text-public-navy">
                {b.categoryName} • Peserta: {b.learnerName}
              </h3>
              <p className="text-xs text-slate-600">
                {formatWibDateTime(b.scheduledStartUtc)} ({b.durationMinutes || 60} menit) • Fee Mentor:{" "}
                {formatIdr(b.mentorFeeIdr)}
              </p>
              {b.topicSummary && (
                <p className="mt-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
                  <strong>Topik Peserta:</strong> {b.topicSummary}
                </p>
              )}
              {b.contextType && b.contextType !== "NONE" && (
                <p className="mt-1 text-[11px] font-semibold text-[#105fbe]">
                  Konteks dibagikan: {b.contextType}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {b.mentorCheckedInAt && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" /> Sudah Check-in
                </span>
              )}
              <MentoringStatusBadge status={b.bookingStatus} kind="booking" />
              <MentoringStatusBadge status={b.payoutStatus} kind="payout" />
            </div>
          </div>

          {["CONFIRMED", "IN_SESSION"].includes(b.bookingStatus) && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="url"
                placeholder="https://meet.google.com/..."
                value={meetingDrafts[b.id] ?? b.meetingUrl ?? ""}
                onChange={(e) => setMeetingDrafts((m) => ({ ...m, [b.id]: e.target.value }))}
                className="min-w-[260px] flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                disabled={Boolean(busyKey) || !draftUrl}
                onClick={() => runAction(b.id, "SET_MEETING_URL", { meetingUrl: draftUrl })}
                className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
              >
                {busyKey === `SET_MEETING_URL-${b.id}` ? "Menyimpan..." : "Simpan Link"}
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {b.bookingStatus === "CONFIRMED" && (
              <>
                <button
                  type="button"
                  disabled={Boolean(busyKey) || Boolean(b.mentorCheckedInAt)}
                  onClick={() => runAction(b.id, "CHECK_IN")}
                  className="rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-bold text-[#105fbe] disabled:opacity-50"
                >
                  {b.mentorCheckedInAt ? "Sudah Check-in" : "Check-in Kehadiran"}
                </button>
                <button
                  type="button"
                  disabled={Boolean(busyKey)}
                  onClick={() => runAction(b.id, "START_SESSION")}
                  className="rounded-lg bg-[#105fbe] px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                >
                  Mulai Sesi
                </button>
                <button
                  type="button"
                  disabled={Boolean(busyKey)}
                  onClick={() =>
                    setConfirmAction({
                      bookingId: b.id,
                      bookingCode: b.bookingCode,
                      action: "MARK_NO_SHOW_USER",
                      title: `Tandai Peserta Tidak Hadir (${b.bookingCode})?`,
                      desc: "Pastikan Anda sudah mengisi link meeting, check-in, dan menunggu melewati batas toleransi 15 menit. Status payout akan menunggu verifikasi Admin.",
                    })
                  }
                  className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-700 disabled:opacity-50"
                >
                  Peserta Tidak Hadir
                </button>
                <button
                  type="button"
                  disabled={Boolean(busyKey)}
                  onClick={() => setUnavailTarget(b)}
                  className="rounded-lg border border-amber-200 px-3 py-1.5 text-xs font-bold text-amber-800 disabled:opacity-50"
                >
                  Laporkan Berhalangan ke Admin
                </button>
              </>
            )}
            {b.bookingStatus === "IN_SESSION" && (
              <button
                type="button"
                disabled={Boolean(busyKey)}
                onClick={() =>
                  setConfirmAction({
                    bookingId: b.id,
                    bookingCode: b.bookingCode,
                    action: "COMPLETE_SESSION",
                    title: `Selesaikan Sesi (${b.bookingCode})?`,
                    desc: "Sesi akan ditandai Selesai dan kompensasi mentor menjadi siap dicairkan setelah masa tunggu H+48 jam tanpa dispute.",
                  })
                }
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
              >
                Selesaikan Sesi
              </button>
            )}
            {["IN_SESSION", "COMPLETED", "DISPUTED"].includes(b.bookingStatus) && (
              <button
                type="button"
                disabled={Boolean(busyKey)}
                onClick={() => {
                  setNoteTarget(b);
                  setNoteSummary(b.sessionNote?.sessionSummary || "");
                  setNoteActionItems((b.sessionNote?.actionItems || []).join("\n"));
                  setNotePrivate(b.sessionNote?.mentorPrivateNote || "");
                  setNotePublishToUser(
                    b.sessionNote ? Boolean(b.sessionNote.isPublishedToUser) : true
                  );
                }}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-50"
              >
                Catatan Sesi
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
                  className="inline-flex items-center gap-1 rounded-lg border border-purple-200 px-3 py-1.5 text-xs font-bold text-purple-700 disabled:opacity-50"
                >
                  <ShieldAlert className="h-3.5 w-3.5" /> Ajukan Dispute
                </button>
              )}
          </div>
        </div>
        );
      })}

      {confirmAction && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-amber-950">{confirmAction.title}</h3>
          <p className="text-xs text-slate-700">{confirmAction.desc}</p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={Boolean(busyKey)}
              onClick={() => runAction(confirmAction.bookingId, confirmAction.action)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#105fbe] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
            >
              {busyKey && <LoaderCircle className="h-3.5 w-3.5 animate-spin" />}
              Ya, Lanjutkan
            </button>
            <button
              type="button"
              onClick={() => setConfirmAction(null)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {disputeTarget && (
        <form onSubmit={submitMentorDispute} className="rounded-2xl border border-purple-200 bg-white p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-purple-900">
            Ajukan Dispute Mentor ({disputeTarget.bookingCode})
          </h3>
          <select
            value={disputeReasonCode}
            onChange={(e) => setDisputeReasonCode(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          >
            <option value="SESSION_ISSUE">Kendala Teknis / Sesi Bermasalah</option>
            <option value="ATTENDANCE_DISPUTE">Keberatan Status Kehadiran / No-Show</option>
            <option value="OTHER">Alasan Lainnya</option>
          </select>
          <textarea
            required
            rows={3}
            value={disputeDesc}
            onChange={(e) => setDisputeDesc(e.target.value)}
            placeholder="Jelaskan kronologi kendala agar Admin dapat meninjau..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={Boolean(busyKey)}
              className="rounded-xl bg-purple-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
            >
              {busyKey === `dispute-${disputeTarget.id}` ? "Mengirim..." : "Kirim Dispute"}
            </button>
            <button
              type="button"
              onClick={() => setDisputeTarget(null)}
              className="rounded-xl border px-4 py-2 text-xs font-bold"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {noteTarget && (
        <form onSubmit={saveNotes} className="rounded-2xl border border-sky-200 bg-white p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-public-navy">Catatan Sesi ({noteTarget.bookingCode})</h3>
          <textarea
            required
            rows={3}
            value={noteSummary}
            onChange={(e) => setNoteSummary(e.target.value)}
            placeholder="Ringkasan hasil sesi (terlihat oleh peserta)"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Action Items untuk Peserta (1 poin per baris)
            </label>
            <textarea
              rows={3}
              value={noteActionItems}
              onChange={(e) => setNoteActionItems(e.target.value)}
              placeholder={"Contoh:\nPerbaiki bagian pengalaman di CV\nKerjakan 2 studi kasus UI/UX"}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <textarea
            rows={2}
            value={notePrivate}
            onChange={(e) => setNotePrivate(e.target.value)}
            placeholder="Catatan privat mentor (tidak terlihat peserta)"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={notePublishToUser}
              onChange={(e) => setNotePublishToUser(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#105fbe]"
            />
            Publikasikan ringkasan &amp; action items ke peserta
          </label>
          <div className="flex gap-2">
            <button type="submit" className="rounded-xl bg-[#105fbe] px-4 py-2 text-xs font-bold text-white">
              Simpan Catatan
            </button>
            <button type="button" onClick={() => setNoteTarget(null)} className="rounded-xl border px-4 py-2 text-xs font-bold">
              Tutup
            </button>
          </div>
        </form>
      )}

      {unavailTarget && (
        <form onSubmit={submitUnavailable} className="rounded-2xl border border-amber-200 bg-white p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-amber-900">
            Laporkan Ketidakhadiran ke Admin ({unavailTarget.bookingCode})
          </h3>
          <textarea
            required
            rows={2}
            value={unavailReason}
            onChange={(e) => setUnavailReason(e.target.value)}
            placeholder="Jelaskan alasan berhalangan hadir agar Admin dapat memproses reschedule atau pembatalan..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
          <div className="flex gap-2">
            <button type="submit" className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white">
              Kirim Laporan ke Admin
            </button>
            <button type="button" onClick={() => setUnavailTarget(null)} className="rounded-xl border px-4 py-2 text-xs font-bold">
              Batal
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
