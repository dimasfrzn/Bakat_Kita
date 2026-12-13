-- Migration 0005: Progres, proyek, review (9 tabel)
-- Acuan: dokumen Relasi dan Integritas. Jangan ubah file ini setelah diterapkan; perubahan = migration baru.
-- Target: MySQL 8.4 (Laragon 8.4.3). Semua FK RESTRICT. CHECK aktif sejak MySQL 8.0.16.

-- module_progress
CREATE TABLE module_progress (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('LOCKED','AVAILABLE','IN_PROGRESS','COMPLETED') NOT NULL DEFAULT 'LOCKED',
  enrollment_id BIGINT UNSIGNED NOT NULL,
  class_id BIGINT UNSIGNED NOT NULL,
  module_id BIGINT UNSIGNED NOT NULL,
  is_mastered BOOLEAN NOT NULL DEFAULT 0,
  started_at DATETIME NULL,
  completed_at DATETIME NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_module_progress_1 (enrollment_id, module_id),
  UNIQUE KEY uq_module_progress_2 (id, module_id),
  -- Progress milik enrollment yang kelasnya sama dengan modul; dijaga juga aplikasi T07
  CONSTRAINT fk_module_progress_1 FOREIGN KEY (enrollment_id, class_id) REFERENCES enrollments (id, class_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Modul harus berasal dari kelas enrollment
  CONSTRAINT fk_module_progress_2 FOREIGN KEY (module_id, class_id) REFERENCES modules (id, class_id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Progres, proyek, review';

-- material_progress
CREATE TABLE material_progress (
  module_progress_id BIGINT UNSIGNED NOT NULL,
  material_id BIGINT UNSIGNED NOT NULL,
  module_id BIGINT UNSIGNED NOT NULL,
  completed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (module_progress_id, material_id),
  -- Progress dan materi harus satu modul
  CONSTRAINT fk_material_progress_1 FOREIGN KEY (module_progress_id, module_id) REFERENCES module_progress (id, module_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_material_progress_2 FOREIGN KEY (material_id, module_id) REFERENCES materials (id, module_id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Progres, proyek, review';

-- project_progress
CREATE TABLE project_progress (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('LOCKED','AVAILABLE','SUBMITTED','IN_REVIEW','REVISION_REQUESTED','APPROVED','REVISION_LIMIT') NOT NULL DEFAULT 'LOCKED',
  current_attempt_no TINYINT UNSIGNED NOT NULL DEFAULT 0,
  max_attempts TINYINT UNSIGNED NOT NULL DEFAULT 4,
  module_progress_id BIGINT UNSIGNED NOT NULL,
  module_id BIGINT UNSIGNED NOT NULL,
  project_id BIGINT UNSIGNED NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_project_progress_1 (module_progress_id),
  UNIQUE KEY uq_project_progress_2 (id, project_id),
  -- 1:1 dengan module_progress, modul sama; dijaga juga aplikasi T11
  CONSTRAINT fk_project_progress_1 FOREIGN KEY (module_progress_id, module_id) REFERENCES module_progress (id, module_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Project harus milik modul yang sama
  CONSTRAINT fk_project_progress_2 FOREIGN KEY (project_id, module_id) REFERENCES projects (id, module_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_project_progress_1 CHECK (current_attempt_no <= max_attempts)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Progres, proyek, review';

-- quiz_attempts
CREATE TABLE quiz_attempts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('IN_PROGRESS','PASSED','FAILED') NOT NULL DEFAULT 'IN_PROGRESS',
  module_progress_id BIGINT UNSIGNED NOT NULL,
  module_id BIGINT UNSIGNED NOT NULL,
  quiz_id BIGINT UNSIGNED NOT NULL,
  pass_percent TINYINT UNSIGNED NOT NULL,
  questions_per_attempt TINYINT UNSIGNED NOT NULL,
  started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  deadline_at DATETIME NULL,
  finished_at DATETIME NULL,
  score_percent DECIMAL(5,2) NULL,
  timed_out BOOLEAN NOT NULL DEFAULT 0,
  open_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status = 'IN_PROGRESS', module_progress_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_quiz_attempts_1 (id, quiz_id),
  UNIQUE KEY uqg_quiz_attempts_1 (open_key),
  KEY idx_quiz_attempts_daily (module_progress_id, started_at),
  -- Satu attempt berjalan per modul (UQ pada kolom generated); dijaga juga aplikasi T15
  CONSTRAINT fk_quiz_attempts_1 FOREIGN KEY (module_progress_id, module_id) REFERENCES module_progress (id, module_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Quiz harus milik modul yang sama
  CONSTRAINT fk_quiz_attempts_2 FOREIGN KEY (quiz_id, module_id) REFERENCES quizzes (id, module_id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Progres, proyek, review';

-- quiz_attempt_answers
CREATE TABLE quiz_attempt_answers (
  attempt_id BIGINT UNSIGNED NOT NULL,
  quiz_question_id BIGINT UNSIGNED NOT NULL,
  position SMALLINT UNSIGNED NOT NULL,
  quiz_id BIGINT UNSIGNED NOT NULL,
  selected_option_id BIGINT UNSIGNED NULL,
  is_correct BOOLEAN NULL,
  answered_at DATETIME NULL,
  PRIMARY KEY (attempt_id, quiz_question_id),
  UNIQUE KEY uq_quiz_attempt_answers_1 (attempt_id, position),
  -- Jawaban dan attempt harus satu quiz; dijaga juga aplikasi T16
  CONSTRAINT fk_quiz_attempt_answers_1 FOREIGN KEY (attempt_id, quiz_id) REFERENCES quiz_attempts (id, quiz_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Soal harus milik quiz attempt ini
  CONSTRAINT fk_quiz_attempt_answers_2 FOREIGN KEY (quiz_id, quiz_question_id) REFERENCES quiz_questions (quiz_id, id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Opsi harus milik soal yang sama
  CONSTRAINT fk_quiz_attempt_answers_3 FOREIGN KEY (quiz_question_id, selected_option_id) REFERENCES quiz_question_options (quiz_question_id, id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Progres, proyek, review';

-- submissions
CREATE TABLE submissions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  attempt_no TINYINT UNSIGNED NOT NULL,
  status ENUM('SUBMITTED','IN_REVIEW','REVIEWED') NOT NULL DEFAULT 'SUBMITTED',
  project_progress_id BIGINT UNSIGNED NOT NULL,
  project_id BIGINT UNSIGNED NOT NULL,
  rubric_id BIGINT UNSIGNED NOT NULL,
  file_id BIGINT UNSIGNED NULL,
  link_url VARCHAR(500) NULL,
  note TEXT NULL,
  submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  open_progress_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status <> 'REVIEWED', project_progress_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_submissions_1 (project_progress_id, attempt_no),
  UNIQUE KEY uq_submissions_2 (id, rubric_id),
  UNIQUE KEY uqg_submissions_1 (open_progress_key),
  KEY idx_submissions_sla (status, submitted_at),
  -- Satu pengiriman terbuka per project (UQ pada kolom generated); dijaga juga aplikasi T11
  CONSTRAINT fk_submissions_1 FOREIGN KEY (project_progress_id, project_id) REFERENCES project_progress (id, project_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Rubrik snapshot harus milik project yang sama (celah G2 ditutup)
  CONSTRAINT fk_submissions_2 FOREIGN KEY (rubric_id, project_id) REFERENCES rubrics (id, project_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- dijaga juga aplikasi T04
  CONSTRAINT fk_submissions_3 FOREIGN KEY (file_id) REFERENCES files (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Progres, proyek, review';

-- review_assignments
CREATE TABLE review_assignments (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('ACTIVE','COMPLETED','REASSIGNED') NOT NULL DEFAULT 'ACTIVE',
  submission_id BIGINT UNSIGNED NOT NULL,
  mentor_id BIGINT UNSIGNED NOT NULL,
  assigned_by BIGINT UNSIGNED NULL,
  assigned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  due_at DATETIME NOT NULL,
  completed_at DATETIME NULL,
  active_submission_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status = 'ACTIVE', submission_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_review_assignments_1 (id, submission_id, mentor_id),
  UNIQUE KEY uqg_review_assignments_1 (active_submission_key),
  KEY idx_review_assignments_mentor (mentor_id, status),
  -- Satu mentor aktif per pengiriman (UQ pada kolom generated); dijaga juga aplikasi T26
  CONSTRAINT fk_review_assignments_1 FOREIGN KEY (submission_id) REFERENCES submissions (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Reviewer harus punya profil mentor (diubah dari users); dijaga juga aplikasi T02
  CONSTRAINT fk_review_assignments_2 FOREIGN KEY (mentor_id) REFERENCES mentor_profiles (user_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- NULL = otomatis ke pemilik kelas
  CONSTRAINT fk_review_assignments_3 FOREIGN KEY (assigned_by) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Progres, proyek, review';

-- reviews
CREATE TABLE reviews (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  status ENUM('DRAFT','FINAL','SUPERSEDED') NOT NULL DEFAULT 'DRAFT',
  submission_id BIGINT UNSIGNED NOT NULL,
  rubric_id BIGINT UNSIGNED NOT NULL,
  assignment_id BIGINT UNSIGNED NOT NULL,
  reviewer_id BIGINT UNSIGNED NOT NULL,
  superseded_by BIGINT UNSIGNED NULL,
  total_score DECIMAL(5,2) NULL,
  verdict ENUM('APPROVED','REVISION') NULL,
  approve_threshold TINYINT UNSIGNED NOT NULL DEFAULT 75,
  feedback TEXT NULL,
  reviewed_at DATETIME NULL,
  superseded_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  current_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status <> 'SUPERSEDED', submission_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_reviews_1 (id, rubric_id),
  UNIQUE KEY uqg_reviews_1 (current_key),
  -- Review memakai rubrik yang sama dengan submission; dijaga juga aplikasi T12
  CONSTRAINT fk_reviews_1 FOREIGN KEY (submission_id, rubric_id) REFERENCES submissions (id, rubric_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Assignment harus milik submission ini dan reviewer = mentor assignment (celah G3 ditutup); dijaga juga aplikasi T13
  CONSTRAINT fk_reviews_2 FOREIGN KEY (assignment_id, submission_id, reviewer_id) REFERENCES review_assignments (id, submission_id, mentor_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Admin yang mengoreksi
  CONSTRAINT fk_reviews_3 FOREIGN KEY (superseded_by) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_reviews_1 CHECK (status <> 'SUPERSEDED' OR (superseded_by IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Progres, proyek, review';

-- review_scores
CREATE TABLE review_scores (
  review_id BIGINT UNSIGNED NOT NULL,
  criterion_id BIGINT UNSIGNED NOT NULL,
  score TINYINT UNSIGNED NOT NULL,
  rubric_id BIGINT UNSIGNED NOT NULL,
  comment VARCHAR(500) NULL,
  PRIMARY KEY (review_id, criterion_id),
  -- Skor merujuk review dan rubrik yang sama; dijaga juga aplikasi T12
  CONSTRAINT fk_review_scores_1 FOREIGN KEY (review_id, rubric_id) REFERENCES reviews (id, rubric_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Kriteria harus milik rubrik review ini
  CONSTRAINT fk_review_scores_2 FOREIGN KEY (rubric_id, criterion_id) REFERENCES rubric_criteria (rubric_id, id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_review_scores_1 CHECK (score BETWEEN 0 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Progres, proyek, review';

