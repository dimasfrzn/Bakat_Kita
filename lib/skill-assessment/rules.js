export const QUESTIONS_PER_SKILL = 5;
export const BANK_QUESTIONS_PER_SKILL = 8;
export const SKILLS_PER_ASSESSMENT = 5;
export const ASSESSMENT_DURATION_MINUTES = 35;
export const RETAKE_COOLDOWN_HOURS = 168;

export function toUtcDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const str = typeof value === "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)
    ? `${value.replace(" ", "T")}Z`
    : value;
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function getDeadlineFromStart(startedAt, durationMinutes = ASSESSMENT_DURATION_MINUTES) {
  const start = toUtcDate(startedAt);
  if (!start) return null;
  return new Date(start.getTime() + durationMinutes * 60 * 1000);
}

export function getLevelForScore(score) {
  if (!Number.isFinite(score) || score < 0 || score > 100) throw new RangeError("Skor harus berada pada rentang 0–100.");
  return score <= 24 ? 0 : score <= 49 ? 1 : score <= 74 ? 2 : 3;
}

export function getLevelLabelForScore(score) {
  if (!Number.isFinite(score) || score < 0 || score > 100) throw new RangeError("Skor harus berada pada rentang 0–100.");
  if (score <= 49) return "Beginner";
  if (score <= 74) return "Intermediate";
  return "Advanced";
}

export function getLevelLabel(level) {
  const num = Number(level);
  if (num >= 3) return "Advanced";
  if (num === 2) return "Intermediate";
  return "Beginner";
}

export function getSkillLevel(correctCount, totalCount = QUESTIONS_PER_SKILL) {
  if (!Number.isInteger(correctCount) || !Number.isInteger(totalCount) || totalCount <= 0 || correctCount < 0 || correctCount > totalCount) {
    throw new RangeError("Jumlah jawaban benar atau total soal tidak valid.");
  }
  const score = (correctCount / totalCount) * 100;
  return { score, level: getLevelForScore(score), levelLabel: getLevelLabelForScore(score) };
}

export function pickRandomQuestions(questions, count = QUESTIONS_PER_SKILL) {
  const pool = [...questions];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export function getTargetScoreForLevel(targetLevel) {
  const level = Number(targetLevel);
  if (level >= 3) return 80;
  if (level === 2) return 60;
  if (level === 1) return 40;
  return 0;
}

export function getGapPercentage(targetLevel, currentScore) {
  if (currentScore === null || currentScore === undefined || !Number.isFinite(Number(currentScore))) {
    return null;
  }
  const targetScore = getTargetScoreForLevel(targetLevel);
  return Math.max(targetScore - Number(currentScore), 0);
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
