import "dotenv/config";
import mysql from "mysql2/promise";

async function main() {
  const pool = await mysql.createPool(process.env.DATABASE_URL);
  try {
    // 1. Add context_career_path_id to skill_questions (nullable, ON DELETE RESTRICT)
    const [cols] = await pool.execute(
      `SELECT COLUMN_NAME
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'skill_questions'
         AND COLUMN_NAME = 'context_career_path_id'
       LIMIT 1`
    );
    if (cols.length === 0) {
      await pool.execute(
        `ALTER TABLE skill_questions ADD COLUMN context_career_path_id BIGINT UNSIGNED NULL AFTER skill_id`
      );
      await pool.execute(
        `ALTER TABLE skill_questions ADD KEY idx_sq_context_cp (skill_id, context_career_path_id, is_active)`
      );
      await pool.execute(
        `ALTER TABLE skill_questions ADD CONSTRAINT fk_sq_context_cp FOREIGN KEY (context_career_path_id) REFERENCES career_paths(id) ON DELETE RESTRICT`
      );
      console.log("Added skill_questions.context_career_path_id with ON DELETE RESTRICT");
    } else {
      console.log("Column skill_questions.context_career_path_id already exists");
    }

    // 2. Create career_field_ai_drafts staging table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS career_field_ai_drafts (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        career_path_id BIGINT UNSIGNED NOT NULL,
        status ENUM('DRAFT','APPLIED','DISCARDED') NOT NULL DEFAULT 'DRAFT',
        draft_version INT UNSIGNED NOT NULL DEFAULT 1,
        source_program_snapshots JSON NOT NULL,
        source_fingerprint CHAR(64) NOT NULL,
        riasec_draft JSON NULL,
        skills_draft JSON NULL,
        questions_draft JSON NULL,
        created_by BIGINT UNSIGNED NOT NULL,
        updated_by BIGINT UNSIGNED NOT NULL,
        applied_at DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_cfad_cp_status (career_path_id, status, updated_at),
        CONSTRAINT fk_cfad_cp FOREIGN KEY (career_path_id) REFERENCES career_paths(id) ON DELETE CASCADE,
        CONSTRAINT fk_cfad_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
        CONSTRAINT fk_cfad_updater FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log("Table career_field_ai_drafts ready.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
