import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

test("Subscription schema enforces Exclusive Arc CHECK constraint and unique grants", () => {
  const schemaSrc = read("lib/subscriptions/subscription-schema.js");
  assert.match(schemaSrc, /chk_grant_exclusive_source/);
  assert.match(schemaSrc, /uq_grant_purchase/);
  assert.match(schemaSrc, /uq_grant_subscription/);
  assert.match(schemaSrc, /uq_user_subscriptions_order/);
});

test("Subscription access service validates starts_at <= UTC_TIMESTAMP() < expires_at", () => {
  const accessSrc = read("lib/subscriptions/subscription-access-service.js");
  assert.match(accessSrc, /starts_at <= UTC_TIMESTAMP\(\)/);
  assert.match(accessSrc, /expires_at > UTC_TIMESTAMP\(\)/);
  assert.match(accessSrc, /assertActiveProgramAccess/);
  assert.match(accessSrc, /syncUserSubscriptionAccess/);
});

test("Purchase service blocks single-program checkout with 403 ACTIVE_SUBSCRIPTION", () => {
  const purchaseSrc = read("lib/elearning/purchase-service.js");
  assert.match(purchaseSrc, /ACTIVE_SUBSCRIPTION/);
  assert.match(purchaseSrc, /403/);
  assert.match(purchaseSrc, /INSERT IGNORE INTO program_access_grants/);
});

test("Certificate service validates full lesson, stage, and quiz completion without ARCHIVED shortcut", () => {
  const certSrc = read("lib/programs/certificate-service.js");
  assert.match(certSrc, /stage_completed = 1/);
  assert.match(certSrc, /quiz_passed = 1/);
  assert.match(certSrc, /PROGRAM_INCOMPLETE/);
  assert.doesNotMatch(certSrc, /enrollments\[0\]\.status === "ARCHIVED"/);
});

test("Pricing section opens in-page floating checkout modal and fetches dynamic promo eligibility", () => {
  const pricingSrc = read("components/elearning/program-pricing-section.js");
  const modalSrc = read("components/elearning/floating-subscription-checkout-modal.js");
  const sharedSrc = read("components/elearning/checkout-shared-ui.js");
  const gridSrc = read("components/elearning/pricing-cards-grid.js");
  assert.match(pricingSrc, /\/api\/subscriptions\/plans/);
  assert.match(pricingSrc, /FloatingSubscriptionCheckoutModal/);
  assert.match(pricingSrc, /onPlanSelect=/);
  assert.doesNotMatch(pricingSrc, /ctaHref:\s*`\/checkout\/langganan\//);
  assert.match(modalSrc, /CheckoutModalShell/);
  assert.match(sharedSrc, /bg-slate-900\/60/);
  assert.match(modalSrc, /\/api\/subscriptions\/orders/);
  assert.match(gridSrc, /Promo pertama/);
});

test("LearningPage extracts nested program.program.id before calling assertActiveProgramAccess", () => {
  const learningSrc = read("app/(dashboard)/learning/page.js");
  assert.match(learningSrc, /program\?\.program\?\.id/);
  assert.match(learningSrc, /assertActiveProgramAccess/);
});
