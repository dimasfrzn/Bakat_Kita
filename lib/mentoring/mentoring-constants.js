export const MENTORING_BOOKING_STATUSES = Object.freeze([
  "PENDING_PAYMENT",
  "CONFIRMED",
  "IN_SESSION",
  "COMPLETED",
  "CANCELLED_BY_USER",
  "CANCELLED_BY_ADMIN",
  "PAYMENT_FAILED",
  "EXPIRED_UNPAID",
  "NO_SHOW_USER",
  "NO_SHOW_MENTOR",
  "NO_SHOW_BOTH",
  "DISPUTED",
]);

export const MENTORING_PAYMENT_STATUSES = Object.freeze([
  "PENDING",
  "PAID",
  "EXPIRED",
  "FAILED",
  "CANCELLED",
]);

export const MENTORING_REFUND_STATUSES = Object.freeze([
  "NONE",
  "REQUESTED",
  "PROCESSED",
  "REJECTED",
]);

export const MENTORING_PAYOUT_STATUSES = Object.freeze([
  "NOT_ELIGIBLE",
  "PENDING_VERIFICATION",
  "ELIGIBLE",
  "IN_BATCH",
  "PAID",
  "VOIDED",
]);

export const MENTORING_CONTEXT_TYPES = Object.freeze([
  "NONE",
  "LMS_PROJECT",
  "CAREER_DISCOVERY",
  "CV_REVIEW",
]);

export const MENTORING_OVERRIDE_MODES = Object.freeze([
  "CLOSED",
  "CUSTOM_WINDOWS",
]);

export const SLOT_BLOCKING_CONFIRMED_STATUSES = Object.freeze([
  "CONFIRMED",
  "IN_SESSION",
]);

export const PAYOUT_BATCH_ELIGIBLE_BOOKING_STATUSES = Object.freeze([
  "COMPLETED",
  "NO_SHOW_USER",
]);

export const MENTORING_GRACE_MINUTES = 15;
export const MENTORING_CANCEL_DEADLINE_HOURS = 6;
export const MENTORING_DISPUTE_WINDOW_HOURS = 48;
export const MENTORING_ORDER_TTL_MINUTES = 15;

export class MentoringError extends Error {
  constructor(statusCode, code, message, details = null) {
    super(message);
    this.name = "MentoringError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function parsePositiveInt(value, code = "INVALID_ID", label = "ID") {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new MentoringError(400, code, `${label} tidak valid.`);
  }
  return num;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

export function assertValidDateWib(dateStr) {
  const value = String(dateStr || "").trim();
  if (!DATE_RE.test(value)) {
    throw new MentoringError(400, "INVALID_DATE", "Format tanggal harus YYYY-MM-DD.");
  }
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() + 1 !== m ||
    dt.getUTCDate() !== d
  ) {
    throw new MentoringError(400, "INVALID_DATE", "Tanggal tidak valid.");
  }
  return value;
}

export function parseTimeToMinutes(timeStr) {
  const value = String(timeStr || "").trim();
  const match = TIME_RE.exec(value);
  if (!match) {
    throw new MentoringError(
      400,
      "INVALID_TIME",
      `Format jam tidak valid (${value || "kosong"}). Gunakan HH:MM atau HH:MM:SS.`
    );
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 60 + minutes;
}

export function normalizeTimeString(timeStr) {
  const totalMinutes = parseTimeToMinutes(timeStr);
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");
  return `${hh}:${mm}:00`;
}

export function minutesToTimeShort(totalMinutes) {
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function wibDateTimeToUtcDate(dateWib, timeStr) {
  const validDate = assertValidDateWib(dateWib);
  const normalizedTime = normalizeTimeString(timeStr);
  return new Date(`${validDate}T${normalizedTime}+07:00`);
}

export function utcDateToMysqlDatetime(date) {
  const dt = date instanceof Date ? date : new Date(date);
  return dt.toISOString().slice(0, 19).replace("T", " ");
}

export function getWibDayOfWeek(dateWib) {
  const validDate = assertValidDateWib(dateWib);
  const dt = new Date(`${validDate}T12:00:00+07:00`);
  // Shift by +7h to read UTC day matching WIB
  const wib = new Date(dt.getTime() + 7 * 60 * 60 * 1000);
  return wib.getUTCDay();
}

export function validateNonOverlappingWindows(windows) {
  if (!Array.isArray(windows)) {
    throw new MentoringError(400, "INVALID_WINDOWS", "Daftar rentang waktu harus berupa array.");
  }
  const normalized = windows.map((w) => {
    const startMinutes = parseTimeToMinutes(w?.startTimeWib ?? w?.start_time_wib);
    const endMinutes = parseTimeToMinutes(w?.endTimeWib ?? w?.end_time_wib);
    if (startMinutes >= endMinutes) {
      throw new MentoringError(
        400,
        "INVALID_TIME_WINDOW",
        "Jam mulai harus lebih awal daripada jam selesai."
      );
    }
    return {
      startMinutes,
      endMinutes,
      startTimeWib: normalizeTimeString(w?.startTimeWib ?? w?.start_time_wib),
      endTimeWib: normalizeTimeString(w?.endTimeWib ?? w?.end_time_wib),
    };
  });

  normalized.sort((a, b) => a.startMinutes - b.startMinutes || a.endMinutes - b.endMinutes);
  for (let i = 1; i < normalized.length; i += 1) {
    if (normalized[i].startMinutes < normalized[i - 1].endMinutes) {
      throw new MentoringError(
        400,
        "OVERLAPPING_TIME_WINDOWS",
        "Rentang waktu ketersediaan pada hari/tanggal yang sama tidak boleh saling bertumpuk."
      );
    }
  }
  return normalized;
}
