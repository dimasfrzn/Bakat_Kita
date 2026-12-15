/**
 * Evaluates whether a JWT payload was issued before the user's logout-all cutoff.
 * Supports both legacy second-precision cutoffs (<= 1e12) and millisecond-precision cutoffs (> 1e12).
 */
export function isTokenRevokedByCutoff(payload, cutoffRaw) {
  const cutoff = Number(cutoffRaw || 0);
  if (!Number.isFinite(cutoff) || cutoff <= 0) return false;

  if (cutoff > 1e12) {
    const tokenIatMs = Number(payload?.iatMs || 0);
    if (Number.isFinite(tokenIatMs) && tokenIatMs > 0) {
      return tokenIatMs < cutoff;
    }
    const tokenIatSec = Number(payload?.iat || 0);
    return tokenIatSec * 1000 <= cutoff;
  }

  const tokenIatSec = Number(payload?.iat || 0);
  return tokenIatSec < cutoff;
}
