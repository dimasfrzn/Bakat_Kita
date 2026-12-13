# Sprint 5A — Final Database Design

| Field | Value |
|---|---|
| Project | BakatKita |
| Phase | Phase 2 — Curriculum Architecture |
| Sprint | 5A |
| Design date | 2026-11-22 |
| Status | Canonical physical table name approved; owner-presence mechanisms validated; operational migration gates remain |
| DDL/migration execution | Not performed |

## 1. Purpose and Readiness

**Sprint 5B-C decision update:** Project Owner selected K-06 Enrollment `attempt_no INT UNSIGNED NOT NULL` with positive-value enforcement and approved K-09 `archive_reason VARCHAR(500)`, trimmed and limited to 1–500 characters for Admin and participant self-archive. The reason length was open in B2 and is now closed by this owner decision. K-42 remains `BIGINT UNSIGNED` for Final Project attempts. See [DECISION_LOG.md](DECISION_LOG.md), Section J. These owner choices are `DECIDED`; exact physical constraints/backfill remain `DESIGNED`/`NOT VERIFIED`, not implemented or tested in the application schema. This update does not alter the remaining readiness gates below.

This document converts the currently approved relationship and lifecycle decisions into a database design. It covers the requested domain inventory, existing-table reuse, target entities, relationships, keys, ownership, constraints, indexes, history, transaction boundaries, schema contract, and a forward-only migration sequence.

This is a reviewable target design, not executable DDL. The Project Owner selected `programs` as the canonical physical Program table on 2026-11-22; this is recorded in [DECISION_LOG.md](DECISION_LOG.md), Section J, and reconciled into Section C. All physical schema references in this design use `programs`. The API namespace `/api/learning-programs` remains independent of the physical table name. No duplicate table is proposed. Product title snapshot Option B remains a recommendation, not an approved column decision.

The Decision Log remains authoritative. Sprint 5B-B2 and 5B-C update only K-06/K-09 implementation details above; other K-01–K-42 meanings remain unchanged. K-39 explicitly decides that a Version has at most one Class across **all Class statuses**. K-32 separately decides at most one PUBLISHED Version per Program. The earlier concern that the first invariant lacked approval is resolved by K-39. Exact physical keys and MySQL behavior still require validation.

Sprint 5A does not connect to a database, execute SQL/DDL, write migrations, alter application code, or change migrations 0001–0008.

## 2. Source and Repository Audit

| Source | Use | Status |
|---|---|---|
| [DECISION_LOG.md](DECISION_LOG.md), K-01–K-42 | Product, lifecycle, ownership, history, publication, project/rubric policy | Authoritative; unchanged |
| [SPRINT_4M_DECISION_CLOSURE_AND_MIGRATION_READINESS.md](SPRINT_4M_DECISION_CLOSURE_AND_MIGRATION_READINESS.md) | Decision closure and migration gates | Reconciled; canonical physical table is `programs` |
| [SPRINT_4K_FINAL_SCHEMA_AND_MIGRATION_BLUEPRINT.md](SPRINT_4K_FINAL_SCHEMA_AND_MIGRATION_BLUEPRINT.md) | Existing-to-target mapping and transition plan | Technical source; corrected below where MySQL CHECK compatibility differs |
| [SPRINT_4H_C_DESIGN_CORRECTION_VALIDATION.md](SPRINT_4H_C_DESIGN_CORRECTION_VALIDATION.md) | Module ownership states and initial FK/CHECK analysis | Transition states retained; its incompatibility conclusion is superseded by the exact MySQL 8.4.3 compatibility tests in this sprint |
| [PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md](PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md) | Logical Program/Version domain | Proposal, not approval |
| [PRD.md](../../../PRD.md) and Sprint 4E/4F/4L | Open product/content choices | No approval inferred |
| `bakatkita-db/db/migrations/0001`–`0008` | Current repository schema baseline | Read-only source; immutable |
| `bakatkita-db/db/contract/schema-contract.json` | Current contract/verifier structure | Read-only source; not modified or executed |

The eight migration files define 53 tables, 90 foreign keys, 34 composite foreign keys, 48 unique keys, 16 generated unique keys, and 12 CHECK constraints in the repository contract. The contract declares MySQL 8.4.3 and InnoDB. This is repository metadata, not proof that any live environment has this exact schema.

### 2.1 Existing Tables to Reuse

Migration 0001–0008 already define and must be reused for: `users`, `profiles`, `mentor_profiles`, `files`, `oauth_accounts`, `auth_tokens`, `consents`, `notifications`, `status_history`, `audit_logs`, `system_settings`, `career_paths`, `skills`, `path_skills`, `skill_prerequisites`, `path_riasec_profiles`, `discovery_questions`, `skill_questions`, `skill_question_options`, `classes`, `modules`, `class_moderations`, `materials`, `quizzes`, `quiz_questions`, `quiz_question_options`, `projects`, `rubrics`, `rubric_criteria`, `discovery_attempts`, `discovery_answers`, `discovery_recommendations`, `skill_assessment_attempts`, `skill_assessment_answers`, `skill_assessment_results`, the two skill assessment snapshot tables, `enrollments`, `roadmaps`, `roadmap_items`, `module_progress`, `material_progress`, `project_progress`, `quiz_attempts`, `quiz_attempt_answers`, `submissions`, `review_assignments`, `reviews`, `review_scores`, `achievements`, `user_achievements`, `certificates`, and `satisfaction_surveys`.

No duplicate User/Profile, File, Quiz, QuizAttempt, Project, Submission, Review, Certificate, Notification, AuditLog, StatusHistory, or Moderation table is proposed. New domain tables are limited to the missing Program/version/skill association and lesson/resource/progress/reflection concepts, subject to decisions called out below.

## 3. Logical Entity Relationship Diagram

```mermaid
erDiagram
  USERS ||--o| PROFILES : has
  CAREER_PATHS ||--o{ PATH_SKILLS : defines
  SKILLS ||--o{ PATH_SKILLS : appears_in
  CAREER_PATHS ||--o{ PROGRAM : owns
  PROGRAM ||--o{ PROGRAM_SKILLS : selects
  PATH_SKILLS ||--o{ PROGRAM_SKILLS : constrains
  PROGRAM ||--o{ CURRICULUM_VERSIONS : versions
  CAREER_PATHS ||--o{ CURRICULUM_VERSIONS : scopes
  CURRICULUM_VERSIONS ||--o| CLASSES : delivers
  CAREER_PATHS ||--o{ CLASSES : scopes
  CLASSES ||--o{ ENROLLMENTS : enrolls
  USERS ||--o{ ENROLLMENTS : learner
  CURRICULUM_VERSIONS ||--o{ MODULES : owns
  MODULES ||--o{ LESSONS : contains
  LESSONS ||--o{ LESSON_RESOURCES : references
  ENROLLMENTS ||--o{ MODULE_PROGRESS : tracks
  MODULES ||--o{ MODULE_PROGRESS : progresses
  ENROLLMENTS ||--o{ LESSON_PROGRESS : tracks
  LESSONS ||--o{ LESSON_PROGRESS : completes
  ENROLLMENTS ||--o{ LESSON_REFLECTIONS : writes
  LESSONS ||--o{ LESSON_REFLECTIONS : receives
  MODULES ||--o| QUIZZES : assesses
  QUIZZES ||--o{ QUIZ_QUESTIONS : contains
  QUIZ_QUESTIONS ||--o{ QUIZ_QUESTION_OPTIONS : offers
  MODULE_PROGRESS ||--o{ QUIZ_ATTEMPTS : attempts
  QUIZ_ATTEMPTS ||--o{ QUIZ_ATTEMPT_ANSWERS : records
  MODULES ||--o| PROJECTS : contains
  PROJECTS ||--o{ RUBRICS : versions
  MODULE_PROGRESS ||--o| PROJECT_PROGRESS : tracks
  PROJECT_PROGRESS ||--o{ SUBMISSIONS : receives
  SUBMISSIONS ||--o{ REVIEW_ASSIGNMENTS : assigned
  SUBMISSIONS ||--o{ REVIEWS : reviewed
  REVIEWS ||--o{ REVIEW_SCORES : scores
  ENROLLMENTS ||--o{ CERTIFICATES : earns
```

Diagram edges are logical ownership. Composite FK columns and service rules in §5–§8 provide the actual tuple/history guarantees. A draft Version may have no Class. A PUBLISHED Version must have exactly one valid PUBLISHED Class pair, enforced by a transaction/service gate in addition to matching FK and unique constraints.

## 4. Entity Relationship Matrix

| Parent | Child | Cardinality | Key relationship | Status / boundary |
|---|---|---:|---|---|
| CareerPath | Program | 1:N | Program carries Path owner | New logical entity; physical name pending |
| Program | ProgramSkill | 1:N | Program + PathSkill tuple | New association; cannot replace `path_skills` assessment rules |
| Program | CurriculumVersion | 1:N | Version carries Program and Path | New; only one PUBLISHED per Program (K-32) |
| CurriculumVersion | Class | 1:0..1 | `classes.curriculum_version_id` unique | K-39 across all statuses; draft Version may lack Class |
| CurriculumVersion | Module | 1:N | Module owns Version and Path | Transitional Class link retained until consumers/history move |
| Module | Lesson | 1:N | Lesson belongs to Module | New; K-04 position order |
| Lesson | LessonResource | 1:N | Lesson to shared File/approved resource reference | New logical concept; access/rights policy pending |
| User | Enrollment | 1:N | Existing user FK | Existing; one active global enrollment (K-05) |
| Class | Enrollment | 1:N | Existing `class_id` remains anchor | Existing; never rebind old Enrollment |
| Enrollment + Module | ModuleProgress | N:M via progress | Existing composite Class ownership retained during transition | Existing; map Version-aware tuple before Class retirement |
| Enrollment + Lesson | LessonProgress | N:M via progress | Unique Enrollment/Lesson | New; criteria behavior from K-12/K-41, payload open |
| Enrollment + Lesson | LessonReflection | N:M via reflection | Unique Enrollment/Lesson | New; K-13 conditions and privacy remain service rules |
| Module | Quiz | 1:0..1 | Existing unique Module | Reuse; Quiz remains Module-level (K-17) |
| Quiz | Question | 1:N | Existing `quiz_id` | Reuse all rows and answer secrecy (K-31) |
| Question | Option | 1:N | Existing question + option tuple | Reuse; no key exposure |
| ModuleProgress + Quiz | QuizAttempt | 1:N | Existing composite Module scope | Reuse with history and active-attempt guard |
| Module | Project | 1:0..1 | Existing unique Module | Reuse; Module 05 Final Project policy under K-40 |
| ProjectProgress | Submission | 1:N | Existing attempt number and Project tuple | Reuse; K-20–K-23/K-38/K-42 |
| Project + Rubric | Submission/Review | 1:N | Existing immutable historical references | Reuse; K-36–K-37 |
| Submission | Assignment/Review | 1:N | Existing reviewer/provenance keys | Reuse; moderation rules stay service-enforced |

## 5. Target Data Dictionary

This is a logical data dictionary. Exact physical names, lengths, enums, defaults, and collation for new objects require the final approval gates in §12. Existing columns retain the definitions in migrations 0001–0008 unless a forward-only change below is approved.

| Entity / physical candidate | Key fields and nullability intent | Keys and ownership | Status / open detail |
|---|---|---|---|
| Program / `programs` | `id BIGINT UNSIGNED`; `career_path_id NOT NULL`; stable slug and current catalog title required; optional description/status only after domain definition | PK id; unique slug; unique `(id,career_path_id)` as composite parent candidate; FK `career_path_id` to `career_paths.id` | Canonical table name decided. Title snapshot Option B and exact columns not approved |
| ProgramSkill / `program_skills` | `program_id`, `career_path_id`, `skill_id` all NOT NULL | PK/UNIQUE `(program_id,skill_id)`; FK `(program_id,career_path_id)` to `programs`; FK `(career_path_id,skill_id)` to `path_skills` | Candidate shape; unique/index support must be checked against ordered FK columns |
| CurriculumVersion / `curriculum_versions` | `id`; `program_id`, `career_path_id`, version number, lifecycle status NOT NULL; title snapshot fields pending | PK id; unique `(program_id,version_no)`; unique `(id,career_path_id)`; unique `(id,program_id,career_path_id)` if referenced; FK `(program_id,career_path_id)` to `programs`; one-published-per-Program guard | Status transitions, title snapshot fields, and current-version mechanism need review |
| Class / existing `classes` | Existing `id`, `career_path_id`, owner/status retained; add nullable `curriculum_version_id` only during expand, then NOT NULL after deterministic mapping | Existing Path/Mentor FKs; unique `curriculum_version_id`; unique `(id,curriculum_version_id,career_path_id)`; FK `(curriculum_version_id,career_path_id)` to Version `(id,career_path_id)` | Legacy NULL only for approved pre-existing rows during expand. New Class must have Version. Preserve existing Path guard until replacement |
| Module / existing `modules` | Existing `id`, Path, skill, content/order retained; `curriculum_version_id` expands nullable then final NOT NULL; `class_id` nullable during draft compatibility and later retired only after consumers migrate | Unique `(curriculum_version_id,position)` for ordered Version Modules; Version/Path FK; mapped Class/Version/Path triple FK; legacy Class/Path FK during transition; PathSkill FK retained | A–E states in §6; owner-presence CHECK validated for the candidate RESTRICT FKs |
| Lesson / `lessons` | `id`, `module_id`, `position`, title and authored content fields only after editorial schema review; requiredness must have approved source | PK id; unique `(module_id,position)`; optional unique `(id,module_id)` as composite parent key | Required/optional decisions and 25 lesson content items are unresolved |
| LessonResource / `lesson_resources` | `id`, `lesson_id`, resource type/reference, position; visibility/access fields after policy review | FK Lesson; use shared `files` where appropriate; unique ordering per Lesson if approved | Resource kinds, rights, URL rules, access control not approved; do not map Materials automatically |
| LessonProgress / `lesson_progress` | Enrollment, Class, Version, Module, Lesson ownership columns needed for tuple consistency; status/timestamps per K-12 after criteria model is approved | Unique `(enrollment_id,lesson_id)`; composite FKs to Enrollment/Class, Class/Version, Module/Version and Lesson/Module | Exact columns depend on target composite-key choices; service verifies authorization/completion |
| LessonReflection / `lesson_reflections` | Enrollment/Lesson owner tuple, private body and timestamps | Unique `(enrollment_id,lesson_id)`; separate valid Enrollment and Lesson FKs; optional composite tuple | No FK from reflection to progress; K-13 service/lifecycle guards remain |
| Existing `enrollments` | Preserve `class_id`; add/adjust attempt/archival fields only as K-05–K-10/K-33 design requires | Existing Class/user relations; active global guard; target unique history key | Keep Class as enrollment anchor, never bind to latest Version |
| Existing `roadmaps`, `roadmap_items` | Preserve existing assessment provenance and ordering data | Existing FKs; no replacement proposed | Roadmap is not assumed equal to Module position (K-16) |
| Existing `module_progress`, `material_progress` | Preserve Class/Module history during transition | Existing composite joins; Version-aware join added only after key design and consumer audit | Material completion is not Lesson completion by assumption |
| Existing Quiz tables | Reuse `quizzes`, `quiz_questions`, `quiz_question_options`, `quiz_attempts`, `quiz_attempt_answers` | Existing composite Quiz/Module/Question/Option keys and attempt guard | No duplicate Quiz domain; K-31 answer secrecy service rule |
| Existing Final Project tables | Reuse `projects`, `project_progress`, `submissions` | Existing Project/Module, Progress/Project, Submission/Rubric tuples | `current_attempt_no` and `attempt_no` target BIGINT UNSIGNED; `max_attempts` nullable no default 4 (K-42) |
| Existing Rubric/review tables | Reuse `rubrics`, `rubric_criteria`, `review_assignments`, `reviews`, `review_scores` | Preserve Submission/Rubric/Criterion/Reviewer composite FKs | K-36/37 values; exact criterion payload per Program remains pending |
| Existing support tables | Reuse `files`, `certificates`, `notifications`, `audit_logs`, `status_history`, `class_moderations` | Keep existing PK/FK/history | Do not add duplicate status or audit tables; extension only after moderation decision and approval |

No `lesson_completion_criteria` table or JSON payload contract is finalized in this design. K-41 is a binding publication rule, but the criteria representation must be selected only after representative criteria and server validation needs are approved. Until then, publication-ready curriculum data cannot pass K-41.

## 6. Ownership State and Enforcement

### 6.1 Class and Version

| State | Class Version FK | Database enforcement | Service enforcement |
|---|---|---|---|
| Existing legacy Class | NULL during expand only | Nullable expansion preserves old rows; existing Class→CareerPath FK remains | Allow only pre-existing approved unmapped rows; prohibit new NULL-Version Class inserts |
| Draft Class | Populated | Version/Path composite FK and unique Version reference | Version must be DRAFT; no learner visibility |
| Mapped non-published Class | Populated | Composite FK enforces CareerPath tuple; UNIQUE limits one Class per Version | Validate allowed lifecycle pair and moderation |
| Published pair | Populated | Same tuple FK and unique constraints | K-32/K-34 transaction verifies both statuses, criteria, moderation, and atomic pair publication |
| Draft Version without Class | No referencing Class | Absence allowed | Version stays DRAFT; publish blocked until a valid Class pair exists |

After approved backfill, require zero NULL Class Version refs and contract `classes.curriculum_version_id` to NOT NULL. Composite FK/UNIQUE cannot require a reciprocal PUBLISHED Class or enforce cross-table status. Publication remains a server transaction.

### 6.2 Module Ownership Transitional Matrix

The transitional lifecycle uses states A–D and final State E. The ownerless combination is invalid at every phase:

| State | `class_id` | `curriculum_version_id` | `career_path_id` | Database tuple enforcement | Service eligibility |
|---|---|---|---|---|---|
| A — Legacy Module | NOT NULL | NULL | NOT NULL | Legacy Class/Path FK applies; Version FKs bypass NULL | Existing approved unmapped rows only; no new A writes |
| B — Mapped Module | NOT NULL | NOT NULL | NOT NULL | Legacy Class/Path, independent Version/Path, and Class/Version/Path composite FKs all apply | All values must match; migration state must be allow-listed |
| C — Draft Version Module | NULL | NOT NULL | NOT NULL | Independent Version/Path FK applies; Class FKs bypass NULL | Only in compatible draft workflow; no learner access |
| D — Published Version Module | NOT NULL | NOT NULL | NOT NULL | Same ownership combination as B; populated FKs match | Publication service also verifies valid PUBLISHED Class/Version pair, moderation, and K-41 criteria |
| E — Final Version Module | Class column retired | NOT NULL | NOT NULL | Final Version/Path FK and NOT NULL ownership; remove transitional owner CHECK | Version-owned final form only after every dependent reader/history link moves |
| Invalid — Orphan Module | NULL | NULL | NOT NULL | Without owner CHECK, FKs bypass matching because child tuple columns are NULL | Always reject |

The logical owner-presence predicate is `class_id IS NOT NULL OR curriculum_version_id IS NOT NULL`. MySQL's 8.4 manual documents a restriction involving CHECK constraints on columns used by FK referential actions. In an isolated MySQL 8.4.3 schema, the exact owner CHECK was created as `ENFORCED` and rejected an orphan insert while all three candidate ownership FKs used explicit `ON DELETE RESTRICT ON UPDATE RESTRICT`. The same test accepted the Class-less Draft owner state. The trigger pair was also validated against the same FK topology, but is a fallback, not the selected physical mechanism, for this tested RESTRICT configuration. See [trigger and CHECK compatibility report](SPRINT_5A_TRIGGER_COMPATIBILITY_TEST_REPORT.md). Any proposed `CASCADE` or `SET NULL` action, or a different server version, requires a new compatibility test. Review the official [MySQL 8.4 CHECK rules](https://dev.mysql.com/doc/refman/8.4/en/create-table-check-constraints.html) together with this server evidence.

The CHECK enforces owner presence only. FKs enforce matching populated tuples. Service validation enforces state eligibility, approved legacy exceptions, publish/read/access policy, and transition order. At contract, after every Module has a Version and `modules.class_id` is retired, remove the transitional CHECK that references `class_id`; final `curriculum_version_id NOT NULL` enforces the remaining ownership presence. If a trigger fallback is selected for another deployment, drop or replace its trigger only after backfill and final NOT NULL enforcement are ready.

For K-42, `project_progress.current_attempt_no` and `submissions.attempt_no` are `BIGINT UNSIGNED`; `project_progress.max_attempts` is nullable with no default 4, where NULL means no business limit. The existing `current_attempt_no <= max_attempts` CHECK must be reviewed in the forward design because comparison with NULL yields UNKNOWN; server logic must enforce finite limits and monotonic allocation in all cases. Attempt allocation locks the Progress row and inserts the Submission in one transaction; overflow or insert failure rolls back the whole transaction.

### 6.3 Lesson and Learner History

Lessons belong to Modules, and Modules belong to CurriculumVersions. Learners continue to enroll through `classes`. Progress/reflection writes must prove the Lesson belongs to the Module and Version served by the Enrollment's original Class. Composite FKs should encode each tuple when the target keys are available; service checks remain mandatory for ownership/auth and lifecycle. Archive/rollover must not rebind Enrollments, progress, submissions, certificates, or reflections to the latest Version.

## 7. Constraint Catalog

Labels are design identifiers, not final DDL constraint names.

| ID | Table/entity | Constraint | Rule and enforcement | Status |
|---|---|---|---|---|
| PK-EX | Existing entities | Existing PKs | Preserve migration-defined identity keys | Existing |
| FK-PROGRAM-PATH | `programs` | FK `career_path_id` | Program belongs to existing CareerPath | Proposed |
| UK-PROGRAM-PATH | `programs` | UNIQUE `(id,career_path_id)` | Composite parent for same-Path child references | Proposed |
| UK-PROGRAM-SLUG | `programs` | UNIQUE stable slug | Catalog lookup; rename/redirect semantics pending | Proposed |
| FK-PROGRAM-SKILLS | `program_skills` | Composite FKs to `programs` and `path_skills` | Selected Skills must belong to Program Path | Proposed |
| UK-PROGRAM-SKILL | ProgramSkill | UNIQUE `(program_id,skill_id)` | No duplicate skill association | Proposed |
| FK-VERSION-PROGRAM | `curriculum_versions` | Composite `(program_id,career_path_id)` FK | Version Path equals Program Path | Proposed |
| UK-VERSION-NUMBER | CurriculumVersion | UNIQUE `(program_id,version_no)` | One sequence number per Program | Proposed |
| UK-PUBLISHED-VERSION | CurriculumVersion | Unique published Program key | At most one PUBLISHED Version per Program (K-32) | Decision fixed; exact generated-key/index mechanism validate |
| UK-CLASS-VERSION | Classes | UNIQUE `curriculum_version_id` | At most one Class per Version, any status (K-39) | Business rule decided; physical verification pending |
| UK-CLASS-TRIPLE | Classes | UNIQUE `(id,curriculum_version_id,career_path_id)` | Candidate parent key for exact child tuple | Proposed; validate necessity/index support |
| FK-CLASS-VERSION-PATH | Classes | Composite FK `(curriculum_version_id,career_path_id)` to Version `(id,career_path_id)` | Prevent mismatched Path/Version | Proposed |
| UK-VERSION-PATH | CurriculumVersion | UNIQUE `(id,career_path_id)` | Composite parent key | Proposed |
| FK-MODULE-LEGACY | Modules | Existing `(class_id,career_path_id)` FK | Retain while legacy owner and consumers exist | Existing/transition |
| FK-MODULE-VERSION | Modules | Composite `(curriculum_version_id,career_path_id)` FK | Draft and mapped Module Version/Path ownership | Proposed |
| FK-MODULE-TRIPLE | Modules | Composite `(class_id,curriculum_version_id,career_path_id)` FK | Mapped Module matches one Class triple | Proposed |
| CHK-MODULE-OWNER | Modules | CHECK `class_id IS NOT NULL OR curriculum_version_id IS NOT NULL` | Reject no-owner state | Enforced on isolated MySQL 8.4.3 with the three owner FKs set to RESTRICT |
| TR-MODULE-OWNER | Modules | BEFORE INSERT/UPDATE trigger pair | Same owner-presence predicate | Validated fallback; unnecessary for the tested RESTRICT topology |
| UK-MODULE-POSITION | Modules | UNIQUE `(curriculum_version_id,position)` | Stable Version order | Proposed; collision preflight required |
| FK-MODULE-SKILL | Modules | Existing PathSkill FK | Primary skill belongs to CareerPath | Existing; retain |
| UK-LESSON-POSITION | Lessons | UNIQUE `(module_id,position)` | Order within Module | Proposed |
| UK-LESSON-PROGRESS | LessonProgress | UNIQUE `(enrollment_id,lesson_id)` | One progress record per enrolled Lesson | Proposed; composite ownership keys review |
| UK-LESSON-REFLECTION | LessonReflections | UNIQUE `(enrollment_id,lesson_id)` | One reflection per Enrollment/Lesson under K-13 | Proposed |
| FK-LEARNING-HISTORY | Progress/reflection | Composite Enrollment/Class/Version/Module/Lesson FKs | Prevent cross-Class/Version history | Proposed; exact columns must minimize duplication and preserve NULL rules |
| UK-CLASS-MODERATION | ClassModerations | Existing one-open moderation key | Preserve existing moderation history/guard | Existing |
| CHK-K38 | Submissions | File OR link | At least one artifact; server verifies ownership, upload completion, trim and HTTP(S) | K-38 decision; add only by approved migration |
| CHK-K37 | RubricCriteria | Conditional minimum fields | Mandatory => min 1–100; optional => NULL | K-37 rule; exact target fields pending migration approval |
| CK-ROW-EX | Existing tables | Existing CHECKs | Preserve; validate migration contract | Existing |
| SV-K32/K34 | Version/Class service | Atomic publication | Lock Program, validate pair, archive old and publish new in one transaction | Required server rule |
| SV-K41 | Publication service | Criteria gate | Reject publish if required Lesson criteria missing/invalid | Required server rule; representation open |
| SV-K05/K06/K33 | Enrollment service | Active/idempotent/rollover rules | Preserve existing enrollment and assessment decisions | Required server rule |
| SV-K42 | Project submission service | Monotonic attempt counter | Lock Progress, allocate counter and insert transactionally; rollback overflow/failure | Required server rule |

### 7.1 Program Foreign-Key and Key Audit

The canonical parent is the physical table `programs`. The name audit found no reason for a second Program table. New child rows use `program_id`; they do not reference the API route string. Exact ordered parent keys and child indexes are:

| FK edge | Child columns → parent columns | Required parent key | Child index requirement | Audit result |
|---|---|---|---|---|
| `programs` → `career_paths` | `programs(career_path_id)` → `career_paths(id)` | Existing CareerPath PK | Index beginning with `career_path_id` | Valid candidate |
| `program_skills` → `programs` | `(program_id,career_path_id)` → `programs(id,career_path_id)` | UNIQUE `(id,career_path_id)` on `programs` | Index beginning `(program_id,career_path_id)` | Valid candidate; association UNIQUE `(program_id,skill_id)` does not replace this child index |
| `program_skills` → `path_skills` | `(career_path_id,skill_id)` → `path_skills(career_path_id,skill_id)` | Existing `path_skills` composite PK | Index beginning `(career_path_id,skill_id)` | Valid candidate |
| `curriculum_versions` → `programs` | `(program_id,career_path_id)` → `programs(id,career_path_id)` | UNIQUE `(id,career_path_id)` on `programs` | Index beginning `(program_id,career_path_id)` | Valid candidate; version-number UNIQUE does not replace this child index |
| `curriculum_versions` → `career_paths` | `career_path_id` → `career_paths(id)` | Existing CareerPath PK | Index beginning `career_path_id`, or the preceding composite child index | Valid candidate; retain only if independently required by ownership/query contract |
| `classes` → `curriculum_versions` | `(curriculum_version_id,career_path_id)` → `curriculum_versions(id,career_path_id)` | UNIQUE `(id,career_path_id)` on Version | Index beginning `(curriculum_version_id,career_path_id)` | Valid candidate; Class unique Version alone is not the full tuple index |
| `modules` → `curriculum_versions` | `(curriculum_version_id,career_path_id)` → Version `(id,career_path_id)` | UNIQUE `(id,career_path_id)` | Index beginning `(curriculum_version_id,career_path_id)` | Valid candidate |
| `modules` → `classes` (mapped transition) | `(class_id,curriculum_version_id,career_path_id)` → Class same ordered triple | UNIQUE exact triple on `classes` | Index beginning exact triple | Valid candidate; populated tuples must match |
| Existing Classes, Modules, Enrollments, progress, project, quiz, review, and certificate tables | Existing migration-defined FKs | Existing exact PK/UNIQUE keys in migrations 0001–0008 | Preserve every current child index until reviewed retirement | Reuse; no FK is redirected to `programs` unless Version ownership requires it |

Unique-key audit for the new physical Program chain: `programs` uses PK `(id)`, UNIQUE `(slug)`, and UNIQUE `(id,career_path_id)`; `program_skills` uses UNIQUE `(program_id,skill_id)` plus the composite-FK support indexes above; `curriculum_versions` uses UNIQUE `(program_id,version_no)`, UNIQUE `(id,career_path_id)`, and any additional exact parent tuple required by its child FKs. `classes.curriculum_version_id` remains uniquely constrained across all Class statuses under K-39. K-32's unique published-Version-per-Program guard remains independent and is not substituted by these keys.

Class and Module do not have a direct `program_id` FK: their Program identity is derived through CurriculumVersion, which avoids duplicate ownership sources. Enrollment remains Class-anchored. The API endpoint `/api/learning-programs` is not a table dependency and stays unchanged.

### 7.2 Referential Actions

Use `RESTRICT`/`RESTRICT` for new ownership/history FKs, consistent with migrations 0001–0008, unless a reviewed exception demonstrates safe semantics. Do not cascade delete curriculum, learner progress, submissions, reviews, certificates, or moderation history. Archive/version lifecycle is represented by status and preserved rows, not destructive deletion. Any different action requires an isolated MySQL compatibility review and downstream history review.

## 8. Index Catalog

Final index order and redundancy must be reviewed against actual queries and FK requirements. Do not add every listed candidate blindly.

| Table | Required/candidate key | Purpose | Existing/candidate |
|---|---|---|---|
| `programs` | unique slug; `(id,career_path_id)`; FK index on `career_path_id`; catalog `(career_path_id,...)` if query evidence supports | Catalog and child tuple | Candidate |
| `program_skills` | unique `(program_id,skill_id)`; child index `(program_id,career_path_id)`; PathSkill-leading key `(career_path_id,skill_id)` | Association uniqueness and both composite FKs | Candidate; exact index order/redundancy review |
| `curriculum_versions` | unique `(program_id,version_no)`; child index `(program_id,career_path_id)`; `(id,career_path_id)` and any exact composite parent keys; published guard | Version lookup/ownership/rollover | Candidate |
| Classes | unique `curriculum_version_id`; `(id,curriculum_version_id,career_path_id)`; composite Version/Path FK index | Resolve Class and validate tuple | Current Path keys exist; target additions candidate |
| Modules | unique `(curriculum_version_id,position)`; triple-FK child index; retained `(class_id,career_path_id)` and PathSkill indexes | Version sequence and transition FKs | Preserve old until contract |
| Lessons | unique `(module_id,position)` | Ordered lesson retrieval | Candidate |
| LessonResources | `(lesson_id,position)` and any approved visibility lookup | Ordered resources | Candidate; access query TBD |
| Enrollments | existing user/Class unique and active guard; retain Class lookup | Enrollment lifecycle/history | Existing; verify K-33 semantics |
| ModuleProgress | existing Enrollment/Module unique and tuple indexes; add Version prefix only if required by new FK/query | Learner progress | Existing; avoid redundant indexes |
| LessonProgress/Reflections | unique `(enrollment_id,lesson_id)`; indexes for lesson lookup only if needed | Learner history and privacy access | Candidate |
| Quiz tables | existing Quiz/Module/Question/Option/attempt indexes | Quiz lifecycle/history | Existing; preserve |
| Project/review tables | existing attempt/open keys, SLA, assignment, rubric tuple indexes | Project lifecycle/review | Existing; K-42 type change does not replace keys |
| Notifications/StatusHistory/AuditLogs/Certificates | existing user/time, entity/time, target/time, enrollment/version keys | Support queries and verification | Preserve existing |

## 9. Schema Contract Design

The eventual contract update must continue the existing `schema-contract.json` approach and record `programs` as the canonical physical table, with `program_skills.program_id` and `curriculum_versions.program_id` foreign keys targeting it. It must record, for each table:

- Engine, collation, exact primary key, ordered unique keys and generated unique expressions.
- Column type, signedness, nullability, default, generated expression, enum/check semantics, and timestamp convention.
- FK child order, referenced table/column order, exact parent candidate key, `ON DELETE`/`ON UPDATE` actions, and supporting child index.
- CHECK name/expression/enforcement; triggers and trigger timing/order must be represented in a verifier extension if the project verifier currently omits them.
- Ownership-state fixtures, historical tuple probes, expected unique/FK/CHECK/trigger inventory, and migration ledger requirements.
- Exact MySQL server requirement and environment identity from verified sources, not copied assumptions.

The contract should be updated in the same approved migration release as migrations/verifier/fixtures. It must record `programs` as the canonical Program table, and must leave snapshot fields, completion-criteria payload, resource types, and project criteria unresolved until approved. A contract rule should distinguish structural DB invariants from server service invariants.

## 10. Transaction Boundaries and Lifecycle

| Operation | Transaction design | Database role | Service responsibility |
|---|---|---|---|
| Create/edit Draft Version | Transaction for coherent parent and child writes where needed | FKs/unique/check/trigger validate local integrity | Draft-only editability; do not mutate published Version |
| Publish Version/Class | Single transaction; lock Program row first using consistent order | FKs, unique Class-per-Version, one-published-Version guard | Validate moderation, criteria, all required Lesson content, statuses; archive old pair, publish new pair; rollback all on failure (K-32/K-34/K-41) |
| Enroll by Program | Transaction/locks compatible with publication | Existing Class/user keys; active enrollment guard | Resolve current published Version/Class once; idempotency and assessment policy; preserve K-05/K-06/K-08/K-33 |
| Lesson progress | Transaction per state transition | Composite ownership FK/unique | Auth/access, criteria validator, status transition and completion behavior (K-12/K-14/K-41) |
| Reflection write | Transaction per upsert | Unique Enrollment/Lesson and owner FKs | Privacy, enrollment access, timing/content guards from K-13 |
| Quiz attempt | Existing transaction/service contract | Existing active attempt unique key and composite FKs | Resume/randomization/scoring/secrecy/attempt policy per K-17/K-31 |
| Submission allocation | Lock ProjectProgress, increment and insert atomically | Unique `(project_progress_id,attempt_no)`, open-submission guard | K-20–K-23, K-38, K-42; rollback on overflow/failure |
| Review finalization | Transaction across review, scores, submission/project state and audit | Existing tuple/unique/CHECK constraints | Reviewer authorization, weighted score and mandatory gates, verdict lifecycle (K-23/K-24/K-36/K-37) |

## 11. Existing-to-Target Mapping and Migration Sequence

The mapping rule is conservative: reuse IDs and history; never infer that a Module equals a Lesson or a Material equals a LessonResource. Ambiguous rows are reported and quarantined, not guessed or deleted. Enrollment remains connected to its original Class and Version.

| Existing source | Target treatment | Required evidence before backfill |
|---|---|---|
| `career_paths`, `skills`, `path_skills` | Reuse unchanged; Path remains distinct from Program | Actual keys/rows and Program-to-Path owner decisions |
| `classes` | Add Version link, preserve Path/mentor/status/IDs; replace `published_path_key` only after target guard is active | Deterministic Program/Version mapping, collision profile, dependent reader inventory |
| `modules` | Add Version ownership, retain Class/Path and skill references during transition, then retire Class ownership only after history/readers move | Unique mapping, all existing progress/material/project/quiz references, null/orphan and active skill collision profile |
| `materials` and `files` | Keep as historical module resources; create LessonResource links only with approved one-to-one mapping and rights/access policy | Content provenance, rights, file ownership, reader/auth review |
| `enrollments`, `roadmaps`, progress tables | Keep Class anchors and history; add Version tuple only where necessary | Enrollment-Class validity and complete historical mapping |
| Quiz and Final Project/review chains | Reuse tables and all attempts/scores/history | Constraint/profile/duplicate/open-state and rubric verdict preservation checks |
| Certificates | Preserve issued snapshots and Enrollment links | No title rewrite; certificate-to-Version mapping evidence |
| moderation/status/audit/support | Preserve history and actor identity | Consumer inventory and future workflow mapping |

### 11.1 Forward-Only Plan (No SQL)

1. **Preflight:** obtain approved environment access; inspect current migration ledger, schema metadata, actual rows, engine/version, and all consumers; verify backup and isolated restore. Stop on schema drift, ambiguous mapping, or failed recovery.
2. **Expand:** create canonical `programs` plus approved Version/association and lesson structures; add nullable Class/Module Version ownership columns and supporting parent/child keys; keep old columns, FKs, generated guards, and readers working. Do not yet permit learner-facing writes to incomplete ownership states.
3. **Backfill:** deterministic mappings only; preserve primary IDs and historical Class anchors; record collision/orphan counts and affected identities. Never map unresolved rows by title/position alone.
4. **Validate:** assert zero invalid tuples, unapproved NULL ownership, duplicate Class-per-Version, duplicate Version sequence, excess PUBLISHED Versions, cross-Path references, or orphan history. Validate trigger behavior if adopted on a scratch schema before target DB.
5. **Compatibility:** deploy service/readers/writers that understand Program/Version/Class relationships, approved criteria, access and transaction behavior. Confirm unknown/external SQL consumers are addressed.
6. **Contract:** only after consumers and data satisfy target invariants, make required owner columns non-null, retire Module Class ownership, remove the `class_id`-dependent owner CHECK, remove the old `published_path_key` under a no-gap uniqueness handoff, and remove any fallback trigger if one was deployed. Keep migrations 0001–0008 immutable.
7. **Postflight:** compare the live schema to the approved schema contract; verify all FKs, indexes, generated keys, checks/triggers, counts and history; document forward repair and recovery. Do not rely on automatic DDL rollback.

This plan is not migration authorization. Migration authoring and execution remain blocked until the technical validation and environment/recovery gates in §12 are resolved.

## 12. Decisions and Validation Still Required

| Item | Status | Effect on this design |
|---|---|---|
| Canonical physical Program table name | RESOLVED by Project Owner: `programs` (Decision Log §J) | Use consistently in schema, FK, unique/index definitions, contract and migration; API route name is separate |
| Program title snapshot | Option B remains recommendation only | Keep title snapshot columns unresolved; no historic title backfill |
| MySQL 8.4 CHECK/FK compatibility | Direct owner CHECK was created enforced and rejected orphan writes on isolated MySQL 8.4.3 with all three candidate owner FKs using RESTRICT; trigger pair also validated | Keep RESTRICT; repeat against final DDL and any other server/action set. CHECK is selected for this tested topology; trigger remains fallback |
| Class unique Version index | K-39 decision fixed, physical expression/index pending review | Requires duplicate preflight and lifecycle confirmation; one Class per Version in any status |
| One published Version guard | K-32 decision fixed, exact MySQL mechanism pending review | Validate generated nullable key or alternate mechanism and transactional behavior |
| Lesson requiredness/content/criteria payload | NOT DECIDED; K-41 gate is binding | Blocks publish-ready lessons and final criteria schema; generic model can progress |
| Program 01 project brief and rubric criteria | Content-specific decisions pending; K-36–K-38 general rules fixed | Blocks complete project/rubric seed data and Program 01 project publication readiness |
| Program rollout, P1/P8/P10, assessment first-enrollment scope | Open product questions; do not infer from K-02 or K-06 | Blocks behavior dependent on those choices, not generic entity scaffolding |
| Development/Staging/Production state, rows, backups, restore | NOT VERIFIED | Blocks actual migration execution and definitive backfill sizing |
| External consumers and resource rights/access | NOT VERIFIED / policy pending | Blocks contract retirement and protected resource exposure |

## 13. Exit Checklist

| Requirement | Result |
|---|---|
| Reuse existing equivalent tables; avoid duplicate domain tables | PASS at logical design level |
| Cover requested primary, learning, project, and support domains | PASS |
| Preserve Class-anchored Enrollment, Version-owned Module, Module-owned Lesson | PASS |
| Include all PK/FK/unique/CHECK/index/lifecycle/history/ownership decisions and boundaries | PASS as logical/proposed catalog |
| Record K-39 all-status Class-per-Version and K-32 one-published-Version-per-Program separately | PASS |
| Preserve the Sprint 4H-C transitional states and validate owner-presence mechanisms | PASS; direct CHECK and trigger pair tested on isolated MySQL 8.4.3 |
| Incorporate K-41 and K-42 without inventing criteria payload | PASS |
| Preserve Option B snapshot recommendation; use owner-selected `programs` consistently | PASS |
| Execute DDL or migration | NOT PERFORMED |
| Call physical design final and migration-ready | NO — final DDL/index review and environment/recovery gates remain |

**Sprint 5A result: PHYSICAL NAME RESOLVED; CORE OWNERSHIP COMPATIBILITY VALIDATED.** The canonical table and dependent FK/index paths are defined as `programs`. Migration authoring remains blocked pending final DDL/index review and local recovery gates.
