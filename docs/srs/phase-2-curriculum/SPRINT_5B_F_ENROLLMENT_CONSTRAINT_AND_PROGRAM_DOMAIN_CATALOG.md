# Sprint 5B-F — Enrollment Constraint Closure and Program Domain Catalog

**Project:** BakatKita
**Scope status:** READY FOR REVIEW (design/documentation only)
**Migration 0009:** `DRAFT — NOT AUTHORIZED FOR EXECUTION`
**MySQL verification:** BLOCKED / NOT RUN
**Initial physical schema freeze:** NOT READY

## 1. Summary

Sprint 5B-F consolidates the supported K-06/K-09 physical constraints, supplies a column-level dictionary for every requested legacy entity, distinguishes established migration relationships from proposed target FKs, records query-backed ordinary-index candidates, adds duplicate-index detection to the pure verifier, and adds one nullable-compatible K-06 CHECK to the draft.

The deliverables do **not** close the physical schema for a migration freeze. New Program/Version/Lesson fields remain incomplete; exact target FK type closure, historical row mapping, ordinary-index selectivity, query-plan evidence, K-09 archive remediation, K-41 completion criteria, consumer handoff, and authorized MySQL verification remain open. Migrations 0001–0008 and the live application database were not changed or accessed.

## 2. Deliverables and source traceability

| Artifact | Result |
|---|---|
| `PROGRAM_DOMAIN_PHYSICAL_DATA_DICTIONARY.md` | 186 source-derived field rows across 22 existing tables; 7 new tables explicitly marked pending rather than fabricated. |
| `PROGRAM_DOMAIN_FK_AND_INDEX_CATALOG.md` | Existing and proposed FK tuples, parent keys, child index orders, actions, nullability/history rules, ordinary index candidates, K-32/K-39 split. |
| `bakatkita-db/db/contract/target-schema-contract.json` | Updated planned-target contract with K-06/K-09 constraint names, staged nullable rules and catalog references. |
| `bakatkita-db/db/schema-verifier-core.js` | Duplicate physical index definition detection added. |
| `bakatkita-db/db/verify-schema.js` | Explicitly documents that the live read-only verifier remains legacy-only; planned target is only compared through caller-supplied snapshots. |
| `bakatkita-db/tests/unit/schema-verifier.test.js` | Positive/negative duplicate-index fixtures added. |
| `migration-drafts/0009_curriculum_program_domain.draft.sql` | Adds K-06 positive CHECK to nullable EXPAND column; no other DDL added. |
| `SPRINT_5B_F_MIGRATION_0009_DRAFT_UPDATE_REPORT.md` | Draft scope, readiness and omitted constraints recorded separately. |

Source baseline: Decision Log K-01–K-42, Sprint 5A final design/readiness, Sprint 5B-B1/B2/C, Sprint 5B-D/E reports, existing schema contracts/verifier/fixtures, and migrations 0001–0008. The Decision Log remains authoritative. No interpretation of K-01–K-42 was changed. K-42 remains `BIGINT UNSIGNED`; K-32 and K-39 remain separate.

## 3. K-06 Enrollment attempt constraint closure

| Property | Physical design | Status |
|---|---|---|
| Column | Final `enrollments.attempt_no INT UNSIGNED NOT NULL`, no default; EXPAND column remains NULL | DECIDED; draft retains nullable phase |
| Positive rule | `CHECK (attempt_no > 0)`, candidate name `chk_enrollments_attempt_positive` | DESIGNED; exact MySQL enforcement not tested |
| Attempt uniqueness | `UNIQUE(user_id,class_id,attempt_no)`, candidate name `uq_enrollments_user_class_attempt` | DESIGNED; install at coordinated contract cutover with removal of legacy `UNIQUE(user_id,class_id)` |
| Active global guard | Preserve generated `active_user_key` and existing `uqg_enrollments_1` | Required and separate from attempt uniqueness |
| Parent keys | `user_id → users(id)` and `class_id → classes(id)` | Existing FKs retained; `class_id` remains enrollment anchor |

The nullable EXPAND column allows existing rows to remain NULL. MySQL 8.4 CHECK conditions must evaluate to TRUE or UNKNOWN for a row; NULL yields UNKNOWN, so the positive CHECK is designed to reject zero while permitting the legacy NULL state ([MySQL 8.4 CHECK constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-check-constraints.html)). This compatibility still requires the exact DDL test. The new triple UNIQUE is not included in the EXPAND fragment because leaving old pair UNIQUE installed would still prohibit repeated attempts for the same user and class, while retaining both keys would preserve an overlapping uniqueness structure. Replace the old pair key only after writer compatibility and data preflight are approved.

Required service allocation order: begin transaction; lock the User row with `SELECT ... FOR UPDATE`; validate eligibility and current enrollment state; determine the next number while holding the lock; check the `INT UNSIGNED` upper bound; insert; commit. Duplicate, overflow, or any failure rolls the transaction back. Do not use unlocked `MAX(attempt_no)+1`. Database constraints provide positive/range and duplicate guards; the transaction, lock, eligibility, sequencing, and controlled errors are service/transaction guarantees. Do not backfill attempts before deterministic mapping and negative/duplicate preflight.

K-42 remains distinct: `project_progress.current_attempt_no` and `submissions.attempt_no` use `BIGINT UNSIGNED`; K-06 does not narrow Project history.

## 4. K-09 archive metadata physical design

| Column/constraint | Definition | Status |
|---|---|---|
| `archived_at` | `DATETIME NULL`, no default; explicit UTC write per K-26 | DECIDED / DESIGNED |
| `archived_by` | `BIGINT UNSIGNED NULL` → `users(id)` | DECIDED / DESIGNED |
| `archive_reason` | `VARCHAR(500) NULL`, no default; trim, then require 1–500 characters | DECIDED |
| Actor FK | `fk_enrollments_archived_by`, `RESTRICT`/`RESTRICT`; child index `idx_enrollments_archived_by(archived_by)` | DESIGNED; withhold until legacy preflight |
| Conditional CHECK | `chk_enrollments_archive_metadata` with exact all-or-none expression in target contract | DESIGNED; withhold until legacy preflight/remediation |

Database CHECK guarantees conditional presence only: ARCHIVED means all three metadata values are non-NULL; other statuses mean all three are NULL. FK guarantees a populated actor exists. Service still validates trimmed length, blank rejection, Admin/self-archive authorization and actor identity, terminal lifecycle, K-26 UTC timestamp handling, and atomic status/metadata/history update. Archive does not delete or rebind progress/history.

| Legacy condition to profile | Required handling (no values invented) |
|---|---|
| ARCHIVED without timestamp | Owner-approved deterministic source or remain blocked; no fabricated timestamp. |
| ARCHIVED without actor | Identify valid historical actor from approved evidence; otherwise owner policy required. |
| ARCHIVED without reason | Approved remediation or explicit owner decision; no placeholder reason. |
| Non-ARCHIVED with archive metadata | Establish lifecycle correction only from evidence; do not clear silently. |
| Actor not found in `users` | Resolve identity from authorized source or block FK. |
| Reason blank/whitespace or over 500 after trim | Approved remediation required; never truncate/replace silently. |

Until each category is profiled and resolved through approved mapping, do not add the FK/CHECK or tighten nullability. Existing archived rows may violate the future contract; no database was contacted to determine whether they do.

## 5. Program Domain physical dictionary and relationships

The data dictionary lists 186 exact columns from immutable migration sources across: `classes`, `modules`, `enrollments`, `roadmaps`, `roadmap_items`, `module_progress`, `material_progress`, `quizzes`, `quiz_questions`, `quiz_question_options`, `quiz_attempts`, `quiz_attempt_answers`, `projects`, `project_progress`, `submissions`, `review_assignments`, `reviews`, `review_scores`, `rubrics`, `rubric_criteria`, `certificates`, and `satisfaction_surveys`.

It marks `programs`, `program_skills`, `curriculum_versions`, `lessons`, `lesson_resources`, `lesson_progress`, and `lesson_reflections` as pending field dictionaries. Existing entity names and selected tuples do not authorize inferred title, status, timestamp, criteria, resource, evidence, or reflection fields. Snapshot Option B remains a recommendation and is unchanged.

The FK catalog identifies exact current migration tuples and proposed target tuples, parent candidate keys, child-support index order, RESTRICT actions and NULL behavior. For new columns, type compatibility remains pending when the field dictionary is incomplete; expected `BIGINT UNSIGNED` is labeled as expectation, not final fact. All new FKs remain design candidates until final fields, keys and MySQL verification are complete.

Domain boundaries preserved:

- CareerPath and Program are separate; canonical physical Program table is `programs`.
- Program owns CurriculumVersions; CurriculumVersion owns Modules; Module owns Lessons.
- Class is the Version delivery pair; Enrollment remains anchored to its original `class_id`.
- ProgramSkill does not replace the Path skill assessment prerequisite; all Path skills remain the K-06 enrollment prerequisite. Discovery stays optional for browse/detail/select.
- Module `class_id`, legacy `published_path_key`, and historical Class/Version links remain until deterministic mapping, replacement guards, and consumer handoff pass.
- A mapped Module must satisfy all populated FKs. Lifecycle eligibility and publication/access remain service rules; FK validity alone does not validate statuses.

### K-32 and K-39

K-32 remains a nullable generated STORED `curriculum_versions.published_program_id = IF(status='PUBLISHED',program_id,NULL)` with UNIQUE, enforcing at most one published Version per Program. K-39 separately uses UNIQUE `classes.curriculum_version_id`, enforcing at most one Class per Version across all statuses. Neither substitutes for the other. Keep the legacy Path publication key until both guards, duplicate preflight, and consumer handoff are verified. Publication service still validates and transactionally publishes a matching Version/Class pair.

## 6. Ordinary indexes

The index catalog separates ordinary indexes from FK child-support and UNIQUE keys. Only repository-query-backed candidates are listed. Examples are `(career_path_id,status)` for actual published Class filters and `(class_id,is_active,position,id)` for the existing enrollment module list. Both remain candidates pending cardinality, EXPLAIN/query-plan evidence, and inspection for engine-created indexes. Existing `UNIQUE(roadmap_id,position)` already begins with the roadmap filter/order tuple, so no duplicate is proposed. No generic `archive_reason` index is proposed.

Consumer traces show legacy reads in Enrollment, Dashboard, Roadmap, Skill Gap and Program/course catalog paths. The repository search did not establish all admin/mentor, submission/review, certificate and history query patterns or any production cardinality. Those index decisions remain `PENDING_CONSUMER_EVIDENCE` / `NOT VERIFIED`; no index is declared installed.

## 7. Verifier and negative fixture coverage

| Required structure | Current verifier coverage | Evidence/status |
|---|---|---|
| Ordered FK child/parent tuples, actions | Compared by ordered arrays and RESTRICT/RESTRICT | Unit positive and wrong-order/action negatives; TESTED as pure metadata comparison. |
| Exact parent PRIMARY/UNIQUE candidate key | Requires exact ordered, non-prefix UNIQUE index | Unit negative removes exact parent candidate; TESTED as pure comparison. |
| Supporting child index | Requires visible full ordered prefix; rejects prefix-length columns | Unit negative removes support; TESTED. |
| Column type/signedness and nullability | Exact `column_type` and nullable comparison | Unit negative changes signedness; TESTED. |
| Defaults and generated expressions | Compared; generated storage and unexpected generated columns checked | Unit expression negative; target snapshots remain fixtures only. |
| CHECK expression/enforcement | Exact normalized expression plus enforced YES | Unit negative changes expression; TESTED. |
| Trigger inventory | Expected and unexpected triggers compared | Unit unexpected/wrong timing fixture; TESTED. |
| Migration ledger | Manifest status/name/checksum and unknown rows checked | Unit checksum negative; TESTED. |
| Duplicate indexes | Same table, index method, ordered columns/directions, uniqueness, visibility, and prefix lengths flagged under different names, including a redundant UNIQUE matching PRIMARY | Sprint 5B-F negative and distinction fixtures; TESTED after unit run. |
| K-06/K-09 full physical structure and row constraints | Contract entries and logical fixtures exist; not a live target comparison | Physical install/data compatibility NOT TESTED; K-09 row preflight remains blocked. |
| K-32/K-39 guards | Target contract records distinct invariants | Generated/unique structures need full target fixture expansion and eventual MySQL verification. |

`verify-schema.js` remains read-only and compares the currently installed legacy schema only. It does not connect to or select the target contract automatically. `compareTargetSnapshot` accepts only a caller-supplied fixture/future snapshot and does not treat fixtures as installed evidence. Duplicate detection identifies identical definitions; it does not assert all prefix overlap is unwanted—catalog review decides whether overlap is justified.

Negative database-row fixtures are still a test plan, not executed SQL. Required future cases include attempt zero/duplicate/overflow; active-global duplicate; each missing K-09 archive component, non-ARCHIVED metadata, nonexistent actor; K-32 same/different Program; K-39 duplicate Versions across statuses; each invalid transition ownership tuple; history tuple mismatch; and CHECK/trigger enforcement. Service-only rules require service tests and cannot be claimed from metadata fixtures.

## 8. K-41 publication boundary

K-41 remains an unresolved publication gate. Lesson identity/order structures can be reviewed, but required/optional status, criteria vocabulary/schema, evidence payload, validator implementation/test, Program 01 completion criteria and Programs 02–10 curriculum are not invented. Publication, enrollment into the new curriculum domain, Lesson unlock/completion, and dependent Final Project eligibility remain disabled until approval and server-verifiable validation are complete.

## 9. Consumer compatibility and mapping plan

| Consumer/flow | Current dependency evidence | Target dependency and impact | Verification / status |
|---|---|---|---|
| Enrollment | `app/api/enrollments/route.js` resolves Class/Path, checks active Enrollment, reads Modules and inserts Enrollment without attempt number | Keep Class anchor, add locked attempt allocation, resolve published Version/Class pair after K-41 gate | Code change and transactional concurrency tests later; not in this sprint. |
| Dashboard | `app/api/dashboard/route.js` joins Enrollment → Class → Path and ModuleProgress | Continue historical Class joins; new Version reads must not rebind | API/UI regression and history fixture pending. |
| Roadmap | `app/api/roadmap/route.js` joins Roadmap/Item/Module/Material by original Class | Retain Class and old progress during transition; new Lesson path later | API regression pending. |
| Skill Gap | `app/api/skill-gaps/route.js` aggregates ModuleProgress by Path/Module | Preserve Path-based aggregation and all Path prerequisites; ProgramSkill is not a replacement | Assessment aggregation verification pending. |
| Assessment / Discovery | Existing endpoints and schema remain Path-keyed | No Program table replacement; Discovery optional | Consumer tests outside current scope. |
| Program catalog / course start | `app/(public)/program-belajar/[slug]/page.js`, `app/page.jsx`, `lib/elearning/course-catalog.js` | Program physical name is `programs`; keep Path and legacy catalog until handoff | Static consumer trace only; deployment/runtime not verified. |
| Module progress / Quiz | Existing module/material/progress and quiz tables are Module/Class anchored | Preserve historical IDs and old writes while adding Version/Lesson history | Backward-compatibility test plan pending. |
| Final Project / Submission / Review | Existing Project, BIGINT attempt history, rubric, reviewer/score tuples | Keep immutable source tuples and K-42 types; do not tie old records to latest Version | API/admin/mentor full trace remains incomplete. |
| Certificate | Existing Enrollment-anchored certificate and replacement chain | Preserve original Enrollment and certificate chain | Consumer trace and regression pending. |
| Admin / Mentor | Relevant pages exist; full backend query path not established in this read-only search | Do not remove legacy Class/Module fields until these writers/readers are inventoried | PENDING_CONSUMER_EVIDENCE. |

| Mapping | Required evidence and safety rule | Status |
|---|---|---|
| CareerPath → Program | Owner-approved mapping and uniqueness/slug policy; never infer one Program per Path without approval | PENDING |
| Program → CurriculumVersion | Explicit version numbering/status mapping; title snapshot remains recommendation | PENDING |
| CurriculumVersion → Class | Preserve Class IDs; validate Path/Version pair and K-39 duplicate preflight | PENDING |
| Class/Version → Module | Deterministic mapping; preserve `modules.class_id`; allow repeat primary skills only after old guard/writers are retired | PENDING |
| Module → Lesson | Approved Lesson identity, requiredness, and order mapping; no fabricated Lesson criteria | BLOCKED by K-41 |
| Material/File → LessonResource | Explicit content/file mapping, access/rights and resource type policy | PENDING |
| Enrollment attempts | Profile historical Enrollment ordering and deterministic tie-break; never assign attempt values by guess | BLOCKED pending authorized data preflight |
| Archived Enrollment metadata | Profile all remediation categories in §4; no fabricated actor/reason/time | BLOCKED pending authorized data preflight/owner remediation |
| Historical progress/reflection | Preserve enrollment/class/module IDs; bind Version only from deterministic source; no latest-Version inference | PENDING |
| K-32/K-39 guards | Duplicate and status preflight before creating unique keys | PENDING |

## 10. Environment, recovery, and MySQL status

No database endpoint was contacted, no environment was accessed, and no SQL was executed. MySQL 8.4.3 compatibility for the newly drafted CHECK, target FK tuples, archive CHECK/FK, generated K-32 guard, and unique K-39 guard is **NOT VERIFIED**. The previously recorded isolated trigger experiment concerns Module owner FKs only and is not evidence for Enrollment constraints. Existing Sprint 5B-E/B1 recovery report identifies unverified destination, backup size, collision and owner-confirmation prerequisites; no backup or restore was attempted here.

Before a future destructive MySQL test, obtain separate authorization for a named disposable target and verify host, port, server version, schema identity, and non-production/disposable status immediately before use. Do not use `bakatkita_dev`. Do not run active migration 0009 without a separate explicit implementation authorization and reviewed recovery readiness.

## 11. Tests and limitations

Validation completed:

- Verifier unit tests: 17 passed, 0 failed (`node --test tests/unit/schema-verifier.test.js`). These are pure metadata/logical fixtures, not MySQL evidence.
- JSON contracts parsed successfully; `node --check` passed for the verifier core, read-only verifier, and unit test file.
- Draft static scope check passed; the draft remains outside the active migration directory.
- `check-migrations-immutable.js` reported zero new active migrations and no legacy migration changes; `git diff --name-only -- db/migrations` and scoped status were empty.
- Scoped Markdown/SQL/JSON/JS whitespace and encoding inspection passed after correction. `git diff --check` completed without errors; Git emitted only pre-existing LF-to-CRLF warnings for unrelated modified workspace files.
- Root and submodule status were inspected. Pre-existing unrelated changes remain present and unstaged.

No database tests or reset helpers were run. No DB connection, SQL execution, migration, DDL/DML, backup, restore, seed, or backfill occurred.

Remaining limitations: no verified live schema inventory; no row profile; proposed target child column types are not final for new tables; no MySQL behavior result for the K-06 CHECK; K-09 FK/CHECK withheld; new table data dictionaries incomplete; ordinary index selectivity and plans unknown; consumer inventory incomplete for Admin/Mentor and submission/review/certificate flows; K-41 remains open; backup/restore destination remains unapproved.

## 12. Readiness recommendation and blockers

| Gate | Status | Blocker / next evidence |
|---|---|---|
| K-06 design | DESIGNED / READY FOR REVIEW | Verify exact CHECK and coordinated unique-key replacement on approved disposable MySQL; profile/map attempts before NOT NULL. |
| K-09 design | DESIGNED / READY FOR REVIEW | Profile/remediate legacy rows before FK/CHECK; then isolated MySQL verification. |
| New field dictionary | PENDING | Approve complete names/types/signedness/nullability/defaults/generated/key definitions. |
| FK/index catalog | READY FOR REVIEW, not physical closure | Resolve pending exact types/parent keys and live auto-index inventory; test all exact DDL. |
| Ordinary index catalog | PENDING | Complete remaining consumer trace, cardinality and EXPLAIN evidence. |
| Verifier | TESTED unit logic, incomplete target fixture coverage | Add complete target metadata fixture for K-06/K-09/K-32/K-39 plus negative FK/CHECK/duplicate-index cases before claiming target-wide coverage. |
| Data mapping | BLOCKED | Requires authorized row profile and owner-approved deterministic mapping. |
| K-41 | BLOCKED | Requiredness, criteria/evidence representation and tested validator approval. |
| Consumers | PENDING | Complete Admin/Mentor and submission/review/certificate runtime dependency inventory and handoff tests. |
| Recovery / MySQL | BLOCKED | Approved isolated endpoint and disposable schema, capacity-verified recovery destination and owner confirmations. |
| Migration freeze | NOT READY | All blockers above prevent freeze or execution authorization. |

**Recommendation:** keep Migration 0009 outside `db/migrations/` and in draft status. The 5B-F design scope is reviewable, but the initial physical schema cannot be frozen or labeled READY.
