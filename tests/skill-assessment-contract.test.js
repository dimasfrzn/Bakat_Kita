import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  ASSESSMENT_DURATION_MINUTES,
  BANK_QUESTIONS_PER_SKILL,
  QUESTIONS_PER_SKILL,
  SKILLS_PER_ASSESSMENT,
  getDeadlineFromStart,
  getLevelLabelForScore,
  getSkillGap,
  getSkillLevel,
  pickRandomQuestions,
} from "../lib/skill-assessment/rules.js";
import { SKILL_BANK_DATA, SKILL_TO_PROGRAM_MAP } from "../data/skill-assessment/question-bank.js";

test("Skill Assessment constants match 5 skills x 5 questions from 8-question bank and 35 min duration", () => {
  assert.equal(QUESTIONS_PER_SKILL, 5);
  assert.equal(BANK_QUESTIONS_PER_SKILL, 8);
  assert.equal(SKILLS_PER_ASSESSMENT, 5);
  assert.equal(ASSESSMENT_DURATION_MINUTES, 35);
  const start = "2026-12-07 00:00:00";
  const deadline = getDeadlineFromStart(start);
  assert.equal(deadline.toISOString(), "2026-12-07T00:35:00.000Z");
});

test("Rubric maps 0-40% to Beginner, 60% to Intermediate, and 80-100% to Advanced", () => {
  const cases = [
    [0, 0, 0, "Beginner"],
    [1, 20, 0, "Beginner"],
    [2, 40, 1, "Beginner"],
    [3, 60, 2, "Intermediate"],
    [4, 80, 3, "Advanced"],
    [5, 100, 3, "Advanced"],
  ];
  for (const [correct, expectedScore, expectedLevel, expectedLabel] of cases) {
    const res = getSkillLevel(correct, 5);
    assert.equal(res.score, expectedScore);
    assert.equal(res.level, expectedLevel);
    assert.equal(res.levelLabel, expectedLabel);
    assert.equal(getLevelLabelForScore(expectedScore), expectedLabel);
  }
});

test("pickRandomQuestions picks 5 unique items without mutating source array", () => {
  const source = [1, 2, 3, 4, 5, 6, 7, 8];
  const picked = pickRandomQuestions(source, 5);
  assert.equal(picked.length, 5);
  assert.equal(new Set(picked).size, 5);
  assert.deepEqual(source, [1, 2, 3, 4, 5, 6, 7, 8]);
});

test("Question bank has 15 skills x 8 valid questions (120 total) and 15 program mappings", () => {
  assert.equal(SKILL_BANK_DATA.length, 15);
  let totalQuestions = 0;
  for (const skill of SKILL_BANK_DATA) {
    assert.equal(skill.questions.length, 8, `${skill.skillName} must have 8 bank questions`);
    assert.ok(SKILL_TO_PROGRAM_MAP[skill.skillName]?.slug, `${skill.skillName} must map to a program`);
    for (const q of skill.questions) {
      assert.equal(q.options.length, 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
      totalQuestions += 1;
    }
  }
  assert.equal(totalQuestions, 120);
});

test("getSkillGap calculates gap and weighted priority accurately", () => {
  assert.deepEqual(getSkillGap(3, 1, 2), { gap: 2, priority: 4 });
  assert.deepEqual(getSkillGap(2, 3, 2), { gap: 0, priority: 0 });
});

test("Skill Assessment Workspace & Results UI components have no arrow glyphs and include required sections", () => {
  const files = [
    "components/skill-assessment/assessment-header.js",
    "components/skill-assessment/assessment-timer.js",
    "components/skill-assessment/assessment-progress-card.js",
    "components/skill-assessment/question-navigator-grid.js",
    "components/skill-assessment/question-card.js",
    "components/skill-assessment/assessment-results-view.js",
    "components/skill-assessment/skill-assessment-preview.js",
  ];
  const combined = files
    .map((f) => readFileSync(resolve(process.cwd(), f), "utf8"))
    .join("\n");
  assert.doesNotMatch(combined, /ArrowRight|ArrowLeft|ChevronRight|→|←/);
  for (const label of [
    "Sisa Waktu",
    "Progres Pengerjaan",
    "Nomor Soal",
    "Sudah dijawab",
    "Sedang dikerjakan",
    "Belum dijawab",
    "Sebelumnya",
    "Selanjutnya",
    "Selesaikan Assessment",
    "Assessment Selesai",
    "Skor Keseluruhan",
    "Level Kompetensi",
    "Ringkasan Hasil",
    "Kompetensi Kuat",
    "Perlu Ditingkatkan",
    "Rekomendasi",
    "Hasil per Kompetensi",
    "Langkah Selanjutnya",
    "Lihat Skill Gap",
  ]) {
    assert.ok(combined.includes(label), `Missing UI label: ${label}`);
  }
});
