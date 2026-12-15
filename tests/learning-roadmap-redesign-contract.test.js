import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

test("ProgramRoadmapWorkspace uses full-bleed banner image without separate image card", () => {
  const src = read("components/roadmap/program-roadmap-workspace.js");

  assert.match(src, /object-cover object-\[75%_center\]/);
  assert.match(src, /bg-gradient-to-r from-\[#07214a\]\/95/);
  assert.doesNotMatch(src, /aspect-\[1\.45\]/);
  assert.match(src, /Learning Roadmap · \{careerPathName\}/);
});

test("ProgramRoadmapWorkspace removes Lanjutkan Pembelajaran card while keeping smart resume logic", () => {
  const src = read("components/roadmap/program-roadmap-workspace.js");

  assert.doesNotMatch(src, /Lanjutkan Pembelajaran/);
  assert.match(src, /buildStageAction/);
  assert.match(src, /Mulai Belajar/);
  assert.match(src, /Lanjut Belajar/);
  assert.match(src, /Ulas Materi/);
  assert.match(src, /Konfirmasi Selesai/);
  assert.match(src, /Selesaikan Topik Sebelumnya/);
});

test("ProgramRoadmapWorkspace removes decorative icons from Tahapan Belajar and keeps Informasi Program + Sertifikat Program", () => {
  const src = read("components/roadmap/program-roadmap-workspace.js");

  assert.doesNotMatch(src, /STAGE_ICONS/);
  assert.match(src, /Tahapan Belajar/);
  assert.match(src, /Sedang Dipelajari/);
  assert.match(src, /Informasi Program/);
  assert.match(src, /Sertifikat Program/);
  assert.match(src, /Total Topik/);
  assert.match(src, /Total Lesson/);
  assert.match(src, /Total Quiz/);
  assert.match(src, /Estimasi Belajar/);
  assert.match(src, /Proyek Akhir/);
});

test("All 10 program slugs map to existing assets in public/images/section-04-elearning", () => {
  const imgMapSrc = read("lib/programs/program-images.js");
  const matches = [...imgMapSrc.matchAll(/\/images\/section-04-elearning\/[^"]+/g)];
  assert.equal(matches.length, 10);
  for (const [relUrl] of matches) {
    const filePath = path.join(root, "public", relUrl);
    assert.ok(fs.existsSync(filePath), `Missing asset: ${relUrl}`);
  }
});
