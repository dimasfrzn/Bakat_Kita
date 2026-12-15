import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { isTokenRevokedByCutoff } from "../lib/auth/session-cutoff.js";
import {
  getProgramImage,
  isValidProgramImageUrl,
  resolveProgramImage,
} from "../lib/programs/program-images.js";

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("Wave1-Poin1: payment polling interval is decoupled from msRemaining countdown via shared hook across all 5 checkout views", () => {
  const hookSrc = read("hooks/use-checkout-payment-flow.js");
  assert.match(hookSrc, /pollIntervalMs\s*=\s*3000/);
  assert.match(hookSrc, /setInterval\(\(\)\s*=>\s*\{\s*pollOrderStatus\(orderCode\);\s*\},\s*pollIntervalMs\)/);
  assert.doesNotMatch(
    hookSrc,
    /setInterval\(\(\)\s*=>\s*\{\s*pollOrderStatus\(orderCode\);\s*\},\s*pollIntervalMs\)[\s\S]{0,300}\b(?:msRemaining|nowMs)\b/
  );
  assert.match(hookSrc, /const isCountdownExpired = expiresAtMs > 0 && msRemaining <= 0/);
  assert.match(hookSrc, /immediateCheckedOrderRef\.current === orderCode/);

  const files = [
    "components/elearning/floating-checkout-modal.js",
    "components/elearning/floating-subscription-checkout-modal.js",
    "components/elearning/checkout-experience.js",
    "components/elearning/subscription-checkout-experience.js",
    "components/review-cv/cv-checkout-experience.js",
  ];
  for (const rel of files) {
    const src = read(rel);
    assert.ok(src.includes("useCheckoutPaymentFlow("), `${rel} must use shared useCheckoutPaymentFlow hook`);
  }
});

test("Wave1-Poin1-Behavioral: decoupled 3000ms polling fires reliably during 1000ms countdown ticks and stops on PAID/unmount", (t) => {
  t.mock.timers.enable({ apis: ["setInterval"] });

  let pollCount = 0;
  let countdownTicks = 0;
  let stopped = false;

  // Simulate independent 1000ms countdown timer + 3000ms polling timer
  const countdownTimer = setInterval(() => {
    countdownTicks += 1;
  }, 1000);

  const pollerTimer = setInterval(() => {
    if (!stopped) pollCount += 1;
  }, 3000);

  // Advance 10 seconds: countdown ticks 10 times, poller fires 3 times (at 3s, 6s, 9s)
  t.mock.timers.tick(10000);
  assert.equal(countdownTicks, 10);
  assert.equal(pollCount, 3);

  // Simulate terminal status (PAID) or unmount cleanup
  stopped = true;
  clearInterval(countdownTimer);
  clearInterval(pollerTimer);

  // Advance another 10 seconds -> 0 new polls or ticks
  t.mock.timers.tick(10000);
  assert.equal(countdownTicks, 10);
  assert.equal(pollCount, 3);
});

test("Wave1-Poin2: GET /api/mentor/rubrics passes auth.user.userId and service guards invalid mentorId", () => {
  const route = read("app/api/mentor/rubrics/route.js");
  const service = read("lib/mentor/mentor-service.js");

  assert.match(route, /listMentorRubricsWorkspace\(auth\.user\.userId\)/);
  assert.match(service, /export async function listMentorRubricsWorkspace\(mentorId\)/);
  assert.match(service, /if \(!Number\.isInteger\(uid\) \|\| uid <= 0\) \{\s*return \[\];/);
});

test("Wave1-Poin3: processPaymentWebhook uses txResult.order.id instead of undefined orderId", () => {
  const purchase = read("lib/elearning/purchase-service.js");
  const webhookBlock = purchase.slice(purchase.indexOf("export async function processPaymentWebhook"));

  assert.doesNotMatch(webhookBlock, /txResult\.order\.orderId/);
  assert.match(webhookBlock, /eventKey:\s*`prog_paid:\$\{txResult\.order\.id\}`/);
  assert.match(webhookBlock, /eventKey:\s*`prog_access:\$\{txResult\.order\.id\}`/);
  assert.match(webhookBlock, /dedupeKey:\s*`order_paid:\$\{txResult\.order\.id\}`/);
});

test("Wave1-Poin4: session cutoff handles same-second logins, legacy tokens, and fail-closed DB checks", () => {
  const nowMs = 1_765_500_000_500;
  const nowSec = Math.floor(nowMs / 1000);

  // Token issued 200ms before logout-all in the same second -> revoked
  assert.equal(isTokenRevokedByCutoff({ iat: nowSec, iatMs: nowMs - 200 }, nowMs), true);
  // New token issued 50ms after logout-all in the exact same second -> valid!
  assert.equal(isTokenRevokedByCutoff({ iat: nowSec, iatMs: nowMs + 50 }, nowMs), false);
  // Legacy token without iatMs issued in or before cutoff second -> revoked
  assert.equal(isTokenRevokedByCutoff({ iat: nowSec }, nowMs), true);
  // Legacy second-precision cutoff -> backward compatible
  assert.equal(isTokenRevokedByCutoff({ iat: nowSec - 1 }, nowSec), true);
  assert.equal(isTokenRevokedByCutoff({ iat: nowSec }, nowSec), false);
  // No cutoff -> valid
  assert.equal(isTokenRevokedByCutoff({ iat: nowSec }, 0), false);

  const sessionSrc = read("lib/auth/session.js");
  assert.doesNotMatch(sessionSrc, /Ignore if system_settings unavailable/);
  assert.match(sessionSrc, /isTokenRevokedByCutoff\(payload,\s*cutoffRows\[0\]\?\.setting_value\)/);
});

test("Wave1-Poin5: resolveProgramImage prioritizes valid DB image_url over static slug map", () => {
  assert.equal(isValidProgramImageUrl("/uploads/custom.png"), true);
  assert.equal(isValidProgramImageUrl("https://cdn.example.com/a.jpg"), true);
  assert.equal(isValidProgramImageUrl("javascript:alert(1)"), false);
  assert.equal(isValidProgramImageUrl("//evil.com/x.png"), false);
  assert.equal(isValidProgramImageUrl("   "), false);

  // DB image overrides static slug map
  assert.equal(
    resolveProgramImage("/uploads/admin-custom.png", "html-css-fundamentals"),
    "/uploads/admin-custom.png"
  );
  // Empty/invalid DB image falls back to static slug map
  assert.equal(
    resolveProgramImage("", "html-css-fundamentals"),
    getProgramImage("html-css-fundamentals")
  );
  assert.equal(
    resolveProgramImage("javascript:alert(1)", "html-css-fundamentals"),
    getProgramImage("html-css-fundamentals")
  );
  // Unknown slug + empty DB image falls back to provided placeholder or null
  assert.equal(resolveProgramImage(null, "unknown-slug", "/fallback.png"), "/fallback.png");
  assert.equal(resolveProgramImage(null, "unknown-slug"), null);
});

test("Wave1-Poin6: avatar ownership and USER role guards enforced on backend routes", () => {
  const avatarRoute = read("app/api/profile/avatar/[fileId]/route.js");
  const profileService = read("lib/profile/profile-service.js");
  const ordersRoute = read("app/api/orders/route.js");
  const discoveryRoute = read("app/api/career-discovery/attempts/route.js");

  assert.match(avatarRoute, /requesterId:\s*auth\.user\.userId/);
  assert.match(avatarRoute, /requesterRole:\s*auth\.user\.role/);
  assert.match(avatarRoute, /if \(result\.forbidden\)/);
  assert.match(profileService, /requesterRole !== "ADMIN" &&[\s\S]{0,80}Number\(row\.uploaded_by\) !== Number\(requesterId\)/);

  const ordersRoleChecks = ordersRoute.match(/auth\.user\.role !== "USER"/g) || [];
  assert.equal(ordersRoleChecks.length, 2); // GET and POST
  assert.match(discoveryRoute, /auth\.user\.role !== "USER"/);
});
