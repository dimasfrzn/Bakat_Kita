-- Migration 0002: Karier dan skill (8 tabel)
-- Acuan: dokumen Relasi dan Integritas. Jangan ubah file ini setelah diterapkan; perubahan = migration baru.
-- Target: MySQL 8.4 (Laragon 8.4.3). Semua FK RESTRICT. CHECK aktif sejak MySQL 8.0.16.

-- career_paths
CREATE TABLE career_paths (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(80) NOT NULL,
  name VARCHAR(120) NOT NULL,
  description TEXT NULL,
  is_active BOOLEAN NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_career_paths_1 (slug),
  UNIQUE KEY uq_career_paths_2 (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Karier dan skill';

-- skills
CREATE TABLE skills (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  description TEXT NULL,
  level_descriptions JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_skills_1 (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Karier dan skill';

-- path_skills
CREATE TABLE path_skills (
  career_path_id BIGINT UNSIGNED NOT NULL,
  skill_id BIGINT UNSIGNED NOT NULL,
  skill_type ENUM('CORE','SUPPORT') NOT NULL DEFAULT 'CORE',
  target_level TINYINT UNSIGNED NOT NULL,
  weight DECIMAL(4,2) NOT NULL DEFAULT 1.00,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (career_path_id, skill_id),
  CONSTRAINT fk_path_skills_1 FOREIGN KEY (career_path_id) REFERENCES career_paths (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_path_skills_2 FOREIGN KEY (skill_id) REFERENCES skills (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Karier dan skill';

-- skill_prerequisites
CREATE TABLE skill_prerequisites (
  career_path_id BIGINT UNSIGNED NOT NULL,
  skill_id BIGINT UNSIGNED NOT NULL,
  prerequisite_skill_id BIGINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (career_path_id, skill_id, prerequisite_skill_id),
  -- Skill harus terdaftar di path ini; dijaga juga aplikasi T20
  CONSTRAINT fk_skill_prerequisites_1 FOREIGN KEY (career_path_id, skill_id) REFERENCES path_skills (career_path_id, skill_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Prasyarat harus skill di path yang sama
  CONSTRAINT fk_skill_prerequisites_2 FOREIGN KEY (career_path_id, prerequisite_skill_id) REFERENCES path_skills (career_path_id, skill_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_skill_prerequisites_1 CHECK (skill_id <> prerequisite_skill_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Karier dan skill';

-- path_riasec_profiles
CREATE TABLE path_riasec_profiles (
  career_path_id BIGINT UNSIGNED NOT NULL,
  version INT UNSIGNED NOT NULL,
  is_current BOOLEAN NOT NULL,
  created_by BIGINT UNSIGNED NULL,
  r TINYINT UNSIGNED NOT NULL,
  i TINYINT UNSIGNED NOT NULL,
  a TINYINT UNSIGNED NOT NULL,
  s TINYINT UNSIGNED NOT NULL,
  e TINYINT UNSIGNED NOT NULL,
  c TINYINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  current_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(is_current = 1, career_path_id, NULL)) STORED,
  PRIMARY KEY (career_path_id, version),
  UNIQUE KEY uqg_path_riasec_profiles_1 (current_key),
  CONSTRAINT fk_path_riasec_profiles_1 FOREIGN KEY (career_path_id) REFERENCES career_paths (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_path_riasec_profiles_2 FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Karier dan skill';

-- discovery_questions
CREATE TABLE discovery_questions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  dimension ENUM('R','I','A','S','E','C') NOT NULL,
  statement VARCHAR(300) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Karier dan skill';

-- skill_questions
CREATE TABLE skill_questions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  skill_id BIGINT UNSIGNED NOT NULL,
  question_text TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  -- dijaga juga aplikasi T19
  CONSTRAINT fk_skill_questions_1 FOREIGN KEY (skill_id) REFERENCES skills (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Karier dan skill';

-- skill_question_options
CREATE TABLE skill_question_options (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  is_correct BOOLEAN NOT NULL,
  skill_question_id BIGINT UNSIGNED NOT NULL,
  option_text VARCHAR(500) NOT NULL,
  position TINYINT UNSIGNED NOT NULL DEFAULT 1,
  correct_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(is_correct = 1, skill_question_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_skill_question_options_1 (skill_question_id, id),
  UNIQUE KEY uqg_skill_question_options_1 (correct_key),
  -- Opsi milik satu soal (RESTRICT, bukan CASCADE); dijaga juga aplikasi T19
  CONSTRAINT fk_skill_question_options_1 FOREIGN KEY (skill_question_id) REFERENCES skill_questions (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Karier dan skill';

