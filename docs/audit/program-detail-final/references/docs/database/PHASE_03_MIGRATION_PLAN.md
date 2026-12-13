# Phase 03 — Database Migration Plan

**Status:** Phase 03 revision validated on isolated MySQL 8.4.3 scratch schema through migration 0010. `bakatkita_dev` was used only for read-only inspection. Phase 04 is not authorized by this package.

## 1. Verified baseline

Read-only inspection connected to configured `bakatkita_dev` on `127.0.0.1:3306` and identified MySQL 8.4.3. Its `schema_migrations` ledger shows `0001`–`0008` as `APPLIED`; the schema contains 53 domain tables plus the runner ledger. The `programs`, `curriculum_versions`, `program_reviews`, and payment tables do not exist. Counts for `classes`, `modules`, `materials`, `enrollments`, module/material progress, quizzes/attempts, projects/submissions/reviews, certificates, and files were all zero; `users` had 8 rows, profiles 6, and mentor profiles 0. Career Paths and the HTML & CSS path skill exist.

The repository's first `db:verify` attempt failed because the existing verifier queried nonexistent `information_schema.check_constraints.table_name` and expected lower-case field names for several unaliased metadata columns. The read-only verifier was corrected, then used to compare the migration output in a disposable schema. It now reports the complete schema contract. This correction only changes metadata inspection, not application business logic.

The migration runner discovers only `bakatkita-db/db/migrations/*.sql`, enforces the contiguous `NNNN_name.sql` convention, records a checksum/status in `schema_migrations`, and applies one file per forward-only step. It creates the configured database if absent, so `db:migrate status` is not a safe inspection command. The revision adds migration `0010_program_integrity_hardening.sql`; migration 0009 remains unchanged and its historical checksum is preserved. Final migration, seed, contract, and transactional integrity validation ran in a fresh isolated scratch schema. Earlier scratch schemas used during correction were left isolated and were never used as development databases.

## 2. Target physical design

Migration `0009_program_database_foundation.sql` adds:

- `programs`, `curriculum_versions`, `program_payments`, and `program_reviews`.
- Program/version ownership on Class; a separate unique published Program slot while preserving the legacy published Career Path slot.
- Program identity on Module, a position key, and a legacy-only active-skill uniqueness key. Program Module `primary_skill_id` may remain `NULL` until an approved per-Module mapping exists; legacy Modules remain required to have a path Skill.
- Material Class ownership for composite references, `summary`, explicit `is_required`, editorial status, and structured `START_COMPLETE` criteria; single-file-or-HTTP(S)-URL locator checks.
- `material_progress` STARTED/COMPLETED state, started/completed timestamps, and a JSON completion evidence field. Existing completion rows remain completed; the server must create the START state and verify transitions for new Program progress.
- Enrollment Program/version/payment/archive fields, deterministic K-06 `attempt_no=1` for existing rows, separate generated active guards for legacy and Program enrollment, and composite ownership FKs.
- A same-Class composite FK for `last_accessed_material_id`.
- Quiz requiredness, source question keys/order, and nullable explanation storage while reusing existing quiz/attempt tables.
- Certificate user/Program identity derived from source enrollment, an FK-proven `(enrollment,user)` identity for legacy and Program rows plus a Program source tuple, and a generated unique active `(user, Program)` certificate guard. Existing per-enrollment issue/replacement/code constraints remain.
- Review uniqueness per `(user, program)`, source-enrollment ownership, rating/text checks, and update/delete triggers that lock a review once an `ISSUED` certificate exists.

No new `lessons`, `lesson_progress`, `stages`, duplicate quiz, submission, or rubric domain is created. No `material_resources` table is needed for the current single resource slot; JSON video references are not converted into File records or URL locators without an approved mapping. A nullable project brief is permitted only for an explicitly Program-scoped draft project whose Program matches its Module; legacy projects still require a brief under a CHECK constraint.

## 3. Multi-enrollment, certificate and payment guarantees

`enrollments.program_id` and `curriculum_version_id` are nullable for legacy rows. Program rows must carry both and reference the exact `(class_id, program_id, curriculum_version_id)` Class tuple. Classes prove `(program_id, career_path_id)` and `(curriculum_version_id, program_id)`; Modules prove their Class and Program. These nullable composite FKs leave legacy tuples unchanged.

The old `active_user_key` remains but now covers only ACTIVE legacy rows (`program_id IS NULL`). New generated nullable columns enforce uniqueness of active `(user_id, program_id)`. The existing legacy per-class enrollment is changed to `(user_id, class_id, attempt_no)`; existing row allocation is deterministic because the old `(user_id,class_id)` key already prevented duplicates. Attempt allocation for later re-enrollment remains a locked transactional service responsibility.

Certificates retain `enrollment_id`, code, status, version/replacement and snapshots. Program certificates additionally require matching `(enrollment_id,user_id,program_id)` through a composite FK; generated nullable issued keys enforce at most one active certificate for a user/Program across re-enrollment. Program reviews use the same validated enrollment tuple and one-review unique key.

No payment schema or server payment service existed. The `program_payments` table is the minimal persistent provider reference, not a payment processor. It stores provider transaction identity, user, Program, amount, state, and verification timestamp. Migration 0010 adds BEFORE INSERT/UPDATE enrollment triggers that require matching PAID evidence for a Program whose price is greater than zero, allow payment-free enrollment for an explicitly zero-priced Program, reject NULL/unknown price, reject payment evidence for legacy/free enrollments, and compare payment user, Program, and timestamp. On updates, payment authorization is rechecked when authorization fields change; an unrelated status update after a refund preserves historical enrollment evidence. A refunded payment cannot authorize a new enrollment. Program 01's approved internal pilot price is explicitly `0`; this does not authorize public launch. Other Program prices remain unchanged. Phase 04 must still authenticate provider verification and compare amount/currency against the locked Program price.

Migration 0010 adds six triggers: `trg_enrollments_validate_bi`, `trg_enrollments_validate_bu`, `trg_modules_validate_program_bi`, `trg_modules_validate_program_bu`, `trg_certificates_validate_identity_bi`, and `trg_certificates_validate_identity_bu`. Ownership and payment authorization violations raise SQLSTATE `45000`. Enrollment Class, Module Class, and Certificate source Enrollment existence are checked explicitly. Trigger definitions are captured in the generated schema contract.

Static FK/CHECK constraints cannot compare Program price across tables or authenticate a payment provider. Enrollment authorization and published-Class enforcement are transactional service checks. These responsibilities are explicitly not implemented in Phase 03.

## 4. Existing data mapping and quarantine

Migration 0009 does not assign a Program to legacy Class, Module, Material, enrollment, progress, review, or certificate records. All legacy Program identifiers remain `NULL` and source rows stay in place. The exact read-only row counts and mapping rule are recorded in [PHASE_03_MAPPING_LEDGER.md](./PHASE_03_MAPPING_LEDGER.md). Unmapped legacy rows are preserved as legacy records; no heuristic mapping or deletion occurs.

Two deterministic compatibility transformations are permitted:

1. Existing enrollment rows receive `attempt_no=1`; the old unique `(user_id,class_id)` guarantees there cannot already be a repeated pair.
2. Existing Material rows derive `class_id` from their FK-owned Module. Existing certificate rows derive `user_id` and nullable `program_id` from their FK-owned Enrollment.

The SQL preflight halts before persistent DDL if an old enrollment is already ARCHIVED (K-09 metadata cannot be guessed), any target table already exists, prior migration ledger state is incomplete, or ordered Modules/Materials/Quiz options contain duplicate positions. It also refuses preexisting target columns by failing the first incompatible ALTER rather than silently changing them. The read-only `db:preflight:program-01` command exposes current table counts, ledger and mapping rows without applying changes.

## 5. Historical `0009` draft reconciliation

The sole historical file is `docs/srs/phase-2-curriculum/migration-drafts/0009_curriculum_program_domain.draft.sql`. It is not in the runner directory. It is a partial EXPAND fragment for K-06 `attempt_no` and K-09 archive metadata; it explicitly says it is not the full migration and has unverified MySQL behavior.

The authoritative executable file is `bakatkita-db/db/migrations/0009_program_database_foundation.sql`. It reuses K-06 positive attempt numbering and K-09 archive fields, adding a deterministic backfill and archive metadata check. It does not copy the draft's claim that the old global active-user key stays unchanged for all enrollments; the approved Program rule requires that key to scope legacy-only rows plus a distinct Program active unique key. It adds Program/version/Class composite ownership, certificate and review uniqueness, payment references, last-material ownership, and K-41 support. The historical draft remains unchanged and cannot be discovered by the runner. `listMigrations()` returns exactly one executable `0009`.

## 6. Execution sequence for a future approved environment

1. Confirm MySQL 8.4.x, database name, migration ledger, backup and an explicit maintenance window. Run `npm run db:preflight:program-01` read-only.
2. Resolve any old ARCHIVED enrollment or duplicate position findings; do not invent archive metadata or reorder content.
3. Take and restore-test a full backup. Confirm restore access and verify row counts/checksum samples.
4. Run the read-only preflight and review the complete migration ledger sequence/checksums and target state. Do not use the migration runner as a preflight.
5. Run the migration runner only against a disposable `_test`/`_sandbox` schema for validation. The current revision has only been validated in scratch; this package does not authorize a shared or production migration.
6. Verify migrations `0001`-`0010` are APPLIED with matching checksums and run `npm run db:verify` against the scratch target. Compare exact schema counts/constraints to the refreshed contract.
7. Run the Program 01 structural seeder only in a disposable `_test`/`_sandbox` schema. It treats the approved zero pilot price as a value, rejects conflicts, and keeps Program/version/Class DRAFT.
8. Review [PHASE_03_SEED_COMPLETENESS_REPORT.md](./PHASE_03_SEED_COMPLETENESS_REPORT.md). Structural rows remain publication-blocked until editorial, resource, Skill mapping, quiz explanation, mentor, and Project rubric gates are complete.

The validated scratch target has 57 domain tables, 107 foreign keys (45 composite), 91 unique keys, 31 enforced checks, 22 generated columns, and eight triggers (two review-lock triggers plus six integrity triggers). These are comparison baselines, not live deployment evidence. `db:preflight:program-01` is read-only and distinguishes baseline 0001-0008, foundation 0001-0009, fully hardened 0001-0010, and partial/unexpected states. It checks the contiguous ledger, names/checksums/status, expected tables/columns/triggers, archive metadata, and duplicate active Program keys. Expected legacy mappings remain identity-preserving. The migration history contains one executable file per version; `db:check-immutable` confirms no historical migration changed. Stop for any unexpected table/column/trigger, incomplete ledger, checksum drift, duplicate order, archived enrollment requiring invented metadata, count drift, FK/check failure, or contract mismatch. The validated scratch migration changed no preexisting legacy rows; the structural seeder added only the expected Program 01 draft rows and approved scratch reference fixtures.

MySQL DDL implicitly commits. Migrations 0009 and 0010 are not atomic as a whole; the runner records `RUNNING` before it begins and `FAILED` if a statement fails. Follow [PHASE_03_RECOVERY_RUNBOOK.md](./PHASE_03_RECOVERY_RUNBOOK.md), inspect the partially applied schema and recover forward or restore an approved backup. Do not run a down migration. The first scratch 0010 attempt exposed unsupported `DELIMITER` client syntax; the migration was aligned with the repository's direct `mysql2` trigger syntax and then applied successfully on a fresh scratch schema. The failed scratch database was retained for traceability.

## 7. Compatibility and Phase 04 handoff

Migration 0009 preserves Career Discovery and Skill Assessment tables and does not delete legacy rows. The existing Career Path enrollment endpoint still imposes its global active rule and skill assessment prerequisite until Phase 04 adds a distinct Program path; this migration does not itself implement multi-enrollment behavior. Phase 04 must scope generated key expectations correctly and must not allow draft Classes or unverified/insufficient payments to enroll.

Current route consumers select a single enrollment and can order Modules by Skill Gap; the new Program API must require an explicit enrollment and use `modules.position`. Existing quiz routes score stateless JSON; Program quiz service must persist attempts through the existing quiz tables and avoid legacy daily-limit settings. Project and certificate routes are not present; Phase 04 must use existing project workflow and enforce APPROVED completion plus atomic review/certificate creation. Required review text cannot be edited after a certificate is issued (enforced by Phase 03 triggers).

The database package is ready for review and future deployment preparation. It does not authorize applying migration to the configured development/shared database, publishing Program 01, changing payment processing, or starting Phase 04.
