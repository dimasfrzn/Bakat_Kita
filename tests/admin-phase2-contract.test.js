import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");

test("Admin users API routes enforce requireAdmin", () => {
  const listApi = read("app/api/admin/users/route.js");
  const detailApi = read("app/api/admin/users/[id]/route.js");
  assert.match(listApi, /requireAdmin\(\)/);
  assert.match(detailApi, /requireAdmin\(\)/);
});

test("Admin users service protects self-demotion, last admin, password strength, and logs audit trail", () => {
  const svc = read("lib/admin/users-service.js");
  assert.match(svc, /^import "server-only";/);
  assert.match(svc, /min\(12,/);
  assert.match(svc, /actorNum === targetId/);
  assert.match(svc, /Minimal harus ada satu akun Admin aktif/);
  assert.match(svc, /INSERT INTO status_history/);
  assert.match(svc, /logAdminAudit/);
  assert.match(svc, /ADMIN_USER_CREATE/);
  assert.match(svc, /ADMIN_USER_UPDATE/);
});

test("AdminShell exposes active Fase 2 routes /admin/users and /admin/mentors", () => {
  const shell = read("components/admin/admin-shell.js");
  assert.match(shell, /href:\s*"\/admin\/users"/);
  assert.match(shell, /href:\s*"\/admin\/mentors"/);
});

test("AdminMentorsView focuses strictly on administrative verification without grading/rubrics", () => {
  const mentorsView = read("components/admin/admin-mentors-view.js");
  assert.match(mentorsView, /verificationStatus/);
  assert.doesNotMatch(mentorsView, /rubric|review_scores|submissions/i);
});
