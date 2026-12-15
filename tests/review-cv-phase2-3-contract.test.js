import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");

test("Review CV API routes enforce requireUser", () => {
  for (const file of [
    "app/api/review-cv/status/route.js",
    "app/api/review-cv/orders/route.js",
    "app/api/review-cv/orders/[orderCode]/route.js",
    "app/api/review-cv/payments/simulate/route.js",
    "app/api/review-cv/analyze/route.js",
  ]) {
    assert.match(read(file), /requireUser\(\)/, file);
  }
});

test("Review CV subscription service uses separate cv_review_* tables", () => {
  const svc = read("lib/review-cv/cv-subscription-service.js");
  assert.match(svc, /^import "server-only";/);
  for (const table of ["cv_review_plans", "cv_review_orders", "cv_review_subscriptions"]) {
    assert.ok(svc.includes(table), table);
  }
  assert.doesNotMatch(svc, /\buser_subscriptions\b|\bsubscription_orders\b/);
});

test("CV analyzer validates PDF/DOCX magic bytes, uses GEMINI_API_KEY, and deducts quota atomically", () => {
  const svc = read("lib/review-cv/cv-analyzer-service.js");
  assert.match(svc, /^import "server-only";/);
  assert.match(svc, /%PDF-/);
  assert.match(svc, /GEMINI_API_KEY/);
  assert.match(svc, /GEMINI_MODEL/);
  assert.match(svc, /FOR UPDATE/);
  assert.match(svc, /quota_used = quota_used \+ 1/);
  assert.match(svc, /INSERT INTO cv_reviews/);
});

test("Review CV landing page opens floating checkout modal and wires workspace routes", () => {
  const landing = read("components/review-cv/review-cv-landing-view.js");
  const modal = read("components/elearning/floating-subscription-checkout-modal.js");
  assert.match(landing, /FloatingSubscriptionCheckoutModal/);
  assert.match(landing, /mode="cv-review"/);
  assert.doesNotMatch(landing, /router\.push\(`\/checkout\/review-cv\//);
  assert.match(modal, /\/api\/review-cv\/orders/);
  assert.match(landing, /\/review-cv-ai\/workspace/);
});
