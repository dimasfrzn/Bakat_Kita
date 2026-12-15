import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const headerSource = readFileSync(
  resolve(process.cwd(), "components/landing-page/landing-header.js"),
  "utf8"
);
const shellSource = readFileSync(
  resolve(process.cwd(), "components/dashboard/participant-shell.js"),
  "utf8"
);
const introSource = readFileSync(
  resolve(process.cwd(), "components/career-discovery/career-discovery-intro.js"),
  "utf8"
);
const workspaceSource = readFileSync(
  resolve(process.cwd(), "components/career-discovery/career-discovery-workspace.js"),
  "utf8"
);
const resultsSource = readFileSync(
  resolve(process.cwd(), "components/career-discovery/career-discovery-results.js"),
  "utf8"
);

test("LandingHeader includes Career Discovery in global nav and ParticipantShell removes it from sidebar", () => {
  const idxBeranda = headerSource.indexOf('"Beranda"');
  const idxCD = headerSource.indexOf('"Career Discovery"');
  const idxProgram = headerSource.indexOf('"Program"');
  const idxTentang = headerSource.indexOf('"Tentang Kami"');
  assert.ok(idxBeranda >= 0 && idxCD > idxBeranda && idxProgram > idxCD && idxTentang > idxProgram);
  assert.ok(headerSource.includes('"/career-discovery"'));
  assert.doesNotMatch(shellSource, /\/career-discovery/);
});

test("CareerDiscoveryIntro matches reference sections, image, and has no breadcrumb or arrow glyphs", () => {
  assert.doesNotMatch(introSource, /ArrowRight|ArrowLeft|ChevronRight|→|←/);
  assert.doesNotMatch(introSource, /Tentang RIASEC|aria-label="Breadcrumb"/i);
  for (const snippet of [
    "/images/career-discovery/ava.png",
    "Temukan Arah Karier yang",
    "Paling Cocok",
    "Mulai Assessment Sekarang",
    "Bagaimana Cara Kerjanya?",
    "Kerjakan Assessment",
    "Lihat Hasil Analisis",
    "Mulai Kembangkan Diri",
    "Assessment",
    "Minat Karier",
    "36 Pertanyaan",
    "6 Dimensi",
    "± 10–15 Menit",
    "Hasilnya, kamu akan mendapatkan:",
    "Profil minat karier (RIASEC).",
    "Rekomendasi arah karier.",
    "Saran pengembangan skill yang relevan.",
  ]) {
    assert.ok(introSource.includes(snippet), `Missing expected CareerDiscoveryIntro snippet: ${snippet}`);
  }
});

test("CareerDiscoveryWorkspace matches reference sections, 5-point scale, and has no arrow glyphs", () => {
  assert.doesNotMatch(workspaceSource, /ArrowRight|ArrowLeft|ChevronRight|→|←/);
  for (const snippet of [
    "/images/hero-landing-page/hero-career-discovery.png",
    "Pengerjaan Assessment Minat Karier",
    "Progress Pengerjaan",
    "± 10–15 Menit",
    "Assessment Minat Karier",
    "Sangat Sesuai",
    "Sesuai",
    "Cukup Sesuai",
    "Kurang Sesuai",
    "Tidak Sesuai",
    "Sebelumnya",
    "Selanjutnya",
    "Selesaikan Assessment",
  ]) {
    assert.ok(workspaceSource.includes(snippet), `Missing expected CareerDiscoveryWorkspace snippet: ${snippet}`);
  }
});

test("CareerDiscoveryResults matches reference layout, radar chart, hover buttons, and has no footer/Tentang RIASEC/arrows", () => {
  assert.doesNotMatch(resultsSource, /ArrowRight|ArrowLeft|ChevronRight|→|←/);
  assert.doesNotMatch(resultsSource, /Tentang RIASEC|<footer|Kembali ke halaman awal/i);
  for (const snippet of [
    "/images/hero-landing-page/hero-berhasil.png",
    "Career Discovery berhasil diselesaikan.",
    "Asesmen Berhasil Diselesaikan!",
    "Profil Minat Karier (RIASEC)",
    "Urutan Skor Dimensi",
    "Rekomendasi Arah Karier",
    "Progress asesmen",
    "Profil Dominan Kamu",
    "Saran Pengembangan Skill",
    "Pilih Career Path",
    "Lihat Rekomendasi Program",
    "hover:bg-brand hover:text-white",
    "object-contain",
    "/login?next=%2Fcareer-paths",
  ]) {
    assert.ok(resultsSource.includes(snippet), `Missing expected CareerDiscoveryResults snippet: ${snippet}`);
  }
});

test("Career Discovery layout uses PublicSiteLayout without footer or participant sidebar", () => {
  const layoutSource = readFileSync(
    resolve(process.cwd(), "app/(public)/career-discovery/layout.js"),
    "utf8"
  );
  const guestRouteSource = readFileSync(
    resolve(process.cwd(), "app/api/career-discovery/guest-complete/route.js"),
    "utf8"
  );
  const authCompleteSource = readFileSync(
    resolve(process.cwd(), "app/api/career-discovery/attempts/[attemptId]/complete/route.js"),
    "utf8"
  );
  assert.ok(layoutSource.includes("PublicSiteLayout"));
  assert.ok(layoutSource.includes("showFooter={false}"));
  assert.doesNotMatch(layoutSource, /OptionalParticipantShell|ParticipantShell/);
  assert.ok(guestRouteSource.includes("@/lib/career-discovery/riasec"));
  assert.ok(authCompleteSource.includes("@/lib/career-discovery/riasec"));
});
