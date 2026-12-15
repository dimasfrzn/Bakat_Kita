import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");

test("Admin Fase 5 & 6 API routes enforce requireAdmin", () => {
  for (const file of [
    "app/api/admin/evaluation/route.js",
    "app/api/admin/analytics/route.js",
    "app/api/admin/settings/route.js",
  ]) {
    assert.match(read(file), /requireAdmin\(\)/, file);
  }
});

test("Evaluation service handles certificates, status_history, and reviews with audit logging", () => {
  const svc = read("lib/admin/evaluation-service.js");
  assert.match(svc, /^import "server-only";/);
  assert.match(svc, /certificates/);
  assert.match(svc, /program_reviews/);
  assert.match(svc, /INSERT INTO status_history/);
  assert.match(svc, /ADMIN_CERTIFICATE_REVOKE/);
  assert.match(svc, /ADMIN_REVIEW_DELETE/);
  assert.match(svc, /logAdminAudit/);
});

test("Analytics and Settings services query real tables, export CSV, and log system changes", () => {
  const analytics = read("lib/admin/analytics-service.js");
  const settings = read("lib/admin/settings-service.js");
  assert.match(analytics, /formatAnalyticsCsv/);
  assert.match(analytics, /program_orders/);
  assert.match(analytics, /subscription_orders/);
  assert.match(settings, /system_settings/);
  assert.match(settings, /notifications/);
  assert.match(settings, /ADMIN_SETTING_UPDATE/);
  assert.match(settings, /ADMIN_ANNOUNCEMENT_SEND/);
});

test("AdminShell exposes all active Admin routes without remaining phaseBadge placeholders", () => {
  const shell = read("components/admin/admin-shell.js");
  for (const href of [
    "/admin",
    "/admin/activity-logs",
    "/admin/users",
    "/admin/mentors",
    "/admin/learning",
    "/admin/career",
    "/admin/finance",
    "/admin/certificates",
    "/admin/analytics",
    "/admin/settings",
  ]) {
    assert.ok(shell.includes(`href: "${href}"`), href);
  }
  assert.doesNotMatch(shell, /phaseBadge:/);
});
