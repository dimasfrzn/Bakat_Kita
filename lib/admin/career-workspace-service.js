import "server-only";

import { query } from "@/lib/db/query";
import { CAREER_PATH_META } from "@/lib/programs/learning-paths";
import { QUESTIONS_PER_SKILL } from "@/lib/skill-assessment/rules";

export async function getAdminCareerWorkspace() {
  const [
    pathRows,
    pathSkillRows,
    skillRows,
    discoveryRows,
    skillQuestionRows,
    skillOptionRows,
    riasecRows,
    programCountRows,
    validQuestionCountRows,
  ] = await Promise.all([
    query(`SELECT id, slug, name, description, image_url, is_active FROM career_paths ORDER BY id ASC`, []),
    query(
      `SELECT ps.career_path_id, ps.skill_id, ps.skill_type, ps.target_level, s.name AS skill_name
       FROM path_skills ps
       JOIN skills s ON s.id = ps.skill_id
       ORDER BY ps.career_path_id ASC,
         CASE ps.skill_type WHEN 'CORE' THEN 0 WHEN 'SUPPORT' THEN 1 ELSE 2 END,
         s.id ASC`,
      []
    ),
    query(`SELECT id, name, description FROM skills ORDER BY name ASC`, []),
    query(
      `SELECT id, dimension, statement, is_active
       FROM discovery_questions
       ORDER BY dimension ASC, id ASC`,
      []
    ),
    query(
      `SELECT sq.id, sq.skill_id, sq.context_career_path_id, sq.question_text, sq.is_active, sq.weight,
              s.name AS skill_name,
              COALESCE(sqm.difficulty, 'beginner') AS difficulty,
              COALESCE(sqm.explanation, '') AS explanation
       FROM skill_questions sq
       JOIN skills s ON s.id = sq.skill_id
       LEFT JOIN skill_question_meta sqm ON sqm.skill_question_id = sq.id
       ORDER BY sq.id DESC
       LIMIT 200`,
      []
    ),
    query(
      `SELECT id, skill_question_id, option_text, position, is_correct
       FROM skill_question_options
       ORDER BY skill_question_id ASC, position ASC, id ASC`,
      []
    ),
    query(
      `SELECT career_path_id, version, is_current, r, i, a, s, e, c, created_at
       FROM path_riasec_profiles
       ORDER BY career_path_id ASC, version DESC`,
      []
    ),
    query(
      `SELECT career_path_id, COUNT(*) AS active_count
       FROM programs
       WHERE is_active = 1 AND career_path_id IS NOT NULL
       GROUP BY career_path_id`,
      []
    ),
    query(
      `SELECT q.skill_id, q.context_career_path_id, COUNT(*) AS valid_count
       FROM skill_questions q
       WHERE q.is_active = 1
         AND CHAR_LENGTH(TRIM(q.question_text)) >= 5
         AND (SELECT COUNT(*) FROM skill_question_options o WHERE o.skill_question_id = q.id) = 4
         AND (SELECT COUNT(*) FROM skill_question_options o WHERE o.skill_question_id = q.id AND o.is_correct = 1) = 1
         AND EXISTS (
           SELECT 1 FROM skill_question_meta sqm
           WHERE sqm.skill_question_id = q.id AND CHAR_LENGTH(TRIM(sqm.explanation)) > 0
         )
       GROUP BY q.skill_id, q.context_career_path_id`,
      []
    ),
  ]);

  const skillsByPath = new Map();
  for (const row of pathSkillRows) {
    const cpid = Number(row.career_path_id);
    if (!skillsByPath.has(cpid)) skillsByPath.set(cpid, []);
    skillsByPath.get(cpid).push({
      skillId: Number(row.skill_id),
      skillName: row.skill_name,
      skillType: row.skill_type,
      targetLevel: Number(row.target_level ?? 3),
    });
  }

  const optionsByQuestion = new Map();
  for (const opt of skillOptionRows) {
    const qid = Number(opt.skill_question_id);
    if (!optionsByQuestion.has(qid)) optionsByQuestion.set(qid, []);
    optionsByQuestion.get(qid).push({
      id: Number(opt.id),
      optionText: opt.option_text,
      position: Number(opt.position),
      isCorrect: Number(opt.is_correct) === 1,
    });
  }

  const riasecByPath = new Map();
  for (const row of riasecRows) {
    const cpid = Number(row.career_path_id);
    if (!riasecByPath.has(cpid)) riasecByPath.set(cpid, []);
    riasecByPath.get(cpid).push({
      version: Number(row.version),
      isCurrent: Number(row.is_current) === 1,
      r: Number(row.r),
      i: Number(row.i),
      a: Number(row.a),
      s: Number(row.s),
      e: Number(row.e),
      c: Number(row.c),
      createdAt: row.created_at,
    });
  }

  const activeProgramsByPath = new Map(
    programCountRows.map((r) => [Number(r.career_path_id), Number(r.active_count ?? 0)])
  );
  const validQuestionsBySkill = new Map();
  const validQuestionsBySkillAndContext = new Map();
  for (const r of validQuestionCountRows) {
    const sid = Number(r.skill_id);
    const cnt = Number(r.valid_count ?? 0);
    const ctxKey = r.context_career_path_id === null || r.context_career_path_id === undefined ? "NULL" : String(r.context_career_path_id);
    validQuestionsBySkill.set(sid, (validQuestionsBySkill.get(sid) || 0) + cnt);
    validQuestionsBySkillAndContext.set(`${sid}:${ctxKey}`, cnt);
  }
  const countValidForSkillAndPath = (skillId, careerPathId) =>
    (validQuestionsBySkillAndContext.get(`${skillId}:NULL`) || 0) +
    (validQuestionsBySkillAndContext.get(`${skillId}:${careerPathId}`) || 0);

  return {
    careerPaths: pathRows.map((cp) => {
      const cpid = Number(cp.id);
      const pathSkills = skillsByPath.get(cpid) || [];
      const riasecHistory = riasecByPath.get(cpid) || [];
      const currentRiasec = riasecHistory.find((r) => r.isCurrent) || null;
      const activeProgramCount = activeProgramsByPath.get(cpid) || 0;
      const fallbackAvatar = CAREER_PATH_META[cp.slug]?.avatar || null;
      const hasImage = Boolean(cp.image_url || fallbackAvatar);
      const hasValidRiasec = Boolean(
        currentRiasec &&
          [currentRiasec.r, currentRiasec.i, currentRiasec.a, currentRiasec.s, currentRiasec.e, currentRiasec.c].every(
            (v) => Number.isInteger(v) && v >= 1 && v <= 5
          )
      );
      const hasTargetSkills = pathSkills.length > 0;
      const allSkillsHaveQuestions =
        hasTargetSkills &&
        pathSkills.every((ps) => countValidForSkillAndPath(ps.skillId, cpid) >= QUESTIONS_PER_SKILL);

      return {
        id: cpid,
        slug: cp.slug,
        name: cp.name,
        description: cp.description || "",
        imageUrl: cp.image_url || null,
        effectiveImageUrl: cp.image_url || fallbackAvatar || "/images/learning-fields/web-development.png",
        isActive: Number(cp.is_active) === 1,
        skills: pathSkills,
        riasecProfile: currentRiasec,
        riasecHistory,
        activeProgramCount,
        readiness: {
          catalogReady: Boolean(cp.name && cp.slug && hasImage && activeProgramCount > 0 && Number(cp.is_active) === 1),
          careerReady: Boolean(Number(cp.is_active) === 1 && hasTargetSkills && hasValidRiasec && allSkillsHaveQuestions),
          checks: {
            identity: Boolean(cp.name && cp.slug),
            image: hasImage,
            activeProgram: activeProgramCount > 0,
            targetSkills: hasTargetSkills,
            riasecProfile: hasValidRiasec,
            skillQuestions: allSkillsHaveQuestions,
          },
        },
      };
    }),
    skills: skillRows.map((s) => ({
      id: Number(s.id),
      name: s.name,
      description: s.description || "",
      validQuestionCount: validQuestionsBySkill.get(Number(s.id)) || 0,
    })),
    discoveryQuestions: discoveryRows.map((dq) => ({
      id: Number(dq.id),
      dimension: dq.dimension,
      statement: dq.statement,
      isActive: Number(dq.is_active) === 1,
    })),
    skillQuestions: skillQuestionRows.map((sq) => {
      const qid = Number(sq.id);
      const opts = optionsByQuestion.get(qid) || [];
      return {
        id: qid,
        skillId: Number(sq.skill_id),
        contextCareerPathId:
          sq.context_career_path_id === null || sq.context_career_path_id === undefined
            ? null
            : Number(sq.context_career_path_id),
        skillName: sq.skill_name,
        questionText: sq.question_text,
        difficulty: sq.difficulty,
        explanation: sq.explanation || "",
        weight: Number(sq.weight ?? 1),
        optionCount: opts.length,
        options: opts,
        isActive: Number(sq.is_active) === 1,
      };
    }),
  };
}
