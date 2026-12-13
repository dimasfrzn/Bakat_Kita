# Phase 03 Validation Report

## Administrative closure

**Official status:** `FINAL APPROVED`  
**Owner approval date:** 30 November 2026

The owner approves the Phase 03 database baseline: 57 tables; 107 foreign keys with `ON UPDATE/DELETE RESTRICT`; 45 composite foreign keys; 65/65 integrity assertions; 125/125 repository tests; MySQL 8.4.3.

Migration records remain immutable. Migration 0009 `0009_program_database_foundation.sql` checksum: `76bb66216175dd4a39d6226aa60b15d3bb4384f9ed7dc6a388f54bfdcfad544c`. Migration 0010 filename, as recorded in the audit evidence, is `0010_program_integrity_hardening.sql`; checksum: `6dc8ec3af36a44869aae1a2cec5deefc04cf44d0c00c18d12874afcab95972bf`.

Guardrails remain active: `bakatkita_dev` stays at baseline migrations 0001-0008; Program 01 stays DRAFT at Rp0; publication is prohibited until all editorial readiness blockers are resolved; Phase 04 has not started and is not implemented.

**Historical status below:** `READY FOR FINAL OWNER APPROVAL`, superseded by this dated `FINAL APPROVED` decision. Historical test results and audit findings remain unchanged.

## A. Execution status

**Historical status at validation time:** `READY FOR FINAL OWNER APPROVAL`. It is superseded by the administrative closure above. Phase 04 work was not started or authorized. Program 01 remains DRAFT and publication readiness remains BLOCKED.

## B. Migration strategy

- Preserved `0009_program_database_foundation.sql` as immutable historical migration.
- Added forward-only `0010_program_integrity_hardening.sql`; migration runner discovery is contiguous and there is exactly one executable file per version.
- Confirmed the existing 0009 checksum is unchanged: `76bb66216175dd4a39d6226aa60b15d3bb4384f9ed7dc6a388f54bfdcfad544c`.
- Final 0010 checksum: `6dc8ec3af36a44869aae1a2cec5deefc04cf44d0c00c18d12874afcab95972bf`.
- The initial scratch attempt exposed unsupported `DELIMITER` client syntax. The migration was changed to the repository's direct mysql2 trigger syntax and validated from a new scratch schema. That failed scratch database remains isolated and was not reused.

## C. Integrity fixes

Migration 0010 creates six BEFORE triggers:

- Enrollments: `trg_enrollments_validate_bi`, `trg_enrollments_validate_bu`.
- Modules: `trg_modules_validate_program_bi`, `trg_modules_validate_program_bu`.
- Certificates: `trg_certificates_validate_identity_bi`, `trg_certificates_validate_identity_bu`.

The Enrollment triggers require NULL-safe Class/Program/version ownership, preserve legacy NULL identity, and enforce payment isolation. They lock the Class, price, and referenced payment while validating. A free Program (`price_idr = 0`) accepts no payment; a paid Program requires a matching PAID payment/user/Program/verified timestamp; a NULL price is not free; legacy enrollments cannot reference Program payment evidence. Authorization is rechecked when enrollment identity/payment fields change. Unrelated updates preserve historical evidence after refund, and a REFUNDED payment cannot authorize a new enrollment. Ownership/payment rejection uses SQLSTATE `45000`.

Module triggers validate parent Class/Program identity and allow NULL Skill only for Program Modules. Certificate triggers validate the source Enrollment and matching user/Program while retaining legacy behavior and the existing issued-certificate uniqueness/revocation model. Existing FKs, CHECKs, generated keys, review locks, and material progress rules remain in place.

## D. Test results

The initial Phase 03 validation ran on fresh MySQL 8.4.3 scratch database `bakatkita_phase03_final3_20261130_test`. The final audit-close validation ran on the separately approved fresh scratch database `bakatkita_phase03_audit_close_20261130_test`, target `127.0.0.1:3306`. Host, port, and database were checked before reset. All migration versions 0001-0010 applied in sequence, and every checksum/status/name matched the ledger.

`db/validate-program-integrity.js` passed **65** positive and negative assertions on the final audit-close scratch database. `expectFailure()` compares every supplied error field, including exact `err.code` and numeric `err.errno`, and fails on success or any mismatch. The three Class identity update checks each received `ER_ROW_IS_REFERENCED_2` and errno `1451`.

Coverage includes enrollment insert/update ownership, legacy and multi-Program enrollment, active uniqueness, terminal re-enrollment, modules insert/update including NULL Skill, certificates insert/update/legacy/revoked replacement, each payment mismatch and state, refund evidence retention, project ownership/legacy brief, cross-Class last Material, required Material criteria, STARTED/COMPLETED state, review checks/uniqueness/immutability, and distinct participant count. The validator verifies fixtures and exact migration checksums before beginning its transaction.

Synthetic rows were rolled back in `finally`. The validator compared row counts for every touched table before and after rollback; all counts matched exactly. The final scratch sequence completed successfully. Full command output and seed blocker detail are captured in [PHASE_03_SCRATCH_EXECUTION_LOG.txt](./PHASE_03_SCRATCH_EXECUTION_LOG.txt).

The final repository database suite passed: **125 tests passed, 0 failed**, including legacy constraint fixtures and migration/verifier guard tests. Test writes used scratch `_test` databases. The final TAP output is captured in [PHASE_03_AUDIT_CLOSE_TEST_LOG.txt](./PHASE_03_AUDIT_CLOSE_TEST_LOG.txt).

## E. Schema contract

`schema-contract.json` was regenerated from the final scratch schema's `INFORMATION_SCHEMA` metadata after verifying all 0010 migration checksums. The read-only verifier matched the complete contract and trigger definitions, and detects missing or unexpected triggers.

The original post-run log records the refreshed contract, the prior clean scratch preflight (`HARDENED_0001_0010`), and a read-only `bakatkita_dev` preflight (`BASELINE_0001_0008`) with no blockers: [PHASE_03_POSTRUN_READONLY_LOG.txt](./PHASE_03_POSTRUN_READONLY_LOG.txt). The final audit-close scratch preflight, which ran after the full suite reused that scratch target, is documented separately in section K.

| Metadata | Count |
|---|---:|
| Domain tables | 57 |
| Foreign keys | 107 |
| Composite foreign keys | 45 |
| Unique keys | 91 |
| CHECK constraints | 31 |
| Generated columns | 22 |
| Triggers | 8 |

The eight triggers include two existing Program review locks and six new ownership/payment triggers.

## F. Program 01 pilot

- `price_idr` is explicitly `0` and is treated as a legitimate value.
- Program, curriculum version, and Class remain DRAFT.
- First seed inserted 1 Program, 1 version, 1 Class, 5 Modules, 25 Materials, 5 quizzes, 25 questions, 100 options, and 1 project.
- Second seed inserted 0, updated 0, skipped 164 matching records, and reported 0 conflicts.
- The seeder returned its documented BLOCKED readiness status due to existing editorial/resource gaps. No instructional bodies, explanations, project brief/rubric, mentor mapping, or approval status were fabricated or changed.

## G. Database safety

- `bakatkita_dev` was used only for read-only inspection and preflight. It remained at migrations 0001-0008 with Program objects absent.
- No shared/production database was migrated or seeded. All writes were confined to databases ending `_test`.
- The 0009 historical migration/checksum was preserved. The scratch run began on an empty schema, so no preexisting legacy rows were transformed or deleted.
- `DECISION_LOG.md` and curriculum JSON/content files were not modified.

## H. Acceptance checklist

- [x] Program Enrollments require Program and curriculum version matching their Class; legacy rows remain valid with NULL identity.
- [x] Program Modules require matching Program; legacy Modules remain NULL-scoped; Program Skill may remain NULL.
- [x] Program Certificates require matching source Enrollment user and Program; legacy certificate identity remains valid.
- [x] Composite FKs, existing uniqueness, and generated key behavior remain intact.
- [x] Legacy payment evidence is rejected; payment tuple/status/timestamp are validated; paid, free, and unknown-price cases are distinguished.
- [x] Refunds preserve historical enrollment evidence and refunded payments cannot be reused.
- [x] Negative test helper matches the exact expected error code or SQLSTATE; unexpected SQL errors fail the process.
- [x] Fixture preconditions and migration checksums are checked before assertions; all synthetic writes roll back and touched table counts return to baseline.
- [x] Program 01 is zero-priced for the internal pilot, remains DRAFT, and reseeding performs no updates/conflicts.
- [x] Fresh scratch migrations, contract verification, trigger inventory, preflight, and immutable-migration check pass.
- [x] No development/shared DB writes, historical migration rewrites, editorial content changes, or Phase 04 implementation.

## I. Remaining risks

Provider authenticity, payment amount/currency settlement, enrollment service concurrency outside the DB triggers, published-Class eligibility, Material state transitions/evidence, project approval, and issuance workflow remain service-layer responsibilities for a separately authorized phase. Editorial publication blockers remain as listed in the seed completeness report. No payment provider integration or Phase 04 behavior is implemented here.

## J. Phase boundary

Historical phase boundary status: `PHASE 03 DATABASE REVISION COMPLETE — READY FOR FINAL OWNER APPROVAL.` Superseded by the `FINAL APPROVED` owner decision recorded in the administrative closure above.

## K. Final audit closure evidence

- Changed files: `db/validate-program-integrity.js`, `db/migrate.js`, `db/reset-local.js`, `tests/db/migration-guard.test.js`, this report, and the audit-close logs. Migrations 0009 and 0010 were not edited.
- Class DML checks used valid referenced fixtures and rolled back: changing `classes.program_id` while referenced by a Module returned `ER_ROW_IS_REFERENCED_2` / 1451; changing it while referenced by an Enrollment returned the same; changing `classes.curriculum_version_id` while referenced by an Enrollment returned the same. Before/after counts for all monitored tables matched.
- The migration runner now checks ledger name equality as well as checksum equality. A mismatch blocks `up`. Non-dry-run `up` accepts `_test`/`_sandbox` by default, prints the target first, and rejects other names before connection unless the operator supplies `--allow-target`. Tests cover rejection and the explicit-flag path without connecting to a non-scratch database.
- `reset-local.js` no longer allows `_dev` targets. It only allows `_test` or `_sandbox`, requires a local database host, and prints the exact target before dropping it. The exact target checked and used was `bakatkita_phase03_audit_close_20261130_test`; it did not exist during the read-only preflight and was then reset once for the fresh migration run.
- Server: MySQL 8.4.3 at `127.0.0.1:3306`. Migrations 0001-0010 are APPLIED in the audit-close ledger; all 10 names and checksums match the files.
- Checksums before and after this audit close are unchanged: 0009 `76bb66216175dd4a39d6226aa60b15d3bb4384f9ed7dc6a388f54bfdcfad544c`; 0010 `6dc8ec3af36a44869aae1a2cec5deefc04cf44d0c00c18d12874afcab95972bf`.
- A final read-only query verified all 10 ledger rows match migration files and status APPLIED; it also confirmed Program 01 price `0` and Program, Version 1, and Class all DRAFT: [PHASE_03_AUDIT_CLOSE_LEDGER_PILOT_CHECK.txt](./PHASE_03_AUDIT_CLOSE_LEDGER_PILOT_CHECK.txt).
- The read-only schema verifier passed with 57 tables, 107 FKs, 45 composite FKs, 91 unique keys, 31 CHECK constraints, 22 generated columns, and 8 triggers.
- The final read-only scratch preflight confirms `HARDENED_0001_0010` and an empty migration checksum mismatch list. It also reports one duplicate quiz question ordering group and archived enrollment rows left by the full database test suite on this same disposable scratch target. These are test-data residue; the schema contract passes and no development database was involved. Details: [PHASE_03_AUDIT_CLOSE_SCRATCH_PREFLIGHT.txt](./PHASE_03_AUDIT_CLOSE_SCRATCH_PREFLIGHT.txt).
- Program 01's first seed inserted the expected structure; the second seed updated 0 rows, skipped 164 matching records, and reported 0 conflicts. Program, version, and Class remain DRAFT at price 0. The seeder's exit status 2 represents publication readiness `BLOCKED`, not a data-seed failure.
- The final read-only `bakatkita_dev` preflight reports MySQL 8.4.3, `BASELINE_0001_0008`, Program tables and columns absent, and no blockers. No DDL/DML/reset/seed/migration was run against it. Full evidence: [PHASE_03_AUDIT_CLOSE_DEV_PREFLIGHT.txt](./PHASE_03_AUDIT_CLOSE_DEV_PREFLIGHT.txt).
- Test, seed, validator, and schema-verification evidence: [PHASE_03_AUDIT_CLOSE_TEST_LOG.txt](./PHASE_03_AUDIT_CLOSE_TEST_LOG.txt), [PHASE_03_AUDIT_CLOSE_SEED_FIRST_LOG.txt](./PHASE_03_AUDIT_CLOSE_SEED_FIRST_LOG.txt), [PHASE_03_AUDIT_CLOSE_SEED_SECOND_LOG.txt](./PHASE_03_AUDIT_CLOSE_SEED_SECOND_LOG.txt), [PHASE_03_AUDIT_CLOSE_VALIDATOR_LOG.txt](./PHASE_03_AUDIT_CLOSE_VALIDATOR_LOG.txt), and [PHASE_03_AUDIT_CLOSE_SCHEMA_VERIFY_LOG.txt](./PHASE_03_AUDIT_CLOSE_SCHEMA_VERIFY_LOG.txt).
- Remaining blockers are editorial/resource readiness: approved instructional bodies and status, approved quiz explanations, valid video/file mappings, and the project brief/rubric. The audit scratch also retains test-suite data residue described above; it is disposable and not production evidence. Payment provider settlement, service-layer concurrency, publication eligibility, and issuance workflow remain out of scope. Phase 04 was not implemented.
