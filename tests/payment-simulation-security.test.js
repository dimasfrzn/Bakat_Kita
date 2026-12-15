import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  isPaymentSimulationEnabled,
  verifyWebhookSecret,
  getValidatedAppBaseUrl,
} from "../lib/payments/payment-security.js";

function read(relPath) {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

test("isPaymentSimulationEnabled requires BOTH PAYMENT_MODE=simulation and ALLOW_PAYMENT_SIMULATION=true", () => {
  const prevMode = process.env.PAYMENT_MODE;
  const prevAllow = process.env.ALLOW_PAYMENT_SIMULATION;
  try {
    delete process.env.PAYMENT_MODE;
    delete process.env.ALLOW_PAYMENT_SIMULATION;
    assert.equal(isPaymentSimulationEnabled(), false);

    process.env.PAYMENT_MODE = "simulation";
    process.env.ALLOW_PAYMENT_SIMULATION = "false";
    assert.equal(isPaymentSimulationEnabled(), false);

    process.env.PAYMENT_MODE = "gateway";
    process.env.ALLOW_PAYMENT_SIMULATION = "true";
    assert.equal(isPaymentSimulationEnabled(), false);

    process.env.PAYMENT_MODE = "simulation";
    process.env.ALLOW_PAYMENT_SIMULATION = "true";
    assert.equal(isPaymentSimulationEnabled(), true);
  } finally {
    if (prevMode === undefined) delete process.env.PAYMENT_MODE;
    else process.env.PAYMENT_MODE = prevMode;
    if (prevAllow === undefined) delete process.env.ALLOW_PAYMENT_SIMULATION;
    else process.env.ALLOW_PAYMENT_SIMULATION = prevAllow;
  }
});

test("verifyWebhookSecret fails closed when PAYMENT_WEBHOOK_SECRET is unset and enforces constant-time match", () => {
  const prevSecret = process.env.PAYMENT_WEBHOOK_SECRET;
  const makeReq = (secret) => ({
    headers: {
      get(name) {
        return name.toLowerCase() === "x-webhook-secret" ? secret : null;
      },
    },
  });

  try {
    delete process.env.PAYMENT_WEBHOOK_SECRET;
    const missingRes = verifyWebhookSecret(makeReq("anything"));
    assert.equal(missingRes.ok, false);
    assert.equal(missingRes.status, 503);

    process.env.PAYMENT_WEBHOOK_SECRET = "super-secret-webhook-key";
    const badRes = verifyWebhookSecret(makeReq("wrong-secret"));
    assert.equal(badRes.ok, false);
    assert.equal(badRes.status, 401);

    const goodRes = verifyWebhookSecret(makeReq("super-secret-webhook-key"));
    assert.equal(goodRes.ok, true);
  } finally {
    if (prevSecret === undefined) delete process.env.PAYMENT_WEBHOOK_SECRET;
    else process.env.PAYMENT_WEBHOOK_SECRET = prevSecret;
  }
});

test("POST /api/payments is disabled (410) and simulation endpoints enforce server-side gate & USER role", () => {
  const paymentsRoute = read("app/api/payments/route.js");
  assert.match(paymentsRoute, /status:\s*410/);
  assert.doesNotMatch(paymentsRoute, /confirmProgramPayment/);

  const simRoutes = [
    "app/api/payments/simulate/route.js",
    "app/api/subscriptions/payments/simulate/route.js",
    "app/api/review-cv/payments/simulate/route.js",
  ];
  for (const route of simRoutes) {
    const src = read(route);
    assert.match(src, /isPaymentSimulationEnabled\(\)/, `${route} must use isPaymentSimulationEnabled()`);
    assert.doesNotMatch(src, /headers\.get\(["']host["']\)/i, `${route} must not trust Host header`);
    assert.match(src, /auth\.user\.role\s*!==\s*["']USER["']/, `${route} must restrict simulation to USER role`);
  }
});

test("Webhook routes fail closed using verifyWebhookSecret", () => {
  for (const route of [
    "app/api/payments/webhook/route.js",
    "app/api/subscriptions/payments/webhook/route.js",
  ]) {
    const src = read(route);
    assert.match(src, /verifyWebhookSecret\(request\)/);
    assert.doesNotMatch(src, /if\s*\(\s*configuredSecret\s*\)/);
  }
});

test("Payment services enforce FOR UPDATE locking, ownership, nominal, expiry, terminal status, and idempotency", () => {
  const purchaseSrc = read("lib/elearning/purchase-service.js");
  assert.match(purchaseSrc, /FROM program_orders[\s\S]*FOR UPDATE/);
  assert.match(purchaseSrc, /FROM coupons[\s\S]*FOR UPDATE/);
  assert.match(purchaseSrc, /expectedUserId !== null && order\.user_id !== BigInt\(expectedUserId\)/);
  assert.match(purchaseSrc, /Number\(amountIdr\) !== Number\(order\.total_idr\)/);
  assert.match(purchaseSrc, /order\.status === "CANCELLED" \|\| order\.status === "EXPIRED"/);
  assert.match(purchaseSrc, /if \(order\.status === "PAID"\)[\s\S]*alreadyProcessed:\s*true/);

  const subSrc = read("lib/subscriptions/subscription-service.js");
  assert.match(subSrc, /FROM subscription_orders[\s\S]*FOR UPDATE/);
  assert.match(subSrc, /expectedUserId !== null && Number\(order\.user_id\) !== Number\(expectedUserId\)/);
  assert.match(subSrc, /Number\(amountIdr\) !== Number\(order\.total_idr\)/);
  assert.match(subSrc, /\["CANCELLED", "EXPIRED", "FAILED"\]\.includes\(order\.status\)/);

  const cvSrc = read("lib/review-cv/cv-subscription-service.js");
  assert.match(cvSrc, /FROM cv_review_orders[\s\S]*FOR UPDATE/);
  assert.match(cvSrc, /Number\(order\.user_id\) !== Number\(actorUserId\)/);
  assert.match(cvSrc, /Number\(order\.is_expired_utc\) === 1/);
  assert.match(cvSrc, /Number\(amountIdr\) !== Number\(order\.total_idr\)/);
  assert.match(cvSrc, /order\.status === "PAID"[\s\S]*alreadyPaid:\s*true/);
});

test("Non-payment P0: /api/db-check requires ADMIN, next.config.mjs has security headers, reset uses NEXT_PUBLIC_APP_URL", () => {
  const dbCheck = read("app/api/db-check/route.js");
  assert.match(dbCheck, /requireAdmin\(\)/);

  const nextConfig = read("next.config.mjs");
  assert.match(nextConfig, /X-Content-Type-Options/);
  assert.match(nextConfig, /X-Frame-Options/);
  assert.match(nextConfig, /Referrer-Policy/);

  const forgotRoute = read("app/api/auth/forgot-password/route.js");
  assert.doesNotMatch(forgotRoute, /new URL\(request\.url\)\.origin/);

  const prevUrl = process.env.NEXT_PUBLIC_APP_URL;
  try {
    process.env.NEXT_PUBLIC_APP_URL = "https://bakatkita.ac.id/path";
    assert.equal(getValidatedAppBaseUrl(), "https://bakatkita.ac.id");
  } finally {
    if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
    else process.env.NEXT_PUBLIC_APP_URL = prevUrl;
  }
});
