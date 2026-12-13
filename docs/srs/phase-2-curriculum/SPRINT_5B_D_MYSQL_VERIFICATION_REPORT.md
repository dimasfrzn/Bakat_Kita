# Sprint 5B-D — MySQL Verification Report

| Field | Value |
|---|---|
| MySQL 8.4.3 target identified for this sprint | **No** |
| Database connection or SQL executed | **None** |
| Migration / application database touched | **No** |
| Draft SQL | `migration-drafts/0009_curriculum_program_domain.draft.sql` |
| MySQL verification status | **BLOCKED / NOT VERIFIED** |

## 1. Disposable-target decision

No currently available scratch schema was established as disposable for the Sprint 5B-D draft test. The earlier Sprint 5A report documents two scratch schemas that were verified absent, created, tested for the Module ownership CHECK/trigger topology, and dropped on 2026-11-22. Those schemas no longer constitute an available test target, and that work covered only Module owner transitions—not the new Enrollment columns, K-06, K-09, K-32/K-39, or this draft's ALTER TABLE sequence.

The Sprint 5A authorization was for those isolated trigger-test schemas and operations. It does not identify or authorize a new target for this Sprint 5B-D test matrix. The repository's default database config is local `127.0.0.1:3306` with `DB_NAME` supplied through environment; no explicit scratch endpoint/schema identity or reset approval is available in source. No `.env` or secret was read. `_test` suffix alone would not prove disposability.

Accordingly no connection was attempted, no database/schema was created/dropped, and the SQL fixture remains unexecuted. Neither `bakatkita_dev`, Staging nor Production was queried.

## 2. Draft assessment

The draft contains two additive statements only:

1. Add nullable `enrollments.attempt_no INT UNSIGNED` for expand.
2. Add nullable `archived_at DATETIME`, `archived_by BIGINT UNSIGNED`, and `archive_reason VARCHAR(500)` with no defaults.

Their syntax was reviewed statically for statement termination and balanced structure; no MySQL parser or server validated them. They are marked `READY_FOR_MYSQL_TEST` in the draft, which means candidate for a later isolated syntax/behavior test only. They are not approved for application. Final NOT NULL/CHECK/UNIQUE/FK operations and Program/Version/Module/Lesson structures are omitted because catalog, data, and constraint-name blockers remain.

## 3. Requested behavior matrix

| Area | Required cases | Sprint result |
|---|---|---|
| K-06 | positive, zero, duplicate tuple, UINT32 boundary/overflow, concurrent allocation, User row lock, rollback, active-global guard | Non-database logical/unit fixtures cover basic boundaries, duplicate key, active guard and transaction/lock preconditions. **No MySQL insert/concurrency/rollback evidence.** |
| K-09 | complete/incomplete metadata, other-status metadata, valid/invalid actor FK, blank/1/500/501 reason, Admin/participant, UTC, rollback | Non-database fixtures cover tuple logic, blank/whitespace, 500/501 and same validator for both actor paths. **No MySQL CHECK/FK/timezone/transaction evidence.** |
| K-32/K-39 | duplicate published Version, duplicate Class/Version, draft without Class, valid/mismatched publication pair, atomicity | Design distinguishes constraints; no target DDL or DB test. Service-level pair/atomicity tests remain pending. |
| Ownership | valid/invalid/mismatched composite tuples, NULL component bypass, legacy transition state, RESTRICT | Sprint 5A isolated Module CHECK/trigger test passed for the specific three-FK RESTRICT topology. It does not cover all B1 relationships or this draft. No new Sprint 5B-D tests run. |
| DDL recovery | precondition/postcondition, interrupted sequence, partial state, rerun | Documented per-statement recovery only. No MySQL stop/restart/rerun was attempted. |

No table in this report treats a unit fixture as MySQL evidence.

## 4. Safe test plan for a later authorization

Before a future run, record the exact host, port, schema, MySQL version, account grants, owner, environment classification, and explicit permission to create/drop only that schema. Verify target identity through an approved method before connecting. Reject the plan if the target is `bakatkita_dev`, Staging, Production, or cannot be independently proven disposable.

Then, on that target only:

1. Verify schema absence or obtain approval to reset it; capture initial identity and version.
2. Create scratch parent/child fixtures and apply DDL in controlled steps; record each statement and postcondition.
3. Exercise invalid/valid INSERT and UPDATE cases, uniqueness, NULL tuple semantics, FK RESTRICT, CHECK enforcement, generated-key behavior, locking/concurrent allocation, transaction rollback, and UTC reads/writes.
4. Simulate an interruption between DDL checkpoints and verify the documented inspection/forward-repair path; never claim transactional rollback of the DDL file.
5. Save server version, error codes, information_schema results, and teardown confirmation. Drop only named scratch objects/schemas authorized for that test.

No such run is authorized by the current available target evidence.

## 5. Validation performed without MySQL

- Static review of draft statement scope and explicit comments/statuses.
- Existing non-database suite: `node --test tests/db/contract.test.js tests/unit/schema-verifier.test.js` — **17 passed, 0 failed**.
- `node --check` on verifier core and verifier — passed.
- JSON parse of legacy and target contract — passed.
- Runner source inspected; draft path is outside `MIGRATIONS_DIR` and does not match `NNNN_name.sql` path/filter convention.

The migration runner, status command, reset helper, migration integration tests, verifier live CLI, seed scripts, and MySQL client were not run for this report. The integration helper calls the local reset script, which drops and recreates a database; it is intentionally excluded.

**Result:** MySQL compatibility is **BLOCKED / NOT VERIFIED**. The prior Module ownership compatibility evidence remains valid only for the exact tested CHECK/FK/trigger topology documented in Sprint 5A; it cannot be generalized to the Enrollment draft or broader target schema.
