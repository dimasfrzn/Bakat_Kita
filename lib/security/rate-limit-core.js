import crypto from "node:crypto";

const CLEANUP_INTERVAL_MS = 60_000;
const CLEANUP_BATCH_LIMIT = 200;
let lastCleanupAtMs = 0;
let cleanupInFlight = null;

function isValidIpLiteral(raw) {
  if (typeof raw !== "string") return false;
  const s = raw.trim();
  if (!s || s.length > 64) return false;
  // IPv4 or IPv6 basic character allowlist
  return /^[0-9a-fA-F:.]+$/.test(s);
}

/**
 * Extracts client IP strictly from explicitly configured trusted proxy platforms/hops.
 * Never trusts x-vercel-id / cf-ray / x-forwarded-for / x-real-ip unless TRUSTED_PROXY is explicitly configured.
 */
export function extractTrustedClientIp(request, env = process.env) {
  const headers = request?.headers;
  if (!headers || typeof headers.get !== "function") {
    return "direct-unproxied";
  }

  const trustedMode = String(env.TRUSTED_PROXY || "").trim().toLowerCase();
  if (!trustedMode || trustedMode === "false" || trustedMode === "0") {
    return "direct-unproxied";
  }

  if (trustedMode === "vercel") {
    const vff = headers.get("x-vercel-forwarded-for") || "";
    const first = vff.split(",")[0]?.trim();
    if (isValidIpLiteral(first)) return first;
    const realIp = (headers.get("x-real-ip") || "").trim();
    if (isValidIpLiteral(realIp)) return realIp;
    return "proxy-unknown";
  }

  if (trustedMode === "cloudflare") {
    const cfIp = (headers.get("cf-connecting-ip") || "").trim();
    if (isValidIpLiteral(cfIp)) return cfIp;
    return "proxy-unknown";
  }

  if (trustedMode === "true" || trustedMode === "1") {
    const trustedHopsRaw = Number(env.TRUSTED_PROXY_HOPS || 1);
    const trustedHops =
      Number.isInteger(trustedHopsRaw) && trustedHopsRaw >= 1 && trustedHopsRaw <= 10
        ? trustedHopsRaw
        : 1;
    const xff = headers.get("x-forwarded-for") || "";
    const hops = xff
      .split(",")
      .map((h) => h.trim())
      .filter(isValidIpLiteral);
    // Skip `trustedHops` proxy IPs on the right; the true client IP sits at `hops.length - trustedHops - 1`.
    // Note: Web Request does not include the socket remoteAddress in `hops`.
    const clientIndex = hops.length - trustedHops - 1;
    if (clientIndex >= 0) {
      return hops[clientIndex];
    }
    const realIp = (headers.get("x-real-ip") || "").trim();
    if (isValidIpLiteral(realIp)) return realIp;
    return "proxy-unknown";
  }

  return "direct-unproxied";
}

export function normalizeRateLimitIdentifier(value) {
  return String(value ?? "").trim().toLowerCase();
}

export function getRateLimitSecret(env = process.env) {
  const secret = env.RATE_LIMIT_SECRET || env.AUTH_SECRET || "";
  if (typeof secret !== "string" || secret.length < 16) {
    throw new Error("RATE_LIMIT_SECRET_UNCONFIGURED");
  }
  return secret;
}

export function hashRateLimitIdentifier(scope, identifier, secret) {
  return crypto
    .createHmac("sha256", secret)
    .update(`${String(scope)}:${normalizeRateLimitIdentifier(identifier)}`)
    .digest("hex");
}

function toMysqlUtcDatetime(ms) {
  return new Date(ms).toISOString().slice(0, 19).replace("T", " ");
}

export function computeFixedWindow(windowSeconds, nowMs = Date.now()) {
  const windowMs = Math.max(1, Number(windowSeconds)) * 1000;
  const windowStartMs = Math.floor(nowMs / windowMs) * windowMs;
  const expiresAtMs = windowStartMs + windowMs;
  const retryAfterSeconds = Math.max(1, Math.ceil((expiresAtMs - nowMs) / 1000));
  return {
    windowStartSql: toMysqlUtcDatetime(windowStartMs),
    expiresAtSql: toMysqlUtcDatetime(expiresAtMs),
    retryAfterSeconds,
  };
}

export async function cleanupExpiredRateLimits(executor, batchLimit = CLEANUP_BATCH_LIMIT) {
  const safeLimit = Math.max(1, Math.min(1000, Math.floor(Number(batchLimit) || CLEANUP_BATCH_LIMIT)));
  const [res] = await executor.execute(
    `DELETE FROM rate_limits WHERE expires_at < UTC_TIMESTAMP() LIMIT ${safeLimit}`
  );
  return Number(res?.affectedRows || 0);
}

function scheduleControlledCleanup(executor) {
  const now = Date.now();
  if (cleanupInFlight || now - lastCleanupAtMs < CLEANUP_INTERVAL_MS) return;
  lastCleanupAtMs = now;
  cleanupInFlight = cleanupExpiredRateLimits(executor, CLEANUP_BATCH_LIMIT)
    .catch((err) => {
      console.error("[rate-limit.cleanup] failed", err?.code || err?.name || "Error");
    })
    .finally(() => {
      cleanupInFlight = null;
    });
}

export async function enforceRateLimitWithExecutor({
  executor,
  scope,
  identifier,
  limit,
  windowSeconds,
  nowMs = Date.now(),
  env = process.env,
}) {
  try {
    const secret = getRateLimitSecret(env);
    const identifierHash = hashRateLimitIdentifier(scope, identifier, secret);
    const { windowStartSql, expiresAtSql, retryAfterSeconds } = computeFixedWindow(
      windowSeconds,
      nowMs
    );

    const [res] = await executor.execute(
      `INSERT INTO rate_limits (scope, identifier_hash, window_start, expires_at, request_count)
       VALUES (?, ?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE
         request_count = LAST_INSERT_ID(request_count + 1),
         updated_at = UTC_TIMESTAMP()`,
      [scope, identifierHash, windowStartSql, expiresAtSql]
    );

    const affectedRows = Number(res?.affectedRows || 0);
    const requestCount = affectedRows === 1 ? 1 : Number(res?.insertId || 0);
    if (requestCount <= 0) {
      throw new Error("RATE_LIMIT_READBACK_EMPTY");
    }

    scheduleControlledCleanup(executor);

    if (requestCount > limit) {
      return {
        allowed: false,
        unavailable: false,
        status: 429,
        retryAfterSeconds,
        remaining: 0,
        requestCount,
        message: `Terlalu banyak percobaan. Silakan coba lagi dalam ${retryAfterSeconds} detik.`,
      };
    }

    return {
      allowed: true,
      unavailable: false,
      status: 200,
      retryAfterSeconds,
      remaining: Math.max(0, limit - requestCount),
      requestCount,
    };
  } catch (error) {
    console.error("[rate-limit] fail-closed", error?.code || error?.name || "Error");
    return {
      allowed: false,
      unavailable: true,
      status: 503,
      retryAfterSeconds: 60,
      remaining: 0,
      message: "Layanan pembatasan akses sedang tidak tersedia. Silakan coba beberapa saat lagi.",
    };
  }
}

export function resetCleanupThrottleForTests() {
  lastCleanupAtMs = 0;
  cleanupInFlight = null;
}
