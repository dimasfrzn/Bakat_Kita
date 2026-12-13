# Sprint 4M — Decision Closure and Migration Readiness

| Field | Value |
|---|---|
| Project | BakatKita |
| Phase | Phase 2 — Curriculum Architecture |
| Sprint | 4M |
| Assessment date | 2026-11-22 |
| Scope | Decision reconciliation and implementation-readiness planning |
| Implementation authorization | Not granted by this document |
| Database access or execution | Not performed |

## 1. Executive Result

Sprint 4M reconciles the current decision record and design artifacts before migration planning. K-01–K-42 in [DECISION_LOG.md](DECISION_LOG.md) remain authoritative and were not changed.

**Readiness: PARTIAL.** The stable ownership, versioning, publication, enrollment, and history rules are sufficiently defined for a logical target model and implementation planning. The Project Owner later resolved the physical Program table name to `programs`; the trace is recorded in [DECISION_LOG.md](DECISION_LOG.md), Section J. The Module ownership CHECK and trigger fallback have since been validated on isolated MySQL 8.4.3. Migration readiness still requires final DDL/index review and environment/data/recovery gates. No other product decision or implementation approval is inferred here.

Generic domain scaffolding and a logical 5A design can progress while content decisions remain open. Migration authoring and execution must preserve the blockers and approval gates recorded below. No database was connected to, SQL or DDL was executed, and no application source or migration was changed for Sprint 4M.

## 2. Source Authority and Status

| Source | Authority and use | Status |
|---|---|---|
| [DECISION_LOG.md](DECISION_LOG.md), K-01–K-42 | Binding project decisions and architecture constraints | Authoritative; unchanged |
| [PRD.md](../../../PRD.md) | Product requirements and open questions | Draft; approval status unchanged |
| [PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md](PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md) | Domain recommendation and design rationale | Proposal; not an approval record |
| [SPRINT_4K_FINAL_SCHEMA_AND_MIGRATION_BLUEPRINT.md](SPRINT_4K_FINAL_SCHEMA_AND_MIGRATION_BLUEPRINT.md) | Consolidated schema and migration plan | Design artifact; not executable DDL |
| [SPRINT_4L_PRODUCT_DECISIONS_AND_ENVIRONMENT_DISCOVERY_PREPARATION.md](SPRINT_4L_PRODUCT_DECISIONS_AND_ENVIRONMENT_DISCOVERY_PREPARATION.md) | Approval records and environment discovery preparation | Decisions pending; environments not verified |
| Sprint 4E and 4F curriculum and decision artifacts | Program 01 lesson titles, content status, and SME questions | Titles exist; completion criteria and requiredness are not approved |

The decision log is the policy authority. Recommendations in design documents do not become decisions merely because they appear in a later document. The simulated P9 decisions remain assumptions for the competition project; they do not change K-01–K-42 or authorize implementation.

## 3. Decision Closure Register

| Topic | Current disposition | Closure / action required |
|---|---|---|
| Program table name | **RESOLVED by Project Owner on 2026-11-22:** canonical physical table is `programs`. | Reconciled in Decision Log §C and traceable addendum §J. `/api/learning-programs` remains an API route name, not a table alias. |
| Class-to-Version cardinality | **DECIDED by K-39:** `classes.curriculum_version_id` is unique, so a Version has at most one Class across all Class statuses. K-32 separately allows at most one PUBLISHED Version per Program. | Preserve both as distinct invariants. Confirm the physical unique index and nullable expand/backfill behavior against the supported MySQL version and live data before migration. A replacement Class for the same Version is not allowed under K-39; use a new Version. |
| Published Class/Version/Path matching | **DECIDED relationship; physical migration design required.** Class references Version; a Class/Version/Path composite relationship must match the Program's CareerPath. Publication requires a validated pair. | Keep the composite FK and database publication guards in the reviewed design. Retain service validation and atomic publication under K-34. Do not treat an index alone as the entire publication rule. |
| Program title snapshot | **PROPOSED Option B; not approved.** Current catalog title and stable slug are distinct from historical Version content. | Keep the recommendation unchanged. Owner must decide snapshot fields, capture time, locale, rename/slug handling, and historical backfill. Do not silently encode Option B as final policy. |
| Version content immutability | **DECIDED in principle** for published curriculum versions; K-32/K-34 govern version rollover and atomic publication. | Define exact mutable fields and service/database enforcement in 5A. Existing enrollments remain bound to their Class and Version; never rebind history during rollover. |
| Program rollout | **OPEN.** K-02's 10 Programs/50 Modules/250 Lessons is a planning target, not a rollout approval. K-03 identifies Program 01 as the pilot and says later Programs await outlines. | Product owner must decide whether the MVP includes only Program 01 or additional Programs. Do not infer rollout approval from target counts. |
| Lesson inventory and requiredness | **NOT DECIDED.** Program 01 has 25 lesson titles; content, required/optional status, and validated completion criteria are not established. | SME/product owners must approve content, requiredness, and server-verifiable criteria. K-41 blocks publication when any required lesson lacks valid criteria. Do not invent criteria. |
| Program 01 project | K-40 establishes the name “Responsive Website”; its brief and Program-specific rubric remain unresolved. K-36/37/38 set general scoring and artifact rules. | Obtain the approved brief, criterion names/weights/minimums, and any project-specific artifact requirements. Do not infer the project is ready to publish. |
| Final Project and Program completion | K-15, K-35, and K-40 remain separate: project eligibility, project submission lifecycle, and whole-Program completion are distinct gates. | Preserve the separation. Do not let Project approval replace required lessons/evaluations or change their progress. |
| Assessment before enrollment | K-06 explicitly governs re-enrollment after a prior completed/archived enrollment. Existing product/API artifacts describe assessment as an enrollment prerequisite more broadly. | Keep current behavior unchanged. Product owner must resolve first-enrollment assessment scope against the existing PRD/API wording; do not attribute the broader rule to K-06 alone. |
| Required lesson/evaluation gate | K-41 requires server-verifiable criteria for every required Lesson before publication. K-35 and K-40 separately specify Module 05 project access/submission and Program-completion gates. | Model requirements explicitly and validate on the server. Do not assume every lesson or evaluation is required until approved. |
| Environment and legacy data | Development, Staging, and Production state are **NOT VERIFIED** in 4L; 4H-A was historical discovery, not current-state evidence. | Read-only environment discovery, backup/recovery evidence, schema inventory, row counts, orphan checks, and consumer inventory must precede migration authorization. No database access occurred in this sprint. |
| P1/P8/P10 and project policy | PRD decisions remain open, including pilot completion meaning (P1), rollout (P8), and mastery effects (P10). | Obtain explicit owner records before behavior depending on them is finalized. K-15/K-35/K-40 distinctions remain intact. |
| K-41/K-42 | **DECIDED.** K-41 is a publication criteria gate. K-42 selects `BIGINT UNSIGNED` target attempt counters and nullable `max_attempts` without default 4. | Do not restate these as unresolved product decisions. Physical details still require reviewed forward-only migration design and separate implementation approval. |

### 3.1 K-39 and K-32 Are Separate Constraints

K-39 decides that `classes.curriculum_version_id` is unique across all Class statuses. This is stronger than a constraint limited to PUBLISHED Classes and means a Version cannot receive a replacement Class after its first Class row is created. K-32 separately limits a Program to one PUBLISHED CurriculumVersion. The two uniqueness rules protect different relationships and both must appear in 5A.

The actual unique index implementation, treatment of legacy NULL values, and whether existing rows satisfy the invariant require schema/data verification. MySQL unique indexes permit multiple NULL values, so a nullable expand phase can support legacy rows, but service validation must prevent new incomplete Class rows and backfill must resolve existing rows before final non-null enforcement.

## 4. Target Integrity Model

These are the constraints safe to carry into a logical target design, subject to technical validation of the existing schema and supported MySQL version:

1. The physical relationship is `career_paths` → `programs` → `curriculum_versions` → `modules` → `lessons`.
2. A CurriculumVersion belongs to exactly one Program. A Program may have multiple historical Versions, with at most one PUBLISHED Version under K-32.
3. A Version may have at most one Class under K-39. A Class is the enrollment-facing unit and binds its Version and CareerPath consistently.
4. Published Class/Version publication is atomic under K-34. Archive the old published pair and publish the new pair in one transaction with consistent Program-level locking. Preserve service checks even when database constraints exist.
5. Module ownership is Version-based, with CareerPath/skill relationships retained. During transition, the owner-presence predicate documented in Sprint 4H-C rejects a Module with neither legacy Class nor CurriculumVersion ownership. The direct CHECK and a `BEFORE INSERT`/`BEFORE UPDATE` trigger pair were both validated on isolated MySQL 8.4.3 with the candidate FKs using RESTRICT. The direct CHECK is selected for that topology; composite FKs enforce tuple matching when child columns are populated. Service validation remains responsible for allowed transition states. New Modules must follow the approved target state; do not use transitional NULLs as an ordinary creation path.
6. Lesson and learning history remain version-bound through Module and Class. Enrollment continues to reference `class_id`; progress and reflection must not cross enrollment, Class, Version, or Module boundaries. Historical rows must not be silently rebound to a newer Version.
7. New Class rows require a Version and matching Path. Legacy rows that lack a Version may only remain during an approved, explicitly scoped backfill state; service validation prevents new legacy-form rows.
8. Requiredness and completion criteria are explicit data, not inferred from Lesson title or position. Publication validation checks every approved required Lesson's server-verifiable criteria as required by K-41.
9. Enrollment, lesson, evaluation, and Final Project access remain service-enforced. Database constraints do not replace authorization, publication eligibility, attempt allocation, idempotency, or lifecycle checks.
10. Preserve `published_path_key` until a reviewed replacement guard is implemented and verified. Do not remove a legacy guard solely because a target guard is proposed.
11. Keep migrations 0001–0008 immutable. Any schema evolution is forward-only and requires a separately approved migration plan.

## 5. Directly Implementable Work and Deferred Work

### 5.1 Safe to Plan or Build Independently of Unresolved Content

- Entity and relationship scaffolding for `programs`, CurriculumVersions, Classes, Modules, Lessons, Enrollments, and version-bound learner history.
- Generic ownership, foreign-key, uniqueness, and publication validation layers that preserve K-32, K-34, K-39, K-41, and K-42.
- Generic service contracts, authorization boundaries, transaction design, and tests for already-decided lifecycle rules, provided they do not invent lesson criteria or project policy.
- Schema contract and migration verification design, including preflight checks for duplicates, orphans, null ownership, published pair consistency, and legacy row mapping.
- A provisional 5A logical model and a physical design draft that marks unresolved name-dependent objects and indexes explicitly.

“Safe to plan” is not migration authorization. Any code change remains subject to the applicable sprint scope, review, and separate approval requirements.

### 5.2 Deferred Until Evidence or Owner Decision

- API/repository mapping from `programs` to the existing `/api/learning-programs` route namespace.
- Program title/description snapshot policy and historical title backfill.
- MVP Program rollout beyond the established pilot boundary.
- Lesson content, requiredness, completion criteria, resource mapping, and publication readiness.
- Program 01 project brief and criterion-specific rubric; project-specific artifact rules.
- First-enrollment assessment prerequisite scope; P1, P8, and P10 policy; other open PRD values.
- Legacy row classification and mapping, actual row-level migration impact, and environment-specific recovery plan.
- Migration authoring/execution until environment, backup, rollback/recovery, data, and approval gates are satisfied.

## 6. Sprint 5A Handoff

5A may produce the complete **logical** target model now and a **provisional physical** draft that calls out the unresolved physical table name. Its deliverables should include the ERD, entity matrix, data dictionary, nullability/ownership states, PK/FK/unique/CHECK catalog, index design, schema contract, history rules, publication/enrollment transactions, backfill assumptions, preflight queries as reviewed design artifacts, and forward-only migration phases.

The design must show both K-39's all-status unique Class-per-Version invariant and K-32's one-PUBLISHED-Version-per-Program invariant. It must preserve all Sprint 4H-C transitional Module ownership states and the ownership CHECK without claiming that the CHECK enforces migration eligibility. It must retain unresolved product fields as pending decisions, not choose defaults silently.

The Project Owner has resolved the canonical Program table name to `programs`; Sprint 5A records the physical design. 5B remains blocked until final DDL/index review, relevant environment/data checks, backup and recovery evidence, and required migration authorization are satisfied. Lesson content decisions need not block generic schema planning, but they block publication-ready Program 01 data and any migration that assumes unapproved criteria or requiredness.

## 7. Sprint 4M Exit Checklist

| Check | Result |
|---|---|
| Read actual Decision Log K-01–K-42 and preserve it | PASS |
| Reconcile 4K/4L and architecture/PRD sources without changing their status | PASS |
| Record the Program table name with traceable owner decision | PASS — `programs`, Decision Log §J |
| Distinguish K-39 Class-per-Version uniqueness from K-32 published-Version uniqueness | PASS |
| Preserve K-15/K-35/K-40 separation and K-41/K-42 decisions | PASS |
| Identify product, content, data, environment, and migration approval gates | PASS |
| Verify actual environment or legacy rows | NOT PERFORMED; not authorized in this documentation closure |
| Approve final physical schema or migration | NOT APPROVED |

**Exit status: PARTIAL / OWNER AND EVIDENCE DEPENDENCIES OPEN.** Sprint 4M closes the source reconciliation and readiness register. It does not close owner decisions or authorize migration work.
