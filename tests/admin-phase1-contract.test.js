import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");

test("requireAdmin enforces 403 for non-ADMIN roles", () => {
  const src = read("lib/auth/require-admin.js");
  assert.match(src, /requireUser\(\)/);
  assert.match(src, /auth\.user\.role !== "ADMIN"/);
  assert.match(src, /status:\s*403/);
});

test("AdminLayout protects /admin/** for unauthenticated and non-ADMIN users", () => {
  const layout = read("app/admin/layout.js");
  assert.match(layout, /redirect\("\/login\?next=%2Fadmin"\)/);
  assert.match(layout, /auth\.user\.role !== "ADMIN"/);
  assert.match(layout, /auth\.user\.role === "MENTOR" \? "\/mentor" : "\/dashboard"/);
  assert.match(layout, /<AdminShell adminUser=\{adminUser\}>/);
});

test("Admin audit service is append-only and redacts sensitive keys", () => {
  const audit = read("lib/admin/audit-service.js");
  assert.match(audit, /^import "server-only";/);
  assert.match(audit, /INSERT INTO audit_logs/);
  assert.doesNotMatch(audit, /\b(UPDATE|DELETE)\s+(FROM\s+)?audit_logs\b/i);
  assert.match(audit, /\[REDACTED\]/);
  assert.match(audit, /password\|secret\|token/i);
});

test("Admin API routes enforce requireAdmin and overview queries actual tables", () => {
  const overviewApi = read("app/api/admin/overview/route.js");
  const auditApi = read("app/api/admin/audit-logs/route.js");
  const overviewSvc = read("lib/admin/overview-service.js");

  assert.match(overviewApi, /requireAdmin\(\)/);
  assert.match(auditApi, /requireAdmin\(\)/);
  assert.match(auditApi, /formatAuditLogsCsv/);

  for (const table of ["users", "programs", "program_orders", "subscription_orders", "user_subscriptions", "certificates", "listAdminAuditLogs"]) {
    assert.ok(overviewSvc.includes(table), `overview-service uses ${table}`);
  }
});

test("Auth login and logout record ADMIN_LOGIN and ADMIN_LOGOUT to audit_logs", () => {
  const loginRoute = read("app/api/auth/login/route.js");
  const logoutRoute = read("app/api/auth/demo-logout/route.js");
  assert.match(loginRoute, /action:\s*"ADMIN_LOGIN"/);
  assert.match(logoutRoute, /action:\s*"ADMIN_LOGOUT"/);
});

test("AdminShell reuses ProfileAvatarDropdown and exposes Fase 1 routes", () => {
  const shell = read("components/admin/admin-shell.js");
  assert.match(shell, /ProfileAvatarDropdown/);
  assert.match(shell, /href:\s*"\/admin"/);
  assert.match(shell, /href:\s*"\/admin\/activity-logs"/);
});
