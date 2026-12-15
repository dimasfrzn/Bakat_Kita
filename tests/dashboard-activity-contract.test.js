import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

test("DashboardView follows reference layout, real progress, resume link, and no dummy text", () => {
  const src = read("components/dashboard/dashboard-view.js");

  assert.match(src, /DASHBOARD PESERTA/);
  assert.match(src, /Siap belajar dan kembangkan potensimu hari ini\?/);
  assert.match(src, /\/images\/hero-landing-page\/hero-dashboard\.png/);
  assert.match(src, /object-contain object-bottom/);

  assert.match(src, /Program Dimiliki/);
  assert.match(src, /Sedang Dipelajari/);
  assert.match(src, /Program Selesai/);
  assert.match(src, /Pencapaian/);

  assert.match(src, /Program Saya/);
  assert.match(src, /Lanjut Belajar/);
  assert.match(src, /href=\{program\.resumeUrl\}/);

  assert.match(src, /Aktivitas Terbaru/);
  assert.match(src, /Lihat Semua Aktivitas/);
  assert.match(src, /href="\/activities"/);
  assert.match(src, /bg-emerald-500/);

  assert.doesNotMatch(src, /Belum tersedia/);
  assert.doesNotMatch(src, /45%/);
  assert.doesNotMatch(src, /ArrowRight|ArrowLeft|ChevronRight/);
});

test("ParticipantShell keeps 8 sidebar items without Career Discovery", () => {
  const src = read("components/dashboard/participant-shell.js");
  assert.match(src, /href:\s*"\/dashboard"/);
  assert.match(src, /href:\s*"\/career-paths"/);
  assert.match(src, /href:\s*"\/skill-assessment"/);
  assert.match(src, /href:\s*"\/skill-gaps"/);
  assert.match(src, /href:\s*"\/roadmap"/);
  assert.match(src, /href:\s*"\/learning"/);
  assert.match(src, /href:\s*"\/submissions"/);
  assert.match(src, /href:\s*"\/achievements"/);
  assert.doesNotMatch(src, /href:\s*"\/career-discovery"/);
});

test("Activity History page and API enforce user authentication and pagination", () => {
  const apiSrc = read("app/api/activities/route.js");
  const pageSrc = read("app/(dashboard)/activities/page.js");
  const viewSrc = read("components/dashboard/activity-history-view.js");
  const loggerSrc = read("lib/activity/log-activity.js");

  assert.match(apiSrc, /requireUser/);
  assert.match(apiSrc, /listUserActivities\(user\.id/);
  assert.match(pageSrc, /requireUser/);
  assert.match(pageSrc, /role !== "USER"/);
  assert.match(viewSrc, /Muat Lebih Banyak/);
  assert.match(viewSrc, /Kembali ke Dashboard/);
  assert.match(loggerSrc, /WHERE user_id = \?/);
  assert.match(loggerSrc, /dedupe_key/);
});
