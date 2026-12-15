import "dotenv/config";
import mysql from "mysql2/promise";

async function main() {
  const pool = await mysql.createPool(process.env.DATABASE_URL);
  try {
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS program_submissions (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        mentor_user_id BIGINT UNSIGNED NOT NULL,
        proposed_title VARCHAR(160) NOT NULL,
        proposed_category VARCHAR(80) NOT NULL DEFAULT '',
        status ENUM('DRAFT','SUBMITTED','UNDER_REVIEW','REVISION_REQUIRED','APPROVED','IMPORTED','REJECTED') NOT NULL DEFAULT 'DRAFT',
        current_version INT UNSIGNED NOT NULL DEFAULT 1,
        imported_program_id BIGINT UNSIGNED NULL,
        imported_by BIGINT UNSIGNED NULL,
        imported_at DATETIME NULL,
        reviewed_by BIGINT UNSIGNED NULL,
        reviewed_at DATETIME NULL,
        review_notes TEXT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_ps_mentor (mentor_user_id, updated_at),
        KEY idx_ps_status (status, updated_at),
        CONSTRAINT fk_ps_mentor FOREIGN KEY (mentor_user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT fk_ps_imported_program FOREIGN KEY (imported_program_id) REFERENCES programs(id) ON DELETE SET NULL,
        CONSTRAINT fk_ps_imported_by FOREIGN KEY (imported_by) REFERENCES users(id) ON DELETE SET NULL,
        CONSTRAINT fk_ps_reviewed_by FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS program_submission_versions (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        submission_id BIGINT UNSIGNED NOT NULL,
        version_number INT UNSIGNED NOT NULL,
        original_filename VARCHAR(255) NOT NULL,
        stored_path VARCHAR(255) NOT NULL,
        file_hash CHAR(64) NOT NULL,
        file_size_bytes INT UNSIGNED NOT NULL,
        mentor_notes TEXT NULL,
        parsed_payload LONGTEXT NOT NULL,
        validation_report LONGTEXT NOT NULL,
        is_valid TINYINT(1) NOT NULL DEFAULT 0,
        uploaded_by BIGINT UNSIGNED NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_psv_sub_ver (submission_id, version_number),
        KEY idx_psv_hash (file_hash),
        CONSTRAINT fk_psv_submission FOREIGN KEY (submission_id) REFERENCES program_submissions(id) ON DELETE CASCADE,
        CONSTRAINT fk_psv_uploader FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS program_submission_reviews (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        submission_id BIGINT UNSIGNED NOT NULL,
        version_number INT UNSIGNED NOT NULL,
        actor_id BIGINT UNSIGNED NOT NULL,
        action ENUM('SUBMITTED','UNDER_REVIEW','REVISION_REQUIRED','APPROVED','REJECTED','IMPORTED') NOT NULL,
        notes TEXT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_psr_sub (submission_id, created_at),
        CONSTRAINT fk_psr_submission FOREIGN KEY (submission_id) REFERENCES program_submissions(id) ON DELETE CASCADE,
        CONSTRAINT fk_psr_actor FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // Add explanation column to program_quiz_questions if not present (non-destructive)
    const [cols] = await pool.execute(
      `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'program_quiz_questions'
         AND COLUMN_NAME = 'explanation'`
    );
    if (cols.length === 0) {
      await pool.execute(
        `ALTER TABLE program_quiz_questions ADD COLUMN explanation TEXT NULL AFTER correct_option_key`
      );
      console.log("Added column explanation to program_quiz_questions");
    }

    console.log("Migration program_submissions completed successfully.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
