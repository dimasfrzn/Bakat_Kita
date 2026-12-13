# Phase 02 — Database Architecture Evaluation

Status: recommended logical/physical direction for owner review. No DDL, migration, data, or live database was changed in this phase.

## 1. Verified baseline and design rule

The read-only Stage 5 audit reports MySQL 8.4.3, 53 domain tables, 90 foreign keys, 64 unique constraints, 16 generated columns, and 12 checks; the audited development schema matched the checked-in schema contract. The inspected learning/project tables had zero rows, so the audit verifies definitions and code paths, not transaction behavior with populated learner records. Migrations 0001–0008 are applied and must remain immutable. The separate 0009 migration draft is not executable authorization.

Existing schema already covers `career_paths`, `classes`, `modules`, `materials`, `enrollments`, `roadmaps`, `roadmap_items`, `module_progress`, `material_progress`, `quizzes`, `quiz_questions`, `quiz_question_options`, `quiz_attempts`, `quiz_attempt_answers`, `projects`, `rubrics`, `rubric_criteria`, `project_progress`, `submissions`, `review_assignments`, `reviews`, `review_scores`, `certificates`, `satisfaction_surveys`, and `profiles`. There is no persisted `programs`, curriculum-version, lesson, or program-review model. The repository also has a ten-entry catalog and a JSON pilot prototype; neither is a published database curriculum.

**Recommendation:** extend the existing domain around the approved Program/version/Class relationship. Treat Module as the learner-facing Stage and existing Material as the canonical Lesson record after adding the missing publication/completion semantics. Reuse the existing quiz, project, progress, submission, review, and certificate lifecycles. Add tables only where the product needs a distinct durable concept: `programs`, `curriculum_versions`, and `program_reviews` (plus a resource child only if multi-resource-per-lesson is explicitly required). Do not create parallel `stages`, `lessons`, `lesson_progress`, quiz-attempt, or project-submission tables.

## 2. Canonical model and reuse evaluation

| Concept | Existing state | Recommendation | Status / compatibility |
| --- | --- | --- | --- |
| Career Path | `career_paths`, `path_skills`, skill prerequisites and assessments exist | Retain as parent career domain; Program belongs to one Career Path. Keep Career Discovery and Skill Assessment separate. | Retain; current all-path-skill assessment prerequisite remains unless owner changes it. |
| Program | No DB table; ten-item JS catalog is illustrative presentation data | Add canonical `programs` table; keep slug/title identity separate from a release. Canonical table name is `programs` per owner ratification. | New table; seed/publish only approved content. |
| Curriculum Version | No DB table | Add immutable `curriculum_versions`, unique positive version number per Program, states DRAFT/PUBLISHED/ARCHIVED; exactly one published version per Program. | New table; publication paired atomically with Class per K-32/K-34. |
| Class | Exists, belongs to Career Path, has mentor/moderation, and one PUBLISHED class per Career Path today | Retain as delivery and moderation record; bind one class to a curriculum version. Change published uniqueness from per-path to per-version only after API/FK/fixture compatibility review. | Modify; keep `owner_mentor_id`, status/history, and old enrollments. |
| Module / Stage | `modules` exists, currently class-owned, ordered, with `primary_skill_id` and uniqueness per class+active skill | Make Module the canonical curriculum unit owned by Curriculum Version. “Stage” is presentation terminology for Module 01–05; no `stages` table. Keep `primary_skill_id` with path integrity; allow repeated skill across modules per K-02. | Modify ownership/constraints and all consumers; one linear `position` sequence. |
| Lesson / Material | `materials` exists under Module with type/title/text/file/url/position; no explicit required flag, editorial status, or K-41 criteria | Use Material as the canonical Lesson record and label it “Lesson” in learner UX. Add only approved requiredness, publication/content, and structured completion-criteria representation. | Modify; no duplicate `lessons` or `lesson_resources` table by default. Current single file/URL fields limit locator cardinality; add a child resource table only if content owners require multiple resources per Lesson. |
| Lesson progress | `material_progress` links one Material to `module_progress`; completion timestamp is server row presence | Reuse as canonical Lesson completion; do not add a second `lesson_progress`. Align lifecycle and K-12 validation with `module_progress` transaction. | Modify API/service; K-41 evidence/criteria must be defined before publication; no client completion flag. |
| Roadmap | `roadmaps` and `roadmap_items` tied to enrollment/class/module; order is persisted; current helper can reorder by priority | Reuse. For Program enrollments, copy `modules.position` per K-16; do not change legacy ordering behavior. | Modify new Program path only; require enrollment selector when user has multiple active Programs. |
| Quiz | `quizzes` one per Module; question/options tables; one correct option guard | Reuse for module quizzes. Map each of the five JSON quizzes to its corresponding Module only after content approval. | Modify quiz seed/content and pass value to 75; no new `stage_quizzes`, `questions`, or `options`. Add explanation content support if absent. |
| Quiz attempts | `quiz_attempts` and `quiz_attempt_answers` persist status, score, chosen option, correctness and order; generated `open_key` allows one in-progress attempt per module progress | Reuse. Server creates/resumes, randomizes and persists attempt order; unlimited finished attempts, preserve best pass; feedback after any committed submit per latest K-31. | New API/service required. Do not conflate Skill Assessment attempts. |
| Final Project | `projects` one per Module; versioned rubrics; `project_progress`, `submissions`, `reviews`, `review_assignments` exist | Reuse the Module 05 project lifecycle. Program 01 project is “Responsive Website”; no second project domain or milestone model. | K-40 final approval gate. Integrate existing states, Gate A, reviewer, rubric, revisions and artifacts. |
| Program review | No program-review table; `satisfaction_surveys` is one survey per enrollment with optional comment | Add `program_reviews` because survey semantics cannot enforce required >=10-character public review and one review per user+Program across re-enrollment. | New table; owner policy explicitly requires one review per user/Program. |
| Certificate | `certificates` stores enrollment, holder/class/mentor snapshots, issue/revocation/version lifecycle, one active issue per enrollment | Reuse and extend snapshots/uniqueness to one currently issued certificate per user+Program while keeping the source enrollment. Preserve legacy certificates and replacement/revocation history. | Modify; requires a consistent, FK-validated user/Program identity available to the certificate key. |
| Identity | `users`, `profiles.full_name` exist | Reuse. Session supplies user ID; name is copied to immutable certificate snapshot at claim. | Retain. |

### Why Material is the canonical Lesson

Creating both `lessons` and `materials` would duplicate ordered instructional content and progress ownership: existing `material_progress` already points to `materials` through `module_progress`. Reusing `materials` has the lowest migration and compatibility cost, but its current fields do **not** satisfy K-41, explicit requiredness, all editorial lifecycle needs, or a richer multi-resource model. Those gaps must be solved by approved additive fields/constraints or a narrowly scoped criteria/resource child, not by silently claiming that today's schema is ready. If the owner requires a Lesson to contain several independently progress-tracked resources, reconsider a separate Lesson parent after comparing learner workflow and migration impact.

## 3. Enrollment, version pinning, and uniqueness

Recommended canonical chain:

```text
Career Path 1 ── N Program 1 ── N Curriculum Version 1 ── N Module 1 ── N Material (Lesson)
                                               │ 1
                                               └── 0..1 Class while DRAFT; exactly 1 valid Class when PUBLISHED
User 1 ── N Enrollment ── 1 Class ── 1 Curriculum Version
```

Keep `enrollments.class_id` as the delivery/version anchor because roadmaps, module progress, project progress, submissions, and current APIs already bind through Class. A stable Program reference is derivable through Class → Curriculum Version → Program. However, the new rule “one active enrollment per user+Program” cannot be enforced by a generated unique key that only sees `user_id` and `class_id`; a generated column cannot join related rows.

**Recommended integrity option:** add a constrained `program_id` key to the enrollment uniqueness path (and to Class if needed), with composite candidate keys/FKs proving it matches `class_id` → version → Program. Generate the nullable active key from `(user_id, program_id)` for ACTIVE rows. Retain `class_id` as the immutable delivery anchor and preserve `(user_id, class_id, attempt_no)` history from K-06. This is denormalized data, but the FK proof plus unique guard makes the product rule enforceable at the database boundary and efficient to query. An alternative is a separate active-slot table locked transactionally; it avoids repeated Program ID but creates another lifecycle row and more failure/recovery states. Do not choose the active-slot approach without evidence it is necessary.

Keep legacy Career Path enrollment semantics isolated. The existing global `active_user_key` is incompatible with multi-Program enrollment; replace it only for the Program model after all enrollment consumers, fixtures, schema contract, skill-gap behavior, and legacy route compatibility are mapped. The previous global rule is superseded only for Program enrollment. Existing Career Path-only calls cannot silently select a Program when multiple published choices exist; preserve a compatibility period and return a clear selection-required conflict when resolution is ambiguous. Same-user/same-Program active requests are idempotent and return that enrollment even if its pinned version is archived (K-33); another active Program does not block enrollment. Re-enrollment follows K-06, preserves prior rows, and pins the latest published version/Class without moving old progress.

## 4. Conceptual data dictionary and constraints

All physical names/types below are proposals for later schema review, not DDL.

| Table | Key fields / relationships | Required integrity and indexes |
| --- | --- | --- |
| `programs` (new) | `id` PK; `career_path_id` FK; stable `slug`, `title`, optional description | Unique normalized slug; index `(career_path_id, id)`; no catalog visibility until valid published version exists. |
| `curriculum_versions` (new) | `id` PK; `program_id` FK; positive `version_no`; status; published/title snapshot fields | Unique `(program_id, version_no)`; generated unique published key per Program; restrict deletion when referenced. |
| `classes` (existing, modify) | existing mentor/status/path fields; unique nullable `curriculum_version_id`; optionally constrained `program_id` for composite ownership | One version per class and at most one class per version; publication requires exact valid version/Class pair; preserve moderation/owner FKs. |
| Class author/moderation (new/modify) | author and separate mentor recommendation/Admin approval stages | Existing `classes` has owner mentor but no author; `class_moderations` has one reviewer decision only. K-27–K-29 need separate actor/time/decision records and role separation; exact table shape remains physical design. |
| `modules` (existing, modify) | PK `id`; `curriculum_version_id`; `primary_skill_id`; title/summary/position | Unique `(curriculum_version_id, position)`; composite FK version/path/skill; remove active-skill uniqueness that blocks repeat skills after consumer audit. |
| `materials` (existing, modify) | `id`, `module_id`, type/title/content, current file/URL locator, position; required/editorial/criteria fields to be designed | Unique ordered position per Module; criteria structurally validated before publication; source and content immutable after version publish; no invented completion evidence. |
| `module_progress` (existing) | enrollment/class/module state and timestamps | Unique enrollment+module; composite FKs prove Module belongs to enrollment's pinned version/class; state server-derived. |
| `material_progress` (existing) | `(module_progress_id, material_id)`, `module_id`, `completed_at` | Existing composite FKs prove progress and Material belong to same Module. Server creates row only after criteria pass. |
| `lesson_reflections` (new) | `enrollment_id`, `material_id`, text and timestamps | K-13 requires one current plain-text reflection per enrollment/Lesson, editable while ACTIVE and read-only after terminal state. Add a dedicated table or reviewed equivalent; unique `(enrollment_id, material_id)` plus ownership/version FKs. |
| `roadmaps`, `roadmap_items` (existing) | enrollment/class, ordered Module rows | Preserve composite integrity; one item per Module and unique position per roadmap; Program ordering matches Module position per K-16. |
| `quizzes`, `quiz_questions`, `quiz_question_options` (existing) | One quiz per Module; correct option guarded per question | Add/approve explanation and question-order representation; content tied to immutable version; pass threshold data-controlled and pilot is 75. |
| `quiz_attempts`, `quiz_attempt_answers` (existing) | module progress + quiz, status/score/order; selected option/correctness | One open attempt per module progress; unique answer per attempt/question and position; preserve all attempts; attempt submit is atomic. |
| `projects`, `rubrics`, `rubric_criteria` (existing) | One project per Module; rubric versions and weighted criteria | Preserve immutable rubric snapshot used by each submission; do not add Project 02–10 data/spec without approval. |
| `project_progress`, `submissions`, `review_assignments`, `reviews`, `review_scores` (existing) | Module progress to project; attempts, artifacts, reviewer, rubric outcomes | Preserve K-20–K-24 and K-35–K-42; unique open submission, sequence under lock, admin never reviewer, APPROVED is final gate. |
| `program_reviews` (new) | PK; `user_id`, `program_id`, `enrollment_id`, rating, trimmed review, timestamps | Unique `(user_id, program_id)` across re-enrollment; FK links review to owner and source enrollment; rating 1–5, review 10+ chars. Define update policy before implementation. |
| `certificates` (existing, modify) | Existing enrollment FK and snapshots; add/derive validated user+Program key and program/version/title snapshot | One issued certificate per `(user_id, program_id)` across re-enrollment; retain unique code, revocation/correction versions, and issued history. Use composite FKs to prove key matches enrollment; enforce user-program issued slot with generated unique key or equivalent. |
| `profiles` (existing) | `user_id`, `full_name` | Name is only default; confirmed name stored on certificate, not dynamically re-read after issue. |

Use RESTRICT/history-preserving deletion for published curriculum and learner records. Prefer archive/version transitions; never cascade away enrollment, attempt, project review, program review, or certificate history. Index learner reads by `(user_id,status)`, `(program_id,status)`, `(enrollment_id,module_id)`, and content parent/position. Verify every index against actual query plans in a later implementation phase.

## 5. Progress, transactions, and concurrency

- Learning Progress for Program 01 = `(completed required Materials + passed required Module quizzes) / 30`, equally weighted. Certificate Progress = `(completed Materials + passed quizzes + (project APPROVED ? 1 : 0)) / 31`. Round-half-up to two decimals. `learning_progress=100%` does not mark the Program COMPLETED while project is pending/REVISION.
- Sequential Lesson unlock is K-14: Lesson N opens after N-1 is COMPLETED for ACTIVE enrollment. Sequential Module unlock is K-16/K-15: Module N+1 opens after Module N completion. Module completion aggregates required Lessons and required learning evaluations; Module 05 additionally feeds Final Project gates per K-35/K-40. All are server-derived; no `is_locked` column or localStorage authority.
- **Enrollment transaction:** lock the user's row then Program row using consistent ordering; resolve/revalidate the published version/Class; return same-Program ACTIVE enrollment if present; otherwise permit additional Program enrollment; allocate `attempt_no` under K-06 and insert enrollment + roadmap + roadmap items + module-progress rows. Database unique keys are final race guards.
- **Quiz submit transaction:** lock owned active attempt, validate complete question/option coverage, compute score server-side, persist answers/status/score, commit, then construct full feedback. On rollback/error return no answer key. Preserve previous pass and best result while retaining all attempts.
- **Project review transaction:** preserve current submission/project/review state transitions and reviewer assignment. Final APPROVED transition updates project progress and derives Module/Program completion only after all learning gates are checked.
- **Certificate claim transaction:** recheck ownership, all required learning components, project APPROVED, and unique user+Program claim; create required Program review and certificate snapshot together. A duplicate request returns the existing claim. Generate/regenerate PDF after commit from immutable data.
- **Publication transaction:** lock Program, validate immutable curriculum criteria and class moderation, archive previous published version first, publish new version and its paired Class atomically. Any failure leaves old published pair intact (K-32/K-34).

## 6. ERD (logical)

```mermaid
erDiagram
  CAREER_PATHS ||--o{ PROGRAMS : groups
  PROGRAMS ||--o{ CURRICULUM_VERSIONS : versions
  CURRICULUM_VERSIONS ||--o{ MODULES : owns
  CURRICULUM_VERSIONS ||--o| CLASSES : delivered_as
  MODULES ||--o{ MATERIALS : contains_lessons
  MODULES ||--o| QUIZZES : assesses
  QUIZZES ||--|{ QUIZ_QUESTIONS : contains
  QUIZ_QUESTIONS ||--|{ QUIZ_QUESTION_OPTIONS : offers
  USERS ||--o{ ENROLLMENTS : participates
  CLASSES ||--o{ ENROLLMENTS : pins_version
  ENROLLMENTS ||--o{ ROADMAPS : maps
  ENROLLMENTS ||--o{ MODULE_PROGRESS : tracks
  MODULE_PROGRESS ||--o{ MATERIAL_PROGRESS : tracks_lessons
  MATERIALS ||--o{ MATERIAL_PROGRESS : completed_as
  ENROLLMENTS ||--o{ LESSON_REFLECTIONS : writes
  MATERIALS ||--o{ LESSON_REFLECTIONS : reflects_on
  MODULE_PROGRESS ||--o{ QUIZ_ATTEMPTS : attempts
  QUIZZES ||--o{ QUIZ_ATTEMPTS : attempted
  QUIZ_ATTEMPTS ||--o{ QUIZ_ATTEMPT_ANSWERS : records
  MODULES ||--o| PROJECTS : defines_final_project
  PROJECTS ||--o{ PROJECT_PROGRESS : learner_state
  PROJECT_PROGRESS ||--o{ SUBMISSIONS : receives
  SUBMISSIONS ||--o{ REVIEW_ASSIGNMENTS : assigned
  SUBMISSIONS ||--o{ REVIEWS : reviewed
  ENROLLMENTS ||--o{ CERTIFICATES : provenance
  USERS ||--o{ PROGRAM_REVIEWS : writes
  PROGRAMS ||--o{ PROGRAM_REVIEWS : receives
  ENROLLMENTS ||--o{ PROGRAM_REVIEWS : earned_from
```

`STAGE` is the UI label for `MODULE`; `LESSON` is the UI label for `MATERIAL`. The ERD omits composite FK columns for readability. Add them in the physical design where they prove path/version/enrollment ownership.

## 7. Migration compatibility and data preservation

1. Reconcile migrations, current schema contract, latest target contract, database audit snapshot, and consumers. Do not mistake modified target-contract files for applied migrations/live DB state.
2. Map every existing `class_id`/`module_id` consumer before adding Program/version ownership. Keep migrations 0001–0008 unchanged; do not run or edit the existing 0009 draft.
3. Design additive expand/backfill/contract migration only after owner-reviewed immutable-ID mapping. Use nullable expand columns where required; backfill only deterministic data; quarantine ambiguous/orphan rows; no auto-select latest version and no guessed curriculum.
4. Preserve old enrollments, roadmaps, progress, certificates and project history. Existing certificates without Program identity remain legacy and are not assigned a Program by guesswork.
5. Update schema contract, fixtures, unique-key verifiers, all route/service joins and rollback/recovery docs in the same future implementation package.
6. Before release, test populated and concurrent scenarios in a disposable MySQL 8.4-compatible database, including multi-active Programs, same-Program duplicate races, rollover, certificate uniqueness across re-enrollment, and legacy Career Path routes.

## 8. Risks and unresolved physical choices

Recommended structure is coherent with K-39 and reduces duplicate domains, but it is not implementation-ready. The constrained redundant `program_id` needed for active enrollment/certificate uniqueness, exact enrollment key scope versus K-06, compatibility of changing `modules.class_id`, resource cardinality, explanation storage, criteria representation under K-41, public participant-count policy, review edit policy, and certificate version/reissue behavior need schema/owner review. Current dev data is empty; no populated-data backfill behavior is proven. These are explicit Phase 03 gates, not permission to author or run DDL now.

## Architecture decision cross-reference

See [07_ARCHITECTURE_DECISION_MATRIX.md](./07_ARCHITECTURE_DECISION_MATRIX.md), decision IDs A-01 through A-13, for the cross-document trade-offs, unresolved approvals, evidence limits, and requirement traceability. This document remains a planning proposal; open product decisions are not approved by this cross-reference.

