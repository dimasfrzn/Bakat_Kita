# Sprint 5B-J — Consumer Handoff Gap Report

**Basis:** static inspection of current routes/pages and the Sprint 5B-G compatibility audit, reconciled to PO-H01–PO-H10 and K-01–K-42. No application source was changed. The identified current reads/writes are implementation evidence, not proof of database behavior or migration readiness.

## 1. Consumer inventory

| Consumer | Current legacy reads/writes | Target contract impact | Handoff state / risk |
|---|---|---|---|
| Enrollment API `app/api/enrollments/route.js` | POST accepts `careerPathId`; reads `career_paths`, `path_skills`, assessment attempts/results, published `classes` by `career_path_id`, `modules` by `class_id/career_path_id`, Enrollment/Roadmap; writes Enrollment, Roadmap, RoadmapItems, ModuleProgress in one transaction. It locks the User row. | Resolve Program slug/ID to the approved Program/Version/Class publication pair without trusting client ownership; Enrollment remains Class-anchored. Add K-06 attempt allocation only after a reviewed physical contract and source preflight. Preserve active-global guard. | **PENDING / HIGH CUTOVER RISK.** Existing handler remains Path/Class based and does not implement target Version joins or K-06 `attempt_no`. Do not rebind historical Enrollment. |
| Dashboard `app/api/dashboard/route.js` | Reads CareerPath/PathSkill, assessments/Discovery, Class, Enrollment, Roadmap, ModuleProgress and Enrollment StatusHistory; projects status/progress through original Class. | Add Program/Version display using the historical Class/Enrollment chain; never choose latest Version for old records. Preserve Path assessment and Discovery. | **PENDING.** Regression for multiple Versions, archived/repeated Enrollment and StatusHistory identity is required. |
| Roadmap/Learning `app/api/roadmap/route.js` and client views | GET is USER-only; selects active Enrollment→Class→CareerPath; reads RoadmapItems, Modules by `class_id`, ModuleProgress, Skills and Materials; returns Material body/URL in response. No Lesson completion write route was found in the Sprint 5B-G source audit. | Replace/add Version-specific Module/Lesson read model; server computes K-14 unlock and K-15 completion; locked Lesson response must hide body/resources and locked START returns 409. Preserve Module Quiz at Module level under K-17. | **PENDING / HIGH CUTOVER RISK.** New Lesson API/service, authorization, lock concealment and historical tests are absent. Legacy Material reads cannot be retired until handoff. |
| Skill Gap `app/api/skill-gaps/route.js` | GET uses CareerPath/PathSkill and assessment results plus completed ModuleProgress joined through Enrollment/Class/Module. | Continue PathSkill as assessment prerequisite and use Version history only to attribute learning progress. ProgramSkill is catalog association, not a replacement for PathSkill. | **PENDING.** Test same Path across Programs/Versions, no double count and original Enrollment attribution. |
| Public CareerPath catalog `app/api/career-paths/route.js`, `app/(public)/career-paths/**` | Reads active `career_paths`, `path_skills`, `skills`; public identity is CareerPath slug. | Introduce `programs` catalog using globally unique lowercase URL-safe Program slug and qualifying PUBLISHED Version. Existing Path links remain distinct; any redirect/alias needs a separate policy. | **NOT IMPLEMENTED.** No target Program catalog/API handoff exists. No slug crosswalk inferred. |
| Course detail/start `app/(public)/program-belajar/**`, static course catalog, enrollment POST | Static slug maps to CareerPath; published Class queried by Path; client posts `careerPathId`. | Explicit static-slug→Program mapping and Program→Version→Class resolution; server verifies pair and policy. Program title is current catalog label; historical Enrollment uses immutable Version snapshot. | **NOT IMPLEMENTED.** PO-H10 requires immutable ID mapping; no crosswalk or title evidence produced. |
| Skill Assessment APIs `app/api/skill-assessment/**` | Assessment attempts/results/questions are CareerPath/PathSkill based and user-owned. | Preserve existing Path ID ownership/scoring; Program navigation is optional and requires explicit mapping. | **REVIEWED, NOT CUTOVER-READY.** No Program FK is required by current policy; tests still needed before claiming compatibility. |
| Discovery APIs `app/api/career-discovery/**` | Discovery is optional; attempts/answers/recommendations relate to CareerPath and user. | Keep optional Path-based recommendation flow; never make it a new enrollment prerequisite. | **REVIEWED, NOT CUTOVER-READY.** Program links require explicit mapping. |
| Admin authoring/moderation | Current Admin is placeholder; no target Program/Version authoring/publish service evidenced. | Implement role-protected Program, Version, Class moderation and atomic publication; enforce PO-H01–H05 and K-32/K-39. K-41 blocks publish. | **NOT IMPLEMENTED.** Publication must stay disabled. |
| Mentor, Submission, Review/Assignment, Certificate | Existing schema objects exist; consumer workflows/backend endpoints were absent in Sprint 5B-G audit. | Preserve original Class/Version, Submission/Rubric/reviewer, Certificate Enrollment and replacement-chain history. K-42 remains `BIGINT UNSIGNED`. | **NOT IMPLEMENTED / NOT VERIFIED.** Schema existence does not establish workflow implementation. |

## 2. Legacy ownership and history risks

- `career_paths.id` and `programs.id` are distinct identities. `programs.career_path_id` expresses a relationship; no numeric equality is assumed.
- Existing Class→CareerPath and Module→Class/CareerPath fields remain in active consumers. Candidate Version ownership does not authorize removing them.
- Enrollment still references original `class_id`. Its Version is reached only through an explicit, validated Class→Version association. No automatic latest-Version rebinding is allowed.
- ModuleProgress, Quiz/QuizAttempt and Project/Submission/Review history remains attached to its original ModuleProgress/Module/Class chain. K-17 keeps scored Quiz at Module level; do not translate Quiz attempts into Lesson criteria or Reflection.
- Material/File content remains in the legacy handoff until a mapped Lesson and PO-H07-compliant resource are validated. Missing File or URL is not replaced with a guessed locator.
- Public catalog/course static slug, CareerPath slug, Program slug, Program ID, Version ID and Class ID are distinct values unless an immutable-ID ledger establishes a mapping.

## 3. Contracts and regression gates

Before consumer cutover, specify route inputs/outputs and auth ownership for each workflow, then test: Program/Path identity separation; slug availability and normalization; atomic Version/Class publication and K-32/K-39 independence; old Enrollment display after republish; K-06 repeat attempt and active-global behavior; K-14 locked 409 and response concealment; K-15 server-derived completion; K-16 Module order; K-17 Reflection/Quiz distinction; K-42 project counter history; and File ownership/access-ready filtering.

Admin, Mentor, Submission, Review/Assignment and Certificate work require explicit contracts and implementation before any claim that their paths are compatible. No legacy column or data source can be retired based on static inspection alone.

## 4. Status

- Static consumer inventory: **REVIEWED** from route/page files and Sprint 5B-G audit.
- New Program Domain consumer implementation: **NOT IMPLEMENTED**.
- Runtime regression and database behavior: **NOT VERIFIED**.
- Historical mapping/crosswalk: **PENDING** immutable source-ID evidence.
- Consumer cutover: **NOT READY**; legacy structures remain required.
- Application code: **UNCHANGED** in Sprint 5B-J.
