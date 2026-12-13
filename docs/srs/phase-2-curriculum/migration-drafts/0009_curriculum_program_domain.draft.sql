-- SPRINT 5B-D — DRAFT ONLY; NOT AUTHORIZED FOR EXECUTION.
-- Deliberately stored outside bakatkita-db/db/migrations/ so the migration
-- runner cannot discover or checksum this draft.
-- Scope: reviewed nullable EXPAND columns plus the nullable-compatible K-06
-- positive CHECK. This is not the full 0009.
-- Do not run against any database. MySQL 8.4.3 verification is still blocked.
-- Preconditions for a future disposable test: confirm the scratch schema is
-- empty/disposable, MySQL is 8.4.3, and none of these columns already exists.
-- If any column exists, stop and compare the exact definition; do not rerun.

-- READY_FOR_MYSQL_TEST — K-06 expand phase.
-- NULL is intentional during expand so existing Enrollment rows remain valid.
-- The nullable positive CHECK permits NULL legacy rows and rejects zero or
-- negative values. The owner-approved target still requires NOT NULL after
-- deterministic attempt allocation/backfill. MySQL behavior is NOT VERIFIED.
ALTER TABLE enrollments
  ADD COLUMN attempt_no INT UNSIGNED NULL;

ALTER TABLE enrollments
  ADD CONSTRAINT chk_enrollments_attempt_positive CHECK (attempt_no > 0);

-- READY_FOR_MYSQL_TEST — K-09 nullable metadata columns.
-- No defaults: legacy and non-ARCHIVED rows remain NULL. The archived_by FK
-- FK, supporting index, and conditional CHECK wait for archived-row profiling
-- and remediation. The target names are documented in target-schema-contract.json.
ALTER TABLE enrollments
  ADD COLUMN archived_at DATETIME NULL,
  ADD COLUMN archived_by BIGINT UNSIGNED NULL,
  ADD COLUMN archive_reason VARCHAR(500) NULL;

-- K-06 UNIQUE(user_id,class_id,attempt_no) is intentionally withheld from this
-- expand fragment. It replaces legacy UNIQUE(user_id,class_id) at contract
-- cutover; installing both now would preserve the old no-reenrollment rule
-- and retain an overlapping unique index. The active_user_key guard stays.
-- K-09 archived_by FK/index and conditional CHECK are withheld until legacy
-- archive rows are profiled and an approved remediation is available.
-- No Program/Version/Class/Module/Lesson DDL is authored here: full field-level
-- definitions, key closure, K-41 and consumer handoff remain pending.
