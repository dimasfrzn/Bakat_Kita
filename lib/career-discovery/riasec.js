import "server-only";

import { CAREER_ECOSYSTEM_READY_SQL } from "@/lib/career/readiness-service";

export const DIMENSIONS = ["R", "I", "A", "S", "E", "C"];
export const EXPECTED_QUESTIONS = 36;
export const QUESTIONS_PER_DIMENSION = 6;

export function calculatePearson(userScores, profile) {
  const userMean =
    userScores.reduce((sum, value) => sum + value, 0) / userScores.length;
  const profileMean =
    profile.reduce((sum, value) => sum + value, 0) / profile.length;

  let numerator = 0;
  let userVariance = 0;
  let profileVariance = 0;

  for (let i = 0; i < userScores.length; i += 1) {
    const userDiff = userScores[i] - userMean;
    const profileDiff = profile[i] - profileMean;
    numerator += userDiff * profileDiff;
    userVariance += userDiff ** 2;
    profileVariance += profileDiff ** 2;
  }

  const denominator = Math.sqrt(userVariance * profileVariance);
  if (denominator === 0) return null;
  return numerator / denominator;
}

export function calculateRiasecScores(answers) {
  const totals = Object.fromEntries(DIMENSIONS.map((d) => [d, 0]));
  const counts = Object.fromEntries(DIMENSIONS.map((d) => [d, 0]));

  for (const answer of answers) {
    if (!Object.hasOwn(totals, answer.dimension)) {
      throw new Error("Dimensi pertanyaan tidak valid.");
    }
    const value = Number(answer.value);
    if (!Number.isInteger(value) || value < 1 || value > 5) {
      throw new Error("Nilai jawaban tidak valid.");
    }
    totals[answer.dimension] += value;
    counts[answer.dimension] += 1;
  }

  for (const dimension of DIMENSIONS) {
    if (counts[dimension] !== QUESTIONS_PER_DIMENSION) {
      throw new Error(`Jumlah jawaban dimensi ${dimension} tidak sesuai.`);
    }
  }

  return Object.fromEntries(DIMENSIONS.map((d) => [d, totals[d]]));
}

export function validateProfile(profile) {
  return DIMENSIONS.every((dimension) => {
    const value = Number(profile[dimension.toLowerCase()]);
    return Number.isInteger(value) && value >= 1 && value <= 5;
  });
}

export function validateAnswerDistribution(answers) {
  if (
    !Array.isArray(answers) ||
    answers.length !== EXPECTED_QUESTIONS ||
    answers.some(
      (answer) =>
        answer.value === null ||
        !Number.isInteger(Number(answer.value)) ||
        Number(answer.value) < 1 ||
        Number(answer.value) > 5
    )
  ) {
    return {
      valid: false,
      status: 400,
      message:
        "Semua 36 pertanyaan harus dijawab dengan nilai 1–5 sebelum menyelesaikan asesmen.",
    };
  }

  const answerCounts = Object.fromEntries(DIMENSIONS.map((d) => [d, 0]));
  for (const answer of answers) {
    if (!Object.hasOwn(answerCounts, answer.dimension)) {
      return {
        valid: false,
        status: 400,
        message: "Ditemukan dimensi pertanyaan yang tidak valid.",
      };
    }
    answerCounts[answer.dimension] += 1;
  }

  const validDistribution = DIMENSIONS.every(
    (d) => answerCounts[d] === QUESTIONS_PER_DIMENSION
  );
  if (!validDistribution) {
    return {
      valid: false,
      status: 400,
      message: "Setiap dimensi RIASEC harus memiliki 6 jawaban.",
    };
  }

  return { valid: true };
}

export async function computeCareerDiscoveryOutcome(executor, answers) {
  const scores = calculateRiasecScores(answers);
  const normalizedScores = DIMENSIONS.map((d) => (scores[d] - 6) / 24);

  const [profiles] = await executor.execute(
    `SELECT
       cp.id AS career_path_id,
       cp.name AS career_path_name,
       cp.slug AS career_path_slug,
       cp.description AS career_path_description,
       p.version,
       p.r,
       p.i,
       p.a,
       p.s,
       p.e,
       p.c
     FROM path_riasec_profiles p
     JOIN career_paths cp
       ON cp.id = p.career_path_id
     WHERE p.is_current = 1
       AND ${CAREER_ECOSYSTEM_READY_SQL}
     ORDER BY cp.id ASC`
  );

  if (profiles.some((profile) => !validateProfile(profile))) {
    return { errorStatus: 500, errorMessage: "Terdapat profil RIASEC karier yang tidak valid." };
  }

  const recommendations = profiles
    .map((profile, index) => {
      const profileValues = DIMENSIONS.map(
        (dimension) => Number(profile[dimension.toLowerCase()]) / 5
      );
      const correlation = calculatePearson(normalizedScores, profileValues);
      return {
        careerPathId: profile.career_path_id,
        careerPathName: profile.career_path_name,
        careerPathDescription: profile.career_path_description,
        slug: profile.career_path_slug,
        profileVersion: profile.version,
        correlation,
        matchPercent:
          correlation === null ? null : ((correlation + 1) / 2) * 100,
        originalIndex: index,
      };
    })
    .filter((item) => item.correlation !== null)
    .sort(
      (a, b) =>
        b.correlation - a.correlation || a.originalIndex - b.originalIndex
    )
    .slice(0, 3);

  if (recommendations.length === 0) {
    return {
      errorStatus: 422,
      errorMessage:
        "Sistem belum dapat menghitung rekomendasi dari profil jawaban ini. Silakan coba kembali atau pilih jalur karier secara manual.",
    };
  }

  let suggestedSkills = [];
  let recommendedPrograms = [];
  const topCareerPathId = recommendations[0]?.careerPathId;
  if (topCareerPathId) {
    const [skillRows] = await executor.execute(
      `SELECT s.id, s.name, ps.skill_type AS skillType
       FROM path_skills ps
       JOIN skills s ON s.id = ps.skill_id
       WHERE ps.career_path_id = ?
       ORDER BY CASE ps.skill_type WHEN 'CORE' THEN 0 ELSE 1 END, s.id ASC`,
      [topCareerPathId]
    );
    suggestedSkills = skillRows.map((r) => ({
      id: String(r.id),
      name: r.name,
      skillType: r.skillType,
    }));

    const [progRows] = await executor.execute(
      `SELECT id, slug, title
       FROM programs
       WHERE career_path_id = ? AND is_active = 1
       ORDER BY id ASC`,
      [topCareerPathId]
    );
    recommendedPrograms = progRows.map((p) => ({
      id: String(p.id),
      slug: p.slug,
      title: p.title,
    }));
  }

  return {
    scores,
    recommendations,
    suggestedSkills,
    recommendedPrograms,
  };
}
