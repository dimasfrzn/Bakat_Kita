import "server-only";
import pool from "@/lib/db/connection";

let schemaEnsured = false;

export async function ensureDiscussionSchema() {
  if (schemaEnsured) return;

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS program_discussions (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      program_id BIGINT UNSIGNED NOT NULL,
      lesson_id BIGINT UNSIGNED NULL,
      user_id BIGINT UNSIGNED NOT NULL,
      parent_id BIGINT UNSIGNED NULL,
      title VARCHAR(180) NULL,
      body TEXT NOT NULL,
      author_role ENUM('USER','MENTOR','ADMIN') NOT NULL DEFAULT 'USER',
      status ENUM('OPEN','ANSWERED','RESOLVED') NOT NULL DEFAULT 'OPEN',
      resolved_by BIGINT UNSIGNED NULL,
      resolved_at DATETIME NULL,
      is_hidden TINYINT(1) NOT NULL DEFAULT 0,
      moderated_by BIGINT UNSIGNED NULL,
      moderated_at DATETIME NULL,
      moderation_reason VARCHAR(255) NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_prog_disc_program (program_id, parent_id, created_at),
      KEY idx_prog_disc_lesson (lesson_id),
      KEY idx_prog_disc_parent (parent_id),
      KEY idx_prog_disc_status (status, created_at),
      CONSTRAINT fk_prog_disc_program FOREIGN KEY (program_id) REFERENCES programs (id) ON DELETE CASCADE,
      CONSTRAINT fk_prog_disc_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
      CONSTRAINT fk_prog_disc_parent FOREIGN KEY (parent_id) REFERENCES program_discussions (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const [cols] = await pool.execute(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'program_discussions'`
  );
  const existing = new Set(cols.map((c) => c.COLUMN_NAME));
  const alters = [];
  if (!existing.has("is_hidden")) {
    alters.push("ADD COLUMN is_hidden TINYINT(1) NOT NULL DEFAULT 0 AFTER resolved_at");
  }
  if (!existing.has("moderated_by")) {
    alters.push("ADD COLUMN moderated_by BIGINT UNSIGNED NULL AFTER is_hidden");
  }
  if (!existing.has("moderated_at")) {
    alters.push("ADD COLUMN moderated_at DATETIME NULL AFTER moderated_by");
  }
  if (!existing.has("moderation_reason")) {
    alters.push("ADD COLUMN moderation_reason VARCHAR(255) NULL AFTER moderated_at");
  }
  if (alters.length) {
    await pool.execute(`ALTER TABLE program_discussions ${alters.join(", ")}`);
  }

  schemaEnsured = true;
}
