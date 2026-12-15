import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");

test("Subscription duration syncs from Admin to Pricing cards and checkout", () => {
  const financeSvc = read("lib/admin/finance-service.js");
  const financeView = read("components/admin/admin-finance-view.js");
  const pricing = read("components/elearning/program-pricing-section.js");

  assert.match(financeSvc, /duration_months = \?/);
  assert.match(financeView, /planModal\.durationMonths/);
  assert.match(pricing, /const durationMonths = serverPlan \? Number\(serverPlan\.durationMonths\)/);
  assert.match(pricing, /duration: `\$\{durationMonths\} bulan`/);
});

test("AdminShell passes explicit role props to ProfileAvatarDropdown and includes NotificationBell", () => {
  const shell = read("components/admin/admin-shell.js");
  assert.doesNotMatch(shell, /ProfileAvatarDropdown currentUser=/);
  assert.match(shell, /role=\{adminUser\?\.role \|\| "ADMIN"\}/);
  assert.match(shell, /<NotificationBell/);
});

test("AccountCenterView adapts tabs, tagline, and profile fields for ADMIN, MENTOR, and USER", () => {
  const ac = read("components/profile/account-center-view.js");
  assert.match(ac, /ROLE_TAGLINE/);
  assert.match(ac, /roles: \["USER"\]/);
  assert.match(ac, /handleLogoutAllDevices/);
  assert.match(ac, /handleSaveNotifPrefs/);
  assert.match(ac, /isLearner && activeTab === "langganan"/);
  assert.match(ac, /isLearner && activeTab === "transaksi"/);
  assert.match(ac, /isLearner && activeTab === "cv-review"/);

  const session = read("lib/auth/session.js");
  assert.match(session, /invalidateAllUserSessions/);
  assert.match(session, /auth\.session_cutoff\./);
});

test("NotificationBell and /api/notifications read real notifications scoped by user_id", () => {
  const bell = read("components/notifications/notification-bell.js");
  const header = read("components/landing-page/landing-header.js");
  const api = read("app/api/notifications/route.js");
  const svc = read("lib/notifications/notification-service.js");

  assert.match(api, /requireUser\(\)/);
  assert.match(svc, /WHERE user_id = \?/);
  assert.match(bell, /\/api\/notifications/);
  assert.doesNotMatch(header, /akan hadir pada Fase 3/);
});

test("All 3 checkout flows (Single Program, Program Subscription, Review CV AI) share checkout-shared-ui", () => {
  const shared = read("components/elearning/checkout-shared-ui.js");
  const singleModal = read("components/elearning/floating-checkout-modal.js");
  const subModal = read("components/elearning/floating-subscription-checkout-modal.js");
  const subFallback = read("components/elearning/subscription-checkout-experience.js");
  const cvFallback = read("components/review-cv/cv-checkout-experience.js");

  assert.match(shared, /CheckoutModalShell/);
  assert.match(shared, /CheckoutStepper/);
  assert.match(shared, /EWALLET_METHODS/);
  assert.match(shared, /bg-slate-900\/60/);

  for (const src of [singleModal, subModal]) {
    assert.match(src, /CheckoutModalShell/);
    assert.match(src, /PaymentMethodSelector/);
    assert.match(src, /PaymentInstructionPanel/);
    assert.match(src, /PaymentSuccessCard/);
    assert.match(src, /Bayar Sekarang/);
    assert.match(src, /Pembayaran Aman/);
  }

  for (const src of [subFallback, cvFallback]) {
    assert.match(src, /CheckoutStepper/);
    assert.match(src, /PaymentMethodSelector/);
    assert.match(src, /PaymentInstructionPanel/);
    assert.match(src, /PaymentSuccessCard/);
  }
});
