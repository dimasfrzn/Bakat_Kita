-- Migration 0009: Program catalog, curriculum version, enrollment integrity,
-- completion state, reviews, payments, and Program 01 content support.
-- Forward-only. MySQL DDL implicitly commits; see docs/database Phase 03 runbooks.
-- Historical draft remains outside db/migrations and is not executable.

SET NAMES utf8mb4 COLLATE utf8mb4_0900_ai_ci;

-- Fail before the first persistent DDL if the runner state, duplicate ordering,
-- or any target object is unexpected. The runner inserts 0009 as RUNNING first.
CREATE TEMPORARY TABLE _m009_preflight_guard (
  ok TINYINT NOT NULL,
  CONSTRAINT chk_m009_preflight_guard CHECK (ok = 1)
) ENGINE=InnoDB;

INSERT INTO _m009_preflight_guard (ok)
SELECT CASE WHEN
  (SELECT COUNT(*) FROM schema_migrations WHERE version BETWEEN '0001' AND '0008' AND status='APPLIED') = 8
  AND (SELECT COUNT(*) FROM schema_migrations WHERE version='0009' AND status='RUNNING') = 1
  AND (SELECT COUNT(*) FROM information_schema.tables
       WHERE table_schema=DATABASE() AND table_name IN ('programs','program_payments','curriculum_versions','program_reviews')) = 0
  AND (SELECT COUNT(*) FROM information_schema.columns
       WHERE table_schema=DATABASE() AND ((table_name='classes' AND column_name IN ('program_id','curriculum_version_id','published_program_key'))
         OR (table_name='modules' AND column_name='program_id')
         OR (table_name='materials' AND column_name IN ('class_id','is_required','completion_criteria'))
         OR (table_name='material_progress' AND column_name IN ('status','started_at','completion_evidence'))
         OR (table_name='enrollments' AND column_name IN ('program_id','curriculum_version_id','attempt_no','payment_id'))
         OR (table_name='quizzes' AND column_name='is_required')
         OR (table_name='quiz_questions' AND column_name IN ('source_key','position','explanation'))
         OR (table_name='projects' AND column_name='program_id')
         OR (table_name='certificates' AND column_name IN ('user_id','program_id')))) = 0
  AND (SELECT COUNT(*) FROM information_schema.triggers
       WHERE trigger_schema=DATABASE() AND trigger_name IN ('trg_program_reviews_lock_after_issue_update','trg_program_reviews_lock_after_issue_delete')) = 0
  AND (SELECT COUNT(*) FROM modules GROUP BY class_id,position HAVING COUNT(*) > 1 LIMIT 1) IS NULL
  AND (SELECT COUNT(*) FROM materials GROUP BY module_id,position HAVING COUNT(*) > 1 LIMIT 1) IS NULL
  AND (SELECT COUNT(*) FROM quiz_question_options GROUP BY quiz_question_id,position HAVING COUNT(*) > 1 LIMIT 1) IS NULL
  AND (SELECT COUNT(*) FROM enrollments WHERE status='ARCHIVED') = 0
  THEN 1 ELSE 0 END;

DROP TEMPORARY TABLE _m009_preflight_guard;

CREATE TABLE programs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  career_path_id BIGINT UNSIGNED NOT NULL,
  slug VARCHAR(80) NOT NULL,
  name VARCHAR(160) NOT NULL,
  description TEXT NULL,
  price_idr BIGINT UNSIGNED NULL DEFAULT NULL,
  currency CHAR(3) CHARACTER SET ascii COLLATE ascii_bin NOT NULL DEFAULT 'IDR',
  status ENUM('DRAFT','PUBLISHED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_programs_slug (slug),
  UNIQUE KEY uq_programs_id_path (id,career_path_id),
  CONSTRAINT fk_programs_career_path FOREIGN KEY (career_path_id) REFERENCES career_paths(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_programs_price_nonnegative CHECK (price_idr IS NULL OR price_idr >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Program catalog';

-- Minimal server-verified payment evidence. This stores provider facts only;
-- payment creation/webhooks/reconciliation remain service responsibilities.
CREATE TABLE program_payments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  program_id BIGINT UNSIGNED NOT NULL,
  provider VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  provider_payment_id VARCHAR(190) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  status ENUM('PENDING','PAID','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
  amount_idr BIGINT UNSIGNED NOT NULL,
  verified_paid_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_program_payments_provider (provider,provider_payment_id),
  UNIQUE KEY uq_program_payments_identity (id,user_id,program_id,verified_paid_at),
  KEY idx_program_payments_user_program_status (user_id,program_id,status),
  CONSTRAINT fk_program_payments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_program_payments_program FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_program_payments_verification CHECK (
    (status IN ('PAID','REFUNDED') AND verified_paid_at IS NOT NULL)
    OR (status IN ('PENDING','FAILED') AND verified_paid_at IS NULL)
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Verified Program payment references';

CREATE TABLE curriculum_versions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  program_id BIGINT UNSIGNED NOT NULL,
  version_no INT UNSIGNED NOT NULL,
  status ENUM('DRAFT','PUBLISHED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  title VARCHAR(160) NOT NULL,
  published_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  published_program_id BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status='PUBLISHED',program_id,NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_curriculum_versions_number (program_id,version_no),
  UNIQUE KEY uq_curriculum_versions_id_program (id,program_id),
  UNIQUE KEY uqg_curriculum_versions_published_program (published_program_id),
  CONSTRAINT fk_curriculum_versions_program FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_curriculum_versions_number CHECK (version_no > 0),
  CONSTRAINT chk_curriculum_versions_published_at CHECK ((status='PUBLISHED') = (published_at IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Immutable published curriculum snapshots';

-- Preserve legacy one-published-Class-per-Career-Path while adding a separate
-- Program publication slot. Draft Program classes may be unassigned until a
-- verified mentor owns them; legacy classes remain required to have an owner.
ALTER TABLE classes
  DROP INDEX uqg_classes_1,
  DROP COLUMN published_path_key,
  ADD COLUMN program_id BIGINT UNSIGNED NULL AFTER career_path_id,
  ADD COLUMN curriculum_version_id BIGINT UNSIGNED NULL AFTER program_id,
  MODIFY COLUMN owner_mentor_id BIGINT UNSIGNED NULL,
  ADD COLUMN published_path_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status='PUBLISHED' AND program_id IS NULL,career_path_id,NULL)) STORED AFTER updated_at,
  ADD COLUMN published_program_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status='PUBLISHED' AND program_id IS NOT NULL,program_id,NULL)) STORED AFTER published_path_key,
  ADD UNIQUE KEY uq_classes_id_program (id,program_id),
  ADD UNIQUE KEY uq_classes_program_version_tuple (id,program_id,curriculum_version_id),
  ADD UNIQUE KEY uq_classes_curriculum_version (curriculum_version_id),
  ADD UNIQUE KEY uqg_classes_published_program (published_program_key),
  ADD UNIQUE KEY uqg_classes_1 (published_path_key),
  ADD CONSTRAINT fk_classes_program_path FOREIGN KEY (program_id,career_path_id) REFERENCES programs(id,career_path_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_classes_version_program FOREIGN KEY (curriculum_version_id,program_id) REFERENCES curriculum_versions(id,program_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT chk_classes_program_version_pair CHECK ((program_id IS NULL AND curriculum_version_id IS NULL) OR (program_id IS NOT NULL AND curriculum_version_id IS NOT NULL)),
  ADD CONSTRAINT chk_classes_unassigned_draft CHECK (owner_mentor_id IS NOT NULL OR (program_id IS NOT NULL AND status='DRAFT'));

-- Program modules retain the legacy Class and skill relationships. The
-- generated skill key preserves legacy uniqueness and permits repeated skills
-- within the approved Program curriculum.
ALTER TABLE modules
  DROP INDEX uqg_modules_1,
  DROP FOREIGN KEY fk_modules_2,
  DROP COLUMN active_skill_key,
  ADD COLUMN program_id BIGINT UNSIGNED NULL AFTER class_id,
  MODIFY COLUMN primary_skill_id BIGINT UNSIGNED NULL,
  ADD COLUMN active_skill_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(is_active=1 AND program_id IS NULL,primary_skill_id,NULL)) STORED AFTER updated_at,
  ADD UNIQUE KEY uq_modules_id_class_program (id,class_id,program_id),
  ADD UNIQUE KEY uq_modules_id_program (id,program_id),
  ADD UNIQUE KEY uq_modules_class_position (class_id,position),
  ADD UNIQUE KEY uqg_modules_1 (class_id,active_skill_key),
  ADD CONSTRAINT fk_modules_program_class FOREIGN KEY (class_id,program_id) REFERENCES classes(id,program_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_modules_legacy_path_skill FOREIGN KEY (career_path_id,primary_skill_id) REFERENCES path_skills(career_path_id,skill_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT chk_modules_skill_for_legacy CHECK (primary_skill_id IS NOT NULL OR program_id IS NOT NULL);

ALTER TABLE materials
  ADD COLUMN class_id BIGINT UNSIGNED NULL AFTER module_id,
  ADD COLUMN summary TEXT NULL AFTER title,
  ADD COLUMN is_required BOOLEAN NULL DEFAULT NULL AFTER position,
  ADD COLUMN content_status ENUM('DRAFT','APPROVED') NOT NULL DEFAULT 'DRAFT' AFTER is_required,
  ADD COLUMN completion_criteria_type VARCHAR(40) NULL AFTER content_status,
  ADD COLUMN completion_criteria JSON NULL AFTER completion_criteria_type;

UPDATE materials m
JOIN modules md ON md.id=m.module_id
SET m.class_id=md.class_id
WHERE m.class_id IS NULL;

ALTER TABLE materials
  MODIFY COLUMN class_id BIGINT UNSIGNED NOT NULL,
  ADD UNIQUE KEY uq_materials_id_class (id,class_id),
  ADD UNIQUE KEY uq_materials_module_position (module_id,position),
  ADD CONSTRAINT fk_materials_module_class FOREIGN KEY (module_id,class_id) REFERENCES modules(id,class_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT chk_materials_single_locator CHECK (file_id IS NULL OR external_url IS NULL),
  ADD CONSTRAINT chk_materials_http_url CHECK (external_url IS NULL OR (external_url LIKE 'http://%' OR external_url LIKE 'https://%')),
  ADD CONSTRAINT chk_materials_required_criteria CHECK (is_required IS NULL OR is_required=0 OR (completion_criteria_type IS NOT NULL AND completion_criteria IS NOT NULL)),
  ADD CONSTRAINT chk_materials_criteria_pair CHECK ((completion_criteria_type IS NULL) = (completion_criteria IS NULL));

-- Existing rows in material_progress already mean completed. Keep their
-- completion timestamps and represent them as the completed state.
ALTER TABLE material_progress
  ADD COLUMN status ENUM('STARTED','COMPLETED') NOT NULL DEFAULT 'COMPLETED' AFTER module_id,
  ADD COLUMN started_at DATETIME NULL AFTER status,
  ADD COLUMN completion_evidence JSON NULL AFTER started_at;

ALTER TABLE material_progress
  MODIFY COLUMN completed_at DATETIME NULL,
  ADD CONSTRAINT chk_material_progress_state CHECK (
    (status='STARTED' AND started_at IS NOT NULL AND completed_at IS NULL)
    OR (status='COMPLETED' AND completed_at IS NOT NULL)
  );

ALTER TABLE enrollments
  ADD COLUMN program_id BIGINT UNSIGNED NULL AFTER class_id,
  ADD COLUMN curriculum_version_id BIGINT UNSIGNED NULL AFTER program_id,
  ADD COLUMN attempt_no INT UNSIGNED NULL AFTER curriculum_version_id,
  ADD COLUMN last_accessed_material_id BIGINT UNSIGNED NULL AFTER attempt_no,
  ADD COLUMN payment_id BIGINT UNSIGNED NULL AFTER last_accessed_material_id,
  ADD COLUMN payment_verified_at DATETIME NULL AFTER payment_id,
  ADD COLUMN archived_at DATETIME NULL AFTER payment_verified_at,
  ADD COLUMN archived_by BIGINT UNSIGNED NULL AFTER archived_at,
  ADD COLUMN archive_reason VARCHAR(500) NULL AFTER archived_by;

-- Deterministic legacy allocation: the existing UNIQUE(user_id,class_id)
-- proves every legacy pair is unique, so each row begins at attempt 1.
UPDATE enrollments SET attempt_no=1 WHERE attempt_no IS NULL;

ALTER TABLE enrollments
  MODIFY COLUMN attempt_no INT UNSIGNED NOT NULL,
  DROP INDEX uq_enrollments_1,
  DROP INDEX uqg_enrollments_1,
  DROP COLUMN active_user_key,
  ADD COLUMN active_user_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status='ACTIVE' AND program_id IS NULL,user_id,NULL)) STORED AFTER updated_at,
  ADD COLUMN active_program_user_id BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status='ACTIVE' AND program_id IS NOT NULL,user_id,NULL)) STORED AFTER active_user_key,
  ADD COLUMN active_program_id BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status='ACTIVE' AND program_id IS NOT NULL,program_id,NULL)) STORED AFTER active_program_user_id,
  ADD UNIQUE KEY uq_enrollments_user_class_attempt (user_id,class_id,attempt_no),
  ADD UNIQUE KEY uq_enrollments_id_user (id,user_id),
  ADD UNIQUE KEY uq_enrollments_id_user_program (id,user_id,program_id),
  ADD UNIQUE KEY uq_enrollments_class_program_version (id,class_id,program_id,curriculum_version_id),
  ADD UNIQUE KEY uqg_enrollments_legacy_active (active_user_key),
  ADD UNIQUE KEY uqg_enrollments_program_active (active_program_user_id,active_program_id),
  ADD KEY idx_enrollments_program_participants (program_id,status,user_id),
  ADD KEY idx_enrollments_archived_by (archived_by),
  ADD CONSTRAINT fk_enrollments_class_program_version FOREIGN KEY (class_id,program_id,curriculum_version_id) REFERENCES classes(id,program_id,curriculum_version_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_enrollments_last_material FOREIGN KEY (last_accessed_material_id,class_id) REFERENCES materials(id,class_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_enrollments_paid_payment FOREIGN KEY (payment_id,user_id,program_id,payment_verified_at) REFERENCES program_payments(id,user_id,program_id,verified_paid_at) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_enrollments_archived_by FOREIGN KEY (archived_by) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT chk_enrollments_attempt_positive CHECK (attempt_no > 0),
  ADD CONSTRAINT chk_enrollments_payment_pair CHECK ((payment_id IS NULL) = (payment_verified_at IS NULL)),
  ADD CONSTRAINT chk_enrollments_program_version_pair CHECK ((program_id IS NULL AND curriculum_version_id IS NULL) OR (program_id IS NOT NULL AND curriculum_version_id IS NOT NULL)),
  ADD CONSTRAINT chk_enrollments_archive_metadata CHECK (
    (status='ARCHIVED' AND archived_at IS NOT NULL AND archived_by IS NOT NULL AND archive_reason IS NOT NULL AND CHAR_LENGTH(TRIM(archive_reason)) BETWEEN 1 AND 500)
    OR (status<>'ARCHIVED' AND archived_at IS NULL AND archived_by IS NULL AND archive_reason IS NULL)
  );

-- Quizzes stay in their existing domain. NULL requiredness preserves legacy
-- meaning; Program 01 rows are explicitly required by the seeder.
ALTER TABLE quizzes
  ADD COLUMN is_required BOOLEAN NULL DEFAULT NULL AFTER questions_per_attempt;

ALTER TABLE quiz_questions
  ADD COLUMN source_key VARCHAR(100) NULL AFTER quiz_id,
  ADD COLUMN position SMALLINT UNSIGNED NULL AFTER source_key,
  ADD COLUMN explanation TEXT NULL AFTER question_text,
  ADD UNIQUE KEY uq_quiz_questions_source (source_key),
  ADD UNIQUE KEY uq_quiz_questions_position (quiz_id,position);

ALTER TABLE quiz_question_options
  ADD UNIQUE KEY uq_quiz_question_options_position (quiz_question_id,position);

-- Keep legacy project briefs required. Program draft projects may carry a
-- NULL brief only when their explicit Program identity matches the Module.
ALTER TABLE projects
  ADD COLUMN program_id BIGINT UNSIGNED NULL AFTER module_id,
  MODIFY COLUMN brief TEXT NULL,
  ADD KEY idx_projects_module_program (module_id,program_id),
  ADD CONSTRAINT fk_projects_module_program FOREIGN KEY (module_id,program_id) REFERENCES modules(id,program_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT chk_projects_brief_for_legacy CHECK (brief IS NOT NULL OR program_id IS NOT NULL);

-- Keep certificate history and source enrollment. New identity columns are
-- deterministically backfilled from the existing enrollment FK.
ALTER TABLE certificates
  ADD COLUMN user_id BIGINT UNSIGNED NULL AFTER enrollment_id,
  ADD COLUMN program_id BIGINT UNSIGNED NULL AFTER user_id;

UPDATE certificates c
JOIN enrollments e ON e.id=c.enrollment_id
SET c.user_id=e.user_id,
    c.program_id=e.program_id
WHERE c.user_id IS NULL;

ALTER TABLE certificates
  MODIFY COLUMN user_id BIGINT UNSIGNED NOT NULL,
  ADD COLUMN issued_program_user_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status='ISSUED' AND program_id IS NOT NULL,user_id,NULL)) STORED AFTER issued_enrollment_key,
  ADD COLUMN issued_program_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status='ISSUED' AND program_id IS NOT NULL,program_id,NULL)) STORED AFTER issued_program_user_key,
  ADD UNIQUE KEY uq_certificates_enrollment_user_program (enrollment_id,user_id,program_id),
  ADD UNIQUE KEY uqg_certificates_program_active (issued_program_user_key,issued_program_key),
  ADD CONSTRAINT fk_certificates_source_enrollment_user FOREIGN KEY (enrollment_id,user_id) REFERENCES enrollments(id,user_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  ADD CONSTRAINT fk_certificates_source_enrollment_identity FOREIGN KEY (enrollment_id,user_id,program_id) REFERENCES enrollments(id,user_id,program_id) ON DELETE RESTRICT ON UPDATE RESTRICT;

CREATE TABLE program_reviews (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  program_id BIGINT UNSIGNED NOT NULL,
  enrollment_id BIGINT UNSIGNED NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  review_text TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_program_reviews_user_program (user_id,program_id),
  UNIQUE KEY uq_program_reviews_id_enrollment (id,enrollment_id),
  KEY idx_program_reviews_rating (program_id,rating),
  CONSTRAINT fk_program_reviews_program FOREIGN KEY (program_id) REFERENCES programs(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_program_reviews_source_enrollment FOREIGN KEY (enrollment_id,user_id,program_id) REFERENCES enrollments(id,user_id,program_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_program_reviews_rating CHECK (rating BETWEEN 1 AND 5),
  CONSTRAINT chk_program_reviews_text_min CHECK (CHAR_LENGTH(TRIM(review_text)) >= 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Certificate-claim Program reviews';

CREATE TRIGGER trg_program_reviews_lock_after_issue_update
BEFORE UPDATE ON program_reviews
FOR EACH ROW
BEGIN
  IF EXISTS (
    SELECT 1 FROM certificates c
    WHERE c.user_id=OLD.user_id AND c.program_id=OLD.program_id AND c.status='ISSUED'
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Program review is immutable after certificate issuance';
  END IF;
END;

CREATE TRIGGER trg_program_reviews_lock_after_issue_delete
BEFORE DELETE ON program_reviews
FOR EACH ROW
BEGIN
  IF EXISTS (
    SELECT 1 FROM certificates c
    WHERE c.user_id=OLD.user_id AND c.program_id=OLD.program_id AND c.status='ISSUED'
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Program review is immutable after certificate issuance';
  END IF;
END;
