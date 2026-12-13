-- Migration 0003: Kelas dan konten (10 tabel)
-- Acuan: dokumen Relasi dan Integritas. Jangan ubah file ini setelah diterapkan; perubahan = migration baru.
-- Target: MySQL 8.4 (Laragon 8.4.3). Semua FK RESTRICT. CHECK aktif sejak MySQL 8.0.16.

-- classes
CREATE TABLE classes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('DRAFT','PENDING_MODERATION','PUBLISHED','REJECTED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  career_path_id BIGINT UNSIGNED NOT NULL,
  owner_mentor_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT NULL,
  published_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  published_path_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status = 'PUBLISHED', career_path_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_classes_1 (id, career_path_id),
  UNIQUE KEY uqg_classes_1 (published_path_key),
  -- Satu kelas PUBLISHED per path (UQ pada kolom generated); dijaga juga aplikasi T22
  CONSTRAINT fk_classes_1 FOREIGN KEY (career_path_id) REFERENCES career_paths (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Pemilik harus punya profil mentor (diubah dari users); dijaga juga aplikasi T02
  CONSTRAINT fk_classes_2 FOREIGN KEY (owner_mentor_id) REFERENCES mentor_profiles (user_id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Kelas dan konten';

-- modules
CREATE TABLE modules (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  is_active BOOLEAN NOT NULL DEFAULT 1,
  class_id BIGINT UNSIGNED NOT NULL,
  career_path_id BIGINT UNSIGNED NOT NULL,
  primary_skill_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(160) NOT NULL,
  summary TEXT NULL,
  position SMALLINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  active_skill_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(is_active = 1, primary_skill_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_modules_1 (id, class_id),
  UNIQUE KEY uqg_modules_1 (class_id, active_skill_key),
  -- career_path_id modul selalu sama dengan path kelasnya
  CONSTRAINT fk_modules_1 FOREIGN KEY (class_id, career_path_id) REFERENCES classes (id, career_path_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Skill modul harus terdaftar di path kelasnya; dijaga juga aplikasi T18
  CONSTRAINT fk_modules_2 FOREIGN KEY (career_path_id, primary_skill_id) REFERENCES path_skills (career_path_id, skill_id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Kelas dan konten';

-- class_moderations
CREATE TABLE class_moderations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  decision ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  notes VARCHAR(1000) NULL,
  class_id BIGINT UNSIGNED NOT NULL,
  reviewed_by BIGINT UNSIGNED NULL,
  requested_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  decided_at DATETIME NULL,
  open_class_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(decision = 'PENDING', class_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uqg_class_moderations_1 (open_class_key),
  -- dijaga juga aplikasi T21
  CONSTRAINT fk_class_moderations_1 FOREIGN KEY (class_id) REFERENCES classes (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Admin moderator
  CONSTRAINT fk_class_moderations_2 FOREIGN KEY (reviewed_by) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_class_moderations_1 CHECK (decision <> 'REJECTED' OR notes IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Kelas dan konten';

-- materials
CREATE TABLE materials (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  module_id BIGINT UNSIGNED NOT NULL,
  file_id BIGINT UNSIGNED NULL,
  material_type ENUM('TEXT','VIDEO_LINK','FILE') NOT NULL,
  title VARCHAR(160) NOT NULL,
  content_text MEDIUMTEXT NULL,
  external_url VARCHAR(500) NULL,
  position SMALLINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_materials_1 (id, module_id),
  CONSTRAINT fk_materials_1 FOREIGN KEY (module_id) REFERENCES modules (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- dijaga juga aplikasi T04
  CONSTRAINT fk_materials_2 FOREIGN KEY (file_id) REFERENCES files (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Kelas dan konten';

-- quizzes
CREATE TABLE quizzes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  module_id BIGINT UNSIGNED NOT NULL,
  pass_percent TINYINT UNSIGNED NOT NULL DEFAULT 70,
  questions_per_attempt TINYINT UNSIGNED NOT NULL,
  time_limit_minutes SMALLINT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_quizzes_1 (module_id),
  UNIQUE KEY uq_quizzes_2 (id, module_id),
  -- 1:1 dengan modul (UQ)
  CONSTRAINT fk_quizzes_1 FOREIGN KEY (module_id) REFERENCES modules (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Kelas dan konten';

-- quiz_questions
CREATE TABLE quiz_questions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  quiz_id BIGINT UNSIGNED NOT NULL,
  question_text TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_quiz_questions_1 (quiz_id, id),
  -- dijaga juga aplikasi T17
  CONSTRAINT fk_quiz_questions_1 FOREIGN KEY (quiz_id) REFERENCES quizzes (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Kelas dan konten';

-- quiz_question_options
CREATE TABLE quiz_question_options (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  is_correct BOOLEAN NOT NULL,
  quiz_question_id BIGINT UNSIGNED NOT NULL,
  option_text VARCHAR(500) NOT NULL,
  position TINYINT UNSIGNED NOT NULL DEFAULT 1,
  correct_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(is_correct = 1, quiz_question_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_quiz_question_options_1 (quiz_question_id, id),
  UNIQUE KEY uqg_quiz_question_options_1 (correct_key),
  -- Opsi milik satu soal (RESTRICT, bukan CASCADE); dijaga juga aplikasi T18
  CONSTRAINT fk_quiz_question_options_1 FOREIGN KEY (quiz_question_id) REFERENCES quiz_questions (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Kelas dan konten';

-- projects
CREATE TABLE projects (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  module_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(160) NOT NULL,
  brief TEXT NOT NULL,
  submission_rules VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_projects_1 (module_id),
  UNIQUE KEY uq_projects_2 (id, module_id),
  -- 1:1 dengan modul (UQ)
  CONSTRAINT fk_projects_1 FOREIGN KEY (module_id) REFERENCES modules (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Kelas dan konten';

-- rubrics
CREATE TABLE rubrics (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  version INT UNSIGNED NOT NULL,
  is_current BOOLEAN NOT NULL,
  project_id BIGINT UNSIGNED NOT NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  current_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(is_current = 1, project_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_rubrics_1 (project_id, version),
  UNIQUE KEY uq_rubrics_2 (id, project_id),
  UNIQUE KEY uqg_rubrics_1 (current_key),
  -- dijaga juga aplikasi T18
  CONSTRAINT fk_rubrics_1 FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_rubrics_2 FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Kelas dan konten';

-- rubric_criteria
CREATE TABLE rubric_criteria (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  rubric_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(500) NULL,
  weight_percent TINYINT UNSIGNED NOT NULL,
  position TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uq_rubric_criteria_1 (rubric_id, id),
  -- dijaga juga aplikasi T18
  CONSTRAINT fk_rubric_criteria_1 FOREIGN KEY (rubric_id) REFERENCES rubrics (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Kelas dan konten';

