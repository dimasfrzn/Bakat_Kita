import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const explorerSource = readFileSync(
  resolve(process.cwd(), "components/career-paths/career-path-explorer.js"),
  "utf8"
);
const pageSource = readFileSync(
  resolve(process.cwd(), "app/(dashboard)/career-paths/page.js"),
  "utf8"
);

test("CareerPathExplorer has no arrow icons or glyphs", () => {
  assert.doesNotMatch(explorerSource, /ArrowRight|ArrowLeft|ChevronRight|→|←/);
});

test("CareerPathExplorer includes reference layout headings, badges, and action buttons", () => {
  for (const snippet of [
    "Dashboard",
    "Career Path",
    "Jalur Pengembangan Karier",
    "Pilih Career Path",
    "Dipilih",
    "Kompetensi yang Dibutuhkan",
    "Lihat Program Relevan",
    "Mulai Skill Assessment",
    "/program-belajar?category=",
    "/skill-assessment?path=",
    "&autostart=1",
  ]) {
    assert.ok(explorerSource.includes(snippet), `Missing expected UI text/link: ${snippet}`);
  }
});

test("CareerPathExplorer does not fabricate salary or prospect numbers", () => {
  assert.doesNotMatch(explorerSource, /Rp\s*6|12\s*Juta|Entry\s*[–-]\s*Intermediate/);
});

test("CareerPathsPage queries career_paths joined with path_skills and skills", () => {
  assert.ok(pageSource.includes("FROM career_paths cp"));
  assert.ok(pageSource.includes("JOIN path_skills ps"));
  assert.ok(pageSource.includes("JOIN skills s"));
  assert.ok(pageSource.includes("ps.target_level"));
});
