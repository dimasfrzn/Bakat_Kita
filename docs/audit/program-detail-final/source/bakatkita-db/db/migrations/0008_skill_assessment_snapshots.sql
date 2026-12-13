-- Migration 0008: immutable Skill Assessment question and option snapshots.
-- Existing migrations and learner data remain unchanged.

CREATE TABLE skill_assessment_question_snapshots (
  attempt_id BIGINT UNSIGNED NOT NULL,
  career_path_id BIGINT UNSIGNED NOT NULL,
  skill_id BIGINT UNSIGNED NOT NULL,
  skill_question_id BIGINT UNSIGNED NOT NULL,
  position SMALLINT UNSIGNED NOT NULL,
  question_text TEXT NOT NULL,
  PRIMARY KEY (attempt_id, skill_question_id),
  UNIQUE KEY uq_saqs_position (attempt_id, position),
  CONSTRAINT fk_saqs_attempt_path FOREIGN KEY (attempt_id, career_path_id)
    REFERENCES skill_assessment_attempts (id, career_path_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_saqs_path_skill FOREIGN KEY (career_path_id, skill_id)
    REFERENCES path_skills (career_path_id, skill_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_saqs_source_question FOREIGN KEY (skill_question_id)
    REFERENCES skill_questions (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Immutable assessment question snapshots';

CREATE TABLE skill_assessment_option_snapshots (
  attempt_id BIGINT UNSIGNED NOT NULL,
  skill_question_id BIGINT UNSIGNED NOT NULL,
  option_position TINYINT UNSIGNED NOT NULL,
  source_option_id BIGINT UNSIGNED NOT NULL,
  option_text VARCHAR(500) NOT NULL,
  is_correct BOOLEAN NOT NULL,
  PRIMARY KEY (attempt_id, skill_question_id, option_position),
  UNIQUE KEY uq_saos_source_option (attempt_id, skill_question_id, source_option_id),
  CONSTRAINT fk_saos_question_snapshot FOREIGN KEY (attempt_id, skill_question_id)
    REFERENCES skill_assessment_question_snapshots (attempt_id, skill_question_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_saos_source_option FOREIGN KEY (skill_question_id, source_option_id)
    REFERENCES skill_question_options (skill_question_id, id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Immutable assessment option snapshots with private answer key';

ALTER TABLE skill_assessment_answers
  ADD CONSTRAINT fk_saa_question_snapshot FOREIGN KEY (attempt_id, skill_question_id)
    REFERENCES skill_assessment_question_snapshots (attempt_id, skill_question_id) ON DELETE RESTRICT ON UPDATE RESTRICT;
