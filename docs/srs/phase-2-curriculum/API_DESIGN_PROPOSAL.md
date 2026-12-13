# E-Learning Curriculum API Design Proposal

**Status:** proposal only; no routes in this document are implemented by this work.
**Basis:** `DECISION_LOG.md` (K-01–K-42) and the read-only findings in `AUDIT_TAHAP_5_REPORT.md`.
**Scope:** API proposal for the curriculum pilot and compatible evolution of existing participant APIs.

## 1. Existing API and implementation facts

The repository uses App Router handlers, session identity through `requireUser()`, JSON success responses shaped as `{ success, data }` (some existing handlers add fields at the top level), and errors shaped as `{ success: false, message }`. Current handlers use 400, 401, 403, 404, 409, 429 and 500 as applicable. Stable machine-readable `code` values may be added compatibly. Do not claim the proposed routes below exist.

| Existing endpoint | Observed behavior and compatibility requirement |
|---|---|
| `GET /api/career-paths` | Lists active Career Paths and skills. Preserve existing identities and path-skill relationships. |
| `POST /api/enrollments` | Currently accepts `careerPathId`, selects a published class for that path (currently `LIMIT 1`), verifies USER/session, account and all-skill assessment prerequisites, then creates enrollment, roadmap, roadmap items and module progress in a transaction. The learning UI currently sends `careerPathId`. |
| `GET /api/roadmap` | Optional `careerPathId`; returns the authenticated participant's active roadmap, modules, skills, materials and module progress. Stored roadmap item order is used on read. |
| `GET /api/skill-gaps?careerPathId=` | Uses assessment and completed `module_progress` evidence with `modules.primary_skill_id`. Preserve existing meaning unless K-11 is implemented as an approved additive rule. |
| Skill Assessment attempt/status and nested answer/complete routes | Existing Career Path/skill membership, scoring, completion and cooldown rules. Keep separate from curriculum knowledge checks (K-17, K-31). |
| `GET` / `HEAD /api/videos/video1` | Serves a temporary video file with byte ranges. It is not mapped to an approved lesson and is not completion evidence (K-12). |

The repository has no Program catalog/detail, curriculum lesson, reflection, lesson progress, module quiz, project submission, mentor-review, or staged publication API. Existing assessment tables do not establish a quiz workflow. Existing database statuses, keys, and limitations are documented in `DATABASE_DESIGN_PROPOSAL.md`; proposed API behavior must not assume those changes already exist.

## 2. Shared authorization, response, and state rules

- Derive participant identity only from the authenticated session. Every participant read/write joins enrollment to `session.user.id`; request `userId`, `enrollmentId`, `classId`, status and completion fields never authorize access.
- Preserve `requireUser()`, USER/MENTOR/ADMIN roles and the existing JSON/error envelope. Return generic 500 errors without SQL, stack traces, private content or answer keys. Use private/no-store responses for enrollment and learner-specific state.
- Preserve Career Path and skill relationships, all-required-skill assessment prerequisites, the single global ACTIVE enrollment, and free early access. No payment flow is proposed.
- A Program has versioned curriculum. Published versions and content are immutable. Each class points to one version. Only one version per Program is PUBLISHED; publishing a replacement archives the prior version and publishes the new one atomically (K-01, K-32). Both the version and class must be PUBLISHED for new enrollment; existing learners keep access to their bound PUBLISHED or ARCHIVED version (K-30, K-32).
- Target data relationships follow Career Path → Program → Curriculum Version → Modules → Lessons, with one Class paired to a version at publication. Enrollment continues to identify its Class and therefore its bound version. Modules resolve their path skill through the owning Program/version; preserve `path_skills` integrity and allow repeated primary skills across modules (K-39).
- The final planning baseline is 3 Career Paths, 10 Programs, 50 Modules, 250 Lessons and 10 Final Projects. Five target Modules per Program and the catalog allocation of 4/3/3 Programs yield target Modules 20/15/15 across Web Developer (Frontend; catalog label “Web Developer”), UI/UX Designer, and Data Analyst. These totals do not create API count validation, enrollment rules, publication gates, or fixed response lengths (K-02).
- New content APIs return only actual published content and resources. Missing content, mentor, quiz, resource, progress or evaluation remains an explicit empty state; do not fabricate it (K-27, K-30).

## 3. Existing endpoints to retain and evolve

### 3.1 `GET /api/career-paths`

Retain current catalog and path-skill fields. Program discovery may be a separate catalog resource or an additive response field after compatibility review. Never expose drafts, participant state or quiz answer data. (K-02, K-08)

### 3.2 `POST /api/enrollments`

**Current request:** `{ "careerPathId": 1 }`.

**Proposed canonical request:** `{ "programId": 123 }`, a positive integer. Resolve the stable Program identity; reject contradictory identifiers. Slugs remain catalog URLs and are not enrollment identifiers (K-08).

Keep session and USER checks, account eligibility, assessment completion for every skill in the resolved Career Path, global one-ACTIVE-enrollment rule, and transactional creation of enrollment, roadmap, roadmap items and module progress. New roadmap items copy `modules.position`; do not use priority sorting for Programs. Legacy roadmap behavior and `orderModulesByPrerequisite` remain unchanged (K-04, K-05, K-16).

**Proposed server order and concurrency (K-05–K-08, K-32–K-34):**

1. Validate request shape and authenticated participant identity from session; require USER role.
2. Resolve the requested Program identity. A positive integer `programId` identifies the Program definitively. For legacy `careerPathId`, accept it only if exactly one currently PUBLISHED curriculum-version/class pair can be identified for that Career Path. Zero or multiple qualifying pairs return `409 PROGRAM_SELECTION_REQUIRED`; do not choose a Program arbitrarily and do not infer that a Career Path always has one Program (K-08).
3. Start the enrollment transaction. Lock the participant row first as required by K-06, then lock the resolved requested Program row, following the same Program-row lock order used by publication (K-34). For legacy resolution, revalidate the selected published pair consistently with that Program lock before proceeding. If rollover means the legacy request can no longer resolve exactly one pair, return `409 PROGRAM_SELECTION_REQUIRED`; do not fall back to looking up an enrollment by Career Path alone. The exact locking method needed to establish uniqueness across multiple candidate Programs is an implementation detail to confirm; it must preserve K-34 and must not select an arbitrary candidate.
4. Search for the participant's ACTIVE enrollment on the resolved requested Program before resolving the latest version/class for a new enrollment. If found, return that exact enrollment with `existing: true`, even when its original class or curriculum version is ARCHIVED. Do not create a new enrollment, migrate it, or merge/move its state. `hasNewerVersion` may be returned as optional information only (K-07, K-33).
5. If no ACTIVE enrollment exists on the requested Program, check whether the participant has an ACTIVE enrollment on any other Program. If so, return `409 ACTIVE_ENROLLMENT_EXISTS`; never return the other Program's enrollment as success (K-05, K-07, K-33).
6. Only when no ACTIVE enrollment exists, resolve the latest curriculum version and class for the requested Program that are both `PUBLISHED`, after acquiring the Program lock. Do not read a version/class pair during publication transition. (K-32, K-34)
7. Validate completion of assessment prerequisites for every skill in the resolved Career Path. No assessment prerequisite is bypassed for a new enrollment (K-06, K-08).
8. Create enrollment, roadmap, roadmap items and module progress in one transaction. Allocate `attempt_no` while the participant row is locked and enforce unique `(user_id, class_id, attempt_no)` as the final race guard; do not use `MAX(attempt_no)+1` without the lock. Return a controlled 409 on a conflicting concurrent operation (K-06).

For a `programId` request, Program identity is known before checking active enrollment. For a legacy `careerPathId` request, the unique currently PUBLISHED pair first resolves the Program identity; then apply the same active-enrollment rules. If that participant has an ACTIVE enrollment on the resolved Program, return it even if the enrollment's original version/class is archived (K-08, K-33). If no pair can resolve the legacy Career Path, do not search old enrollments by Career Path; the client must use an explicit `programId`.

The flow distinguishes an active enrollment in the requested Program, including an archived source version, from an active enrollment in a different Program. Once the old enrollment is COMPLETED or ARCHIVED, a new attempt uses the latest version and class that are both PUBLISHED; prior roadmap, lesson progress, reflections, quiz attempts, submissions and related history remain tied to the old class/version and read-only as required. New progress starts empty; no data is moved or merged (K-06, K-10, K-30, K-32, K-33).

Validate request shape and positive identifier (400); session/account (401); role (403); absent/inaccessible Program (404); assessment incomplete, no matching published version/class, ambiguous legacy path, active enrollment on another Program, or race conflict (409); unexpected failure (500). Do not add payment or fabricated catalog data.

### 3.3 `GET /api/roadmap`

Retain current fields and meanings for Dashboard, Roadmap, Skill Gap and Learning consumers. Add Program/version context and published lesson summaries additively. For new Program roadmap items, position is copied from `modules.position`, and module N+1 is locked until N is COMPLETED (K-16). Do not apply legacy priority reorder to new Program roadmaps or alter existing roadmaps. Any Program/version filter must be checked against the session participant's own enrollment; mismatch fails closed. Skill Gap includes completed module evidence across that user's enrollments within the same Career Path; re-enrollment cannot reduce evidence, and completion does not automatically set `is_mastered` (K-11).

## 4. Proposed catalog and publication API

The routes below are proposals; names should be aligned with local conventions during a separately approved implementation.

| Method and proposed route | Contract and authorization |
|---|---|
| `GET /api/learning-programs?careerPathId=` | Public catalog of Programs and currently available PUBLISHED versions only. Validate optional positive path ID. No enrollment/progress/reviewer data. Empty result is valid when no actual offering exists. (K-02, K-30) |
| `GET /api/learning-programs/[programId]` | Public Program metadata and published outline; omit private learner state and all unpublished content. Return 404 when unavailable. A slug may be used for catalog routing, not enrollment selection. (K-08, K-30) |
| `POST /api/classes/[classId]/mentor-review` | MENTOR session; server verifies assigned mentor, stage and version. Record decision, notes, actor and time. Mentor recommendation does not publish. Authorship and reviewer identities must be distinct when independent review is required. (K-27–K-29) |
| `POST /api/admin/classes/[classId]/moderation/decision` | ADMIN session only. Require a mentor recommendation, or a recorded skip when no independent mentor reviewer is available, plus pending final moderation. Record decision, reason, actor and time. Admin cannot be reviewer or author; Admin never reviews participant submissions. (K-24, K-28, K-29) |
| `POST /api/admin/learning-programs/[programId]/versions/[versionId]/publish` | The sole publication operation for the version and its linked class; no separate class-publish route. Validate ADMIN identity, that the new version is `DRAFT`, and that the linked class has met moderation/publication validation but is not yet `PUBLISHED`. Publication validation must verify that every required lesson has defined, structured, server-verifiable completion criteria (K-41); any missing or invalid criteria reject publication and leave the version `DRAFT`. Then in one transaction lock the Program row, revalidate, archive the old `PUBLISHED` version first if present, publish the new version, publish its linked class, and commit. Any failure rolls the entire transaction back. The K-32 unique version constraint and separate unique published class per version remain database guards. Enrollment takes the same Program lock order. (K-27, K-29, K-32, K-34, K-41) |

Mentor-review and moderation decision routes record their own stages and do not publish the class or version. Use 400 for malformed decisions/notes, 401 unauthenticated, 403 wrong role or assignment, 404 inaccessible class/version, 409 invalid stage or publication transition/constraint conflict, and 500 generic failure. A publication validation rejection must be distinguishable from runtime failures; exact error code, envelope details, and validation response shape remain API design details and are not invented here. Preserve `class_moderations` only for the stage it can represent; the observed single-stage table and class row do not currently capture author and separate mentor review. Exact writes require the proposal's schema changes and are not implemented here. No new status enum such as `READY` or `APPROVED` is assumed for classes or versions; moderation/validation prerequisites are conceptual unless and until an approved schema defines a status. **(K-28, K-29, K-32, K-34, K-41)**

## 5. Proposed lesson, progress and reflection API

### 5.1 `GET /api/learning/lessons/[lessonId]`

Require USER session. Resolve the lesson through its module, class/version and the participant's own enrollment. Return published lesson content, actual authorized resources and that enrollment's own progress/reflection state. Do not accept participant IDs. Return 404 for non-owned or non-visible resources to limit enumeration. Return 409 for a locked lesson, with title and lock state only—no lesson body, resource URLs or embedded content (K-14).

Only PUBLISHED lesson content in a PUBLISHED or ARCHIVED version is readable by a matching enrollment. A COMPLETED enrollment may read all lessons/resources in any order and its own progress/reflections. An ARCHIVED enrollment may also read its bound version; all its mutations are denied. Class/version archival does not revoke history; content must remain published and version-bound (K-10, K-30). Responses are private/no-store and never contain answer keys (K-17, K-31).

For an ACTIVE enrollment, lesson 1 is accessible and lesson N is accessible after N-1 is COMPLETED. Recompute this rule on every request; do not persist `is_locked`. A completed lesson can be reopened while enrollment is ACTIVE. Missing source content is an empty/unavailable state, not invented content (K-03, K-04, K-14).

### 5.2 `POST /api/learning/lessons/[lessonId]/progress`

The only accepted client action before lesson completion criteria are approved is `{ "action": "START" }` (K-12). Server resolves the participant's ACTIVE enrollment and exact class/version. START is idempotent, records IN_PROGRESS and is permitted only for an unlocked lesson. A locked start returns 409. Do not accept client status, completion timestamp, percent watched, score, user/enrollment IDs or `COMPLETED` action.

When per-lesson, machine-verifiable completion criteria have been approved, a completion request may submit evidence fields defined by that policy. The server validates them and transitions the lesson progress to COMPLETED; until then completion is unavailable (409 `COMPLETION_CRITERIA_UNAVAILABLE`). Never infer completion from playback, a client marker or the temporary video. Transactionally update lesson progress and derive affected module status from all lesson criteria and required evaluations; Module COMPLETED has one server authority and no client module-complete endpoint (K-12, K-15).

Use 400 invalid action/body, 401 missing session, 403 role or non-writable enrollment, 404 inaccessible lesson, 409 locked lesson/criteria unavailable/invalid transition, and 500 generic failure. Repeated starts and completion requests must be idempotent. Keep Skill Gap and mastery semantics governed by K-11.

### 5.3 `GET` and `PUT /api/learning/lessons/[lessonId]/reflection`

GET returns only the authenticated participant's current reflection for the resolved enrollment, or an explicit empty state. Permit reads for ACTIVE, COMPLETED and ARCHIVED enrollment. Never return a score or correctness fields (K-10, K-13).

PUT accepts `{ "response": "..." }`, requires the participant's own ACTIVE enrollment and a lesson already STARTED, and upserts one plain-text response per `(enrollment_id, lesson_id)`. ACTIVE participants may edit repeatedly; keep only the latest value with `created_at`/`updated_at`, no history table. Trim and validate against the initially proposed configurable 20–2,000 character bounds; these initial values remain subject to owner confirmation. Reflection is unscored and does not undo lesson completion. COMPLETED/ARCHIVED writes are denied. Owner-only access; mentor access is deferred (K-13).

Return only saved response and timestamps. Use 400 invalid/empty/out-of-bound text, 401 unauthenticated, 403 wrong role/owner or write state, 404 inaccessible lesson, 409 not started/invalid state, 500 generic. Do not use reflection as a scored quiz (K-17).

## 6. Proposed module quiz API

Quiz routes are needed only where an approved module quiz exists; none are currently implemented. Keep these separate from Career Path Skill Assessment. Proposed routes: `POST /api/learning/modules/[moduleId]/quiz-attempts` (create/resume), `GET /api/learning/quiz-attempts/[attemptId]` (resume/read), `POST /api/learning/quiz-attempts/[attemptId]/answers` (save), and `POST /api/learning/quiz-attempts/[attemptId]/complete` (server score).

- At most one IN_PROGRESS attempt per `(enrollment_id, quiz_id)`, enforced by `open_key`; a repeated start resumes it. Unlimited retakes, no cooldown. Server randomizes and persists selected question order per attempt, using the quiz's `questions_per_attempt` (K-17).
- Server verifies owner, enrollment and attempt state on every route; client cannot supply score, pass status, correct keys or `is_correct`. Use transactional attempt numbering and a unique guard against simultaneous creation. Preserve best attempt; a new attempt never erases it.
- Until the participant's best score passes, responses, failed results, errors, logs and frontend metadata must not disclose `is_correct`, `correct_key`, correct option or explanations that imply the answer. After best score passes, result/explanation may reveal them. Recheck enrollment and best-score state on every request; never disclose answers in lesson responses (K-31).
- Passing does not reduce module status. Skill Assessment remains unchanged, including its current 8-question behavior, cooldown and 429 response (K-17, K-31).

Invalid ownership/resource returns 404; invalid or closed attempt state returns 409; failed validation returns 400; existing Skill Assessment cooldown keeps 429. Do not expose answers through SQL error messages or application logs.

## 7. Proposed final project, reviews and archive API

Each Program has one planned Final Project in Module 05; Program 01 retains the documented title “Responsive Website.” Do not invent titles or briefs for Programs 02–10 (K-02, K-40). The brief is readable when Module 05 is open. Proposed participant routes: `POST /api/learning/projects/[projectId]/submissions`, `GET /api/learning/projects/[projectId]/submissions`, and `GET /api/learning/submissions/[submissionId]`. Proposed mentor routes: `POST /api/mentor/submissions/[submissionId]/review`; proposed Admin reassignment route: `POST /api/admin/submissions/[submissionId]/reassign`. These are not implemented.

**Gate A — Educational Submission Eligibility (K-35):** a dedicated eligibility check verifies the participant's enrollment/access, all required Module 05 lessons, and all required Module 05 learning evaluations (if any). It reads learning/enrollment state only; it does not read or depend on `project_progress`, `submissions`, or `reviews`, nor on project status or mentor verdict. Return an informative rejection if an educational prerequisite is missing.

**Submission Lifecycle Validation (separate from Gate A):** the POST submission operation separately validates lifecycle rules under K-20–K-23 using `project_progress` and submission history: project status permits another submission (in particular, not APPROVED), there is no open submission, and the next attempt is allocated server-side. Lock the relevant `project_progress` row, update its counter, and create the submission within the same transaction; preserve the unique attempt/open-submission guards. This check is not part of Gate A and does not treat a review as a learning prerequisite. The schema provides the necessary status/history relations and guards, but enforcing every transition (including the APPROVED prohibition) depends on the future transaction-safe service; runtime enforcement has not been implemented or verified with populated data.

**Mentor Review:** occurs only after a submission exists and follows mentor assignment and K-23 transitions. The review verdict is not read by Gate A.

**Gate B — Program Completion (K-40):** requires all required learning materials/lessons and learning evaluations in Modules 01–05 plus an APPROVED Final Project verdict and other agreed Program prerequisites. REVISION is not approval; it preserves completed lesson/quiz progress and allows resubmission. Gate B is separate from submission eligibility and may evaluate the final project outcome.

Module completion is distinct from Program completion. Modules 01–04 require their own required lessons and learning evaluations. Module 05 follows the same rule and may also require Final Project `APPROVED` when project approval is an approved Module 05 completion requirement (K-15). Project approval is never a prerequisite to the first submission; Gate A remains educational-only and Submission Lifecycle Validation separately applies project state rules (K-35, K-40).

- Passing score is 75/100; a rounded total >=75.00 can pass the total-score gate, and below 75.00 is REVISION. Keep `approve_threshold` consistent. The automated validator supports reviewer input; it does not autonomously review (K-19, K-36).
- Every rubric criterion has `weight`, `is_mandatory`, and `min_score`; per-version weights total exactly 100, each weight is >0 and <=100, and mandatory criteria require min_score 1–100 while non-mandatory criteria store NULL. Require a score 0–100 for every criterion. Server calculates decimal `SUM(score_i × weight_i / 100)`, applies ROUND_HALF_UP to two decimal places, then compares to 75.00. APPROVED requires both the total threshold and every mandatory score meeting its minimum; otherwise REVISION. Exact criteria configuration for all ten programs is unspecified and must not be invented. Preserve rubric version and evaluation inputs/results for historical consistency (K-37).
- A mentor review write must provide exactly one 0–100 score for every criterion in the submission's rubric version; reject missing, duplicate, or unrelated criterion scores. The server derives total and verdict and does not accept client-supplied `total_score`, `approve_threshold`, or verdict. REVISION requires feedback (K-23, K-37). The exact JSON serialization and response visibility rules remain unspecified because the review API is not implemented.
- Submission request may contain `fileId`, `linkUrl`, and optional `note`; at least one artifact is mandatory, while both may be supplied. Reject missing or whitespace-only artifacts. Trim `linkUrl`, accept only HTTP/HTTPS, and reject other schemes. Verify `fileId` is a completed upload owned by the authenticated participant. Notes do not replace an artifact; a project may explicitly require both (K-38).
- Unlimited submissions, no deadline; `project_progress.max_attempts = NULL` means unlimited business attempts, with no default of four. A numeric `max_attempts` is enforced server-side. Use `BIGINT UNSIGNED` for `project_progress.current_attempt_no` and `submissions.attempt_no` in the target schema; this is a future implementation requirement, not the current migration state (K-20, K-42). Once APPROVED, no further submission is accepted.
- Only one open submission per `(enrollment_id, project_id)`. Attempt number is allocated server-side, never by the client. Lock the relevant `project_progress` row (`SELECT ... FOR UPDATE`), increment its counter, and insert submission in the same transaction. Preserve unique `(project_progress_id, attempt_no)` as race guard and the unique open-submission guard. Numbers cannot be reset, decreased or reused. Explicitly roll back the entire transaction if increment, overflow validation or insert fails; do not assume every SQL error automatically rolls it back. No wraparound or partial state. A concurrency conflict maps to existing open submission or controlled 409. (K-21, K-42)
- Keep physical status values: submissions `SUBMITTED`/`IN_REVIEW`/`REVIEWED`; project progress `SUBMITTED`/`IN_REVIEW`/`REVISION_REQUESTED`/`APPROVED`; review verdict `APPROVED`/`REVISION`. `PASSED` and `UNDER_REVIEW` are display aliases only; `submission_no` aliases `attempt_no` (K-22).
- Transition pairs in one transaction: submit => both SUBMITTED; review starts => IN_REVIEW; FINAL REVISION => submission REVIEWED and project REVISION_REQUESTED; next allowed submission => project SUBMITTED; approval => submission REVIEWED and project APPROVED, then derive module completion. REVISION requires feedback and does not erase/reset completed lesson or quiz progress; participants do not repeat those requirements to resubmit. No new submission is allowed after APPROVED. Review status DRAFT/FINAL/SUPERSEDED is distinct from verdict. FINAL reviews must never be superseded by the workflow (K-20, K-21, K-23, K-24).
- Assigned mentor is default reviewer. Admin never reviews participant submissions; Admin may reassign only to another valid mentor. Close old assignment before opening new one in a transaction; keep submission/project status unchanged, including IN_REVIEW. A prior DRAFT review becomes SUPERSEDED; reviewed submissions cannot be reassigned. With no mentor, submission waits and ages under SLA (K-24).
- Due-age is calculated dynamically at read time while status is SUBMITTED, from `submitted_at` to current time, weekdays Monday–Friday in Asia/Jakarta, no holiday calendar or scheduler. Exclude submission date; a weekend submission starts Monday; overdue begins at 00:00 WIB on workday N+1. Initial N=5 workdays is configurable and awaits owner confirmation. Stop calculation once status becomes IN_REVIEW. Existing `due_at` is not the SLA source (K-25).
- New timestamps are written as UTC explicitly (for example `UTC_TIMESTAMP()`), returned as ISO timestamps with timezone, and converted to Asia/Jakarta for SLA date arithmetic. Do not change global MySQL/pool timezone or reinterpret existing DATETIME fields globally (K-26).

Gate B / Program completion requires all required Program learning materials/lessons and learning evaluations in Modules 01–05, all other agreed Program prerequisites, and an APPROVED Final Project. REVISION means the project has not passed, but does not reset completed learning progress; a subsequent submission is allowed under the unlimited-submission rules. Final Project approval alone does not complete a Program. The server derives completion; this proposal does not define an additional endpoint beyond existing API contracts where the endpoint shape is unresolved. No Milestone endpoint or service is in scope: 12 Milestones are historical Phase 2.3, replaced for MVP by one Final Project per Program (K-23, K-40).

Proposed participant archive route: `POST /api/enrollments/[enrollmentId]/archive`, with explicit participant confirmation; participant may archive own enrollment. Both participant and Admin archive requests require `archive_reason VARCHAR(500)`; trim before storing and reject empty/whitespace-only or over-500-character input. Archive is final and atomic; validate status and required `archived_at`, `archived_by` and reason. Preserve progress, roadmap and reflections as read-only. Class/version archive does not automatically archive enrollments (K-09, K-10; maximum approved by Project Owner in Sprint 5B-C).

## 8. Errors, validation and compatibility

| HTTP | Use |
|---:|---|
| 400 | Invalid body, path, query, action or response format. |
| 401 | Missing/invalid session or inactive account, consistent with existing helpers. |
| 403 | Wrong role, assignment, owner or forbidden write state. |
| 404 | Absent, unpublished or non-owned resource; use to limit cross-participant enumeration. |
| 409 | Active enrollment conflict, ambiguous Program selection, locked lesson, invalid transition, duplicate concurrent active attempt/submission, unavailable completion criteria, unmet educational Gate A, or invalid Submission Lifecycle state (including an already APPROVED project). Keep the two submission rejection reasons distinct: educational responses identify missing Module 05 learning requirements, while lifecycle responses identify the disallowed transition without exposing another participant's data. Publication validation rejection must be distinguishable from runtime failure, but its HTTP status, error code and response shape remain TBD. |
| 429 | Preserve existing Skill Assessment cooldown only. |
| 500 | Generic unexpected failure; no stack, SQL, credentials, private learner data or answers. |

Keep the existing `{ success: false, message }` envelope and add stable `code` fields additively. Use parameterized queries, transactional multi-row state changes, unique constraints as race guards, server-derived ownership, revalidation of quiz authorization on each request, and private/no-store responses for personalized state. Validate resource URLs and file ownership; an identifier alone is never authorization.

Compatibility checks before a separately approved implementation: the new enrollment UI must send `programId`; retain legacy `careerPathId` only under K-08 and return `PROGRAM_SELECTION_REQUIRED` when it cannot resolve exactly one currently published Program/class pair. Remove legacy support only after the UI has migrated. Preserve current roadmap fields and old priority ordering for legacy roadmaps; retain existing Skill Gap evidence and assessment behavior; bind new roadmaps to the selected version and copy module position; preserve old enrollments' version-specific read access; do not add payment or fake data.

## 9. Decisions and blockers before implementation

The following are requirements already settled in the Decision Log and must not be reopened as design choices: the final 3 Career Paths / 10 Programs / 50 Modules / 250 Lessons / 10 Final Projects planning baseline and its 4/3/3 Program and 20/15/15 Module distribution (K-02); reflection is editable repeatedly while ACTIVE and read-only after completion/archive (K-13); lesson sequencing is sequential for ACTIVE enrollment and unrestricted read for COMPLETED/ARCHIVED (K-10, K-14); module completion derives from all required lessons and evaluations in one server transaction (K-15); archived enrollment read access and mutation rules (K-10); mentor ownership/review and separate staged moderation (K-24, K-27–K-29); and module quiz disclosure (K-17, K-31).

Still-blocking source or owner decisions:

1. Complete approved lesson specifications and machine-verifiable completion criteria; lesson titles alone do not authorize content or completion rules. K-41 publication policy is settled, but the content is still unavailable (K-03, K-12, K-41).
2. Final project brief, rubric, each criterion minimum and submission requirements (K-18, K-19).
3. Confirm initial configurable values: SLA N=5 workdays and reflection response length 20–2,000 characters. Passing score 75/100 and attempt representation are final; program-specific rubric configuration remains to be supplied, not inferred (K-13, K-19, K-25, K-36–K-38, K-42).
6. Validate transaction/concurrency behavior against populated actual data before enabling workflows; current audited e-learning transaction/content tables were empty (Stage 5 report).

No implementation is authorized by this proposal. No endpoints, business logic, database, schema, migration, seed, frontend, configuration or API behavior were changed. Stop for explicit review and approval.
