import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { getGapPercentage, getTargetScoreForLevel } from "../lib/skill-assessment/rules.js";

const viewSource = readFileSync(
  resolve(process.cwd(), "components/skill-gaps/skill-gap-view.js"),
  "utf8"
);
const apiSource = readFileSync(
  resolve(process.cwd(), "app/api/skill-gaps/route.js"),
  "utf8"
);

test("SkillGapView has no arrow glyphs, no Learning Roadmap links, and uses Selisih % instead of Gap level", () => {
  assert.doesNotMatch(viewSource, /ArrowRight|ArrowLeft|ChevronRight|→|←/);
  assert.doesNotMatch(viewSource, /\/roadmap|Learning Roadmap/i);
  assert.doesNotMatch(viewSource, /Gap \{skill\.gap\} level/);
  assert.ok(viewSource.includes("Selisih {skill.gapPercentage ?? 0}%"));
});

test("getTargetScoreForLevel and getGapPercentage match actual target levels", () => {
  assert.equal(getTargetScoreForLevel(3), 80);
  assert.equal(getTargetScoreForLevel(2), 60);
  assert.equal(getTargetScoreForLevel(1), 40);
  assert.equal(getGapPercentage(3, 60), 20);
  assert.equal(getGapPercentage(2, 40), 20);
  assert.equal(getGapPercentage(2, 60), 0);
  assert.equal(getGapPercentage(3, null), null);
});

test("SkillGapView includes all reference sections, empty states, and filtered program CTA", () => {
  for (const snippet of [
    "Pilih Career Path",
    "Analisis Kesenjangan Skill",
    "Perbandingan Kemampuan",
    "Ringkasan Skill Gap",
    "Rekomendasi Selanjutnya",
    "Lihat Program Relevan",
    "Mulai Skill Assessment",
    "Belum dinilai",
    "Terpenuhi",
    "Perlu ditingkatkan",
    "/program-belajar?programs=",
    "&autostart=1",
  ]) {
    assert.ok(viewSource.includes(snippet), `Missing expected SkillGapView snippet: ${snippet}`);
  }
});

test("Skill Gap API selects single latest COMPLETED attempt and distinguishes incomplete data", () => {
  assert.ok(apiSource.includes("ORDER BY completed_at DESC, id DESC"));
  assert.ok(apiSource.includes("INCOMPLETE_DATA"));
  assert.ok(apiSource.includes("NOT_ASSESSED"));
  assert.ok(apiSource.includes("is_active = 1"));
});
