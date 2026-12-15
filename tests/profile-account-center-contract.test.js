import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

test("ProfileAvatarDropdown separates My Learning and Profile for USER and preserves ADMIN/MENTOR", () => {
  const src = read("components/auth/profile-avatar-dropdown.js");
  assert.match(src, /"My Learning"/);
  assert.match(src, /"Area Admin"/);
  assert.match(src, /"Area Mentor"/);
  assert.match(src, /href="\/profile"/);
  assert.match(src, /avatarUrl/);
});

test("LandingHeader includes NotificationBell and mobile My Learning + Profile links", () => {
  const src = read("components/landing-page/landing-header.js");
  assert.match(src, /NotificationBell/);
  assert.match(src, /"My Learning"/);
  assert.match(src, /href="\/profile"/);
});

test("AccountCenterView implements 5 internal tabs, live preview, 5 professional links, dynamic badge, and avatar upload", () => {
  const src = read("components/profile/account-center-view.js");
  const sidebar = read("components/profile/account-center-sidebar.js");
  const profileTab = read("components/profile/tabs/account-profile-tab.js");
  const cvReviewTab = read("components/profile/tabs/account-cv-review-tab.js");

  assert.match(src, /Profil Saya/);
  assert.match(src, /Langganan/);
  assert.match(src, /Riwayat Transaksi/);
  assert.match(src, /Keamanan Akun/);
  assert.match(src, /Review CV AI/);
  assert.match(profileTab, /Tautan Profesional/);
  assert.match(profileTab, /https:\/\/yourportfolio\.com/);
  assert.match(profileTab, /https:\/\/instagram\.com\/username/);
  assert.match(profileTab, /https:\/\/linkedin\.com\/in\/username/);
  assert.match(profileTab, /https:\/\/github\.com\/username/);
  assert.match(profileTab, /https:\/\/tiktok\.com\/@username/);
  assert.match(profileTab, /Tampilan Profil/);
  assert.match(sidebar, /\[overflow-wrap:anywhere\]/);
  assert.match(profileTab, /\[overflow-wrap:anywhere\]/);
  assert.match(profileTab, /min-w-0 overflow-hidden/);
  assert.match(sidebar, /Member Premium/);
  assert.match(sidebar, /Akun Reguler/);
  assert.match(src, /\/api\/profile\/avatar/);
  assert.match(cvReviewTab, /\/review-cv-ai/);
});

test("Profile service validates magic bytes image signatures and password complexity", () => {
  const src = read("lib/profile/profile-service.js");
  assert.match(src, /detectImageSignature/);
  assert.match(src, /INVALID_IMAGE_SIGNATURE/);
  assert.match(src, /MAX_AVATAR_BYTES/);
  assert.match(src, /min\(12/);
  assert.match(src, /bcrypt\.compare/);
});
