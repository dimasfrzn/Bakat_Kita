# Phase 04.1 — K-41 Validator Readiness Audit

**Audit status:** Complete; static source and schema-contract review only.

**Decision boundary:** Documentation and design only. This audit does not authorize a migration, implementation, or database operation.

## 1. Purpose and scope

This focused audit evaluates whether the existing Program learning foundations can be reused for the four PO-approved K-41 pilot evidence categories and identifies the minimum new components needed for a Lesson workflow. It does not reopen Alternative C, PO-PS-01 through PO-PS-06, PO-H06 through PO-H10, the K-41 publication gate, or K-42.

The review inspected `bakatkita-db/db/contract/schema-contract.json`, the Phase 04.1 decision documents, and source files including `lib/programs/program-service.js`, `app/api/enrollments/route.js`, `lib/auth/session.js`, `lib/auth/require-user.js`, `lib/elearning/curriculum-service.js`, and the curriculum API routes. No live database, application, or test was run. Source line references below refer to the inspected workspace version and should be rechecked when implementation begins.

## 2. Authoritative baseline facts

The schema contract describes the post-migration-0010 baseline. It contains `module_progress`, `quizzes`, `quiz_attempts`, `projects`, `project_progress`, `submissions`, `enrollments`, `classes`, `modules`, `curriculum_versions`, and `files`. It contains no `lessons`, `lesson_resources`, `lesson_progress`, or `reflections` table. A Lesson validator is therefore **NOT YET IMPLEMENTED — EXPECTED BASELINE GAP**, not an unexpected failure in the current schema.

The contract gives `module_progress` a unique Enrollment/Module identity and composite foreign keys that bind its Enrollment/Class and Module/Class pairs. Quiz and Project rows are Module-owned. `quiz_attempts` bind to ModuleProgress/Module and Quiz/Module; `project_progress` binds to ModuleProgress/Module and Project/Module; `submissions` bind to ProjectProgress/Project. These relationships supply useful integrity patterns, but there is no Lesson identity or Lesson evidence relation in the baseline.

K-41 permits exactly four categories: `EXPLICIT_ACKNOWLEDGEMENT`, `REFLECTION_SUBMITTED`, `MODULE_QUIZ_PASS`, and `MODULE_PROJECT_APPROVED`. No fifth category is introduced here. The approved publication gate remains distinct: every Required Lesson must have a valid structured, server-verifiable criterion or publication is rejected and the CurriculumVersion remains DRAFT. Publication validation is not learner-completion validation.

## 3. Existing reusable foundation assessment

### ModuleProgress and enrollment provisioning

`lib/programs/program-service.js` starts a transaction, locks and validates the active user, Program, Class, and published CurriculumVersion, inserts the Enrollment, selects its active Modules, creates a `module_progress` row for each, and commits; on error it rolls back (approximately lines 60–240, especially 90–96, 118–136, 198–219, and 221–244). This is reusable as a pattern for enrollment-scoped child provisioning, transaction ownership, and all-or-nothing creation. `app/api/enrollments/route.js` also shows ModuleProgress provisioning in a transaction, but it is the legacy Career Path flow and must not be copied as a cross-model mapping.

The schema contract gives ModuleProgress the statuses `LOCKED`, `AVAILABLE`, `IN_PROGRESS`, and `COMPLETED`, and composite identity constraints protect it from a Class mismatch and scope each row to an Enrollment/Module. The legacy Career Path enrollment route (`app/api/enrollments/route.js`, approximately lines 111–153) derives Module availability and inserts ModuleProgress, but that skill-roadmap sequence behavior is not a Program Lesson sequence contract. A LessonProgress design can reuse the *pattern* of Enrollment/Class/Version/Module identity proof and unique per-Enrollment child rows. It cannot reuse or overwrite legacy `material_progress`, existing ModuleProgress rows, or progress from another Enrollment. New LessonProgress rows, Lesson-specific sequence/criterion logic, and their exact candidate keys are new work.

### Quiz and QuizAttempt

The physical baseline makes Quiz Module-level and stores `quiz_attempts` under ModuleProgress with a Quiz/Module relationship. It provides useful patterns for Enrollment-associated attempts, Module identity proof, and persisted attempt history. The contract identifies score/status fields and uniqueness/open-attempt protections, but static contract inspection alone does not prove the running write path or its authorization behavior.

The current route `app/api/curriculum/quiz/route.js` authenticates a USER, then calls `scoreCurriculumStageQuiz`. In `lib/elearning/curriculum-service.js` (approximately lines 82–116), scoring validates submitted answers and computes the score/pass result from JSON-backed curriculum data. It does not write a database `quiz_attempts` record, tie the attempt to an Enrollment or ModuleProgress, or persist retry history. Therefore this prototype score is not a `MODULE_QUIZ_PASS` validator. Minimum new work is a Lesson criterion mapping approved by the PO for each intended Quiz, plus a server-side validator that proves the Lesson, Module, Quiz, CurriculumVersion, Enrollment owner and ModuleProgress/QuizAttempt tuple, and checks a persisted authoritative passing result. Never map one Module Quiz to every Lesson by default.

### Project and ProjectProgress

The physical contract makes Project Module-level and ties ProjectProgress to ModuleProgress/Module and Project/Module. Submissions are tied to ProjectProgress/Project, with attempt and open-submission constraints. The PO-approved K-42 allocation, status, transaction, overflow, and history rules remain authoritative; reaffirmation did not authorize implementation.

No Program Project/Submission service or API that proves these operations was established by the inspected source set. Contract relationships are not proof of a server-side approval validator. `MODULE_PROJECT_APPROVED` needs explicit PO approval of any Project-to-Lesson mapping and a new server validator that proves Lesson/Module/Project, CurriculumVersion, Enrollment owner, ProjectProgress, and the authoritative approved Project status. Project approval cannot complete every Lesson in its Module automatically.

### Authentication and Enrollment ownership

`lib/auth/session.js` verifies a signed HTTP-only session and reloads the account; `lib/auth/require-user.js` provides the trusted authenticated principal. The curriculum Quiz and Lesson routes require a USER role. This is reusable authentication scaffolding, not Enrollment authorization. `app/api/curriculum/lesson/route.js` explicitly notes that its prototype UI's localStorage purchase check is not production access control. The inspected curriculum routes resolve JSON curriculum by public Program/Stage identifiers and do not prove Enrollment ownership, ACTIVE write entitlement, Class/Version ownership, or terminal read-only policy.

The Program enrollment service demonstrates row locking and transaction boundaries, but a Lesson evidence endpoint still needs to query and authorize the authenticated user's Enrollment, validate its lifecycle, resolve the Enrollment's Class and CurriculumVersion, and prove the Module/Lesson relationship inside the write transaction. ACTIVE permits writes under the approved lifecycle; COMPLETED/ARCHIVED remain read-only for learning mutations. For reads, K-10 applies: only PUBLISHED or ARCHIVED CurriculumVersions are eligible, with no sequence restriction for COMPLETED/ARCHIVED enrollments. Composite foreign keys prevent inconsistent stored tuples but do not replace runtime ownership and entitlement checks.

## 4. Category findings and minimum work

| Category | Reusable foundation | Expected new Lesson component and verification | Missing dependency / minimum work | Readiness |
|---|---|---|---|---|
| `EXPLICIT_ACKNOWLEDGEMENT` | Trusted session identity; transaction and ModuleProgress identity patterns. | New authenticated, server-recorded Lesson acknowledgement tied to the specific Enrollment and Lesson. Count only if that Lesson's criterion explicitly says acknowledgement is sufficient. | Add Lesson criterion representation, LessonProgress/evidence storage, ownership/lifecycle/sequence authorization, idempotent write and audit trail. Generic views, clicks, or client events are not evidence. | **NOT YET IMPLEMENTED — EXPECTED BASELINE GAP** |
| `REFLECTION_SUBMITTED` | PO-H08/PO-PS-04 Reflection behavior and trusted session identity are approved design foundations. | New Reflection entity/service tied to one Enrollment/Lesson; server validates the stored reflection and the Lesson criterion before counting it. A Reflection row alone is insufficient. | Add Reflection storage and service; apply server-side environment-configured character cap (20–2000), optional/unscored/latest-answer-only semantics, ownership and ACTIVE write lifecycle. Reflection stays globally optional and counts only when the Lesson criterion requires it. | **NOT YET IMPLEMENTED — EXPECTED BASELINE GAP** |
| `MODULE_QUIZ_PASS` | Module-owned Quiz, QuizAttempt and ModuleProgress relational model; existing prototype scoring demonstrates answer-score calculation only. | New per-Lesson approved Quiz mapping and validator checking a persisted passing attempt and exact Enrollment/Module/Quiz/Lesson/Version relationships. | Explicit PO mapping approval; persisted result and attempt ownership proof; implement validator and fail closed if mapping/result is absent. No automatic Quiz-to-Lesson assignment. | **REQUIRES SEPARATE PO APPROVAL** for any mapping; validator **NOT YET IMPLEMENTED — EXPECTED BASELINE GAP** |
| `MODULE_PROJECT_APPROVED` | Module-owned Project, ProjectProgress and Submission identity/history model; K-42 design rules. | New per-Lesson approved Project mapping and validator checking authoritative approval and exact Enrollment/Module/Project/Lesson/Version relationships. | Explicit PO mapping approval; prove ProjectProgress and approved status in the server; preserve attempts/history. No automatic Project-to-Lesson assignment. | **REQUIRES SEPARATE PO APPROVAL** for any mapping; validator **NOT YET IMPLEMENTED — EXPECTED BASELINE GAP** |

The allowlist is not a readiness certification. None of the four categories currently has a production Lesson-level validator in the inspected baseline.

## 5. Cross-Enrollment and cross-Version integrity

The existing composite ModuleProgress/QuizAttempt/ProjectProgress relationships demonstrate the approved direction: child evidence must be connected through the exact parent Module and Enrollment-specific progress chain. A future LessonProgress/evidence design must bind the Enrollment to its Class and CurriculumVersion, the Lesson to its Module/Class/Version, and any Quiz or Project result to that same Module and Enrollment. The PO-approved parent candidate keys and child composite relationships in the decision record are prerequisites for choosing the concrete FK graph.

Runtime validation must additionally compare the authenticated user to the Enrollment owner and enforce Enrollment status and Version lifecycle. A valid FK alone cannot prevent an authenticated learner from presenting another Enrollment's identifier to an improperly authorized endpoint. No automatic history transfer from legacy MaterialProgress or reuse across Enrollments is permitted.

## 6. Minimum implementation-gap map

| Dependency | Classification | Minimum work / note |
|---|---|---|
| Lesson, LessonResource, LessonProgress and Reflection physical entities | `NEW — REQUIRED` | Design within approved Alternative C and PO-PS decisions; absent tables are expected baseline gaps. |
| Parent candidate keys and composite identity relationships | `NEW — REQUIRED` | Carry PO-approved Enrollment/Class keys into a separately authorized forward-only migration design; add Lesson child identity constraints without weakening existing integrity. |
| Enrollment-specific LessonProgress provisioning | `NEW — REQUIRED` | Extend the existing transaction pattern to create a fresh LessonProgress chain per new Enrollment; preserve all historical rows. |
| Lesson-specific criterion representation and publication validation | `NEW — REQUIRED` + `EDITORIAL DEPENDENCY` | Persist/validate only the approved four-category vocabulary; every Required Lesson criterion must be explicit and valid before publication. Actual Program 01 criteria remain editorial. |
| Evidence validation and category-specific server validators | `NEW — REQUIRED` | Implement authenticated, server-authoritative checks for each category; no validator is presently production-ready. |
| Explicit Quiz/Project Lesson mappings | `REQUIRES SEPARATE PO APPROVAL` | Approve each intended mapping and prove all relationships server-side; never infer mappings. |
| File readiness and authorized delivery | `EXTERNAL STORAGE DEPENDENCY` | Verify authorized owner/system actor, `MATERIAL` purpose, completed upload, durable object availability, readiness/safety/moderation, Enrollment entitlement at delivery, and deletion/takedown restrictions. The contract's File FK proves identity/relation only. |
| Reflection environment configuration and service validation | `NEW — REQUIRED` | Implement validated server-side integer setting in 20–2000; no client override or invalid fallback; keep Reflection optional/unscored/latest-answer-only. Variable name is an implementation detail. |
| Completion transitions, timestamps, retry/correction and aggregation | `NEW — REQUIRED` | Define and implement server-derived state transitions and atomic aggregation consistent with approved criteria; do not invent Program 01 criteria or claim present completion readiness. |
| API authorization, idempotency, transaction and error behavior | `NEW — REQUIRED` | Enforce trusted user, Enrollment ownership/lifecycle, Class/Version/Module/Lesson tuple, active-write checks, idempotency and rollback/fail-closed behavior. |
| Tests for new implementation | `NEW — REQUIRED` | Cover ownership, lifecycle, all category validators, relationship mismatches, retries, idempotency, rollback, ordering, publication rejection, and cross-Enrollment/version isolation before implementation is accepted. No tests were run for this audit. |

## 7. Approved standard technical decision closure

The Product Owner approved and the two decision records now record:

- **STD-URL — APPROVED:** maximum 2048 characters at API and storage boundaries; parsed HTTP/HTTPS only; reject malformed/unsupported schemes; no fetch/proxy; preserve path and query semantics; validity does not establish destination safety or availability.
- **STD-LABEL — APPROVED:** maximum 255 characters at API and storage boundaries; consistent Unicode character counting; UI may wrap or visually truncate but stored text is not silently truncated.
- **STD-REFCFG — APPROVED:** server-side environment variable controls the effective Reflection limit; integer 20–2000 inclusive; clients cannot override; validate server-side and do not silently fall back on invalid configuration; name is an implementation detail; preserve optional, unscored, latest-answer-only behavior.
- **STD-ARCH — APPROVED:** apply K-10 to Lesson and LessonResource; COMPLETED/ARCHIVED may read eligible historical materials without sequence restrictions and cannot mutate LessonProgress, Reflection, Quiz or Submission; Version must be PUBLISHED or ARCHIVED, never DRAFT; ACTIVE remains under approved lifecycle rules.
- **STD-FILE — APPROVED:** reuse existing `MATERIAL` File purpose; no new purpose solely for LessonResource. A File FK proves identity/relation only. Service validation must establish authorized owner/system actor, compatible purpose, completed upload, durable object availability, safety/readiness or moderation status, entitlement at delivery, and applicable deletion/takedown restrictions. These mechanisms are not claimed to exist absent source evidence.

These decisions settle design recommendations only. They do not authorize schema or implementation changes.

## 8. Test coverage and verification limitations

This audit performed source and contract inspection only. It did not execute tests, the application, SQL, migrations, or database connections. The schema contract represents the approved isolated post-0010 baseline, not a live-schema verification. Static source presence does not establish production deployment or runtime behavior. The prototype curriculum Quiz scorer is not proof of durable QuizAttempt history or Enrollment authorization. File upload completion, object durability, scanning/moderation, deletion/takedown and access delivery were not proven by the inspected source set and remain external dependencies.

## 9. Readiness matrix

| Area | Status | Basis |
|---|---|---|
| Existing ModuleProgress provisioning and tuple integrity | **READY — REUSABLE FOUNDATION** | Enrollment-scoped provisioning in a transaction plus composite Module/Class and Enrollment/Class integrity patterns. |
| Trusted session authentication | **READY — REUSABLE FOUNDATION** | Signed server session and account reload; Enrollment ownership is a separate required check. |
| Production Quiz/Project Lesson validators | **NOT YET IMPLEMENTED — EXPECTED BASELINE GAP** | No Lesson entities or Lesson mappings; Quiz prototype is JSON-backed and non-persistent. |
| Lesson-level acknowledgement and Reflection validators | **NOT YET IMPLEMENTED — EXPECTED BASELINE GAP** | No LessonProgress/Reflection storage or production validator. |
| Quiz/Project mapping | **REQUIRES SEPARATE PO APPROVAL** | No mapping is assumed; server-side relationship proof is required after approval. |
| File-backed resource readiness | **EXTERNAL DEPENDENCY** | Contract/source review did not establish all readiness and delivery mechanisms. |
| Actual Program 01 publication/completion | **EDITORIAL DEPENDENCY** | Program 01 stays DRAFT at Rp0; actual content, requiredness, criteria, resource rights and SME/project details remain unresolved. |
| Focused Migration Readiness Review | **READY TO ENTER** | No unexpected architectural blocker found. Review can design the minimum Lesson entities and relationships on the approved physical direction; category validators need not exist before that schema review. This audit grants no migration or implementation authority. |

## 10. Migration Readiness Review handoff

Proceed to a focused Migration Readiness Review against Alternative C and the approved physical decisions. Limit the review to the minimum Lesson entities, candidate keys/composite FKs, enrollment-specific progress provisioning, criteria/evidence storage, required lifecycle rules, and migration/verifier implications. Preserve migrations 0001–0010, existing legacy relations and K-42 terms. Do not create a Migration Plan or execute a migration under this audit.

Remaining dependencies for eventual implementation are: actual Program 01 editorial criteria/content and approvals; explicit PO approval for any Quiz/Project Lesson mappings; File readiness and delivery contract; category-specific validator and completion-state implementation; and separate authorization for any forward-only migration and implementation. The approved physical direction is ready to enter the focused review without reopening architecture or the five approved STD decisions.

## 11. Final conclusion

The existing ModuleProgress provisioning and relational integrity patterns are reusable foundations for a new Enrollment-scoped LessonProgress chain. Authentication is reusable, while Enrollment ownership, lifecycle entitlement, Lesson-specific criteria, evidence persistence, and category validators must be built. The four approved categories remain the complete pilot allowlist; none currently has a production Lesson validator. Lesson validator absence is an expected baseline gap because the approved baseline contains no Lesson tables.

The approved physical direction is suitable to proceed to a focused Migration Readiness Review. This conclusion does not approve Program 01 publication, learner-completion implementation, migration creation/execution, or any database change. Program 01 remains DRAFT at Rp0, and all separately identified editorial, mapping, storage and implementation dependencies remain active.
