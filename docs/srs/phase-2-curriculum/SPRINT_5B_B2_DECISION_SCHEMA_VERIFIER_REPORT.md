# Sprint 5B-B2 — Decision Update, Physical Schema Contract, Verifier & Fixtures

| Field | Value |
|---|---|
| Project | BakatKita |
| Date | 2026-11-22 |
| Branch | `main` |
| Database / migration execution | None |
| Overall status | **NOT READY for migration 0009; implementation and evidence are partial** |

## 1. Scope and safety

The working tree was inspected before editing. It contained extensive pre-existing modified and untracked application and curriculum files. These were preserved. Only the files listed in §2 were changed or created. No stage, commit, reset, clean, checkout, stash, or destructive Git action was used.

No database connection was made. `bakatkita_dev`, Staging, and Production were not queried. No SQL/DDL, migration runner, database test helper, backup, restore, or seed was run. The existing test helpers can reset and write to a database, so they were not used. Migration files `0001`–`0008` were only read as static schema source and remain unchanged in the worktree.

## 2. Files changed

| File | Relevance |
|---|---|
| `DECISION_LOG.md` | Records owner-approved K-06 and K-09 refinements; preserves K-01–K-42 and separates K-06 from K-42. |
| `SPRINT_5A_FINAL_DATABASE_DESIGN.md` | Carries the decision update into the target design and marks implementation evidence honestly. |
| `SPRINT_5A_PHYSICAL_SCHEMA_READINESS_REPORT.md` | Records the owner update without changing its earlier point-in-time database observations. |
| `SPRINT_5B_B1_PHYSICAL_SCHEMA_COMPLETION.md` | Corrects K-06/K-09 design and supersedes the related open items. |
| `API_DESIGN_PROPOSAL.md` | Requires a reason for both Admin and participant archive requests. |
| `DATABASE_DESIGN_PROPOSAL.md` | Aligns K-06 type/guard and K-09 reason semantics. |
| `bakatkita-db/db/contract/schema-contract.json` | Separates the executable `legacy_current` baseline from planned owner decisions. |
| `bakatkita-db/db/verify-schema.js` | Uses read-only metadata queries for structural comparisons and existing-ledger inspection. |
| `bakatkita-db/db/schema-verifier-core.js` | Pure comparison and migration-column parsing logic used by verifier fixtures. |
| `bakatkita-db/tests/unit/schema-verifier.test.js` | Non-database positive/negative metadata and candidate-rule fixtures. |
| This report | Consolidated decisions, coverage, evidence, and migration blockers. |

No migration, package/dependency, application source, or database file was edited.

## 3. Project Owner decisions

### K-06 — Enrollment attempts

**DECIDED:** `enrollments.attempt_no` is `INT UNSIGNED NOT NULL`, positive, and protected by `UNIQUE(user_id,class_id,attempt_no)`. The existing active-global generated key/unique guard remains. Server allocation is transactional and locks the User row using `SELECT ... FOR UPDATE` before selecting the next number. Unlocked `MAX+1` is prohibited. Duplicate conflicts map to a controlled 409; allocation failure or overflow rolls back all work with a controlled error; no wraparound or partial state. Existing rows require a deterministic value only after data preflight and mapping.

K-42 is unchanged: `project_progress.current_attempt_no` and `submissions.attempt_no` remain `BIGINT UNSIGNED`. K-06 and K-42 are separate rules.

### K-09 — Archive metadata and reason

**DECIDED:** both Admin archive and participant self-archive require a reason. The service trims the value and rejects it if empty after trimming. `archived_at`, `archived_by`, and `archive_reason` are all required for `ARCHIVED`; all three are NULL for every other status. `archived_by` references `users` with RESTRICT/RESTRICT. Status and the three fields change in one transaction. Progress/history is retained; archiving a Class or CurriculumVersion does not archive Enrollment.

**Historical B2 snapshot:** the repository had `status_history.reason VARCHAR(500)` and a shorter certificate reason field, and B2 left reason length/storage open. The Project Owner closed that item in Sprint 5B-C: `archive_reason VARCHAR(500)`, trimmed before storage, 1–500 characters after trimming. Existing `ARCHIVED` rows have not been profiled, so their actor/reason values and safe backfill remain unknown.

Decision status is `DECIDED`; K-06/K-09 target schema is `DESIGNED` in part; neither is `IMPLEMENTED` or MySQL-`TESTED`.

## 4. Physical schema contract

The current executable contract remains explicitly scoped to the existing `0001`–`0008` legacy schema. Planned K-06, K-09, K-32, K-39, and K-41 target additions are separate metadata and are reported `PENDING`, not as missing live objects. The existing contract counts remain 53 tables, 90 FKs (34 composite), 48 non-generated plus 16 generated UNIQUE keys (64 total), and 12 CHECKs; no counts were changed.

### K-06 target tuple

| Object | Target design | Enforcement / state |
|---|---|---|
| `enrollments.attempt_no` | `INT UNSIGNED NOT NULL`, no default; candidate `CHECK(attempt_no > 0)` | Column and CHECK constrain range/presence; allocation sequence is service/transaction enforced. |
| Re-enrollment key | `UNIQUE(user_id,class_id,attempt_no)` | Database duplicate guard. Candidate name `uq_enrollments_user_class_attempt`; final name/DDL not frozen. |
| Active Enrollment | Preserve generated `active_user_key` and its current unique index | Existing global active-per-User guard; not a replacement for attempt key. |
| User lock | `SELECT ... FOR UPDATE`; calculate then insert in one transaction | Service ensures serialized allocation; rollback required on insert/overflow failure. |
| Legacy rows | Assign `1` only after proving current pair uniqueness and deterministic mapping | No backfill performed or authorized. |

The verifier's baseline column inspection must continue to see the *current* legacy Enrollment shape until a separately authorized migration is applied. Target columns/constraints are not asserted against the live baseline.

### K-09 target tuple

| Object | Target design | Enforcement / state |
|---|---|---|
| `archived_at` | Nullable `DATETIME`; no default; explicit UTC value per K-26 | Uses the existing project convention: write explicitly with `UTC_TIMESTAMP()` and scoped UTC read handling. |
| `archived_by` | Nullable `BIGINT UNSIGNED`, FK to `users(id)`, RESTRICT/RESTRICT | Requires child support index beginning with `archived_by`; both actor authorization and self/Admin identity are service rules. |
| `archive_reason` | Nullable `VARCHAR(500)`; trim before storage; 1–500 characters after trim | Maximum and storage decision closed by Project Owner in Sprint 5B-C; CHECK covers non-NULL only, service enforces trimming/length. |
| Conditional CHECK | `((status='ARCHIVED' AND archived_at IS NOT NULL AND archived_by IS NOT NULL AND archive_reason IS NOT NULL) OR (status<>'ARCHIVED' AND archived_at IS NULL AND archived_by IS NULL AND archive_reason IS NULL))` | Candidate name `chk_enrollments_archive_metadata`; expression enforces tuple presence only, not trim, authorization, or lifecycle. |
| Transaction | Update status and all metadata atomically | Service owns authorization, reason normalization, finality, and transaction rollback. |

No existing `ARCHIVED` data was read. CHECK/FK compatibility on this exact candidate has not been tested on a disposable MySQL instance.

### FK, index, history, and ownership contract

The ordered FK matrix from [Sprint 5B-B1](SPRINT_5B_B1_PHYSICAL_SCHEMA_COMPLETION.md) remains the logical target reference for Program/ProgramSkill, CurriculumVersion, Class/Version, Module/Version, Lesson/Module, resource/Lesson, Class-anchored Enrollment, progress/reflections, Quiz attempts, Project/Submissions, and Review history. Keep all candidate FK actions RESTRICT/RESTRICT, exact ordered parent PK/UNIQUE tuples, and full ordered child support indexes. Do not add duplicate equivalent indexes. Current migrations and their indexes do not yet implement the planned Program/Version/Lesson graph.

The enhanced verifier now checks existing FK order/actions, exact full parent candidate keys, child index leading columns, and child/parent column type compatibility. The full target ownership tuples and nullability for transitional rows still require an explicit target column/index catalog before migration freeze. Composite FKs do not establish owner presence where nullable child components are permitted; service-state eligibility and approved legacy exceptions remain separate.

K-32 and K-39 remain distinct: K-32 is one PUBLISHED Version per Program via its nullable generated key; K-39 is `UNIQUE(classes.curriculum_version_id)` across all Class statuses. The publication service must still validate the matching PUBLISHED Version/Class pair transactionally. Keep legacy `published_path_key` until replacement guards, conflict preflight, consumer handoff, and uniqueness coverage are proven.

## 5. Schema verifier coverage

`verify-schema.js` now queries INFORMATION_SCHEMA with SELECT statements only and does not call `migrate.js`, create a missing ledger, or repair schema. `schema-verifier-core.js` emits findings with severity, object, expected value, and observed value. Exit status distinguishes structural errors from `NOT VERIFIED`/`PENDING` findings.

| Area | Current implementation | Evidence / limitation |
|---|---|---|
| Table inventory, InnoDB, utf8mb4 table collation | Compared to legacy contract | Metadata-mock tests; no live DB run. |
| Columns, types/signedness, nullability, defaults, generated expression | Parses 411 column declarations from all 8 current migrations (53 tables), compares each to INFORMATION_SCHEMA, rejects missing/extra columns | Unit test confirms parser covers all 53 baseline tables and selected attributes. Parser is deliberately limited to current migration syntax; no actual MySQL metadata was read. |
| PK order | Exact `PRIMARY` column order | Positive/negative fixture includes ordered PK. |
| FK name and ordered child/parent tuples; actions | Exact tuple and RESTRICT/RESTRICT | Positive/negative fixture tests tuple order and actions. |
| FK candidate parent key | Requires full, exact ordered PRIMARY/UNIQUE key without prefix | Metadata fixture tests missing candidate key. |
| FK child index | Requires visible full-column ordered leading index tuple | Fixture tests missing support index and prefix-index rejection. It does not demand an unnecessary duplicate index. |
| FK column type compatibility | Compares each child and referenced column type/signedness | Implemented; metadata fixture path is present, no live DB run. |
| UNIQUE keys | Exact name/order plus inventory count | Existing contract's 64 UQ entries; target keys remain `PENDING`. |
| Generated columns and association | Storage/expression checked; expected generated columns must have declared unique association | Metadata fixture covers expression mutation. |
| CHECK expression/enforcement | Name, normalized expression, `ENFORCED=YES`; unexpected checks rejected | Metadata fixture covers changed expression. No K-09 MySQL row enforcement evidence. |
| Trigger inventory | Exact expected current list (empty for legacy contract); unexpected triggers reported | Implemented against metadata snapshot; no live inventory query run. Future target trigger definitions remain pending. |
| Migration ledger | If existing, reads versions/name/checksum/status; compares with local migration files. If absent/incomplete, reports `NOT VERIFIED`; never creates it | No ledger query was executed. |
| K-06/K-09, K-32/K-39 target structures | Kept in `planned_target`; reported pending, not as legacy-schema failure | No target DDL or live row behavior asserted. |
| Historical ownership row contents, migration-state eligibility, publication/access behavior | Not checked by metadata verifier | Requires future isolated DB and service tests; currently `NOT VERIFIED`. |
| Full ordinary-index purpose catalog | Only PK/UNIQUE and indexes needed to support each FK are structurally checked | Non-FK search/index expectations need a reviewed exact catalog before claiming total index coverage. |

This is a substantial verifier enhancement, not evidence that every target constraint is implemented or tested. The migration parser, CHECK normalization, and INFORMATION_SCHEMA query shape still need review against an isolated MySQL 8.4.3 target before using the verifier as a release gate.

## 6. Tests and fixtures

Ran only:

```text
node --test tests/db/contract.test.js tests/unit/schema-verifier.test.js
```

Actual result: **14 tests passed, 0 failed** (4 existing static contract tests and 10 added unit tests). The tests use pure metadata snapshots or static migration text; they do not connect to MySQL. Coverage includes valid metadata; wrong FK order/parent key; missing child index; FK action mismatch; changed CHECK/generated expressions; extra trigger; wrong ledger checksum; index prefix rejection; separation of planned owner decisions; 53-table migration column parsing; and logical K-06/K-09 candidate cases (positive attempt, zero/overflow and duplicate-key boundaries, all-or-none archive tuple, trimmed nonblank reason).

The K-06/K-09 logical fixtures do **not** prove MySQL CHECK enforcement, actual `INT UNSIGNED` overflow behavior, unique-key insertion, concurrency/locking, rollback, or actor FK existence. They also do not test service authorization or identity. The written K-06/K-09 row test plan and FK/lifecycle fixtures in B1 remain pending a proven disposable MySQL schema. Existing `tests/db` helpers reset/write their configured database and were not run because no isolated target identity was established. MySQL status: `BLOCKED — isolated database target not verified`.

## 7. K-41 boundary

K-41 remains a publication gate. Required/optional Lesson assignments, criteria vocabulary, evidence payload, validator behavior, Program 01 criteria, and Programs 02–10 content remain unapproved. No criteria schema or content was invented. Publication, learner enrollment into the new domain, lesson completion/unlock, and dependent Final Project eligibility must remain disabled until policy/content is approved and the server validator is implemented and tested. K-35 Gate A and K-40 Program completion remain separate.

## 8. Readiness and exact blockers

### Status

- Owner decisions K-06/K-09: **DONE / DECIDED**.
- Document synchronization in listed design sources: **READY FOR REVIEW**.
- Legacy schema verifier implementation: **READY FOR REVIEW; NOT VERIFIED against MySQL**.
- Non-database unit fixtures: **DONE**, 10/10 passed.
- K-09 reason maximum length/storage type: **DECIDED (`VARCHAR(500)`)**; behavior remains **NOT VERIFIED** on MySQL and application service.
- K-06/K-09 candidate DDL, data preflight, archive-row mapping, live schema and migration ledger: **NOT VERIFIED**.
- Full target exact column/index/FK catalog, history tuple coverage, and target verifier fixture mode: **continued in Sprint 5B-C; refer to `SPRINT_5B_C_TARGET_PHYSICAL_SCHEMA_CLOSURE_REPORT.md`**.
- MySQL positive/negative and transactional/concurrency tests: **BLOCKED — isolated database target not verified**.
- K-41 publication gate inputs and tested validator: **DEFERRED / BLOCKER**.
- Migration 0009 authoring/execution: **NOT AUTHORIZED** in this sprint.

### Required before a migration can be frozen

1. Profile existing ARCHIVED rows and define a non-fabricated, deterministic remediation path; K-09 type/limit is now decided, not implemented.
2. Close remaining target contract field details, ordinary-index purpose catalogue, nullable legacy tuple transition rules, and preflight evidence.
3. Review the migration parser and metadata SQL on MySQL 8.4.3; B2 did not include target fixture comparison mode.
4. Obtain an explicitly identified disposable MySQL test target and run positive/negative FK, CHECK, uniqueness, locking/concurrency, overflow, rollback, publication-pair, and lifecycle tests there. Do not use `bakatkita_dev`.
5. Resolve K-41 policy/criteria/validator before enabling publication or dependent learner flows.
6. Complete environment/data/mapping/consumer and backup/restore readiness under a later separately authorized scope.

**Migration 0009 recommendation: do not author or freeze yet.** Documentation and non-database verifier fixtures are reviewable, but required MySQL evidence, exact target catalog, K-09 reason length, historical-row preflight, K-41 gate, consumer/environment checks, and recovery evidence remain. This sprint does not authorize migration 0009 or any database application.

## 9. Final validation and evidence

- `node --test tests/db/contract.test.js tests/unit/schema-verifier.test.js`: 14 passed, 0 failed.
- No DB tests, migration command, `migrate.js status`, SQL, DDL, backup, restore, or seed executed.
- Migration paths `bakatkita-db/db/migrations/0001`–`0008`: no worktree changes; confirmed by scoped Git status/diff review.
- `bakatkita_dev` was not touched because no database connection was made.
- Whole-worktree unrelated changes were preserved; no staging or commit occurred.
- Formatting and `git diff --check` results are recorded after final validation.
