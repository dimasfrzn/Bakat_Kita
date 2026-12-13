-- Migration 0010: NULL-safe Program ownership and payment authorization.
-- Additive and forward-only. Do not edit 0009 or rewrite its recorded checksum.
-- MySQL DDL implicitly commits; see docs/database/PHASE_03_RECOVERY_RUNBOOK.md.

SET NAMES utf8mb4 COLLATE utf8mb4_0900_ai_ci;

CREATE TEMPORARY TABLE _m010_preflight_guard (
  ok TINYINT NOT NULL,
  CONSTRAINT chk_m010_preflight_guard CHECK (ok = 1)
) ENGINE=InnoDB;

INSERT INTO _m010_preflight_guard (ok)
SELECT CASE WHEN
  (SELECT COUNT(*) FROM schema_migrations WHERE version BETWEEN '0001' AND '0009' AND status='APPLIED') = 9
  AND (SELECT COUNT(*) FROM schema_migrations WHERE version='0010' AND status='RUNNING') = 1
  AND (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE()
       AND table_name IN ('programs','program_payments','curriculum_versions','program_reviews')) = 4
  AND (SELECT COUNT(*) FROM information_schema.triggers WHERE trigger_schema=DATABASE()
       AND trigger_name IN ('trg_program_reviews_lock_after_issue_update','trg_program_reviews_lock_after_issue_delete')) = 2
  AND (SELECT COUNT(*) FROM information_schema.triggers WHERE trigger_schema=DATABASE()
       AND trigger_name IN (
         'trg_enrollments_validate_bi','trg_enrollments_validate_bu',
         'trg_modules_validate_program_bi','trg_modules_validate_program_bu',
         'trg_certificates_validate_identity_bi','trg_certificates_validate_identity_bu'
       )) = 0
  THEN 1 ELSE 0 END;

DROP TEMPORARY TABLE _m010_preflight_guard;

CREATE TRIGGER trg_enrollments_validate_bi
BEFORE INSERT ON enrollments
FOR EACH ROW
BEGIN
  DECLARE v_class_count INT DEFAULT 0;
  DECLARE v_class_program_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_class_version_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_program_price BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_payment_count INT DEFAULT 0;
  DECLARE v_payment_user_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_payment_program_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_payment_verified_at DATETIME DEFAULT NULL;
  DECLARE v_payment_status VARCHAR(16) DEFAULT NULL;

  SELECT COUNT(*) INTO v_class_count FROM classes WHERE id=NEW.class_id;
  IF v_class_count=0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Enrollment Class does not exist';
  END IF;
  SELECT program_id,curriculum_version_id INTO v_class_program_id,v_class_version_id
  FROM classes WHERE id=NEW.class_id FOR UPDATE;

  IF v_class_program_id IS NULL THEN
    IF NEW.program_id IS NOT NULL OR NEW.curriculum_version_id IS NOT NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Legacy Enrollment must not declare Program or curriculum version';
    END IF;
    IF NEW.payment_id IS NOT NULL OR NEW.payment_verified_at IS NOT NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Legacy Enrollment must not reference Program payment evidence';
    END IF;
  ELSE
    IF NEW.program_id IS NULL OR NEW.curriculum_version_id IS NULL
       OR NEW.program_id<>v_class_program_id OR NEW.curriculum_version_id<>v_class_version_id THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Enrollment Program and version must match its Program Class';
    END IF;
    SELECT price_idr INTO v_program_price FROM programs WHERE id=v_class_program_id FOR UPDATE;
    IF v_program_price IS NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Program price is undecided; enrollment is not authorized';
    END IF;
    IF v_program_price=0 THEN
      IF NEW.payment_id IS NOT NULL OR NEW.payment_verified_at IS NOT NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Free Program enrollment must not reference a payment';
      END IF;
    ELSE
      IF NEW.payment_id IS NULL OR NEW.payment_verified_at IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Paid Program enrollment requires verified PAID evidence';
      END IF;
      SELECT COUNT(*) INTO v_payment_count FROM program_payments WHERE id=NEW.payment_id;
      IF v_payment_count=0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Enrollment payment evidence does not exist';
      END IF;
      SELECT user_id,program_id,verified_paid_at,status
        INTO v_payment_user_id,v_payment_program_id,v_payment_verified_at,v_payment_status
      FROM program_payments WHERE id=NEW.payment_id FOR UPDATE;
      IF v_payment_user_id<>NEW.user_id OR v_payment_program_id<>NEW.program_id
         OR NOT (v_payment_verified_at <=> NEW.payment_verified_at) OR v_payment_status<>'PAID' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Enrollment payment must be PAID and match user, Program, and verified timestamp';
      END IF;
    END IF;
  END IF;
END;

CREATE TRIGGER trg_enrollments_validate_bu
BEFORE UPDATE ON enrollments
FOR EACH ROW
BEGIN
  DECLARE v_class_count INT DEFAULT 0;
  DECLARE v_class_program_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_class_version_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_program_price BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_payment_count INT DEFAULT 0;
  DECLARE v_payment_user_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_payment_program_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_payment_verified_at DATETIME DEFAULT NULL;
  DECLARE v_payment_status VARCHAR(16) DEFAULT NULL;
  DECLARE v_authorization_changed BOOLEAN DEFAULT FALSE;

  SET v_authorization_changed = NOT (NEW.user_id <=> OLD.user_id)
    OR NOT (NEW.class_id <=> OLD.class_id)
    OR NOT (NEW.program_id <=> OLD.program_id)
    OR NOT (NEW.curriculum_version_id <=> OLD.curriculum_version_id)
    OR NOT (NEW.payment_id <=> OLD.payment_id)
    OR NOT (NEW.payment_verified_at <=> OLD.payment_verified_at);

  SELECT COUNT(*) INTO v_class_count FROM classes WHERE id=NEW.class_id;
  IF v_class_count=0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Enrollment Class does not exist';
  END IF;
  SELECT program_id,curriculum_version_id INTO v_class_program_id,v_class_version_id
  FROM classes WHERE id=NEW.class_id FOR UPDATE;

  IF v_class_program_id IS NULL THEN
    IF NEW.program_id IS NOT NULL OR NEW.curriculum_version_id IS NOT NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Legacy Enrollment must not declare Program or curriculum version';
    END IF;
    IF NEW.payment_id IS NOT NULL OR NEW.payment_verified_at IS NOT NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Legacy Enrollment must not reference Program payment evidence';
    END IF;
  ELSE
    IF NEW.program_id IS NULL OR NEW.curriculum_version_id IS NULL
       OR NEW.program_id<>v_class_program_id OR NEW.curriculum_version_id<>v_class_version_id THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Enrollment Program and version must match its Program Class';
    END IF;
    IF v_authorization_changed THEN
      SELECT price_idr INTO v_program_price FROM programs WHERE id=v_class_program_id FOR UPDATE;
      IF v_program_price IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Program price is undecided; enrollment is not authorized';
      END IF;
      IF v_program_price=0 THEN
        IF NEW.payment_id IS NOT NULL OR NEW.payment_verified_at IS NOT NULL THEN
          SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Free Program enrollment must not reference a payment';
        END IF;
      ELSE
        IF NEW.payment_id IS NULL OR NEW.payment_verified_at IS NULL THEN
          SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Paid Program enrollment requires verified PAID evidence';
        END IF;
        SELECT COUNT(*) INTO v_payment_count FROM program_payments WHERE id=NEW.payment_id;
        IF v_payment_count=0 THEN
          SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Enrollment payment evidence does not exist';
        END IF;
        SELECT user_id,program_id,verified_paid_at,status
          INTO v_payment_user_id,v_payment_program_id,v_payment_verified_at,v_payment_status
        FROM program_payments WHERE id=NEW.payment_id FOR UPDATE;
        IF v_payment_user_id<>NEW.user_id OR v_payment_program_id<>NEW.program_id
           OR NOT (v_payment_verified_at <=> NEW.payment_verified_at) OR v_payment_status<>'PAID' THEN
          SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Enrollment payment must be PAID and match user, Program, and verified timestamp';
        END IF;
      END IF;
    END IF;
  END IF;
END;

CREATE TRIGGER trg_modules_validate_program_bi
BEFORE INSERT ON modules
FOR EACH ROW
BEGIN
  DECLARE v_class_count INT DEFAULT 0;
  DECLARE v_class_program_id BIGINT UNSIGNED DEFAULT NULL;
  SELECT COUNT(*) INTO v_class_count FROM classes WHERE id=NEW.class_id;
  IF v_class_count=0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Module Class does not exist';
  END IF;
  SELECT program_id INTO v_class_program_id FROM classes WHERE id=NEW.class_id FOR UPDATE;
  IF NOT (NEW.program_id <=> v_class_program_id) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Module Program must match its parent Class';
  END IF;
END;

CREATE TRIGGER trg_modules_validate_program_bu
BEFORE UPDATE ON modules
FOR EACH ROW
BEGIN
  DECLARE v_class_count INT DEFAULT 0;
  DECLARE v_class_program_id BIGINT UNSIGNED DEFAULT NULL;
  SELECT COUNT(*) INTO v_class_count FROM classes WHERE id=NEW.class_id;
  IF v_class_count=0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Module Class does not exist';
  END IF;
  SELECT program_id INTO v_class_program_id FROM classes WHERE id=NEW.class_id FOR UPDATE;
  IF NOT (NEW.program_id <=> v_class_program_id) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Module Program must match its parent Class';
  END IF;
END;

CREATE TRIGGER trg_certificates_validate_identity_bi
BEFORE INSERT ON certificates
FOR EACH ROW
BEGIN
  DECLARE v_enrollment_count INT DEFAULT 0;
  DECLARE v_enrollment_user_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_enrollment_program_id BIGINT UNSIGNED DEFAULT NULL;
  SELECT COUNT(*) INTO v_enrollment_count FROM enrollments WHERE id=NEW.enrollment_id;
  IF v_enrollment_count=0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Certificate source Enrollment does not exist';
  END IF;
  SELECT user_id,program_id INTO v_enrollment_user_id,v_enrollment_program_id
  FROM enrollments WHERE id=NEW.enrollment_id FOR UPDATE;
  IF NEW.user_id<>v_enrollment_user_id THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Certificate user must match its source Enrollment';
  END IF;
  IF NOT (NEW.program_id <=> v_enrollment_program_id) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Certificate Program must match its source Enrollment';
  END IF;
END;

CREATE TRIGGER trg_certificates_validate_identity_bu
BEFORE UPDATE ON certificates
FOR EACH ROW
BEGIN
  DECLARE v_enrollment_count INT DEFAULT 0;
  DECLARE v_enrollment_user_id BIGINT UNSIGNED DEFAULT NULL;
  DECLARE v_enrollment_program_id BIGINT UNSIGNED DEFAULT NULL;
  SELECT COUNT(*) INTO v_enrollment_count FROM enrollments WHERE id=NEW.enrollment_id;
  IF v_enrollment_count=0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Certificate source Enrollment does not exist';
  END IF;
  SELECT user_id,program_id INTO v_enrollment_user_id,v_enrollment_program_id
  FROM enrollments WHERE id=NEW.enrollment_id FOR UPDATE;
  IF NEW.user_id<>v_enrollment_user_id THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Certificate user must match its source Enrollment';
  END IF;
  IF NOT (NEW.program_id <=> v_enrollment_program_id) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Certificate Program must match its source Enrollment';
  END IF;
END;
