-- Migration 0004: Discovery, assessment, enrollment, roadmap (9 tabel)
-- Acuan: dokumen Relasi dan Integritas. Jangan ubah file ini setelah diterapkan; perubahan = migration baru.
-- Target: MySQL 8.4 (Laragon 8.4.3). Semua FK RESTRICT. CHECK aktif sejak MySQL 8.0.16.

-- discovery_attempts
CREATE TABLE discovery_attempts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('IN_PROGRESS','COMPLETED') NOT NULL DEFAULT 'IN_PROGRESS',
  user_id BIGINT UNSIGNED NOT NULL,
  score_r DECIMAL(6,2) NULL,
  score_i DECIMAL(6,2) NULL,
  score_a DECIMAL(6,2) NULL,
  score_s DECIMAL(6,2) NULL,
  score_e DECIMAL(6,2) NULL,
  score_c DECIMAL(6,2) NULL,
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME NULL,
  open_user_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status = 'IN_PROGRESS', user_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uqg_discovery_attempts_1 (open_user_key),
  -- dijaga juga aplikasi T16
  CONSTRAINT fk_discovery_attempts_1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Discovery, assessment, enrollment, roadmap';

-- discovery_answers
CREATE TABLE discovery_answers (
  attempt_id BIGINT UNSIGNED NOT NULL,
  question_id BIGINT UNSIGNED NOT NULL,
  value TINYINT UNSIGNED NULL,
  PRIMARY KEY (attempt_id, question_id),
  -- dijaga juga aplikasi T16
  CONSTRAINT fk_discovery_answers_1 FOREIGN KEY (attempt_id) REFERENCES discovery_attempts (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- dijaga juga aplikasi T17
  CONSTRAINT fk_discovery_answers_2 FOREIGN KEY (question_id) REFERENCES discovery_questions (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_discovery_answers_1 CHECK (value IS NULL OR value BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Discovery, assessment, enrollment, roadmap';

-- discovery_recommendations
CREATE TABLE discovery_recommendations (
  attempt_id BIGINT UNSIGNED NOT NULL,
  rank_no TINYINT UNSIGNED NOT NULL,
  profile_version INT UNSIGNED NOT NULL,
  career_path_id BIGINT UNSIGNED NOT NULL,
  correlation DECIMAL(5,4) NOT NULL,
  match_percent DECIMAL(5,2) NOT NULL,
  PRIMARY KEY (attempt_id, rank_no),
  UNIQUE KEY uq_discovery_recommendations_1 (attempt_id, career_path_id),
  CONSTRAINT fk_discovery_recommendations_1 FOREIGN KEY (attempt_id) REFERENCES discovery_attempts (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_discovery_recommendations_2 FOREIGN KEY (career_path_id) REFERENCES career_paths (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Rekomendasi menyimpan versi matriks yang dipakai
  CONSTRAINT fk_discovery_recommendations_3 FOREIGN KEY (career_path_id, profile_version) REFERENCES path_riasec_profiles (career_path_id, version) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_discovery_recommendations_1 CHECK (rank_no BETWEEN 1 AND 3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Discovery, assessment, enrollment, roadmap';

-- skill_assessment_attempts
CREATE TABLE skill_assessment_attempts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('IN_PROGRESS','COMPLETED') NOT NULL DEFAULT 'IN_PROGRESS',
  user_id BIGINT UNSIGNED NOT NULL,
  career_path_id BIGINT UNSIGNED NOT NULL,
  questions_per_skill TINYINT UNSIGNED NOT NULL,
  deadline_at DATETIME NULL,
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME NULL,
  open_user_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status = 'IN_PROGRESS', user_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_skill_assessment_attempts_1 (id, career_path_id),
  UNIQUE KEY uqg_skill_assessment_attempts_1 (career_path_id, open_user_key),
  KEY idx_saa_user_path (user_id, career_path_id, started_at),
  -- dijaga juga aplikasi T16
  CONSTRAINT fk_skill_assessment_attempts_1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_skill_assessment_attempts_2 FOREIGN KEY (career_path_id) REFERENCES career_paths (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Discovery, assessment, enrollment, roadmap';

-- skill_assessment_answers
CREATE TABLE skill_assessment_answers (
  attempt_id BIGINT UNSIGNED NOT NULL,
  skill_question_id BIGINT UNSIGNED NOT NULL,
  position SMALLINT UNSIGNED NOT NULL,
  selected_option_id BIGINT UNSIGNED NULL,
  is_correct BOOLEAN NULL,
  answered_at DATETIME NULL,
  PRIMARY KEY (attempt_id, skill_question_id),
  UNIQUE KEY uq_skill_assessment_answers_1 (attempt_id, position),
  -- dijaga juga aplikasi T16
  CONSTRAINT fk_skill_assessment_answers_1 FOREIGN KEY (attempt_id) REFERENCES skill_assessment_attempts (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_skill_assessment_answers_2 FOREIGN KEY (skill_question_id) REFERENCES skill_questions (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Opsi yang dipilih harus milik soal yang sama
  CONSTRAINT fk_skill_assessment_answers_3 FOREIGN KEY (skill_question_id, selected_option_id) REFERENCES skill_question_options (skill_question_id, id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Discovery, assessment, enrollment, roadmap';

-- skill_assessment_results
CREATE TABLE skill_assessment_results (
  attempt_id BIGINT UNSIGNED NOT NULL,
  skill_id BIGINT UNSIGNED NOT NULL,
  career_path_id BIGINT UNSIGNED NOT NULL,
  level TINYINT UNSIGNED NOT NULL,
  correct_count TINYINT UNSIGNED NOT NULL,
  total_count TINYINT UNSIGNED NOT NULL,
  PRIMARY KEY (attempt_id, skill_id),
  -- Hasil memakai career_path_id yang sama dengan attempt-nya (celah G4 ditutup); dijaga juga aplikasi T28
  CONSTRAINT fk_skill_assessment_results_1 FOREIGN KEY (attempt_id, career_path_id) REFERENCES skill_assessment_attempts (id, career_path_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Skill hasil harus terdaftar di path attempt (menggantikan FK langsung ke skills)
  CONSTRAINT fk_skill_assessment_results_2 FOREIGN KEY (career_path_id, skill_id) REFERENCES path_skills (career_path_id, skill_id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Discovery, assessment, enrollment, roadmap';

-- enrollments
CREATE TABLE enrollments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('ACTIVE','COMPLETED','ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
  user_id BIGINT UNSIGNED NOT NULL,
  class_id BIGINT UNSIGNED NOT NULL,
  enrolled_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_user_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status = 'ACTIVE', user_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_enrollments_1 (user_id, class_id),
  UNIQUE KEY uq_enrollments_2 (id, class_id),
  UNIQUE KEY uqg_enrollments_1 (active_user_key),
  -- Satu enrollment ACTIVE per peserta (UQ pada kolom generated); dijaga juga aplikasi T29
  CONSTRAINT fk_enrollments_1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- dijaga juga aplikasi T05
  CONSTRAINT fk_enrollments_2 FOREIGN KEY (class_id) REFERENCES classes (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Discovery, assessment, enrollment, roadmap';

-- roadmaps
CREATE TABLE roadmaps (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('ACTIVE','ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
  enrollment_id BIGINT UNSIGNED NOT NULL,
  class_id BIGINT UNSIGNED NOT NULL,
  assessment_attempt_id BIGINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  active_enrollment_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status = 'ACTIVE', enrollment_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_roadmaps_1 (id, class_id),
  UNIQUE KEY uqg_roadmaps_1 (active_enrollment_key),
  -- Roadmap membawa class_id yang sama dengan enrollment-nya
  CONSTRAINT fk_roadmaps_1 FOREIGN KEY (enrollment_id, class_id) REFERENCES enrollments (id, class_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- NULL jika assessment dilewati; dijaga juga aplikasi T06
  CONSTRAINT fk_roadmaps_2 FOREIGN KEY (assessment_attempt_id) REFERENCES skill_assessment_attempts (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Discovery, assessment, enrollment, roadmap';

-- roadmap_items
CREATE TABLE roadmap_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  position SMALLINT UNSIGNED NOT NULL,
  roadmap_id BIGINT UNSIGNED NOT NULL,
  class_id BIGINT UNSIGNED NOT NULL,
  module_id BIGINT UNSIGNED NOT NULL,
  gap TINYINT UNSIGNED NOT NULL DEFAULT 0,
  priority DECIMAL(6,2) NOT NULL DEFAULT 0,
  mastered BOOLEAN NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_roadmap_items_1 (roadmap_id, module_id),
  UNIQUE KEY uq_roadmap_items_2 (roadmap_id, position),
  -- Item sekelas dengan roadmap-nya; dijaga juga aplikasi T07
  CONSTRAINT fk_roadmap_items_1 FOREIGN KEY (roadmap_id, class_id) REFERENCES roadmaps (id, class_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Modul harus berasal dari kelas enrollment (celah G1 ditutup)
  CONSTRAINT fk_roadmap_items_2 FOREIGN KEY (module_id, class_id) REFERENCES modules (id, class_id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Discovery, assessment, enrollment, roadmap';

