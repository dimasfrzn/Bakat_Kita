# E-Learning Curriculum Database Design Proposal

- **Status:** proposal for review; no implementation authorization.
- **Scope:** documentation only. No DDL, migration, seed, data, API, code, or configuration was changed.
- **Decision source:** `DECISION_LOG.md` (K-01–K-42).

**Technical fact source:** `AUDIT_TAHAP_5_REPORT.md`, migrations `0001`–`0008`, schema contract, repository, and the read-only `bakatkita_dev` audit.

## 1. Recommendation and design boundaries

Adopt **Alternative A: stable Program identity + immutable curriculum version + Class delivery**. A published version is immutable. A class references one version; enrollment and its roadmap, lesson progress, reflections, quiz attempts, submissions, and related history remain bound to that original class/version. Do not move or merge learner state across versions. At most one version per Program may be `PUBLISHED`. Publish a replacement version and its class as one atomic operation: the new version starts `DRAFT`, the new class has passed moderation and publication validation but is not `PUBLISHED`, and the transaction locks the Program row, archives the old published version first, publishes the new version, then publishes its class. Commit only if all steps succeed; otherwise roll back the whole transaction. Enrollment takes the same Program-row lock in a consistent lock order so it cannot read a publication transition. The unique published-version-per-Program constraint and unique published-class-per-version constraint have different scopes and remain complementary. **(K-01, K-02, K-08, K-32–K-34)**

Preserve Career Path and `path_skills` relationships, current module `primary_skill_id`, assessment prerequisite, and one global ACTIVE enrollment. The final planning target of 20/15/15 Modules across Career Paths exceeds the audited 6/5/5 `path_skills` counts, so primary skills may repeat; this target does not add a uniqueness or total-count constraint. It is not current module data. Early access remains free. **(K-02, K-05, K-06, K-11)**

Use version-bound lessons and resources, progress and plain-text reflections scoped to the owning enrollment, and the existing project, quiz, submission and review model where compatible. Target counts and provisional values must be read from approved data/configuration; they are not schema constraints or code constants. **(K-02, K-12–K-25)**

## 2. Existing schema: migration, contract, and audited database

The Tahap 5 audit checked schema metadata and application behavior in MySQL 8.4.3 database `bakatkita_dev`. It found three active Career Paths, 16 `path_skills` relations (6/5/5), and zero rows in all inspected e-learning transaction/content tables. This does **not** mean Career Path or skill data is empty. The schema verifier reported 53 domain tables, 90 FK, 64 unique constraints, 16 generated columns, 12 CHECK constraints, and “Skema sesuai kontrak.” The 54th physical table is the migration ledger, excluded by the verifier. **(K-01–K-32; audit fact)**

| Entity | `[migration]` | `[contract]` | `[DB aktual]` |
|---|---|---|---|
| `career_paths`, `path_skills` | `0002_domain_b_karier_skill.sql`: path/skill keys and FK; `path_skills` PK `(career_path_id,skill_id)`. | Matches the migration. | 3 active paths and 16 relations, distributed 6/5/5; not empty. |
| `classes` | `0003_domain_d_kelas_konten.sql`: PK `id`; `career_path_id`, required `owner_mentor_id`; statuses `DRAFT`, `PENDING_MODERATION`, `PUBLISHED`, `REJECTED`, `ARCHIVED`; `published_at`; generated `published_path_key`; `uqg_classes_1`; FK `fk_classes_1`, `fk_classes_2`. No class author column. | Matches migration, including generated expression, unique and FK. | Schema matches; 0 classes. |
| `class_moderations` | `0003`: `decision` `PENDING`/`APPROVED`/`REJECTED`, `notes`, `class_id`, `reviewed_by`, `requested_at`, `decided_at`; one open moderation per class via `uqg_class_moderations_1`; reviewer FK to `users`. | Matches migration. | Schema matches; 0 records. One admin moderation record cannot represent both mentor recommendation and Admin approval. |
| `modules` | `0003`: `class_id`, `career_path_id`, `primary_skill_id`, `position`, `is_active`; generated `active_skill_key`; `uqg_modules_1(class_id,active_skill_key)`; composite class/path and path/skill FKs. | Matches migration. | Schema matches; 0 modules. |
| `materials` | `0003`: module, optional file, type, title, content/URL and position. No lesson parent. | Matches migration. | Schema matches; 0 rows. |
| `enrollments` | `0004_domain_c_journey_peserta.sql`: status `ACTIVE`/`COMPLETED`/`ARCHIVED`; `user_id`, `class_id`, enrollment/completion timestamps; unique `uq_enrollments_1(user_id,class_id)`, candidate `uq_enrollments_2(id,class_id)`, generated `active_user_key` and `uqg_enrollments_1`. No archive metadata columns. | Matches migration. | Schema matches; 0 enrollments. |
| `roadmaps`, `roadmap_items` | `0004`: roadmap linked to enrollment/class; items linked to module/class; unique module and position per roadmap. | Matches migration. | Schema matches; 0 rows. |
| `module_progress`, `material_progress` | `0005_domain_e_progres_review.sql`: module progress per `(enrollment_id,module_id)`, class integrity FK, status and mastery; material progress keyed to module progress/material. | Matches migration. | Schema matches; 0 rows. No lesson progress exists. |
| `projects`, `rubrics`, `rubric_criteria` | `0003`: one project per module; versioned rubric with one current per project; criteria have name, description, weight and position. | Matches migration. | Schema matches; 0 rows. |
| `project_progress` | `0005`: one per module progress; project/module FK; status `LOCKED`/`AVAILABLE`/`SUBMITTED`/`IN_REVIEW`/`REVISION_REQUESTED`/`APPROVED`/`REVISION_LIMIT`; `current_attempt_no TINYINT UNSIGNED`, `max_attempts TINYINT UNSIGNED NOT NULL DEFAULT 4`; CHECK `current_attempt_no <= max_attempts`. | Matches migration and check. | Schema matches; 0 rows. Target design changes these fields per K-42; no schema was changed. |
| `submissions` | `0005`: `attempt_no TINYINT UNSIGNED`, `status` `SUBMITTED`/`IN_REVIEW`/`REVIEWED`, progress/project/rubric/file references, `link_url`, `note`, `submitted_at DATETIME`, generated `open_progress_key`; unique `(project_progress_id,attempt_no)` and unique open key; `idx_submissions_sla(status,submitted_at)`; composite FKs to progress and rubric/project. | Matches migration. | Schema matches; 0 submissions. No auto-numbering service/API found. Target type is `BIGINT UNSIGNED` per K-42; migrations remain unchanged. |
| `review_assignments` | `0005`: status `ACTIVE`/`COMPLETED`/`REASSIGNED`; submission, mentor, assigner, `assigned_at`, `due_at`, `completed_at`; generated active key and one active assignment per submission. | Matches migration and FK to `mentor_profiles`. | Schema matches; 0 assignments. `REASSIGNED` is an existing closing status. |
| `reviews`, `review_scores` | `0005`: `reviews.status` `DRAFT`/`FINAL`/`SUPERSEDED`, distinct `verdict` `APPROVED`/`REVISION`, score, feedback, `reviewed_at`, `superseded_at`, `superseded_by`; one non-superseded review per submission. Scores FK to review and rubric criterion. | Matches migration, generated key, check and FK. | Schema matches; 0 reviews/scores. No check was found that prevents FINAL becoming SUPERSEDED. |
| `quizzes`, questions/options | `0003`: one quiz per module, `pass_percent`, `questions_per_attempt`, optional time limit; options store `is_correct`, `correct_key` and one-correct-option unique guard. | Matches migration. | Schema matches; quiz/question/option tables have 0 rows. |
| `quiz_attempts`, `quiz_attempt_answers` | `0005`: attempt status, progress/module/quiz, pass and question settings, timestamps, score, timeout; generated `open_key` unique while `IN_PROGRESS`; answers store question order, selected option and `is_correct`; composite FKs. | Matches migration. | Schema matches; 0 attempts/answers. No quiz module API/service found. |
| `learning_programs`, `curriculum_versions`, `lessons`, `lesson_resources`, `lesson_progress`, `lesson_reflections` | Not defined in migrations `0001`–`0008`. | Not defined in current contract. | Not found in the audited database. These are proposed entities only. |
| Class author identity; enrollment archive metadata | No class author field or `enrollments.archived_at`, `archived_by`, `archive_reason` in current migration. | Not present in contract. | Not present in DB. `status_history` is generic and is not the source of truth for archive metadata. |

Except for the explicit absence/current-data facts above, the named schema objects align across the migration, contract and audited DB. No schema mismatch was reported by the verifier. The full details and query scope are in `AUDIT_TAHAP_5_REPORT.md`.

## 3. Program and curriculum versions (K-01, K-02, K-08, K-32–K-34)

### `learning_programs` — stable identity

- Proposed PK `id`; FK `career_path_id` to `career_paths.id`; stable unique Program identifier/slug.
- Keep Program identity separate from a version and class. Do not infer a database Program record from the frontend catalog alone.
- Keep Career Path identity and its `path_skills` mappings intact. The version/class relationships must use composite candidate keys/FKs to prevent a Program, version, class and path from disagreeing.

### `curriculum_versions` — immutable release

- Proposed PK `id`; FK to Program with Career Path context; unique version identity per Program.
- Published content and structure are immutable. A correction is a new version. An archived version stays available to its existing enrollments, but cannot be used for new enrollment. **(K-01, K-10, K-30)**
- **K-32:** enforce at most one `PUBLISHED` version for a Program with a generated unique key or equivalent concurrency-safe constraint tested on MySQL 8.4. This is separate from the class constraint below.
- A DRAFT version may exist without a Class. Before publication it must have exactly one valid paired Class; target `classes.curriculum_version_id` is unique, making each Class belong to one version and each published version pair with one Class. Publication remains atomic with that Class (K-39).
- **K-34 atomic publication:** before the transaction, the new version must be `DRAFT`; its class must have met all moderation and publication validation requirements while remaining non-`PUBLISHED`. Validate actor authorization and eligibility. Start one transaction, lock the related Program row, revalidate the transition against the locked state, archive the old `PUBLISHED` version first if present, publish the new version, publish its linked class, then commit. Any failure rolls back all steps. There is no separate operation that publishes the class alone. The schema status names remain those defined by the eventual approved schema; this proposal adds no `READY` or `APPROVED` enum. **(K-27, K-29, K-32, K-34)**
- Publication validation includes K-41: verify all required lessons in the version have defined, structurally valid completion criteria that the server can validate. If any fail, reject publication and retain `DRAFT`. This gate is a validation requirement; it does not prescribe a new database status or column. Program 01's 25 titles do not establish publication readiness. **(K-41)**
- Enrollment uses the same Program-row lock and consistent lock order as publication. It must read the version/class pair only after obtaining the lock, so it cannot observe the pair mid-transition. The unique version-per-Program and class-per-version constraints remain final integrity guards; conflicts map to controlled API errors. **(K-32, K-34)**

### `classes` — delivery context

- Proposed `curriculum_version_id` and composite FK that proves class path equals the version Program path. Preserve the required real `owner_mentor_id` and existing class lifecycle. **(K-01, K-27)**
- Replace current unique PUBLISHED-per-Career-Path `published_path_key` with unique PUBLISHED class per `curriculum_version_id`. This permits multiple Program offerings on one path.
- Keep a distinct unique constraint for one class PUBLISHED per version. It does **not** enforce one version PUBLISHED per Program; both constraints are needed and have different scopes. Both are checked in addition to the atomic publication transaction. **(K-32, K-34)**
- Backfill needs an explicit mapping for historical class/enrollment records before making the new version FK required; do not infer mappings.

### `modules` ownership and skill integrity (K-02, K-39)

- Modules belong to `curriculum_version_id`, not directly to Class. Replace generated `active_skill_key` uniqueness with active unique `(curriculum_version_id, position)` (using a conditional/generated-key equivalent compatible with MySQL 8.4).
- Preserve `primary_skill_id`, Career Path consistency through the owning Program/version, and the FK to `path_skills`. Multiple modules may reuse a path skill.
- Rationale: audited `path_skills` counts are 6/5/5; the final planning baseline is 3 Career Paths and 10 Programs with a 4/3/3 Program allocation. At five target Modules per Program, this yields 20/15/15 Modules by Career Path. These are planning totals, not actual module rows, database constraints, or code constants. The historical Phase 2 target of 48 Modules (16 per Career Path) has been superseded by K-02 and remains only in unmodified historical sources. **(K-02)**
- Impact from the audit: `app/api/enrollments/route.js` fetches active modules and orders them; `/api/skill-gaps` and dashboard calculations use `primary_skill_id`. Tests in `bakatkita-db/tests/db/violations.data.js` refer to D08 (`active_skill_key`) and D27 (`published_path_key`). `schema-contract.json`, `verify-schema.js`, and fixtures must be revised together during an approved implementation. Do not modify historical migrations `0001`–`0008`.

## 4. Lessons, resources, progress, and reflections (K-04, K-10, K-12–K-15, K-30)

### `lessons` and `lesson_resources`

- A lesson belongs to a Module, and a Module belongs to one `curriculum_version_id`; lesson content is not directly owned by Class. Preserve lesson order under its module and store only approved content/completion criteria from the versioned specification. The module-to-version FK provides curriculum ownership.
- Modules and lessons in a Program follow their declared linear `position`; this is the sequencing rule, not a publication-validation rule. **(K-04, K-14, K-16)**
- Lesson completion criteria are per-lesson, structured, and server-validated when determining lesson completion. Until criteria are approved, client progress accepts `START` only. Separately, publication validation must confirm every required lesson in the Curriculum Version has valid, server-verifiable completion criteria; otherwise publication is rejected and the version remains `DRAFT`. This applies to every Program and is a publication workflow rule, not a new lesson status or schema column. Titles and ordering alone are insufficient; do not invent criteria. **(K-03, K-12, K-41)**
- Resources are linked to a lesson. Return only published resources from a PUBLISHED or ARCHIVED version and the participant's enrolled version. Validate file/URL authorization server-side. **(K-30)**
- Don't create resource, media, completion, or lesson content data without an approved source.

### `lesson_progress` and `lesson_reflections` — mandatory composite integrity

Progress, reflection, module-progress, and roadmap records must bind the participant enrollment to the same Curriculum Version as their Module/Lesson. Proposed integrity keys retain `class_id` as the enrollment delivery context and add `curriculum_version_id` to the relevant child rows:

1. `(enrollment_id,class_id)` -> `enrollments(id,class_id)`; the current enrollment candidate key already exists.
2. `(class_id,curriculum_version_id)` -> a unique candidate key on `classes`; this ensures the context Class is paired to that version.
3. `(module_id,curriculum_version_id)` -> a candidate key on `modules`; lesson rows reference their module and do not carry a Class ownership FK.
4. Lesson progress/reflections reference the owning lesson/module, while module progress and roadmap items use the same module/version context. Preserve unique `(enrollment_id,lesson_id)` for progress/reflection and `(enrollment_id,module_id)` for module progress.

These target relationships prevent an enrollment in Program 01 from using Module/Lesson content from Program 02 while keeping content owned by the immutable version. Apply the same rule across all progress and roadmap child tables, not only lesson progress/reflections. Exact key names/types belong in a separately reviewed migration design. Service/API must also validate authenticated owner and relationships on every operation. **(K-12–K-14, K-39)**

### `lesson_progress` (K-12, K-14, K-15)

- One current row per `(enrollment_id,lesson_id)`; server-owned status and required timestamps/evidence come from the approved completion policy. Do not store client-authoritative completion or watch percentage.
- Until a lesson's structured criteria are approved, the API accepts `START` only. For ACTIVE enrollments lessons unlock sequentially; completion of N unlocks N+1. `is_locked` is not needed; compute access on each request.
- COMPLETED/ARCHIVED enrollments may read without order limits and cannot mutate progress. Reopening a completed lesson is available only while ACTIVE. Archived class/version does not remove historical enrollment access. **(K-10, K-14, K-30)**
- Module completion is derived by one server authority only after all its lessons are COMPLETED and all required evaluations are satisfied. Update lesson and module progress in the same transaction when completing the last required lesson or approving the project. No client endpoint may set module `COMPLETED`. **(K-15)**

### `lesson_reflections` (K-13)

- Exactly one active response per `(enrollment_id,lesson_id)`; upsert the same row, no revision-history table for the pilot.
- Plain text only, no score, no HTML rendering. A participant may begin/edit after `START`; edits during ACTIVE replace the current answer and do not revoke prior lesson completion. `created_at`/`updated_at` are retained.
- Enforce length after trimming from configuration. **20–2,000 characters are initial values only**, not constants or final policy; do not hardcode them.
- COMPLETED and ARCHIVED are read-only. Only the enrollment owner can read. Mentor access is not included in the pilot.

## 5. Enrollment and archive (K-05–K-10)

- Keep `active_user_key` to enforce one global ACTIVE enrollment per user. Keep candidate `(id,class_id)` for child composite FKs. **(K-05)**
- Add `attempt_no INT UNSIGNED NOT NULL` with a positive-value guard and replace unique `(user_id,class_id)` with `UNIQUE(user_id,class_id,attempt_no)`. Allocate the next number server-side in one transaction, using `SELECT ... FOR UPDATE` on the user row before computing it and inserting. Unique key is the final race guard; duplicate conflicts return a controlled 409, while allocation/overflow failures roll back with a controlled error without wraparound or partial state. Backfill only after deterministic data preflight. `MAX+1` without the lock is not sufficient. This is distinct from K-42 Submission attempts (`BIGINT UNSIGNED`). **(K-06)**
- If the participant has an ACTIVE enrollment on the requested Program, return it with `existing: true` even when its bound class and curriculum version are now `ARCHIVED`. Do not create an enrollment or move the existing one to the current version automatically. This same-Program check occurs before resolving a version/class for a new enrollment. A participant must complete or archive the active enrollment before enrolling in a newer version. **(K-07, K-33)**
- If no ACTIVE enrollment exists on the requested Program but one exists on another Program, return `409 ACTIVE_ENROLLMENT_EXISTS`; never return the other Program's enrollment as success. This preserves one global ACTIVE enrollment. **(K-05, K-07, K-33)**
- After the earlier enrollment is `COMPLETED` or `ARCHIVED`, create a new attempt against the latest version and class that are both `PUBLISHED`, after the existing assessment prerequisite. Keep attempt numbering and the unique race guard from K-06. New enrollment gets new roadmap, lesson progress and reflections; quiz attempts, submissions and all other history stay on the old enrollment/class/version. Do not copy, move or merge progress. `hasNewerVersion` may be exposed as optional information only; it is neither required schema nor business logic. **(K-06, K-08, K-10, K-30, K-32, K-33)**
- Add `archived_at`, `archived_by` FK to `users`, and `archive_reason VARCHAR(500)`; add CHECK requiring all three only when status is ARCHIVED. Admin and participant self-archive both require a trimmed, nonblank reason of at most 500 characters; trim before storage and reject blank or overlength values. Update enrollment status and archive fields atomically. ARCHIVED is final; preserve prior progress/roadmap/reflections read-only. `status_history` may supplement this but is not the archive source of truth. The 500-character maximum was approved by the Project Owner in Sprint 5B-C. **(K-09, K-10)**

## 6. Final Project, submission, and review (K-18–K-26, K-35–K-40)

Keep existing `projects`, rubrics, rubric criteria, `project_progress`, `submissions`, `review_assignments`, `reviews`, and `review_scores`; no new submission/review/quiz-attempt tables are needed for these decisions. Final Project belongs to Module 05, and mentor review occurs after submission. **(K-18, K-35)**

### Attempts and open submission integrity (K-20–K-23, K-42)

- Target `project_progress.current_attempt_no` and `submissions.attempt_no` as `BIGINT UNSIGNED`. Make `project_progress.max_attempts` nullable with no default of 4; `NULL` means unlimited business attempts, while a numeric value is checked by the server. This is a future schema design requirement; current migration columns remain as audited and migrations `0001`–`0008` are immutable. **(K-20, K-42)**
- Preserve unique `(project_progress_id,attempt_no)` and the open-submission generated unique guard. Allocate the attempt server-side by locking the relevant `project_progress` row, incrementing its counter and inserting the submission in the same transaction. Do not rely on `MAX+1`. Keep numbers monotonic: never reset, decrement or reuse an attempt number. After project `APPROVED`, no new submission is allowed; `REVISION` retains submission history and learning progress. **(K-21, K-23, K-42)**
- Handle overflow and every failed increment/insert with explicit application-level rollback of the entire submission transaction; do not assume every SQL error automatically rolls back the transaction. No wraparound, negative value or partial state is allowed. `BIGINT UNSIGNED` is finite storage capacity; unlimited describes the business rule, not infinite numeric capacity. No new submission table is required. **(K-42)**
- Preserve database names. `PASSED` (display only) maps to project `APPROVED`; `UNDER_REVIEW` (display only) maps to schema `IN_REVIEW`; display `submission_no` maps to stored `attempt_no`. Actual columns/statuses remain as audited. **(K-22)**
- Make transitions atomically: new submission → submission/project `SUBMITTED`; review starts → `IN_REVIEW`; FINAL `REVISION` → submission `REVIEWED`, project `REVISION_REQUESTED`; next submission → project `SUBMITTED`; FINAL `APPROVED` → submission `REVIEWED`, project `APPROVED`, then module-completion evaluation. Feedback is mandatory for revision. A REVIEWED submission is not reactivated. REVISION does not delete or reset completed lesson/quiz progress, and those requirements are not repeated for resubmission. **(K-23)**

### Reassignment, reviews and verdict (K-24)

- Use existing assignment status `REASSIGNED` to close the old assignment before inserting a new one; status values are `ACTIVE`, `COMPLETED`, `REASSIGNED`. Preserve the one-active-assignment generated unique guard. Reassignment is one transaction and is blocked once submission is REVIEWED.
- Admin only reassigns; Admin never evaluates. Assign the new valid `mentor_profiles` mentor. Keep submission/project status unchanged; in particular `IN_REVIEW` does not return to `SUBMITTED`. Mark the old mentor's DRAFT review `SUPERSEDED` in the same transaction.
- `reviews.status` stays `DRAFT`/`FINAL`/`SUPERSEDED`; `reviews.verdict` stays `APPROVED`/`REVISION`. Do not add a status or put `SUPERSEDED` in verdict. A FINAL review must never be superseded by this workflow. The current CHECK requires `superseded_by` when status is SUPERSEDED but does **not** prevent FINAL→SUPERSEDED; enforce the prohibition in the authorized service transaction unless a separately approved schema constraint is proposed. **(K-24)**
- The current `uqg_reviews_1` allows one non-superseded review per submission. `reviews.superseded_at` is available; `review_assignments.REASSIGNED` is available, so no new closing status is required.

### Final scoring, rubric integrity, artifact gate, and SLA (K-19, K-25–K-26, K-36–K-38)

- Passing score is 75/100, represented consistently by `approve_threshold`; 75.00 passes the total-score gate. No hardcoded threshold or automatic HTML/CSS pass. **(K-36)**
- Target `rubric_criteria` includes `weight`, `is_mandatory`, and nullable `min_score`. Enforce weight >0 and <=100, mandatory min_score 1–100, and NULL min_score for non-mandatory criteria. Require total weight exactly 100% for a rubric version, all criteria scored, and use decimal arithmetic with ROUND_HALF_UP to two places. Approval requires rounded total >=75.00 and every mandatory criterion at or above its minimum; otherwise verdict is REVISION. The proposal must preserve the rubric version and score snapshot used by each review so later rubric edits cannot change historical outcomes. Names, weights, and minima for the 10 Program rubrics remain unspecified; do not fabricate them. **(K-37)**
- Submission target CHECK requires `file_id IS NOT NULL OR link_url IS NOT NULL`. The server additionally rejects empty/whitespace values, trims links and permits only HTTP/HTTPS, verifies that `file_id` identifies a completed upload owned by the authenticated participant, and supports project-specific requirements for both artifacts. Notes remain optional and do not satisfy this gate. **(K-38)**
- **Gate A — Educational Submission Eligibility:** the educational eligibility check reads only the participant's enrollment/access, required Module 05 lesson progress, and required Module 05 learning-evaluation results (if any). It does not read `project_progress`, `submissions`, or `reviews`, and does not depend on project/review status. **(K-35)**
- **Submission Lifecycle Validation (separate from Gate A):** after educational eligibility is evaluated, the submission lifecycle check uses the existing `project_progress` row and submission history to enforce K-20–K-23: the project state must permit another submission, no submission may be open already, attempt numbering is allocated under a lock, and submission/project transitions are atomic. The audited schema provides `project_progress.status`, `current_attempt_no`, `submissions.status`, unique `(project_progress_id,attempt_no)`, the generated unique open-submission key, and FKs tying progress to enrollment/project. These are distinct persisted records and constraints, so lifecycle checks can be technically separate from the Gate A query/function without a new table or status source. The database does not itself enforce every transition (including no new submission after APPROVED); the future service must lock and validate `project_progress` in the transaction and handle constraint conflicts. Transactional behavior remains unimplemented and unverified with populated data. **(K-20–K-23, K-35)**
- SLA rule is final; duration **N=5 working days is an initial configurable value awaiting product-owner confirmation**. Calculate dynamically from `submitted_at`, converting UTC to `Asia/Jakarta`. Exclude the submission date; overdue begins 00:00 WIB on workday N+1. Monday–Friday only, no holiday calendar and no scheduler. Stop the pre-review clock when status becomes `IN_REVIEW`; `review_assignments.due_at` is not its source of truth.
- New columns use UTC consistently and explicit `UTC_TIMESTAMP()`; do not change global MySQL timezone or pool/driver defaults. Read UTC-convention DATETIME fields with a scoped helper that does not alter legacy DATETIME interpretation; API timestamps carry an explicit `Z`/offset. Existing UTC/default-time mismatch remains technical debt.
- Required future tests: Friday/Saturday/Sunday submission, exact 00:00 WIB boundary, configurable N, UTC date changing after WIB conversion, and proof the helper does not alter existing DATETIME reads or global driver behavior. **(K-25, K-26)**

### Gate B — Program completion and milestone scope (K-40)

- Do not model the historical 12 Milestones in the MVP. Final Project replaces that historical proposal; no milestone table, endpoint, or service is part of this design.
- Gate B / Program completion requires all required learning materials/lessons and learning evaluations in Modules 01–05, all other agreed Program prerequisites, and an APPROVED Final Project verdict. REVISION is not approval and does not erase/reset lesson or quiz progress; a subsequent submission remains possible under K-20. Final Project approval alone is insufficient. This completion evaluation may read project/review outcome separately from Gate A. Module and Program completion remain distinct server-derived states; exact implementation is future work. **(K-15, K-23, K-40)**
- Module Completion remains a separate server-derived state: Modules 01–04 require their own required lessons and required learning evaluations; Module 05 follows the same rule and may additionally require Final Project `APPROVED` when that is an approved Module 05 completion requirement. Do not claim project approval is universally irrelevant to Module 05, or make Gate A depend on approval. **(K-15, K-35, K-40)**

## 7. Quiz module and answer disclosure (K-17, K-31)

Reuse `quizzes`, `quiz_attempts`, and `quiz_attempt_answers`; do not add another attempt table. Existing `open_key` guards one `IN_PROGRESS` attempt through the unique `module_progress_id` (one module progress per enrollment/module and one quiz per module). Resume and unlimited retakes are service behavior; there is no cooldown for module quiz. Store randomized question order per attempt. Keep best score across attempts and do not reduce module status after pass. **(K-17)**

`is_correct`/`correct_key` are stored in quiz option data. Until the best attempt meets configured pass score, no response, error, log, or frontend metadata may contain or imply which option is correct. Failed-result explanations may explain the topic but cannot disclose the right option. Once the server verifies the best result is passing for that enrollment/quiz, result/explanation endpoints may disclose correct options and full explanations. Never put answers in lesson payloads. This applies independently of Skill Assessment, whose existing 8-question/cooldown/429 rules remain unchanged. **(K-31)**

## 8. Publication authorship and two-stage moderation (K-27–K-30)

- Store the class author (a real mentor identity); current `classes` has only `owner_mentor_id` and cannot prove who authored the draft. Keep owner assignment and author identity conceptually distinct unless implementation review proves they are the same rule. No dummy mentor.
- Store mentor recommendation separately from final Admin moderation, with actor, stage, time, decision, notes and rejection reason. Author, reviewer, and approver identities come from server session and must be distinct. If no independent mentor reviewer is available, skip that stage and record the skip; Admin performs full review and cannot be author. Rejection requires a reason. **(K-27–K-29)**
- Existing `class_moderations` has one decision/reviewer field and `classes` has no author field, so neither can record the full workflow alone. A separate stage record/table is required as a proposal; preserve `class_moderations` only for the final Admin decision if compatible. Do not assign the same user to roles in a way that violates K-28.
- Only PUBLISHED lessons/resources from PUBLISHED or ARCHIVED curriculum versions are accessible to enrolled participants; DRAFT never is. Preserve historical access by enrollment, independent of class/version publication status, subject only to the separately defined legal/licensing takedown process. **(K-10, K-30)**

## 9. Roadmap rules and technical compatibility (K-11, K-16)

For Program enrollments, copy `modules.position` into `roadmap_items.position`; unlock Module N+1 after N is COMPLETED. Do not reorder Program modules by Skill Gap priority. Keep `orderModulesByPrerequisite` and existing roadmap behavior unchanged for legacy Career Path enrollments. Add a future integration test proving Program roadmap positions equal `modules.position`. **(K-16)**

Completed module evidence from all of a participant's enrollments in the same Career Path may affect `GET /api/skill-gaps`; re-enrollment cannot reduce that evidence. Do not automatically set `is_mastered`. This differs from the current API, which orders modules by prerequisite and priority at enrollment. That current behavior is an audit fact, not the Program target rule. **(K-11, K-16)**

## 10. Alternatives and planning targets (K-02)

| Alternative | Disposition | Reason and risk |
|---|---|---|
| A. Stable Program + immutable `curriculum_versions` + Class per version | **Taken** | Separates catalog identity from release and preserves existing class-based enrollment/history. Requires new version constraints, class binding/backfill and API selection. **(K-01, K-32)** |
| B. Class is both Program and version | Not selected | Conflates stable catalog identity with release history and makes version-specific access/re-enrollment harder. |
| C. Static catalog/content files only | Not selected for enrolled production curriculum | Suitable for preview only; cannot enforce versioned enrollment, participant progress/reflections or moderation. |

The final planning baseline is 3 Career Paths, 10 Programs, 50 Modules, 250 Lessons, and 10 Final Projects. Each Program targets 5 Modules. The repository catalog allocates Programs 4/3/3 to Web Developer (Frontend; catalog label “Web Developer”), UI/UX Designer, and Data Analyst, yielding Module targets 20/15/15. The older Phase 2 baseline of 48 Modules (16 per Career Path) is historical and superseded by K-02; those documents are left unchanged. The target totals and distribution are planning data only: they are not schema constraints, required aggregate counts at publication, actual DB rows, or application constants. The audited database had no active curriculum/module records, and its 6/5/5 `path_skills` counts remain facts about the audit snapshot, not module targets. **(K-02, K-03)**

## 11. Decisions already set and remaining blockers

### Decisions already set

Version immutability and K-32 single-published-version transaction; pilot scope; enrollment identity/idempotency/attempt rules and global active limit; archive behavior; sequential lesson gating; server completion and module aggregation; reflection ownership/edit behavior; Program roadmap ordering; module quiz and answer disclosure; project lifecycle, final passing score, rubric and artifact gates, review role split; configurable SLA calculation and UTC handling; author/reviewer/approver separation; Program/version/Class/Module relations; historical access; replacement of historical Milestones; K-41 publication criteria validation; and K-42 attempt representation. See authoritative wording in `DECISION_LOG.md` K-01–K-42. These approved requirements are not evidence of implementation.

### Blockers and initial values awaiting confirmation

1. Complete approved Lesson Content Specification and server-verifiable completion criteria for all 25 Program 01 lessons; K-41 publication validation is settled, but content remains unavailable. **(K-03, K-12, K-41)**
2. Final Project briefs and Program-specific rubric names, weights, and criterion minima; approved details are missing for Programs 01–10. **(K-37, K-40)**
3. SLA N=5 workdays, reflection 20–2,000 characters, and quiz pass/question settings remain configurable initial values requiring confirmation where noted. Passing score 75/100 and attempt representation are settled. **(K-13, K-17, K-25, K-36, K-42)**
4. Verify concurrency, publication rollback, composite cross-Program FK rejection, SLA boundaries, explicit rollback/overflow handling and migration behavior with representative transaction data after implementation approval. The audit DB has no e-learning transaction rows. **(K-42)**

## 12. Scope and next gate

All new entities, columns, endpoints and workflow changes in this document remain **proposals**. Historical migrations `0001`–`0008` are not edited. Any future schema change requires an approved forward migration and coordinated update to schema contract, verifier and fixtures. No DDL or implementation is authorized by this document; wait for explicit approval.
