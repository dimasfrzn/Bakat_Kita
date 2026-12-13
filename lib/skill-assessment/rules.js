export const QUESTIONS_PER_SKILL = 8;
export const RETAKE_COOLDOWN_HOURS = 168;

export function getLevelForScore(score) {
  if (!Number.isFinite(score) || score < 0 || score > 100) throw new RangeError("Skor harus berada pada rentang 0–100.");
  return score <= 24 ? 0 : score <= 49 ? 1 : score <= 74 ? 2 : 3;
}

export function getSkillLevel(correctCount, totalCount = QUESTIONS_PER_SKILL) {
  if (!Number.isInteger(correctCount) || !Number.isInteger(totalCount) || totalCount !== QUESTIONS_PER_SKILL || correctCount < 0 || correctCount > totalCount) {
    throw new RangeError("Jumlah jawaban benar atau total soal tidak valid.");
  }
  const score = (correctCount / totalCount) * 100;
  return { score, level: getLevelForScore(score) };
}

export function getSkillGap(targetLevel, effectiveLevel, weight) {
  const gap = Math.max(Number(targetLevel) - Number(effectiveLevel), 0);
  return { gap, priority: gap * Number(weight) };
}

export function getCooldownUntil(completedAt) {
  if (!completedAt) return null;
  const value = typeof completedAt === "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(completedAt)
    ? `${completedAt.replace(" ", "T")}Z`
    : completedAt;
  return new Date(new Date(value).getTime() + RETAKE_COOLDOWN_HOURS * 60 * 60 * 1000);
}

export function isCooldownActive(completedAt, now = new Date()) {
  const until = getCooldownUntil(completedAt);
  return Boolean(until && until > now);
}

export function orderModulesByPrerequisite(modules, prerequisites, effectiveLevels, pathSkills) {
  const remaining = new Map(modules.map((module) => [String(module.id), module]));
  const selected = [];
  const placedSkills = new Set();
  const targetBySkill = new Map(pathSkills.map((skill) => [String(skill.skill_id), Number(skill.target_level)]));

  while (remaining.size) {
    const ready = [...remaining.values()].filter((module) => {
      const needs = prerequisites.filter((row) => String(row.skill_id) === String(module.primary_skill_id));
      return needs.every((row) => placedSkills.has(String(row.prerequisite_skill_id)) || Number(effectiveLevels.get(String(row.prerequisite_skill_id)) ?? -1) >= (targetBySkill.get(String(row.prerequisite_skill_id)) ?? Infinity));
    }).sort((a, b) => Number(b.priority) - Number(a.priority) || Number(a.position) - Number(b.position) || Number(a.id) - Number(b.id));
    if (!ready.length) return null;
    const nextModule = ready[0];
    selected.push(nextModule);
    placedSkills.add(String(nextModule.primary_skill_id));
    remaining.delete(String(nextModule.id));
  }
  return selected;
}
