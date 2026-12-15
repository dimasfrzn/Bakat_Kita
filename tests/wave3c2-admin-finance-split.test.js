import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Wave 3C-2: AdminFinanceView retains all state, TABS, handlers, and API contracts", () => {
  const parentSrc = readRepoFile("components/admin/admin-finance-view.js");

  for (const stateName of [
    "data",
    "tab",
    "search",
    "statusFilter",
    "loading",
    "feedback",
    "planModal",
    "savingPlan",
    "cvPlanModal",
    "savingCvPlan",
    "couponModal",
    "savingCoupon",
    "reconcilingCode",
  ]) {
    assert.match(parentSrc, new RegExp(`\\b${stateName}\\b`), `Parent missing state: ${stateName}`);
  }

  for (const tabId of [
    "programOrders",
    "subscriptions",
    "reviewCv",
    "coupons",
    "reconciliation",
  ]) {
    assert.match(parentSrc, new RegExp(`id:\\s*"${tabId}"`), `Parent missing tab: ${tabId}`);
  }

  for (const fnName of [
    "refreshFinance",
    "handleSavePlan",
    "handleSaveCvPlan",
    "handleSaveCoupon",
    "toggleCoupon",
    "handleReconcile",
  ]) {
    assert.match(parentSrc, new RegExp(`async function ${fnName}\\b`), `Parent missing handler: ${fnName}`);
  }

  for (const contractToken of [
    "/api/admin/finance",
    'target: "subscriptionPlan"',
    'target: "cvReviewPlan"',
    'target: "coupon"',
    'target: "reconcile"',
    "Terpisah dari Langganan Program Belajar",
    "planModal.durationMonths",
  ]) {
    assert.ok(parentSrc.includes(contractToken), `Parent missing API/contract token: ${contractToken}`);
  }
});

test("Wave 3C-2: parent wires controlled props and callbacks to all 9 extracted components", () => {
  const parentSrc = readRepoFile("components/admin/admin-finance-view.js");

  assert.match(parentSrc, /<AdminFinanceKpiStrip[\s\S]*summary=\{s\}/);
  assert.match(parentSrc, /<AdminProgramOrdersTab[\s\S]*orders=\{data\?\.programOrders \|\| \[\]\}/);
  assert.match(parentSrc, /<AdminSubscriptionsTab[\s\S]*plans=\{data\?\.subscriptionPlans \|\| \[\]\}[\s\S]*onEditPlan=\{setPlanModal\}/);
  assert.match(parentSrc, /<AdminCvReviewTab[\s\S]*plans=\{data\?\.cvReviewPlans \|\| \[\]\}[\s\S]*onEditCvPlan=\{setCvPlanModal\}/);
  assert.match(parentSrc, /<AdminCouponsTab[\s\S]*coupons=\{data\?\.coupons \|\| \[\]\}[\s\S]*onToggleCoupon=\{toggleCoupon\}/);
  assert.match(parentSrc, /<AdminReconciliationTab[\s\S]*anomalies=\{anomalies\}[\s\S]*reconcilingCode=\{reconcilingCode\}[\s\S]*onReconcile=\{handleReconcile\}/);

  assert.match(parentSrc, /<SubscriptionPlanEditModal[\s\S]*plan=\{planModal\}[\s\S]*saving=\{savingPlan\}[\s\S]*onChange=\{setPlanModal\}[\s\S]*onSubmit=\{handleSavePlan\}/);
  assert.match(parentSrc, /<CvPlanEditModal[\s\S]*plan=\{cvPlanModal\}[\s\S]*saving=\{savingCvPlan\}[\s\S]*onChange=\{setCvPlanModal\}[\s\S]*onSubmit=\{handleSaveCvPlan\}/);
  assert.match(parentSrc, /<CouponFormModal[\s\S]*coupon=\{couponModal\}[\s\S]*saving=\{savingCoupon\}[\s\S]*onChange=\{setCouponModal\}[\s\S]*onSubmit=\{handleSaveCoupon\}/);
});

test("Wave 3C-2: extracted finance child components own zero state or direct fetch calls", () => {
  const childFiles = [
    "components/admin/finance/finance-formatters.js",
    "components/admin/finance/admin-finance-kpi-strip.js",
    "components/admin/finance/admin-program-orders-tab.js",
    "components/admin/finance/admin-subscriptions-tab.js",
    "components/admin/finance/admin-cv-review-tab.js",
    "components/admin/finance/admin-coupons-tab.js",
    "components/admin/finance/admin-reconciliation-tab.js",
    "components/admin/finance/subscription-plan-edit-modal.js",
    "components/admin/finance/cv-plan-edit-modal.js",
    "components/admin/finance/coupon-form-modal.js",
  ];

  for (const file of childFiles) {
    const src = readRepoFile(file);
    assert.doesNotMatch(src, /\buseState\b/, `${file} must not own local useState`);
    assert.doesNotMatch(src, /\bfetch\s*\(/, `${file} must not call fetch directly`);
  }

  const formattersSrc = readRepoFile("components/admin/finance/finance-formatters.js");
  assert.doesNotMatch(formattersSrc, /admin-finance-view|components\/admin\/finance/, "finance-formatters must remain a leaf module");
});
