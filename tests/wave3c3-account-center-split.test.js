import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Wave 3C-3B: AccountCenterView retains all state, fileInputRef, constants, role guards, and 7 handlers", () => {
  const parentSrc = readRepoFile("components/profile/account-center-view.js");

  for (const symbol of [
    "fileInputRef",
    "router",
    "ALL_TABS",
    "ROLE_TAGLINE",
    "isAdmin",
    "isMentor",
    "isLearner",
    "visibleTabs",
    "activeTab",
    "savedProfile",
    "fullName",
    "headline",
    "bio",
    "portfolioUrl",
    "instagramUrl",
    "linkedinUrl",
    "githubUrl",
    "tiktokUrl",
    "savingProfile",
    "profileFeedback",
    "uploadingAvatar",
    "avatarFeedback",
  ]) {
    assert.match(parentSrc, new RegExp(`\\b${symbol}\\b`), `Parent missing symbol: ${symbol}`);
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

  // Role guards must remain in parent
  assert.match(parentSrc, /const visibleTabs = ALL_TABS\.filter/);
  assert.match(parentSrc, /isLearner && activeTab === "langganan"/);
  assert.match(parentSrc, /isLearner && activeTab === "transaksi"/);
  assert.match(parentSrc, /isLearner && activeTab === "cv-review"/);
});

test("Wave 3C-3B: parent wires controlled props and shared avatar trigger callback to Sidebar, Profile Tab, and CV Review Tab", () => {
  const parentSrc = readRepoFile("components/profile/account-center-view.js");

  assert.match(
    parentSrc,
    /<AccountCenterSidebar[\s\S]*visibleTabs=\{visibleTabs\}[\s\S]*activeTab=\{activeTab\}[\s\S]*onSelectTab=\{selectTab\}[\s\S]*fileInputRef=\{fileInputRef\}[\s\S]*onAvatarChange=\{handleAvatarChange\}[\s\S]*onTriggerAvatarUpload=\{\(\) => fileInputRef\.current\?\.click\(\)\}/
  );

  assert.match(
    parentSrc,
    /<AccountProfileTab[\s\S]*fullName=\{fullName\}[\s\S]*onChangeFullName=\{setFullName\}[\s\S]*onTriggerAvatarUpload=\{\(\) => fileInputRef\.current\?\.click\(\)\}[\s\S]*onSubmit=\{handleProfileSubmit\}[\s\S]*onReset=\{handleResetProfile\}/
  );

  assert.match(
    parentSrc,
    /<AccountCvReviewTab[\s\S]*cvReviewStatus=\{initialData\?\.cvReviewStatus\}/
  );
});

test("Wave 3C-3B: extracted Sidebar, Profile Tab, and CV Review Tab are pure controlled components and preserve avatar input", () => {
  const sidebarSrc = readRepoFile("components/profile/account-center-sidebar.js");
  const profileSrc = readRepoFile("components/profile/tabs/account-profile-tab.js");
  const cvReviewSrc = readRepoFile("components/profile/tabs/account-cv-review-tab.js");

  for (const [name, src] of [
    ["account-center-sidebar.js", sidebarSrc],
    ["account-profile-tab.js", profileSrc],
    ["account-cv-review-tab.js", cvReviewSrc],
  ]) {
    assert.doesNotMatch(src, /\buseState\b/, `${name} must not own useState`);
    assert.doesNotMatch(src, /\buseEffect\b/, `${name} must not own useEffect`);
    assert.doesNotMatch(src, /\bfetch\s*\(/, `${name} must not call fetch directly`);
  }

  // Hidden file input must remain mounted in Sidebar with fileInputRef and accepted image MIME types
  assert.match(sidebarSrc, /<input[\s\S]*ref=\{fileInputRef\}[\s\S]*type="file"[\s\S]*accept="image\/jpeg,image\/png,image\/webp"[\s\S]*onChange=\{onAvatarChange\}/);
  assert.match(sidebarSrc, /onClick=\{onTriggerAvatarUpload\}/);
  assert.match(profileSrc, /onClick=\{onTriggerAvatarUpload\}/);

  // Assertion #13 overflow-wrap must be present in both Sidebar and Profile Tab
  assert.match(sidebarSrc, /\[overflow-wrap:anywhere\]/);
  assert.match(profileSrc, /\[overflow-wrap:anywhere\]/);
});
