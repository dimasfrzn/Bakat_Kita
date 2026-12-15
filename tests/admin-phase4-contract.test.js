import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");

test("Admin finance API enforces requireAdmin", () => {
  const src = read("app/api/admin/finance/route.js");
  assert.match(src, /requireAdmin\(\)/);
});

test("Finance service handles orders, plans, coupons, reconciliation without mutating PAID status", () => {
  const svc = read("lib/admin/finance-service.js");
  assert.match(svc, /^import "server-only";/);
  for (const table of ["program_orders", "subscription_plans", "subscription_orders", "user_subscriptions", "coupons"]) {
    assert.ok(svc.includes(table), table);
  }
  assert.match(svc, /syncUserSubscriptionAccess/);
  assert.match(svc, /ADMIN_PAYMENT_RECONCILE/);
  assert.doesNotMatch(svc, /UPDATE\s+(program_orders|subscription_orders)\s+SET\s+status/i);
  assert.match(svc, /logAdminAudit/);
});

test("AdminFinanceView keeps Review CV AI separated and AdminShell exposes /admin/finance", () => {
  const view = read("components/admin/admin-finance-view.js");
  const shell = read("components/admin/admin-shell.js");
  assert.match(view, /Langganan Review CV AI/);
  assert.match(view, /terpisah dari/i);
  assert.match(shell, /href:\s*"\/admin\/finance"/);
});
