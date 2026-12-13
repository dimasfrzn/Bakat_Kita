-- Migration 0006: Pencapaian dan sertifikat (4 tabel)
-- Acuan: dokumen Relasi dan Integritas. Jangan ubah file ini setelah diterapkan; perubahan = migration baru.
-- Target: MySQL 8.4 (Laragon 8.4.3). Semua FK RESTRICT. CHECK aktif sejak MySQL 8.0.16.

-- achievements
CREATE TABLE achievements (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(50) NOT NULL,
  name VARCHAR(80) NOT NULL,
  description VARCHAR(255) NOT NULL,
  trigger_event VARCHAR(40) NOT NULL,
  condition_type ENUM('FIRST_TIME','COUNT_AT_LEAST','SCORE_AT_LEAST','ATTEMPT_AT_MOST') NOT NULL,
  threshold INT UNSIGNED NULL,
  is_active BOOLEAN NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_achievements_1 (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Pencapaian dan sertifikat';

-- user_achievements
CREATE TABLE user_achievements (
  user_id BIGINT UNSIGNED NOT NULL,
  achievement_id BIGINT UNSIGNED NOT NULL,
  source_type ENUM('QUIZ_ATTEMPT','PROJECT_PROGRESS','MODULE_PROGRESS','ENROLLMENT','DISCOVERY_ATTEMPT','SKILL_ASSESSMENT_ATTEMPT') NULL,
  source_id BIGINT UNSIGNED NULL,
  awarded_by BIGINT UNSIGNED NULL,
  revoked_by BIGINT UNSIGNED NULL,
  awarded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revoked_at DATETIME NULL,
  revoke_reason VARCHAR(255) NULL,
  PRIMARY KEY (user_id, achievement_id),
  -- PK gabungan: satu badge sekali per pengguna; dijaga juga aplikasi T23
  CONSTRAINT fk_user_achievements_1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_user_achievements_2 FOREIGN KEY (achievement_id) REFERENCES achievements (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_user_achievements_3 FOREIGN KEY (awarded_by) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_user_achievements_4 FOREIGN KEY (revoked_by) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Pencapaian dan sertifikat';

-- certificates
CREATE TABLE certificates (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  certificate_code VARCHAR(20) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  status ENUM('ISSUED','REVOKED') NOT NULL DEFAULT 'ISSUED',
  version_no TINYINT UNSIGNED NOT NULL DEFAULT 1,
  replaced_by_version TINYINT UNSIGNED NULL,
  revoke_reason ENUM('PLAGIARISM','POLICY_VIOLATION','ISSUED_IN_ERROR','DATA_CORRECTION','OWNER_REQUEST') NULL,
  enrollment_id BIGINT UNSIGNED NOT NULL,
  revoked_by BIGINT UNSIGNED NULL,
  replaced_by_id BIGINT UNSIGNED NULL,
  issued_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revoked_at DATETIME NULL,
  revoke_note VARCHAR(500) NULL,
  holder_name VARCHAR(120) NOT NULL,
  class_title VARCHAR(160) NOT NULL,
  mentor_name VARCHAR(120) NOT NULL,
  completed_at DATETIME NOT NULL,
  issued_enrollment_key BIGINT UNSIGNED GENERATED ALWAYS AS (IF(status = 'ISSUED', enrollment_id, NULL)) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_certificates_1 (certificate_code),
  UNIQUE KEY uq_certificates_2 (replaced_by_id),
  UNIQUE KEY uq_certificates_3 (enrollment_id, version_no),
  UNIQUE KEY uq_certificates_4 (id, enrollment_id, version_no),
  UNIQUE KEY uqg_certificates_1 (issued_enrollment_key),
  -- Satu sertifikat ISSUED per enrollment (UQ pada kolom generated); dijaga juga aplikasi T09
  CONSTRAINT fk_certificates_1 FOREIGN KEY (enrollment_id) REFERENCES enrollments (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Admin yang mencabut
  CONSTRAINT fk_certificates_2 FOREIGN KEY (revoked_by) REFERENCES users (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  -- Pengganti satu enrollment dan versi = versi lama + 1, sehingga siklus mustahil (K1); dijaga juga aplikasi T10
  CONSTRAINT fk_certificates_3 FOREIGN KEY (replaced_by_id, enrollment_id, replaced_by_version) REFERENCES certificates (id, enrollment_id, version_no) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_certificates_1 CHECK ((replaced_by_id IS NULL) = (replaced_by_version IS NULL)),
  CONSTRAINT chk_certificates_2 CHECK (replaced_by_version IS NULL OR replaced_by_version = version_no + 1),
  CONSTRAINT chk_certificates_3 CHECK (replaced_by_id IS NULL OR revoke_reason IN ('ISSUED_IN_ERROR','DATA_CORRECTION')),
  CONSTRAINT chk_certificates_4 CHECK ((status = 'ISSUED' AND revoke_reason IS NULL AND revoked_by IS NULL) OR (status = 'REVOKED' AND revoke_reason IS NOT NULL AND revoked_by IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Pencapaian dan sertifikat';

-- satisfaction_surveys
CREATE TABLE satisfaction_surveys (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  rating TINYINT UNSIGNED NOT NULL,
  enrollment_id BIGINT UNSIGNED NOT NULL,
  comment VARCHAR(1000) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_satisfaction_surveys_1 (enrollment_id),
  -- Satu survei per enrollment (UQ); dijaga juga aplikasi T30
  CONSTRAINT fk_satisfaction_surveys_1 FOREIGN KEY (enrollment_id) REFERENCES enrollments (id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT chk_satisfaction_surveys_1 CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Pencapaian dan sertifikat';

