import "dotenv/config";
import mysql from "mysql2/promise";
import { SKILL_BANK_DATA } from "../data/skill-assessment/question-bank.js";

const LEVEL_DESCRIPTIONS = JSON.stringify({
  0: "Belum memenuhi kompetensi dasar (0–24%)",
  1: "Beginner — Membutuhkan fondasi terstruktur (25–49%)",
  2: "Intermediate — Cukup baik, perlu pendalaman (50–74%)",
  3: "Advanced — Menguasai kompetensi sesuai target (75–100%)",
});

async function main() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  try {
    await conn.beginTransaction();

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS skill_question_meta (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        skill_question_id BIGINT UNSIGNED NOT NULL,
        difficulty ENUM('beginner','intermediate','advanced') NOT NULL DEFAULT 'beginner',
        explanation TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_skill_question_meta_qid (skill_question_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const [pathRows] = await conn.execute("SELECT id, slug FROM career_paths WHERE is_active = 1");
    const pathIdBySlug = new Map(pathRows.map((r) => [r.slug, Number(r.id)]));

    let seededSkills = 0;
    let seededQuestions = 0;

    for (const item of SKILL_BANK_DATA) {
      const careerPathId = pathIdBySlug.get(item.careerPathSlug);
      if (!careerPathId) {
        throw new Error(`Career path not found for slug: ${item.careerPathSlug}`);
      }

      const [existingSkills] = await conn.execute(
        "SELECT id FROM skills WHERE name = ? LIMIT 1",
        [item.skillName]
      );

      let skillId;
      if (existingSkills.length) {
        skillId = Number(existingSkills[0].id);
        await conn.execute(
          "UPDATE skills SET description = ?, level_descriptions = ?, updated_at = NOW() WHERE id = ?",
          [item.description, LEVEL_DESCRIPTIONS, skillId]
        );
      } else {
        const [res] = await conn.execute(
          "INSERT INTO skills (name, description, level_descriptions, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())",
          [item.skillName, item.description, LEVEL_DESCRIPTIONS]
        );
        skillId = Number(res.insertId);
      }
      seededSkills += 1;

      await conn.execute(
        `INSERT INTO path_skills (career_path_id, skill_id, skill_type, target_level, weight, created_at)
         VALUES (?, ?, ?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE
           skill_type = VALUES(skill_type),
           target_level = VALUES(target_level),
           weight = VALUES(weight)`,
        [careerPathId, skillId, item.skillType, item.targetLevel, item.weight]
      );

      const [existingQuestions] = await conn.execute(
        "SELECT id, question_text FROM skill_questions WHERE skill_id = ?",
        [skillId]
      );
      const existingByText = new Map(
        existingQuestions.map((q) => [String(q.question_text).trim(), Number(q.id)])
      );

      for (const q of item.questions) {
        const text = String(q.question).trim();
        let questionId = existingByText.get(text);

        if (!questionId) {
          const [qRes] = await conn.execute(
            "INSERT INTO skill_questions (skill_id, question_text, is_active, created_at, updated_at) VALUES (?, ?, 1, NOW(), NOW())",
            [skillId, text]
          );
          questionId = Number(qRes.insertId);

          for (let pos = 0; pos < q.options.length; pos += 1) {
            const isCorrect = pos === q.correctIndex ? 1 : 0;
            await conn.execute(
              "INSERT INTO skill_question_options (skill_question_id, option_text, position, is_correct) VALUES (?, ?, ?, ?)",
              [questionId, q.options[pos], pos + 1, isCorrect]
            );
          }
          seededQuestions += 1;
        }

        await conn.execute(
          `INSERT INTO skill_question_meta (skill_question_id, difficulty, explanation)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE
             difficulty = VALUES(difficulty),
             explanation = VALUES(explanation)`,
          [questionId, q.difficulty, q.explanation]
        );
      }
    }

    await conn.commit();

    const [[skillCount]] = await conn.execute("SELECT COUNT(*) AS cnt FROM skills");
    const [[pathSkillCount]] = await conn.execute("SELECT COUNT(*) AS cnt FROM path_skills");
    const [[questionCount]] = await conn.execute("SELECT COUNT(*) AS cnt FROM skill_questions WHERE is_active = 1");
    const [[optionCount]] = await conn.execute("SELECT COUNT(*) AS cnt FROM skill_question_options");

    console.log("SEED COMPLETE:", {
      processedSkills: seededSkills,
      newlyInsertedQuestions: seededQuestions,
      totalSkills: skillCount.cnt,
      totalPathSkills: pathSkillCount.cnt,
      totalActiveQuestions: questionCount.cnt,
      totalOptions: optionCount.cnt,
    });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error("SEED FAILED:", err);
  process.exit(1);
});
