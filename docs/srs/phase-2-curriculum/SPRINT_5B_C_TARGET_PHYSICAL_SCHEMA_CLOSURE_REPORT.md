# Sprint 5B-C — Target Physical Schema Closure & Verifier Completion

| Field | Value |
|---|---|
| Project | BakatKita |
| Date | 2026-11-22 (Asia/Bangkok) |
| Baseline | Sprint 5B-B2; existing local work preserved |
| Legacy migration files | `0001`–`0008` unchanged |
| Database access / DDL / DML / migration execution | None |
| Overall result | Design/verifier scope advanced; initial migration is **NOT READY TO FREEZE** |

## 1. Summary and decision

The owner decision closes K-09 reason storage at `VARCHAR(500)`: trim before storage, then require 1–500 characters for both Admin and participant self-archive. `archived_at` is catalogued as nullable `DATETIME` with the K-26 explicit UTC write convention (`UTC_TIMESTAMP()`), no default. The decision does not prove MySQL behavior or historical row compatibility.

The legacy contract and planned target contract are now explicitly separate. A pure target metadata comparator accepts only caller-supplied fixtures/snapshots and returns `MATCHED_FIXTURE`, `PENDING_IMPLEMENTATION`, `NOT_VERIFIED`, `MISMATCH`, or `BLOCKED`. It does not connect to a database. The B1 FK and parent/child index matrices remain the source matrix for the ordered candidate relationships; this report reconciles their status and names the remaining gaps.

**Freeze recommendation: NOT READY.** Target catalog coverage is reviewable for approved invariants and the B1 relationship matrix, but is not complete enough to issue executable DDL. Several new entity column lists and ordinary-index purposes remain undecided, K-41 is a publication gate, historical data/environment/consumer evidence is unavailable, and no MySQL 8.4.3 compatibility test was run.

## 2. Worktree and scope

Both root and `bakatkita-db` branches were `main`. The root already contained extensive modified and untracked application, curriculum, artifact, and design files. Those were preserved. Before these edits, the submodule contained the four uncommitted B2 files: `schema-contract.json`, `verify-schema.js`, `schema-verifier-core.js`, and `tests/unit/schema-verifier.test.js`; they were retained.

No reset, clean, checkout, stash, stage, commit, or push was performed. No database connection, database metadata query, migration runner/status, DDL/DML, backup, restore, seed, or application/API/frontend edit was performed. Migrations `0001`–`0008` were not changed. The SQL fixture below is an unexecuted file only.

## 3. Files changed or added in this continuation

| File | Change |
|---|---|
| `docs/srs/phase-2-curriculum/DECISION_LOG.md` | K-09 owner decision recorded as `VARCHAR(500)`, preserving the existing K-01–K-42 meanings. |
| `SPRINT_5A_FINAL_DATABASE_DESIGN.md` | B2/C update reconciled; earlier open length marked closed. |
| `SPRINT_5A_PHYSICAL_SCHEMA_READINESS_REPORT.md` | Owner decision synchronized without changing its historical DB observation. |
| `SPRINT_5B_B1_PHYSICAL_SCHEMA_COMPLETION.md` | K-09 physical constraint row and blockers synchronized. |
| `API_DESIGN_PROPOSAL.md`, `DATABASE_DESIGN_PROPOSAL.md` | Archive reason length/validation aligned to 500 characters. |
| `SPRINT_5B_B2_DECISION_SCHEMA_VERIFIER_REPORT.md` | Historical B2 open item explicitly superseded; remaining blocker list corrected. |
| `bakatkita-db/db/contract/schema-contract.json` | Legacy scope preserved; K-09 decision updated; points to separate target contract. |
| `bakatkita-db/db/contract/target-schema-contract.json` | New planned-target decision/catalog index; explicitly not an installed-schema claim. |
| `bakatkita-db/db/schema-verifier-core.js` | Added pure `compareTargetSnapshot` entry point with explicit evidence status. |
| `bakatkita-db/tests/unit/schema-verifier.test.js` | Added target comparison statuses, K-09 500-character boundaries, K-06 transaction/active-guard fixtures. |
| `bakatkita-db/tests/fixtures/target-schema-mysql84.unexecuted.sql` | Scratch-only candidate fixture prepared and not executed. |
| This report | Catalog status, validation, readiness, and blockers. |

## 4. K-09 final owner decision

| Property | Target decision | Enforcement/status |
|---|---|---|
| `enrollments.archived_at` | `DATETIME NULL`, no default | K-26 UTC convention: service writes explicitly using `UTC_TIMESTAMP()`; scoped read helper required. Type choice is catalogued, but MySQL interaction is NOT VERIFIED. |
| `enrollments.archived_by` | `BIGINT UNSIGNED NULL`, FK to `users(id)` | RESTRICT/RESTRICT; child support index starts with `archived_by`. Actor identity and authorization are service rules. |
| `enrollments.archive_reason` | `VARCHAR(500) NULL` | Trim before storage; reject blank and values longer than 500 characters. Applies equally to Admin and participant self-archive. |
| Conditional CHECK | ARCHIVED requires all three fields non-NULL; other status requires all three NULL | Database guards tuple presence only. It does not trim reason, authorize actor, prove actor identity, or enforce lifecycle. |
| Update | Status and metadata change together | Service transaction; archive preserves progress/history. Class/Version archive does not cascade into Enrollment. |

The earlier maximum/storage question in B2 is preserved as historical context and is now **DECIDED**, not open. Existing ARCHIVED rows remain unprofiled; no values or backfill are inferred.

## 5. Target physical catalog and coverage

The target catalog is separate from `schema-contract.json`'s `legacy_current` mode. `bakatkita-db/db/contract/target-schema-contract.json` is the target decision index; the detailed physical FK and parent/child index matrices remain in `SPRINT_5B_B1_PHYSICAL_SCHEMA_COMPLETION.md` §§1–2 and are referenced rather than duplicated with potentially divergent copies.

### 5.1 Target entity inventory

| Entity group | Tables covered by target relationship catalog | Physical status |
|---|---|---|
| Program ownership | `programs`, `program_skills`, `curriculum_versions` | Canonical physical Program is `programs`; ordered FK/candidate-key design recorded in B1. Exact full new-table column dictionaries remain review items. |
| Delivery and content | `classes`, `modules`, `lessons`, `lesson_resources`, existing `materials` | Class/Module transition tuples and Lesson/Resource ownership recorded. LessonResource resource kinds, rights, access and URL policy remain pending. |
| Enrollment/history | `enrollments`, `roadmaps`, `roadmap_items`, `module_progress`, `material_progress`, `lesson_progress`, `lesson_reflections` | Enrollment remains Class-anchored; legacy Class/Version tuple nullability and deterministic backfill remain transition gates. New lesson-history rows must carry complete ordered ownership tuples. |
| Quiz | `quizzes`, `quiz_questions`, `quiz_question_options`, `quiz_attempts`, `quiz_attempt_answers` | Existing tables and exact attempt/question/option tuples are reused; no duplicate attempt domain. |
| Project/review | `projects`, `project_progress`, `submissions`, `review_assignments`, `reviews`, `review_scores`, `rubrics`, `rubric_criteria` | Existing historical chain remains attached to original Module/Enrollment and Project attempt; K-42 remains `BIGINT UNSIGNED`. |
| Completion/history | `certificates`, `satisfaction_surveys` | Existing enrollment-linked history retained; no rebinding to a latest Version. |

### 5.2 Relationship and key decisions

The ordered child/parent column tuples, parent PK/UNIQUE keys, RESTRICT/RESTRICT actions, nullability meaning, historical implication, and child-supporting index are tabulated in B1 §1–2. Its matrix includes Program/ProgramSkill, Version/Path, Class/Version, Module/Class and Version, Lesson/Module, Resource/Lesson/File, Enrollment/User/Class, Roadmap, ModuleProgress, LessonProgress, Reflection, Quiz/attempt/answer, Project/ProjectProgress/Submission, Review, Certificate, and Survey relationships. **The matrix does not yet assign a final constraint name to every proposed new FK**, and target-side row data type/signedness is not present for every newly proposed child column; those exact details remain catalog blockers before migration freeze.

The following invariants remain explicit:

- `enrollments.class_id` remains the anchor; no historical record follows the latest Version.
- `modules` belong to CurriculumVersion; Lessons belong to Modules.
- Composite InnoDB FKs with any child component NULL do not prove tuple matching. New mapped ownership tuples must be fully populated; only approved unmapped legacy rows may use the nullable transition state, with service eligibility and deterministic backfill.
- Each target FK uses full ordered child index support and an exact full ordered parent candidate key. No duplicate index should be added where an existing exact ordered prefix already supports the FK.
- K-32 remains one PUBLISHED Version per Program using the nullable generated `published_program_id` uniqueness guard. K-39 remains `UNIQUE(classes.curriculum_version_id)` across all Class statuses. These are independent rules.
- Keep legacy `published_path_key` until replacement guard, collision preflight, resolver, and consumer handoff are proven.

### 5.3 Column, key, and index completeness

The legacy baseline has migration-derived definitions for its 53 tables and 411 columns. Target additions decided at this stage are documented exactly for K-06 and K-09. K-32 and K-39 keys are specified. No additional final column list is invented for new entities where source decisions do not define each field.

| Object family | Status |
|---|---|
| Legacy columns and PKs | **DESIGNED / legacy parser coverage** from migrations; no live MySQL comparison in this sprint. |
| Legacy UNIQUE inventory | Preserve 48 non-generated plus 16 generated UNIQUE keys (64 total); no count change claimed without actual metadata. |
| New Program/Version/Lesson table full column catalogs | **NOT COMPLETE**; exact field-by-field data dictionary needs final review. Existing source design has partial dictionaries, not a complete executable contract. |
| K-06 | `attempt_no INT UNSIGNED NOT NULL`, positive CHECK, UNIQUE `(user_id,class_id,attempt_no)`; preserve active-global generated unique key; allocate transactionally while holding User row `SELECT ... FOR UPDATE`; no unlocked `MAX+1`; rollback controlled on overflow/failure. **DESIGNED, NOT IMPLEMENTED/TESTED.** |
| K-09 | `DATETIME`, `BIGINT UNSIGNED`, `VARCHAR(500)`, conditional CHECK and `archived_by` index/FK. **DECIDED/DESIGNED, NOT IMPLEMENTED/TESTED.** |
| K-32 / K-39 | Separate generated unique and Class-version unique. **DESIGNED, not MySQL verified.** |
| FK support and exact composite keys | B1 candidate matrix covers all listed relationships. Engine-created indexes and exact deployed metadata remain **NOT VERIFIED**. |
| Ordinary non-FK indexes | **NOT VERIFIED / catalog incomplete**: full query-purpose inventory has not been approved; avoid speculative duplicate indexes. |
| CHECKs/generated expressions/triggers | Legacy verifier compares declared metadata. Target expressions are design candidates; no target MySQL execution or trigger inventory exists. |

## 6. K-06/K-09/K-32/K-39/K-41 readiness

K-06's database guarantees are positive non-NULL attempt and unique `(user_id,class_id,attempt_no)` plus preservation of active global guard. Sequencing, User-row lock, eligibility, retry/error mapping and rollback are service/transaction guarantees. K-42 project attempts stay `BIGINT UNSIGNED`.

K-09's CHECK/FK can constrain metadata presence and actor reference. Trimming, 1–500 character validation, actor choice, self/Admin authorization, immutable ARCHIVED lifecycle and atomic status/history write remain service/transaction guarantees.

K-32 and K-39 remain separate uniqueness invariants. Publication also needs service transaction checks for a valid published Version/Class pair. K-41 remains a hard gate: required Lesson definitions, completion vocabulary, evidence payload, validator, Program 01 criteria and Programs 02–10 content are not invented. Publication, new-domain learner enrollment, unlock/completion, and dependent Final Project eligibility remain disabled until approval and tested server validation.

## 7. Schema verifier and fixtures

The existing verifier stays read-only for `legacy_current`. It inspects metadata and an existing migration ledger only when explicitly run against a supplied connection; it never creates a ledger. This sprint did not invoke it against any database.

The new pure target comparator takes a `planned_target` contract plus caller-provided metadata. With no snapshot it reports `PENDING_IMPLEMENTATION`; a matching test fixture reports `MATCHED_FIXTURE` and explicitly does not imply installed schema; structure differences report `MISMATCH`; unavailable evidence yields `NOT_VERIFIED`; a wrong mode/source yields `BLOCKED`. It performs no connection and does not switch the legacy verifier's contract.

| Verifier requirement | Coverage/evidence | Remaining limit |
|---|---|---|
| Legacy/target separation | Separate `legacy_current` and `planned_target` contracts; pure target mode unit fixture | No target DDL or live schema asserted. |
| PK/FK order/actions/candidate parent key/child index | Existing pure metadata comparator; target synthetic fixture and negative type mismatch | Target physical contract is not yet full enough for all product objects. |
| Type/signedness/nullability/default/generated/check | Comparator supports those metadata fields; existing tests cover generated/CHECK changes, target fixture covers type mismatch | Parser and normalization still need MySQL 8.4.3 fixture verification. |
| Trigger inventory | Legacy metadata comparison includes expected/unexpected trigger names, event, timing, table and statement | No target trigger decision or live inventory evidence. |
| K-06/K-09 and K-32/K-39 | Decisions remain separate; logical fixtures cover target rules and K-42 type distinction | Logical tests do not prove database enforcement or locking. |
| Ownership null tuple | Documented as transition limitation; new rows require populated tuple | No row data was read; backfill/service-state proof is pending. |
| Migration ledger | Legacy verifier reads existing ledger only | No ledger query performed. |
| Ordinary indexes | FK support and unique constraints are represented | Complete query-purpose index inventory is still open. |

`tests/fixtures/target-schema-mysql84.unexecuted.sql` is a scratch-only fixture artifact. It was not parsed by MySQL, run, created, or dropped. A proven disposable target and separate authorization are prerequisites to the MySQL test plan.

## 8. Non-database tests

Planned safe command:

```text
node --test tests/db/contract.test.js tests/unit/schema-verifier.test.js
```

Actual result: **17 passed, 0 failed** (4 existing static contract tests and 13 verifier/unit tests).

Tests exercise pure metadata/static migration fixtures only. The K-06 cases cover positive attempt, zero, duplicate tuple, UINT32 boundary/overflow, active-global guard and lock/transaction preconditions. K-09 covers all-or-none tuples, ARCHIVED completeness, non-ARCHIVED null metadata, blank/whitespace, 500 and 501 characters, and common reason validation for both actor paths. Target comparison covers pending, matched fixture, mismatch, and blocked mode. Existing negatives cover ordered FK, parent key, child index, action, CHECK, generated expression, trigger, ledger checksum, and prefix index; the migration parser covers all 53 legacy tables.

These fixtures do not prove MySQL constraint enforcement, concurrency/locking, rollback, FK delete behavior, archive UTC interpretation, service authorization, or actual environment schema. MySQL 8.4.3 behavior is **BLOCKED / NOT TESTED** because no verified disposable schema was identified. No database test helper was run.

## 9. Environment and data readiness

No Development, Staging, or Production endpoint was contacted. These items are **READY TO INSPECT**, not inspected:

- endpoint/identity and migration ledger/schema version per environment;
- table/column/index/FK conflicts and generated/check/trigger differences;
- existing ARCHIVED Enrollment metadata, attempt numbers, Program/Class/Module mapping and nullable historical ownership tuples;
- consumer inventory for old Program/Module ownership and `published_path_key`;
- disk capacity, existing backup utility/convention, approved encrypted backup destination and retention;
- collision-safe isolated restore target and restore proof.

Data profiling, consumer handoff, backup/restore execution, and environment verification are **NOT AUTHORIZED** in this sprint. No backup destination or disposable restore target was confirmed.

## 10. Remaining blockers and next step

1. Complete exact new/modified table column dictionaries, types, signedness, defaults, generated storage/expressions and nullability; explicitly mark K-41-dependent criteria structures deferred.
2. Complete ordinary-index query-purpose inventory and resolve any redundant child indexes against approved metadata.
3. Profile archived rows and historical nullable ownership tuples in an authorized read-only environment; define deterministic mappings without inference.
4. Inventory consumers, resolve replacement of `published_path_key`, and prove handoff before dropping legacy guards.
5. Identify and approve a disposable MySQL 8.4.3 schema; run the scratch fixture's positive/negative INSERT/UPDATE/DELETE and trigger/constraint behavior tests there.
6. Complete environment mapping, capacity, backup destination/retention/encryption, and isolated restore proof under a separate authorized recovery task.
7. Resolve K-41 and implement/test its server validator before enabling publication or dependent user flows.

Migration `0009` remains **NOT AUTHORIZED**. The next stage should close the field catalog and data/environment evidence, then review exact DDL in an isolated disposable MySQL instance. Sprint 5B-C completion does not authorize migration authoring or application.

## 11. Validation record

Commands/results are recorded in the completion summary for this report. Required checks are: unit/static contract tests; JS syntax checks; JSON parsing; full document scan for stale K-09-open language and trailing whitespace; `git diff --check`; migration-tree immutability; and final root/submodule status comparison. No lint/build was needed for this documentation/verifier-only scope.
