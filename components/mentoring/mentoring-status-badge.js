"use client";

const BOOKING_STYLES = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-sky-100 text-[#105fbe]",
  IN_SESSION: "bg-indigo-100 text-indigo-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  CANCELLED_BY_USER: "bg-slate-100 text-slate-700",
  CANCELLED_BY_ADMIN: "bg-slate-200 text-slate-800",
  PAYMENT_FAILED: "bg-rose-100 text-rose-800",
  EXPIRED_UNPAID: "bg-orange-100 text-orange-800",
  NO_SHOW_USER: "bg-rose-100 text-rose-800",
  NO_SHOW_MENTOR: "bg-rose-100 text-rose-800",
  NO_SHOW_BOTH: "bg-rose-100 text-rose-800",
  DISPUTED: "bg-purple-100 text-purple-800",
};

const PAYOUT_STYLES = {
  NOT_ELIGIBLE: "bg-slate-100 text-slate-600",
  PENDING_VERIFICATION: "bg-amber-100 text-amber-800",
  ELIGIBLE: "bg-emerald-100 text-emerald-800",
  IN_BATCH: "bg-sky-100 text-[#105fbe]",
  PAID: "bg-emerald-200 text-emerald-900",
  VOIDED: "bg-rose-100 text-rose-700",
};

const REFUND_STYLES = {
  NONE: "bg-slate-100 text-slate-600",
  REQUESTED: "bg-amber-100 text-amber-800",
  PROCESSED: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-rose-100 text-rose-800",
};

const BOOKING_LABELS = {
  PENDING_PAYMENT: "Menunggu Pembayaran",
  CONFIRMED: "Terkonfirmasi",
  IN_SESSION: "Sedang Berlangsung",
  COMPLETED: "Selesai",
  CANCELLED_BY_USER: "Dibatalkan Peserta",
  CANCELLED_BY_ADMIN: "Dibatalkan Admin",
  PAYMENT_FAILED: "Pembayaran Gagal",
  EXPIRED_UNPAID: "Kedaluwarsa",
  NO_SHOW_USER: "Peserta Tidak Hadir",
  NO_SHOW_MENTOR: "Mentor Tidak Hadir",
  NO_SHOW_BOTH: "Keduanya Tidak Hadir",
  DISPUTED: "Dalam Dispute",
};

const PAYOUT_LABELS = {
  NOT_ELIGIBLE: "Belum Eligible",
  PENDING_VERIFICATION: "Menunggu Verifikasi",
  ELIGIBLE: "Siap Dicairkan",
  IN_BATCH: "Dalam Batch Payout",
  PAID: "Sudah Dibayar",
  VOIDED: "Dibatalkan (Void)",
};

const REFUND_LABELS = {
  NONE: "Tanpa Refund",
  REQUESTED: "Refund Diajukan",
  PROCESSED: "Refund Selesai",
  REJECTED: "Refund Ditolak",
};

export function MentoringStatusBadge({ status, kind = "booking" }) {
  const normalizedKey = String(status || "").replace(/^REFUND:/i, "");
  const isRefundPrefix = /^REFUND:/i.test(String(status || ""));
  const map =
    kind === "payout"
      ? PAYOUT_STYLES
      : kind === "refund"
        ? REFUND_STYLES
        : BOOKING_STYLES;
  const labelMap =
    kind === "payout"
      ? PAYOUT_LABELS
      : kind === "refund"
        ? REFUND_LABELS
        : BOOKING_LABELS;
  const cls = map[normalizedKey] || "bg-slate-100 text-slate-700";
  const label = labelMap[normalizedKey] || normalizedKey || "-";
  return (
    <span
      title={normalizedKey || undefined}
      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${cls}`}
    >
      {isRefundPrefix && kind === "refund" ? label : label}
    </span>
  );
}

export function formatWibDateTime(iso) {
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

export function formatIdr(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}
