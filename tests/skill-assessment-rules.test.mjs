import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { getCooldownUntil, getLevelForScore, getSkillGap, getSkillLevel, isCooldownActive, orderModulesByPrerequisite } from "../lib/skill-assessment/rules.js";

test("score boundary uses unrounded percentage thresholds", () => {
  assert.equal(getLevelForScore(24), 0);
  assert.equal(getLevelForScore(25), 1);
  assert.equal(getLevelForScore(49), 1);
  assert.equal(getLevelForScore(50), 2);
  assert.equal(getLevelForScore(74), 2);
  assert.equal(getLevelForScore(75), 3);
  assert.deepEqual(getSkillLevel(1), { score: 20, level: 0, levelLabel: "Beginner" });
  assert.deepEqual(getSkillLevel(2), { score: 40, level: 1, levelLabel: "Beginner" });
  assert.deepEqual(getSkillLevel(3), { score: 60, level: 2, levelLabel: "Intermediate" });
  assert.deepEqual(getSkillLevel(4), { score: 80, level: 3, levelLabel: "Advanced" });
  assert.deepEqual(getSkillLevel(1, 8), { score: 12.5, level: 0, levelLabel: "Beginner" });
  assert.deepEqual(getSkillLevel(2, 8), { score: 25, level: 1, levelLabel: "Beginner" });
  assert.deepEqual(getSkillLevel(4, 8), { score: 50, level: 2, levelLabel: "Intermediate" });
  assert.deepEqual(getSkillLevel(6, 8), { score: 75, level: 3, levelLabel: "Advanced" });
});

test("retake opens at precisely 168 hours from stored UTC completed_at", () => {
  const completedAt = "2026-03-01 12:00:00";
  const until = getCooldownUntil(completedAt);
  assert.equal(until.toISOString(), "2026-03-08T12:00:00.000Z");
  assert.equal(isCooldownActive(completedAt, new Date("2026-03-08T11:59:59.999Z")), true);
  assert.equal(isCooldownActive(completedAt, new Date("2026-03-08T12:00:00.000Z")), false);
});

test("skill gap and weighted priority follow the agreed formula", () => {
  assert.deepEqual(getSkillGap(3, 1, 2.5), { gap: 2, priority: 5 });
  assert.deepEqual(getSkillGap(1, 3, 2), { gap: 0, priority: 0 });
});

test("roadmap module ordering honors prerequisites and reports cycles", () => {
  const modules = [{ id: 1, primary_skill_id: 10, position: 2, priority: 6 }, { id: 2, primary_skill_id: 20, position: 1, priority: 10 }];
  const prereqs = [{ skill_id: 20, prerequisite_skill_id: 10 }];
  const pathSkills = [{ skill_id: 10, target_level: 2 }, { skill_id: 20, target_level: 2 }];
  assert.deepEqual(orderModulesByPrerequisite(modules, prereqs, new Map([["10", 0], ["20", 0]]), pathSkills).map((m) => m.id), [1, 2]);
  assert.equal(orderModulesByPrerequisite(modules, [{ skill_id: 20, prerequisite_skill_id: 10 }, { skill_id: 10, prerequisite_skill_id: 20 }], new Map(), pathSkills), null);
});

test("demo bank has 8 questions per skill, 4 options and a private single key per question", () => {
  const dir = new URL("../docs/demo/skill-assessment/", import.meta.url);
  const bank = JSON.parse(fs.readFileSync(new URL("question-bank-demo.json", dir), "utf8"));
  const key = JSON.parse(fs.readFileSync(new URL("answer-key-demo.json", dir), "utf8"));
  const keys = new Map(key.answers.map((item) => [item.questionId, item.correctOptionId]));
  assert.equal(bank.questions.length, 128);
  assert.equal(keys.size, bank.questions.length);
  for (const question of bank.questions) {
    assert.equal(question.options.length, 4, question.questionId);
    assert.equal(question.options.filter((option) => option.optionId === keys.get(question.questionId)).length, 1, question.questionId);
  }
  for (const skillKey of new Set(bank.questions.map((question) => question.skillKey))) assert.equal(bank.questions.filter((question) => question.skillKey === skillKey).length, 8, skillKey);
});
