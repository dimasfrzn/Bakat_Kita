-- DRAFT ONLY — NOT EXECUTED, requires approval.
-- Depends on the Program payment and enrollment tables introduced by migration 0009.
-- Apply only after the approved migration sequence through 0012 is confirmed complete.
-- MySQL DDL implicitly commits; validate on an isolated schema before approval.

ALTER TABLE program_payments
  ADD COLUMN pending_user_id BIGINT UNSIGNED
    GENERATED ALWAYS AS (IF(status='PENDING',user_id,NULL)) STORED AFTER updated_at,
  ADD COLUMN pending_program_id BIGINT UNSIGNED
    GENERATED ALWAYS AS (IF(status='PENDING',program_id,NULL)) STORED AFTER pending_user_id,
  ADD UNIQUE KEY uqg_program_payments_pending_user_program (pending_user_id,pending_program_id);

ALTER TABLE enrollments
  ADD UNIQUE KEY uq_enrollments_payment (payment_id);
