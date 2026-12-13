-- Migration 0012: structured Program detail content and certificate recipient snapshot.
-- Forward-only additive migration. This file is intentionally unapplied by this task.

ALTER TABLE certificates
  ADD COLUMN recipient_name VARCHAR(120) NULL AFTER holder_name,
  ADD COLUMN public_verification_token CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL AFTER recipient_name;

-- Preserve the already issued historical name as the initial recipient snapshot.
UPDATE certificates
SET recipient_name = holder_name
WHERE recipient_name IS NULL;

UPDATE certificates
SET public_verification_token = UPPER(HEX(RANDOM_BYTES(32)))
WHERE public_verification_token IS NULL;

ALTER TABLE certificates
  MODIFY COLUMN recipient_name VARCHAR(120) NOT NULL,
  MODIFY COLUMN public_verification_token CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  ADD UNIQUE KEY uq_certificates_public_verification_token (public_verification_token);

ALTER TABLE program_reviews
  ADD COLUMN updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

CREATE TABLE program_content (
  program_id BIGINT UNSIGNED NOT NULL,
  practical_activities JSON NULL,
  benefits JSON NULL,
  requirements JSON NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (program_id),
  CONSTRAINT fk_program_content_program
    FOREIGN KEY (program_id) REFERENCES programs(id)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  COMMENT='Structured learner-facing Program detail content';
