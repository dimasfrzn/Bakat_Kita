-- CreateTable
CREATE TABLE `achievements` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(50) NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `description` VARCHAR(255) NOT NULL,
    `trigger_event` VARCHAR(40) NOT NULL,
    `condition_type` ENUM('FIRST_TIME', 'COUNT_AT_LEAST', 'SCORE_AT_LEAST', 'ATTEMPT_AT_MOST') NOT NULL,
    `threshold` INTEGER UNSIGNED NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_achievements_1`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `audit_logs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `actor_id` BIGINT UNSIGNED NOT NULL,
    `action` VARCHAR(60) NOT NULL,
    `target_type` VARCHAR(40) NULL,
    `target_id` BIGINT UNSIGNED NULL,
    `details` JSON NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_audit_logs_1`(`actor_id`),
    INDEX `idx_audit_logs_created`(`created_at`),
    INDEX `idx_audit_logs_target`(`target_type`, `target_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `auth_tokens` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `token_hash` CHAR(64) NOT NULL,
    `type` ENUM('VERIFY_EMAIL', 'RESET_PASSWORD') NOT NULL,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `expires_at` DATETIME(0) NOT NULL,
    `used_at` DATETIME(0) NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_auth_tokens_1`(`token_hash`),
    INDEX `fk_auth_tokens_1`(`user_id`),
    INDEX `idx_auth_tokens_expires`(`expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `career_paths` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(80) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `description` TEXT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_career_paths_1`(`slug`),
    UNIQUE INDEX `uq_career_paths_2`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `certificates` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `certificate_code` VARCHAR(20) NOT NULL,
    `status` ENUM('ISSUED', 'REVOKED') NOT NULL DEFAULT 'ISSUED',
    `version_no` TINYINT UNSIGNED NOT NULL DEFAULT 1,
    `replaced_by_version` TINYINT UNSIGNED NULL,
    `revoke_reason` ENUM('PLAGIARISM', 'POLICY_VIOLATION', 'ISSUED_IN_ERROR', 'DATA_CORRECTION', 'OWNER_REQUEST') NULL,
    `enrollment_id` BIGINT UNSIGNED NOT NULL,
    `revoked_by` BIGINT UNSIGNED NULL,
    `replaced_by_id` BIGINT UNSIGNED NULL,
    `issued_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `revoked_at` DATETIME(0) NULL,
    `revoke_note` VARCHAR(500) NULL,
    `holder_name` VARCHAR(120) NOT NULL,
    `class_title` VARCHAR(160) NOT NULL,
    `mentor_name` VARCHAR(120) NOT NULL,
    `completed_at` DATETIME(0) NOT NULL,
    `issued_enrollment_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uq_certificates_1`(`certificate_code`),
    UNIQUE INDEX `uq_certificates_2`(`replaced_by_id`),
    UNIQUE INDEX `uqg_certificates_1`(`issued_enrollment_key`),
    INDEX `fk_certificates_2`(`revoked_by`),
    INDEX `fk_certificates_3`(`replaced_by_id`, `enrollment_id`, `replaced_by_version`),
    UNIQUE INDEX `uq_certificates_3`(`enrollment_id`, `version_no`),
    UNIQUE INDEX `uq_certificates_4`(`id`, `enrollment_id`, `version_no`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `class_moderations` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `decision` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `notes` VARCHAR(1000) NULL,
    `class_id` BIGINT UNSIGNED NOT NULL,
    `reviewed_by` BIGINT UNSIGNED NULL,
    `requested_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `decided_at` DATETIME(0) NULL,
    `open_class_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uqg_class_moderations_1`(`open_class_key`),
    INDEX `fk_class_moderations_1`(`class_id`),
    INDEX `fk_class_moderations_2`(`reviewed_by`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `classes` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `status` ENUM('DRAFT', 'PENDING_MODERATION', 'PUBLISHED', 'REJECTED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    `career_path_id` BIGINT UNSIGNED NOT NULL,
    `owner_mentor_id` BIGINT UNSIGNED NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `description` TEXT NULL,
    `published_at` DATETIME(0) NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `published_path_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uqg_classes_1`(`published_path_key`),
    INDEX `fk_classes_1`(`career_path_id`),
    INDEX `fk_classes_2`(`owner_mentor_id`),
    UNIQUE INDEX `uq_classes_1`(`id`, `career_path_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `consents` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `document_type` ENUM('PRIVACY_POLICY', 'TERMS') NOT NULL,
    `document_version` VARCHAR(20) NOT NULL,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `accepted_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_consents_1`(`user_id`, `document_type`, `document_version`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `discovery_answers` (
    `attempt_id` BIGINT UNSIGNED NOT NULL,
    `question_id` BIGINT UNSIGNED NOT NULL,
    `value` TINYINT UNSIGNED NULL,

    INDEX `fk_discovery_answers_2`(`question_id`),
    PRIMARY KEY (`attempt_id`, `question_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `discovery_attempts` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `status` ENUM('IN_PROGRESS', 'COMPLETED') NOT NULL DEFAULT 'IN_PROGRESS',
    `user_id` BIGINT UNSIGNED NOT NULL,
    `score_r` DECIMAL(6, 2) NULL,
    `score_i` DECIMAL(6, 2) NULL,
    `score_a` DECIMAL(6, 2) NULL,
    `score_s` DECIMAL(6, 2) NULL,
    `score_e` DECIMAL(6, 2) NULL,
    `score_c` DECIMAL(6, 2) NULL,
    `started_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `completed_at` DATETIME(0) NULL,
    `open_user_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uqg_discovery_attempts_1`(`open_user_key`),
    INDEX `fk_discovery_attempts_1`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `discovery_questions` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `dimension` ENUM('R', 'I', 'A', 'S', 'E', 'C') NOT NULL,
    `statement` VARCHAR(300) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `discovery_recommendations` (
    `attempt_id` BIGINT UNSIGNED NOT NULL,
    `rank_no` TINYINT UNSIGNED NOT NULL,
    `profile_version` INTEGER UNSIGNED NOT NULL,
    `career_path_id` BIGINT UNSIGNED NOT NULL,
    `correlation` DECIMAL(5, 4) NOT NULL,
    `match_percent` DECIMAL(5, 2) NOT NULL,

    INDEX `fk_discovery_recommendations_3`(`career_path_id`, `profile_version`),
    UNIQUE INDEX `uq_discovery_recommendations_1`(`attempt_id`, `career_path_id`),
    PRIMARY KEY (`attempt_id`, `rank_no`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `enrollments` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `status` ENUM('ACTIVE', 'COMPLETED', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    `user_id` BIGINT UNSIGNED NOT NULL,
    `class_id` BIGINT UNSIGNED NULL,
    `program_id` BIGINT UNSIGNED NULL,
    `order_id` BIGINT UNSIGNED NULL,
    `payment_id` BIGINT UNSIGNED NULL,
    `payment_verified_at` DATETIME(0) NULL,
    `enrolled_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `completed_at` DATETIME(0) NULL,
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `active_user_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uqg_enrollments_1`(`active_user_key`),
    INDEX `fk_enrollments_2`(`class_id`),
    UNIQUE INDEX `uq_enrollments_1`(`user_id`, `class_id`),
    UNIQUE INDEX `uq_enrollments_user_program`(`user_id`, `program_id`),
    UNIQUE INDEX `uq_enrollments_2`(`id`, `class_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `files` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `storage_key` VARCHAR(190) NOT NULL,
    `purpose` ENUM('AVATAR', 'MATERIAL', 'SUBMISSION') NOT NULL,
    `uploaded_by` BIGINT UNSIGNED NOT NULL,
    `original_name` VARCHAR(255) NOT NULL,
    `mime_type` VARCHAR(100) NOT NULL,
    `size_bytes` INTEGER UNSIGNED NOT NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_files_1`(`storage_key`),
    INDEX `fk_files_1`(`uploaded_by`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `material_progress` (
    `module_progress_id` BIGINT UNSIGNED NOT NULL,
    `material_id` BIGINT UNSIGNED NOT NULL,
    `module_id` BIGINT UNSIGNED NOT NULL,
    `completed_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_material_progress_1`(`module_progress_id`, `module_id`),
    INDEX `fk_material_progress_2`(`material_id`, `module_id`),
    PRIMARY KEY (`module_progress_id`, `material_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `materials` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `module_id` BIGINT UNSIGNED NOT NULL,
    `file_id` BIGINT UNSIGNED NULL,
    `material_type` ENUM('TEXT', 'VIDEO_LINK', 'FILE') NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `content_text` MEDIUMTEXT NULL,
    `external_url` VARCHAR(500) NULL,
    `position` SMALLINT UNSIGNED NOT NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_materials_1`(`module_id`),
    INDEX `fk_materials_2`(`file_id`),
    UNIQUE INDEX `uq_materials_1`(`id`, `module_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `mentor_profiles` (
    `user_id` BIGINT UNSIGNED NOT NULL,
    `verification_status` ENUM('PENDING', 'VERIFIED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `verified_by` BIGINT UNSIGNED NULL,
    `expertise` VARCHAR(255) NULL,
    `bio` TEXT NULL,
    `portfolio_url` VARCHAR(255) NULL,
    `verification_notes` VARCHAR(500) NULL,
    `verified_at` DATETIME(0) NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_mentor_profiles_2`(`verified_by`),
    PRIMARY KEY (`user_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `module_progress` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `status` ENUM('LOCKED', 'AVAILABLE', 'IN_PROGRESS', 'COMPLETED') NOT NULL DEFAULT 'LOCKED',
    `enrollment_id` BIGINT UNSIGNED NOT NULL,
    `class_id` BIGINT UNSIGNED NOT NULL,
    `module_id` BIGINT UNSIGNED NOT NULL,
    `is_mastered` BOOLEAN NOT NULL DEFAULT false,
    `started_at` DATETIME(0) NULL,
    `completed_at` DATETIME(0) NULL,
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_module_progress_1`(`enrollment_id`, `class_id`),
    INDEX `fk_module_progress_2`(`module_id`, `class_id`),
    UNIQUE INDEX `uq_module_progress_1`(`enrollment_id`, `module_id`),
    UNIQUE INDEX `uq_module_progress_2`(`id`, `module_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `modules` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `class_id` BIGINT UNSIGNED NOT NULL,
    `career_path_id` BIGINT UNSIGNED NOT NULL,
    `primary_skill_id` BIGINT UNSIGNED NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `summary` TEXT NULL,
    `position` SMALLINT UNSIGNED NOT NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `active_skill_key` BIGINT UNSIGNED NULL,

    INDEX `fk_modules_1`(`class_id`, `career_path_id`),
    INDEX `fk_modules_2`(`career_path_id`, `primary_skill_id`),
    UNIQUE INDEX `uq_modules_1`(`id`, `class_id`),
    UNIQUE INDEX `uqg_modules_1`(`class_id`, `active_skill_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `notifications` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `type` VARCHAR(40) NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `body` VARCHAR(500) NULL,
    `link_url` VARCHAR(255) NULL,
    `read_at` DATETIME(0) NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `idx_notifications_user_read`(`user_id`, `read_at`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `oauth_accounts` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `provider` VARCHAR(30) NOT NULL,
    `provider_account_id` VARCHAR(190) NOT NULL,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_oauth_accounts_1`(`provider`, `provider_account_id`),
    UNIQUE INDEX `uq_oauth_accounts_2`(`user_id`, `provider`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `path_riasec_profiles` (
    `career_path_id` BIGINT UNSIGNED NOT NULL,
    `version` INTEGER UNSIGNED NOT NULL,
    `is_current` BOOLEAN NOT NULL,
    `created_by` BIGINT UNSIGNED NULL,
    `r` TINYINT UNSIGNED NOT NULL,
    `i` TINYINT UNSIGNED NOT NULL,
    `a` TINYINT UNSIGNED NOT NULL,
    `s` TINYINT UNSIGNED NOT NULL,
    `e` TINYINT UNSIGNED NOT NULL,
    `c` TINYINT UNSIGNED NOT NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `current_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uqg_path_riasec_profiles_1`(`current_key`),
    INDEX `fk_path_riasec_profiles_2`(`created_by`),
    PRIMARY KEY (`career_path_id`, `version`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `path_skills` (
    `career_path_id` BIGINT UNSIGNED NOT NULL,
    `skill_id` BIGINT UNSIGNED NOT NULL,
    `skill_type` ENUM('CORE', 'SUPPORT') NOT NULL DEFAULT 'CORE',
    `target_level` TINYINT UNSIGNED NOT NULL,
    `weight` DECIMAL(4, 2) NOT NULL DEFAULT 1.00,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_path_skills_2`(`skill_id`),
    PRIMARY KEY (`career_path_id`, `skill_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `profiles` (
    `user_id` BIGINT UNSIGNED NOT NULL,
    `avatar_file_id` BIGINT UNSIGNED NULL,
    `full_name` VARCHAR(120) NOT NULL,
    `headline` VARCHAR(160) NULL,
    `bio` TEXT NULL,
    `linkedin_url` VARCHAR(255) NULL,
    `github_url` VARCHAR(255) NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_profiles_2`(`avatar_file_id`),
    PRIMARY KEY (`user_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `project_progress` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `status` ENUM('LOCKED', 'AVAILABLE', 'SUBMITTED', 'IN_REVIEW', 'REVISION_REQUESTED', 'APPROVED', 'REVISION_LIMIT') NOT NULL DEFAULT 'LOCKED',
    `current_attempt_no` TINYINT UNSIGNED NOT NULL DEFAULT 0,
    `max_attempts` TINYINT UNSIGNED NOT NULL DEFAULT 4,
    `module_progress_id` BIGINT UNSIGNED NOT NULL,
    `module_id` BIGINT UNSIGNED NOT NULL,
    `project_id` BIGINT UNSIGNED NOT NULL,
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_project_progress_1`(`module_progress_id`),
    INDEX `fk_project_progress_1`(`module_progress_id`, `module_id`),
    INDEX `fk_project_progress_2`(`project_id`, `module_id`),
    UNIQUE INDEX `uq_project_progress_2`(`id`, `project_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `projects` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `module_id` BIGINT UNSIGNED NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `brief` TEXT NOT NULL,
    `submission_rules` VARCHAR(500) NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_projects_1`(`module_id`),
    UNIQUE INDEX `uq_projects_2`(`id`, `module_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quiz_attempt_answers` (
    `attempt_id` BIGINT UNSIGNED NOT NULL,
    `quiz_question_id` BIGINT UNSIGNED NOT NULL,
    `position` SMALLINT UNSIGNED NOT NULL,
    `quiz_id` BIGINT UNSIGNED NOT NULL,
    `selected_option_id` BIGINT UNSIGNED NULL,
    `is_correct` BOOLEAN NULL,
    `answered_at` DATETIME(0) NULL,

    INDEX `fk_quiz_attempt_answers_1`(`attempt_id`, `quiz_id`),
    INDEX `fk_quiz_attempt_answers_2`(`quiz_id`, `quiz_question_id`),
    INDEX `fk_quiz_attempt_answers_3`(`quiz_question_id`, `selected_option_id`),
    UNIQUE INDEX `uq_quiz_attempt_answers_1`(`attempt_id`, `position`),
    PRIMARY KEY (`attempt_id`, `quiz_question_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quiz_attempts` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `status` ENUM('IN_PROGRESS', 'PASSED', 'FAILED') NOT NULL DEFAULT 'IN_PROGRESS',
    `module_progress_id` BIGINT UNSIGNED NOT NULL,
    `module_id` BIGINT UNSIGNED NOT NULL,
    `quiz_id` BIGINT UNSIGNED NOT NULL,
    `pass_percent` TINYINT UNSIGNED NOT NULL,
    `questions_per_attempt` TINYINT UNSIGNED NOT NULL,
    `started_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `deadline_at` DATETIME(0) NULL,
    `finished_at` DATETIME(0) NULL,
    `score_percent` DECIMAL(5, 2) NULL,
    `timed_out` BOOLEAN NOT NULL DEFAULT false,
    `open_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uqg_quiz_attempts_1`(`open_key`),
    INDEX `fk_quiz_attempts_1`(`module_progress_id`, `module_id`),
    INDEX `fk_quiz_attempts_2`(`quiz_id`, `module_id`),
    INDEX `idx_quiz_attempts_daily`(`module_progress_id`, `started_at`),
    UNIQUE INDEX `uq_quiz_attempts_1`(`id`, `quiz_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quiz_question_options` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `is_correct` BOOLEAN NOT NULL,
    `quiz_question_id` BIGINT UNSIGNED NOT NULL,
    `option_text` VARCHAR(500) NOT NULL,
    `position` TINYINT UNSIGNED NOT NULL DEFAULT 1,
    `correct_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uqg_quiz_question_options_1`(`correct_key`),
    UNIQUE INDEX `uq_quiz_question_options_1`(`quiz_question_id`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quiz_questions` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `quiz_id` BIGINT UNSIGNED NOT NULL,
    `question_text` TEXT NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_quiz_questions_1`(`quiz_id`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quizzes` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `module_id` BIGINT UNSIGNED NOT NULL,
    `pass_percent` TINYINT UNSIGNED NOT NULL DEFAULT 70,
    `questions_per_attempt` TINYINT UNSIGNED NOT NULL,
    `time_limit_minutes` SMALLINT UNSIGNED NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_quizzes_1`(`module_id`),
    UNIQUE INDEX `uq_quizzes_2`(`id`, `module_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `review_assignments` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `status` ENUM('ACTIVE', 'COMPLETED', 'REASSIGNED') NOT NULL DEFAULT 'ACTIVE',
    `submission_id` BIGINT UNSIGNED NOT NULL,
    `mentor_id` BIGINT UNSIGNED NOT NULL,
    `assigned_by` BIGINT UNSIGNED NULL,
    `assigned_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `due_at` DATETIME(0) NOT NULL,
    `completed_at` DATETIME(0) NULL,
    `active_submission_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uqg_review_assignments_1`(`active_submission_key`),
    INDEX `fk_review_assignments_1`(`submission_id`),
    INDEX `fk_review_assignments_3`(`assigned_by`),
    INDEX `idx_review_assignments_mentor`(`mentor_id`, `status`),
    UNIQUE INDEX `uq_review_assignments_1`(`id`, `submission_id`, `mentor_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `review_scores` (
    `review_id` BIGINT UNSIGNED NOT NULL,
    `criterion_id` BIGINT UNSIGNED NOT NULL,
    `score` TINYINT UNSIGNED NOT NULL,
    `rubric_id` BIGINT UNSIGNED NOT NULL,
    `comment` VARCHAR(500) NULL,

    INDEX `fk_review_scores_1`(`review_id`, `rubric_id`),
    INDEX `fk_review_scores_2`(`rubric_id`, `criterion_id`),
    PRIMARY KEY (`review_id`, `criterion_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reviews` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `status` ENUM('DRAFT', 'FINAL', 'SUPERSEDED') NOT NULL DEFAULT 'DRAFT',
    `submission_id` BIGINT UNSIGNED NOT NULL,
    `rubric_id` BIGINT UNSIGNED NOT NULL,
    `assignment_id` BIGINT UNSIGNED NOT NULL,
    `reviewer_id` BIGINT UNSIGNED NOT NULL,
    `superseded_by` BIGINT UNSIGNED NULL,
    `total_score` DECIMAL(5, 2) NULL,
    `verdict` ENUM('APPROVED', 'REVISION') NULL,
    `approve_threshold` TINYINT UNSIGNED NOT NULL DEFAULT 75,
    `feedback` TEXT NULL,
    `reviewed_at` DATETIME(0) NULL,
    `superseded_at` DATETIME(0) NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `current_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uqg_reviews_1`(`current_key`),
    INDEX `fk_reviews_1`(`submission_id`, `rubric_id`),
    INDEX `fk_reviews_2`(`assignment_id`, `submission_id`, `reviewer_id`),
    INDEX `fk_reviews_3`(`superseded_by`),
    UNIQUE INDEX `uq_reviews_1`(`id`, `rubric_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `roadmap_items` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `position` SMALLINT UNSIGNED NOT NULL,
    `roadmap_id` BIGINT UNSIGNED NOT NULL,
    `class_id` BIGINT UNSIGNED NOT NULL,
    `module_id` BIGINT UNSIGNED NOT NULL,
    `gap` TINYINT UNSIGNED NOT NULL DEFAULT 0,
    `priority` DECIMAL(6, 2) NOT NULL DEFAULT 0.00,
    `mastered` BOOLEAN NOT NULL DEFAULT false,

    INDEX `fk_roadmap_items_1`(`roadmap_id`, `class_id`),
    INDEX `fk_roadmap_items_2`(`module_id`, `class_id`),
    UNIQUE INDEX `uq_roadmap_items_1`(`roadmap_id`, `module_id`),
    UNIQUE INDEX `uq_roadmap_items_2`(`roadmap_id`, `position`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `roadmaps` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `status` ENUM('ACTIVE', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    `enrollment_id` BIGINT UNSIGNED NOT NULL,
    `class_id` BIGINT UNSIGNED NOT NULL,
    `assessment_attempt_id` BIGINT UNSIGNED NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `active_enrollment_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uqg_roadmaps_1`(`active_enrollment_key`),
    INDEX `fk_roadmaps_1`(`enrollment_id`, `class_id`),
    INDEX `fk_roadmaps_2`(`assessment_attempt_id`),
    UNIQUE INDEX `uq_roadmaps_1`(`id`, `class_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rubric_criteria` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `rubric_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `description` VARCHAR(500) NULL,
    `weight_percent` TINYINT UNSIGNED NOT NULL,
    `position` TINYINT UNSIGNED NOT NULL DEFAULT 1,

    UNIQUE INDEX `uq_rubric_criteria_1`(`rubric_id`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rubrics` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `version` INTEGER UNSIGNED NOT NULL,
    `is_current` BOOLEAN NOT NULL,
    `project_id` BIGINT UNSIGNED NOT NULL,
    `created_by` BIGINT UNSIGNED NOT NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `current_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uqg_rubrics_1`(`current_key`),
    INDEX `fk_rubrics_2`(`created_by`),
    UNIQUE INDEX `uq_rubrics_1`(`project_id`, `version`),
    UNIQUE INDEX `uq_rubrics_2`(`id`, `project_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `satisfaction_surveys` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `rating` TINYINT UNSIGNED NOT NULL,
    `enrollment_id` BIGINT UNSIGNED NOT NULL,
    `comment` VARCHAR(1000) NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_satisfaction_surveys_1`(`enrollment_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `schema_migrations` (
    `version` CHAR(4) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `checksum` CHAR(64) NOT NULL,
    `status` ENUM('RUNNING', 'APPLIED', 'FAILED') NOT NULL,
    `started_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `finished_at` DATETIME(0) NULL,
    `duration_ms` INTEGER UNSIGNED NULL,
    `error_message` TEXT NULL,

    PRIMARY KEY (`version`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `skill_assessment_answers` (
    `attempt_id` BIGINT UNSIGNED NOT NULL,
    `skill_question_id` BIGINT UNSIGNED NOT NULL,
    `position` SMALLINT UNSIGNED NOT NULL,
    `selected_option_id` BIGINT UNSIGNED NULL,
    `is_correct` BOOLEAN NULL,
    `answered_at` DATETIME(0) NULL,

    INDEX `fk_skill_assessment_answers_3`(`skill_question_id`, `selected_option_id`),
    UNIQUE INDEX `uq_skill_assessment_answers_1`(`attempt_id`, `position`),
    PRIMARY KEY (`attempt_id`, `skill_question_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `skill_assessment_attempts` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `status` ENUM('IN_PROGRESS', 'COMPLETED') NOT NULL DEFAULT 'IN_PROGRESS',
    `user_id` BIGINT UNSIGNED NOT NULL,
    `career_path_id` BIGINT UNSIGNED NOT NULL,
    `questions_per_skill` TINYINT UNSIGNED NOT NULL,
    `deadline_at` DATETIME(0) NULL,
    `started_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `completed_at` DATETIME(0) NULL,
    `open_user_key` BIGINT UNSIGNED NULL,

    INDEX `idx_saa_user_path`(`user_id`, `career_path_id`, `started_at`),
    UNIQUE INDEX `uq_skill_assessment_attempts_1`(`id`, `career_path_id`),
    UNIQUE INDEX `uqg_skill_assessment_attempts_1`(`career_path_id`, `open_user_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `skill_assessment_option_snapshots` (
    `attempt_id` BIGINT UNSIGNED NOT NULL,
    `skill_question_id` BIGINT UNSIGNED NOT NULL,
    `option_position` TINYINT UNSIGNED NOT NULL,
    `source_option_id` BIGINT UNSIGNED NOT NULL,
    `option_text` VARCHAR(500) NOT NULL,
    `is_correct` BOOLEAN NOT NULL,

    INDEX `fk_saos_source_option`(`skill_question_id`, `source_option_id`),
    UNIQUE INDEX `uq_saos_source_option`(`attempt_id`, `skill_question_id`, `source_option_id`),
    PRIMARY KEY (`attempt_id`, `skill_question_id`, `option_position`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `skill_assessment_question_snapshots` (
    `attempt_id` BIGINT UNSIGNED NOT NULL,
    `career_path_id` BIGINT UNSIGNED NOT NULL,
    `skill_id` BIGINT UNSIGNED NOT NULL,
    `skill_question_id` BIGINT UNSIGNED NOT NULL,
    `position` SMALLINT UNSIGNED NOT NULL,
    `question_text` TEXT NOT NULL,

    INDEX `fk_saqs_attempt_path`(`attempt_id`, `career_path_id`),
    INDEX `fk_saqs_path_skill`(`career_path_id`, `skill_id`),
    INDEX `fk_saqs_source_question`(`skill_question_id`),
    UNIQUE INDEX `uq_saqs_position`(`attempt_id`, `position`),
    PRIMARY KEY (`attempt_id`, `skill_question_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `skill_assessment_results` (
    `attempt_id` BIGINT UNSIGNED NOT NULL,
    `skill_id` BIGINT UNSIGNED NOT NULL,
    `career_path_id` BIGINT UNSIGNED NOT NULL,
    `level` TINYINT UNSIGNED NOT NULL,
    `correct_count` TINYINT UNSIGNED NOT NULL,
    `total_count` TINYINT UNSIGNED NOT NULL,

    INDEX `fk_skill_assessment_results_1`(`attempt_id`, `career_path_id`),
    INDEX `fk_skill_assessment_results_2`(`career_path_id`, `skill_id`),
    PRIMARY KEY (`attempt_id`, `skill_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `skill_prerequisites` (
    `career_path_id` BIGINT UNSIGNED NOT NULL,
    `skill_id` BIGINT UNSIGNED NOT NULL,
    `prerequisite_skill_id` BIGINT UNSIGNED NOT NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_skill_prerequisites_2`(`career_path_id`, `prerequisite_skill_id`),
    PRIMARY KEY (`career_path_id`, `skill_id`, `prerequisite_skill_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `skill_question_options` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `is_correct` BOOLEAN NOT NULL,
    `skill_question_id` BIGINT UNSIGNED NOT NULL,
    `option_text` VARCHAR(500) NOT NULL,
    `position` TINYINT UNSIGNED NOT NULL DEFAULT 1,
    `correct_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uqg_skill_question_options_1`(`correct_key`),
    UNIQUE INDEX `uq_skill_question_options_1`(`skill_question_id`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `skill_questions` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `skill_id` BIGINT UNSIGNED NOT NULL,
    `question_text` TEXT NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_skill_questions_1`(`skill_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `skills` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `description` TEXT NULL,
    `level_descriptions` JSON NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_skills_1`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `status_history` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `entity_type` ENUM('USER', 'MENTOR_PROFILE', 'CLASS', 'ENROLLMENT', 'PROJECT_PROGRESS', 'CERTIFICATE') NOT NULL,
    `entity_id` BIGINT UNSIGNED NOT NULL,
    `actor_id` BIGINT UNSIGNED NULL,
    `from_status` VARCHAR(30) NULL,
    `to_status` VARCHAR(30) NOT NULL,
    `reason` VARCHAR(500) NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_status_history_1`(`actor_id`),
    INDEX `idx_status_history_entity`(`entity_type`, `entity_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `submissions` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `attempt_no` TINYINT UNSIGNED NOT NULL,
    `status` ENUM('SUBMITTED', 'IN_REVIEW', 'REVIEWED') NOT NULL DEFAULT 'SUBMITTED',
    `project_progress_id` BIGINT UNSIGNED NOT NULL,
    `project_id` BIGINT UNSIGNED NOT NULL,
    `rubric_id` BIGINT UNSIGNED NOT NULL,
    `file_id` BIGINT UNSIGNED NULL,
    `link_url` VARCHAR(500) NULL,
    `note` TEXT NULL,
    `submitted_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `open_progress_key` BIGINT UNSIGNED NULL,

    UNIQUE INDEX `uqg_submissions_1`(`open_progress_key`),
    INDEX `fk_submissions_1`(`project_progress_id`, `project_id`),
    INDEX `fk_submissions_2`(`rubric_id`, `project_id`),
    INDEX `fk_submissions_3`(`file_id`),
    INDEX `idx_submissions_sla`(`status`, `submitted_at`),
    UNIQUE INDEX `uq_submissions_1`(`project_progress_id`, `attempt_no`),
    UNIQUE INDEX `uq_submissions_2`(`id`, `rubric_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `system_settings` (
    `setting_key` VARCHAR(80) NOT NULL,
    `updated_by` BIGINT UNSIGNED NULL,
    `setting_value` VARCHAR(255) NOT NULL,
    `description` VARCHAR(255) NULL,
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `fk_system_settings_1`(`updated_by`),
    PRIMARY KEY (`setting_key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_achievements` (
    `user_id` BIGINT UNSIGNED NOT NULL,
    `achievement_id` BIGINT UNSIGNED NOT NULL,
    `source_type` ENUM('QUIZ_ATTEMPT', 'PROJECT_PROGRESS', 'MODULE_PROGRESS', 'ENROLLMENT', 'DISCOVERY_ATTEMPT', 'SKILL_ASSESSMENT_ATTEMPT') NULL,
    `source_id` BIGINT UNSIGNED NULL,
    `awarded_by` BIGINT UNSIGNED NULL,
    `revoked_by` BIGINT UNSIGNED NULL,
    `awarded_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `revoked_at` DATETIME(0) NULL,
    `revoke_reason` VARCHAR(255) NULL,

    INDEX `fk_user_achievements_2`(`achievement_id`),
    INDEX `fk_user_achievements_3`(`awarded_by`),
    INDEX `fk_user_achievements_4`(`revoked_by`),
    PRIMARY KEY (`user_id`, `achievement_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(190) NOT NULL,
    `role` ENUM('USER', 'MENTOR', 'ADMIN') NOT NULL,
    `status` ENUM('UNVERIFIED', 'ACTIVE', 'SUSPENDED', 'DELETED') NOT NULL DEFAULT 'UNVERIFIED',
    `password_hash` VARCHAR(255) NULL,
    `email_verified_at` DATETIME(0) NULL,
    `last_login_at` DATETIME(0) NULL,
    `deleted_at` DATETIME(0) NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_users_1`(`email`),
    INDEX `idx_users_role_status`(`role`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `programs` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(120) NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `description` TEXT NOT NULL,
    `category` VARCHAR(40) NOT NULL,
    `category_label` VARCHAR(80) NOT NULL,
    `price_idr` INTEGER UNSIGNED NOT NULL,
    `currency` VARCHAR(10) NOT NULL DEFAULT 'IDR',
    `image_url` VARCHAR(255) NULL,
    `audience` VARCHAR(255) NULL,
    `skills` JSON NULL,
    `outcomes` JSON NULL,
    `benefits` JSON NULL,
    `career_path_id` BIGINT UNSIGNED NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_programs_slug`(`slug`),
    INDEX `idx_programs_career_path`(`career_path_id`),
    INDEX `idx_programs_category_active`(`category`, `is_active`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `coupons` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(40) NOT NULL,
    `discount_type` ENUM('PERCENT', 'FIXED') NOT NULL DEFAULT 'PERCENT',
    `discount_value` INTEGER UNSIGNED NOT NULL,
    `max_uses` INTEGER UNSIGNED NULL,
    `used_count` INTEGER UNSIGNED NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `expires_at` DATETIME(0) NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_coupons_code`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `program_stages` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `stage_code` VARCHAR(100) NOT NULL,
    `program_id` BIGINT UNSIGNED NOT NULL,
    `stage_number` TINYINT UNSIGNED NOT NULL,
    `level` VARCHAR(40) NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `goal` TEXT NULL,
    `requires_passing_stage_code` VARCHAR(100) NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_program_stages_code`(`stage_code`),
    UNIQUE INDEX `uq_program_stages_order`(`program_id`, `stage_number`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `program_lessons` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `lesson_code` VARCHAR(100) NOT NULL,
    `stage_id` BIGINT UNSIGNED NOT NULL,
    `order_no` SMALLINT UNSIGNED NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `description` TEXT NULL,
    `video_url` VARCHAR(255) NULL,
    `is_required` BOOLEAN NOT NULL DEFAULT true,
    `content_status` VARCHAR(30) NOT NULL DEFAULT 'PUBLISHED',
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_program_lessons_code`(`lesson_code`),
    UNIQUE INDEX `uq_program_lessons_order`(`stage_id`, `order_no`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `program_quizzes` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `quiz_code` VARCHAR(100) NOT NULL,
    `stage_id` BIGINT UNSIGNED NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `description` TEXT NULL,
    `passing_score` TINYINT UNSIGNED NOT NULL DEFAULT 75,
    `unlock_next_stage_on_pass` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_program_quizzes_code`(`quiz_code`),
    UNIQUE INDEX `uq_program_quizzes_stage`(`stage_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `program_quiz_questions` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `question_code` VARCHAR(100) NOT NULL,
    `quiz_id` BIGINT UNSIGNED NOT NULL,
    `order_no` SMALLINT UNSIGNED NOT NULL,
    `question_text` TEXT NOT NULL,
    `correct_option_key` VARCHAR(10) NOT NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_program_quiz_questions_code`(`question_code`),
    UNIQUE INDEX `uq_program_quiz_questions_order`(`quiz_id`, `order_no`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `program_quiz_options` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `question_id` BIGINT UNSIGNED NOT NULL,
    `option_key` VARCHAR(10) NOT NULL,
    `option_text` TEXT NOT NULL,

    UNIQUE INDEX `uq_program_quiz_options_key`(`question_id`, `option_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `program_orders` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_code` VARCHAR(60) NOT NULL,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `program_id` BIGINT UNSIGNED NOT NULL,
    `coupon_id` BIGINT UNSIGNED NULL,
    `coupon_code` VARCHAR(40) NULL,
    `original_price_idr` INTEGER UNSIGNED NOT NULL,
    `discount_idr` INTEGER UNSIGNED NOT NULL DEFAULT 0,
    `total_idr` INTEGER UNSIGNED NOT NULL,
    `payment_method` ENUM('QRIS', 'VIRTUAL_ACCOUNT', 'CARD') NOT NULL,
    `bank_code` VARCHAR(30) NULL,
    `gateway_trx_id` VARCHAR(120) NULL,
    `status` ENUM('PENDING', 'PAID', 'EXPIRED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `expires_at` DATETIME(0) NULL,
    `paid_at` DATETIME(0) NULL,
    `metadata_json` JSON NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_program_orders_code`(`order_code`),
    INDEX `idx_program_orders_user_status`(`user_id`, `status`),
    INDEX `idx_program_orders_program`(`program_id`),
    INDEX `idx_program_orders_coupon`(`coupon_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `program_payments` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `payment_code` VARCHAR(60) NOT NULL,
    `order_id` BIGINT UNSIGNED NOT NULL,
    `amount_idr` INTEGER UNSIGNED NOT NULL,
    `payment_method` ENUM('QRIS', 'VIRTUAL_ACCOUNT', 'CARD') NOT NULL,
    `bank_code` VARCHAR(30) NULL,
    `va_number` VARCHAR(40) NULL,
    `qris_payload` TEXT NULL,
    `status` ENUM('PENDING', 'SUCCESS', 'FAILED', 'EXPIRED') NOT NULL DEFAULT 'PENDING',
    `external_ref` VARCHAR(120) NULL,
    `gateway_trx_id` VARCHAR(120) NULL,
    `paid_at` DATETIME(0) NULL,
    `expired_at` DATETIME(0) NULL,
    `metadata_json` JSON NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `uq_program_payments_code`(`payment_code`),
    INDEX `idx_program_payments_order_status`(`order_id`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `audit_logs` ADD CONSTRAINT `fk_audit_logs_1` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `auth_tokens` ADD CONSTRAINT `fk_auth_tokens_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `certificates` ADD CONSTRAINT `fk_certificates_1` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollments`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `certificates` ADD CONSTRAINT `fk_certificates_2` FOREIGN KEY (`revoked_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `certificates` ADD CONSTRAINT `fk_certificates_3` FOREIGN KEY (`replaced_by_id`, `enrollment_id`, `replaced_by_version`) REFERENCES `certificates`(`id`, `enrollment_id`, `version_no`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `class_moderations` ADD CONSTRAINT `fk_class_moderations_1` FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `class_moderations` ADD CONSTRAINT `fk_class_moderations_2` FOREIGN KEY (`reviewed_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `classes` ADD CONSTRAINT `fk_classes_1` FOREIGN KEY (`career_path_id`) REFERENCES `career_paths`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `classes` ADD CONSTRAINT `fk_classes_2` FOREIGN KEY (`owner_mentor_id`) REFERENCES `mentor_profiles`(`user_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `consents` ADD CONSTRAINT `fk_consents_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `discovery_answers` ADD CONSTRAINT `fk_discovery_answers_1` FOREIGN KEY (`attempt_id`) REFERENCES `discovery_attempts`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `discovery_answers` ADD CONSTRAINT `fk_discovery_answers_2` FOREIGN KEY (`question_id`) REFERENCES `discovery_questions`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `discovery_attempts` ADD CONSTRAINT `fk_discovery_attempts_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `discovery_recommendations` ADD CONSTRAINT `fk_discovery_recommendations_1` FOREIGN KEY (`attempt_id`) REFERENCES `discovery_attempts`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `discovery_recommendations` ADD CONSTRAINT `fk_discovery_recommendations_2` FOREIGN KEY (`career_path_id`) REFERENCES `career_paths`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `discovery_recommendations` ADD CONSTRAINT `fk_discovery_recommendations_3` FOREIGN KEY (`career_path_id`, `profile_version`) REFERENCES `path_riasec_profiles`(`career_path_id`, `version`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `enrollments` ADD CONSTRAINT `fk_enrollments_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `enrollments` ADD CONSTRAINT `fk_enrollments_2` FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON DELETE SET NULL ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `files` ADD CONSTRAINT `fk_files_1` FOREIGN KEY (`uploaded_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `material_progress` ADD CONSTRAINT `fk_material_progress_1` FOREIGN KEY (`module_progress_id`, `module_id`) REFERENCES `module_progress`(`id`, `module_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `material_progress` ADD CONSTRAINT `fk_material_progress_2` FOREIGN KEY (`material_id`, `module_id`) REFERENCES `materials`(`id`, `module_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `materials` ADD CONSTRAINT `fk_materials_1` FOREIGN KEY (`module_id`) REFERENCES `modules`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `materials` ADD CONSTRAINT `fk_materials_2` FOREIGN KEY (`file_id`) REFERENCES `files`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `mentor_profiles` ADD CONSTRAINT `fk_mentor_profiles_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `mentor_profiles` ADD CONSTRAINT `fk_mentor_profiles_2` FOREIGN KEY (`verified_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `module_progress` ADD CONSTRAINT `fk_module_progress_1` FOREIGN KEY (`enrollment_id`, `class_id`) REFERENCES `enrollments`(`id`, `class_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `module_progress` ADD CONSTRAINT `fk_module_progress_2` FOREIGN KEY (`module_id`, `class_id`) REFERENCES `modules`(`id`, `class_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `modules` ADD CONSTRAINT `fk_modules_1` FOREIGN KEY (`class_id`, `career_path_id`) REFERENCES `classes`(`id`, `career_path_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `modules` ADD CONSTRAINT `fk_modules_2` FOREIGN KEY (`career_path_id`, `primary_skill_id`) REFERENCES `path_skills`(`career_path_id`, `skill_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `notifications` ADD CONSTRAINT `fk_notifications_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `oauth_accounts` ADD CONSTRAINT `fk_oauth_accounts_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `path_riasec_profiles` ADD CONSTRAINT `fk_path_riasec_profiles_1` FOREIGN KEY (`career_path_id`) REFERENCES `career_paths`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `path_riasec_profiles` ADD CONSTRAINT `fk_path_riasec_profiles_2` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `path_skills` ADD CONSTRAINT `fk_path_skills_1` FOREIGN KEY (`career_path_id`) REFERENCES `career_paths`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `path_skills` ADD CONSTRAINT `fk_path_skills_2` FOREIGN KEY (`skill_id`) REFERENCES `skills`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `profiles` ADD CONSTRAINT `fk_profiles_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `profiles` ADD CONSTRAINT `fk_profiles_2` FOREIGN KEY (`avatar_file_id`) REFERENCES `files`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `project_progress` ADD CONSTRAINT `fk_project_progress_1` FOREIGN KEY (`module_progress_id`, `module_id`) REFERENCES `module_progress`(`id`, `module_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `project_progress` ADD CONSTRAINT `fk_project_progress_2` FOREIGN KEY (`project_id`, `module_id`) REFERENCES `projects`(`id`, `module_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `projects` ADD CONSTRAINT `fk_projects_1` FOREIGN KEY (`module_id`) REFERENCES `modules`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `quiz_attempt_answers` ADD CONSTRAINT `fk_quiz_attempt_answers_1` FOREIGN KEY (`attempt_id`, `quiz_id`) REFERENCES `quiz_attempts`(`id`, `quiz_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `quiz_attempt_answers` ADD CONSTRAINT `fk_quiz_attempt_answers_2` FOREIGN KEY (`quiz_id`, `quiz_question_id`) REFERENCES `quiz_questions`(`quiz_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `quiz_attempt_answers` ADD CONSTRAINT `fk_quiz_attempt_answers_3` FOREIGN KEY (`quiz_question_id`, `selected_option_id`) REFERENCES `quiz_question_options`(`quiz_question_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `quiz_attempts` ADD CONSTRAINT `fk_quiz_attempts_1` FOREIGN KEY (`module_progress_id`, `module_id`) REFERENCES `module_progress`(`id`, `module_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `quiz_attempts` ADD CONSTRAINT `fk_quiz_attempts_2` FOREIGN KEY (`quiz_id`, `module_id`) REFERENCES `quizzes`(`id`, `module_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `quiz_question_options` ADD CONSTRAINT `fk_quiz_question_options_1` FOREIGN KEY (`quiz_question_id`) REFERENCES `quiz_questions`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `quiz_questions` ADD CONSTRAINT `fk_quiz_questions_1` FOREIGN KEY (`quiz_id`) REFERENCES `quizzes`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `quizzes` ADD CONSTRAINT `fk_quizzes_1` FOREIGN KEY (`module_id`) REFERENCES `modules`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `review_assignments` ADD CONSTRAINT `fk_review_assignments_1` FOREIGN KEY (`submission_id`) REFERENCES `submissions`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `review_assignments` ADD CONSTRAINT `fk_review_assignments_2` FOREIGN KEY (`mentor_id`) REFERENCES `mentor_profiles`(`user_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `review_assignments` ADD CONSTRAINT `fk_review_assignments_3` FOREIGN KEY (`assigned_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `review_scores` ADD CONSTRAINT `fk_review_scores_1` FOREIGN KEY (`review_id`, `rubric_id`) REFERENCES `reviews`(`id`, `rubric_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `review_scores` ADD CONSTRAINT `fk_review_scores_2` FOREIGN KEY (`rubric_id`, `criterion_id`) REFERENCES `rubric_criteria`(`rubric_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `reviews` ADD CONSTRAINT `fk_reviews_1` FOREIGN KEY (`submission_id`, `rubric_id`) REFERENCES `submissions`(`id`, `rubric_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `reviews` ADD CONSTRAINT `fk_reviews_2` FOREIGN KEY (`assignment_id`, `submission_id`, `reviewer_id`) REFERENCES `review_assignments`(`id`, `submission_id`, `mentor_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `reviews` ADD CONSTRAINT `fk_reviews_3` FOREIGN KEY (`superseded_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `roadmap_items` ADD CONSTRAINT `fk_roadmap_items_1` FOREIGN KEY (`roadmap_id`, `class_id`) REFERENCES `roadmaps`(`id`, `class_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `roadmap_items` ADD CONSTRAINT `fk_roadmap_items_2` FOREIGN KEY (`module_id`, `class_id`) REFERENCES `modules`(`id`, `class_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `roadmaps` ADD CONSTRAINT `fk_roadmaps_1` FOREIGN KEY (`enrollment_id`, `class_id`) REFERENCES `enrollments`(`id`, `class_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `roadmaps` ADD CONSTRAINT `fk_roadmaps_2` FOREIGN KEY (`assessment_attempt_id`) REFERENCES `skill_assessment_attempts`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `rubric_criteria` ADD CONSTRAINT `fk_rubric_criteria_1` FOREIGN KEY (`rubric_id`) REFERENCES `rubrics`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `rubrics` ADD CONSTRAINT `fk_rubrics_1` FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `rubrics` ADD CONSTRAINT `fk_rubrics_2` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `satisfaction_surveys` ADD CONSTRAINT `fk_satisfaction_surveys_1` FOREIGN KEY (`enrollment_id`) REFERENCES `enrollments`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_assessment_answers` ADD CONSTRAINT `fk_saa_question_snapshot` FOREIGN KEY (`attempt_id`, `skill_question_id`) REFERENCES `skill_assessment_question_snapshots`(`attempt_id`, `skill_question_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_assessment_answers` ADD CONSTRAINT `fk_skill_assessment_answers_1` FOREIGN KEY (`attempt_id`) REFERENCES `skill_assessment_attempts`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_assessment_answers` ADD CONSTRAINT `fk_skill_assessment_answers_2` FOREIGN KEY (`skill_question_id`) REFERENCES `skill_questions`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_assessment_answers` ADD CONSTRAINT `fk_skill_assessment_answers_3` FOREIGN KEY (`skill_question_id`, `selected_option_id`) REFERENCES `skill_question_options`(`skill_question_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_assessment_attempts` ADD CONSTRAINT `fk_skill_assessment_attempts_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_assessment_attempts` ADD CONSTRAINT `fk_skill_assessment_attempts_2` FOREIGN KEY (`career_path_id`) REFERENCES `career_paths`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_assessment_option_snapshots` ADD CONSTRAINT `fk_saos_question_snapshot` FOREIGN KEY (`attempt_id`, `skill_question_id`) REFERENCES `skill_assessment_question_snapshots`(`attempt_id`, `skill_question_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_assessment_option_snapshots` ADD CONSTRAINT `fk_saos_source_option` FOREIGN KEY (`skill_question_id`, `source_option_id`) REFERENCES `skill_question_options`(`skill_question_id`, `id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_assessment_question_snapshots` ADD CONSTRAINT `fk_saqs_attempt_path` FOREIGN KEY (`attempt_id`, `career_path_id`) REFERENCES `skill_assessment_attempts`(`id`, `career_path_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_assessment_question_snapshots` ADD CONSTRAINT `fk_saqs_path_skill` FOREIGN KEY (`career_path_id`, `skill_id`) REFERENCES `path_skills`(`career_path_id`, `skill_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_assessment_question_snapshots` ADD CONSTRAINT `fk_saqs_source_question` FOREIGN KEY (`skill_question_id`) REFERENCES `skill_questions`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_assessment_results` ADD CONSTRAINT `fk_skill_assessment_results_1` FOREIGN KEY (`attempt_id`, `career_path_id`) REFERENCES `skill_assessment_attempts`(`id`, `career_path_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_assessment_results` ADD CONSTRAINT `fk_skill_assessment_results_2` FOREIGN KEY (`career_path_id`, `skill_id`) REFERENCES `path_skills`(`career_path_id`, `skill_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_prerequisites` ADD CONSTRAINT `fk_skill_prerequisites_1` FOREIGN KEY (`career_path_id`, `skill_id`) REFERENCES `path_skills`(`career_path_id`, `skill_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_prerequisites` ADD CONSTRAINT `fk_skill_prerequisites_2` FOREIGN KEY (`career_path_id`, `prerequisite_skill_id`) REFERENCES `path_skills`(`career_path_id`, `skill_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_question_options` ADD CONSTRAINT `fk_skill_question_options_1` FOREIGN KEY (`skill_question_id`) REFERENCES `skill_questions`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `skill_questions` ADD CONSTRAINT `fk_skill_questions_1` FOREIGN KEY (`skill_id`) REFERENCES `skills`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `status_history` ADD CONSTRAINT `fk_status_history_1` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `submissions` ADD CONSTRAINT `fk_submissions_1` FOREIGN KEY (`project_progress_id`, `project_id`) REFERENCES `project_progress`(`id`, `project_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `submissions` ADD CONSTRAINT `fk_submissions_2` FOREIGN KEY (`rubric_id`, `project_id`) REFERENCES `rubrics`(`id`, `project_id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `submissions` ADD CONSTRAINT `fk_submissions_3` FOREIGN KEY (`file_id`) REFERENCES `files`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `system_settings` ADD CONSTRAINT `fk_system_settings_1` FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `user_achievements` ADD CONSTRAINT `fk_user_achievements_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `user_achievements` ADD CONSTRAINT `fk_user_achievements_2` FOREIGN KEY (`achievement_id`) REFERENCES `achievements`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `user_achievements` ADD CONSTRAINT `fk_user_achievements_3` FOREIGN KEY (`awarded_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `user_achievements` ADD CONSTRAINT `fk_user_achievements_4` FOREIGN KEY (`revoked_by`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `programs` ADD CONSTRAINT `fk_programs_career_path` FOREIGN KEY (`career_path_id`) REFERENCES `career_paths`(`id`) ON DELETE SET NULL ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `program_stages` ADD CONSTRAINT `fk_program_stages_program` FOREIGN KEY (`program_id`) REFERENCES `programs`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `program_lessons` ADD CONSTRAINT `fk_program_lessons_stage` FOREIGN KEY (`stage_id`) REFERENCES `program_stages`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `program_quizzes` ADD CONSTRAINT `fk_program_quizzes_stage` FOREIGN KEY (`stage_id`) REFERENCES `program_stages`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `program_quiz_questions` ADD CONSTRAINT `fk_program_quiz_questions_quiz` FOREIGN KEY (`quiz_id`) REFERENCES `program_quizzes`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `program_quiz_options` ADD CONSTRAINT `fk_program_quiz_options_question` FOREIGN KEY (`question_id`) REFERENCES `program_quiz_questions`(`id`) ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `program_orders` ADD CONSTRAINT `fk_program_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `program_orders` ADD CONSTRAINT `fk_program_orders_program` FOREIGN KEY (`program_id`) REFERENCES `programs`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `program_orders` ADD CONSTRAINT `fk_program_orders_coupon` FOREIGN KEY (`coupon_id`) REFERENCES `coupons`(`id`) ON DELETE SET NULL ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `program_payments` ADD CONSTRAINT `fk_program_payments_order` FOREIGN KEY (`order_id`) REFERENCES `program_orders`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

