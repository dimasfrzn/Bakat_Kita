import { timingSafeEqual } from "crypto";

/**
 * Explicit server-side gate for academic payment simulation mode.
 * Both PAYMENT_MODE=simulation and ALLOW_PAYMENT_SIMULATION=true must be set.
 * Never relies on client-controlled Host headers.
 */
export function isPaymentSimulationEnabled() {
  return (
    String(process.env.PAYMENT_MODE || "").trim().toLowerCase() === "simulation" &&
    String(process.env.ALLOW_PAYMENT_SIMULATION || "").trim().toLowerCase() === "true"
  );
}

/**
 * Fail-closed webhook secret verification using constant-time comparison.
 * Rejects all webhook calls when PAYMENT_WEBHOOK_SECRET is unset or empty.
 */
export function verifyWebhookSecret(request) {
  const configuredSecret = String(process.env.PAYMENT_WEBHOOK_SECRET || "").trim();
  if (!configuredSecret) {
    return {
      ok: false,
      status: 503,
      message: "Endpoint webhook pembayaran dinonaktifkan karena PAYMENT_WEBHOOK_SECRET belum dikonfigurasi.",
    };
  }

  const provided = String(request.headers.get("x-webhook-secret") || "");
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(configuredSecret, "utf8");

  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return {
      ok: false,
      status: 401,
      message: "Signature webhook tidak valid.",
    };
  }

  return { ok: true };
}

/**
 * Returns a validated server-configured application base URL for password reset links.
 * Never derives origin from untrusted request Host headers.
 */
export function getValidatedAppBaseUrl() {
  const raw = String(process.env.NEXT_PUBLIC_APP_URL || "").trim();
  if (raw) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.origin;
      }
    } catch {
      // fall through
    }
    throw new Error("Konfigurasi NEXT_PUBLIC_APP_URL tidak valid.");
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("NEXT_PUBLIC_APP_URL wajib dikonfigurasi di environment production.");
  }

  return "http://localhost:3000";
}
