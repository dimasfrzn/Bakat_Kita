# Phase 02 — Product Requirements

Status: planning baseline for owner review. This document describes requirements; it is not implementation authorization.

## 1. Goal and boundaries

Provide one data-driven learning system for ten programs. Program 01, HTML & CSS Fundamentals, is the pilot. Catalog, versioned curriculum, enrollment, learning, assessment, progress, completion, review, and certificate rules are shared. Program-specific content remains data.

Keep the current Next.js App Router, React, JavaScript, MySQL, mysql2/promise, and jose session stack. Retain Career Path and the existing class/enrollment journey. Add Program identity and curriculum versioning while using Class as the published delivery context and version pin. A catalog item is not a class or Career Path.

## 2. Verified current state

- The catalog is a ten-item array in lib/elearning/course-catalog.js; prices, detail text and outcomes are prototype content, and the course records identify curriculum as unavailable/illustrative. This is not a persisted published catalog or payment authorization.
- data/curriculum/learning_roadmap.json contains Program 01 with 5 stages, 25 lessons, and 5 quizzes. Each quiz has 5 questions and a 75 passing score.
- Five of the 25 lesson records explicitly have content_status PROPOSED: one per stage. The other 20 omit that field. No lesson is approved as final by this finding.
- The audited database has no `programs`, curriculum versions, Lessons, or Program reviews. It does have `classes`, `modules`, `materials`, enrollment/roadmap/progress, module quiz/attempt, project/review, certificate, profile, and satisfaction survey tables; inspected learning/project tables had zero rows at audit time.
- Existing enrollment points to Class and is globally limited to one ACTIVE enrollment per user by generated `active_user_key`; `POST /api/enrollments` currently accepts `careerPathId`, applies the all-path-skill assessment prerequisite, and creates roadmap/progress in a transaction. The global limit is superseded for Program enrollments only; legacy behavior must be protected.
- Existing prototype lesson/quiz APIs read JSON; quiz scoring is stateless and does not save attempts. The learning API documents that localStorage purchase state is not server authorization. Do not mistake these prototype APIs for production enrollment/content security.
- Existing quiz/attempt tables and project/submission/review workflow tables can be reused, but module quiz and project services/APIs are not implemented. `satisfaction_surveys` is not a Program review. Existing certificates are per-enrollment and need a compatibility-reviewed user+Program uniqueness rule for the product policy.

## 3. Product actors and flow

### Visitor

1. Browse the public catalog and filter/search.
2. Open a program detail page with published information and the active curriculum summary.
3. Register or sign in before enrollment.

### Enrolled participant

1. Enroll in a selected Program. The server derives user identity from the session and pins the enrollment to a published Class/Curriculum Version. Keep the current Skill Assessment prerequisite unless explicitly changed.
2. Open Module/Stage 1. The server returns access state and authorized content for the enrollment's pinned version.
3. Complete required Materials (learner-facing Lessons) using approved, server-verifiable criteria. Until K-41 criteria are approved, progress mutations remain limited to `START` per K-12.
4. Submit quizzes. The server validates ownership, stage access, questions/options, scores, attempts, and submission state.
5. Unlock later stages only after all required material and quiz components in prior stages are complete.
6. See progress derived from persisted material and quiz results.
7. When eligible, confirm the certificate name, provide a 1–5 rating and a review of at least 10 trimmed characters, then claim the certificate.
8. View or download a certificate generated from the persisted certificate record.

### Product/admin content owner

Create and review draft program content, validate every required lesson completion rule and quiz, then publish a curriculum version only after the publication gate passes. Content management UI is outside the pilot learner-flow acceptance unless separately approved.

## 4. Business rules

### Program and curriculum

- Program is a first-class database entity with a stable ID and URL-safe slug.
- A Program has versioned curriculum. Published curriculum is immutable; corrections publish a new version.
- Catalog and detail pages show only programs with a valid published curriculum.
- Module is the canonical stage; Material is the recommended canonical Lesson. Ordering is explicit and stable within a version/module.
- Program 01 content remains draft/proposed until an owner reviews it. The 25 existing lessons are not declared final by this plan.

### Enrollment

- One user may have multiple active program enrollments.
- Enrollment remains anchored to `class_id` for compatibility and version pinning. The proposed physical key may carry a constrained redundant `program_id` to enforce active uniqueness by `(user_id, program_id)`; consistency must be proven by composite FK.
- A user may be ACTIVE in several different Programs but only once in the same Program. Same-Program active enrollment is idempotent, including when its pinned Class/version is archived. A different active Program does not block another Program.
- Re-enrollment after COMPLETED/ARCHIVED follows K-06, creates a new historical enrollment on the latest published Class/version, and never moves prior progress. Preserve K-06 attempt numbering unless a scoped change is approved.
- Enrollment is inserted only after the transaction commits; a click or pending request does not count as a participant.
- Participant identity comes from the authenticated session, never from request user_id.
- Completion/archival behavior must preserve historical progress and certificate snapshots.

### Quiz and stage access

- Passing score is at least 75/100 for every quiz.
- Attempts are unlimited and persisted, including number, selected answers, score, pass result, start and submit timestamps.
- A failed attempt does not satisfy quiz completion and cannot clear a previous pass.
- The server computes scores. Client-supplied score/status is ignored.
- A quiz belongs to a Module (displayed as a Stage) within the selected Program version. Quiz access requires a matching owned enrollment and unlocked Module.
- No answer key is returned before submission and successful server persistence of the attempt.
- After the attempt is successfully stored, the result includes chosen answers, correct answers, per-answer correct/incorrect indicators, and explanations, whether the score passes or fails. This supersedes K-31; see the dated owner addendum in DECISION_LOG.md.
- Stage 1 is available after enrollment. Later stages require all required materials and quizzes from the prior stage to be complete.
- Locked-stage API responses do not include lesson body, private resources, or answer key.

### Progress and completion

For each enrollment, count required Materials/Lessons completed and required Module quizzes passed. Each component has equal weight:

    progress_percent = round_half_up(100 * (completed_required_materials + passed_required_quizzes)
                                      / (total_required_materials + total_required_quizzes), 2)

Stage progress uses the same formula restricted to that stage. A failed quiz, opened page, or client localStorage value is not completion evidence. If a published curriculum has no required components, publication must reject it rather than divide by zero.

Program 01 has 25 required lessons and 5 required quizzes in the current JSON, so the planning denominator is 30. Example: 20 completed lessons and 3 passed quizzes gives 23/30 = 76.67%.

Learning progress measures required lessons and quizzes only:

    learning_progress_percent = round_half_up(100 * (completed_required_materials + passed_required_quizzes)
                                                / (total_required_materials + total_required_quizzes), 2)

Final program completion and certificate eligibility additionally require the Final Project status to be APPROVED under K-40. For a single overall certificate progress indicator, count project approval as one required binary component:

    certificate_progress_percent = round_half_up(100 * (completed_required_materials + passed_required_quizzes + project_approved)
                                                   / (total_required_materials + total_required_quizzes + 1), 2)

Here `project_approved` is 1 only when the required project is APPROVED, otherwise 0. For Program 01 the learning denominator is 30 and the certificate denominator is 31. Completion is not granted until every required material and quiz is complete and the Final Project is APPROVED; learning progress may show 100% while final completion remains pending project approval.

### Catalog statistics

- Participant count is `COUNT(DISTINCT user_id)` over persisted, valid Program enrollments. Which statuses count (ACTIVE, COMPLETED, ARCHIVED) remains `NEEDS USER APPROVAL`; no hardcoded count is allowed.
- Ratings and review count use only a valid review written in the certificate-claim transaction.
- No reviews means show an empty state such as “Belum ada ulasan”, not a fabricated rating.
- Stage/material totals come from the active published curriculum version.
- Catalog cards and detail pages use the same backend statistics service/query.

### Review and certificate

- A claim is eligible only for the authenticated owner of an enrollment whose required materials and quizzes are complete, Final Project is APPROVED, certificate progress is 100%, and status is COMPLETED.
- Claim input includes recipientName, integer rating 1–5, and review text with at least 10 characters after trimming.
- Initial recipient name is profiles.full_name. The participant may correct it; the confirmed name is stored as an immutable certificate snapshot.
- Product policy is one review and at most one currently issued certificate per user/Program across re-enrollment. The review/certificate source enrollment is retained for provenance; certificate correction/revocation history remains intact.
- Review and certificate writes are one MySQL transaction. A failed insert rolls back both. Repeated requests return the existing result and do not create duplicates.
- PDF rendering happens after commit. A render/download error does not undo the issued certificate; the PDF can be regenerated from the snapshot record.

## 5. Program detail requirements

Every program page shows name, description, career category, difficulty, duration when known, participant count, rating/review count, stage count, and required-material count.

The curriculum section shows each stage, ordered material title/description/type/requiredness/duration and stage quiz information. Practice, case studies, exercises, and projects are shown only when approved content exists. Outcomes and prerequisites are program-specific. An explicit “no prerequisite” state is shown when the owner confirms that none apply.

Enrolled participants additionally see server-derived stage/material/quiz status, locked state, overall progress, and completion status. The public detail page never fabricates personal progress.

## 6. API/UI error states

Use existing JSON envelope conventions. Expected states include unauthenticated (401), wrong role (403), unknown/non-visible resource (404), locked stage or invalid state transition (409), invalid input (400), and generic server failure (500). Responses must not leak another user's enrollment or content. The UI provides loading, empty, locked, retryable-error, and completed states.

## 7. Decisions and remaining open details

These are not silently resolved by this planning baseline:

- **D-01 — Participant count:** which valid enrollment statuses count toward public participants? `NEEDS USER APPROVAL`.
- **D-02 — Lesson completion proof:** K-12/K-41 require criteria to be structured and server-verifiable; the current brief does not define evidence for reading, video, or practical activities. Criteria must be approved before publication.
- **D-03 — Curriculum editorial approval:** all five stages have proposed content in the source. Content owner approval remains required.
- **D-04 — Program/checkout contract:** course catalog currently contains prototype prices and checkout-related UI, while curriculum marks content illustrative/unavailable. Confirm whether/when payment is a server-side prerequisite to enrollment; do not infer paid access from localStorage or remove the existing flow in this design.
- **D-05 — Review lifecycle:** one review per user/Program is a product rule, but whether it is immutable after claim or editable under moderation needs owner policy before API/schema finalization.
- **D-06 — Version/Class migration:** the target architecture follows Program → Curriculum Version → Class → Enrollment. Exact legacy Class/Module mapping, denormalized Program key/FKs, and migration cutover require technical approval and owner-approved mapping evidence.

## 8. Acceptance checklist for product scope

- [x] Program is a stable identity separate from Curriculum Version and Class delivery; existing Class journey is reused.
- [x] Multiple simultaneous program enrollment requirement represented.
- [x] Quiz threshold 75 and unlimited persisted attempts represented.
- [x] Equal weighting for required lessons and quizzes represented.
- [x] Server-owned progress, stage unlock, and completion represented.
- [x] Claim requires rating, review, name confirmation, and certificate eligibility.
- [x] Profile name snapshot and atomic review/certificate transaction represented.
- [x] Reusable ten-program architecture represented.
- [x] K-05, K-31, and K-40 reconciled in the owner addendum to DECISION_LOG.md.
- [ ] D-01, D-04 through D-06 and K-41 publication/content gate resolved before implementation.
- [ ] Program 01 lessons, criteria, and project requirement approved.

## 9. Non-goals for this plan

No implementation, migration authoring/execution, database change, package installation, seed, or curriculum-source edit is authorized by this document.

## Architecture decision cross-reference

See [07_ARCHITECTURE_DECISION_MATRIX.md](./07_ARCHITECTURE_DECISION_MATRIX.md), decision IDs A-01, A-03, A-04, A-06, A-07, A-08, A-09, A-10, A-11, A-12, for the cross-document trade-offs, unresolved approvals, evidence limits, and requirement traceability. This document remains a planning proposal; open product decisions are not approved by this cross-reference.

