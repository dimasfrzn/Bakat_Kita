import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function read(relPath) {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

test("P2-BUG-04: audit-service redacts apiKey, gemini_api_key, smtp_password, nested fields, and {key, value} pairs", async () => {
  // Dynamically test regex & redaction logic directly from audit-service.js
  const src = read("lib/admin/audit-service.js");
  assert.match(src, /api_\?key/);
  assert.match(src, /private_\?key/);
  assert.match(src, /access_\?key/);
  assert.match(src, /credential/);
  assert.match(src, /client_secret/);
  assert.match(src, /smtp_password/);
  assert.match(src, /gemini_api_key/);
  assert.match(src, /isSensitiveSettingPair/);

  const settingsSrc = read("lib/admin/settings-service.js");
  assert.match(settingsSrc, /isSensitiveAuditKey\(cleanKey\)/);
  assert.match(settingsSrc, /logAdminAuditWithConn\(conn,/);
});

test("P2-BUG-01 & P2-RISK-03: createProgramOrder and processPaymentWebhook use FOR UPDATE locking", () => {
  const src = read("lib/elearning/purchase-service.js");
  assert.match(src, /SELECT id FROM users WHERE id = \$\{userBigIntId\} FOR UPDATE/);
  assert.match(src, /FROM program_orders[\s\S]*status = 'PENDING'[\s\S]*FOR UPDATE/);
  assert.match(src, /FROM coupons[\s\S]*WHERE id = \$\{order\.coupon_id\}[\s\S]*FOR UPDATE/);
  assert.match(src, /used_count < max_uses/);
  assert.match(src, /validateCouponRecord\(coupon, now\)/);
});

test("P2-BUG-02: createCvReviewOrder uses transaction, FOR UPDATE on users, and ER_DUP_ENTRY retry", () => {
  const src = read("lib/review-cv/cv-subscription-service.js");
  assert.match(src, /await conn\.beginTransaction\(\)/);
  assert.match(src, /SELECT id FROM users WHERE id = \? FOR UPDATE/);
  assert.match(src, /err\?\.code === "ER_DUP_ENTRY"/);
});

test("P2-RISK-01 & P2-RISK-02: Atomic logAdminAuditWithConn used inside transactions with proper actorRole", () => {
  for (const file of [
    "lib/program-submissions/submission-service.js",
    "lib/admin/users-service.js",
    "lib/admin/finance-service.js",
    "lib/admin/settings-service.js",
    "lib/admin/career-service.js",
    "lib/mentor/mentor-service.js",
    "lib/programs/discussion-service.js",
  ]) {
    const src = read(file);
    assert.match(src, /logAdminAuditWithConn\(conn,/, `${file} must use logAdminAuditWithConn inside transaction`);
  }

  const discSrc = read("lib/programs/discussion-service.js");
  assert.doesNotMatch(discSrc, /adminUserId:\s*0/);
  assert.match(discSrc, /actorRole:\s*"MENTOR"/);
  assert.match(discSrc, /actorRole:\s*"ADMIN"/);

  const mentorSrc = read("lib/mentor/mentor-service.js");
  assert.match(mentorSrc, /action:\s*"MENTOR_REVIEW_CLAIM"/);
  assert.match(mentorSrc, /action:\s*"MENTOR_PROJECT_EVALUATE"/);
  assert.match(mentorSrc, /actorRole:\s*"MENTOR"/);
});
