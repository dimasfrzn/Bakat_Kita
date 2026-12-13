# Phase 02 — Backend and API Architecture Evaluation

Status: target contract for review, based on current routes and migrations. No handler, API behavior, database, or configuration was changed.

## 1. Existing route and service facts

| Existing route/service | Verified behavior | Target treatment |
| --- | --- | --- |
| `GET /api/career-paths` | Lists Career Paths/skills | Retain for legacy Career Path discovery; do not overload as a Program catalog. |
| `POST /api/enrollments` | Accepts `careerPathId`; verifies USER/session, all-skill assessment prerequisite, one global ACTIVE enrollment; creates enrollment, roadmap, roadmap items and module progress transactionally | Extend with canonical `programId`; preserve `careerPathId` compatibility only while unambiguous. Allow multiple active Programs and same-Program idempotency. Keep assessment prerequisite unless explicitly changed. |
| `GET /api/roadmap` | Selects active enrollment from optional `careerPathId`, returns stored roadmap order and material/progress | Add explicit `enrollmentId` or `programId` selection; with multiple active Programs never choose first row. Preserve legacy response/ordering for legacy consumers. |
| `GET /api/curriculum/program/[slug]` | Reads prototype JSON; USER role; no enrollment ownership proof | Evolve to published catalog/read model; public detail can be public. Private learner state must be separate and owner-authorized. |
| `GET /api/curriculum/lesson` | Reads JSON using program/stage/lesson/order; code comments identify localStorage purchase as non-authoritative | Evolve to Class/version/material lookup with owned enrollment checks, sequential Lesson gate, and no locked content in response. |
| `GET/POST /api/curriculum/quiz` | GET reads prototype quiz; POST scores in memory and returns stateless result | Replace scoring path with persisted attempt workflow using existing quiz tables. No answer key before a successfully committed submit. |
| Skill Assessment routes | Persist assessment attempts/answers and apply existing Career Path skill/cooldown rules | Retain separately; do not reuse as learning quiz. |
| `GET /api/skill-gaps` | Uses module progress and skill mappings | Preserve existing meaning and regression coverage when Program modules are migrated. |
| Video route | Serves a temporary video with byte ranges | Do not treat request or localStorage playback as completion evidence. |

No Program enrollment/catalog, durable lesson completion/reflection, Module quiz attempt, Project submission/review, Program review, or certificate claim API was found in the audited source. Existing DB tables do not prove these services exist.

## 2. API conventions and identity

- Preserve `requireUser()`, `USER`/`MENTOR`/`ADMIN`, existing `{ success, data }` and `{ success:false, message }` envelopes; add stable machine `code` values compatibly.
- Derive all `user_id` from session. A route parameter is a locator only; every nested resource must be checked through owned `enrollment_id → class_id → curriculum_version_id → program_id` joins.
- Use public Program slug for public catalog URLs; use positive opaque IDs for owned records; never accept client score, status, pass, progress, completion, eligibility, reviewer identity, or certificate issue fields as authority.
- Use private/no-store for personalized enrollment, progress, lesson, quiz-attempt/result, project-review, certificate and review responses. Public catalog caches must exclude personal state and draft content.
- Errors: 400 malformed/invalid input; 401 no valid session; 403 wrong role or forbidden action; 404 unknown/unpublished/non-owned resource; 409 locked/invalid transition/duplicate race; 429 only where an approved rate limit exists; 500 generic failure without SQL, stack, key, or answer data.

## 3. Proposed endpoint contract

`NEW` means a future route, not a route that exists now. Existing routes to evolve are marked `EVOLVE`.

| Method / route | Access | Request → response | Validation, DB, transaction |
| --- | --- | --- | --- |
| `GET /api/programs` (NEW) | Public | Query `q`, category, page/limit → published Program summaries, curriculum counts, participant/rating stats | Search bounds; published version only; use one statistics query/service; no fabricated values. Participant status inclusion awaits approval. |
| `GET /api/programs/[slug]` (NEW or evolve curriculum detail) | Public | slug → Program detail, outcomes/prerequisites and published Module/Material outline; no personal progress | Stable slug; only content from published version. Personal state must come from a private endpoint. |
| `POST /api/enrollments` (EVOLVE) | USER | `{programId}` → `{enrollmentId,classId,status,existing}` | Session identity; validate assessment prereq; lock user then Program; same-Program active returns exact enrollment even when version archived; other active Programs do not block; pin current published Class/version; insert enrollment + roadmap + items + module progress in one transaction. Duplicate same Program is constrained at DB. Legacy `{careerPathId}` only if it identifies exactly one published Program/Class; otherwise 409 selection required. |
| `GET /api/roadmap?enrollmentId=…` (EVOLVE) | USER owner | enrollment selector → version-specific Module list, material states, stored roadmap order, learning/final progress | Require owned enrollment; do not infer first active row. Program roadmap order copies Module position per K-16; leave legacy ordering unchanged. |
| `GET /api/curriculum/lesson?enrollmentId=…&materialId=…` (EVOLVE) | USER owner | → lesson/material DTO and state; locked response returns title/state only | Validate ACTIVE or read-only status per K-10, pinned version, publication, prior Lesson completion and resource authorization. No localStorage purchase check as authority. |
| `POST /api/enrollments/[id]/materials/[materialId]/progress` (NEW) | USER owner | `{action:"START", evidence?}` → server state | Until approved criteria exist, accept only `START` per K-12. After K-41 criteria approved, validate criterion-specific evidence server-side; transaction updates `material_progress` and derives module progress. Client never sends `COMPLETED`. |
| `PUT /api/enrollments/[id]/materials/[materialId]/reflection` (NEW) | USER owner, ACTIVE | `{text}` → saved reflection | Trim/configured length (initial 20–2000 awaits confirmation); plain text; one current reflection per enrollment/material; editable only ACTIVE. New table/field design reconciled with current schema before implementation. |
| `GET /api/enrollments/[id]/modules/[moduleId]/quiz` (NEW/evolve quiz GET) | USER owner | → quiz/question/options DTO, no correctness/explanation disclosure | Check version, Module unlock, and existing active attempt/resume policy. Select ordered/randomized question and option presentation; persist order in `quiz_attempt_answers.position`. |
| `POST /api/enrollments/[id]/modules/[moduleId]/quiz/attempts` (NEW) | USER owner | `{}` → existing open attempt or new attempt metadata/questions | Reuse `quiz_attempts`; lock module progress; one open attempt per module; unlimited finished attempts; snapshot configured pass score and question count. Use 75 for Program 01 approved quiz data. |
| `GET /api/quiz-attempts/[attemptId]` (NEW) | USER owner | → status/questions/selected answers; results only if submitted | Verify ownership via attempt→module_progress→enrollment; no correct option/explanation while IN_PROGRESS. |
| `PATCH /api/quiz-attempts/[attemptId]/answers` (NEW) | USER owner | `{answers:[{questionId,optionId}]}` → saved answer state | Validate each belongs to attempt quiz; no client `is_correct`; only IN_PROGRESS; parameterized SQL. A locked/open quiz cannot be bypassed. |
| `POST /api/quiz-attempts/[attemptId]/submit` (NEW) | USER owner | `{}` or final answer set → persisted score/pass, selected/correct answers, right/wrong indicators, explanations | Lock attempt, validate answer coverage, score using server key, save all answers/status/time and commit before rendering feedback. Feedback is allowed after any committed submission, pass or fail. Rollback yields no answer-bearing response. Preserve prior best pass. |
| `GET /api/enrollments/[id]/progress` (NEW or roadmap DTO) | USER owner | → per-module/material/quiz/project state, learning and certificate progress, final status | Compute from persisted rows + pinned required content; never accept progress values. Learning 30-part denominator; certificate 31-part denominator for Program 01. |
| `GET /api/enrollments/[id]/projects/[projectId]` (NEW) | USER owner | → approved brief, gate-A eligibility, project/submission/review status visible to owner | Reuse `projects`, `project_progress`, `submissions`, `review_assignments`, `reviews`; Gate A checks Module 05 learning only, not prior approval. No Project 02–10 fabricated content. |
| `POST /api/enrollments/[id]/projects/[projectId]/submissions` (NEW) | USER owner | `{fileId?,linkUrl?,note?}` → created submission/attempt number/status | Gate A; one open submission; require a valid file or HTTP(S) URL; file must belong to user and be complete. Lock `project_progress`; allocate BIGINT attempt under K-42; one transaction. |
| Mentor project review/assignment routes (NEW) | MENTOR/ADMIN by action | Assigned mentor submits criterion scores/verdict feedback; Admin reassigns only | Reuse project review tables; derive reviewer identity from session/assignment; Admin never reviews. Validate all rubric criteria, weight totals, thresholds, feedback and state transitions under K-20–K-24, K-36–K-38. |
| `POST /api/enrollments/[id]/certificate-claims` (NEW) | USER owner | `{recipientName,rating,review}` → existing/new certificate claim DTO | Recheck all required Material/quiz completion and Final Project APPROVED; validate name, rating 1–5, trimmed review ≥10; transaction inserts Program review + certificate under one user+Program issuance guard. Duplicate is idempotent. |
| `GET /api/certificates/[id]`, `/pdf` (NEW) | USER owner; public verify only with unguessable code if approved | → immutable snapshot or PDF | Verify owner/code; PDF after commit and regenerated from snapshot. Preserve existing certificate-code/revoke/replacement policy. LinkedIn share uses explicit public certificate URL only if owner approves privacy behavior. |

Existing endpoint URL conventions may be adjusted during implementation, but ownership, workflow, data, and transaction semantics above are the design contract. Avoid building two routes that independently implement the same read/write rule.

## 4. Security and integrity threat review

| Threat scenario | Impact | Prevention / server validation | Database protection | Future verification |
| --- | --- | --- | --- | --- |
| Unauthenticated access | Private learning data exposure | Session required for learner actions | FK-owned records | unauthenticated route matrix |
| Wrong role | Privileged action by USER | Explicit role guard on every action | reviewer/mentor FKs | USER/MENTOR/ADMIN action matrix |
| BOLA/IDOR enrollment IDs | Read/write another learner's progress | Join all resources through session owner | composite FKs preserve parent relationships | cross-user ID substitution tests |
| Cross-version or cross-Program IDs | Mix content/progress | verify class/version/program relationship each request | composite ownership FKs | pairwise mismatch fixtures |
| Locked Lesson/Module content leakage | Learner skips prerequisite | server checks sequence before returning body/resource | server-derived progress states | locked body/resource absence checks |
| Quiz answer-key leakage | assessment compromise | omit correctness/explanation before committed submit; private DTO | `is_correct` stays DB-only until scorer | inspect GET, errors, logs, caches and network output |
| Quiz score tampering | False pass/unlock | score server-side; ignore client score/status | persisted attempt/answers and FK option ownership | forged score/pass request tests |
| Quiz replay/race | duplicate/partial attempts | lock active attempt; idempotent submit | existing unique open key + answer PK | concurrent start/submit tests |
| Progress manipulation | false completion | only approved evidence validator writes completion | unique material progress and parent FKs | forged completion/localStorage tests |
| Enrollment race/duplicate | two active rows or wrong version | lock User/Program; idempotent same Program | unique active `(user,program)` key with FK-proven scope | concurrent different-Program/same-Program cases |
| SQL injection | query/data compromise | parameterized SQL and allowlisted sort/filter | FK/check constraints as defense in depth | input fuzz/security review |
| XSS through lesson/review/project | script execution | escaped text or reviewed sanitizer; no raw unsafe HTML | content fields do not make HTML trusted | stored/reflected XSS review |
| CSRF | forged state-changing request | same-site session policy and CSRF defense consistent with app | transactions/ownership do not replace CSRF defense | cross-origin mutation checks |
| File IDOR/untrusted URL | private file leak or unsafe fetch | owner/access checks; only HTTP(S); never server-fetch arbitrary URLs | FK to files plus owner checks | cross-user/private-file and SSRF checks |
| Project submission tampering | fake artifacts or state | validate owned uploaded file/URL, Gate A, reviewer role | existing open key, attempt unique, review assignment FK | lifecycle and concurrency matrix |
| Review duplication | inflated ratings/reviews | claim eligibility and idempotent claim | unique `(user,program)` program review | concurrent claim/re-enrollment tests |
| Certificate duplication/forgery | duplicate awards or leaked PII | eligibility rechecked; owner/private PDF and stable verification code | unique active user+Program certificate key | race, IDOR, revoked/replaced certificate tests |
| Rate abuse | resource/attempt/PDF exhaustion | add only after limit policy/infrastructure verified | unique keys bound amplification | load/rate-limit tests |
| Secret/PII logging | account/privacy harm | redact session, answer keys, review body and upload tokens | audit event IDs not secret payload | log review and retention check |
| Cache disclosure | one learner sees another's data/answer | private no-store for learner responses | not applicable | inspect CDN/browser cache headers |

Current CSRF, rate limiting, sanitization, file storage ACL and PDF verification implementation were not established by the audit. The controls above are requirements, not claims that protections already exist.

## 5. API dependencies and unresolved owner choices

- Existing Class→Version mapping and `programId` enrollment path need additive schema and compatibility design.
- Completion evidence cannot be finalized until lesson content and K-41 criteria are approved. Until then only `START` is accepted.
- Public participant count status inclusion is `NEEDS USER APPROVAL`.
- Course catalog includes prototype price/checkout state, while no production payment requirement is established here. Payment-gated enrollment is `NEEDS USER APPROVAL`; localStorage is never proof of payment.
- Program review edit/moderation policy and public certificate verification/privacy need owner decisions.
- No endpoint or implementation described above is authorized in Phase 02.

## Architecture decision cross-reference

See [07_ARCHITECTURE_DECISION_MATRIX.md](./07_ARCHITECTURE_DECISION_MATRIX.md), decision IDs A-01, A-04 through A-12, for the cross-document trade-offs, unresolved approvals, evidence limits, and requirement traceability. This document remains a planning proposal; open product decisions are not approved by this cross-reference.

