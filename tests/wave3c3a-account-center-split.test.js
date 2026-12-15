import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Wave 3C-3A: AccountCenterView keeps all state, handlers, API endpoints, and role guards in parent", () => {
  const parentSrc = readRepoFile("components/profile/account-center-view.js");

  for (const stateName of [
    "activeTab",
    "savedProfile",
    "currentPassword",
    "newPassword",
    "confirmNewPassword",
    "savingPassword",
    "passwordFeedback",
    "loggingOutAll",
    "notifPrefs",
    "savingNotif",
    "notifFeedback",
  ]) {
    assert.match(parentSrc, new RegExp(`\\b${stateName}\\b`), `Parent missing state: ${stateName}`);
  }

  for (const fnName of [
    "selectTab",
    "handleResetProfile",
    "handleProfileSubmit",
    "handleAvatarChange",
    "handlePasswordSubmit",
    "handleLogoutAllDevices",
    "handleSaveNotifPrefs",
  ]) {
    assert.match(parentSrc, new RegExp(`function ${fnName}\\b`), `Parent missing handler: ${fnName}`);
  }

  for (const endpoint of [
    "/api/profile",
    "/api/profile/avatar",
    "/api/profile/change-password",
    "/api/profile/logout-all",
    "/api/profile/notifications",
  ]) {
    assert.ok(parentSrc.includes(endpoint), `Parent missing API endpoint: ${endpoint}`);
  }

  // Role guard must remain in parent
  assert.match(parentSrc, /const visibleTabs = ALL_TABS\.filter/);
  assert.match(parentSrc, /isLearner && activeTab === "langganan"/);
  assert.match(parentSrc, /isLearner && activeTab === "transaksi"/);
  assert.match(parentSrc, /isLearner && activeTab === "cv-review"/);
});

test("Wave 3C-3A: parent wires controlled props and callbacks to extracted tab components", () => {
  const parentSrc = readRepoFile("components/profile/account-center-view.js");

  assert.match(
    parentSrc,
    /<AccountSubscriptionTab[\s\S]*activeSubscription=\{activeSubscription\}[\s\S]*subscriptionHistory=\{subscriptionHistory\}[\s\S]*isPremiumMember=\{isPremiumMember\}[\s\S]*remainingDays=\{remainingDays\}/
  );
  assert.match(parentSrc, /<AccountTransactionsTab[\s\S]*transactions=\{transactions\}/);
  assert.match(
    parentSrc,
    /<AccountSecurityTab[\s\S]*currentPassword=\{currentPassword\}[\s\S]*onChangeCurrentPassword=\{setCurrentPassword\}[\s\S]*onSubmitPassword=\{handlePasswordSubmit\}[\s\S]*onLogoutAllDevices=\{handleLogoutAllDevices\}/
  );
  assert.match(
    parentSrc,
    /<AccountNotificationsTab[\s\S]*isAdmin=\{isAdmin\}[\s\S]*isMentor=\{isMentor\}[\s\S]*notifPrefs=\{notifPrefs\}[\s\S]*onSubmit=\{handleSaveNotifPrefs\}/
  );
});

test("Wave 3C-3A: extracted helper and tab components own zero state, effects, or direct fetch calls", () => {
  const childFiles = [
    "components/profile/account-center-helpers.js",
    "components/profile/tabs/account-security-tab.js",
    "components/profile/tabs/account-notifications-tab.js",
    "components/profile/tabs/account-subscription-tab.js",
    "components/profile/tabs/account-transactions-tab.js",
  ];

  for (const file of childFiles) {
    const src = readRepoFile(file);
    assert.doesNotMatch(src, /\buseState\b/, `${file} must not own useState`);
    assert.doesNotMatch(src, /\buseEffect\b/, `${file} must not own useEffect`);
    assert.doesNotMatch(src, /\bfetch\s*\(/, `${file} must not call fetch directly`);
  }
});
