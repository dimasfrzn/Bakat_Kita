# Phase 03 Scratch Residue Review

## Administrative closure

**Official status:** `FINAL APPROVED`  
**Owner approval date:** 30 November 2026

The owner approves the Phase 03 baseline: 57 tables; 107 foreign keys with `ON UPDATE/DELETE RESTRICT`; 45 composite foreign keys; 65/65 integrity assertions; 125/125 repository tests; MySQL 8.4.3.

Immutable migration checksums: 0009 `0009_program_database_foundation.sql` - `76bb66216175dd4a39d6226aa60b15d3bb4384f9ed7dc6a388f54bfdcfad544c`; 0010 `0010_program_integrity_hardening.sql` - `6dc8ec3af36a44869aae1a2cec5deefc04cf44d0c00c18d12874afcab95972bf`. The 0010 filename is copied from the validation report's migration strategy evidence.

Guardrails remain active: `bakatkita_dev` stays at baseline migrations 0001-0008; Program 01 stays DRAFT at Rp0; publication remains prohibited until all editorial readiness blockers are resolved; Phase 04 has not started and is not implemented.

The earlier readiness disposition below is historical and is superseded by this dated owner decision. The residue findings and their classification are retained without change.

**Historical status:** `READY FOR FINAL OWNER APPROVAL`  
**Classification:** `EXPECTED TEST RESIDUE`  
**Review date:** 2026-11-30

## Scope and method

This review used SELECT statements only against `bakatkita_phase03_audit_close_20261130_test`. The connection checked `DATABASE()` against that exact name before querying. No reset, migration, seed, DML, DDL, cleanup, or write to `bakatkita_dev` was run. The validator, `npm test`, and migration runner were not rerun.

## Residue identities and fixture sources

### Duplicate quiz question ordering group

The affected table and natural ordering columns are `quiz_questions(quiz_id, position)`. The group is `(quiz_id=1, position=NULL)`, with two rows:

| Row ID | Parent quiz ID | Position | Source key |
|---:|---:|---:|---|
| 1 | 1 | NULL | NULL |
| 3 | 1 | NULL | NULL |

The test fixture source is `bakatkita-db/tests/db/violations.data.js`: the baseline `SEED` inserts question ID 1 for quiz 1 without a position. Case D80 then runs `INSERT INTO quiz_questions (id,quiz_id) VALUES (3,1)` as a valid control. The test helper fills only missing required, no-default columns; `position` is nullable, so it remains `NULL`. Both fixture rows therefore have the same `(quiz_id, position)` according to the preflight grouping query.

`tests/db/violations.test.js` does not wrap the full fixture suite in a cleanup transaction or delete fixture rows after each accepted control. `freshDb()` calls `reset-local.js` at suite start, and the suite closes its connection at the end but leaves the committed fixture database in place. Thus these rows are expected residue of the database constraint suite. MySQL unique indexes allow multiple `NULL` values, so this pair is not a duplicate-key violation; the preflight's natural-ordering diagnostic counts the repeated nullable pair as a data cleanliness blocker. It does not show a schema-contract change.

### ARCHIVED enrollments

The read-only query found two rows, both with archive metadata:

| Enrollment ID | User ID / email | Class ID | Program ID | Curriculum version ID | Archived at | Archived by | Reason |
|---:|---|---:|---|---|---|---:|---|
| 3 | 2 / `u2@x` | 1 | NULL | NULL | 2026-11-30 16:52:26 | 5 | `fixture archive` |
| 5 | 1 / `u1@x` | 2 | NULL | NULL | 2026-11-30 16:52:26 | 5 | `fixture archive` |

Enrollment 3 is explicitly created in `violations.data.js`'s baseline `SEED` as an archived control. Case D30 in that file is also an accepted control: it inserts an ARCHIVED enrollment for user 1 and class 2 with `NOW()`, `archived_by=5`, and reason `fixture archive`; that corresponds to row 5. The test harness commits accepted controls through `run()` and has no per-case or end-of-suite cleanup. The archived status is therefore intentional test fixture data, not evidence of a trigger/rollback failure or connection leakage.

## Effect on Phase 03 evidence

- **Validator:** `PHASE_03_AUDIT_CLOSE_VALIDATOR_LOG.txt` records `TRANSACTION_ROLLED_BACK`, 65 assertions, all passed, and identical before/after row counts. It specifically records all three Class identity updates rejected with `ER_ROW_IS_REFERENCED_2` / errno 1451. The validator uses its own rolled-back transaction; neither residue is created by those assertions or changes their result.
- **Repository test suite:** `PHASE_03_AUDIT_CLOSE_TEST_LOG.txt` records 125 tests passed, 0 failed. Its database constraint suite intentionally seeds baseline data and accepted controls into its scratch database, and does not clean them at suite end. The residue is attributable to that fixture lifecycle.
- **Schema contract:** The duplicate group contains nullable positions and is not evidence that schema objects changed. The audit review made no contract edits; the contract file and migration files show no working-tree changes in the scoped status check.
- **Migration ledger:** Read-only query returned exactly 10 rows, versions 0001-0010, all `APPLIED`. Ledger checksums match the migration files. Version 0009: `76bb66216175dd4a39d6226aa60b15d3bb4384f9ed7dc6a388f54bfdcfad544c`. Version 0010: `6dc8ec3af36a44869aae1a2cec5deefc04cf44d0c00c18d12874afcab95972bf`.
- **Environment:** The only database queried was `bakatkita_phase03_audit_close_20261130_test` on MySQL 8.4.3. No query or command targeted `bakatkita_dev` during this review.

## Conclusion and follow-up

Both findings are **EXPECTED TEST RESIDUE** from the committed fixtures in `tests/db/violations.data.js`, left by the database constraint suite after `freshDb()` prepares its scratch database. They do not invalidate the 65 validator assertions, indicate a schema-integrity failure, or point to failed transaction rollback. They do mean this scratch database should not be described as clean after `npm test`; the preflight's duplicate-order and archived-enrollment findings are accurate for its current contents.

For future audit runs, keep database constraint-suite fixtures isolated to a disposable database distinct from the final audit scratch target, or run the read-only cleanliness preflight before any suite that persists accepted fixtures. No cleanup was performed as part of this review.

**Historical Phase 03 disposition:** `READY FOR FINAL OWNER APPROVAL` - superseded by the administrative decision above: `FINAL APPROVED`.
