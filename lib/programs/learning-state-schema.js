import "server-only";

import pool from "@/lib/db/connection";

let ensurePromise = null;

/**
 * Ensures the non-destructive learning state and stage quiz tables exist in bakat_kita.
 * Uses CREATE TABLE IF NOT EXISTS so existing tables and data are never altered.
 */
export async function ensureLearningStateTables() {
  if (ensurePromise) return ensurePromise;

  ensurePromise = (async () => {
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS program_learning_states (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT NOT NULL,
        program_id BIGINT NOT NULL,
        enrollment_id BIGINT NOT NULL,
        last_stage_id BIGINT NULL,
        last_lesson_id BIGINT NULL,
        last_activity_type VARCHAR(32) NOT NULL DEFAULT 'LESSON',
        last_quiz_stage_id BIGINT NULL,
        last_quiz_answers_json LONGTEXT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_learning_state_user_program (user_id, program_id),
        KEY idx_learning_state_enrollment (enrollment_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS program_stage_progress (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT NOT NULL,
        program_id BIGINT NOT NULL,
        stage_id BIGINT NOT NULL,
        enrollment_id BIGINT NOT NULL,
        quiz_best_score INT NOT NULL DEFAULT 0,
        quiz_passed TINYINT(1) NOT NULL DEFAULT 0,
        quiz_passed_at DATETIME NULL,
        stage_completed TINYINT(1) NOT NULL DEFAULT 0,
        stage_completed_at DATETIME NULL,
        last_attempt_json LONGTEXT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_stage_progress_user_stage (user_id, program_id, stage_id),
        KEY idx_stage_progress_enrollment (enrollment_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.execute(`
      CREATE TABLE IF NOT EXISTS program_stage_quiz_attempts (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT NOT NULL,
        program_id BIGINT NOT NULL,
        stage_id BIGINT NOT NULL,
        enrollment_id BIGINT NOT NULL,
        score INT NOT NULL,
        correct_count INT NOT NULL,
        total_questions INT NOT NULL,
        passed TINYINT(1) NOT NULL,
        answers_json LONGTEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        KEY idx_quiz_attempts_user_stage (user_id, program_id, stage_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  })().catch((error) => {
    ensurePromise = null;
    throw error;
  });

  return ensurePromise;
}
