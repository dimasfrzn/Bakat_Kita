# Program Domain Architecture Proposal

**Status:** proposal only; implementation and schema changes are not authorized by this document.
**Scope:** Track B of Sprint 3. No application/API code, schema, migrations, seed data, or existing enrollment contract has been changed.
**Decision authority:** `DECISION_LOG.md` K-01–K-42 is authoritative. This document analyzes and translates those decisions; it does not add decisions.

## 1. Executive recommendation

Model Program as a stable learning offer belonging to one Career Path. Keep curriculum releases immutable and versioned. A CurriculumVersion owns its ordered Modules; Modules own Lessons. A Class is the delivery/publication pair for a CurriculumVersion, not the parent of Modules. Enrollment continues to reference `class_id`, thereby pinning the learner to a specific version and delivery context.

Conceptual domain relationships:

```text
CareerPath 1 ── N Program 1 ── N CurriculumVersion 1 ── N Module 1 ── N Lesson
                                      │ 1
                                      │
                                      0..1 Class ── N Enrollment
```

The `0..1` pairing is allowed while a version is DRAFT. Publication requires exactly one valid Class for that version; the publication service checks existence and state in the same transaction. A published Class references exactly one version. The Class pairing does not transfer Module or Lesson ownership to Class.

Participant selection and access are separate from enrollment prerequisites:

```mermaid
flowchart TD
  A[Career Discovery optional] --> B[Recommendations]
  B --> C[Browse catalog]
  D[Skip Career Discovery] --> C
  C --> E[Open Program detail]
  E --> F[Choose Program]
  F --> G[Complete CareerPath Skill Assessment prerequisite]
  G --> H[Enroll in Program]
```

Both routes allow browsing, opening details, and choosing a Program without a Career Discovery result or Skill Assessment result. Skill Assessment is required only when the participant submits an enrollment request, under K-06 and the current all-`path_skills` prerequisite. Career Discovery recommends; it neither gates nor limits Program choice.

## 2. Evidence and current state

### 2.1 Sources inspected

- `docs/srs/phase-2-curriculum/DECISION_LOG.md` (K-01–K-42; in particular K-02, K-03, K-05–K-16, K-32–K-34, K-39, K-41).
- `docs/srs/phase-2-curriculum/AUDIT_TAHAP_5_REPORT.md` and the read-only Stage 5 schema verification results.
- `docs/srs/phase-2-curriculum/DATABASE_DESIGN_PROPOSAL.md`, `API_DESIGN_PROPOSAL.md`, `API_CONTRACT.md`, and `DATABASE_TECHNICAL_DESIGN.md`.
- `docs/srs/phase-1-audit/DATABASE_ERD_AUDIT.md`, `PRD.md`, migrations `0001`–`0008`, `bakatkita-db/db/contract/schema-contract.json`.
- `lib/elearning/course-catalog.js`, `app/api/enrollments/route.js`, the existing Career Path, Skill Assessment, roadmap, module progress, and Skill Gap implementations.

### 2.2 Current database and application facts

| Concern | Current verified state | Consequence for Program architecture |
|---|---|---|
| Database integrity | Stage 5 reports MySQL 8.4.3, 53 domain tables, 90 foreign keys, 64 unique constraints, 16 generated columns, 12 checks; the live schema matched the checked-in schema contract. | Treat the contract and migrations as a reliable description of the audited legacy model, not as an already implemented Program model. |
| Career Paths and skills | `career_paths` and `path_skills` exist; audit snapshot had 3 active paths and 16 path-skill links (6/5/5). | Keep the Path identity and skill links. Program associations must not replace or rewrite these relationships. |
| Program catalog | `lib/elearning/course-catalog.js` contains a local array of 10 named/slugs mapped to three Career Path slugs. It is presentation/catalog configuration, not a database Program table or proof of published curriculum. | A catalog entry is not sufficient to authorize enrollment or claim content exists. The future database catalog should be backed by published records. |
| Class and Module | `classes` currently has `career_path_id` and a generated unique guard for one published Class per Path. `modules` currently has `class_id`, `career_path_id`, `primary_skill_id`, `position`, and an active-skill uniqueness guard. | The present model makes Modules Class-owned and constrains delivery per Career Path. This conflicts with K-39 and cannot represent multiple Programs/versions on one Path as required. |
| Enrollment / roadmap | `enrollments.class_id` is the delivery anchor. Roadmaps and progress are constrained to enrollment/class/module; `POST /api/enrollments` currently accepts `careerPathId`, selects a published Class on that Path, checks completed assessment results for the Path's skills, builds a roadmap, and initializes module progress in a transaction. | Preserve the enrollment-to-Class anchor and history. A future Program selection must resolve a specific published Program/version/Class before creating enrollment; do not silently move existing enrollment. |
| Assessments | Existing Skill Assessment APIs accept Path and Skill identifiers and validate skills through `path_skills`; assessment is an enrollment prerequisite in the current flow and K-06 retains that prerequisite. | Do not turn Career Discovery into a prerequisite or infer new Program-specific scoring/assessment rules. |
| Learning content/progress | Existing schema has `materials`, `module_progress`, and `material_progress`; it has no `learning_programs`, `curriculum_versions`, `lessons`, `lesson_resources`, `lesson_progress`, or `lesson_reflections`. The Stage 5 audit found zero rows in inspected e-learning content and transaction tables. | New learning content entities are a proposal, not populated production curriculum. Empty catalog/roadmap states must remain honest until approved records exist. |
| Audit limits | Stage 5 checked schema and code; the e-learning transaction tables inspected were empty. | Constraints can be described, but behavior with populated curriculum and concurrent transactions still needs implementation and integration testing. |

The current enrollment route and local catalog are not changed by this proposal. The existing `careerPathId` endpoint contract remains untouched in this sprint. The target `programId` contract already appears in the authoritative K-08 and existing API proposal; implementing that target is a separate approval gate.

## 3. Domain responsibilities and boundaries

| Entity | Responsibility | Must not be conflated with |
|---|---|---|
| CareerPath | A broad career direction and the existing set of skills/targets (`path_skills`). It supports discovery recommendations and Path-level Skill Gap aggregation. | A Program, a specific curriculum release, or a learner's enrollment. |
| Program | Stable catalog identity for a coherent learning offer associated with one Career Path; has title/slug/description and lifecycle independent of individual releases. | CareerPath, Class, or CurriculumVersion. A static array entry is not a persisted published Program. |
| ProgramSkill association | Declared mapping of skills within a Program's intended scope, constrained to `path_skills` for its Career Path. It supports catalog scope and planned-vs-actual coverage analysis without replacing `path_skills`. | A change to Path-level target levels/weights, Skill Assessment prerequisites, or Skill Gap aggregation. Reuse of one skill across multiple Programs must remain valid. |
| CurriculumVersion | Immutable content/structure release of a Program. Owns ordered Modules and, through them, Lessons and version-bound resources. | Class or a mutable alias for the current Program. |
| Class | Delivery/publication context paired to one CurriculumVersion and retaining existing owner/mentor and moderation context. A published CurriculumVersion is paired with exactly one Class; a draft may exist without one. | Parent/owner of Module or Lesson content. |
| Module | Ordered unit within one CurriculumVersion. Carries learning requirements and references its primary skill within the owning Path's `path_skills`. | A class-specific content record or a Program-wide reusable mutable unit. |
| Lesson | Ordered learning unit within a Module, with approved content/resources and server-verifiable completion criteria. | `materials` automatically; the current material rows do not yet express the decided Lesson semantics. |
| Skill Assessment | Existing learner assessment per Career Path and skill; its attempt/results are owned by the participant and are evidence for the current prerequisite and Skill Gap model. | Career Discovery or a new Program-specific assessment without explicit product rules. |
| Enrollment | Participant's active/completed/archived participation in one Class; by following the Class-to-Version pair it pins content/version history. | A generic Program subscription or a pointer that is silently updated to latest curriculum. |
| Learning Journey | The enrollment-scoped roadmap, module/lesson progress, reflections, evaluations, and project state. It records one participant's path through the bound version. | The global catalog or shared curriculum content. |

## 4. Target relationships and integrity rules

The following are design targets from K-01/K-32/K-34/K-39 and the existing database proposal, not current schema facts.

1. `career_paths.id` → `programs.career_path_id`: one Career Path to many Programs. A Program belongs to exactly one Path. Keep the key to the actual existing `career_paths` table; avoid a duplicate Path entity.
2. `programs.id` → `curriculum_versions.program_id`: one Program to many CurriculumVersions. Version identity is unique within a Program. At most one version per Program may be `PUBLISHED` (K-32).
3. `curriculum_versions.id` → `modules.curriculum_version_id`: one version to many Modules, ordered by a unique positive `position` within that version. Modules belong to the version, not the Class (K-39).
4. `modules.id` → `lessons.module_id`: one Module to many Lessons, ordered by unique positive `position` within that Module. A lesson's structured criteria are versioned with its owning content and validated server-side (K-12, K-41).
5. `classes.curriculum_version_id` → `curriculum_versions.id`: nullable while a version is DRAFT; unique so one CurriculumVersion is paired to at most one Class and each Class references at most one CurriculumVersion. A foreign key proves that a referenced version exists, and UNIQUE prevents a second Class for the same version. Neither constraint proves that every PUBLISHED version has a Class. Before committing publication, the service must load and validate exactly one paired Class and publish both records atomically. A draft may have no Class; a published version must have one valid pair (K-39).
6. `enrollments.class_id` → `classes.id` remains the participant's immutable delivery binding. With the unique Class/version pair, enrollment resolves the exact curriculum version without adding a mutable `program_id` as a second source of truth. If denormalized Program/version IDs are later proposed for query efficiency, composite FKs must prove they agree with `class_id`; they must not independently change enrollment identity.
7. Every module/lesson progress, roadmap item, quiz, and project relation must prove that its content is in the CurriculumVersion paired with the enrollment's Class. Use existing composite candidate-key patterns and FKs where feasible, plus server ownership checks. A participant ID or enrollment ID supplied by the client is never trusted.
8. `modules.primary_skill_id` must remain consistent with the Career Path through the Program/Version and with `path_skills`. More than one Module may use the same Path skill. The recommended `program_skills` association must reference a valid `(career_path_id, skill_id)` pair; it cannot weaken existing `path_skills` integrity or alter assessment/Skill Gap rules.
9. Do not impose the planning totals (3 Paths, 10 Programs, 50 Modules, 250 Lessons, 10 Final Projects) as row-count constraints or seed content. K-02 explicitly treats these as planning baseline; K-03 limits implementation-ready curriculum to the Program 01 pilot (5 Modules, 25 Lessons). Other Programs need approved outlines/content.

### Candidate table shape (proposal; exact types/names require migration design)

| Proposed table | Candidate key and principal columns | Essential integrity / index intent |
|---|---|---|
| `programs` | PK `id`; FK `career_path_id`; stable `slug`, `title`, `summary`, lifecycle/visibility fields and timestamps. | Unique stable slug; index `(career_path_id, status)`; candidate key `(id, career_path_id)` required for path-consistency FKs. Do not equate Program status with Class or version publication state. |
| `program_skills` | Columns `program_id`, `career_path_id`, `skill_id`, plus optional approved display/order metadata; composite PK `(program_id, skill_id)`. | Composite FK `(program_id, career_path_id)` to `programs` and `(career_path_id, skill_id)` to `path_skills`; indexes by Program and skill. The duplicated path key enables cross-Path integrity. This records intended Program scope; do not copy Path target levels/weights or change assessment/Skill Gap rules. |
| `curriculum_versions` | PK `id`; FK `(program_id, career_path_id)`; `version_no`, status `DRAFT/PUBLISHED/ARCHIVED`, timestamps. | Unique `(program_id, version_no)`; generated/conditional unique key enforcing one PUBLISHED version per Program; index `(program_id,status)`. No UPDATE to published content except the controlled transition to ARCHIVED. |
| `classes` additions | Existing PK and owner/lifecycle columns; add `curriculum_version_id` and preserve `career_path_id` if needed for composite checks. | Unique `curriculum_version_id`; composite FK ensures Class and version share the same Program Path. Replace current published-per-Path guard with a separately scoped published-per-version guard. Version-level and Program-level published uniqueness are distinct. |
| `modules` ownership change | PK `id`; replace direct `class_id` ownership with `curriculum_version_id`; retain `primary_skill_id`, `position`, active state. | Unique `(curriculum_version_id, position)`; composite FK through Program Path to `path_skills`; do not keep a Class parent FK for content ownership. Whether inactive historical rows need a generated conditional key should be decided against actual access/query semantics. |
| `lessons` | PK `id`; FK `module_id`; `position`, title, content type/body as approved, required flag and structured completion criteria in an approved representation. | Unique `(module_id, position)`; index module/order; FK ensures content is reachable through its version. No fabricated content or completion criteria. |
| `lesson_resources` | PK `id`; FK `lesson_id`; resource type, approved file/URL reference, position, publication/visibility fields. | Unique lesson/position; ownership and file publication checks; index lesson/order. Do not add resource rows without real approved sources. |
| Learning Journey child tables | Enrollment-scoped lesson progress/reflections and version-consistent roadmap/module progress, while retaining existing quiz/project records where compatible. | Unique per enrollment/content identity; composite FKs prove enrollment Class is paired to the content's version. The existing `module_progress` and `material_progress` do not represent lesson-specific completion/reflection semantics. |

The exact column types, nullability, generated expressions, delete rules, constraints, and index names require a focused schema design review against MySQL 8.4 and the current contract. This proposal intentionally does not produce executable DDL.

## 5. ProgramSkill and Career Path assessment

### Recommendation: retain `program_skills` as a declared-scope relation

The proposal recommends a `program_skills` join table. It represents the intended skill scope of the stable Program, which can be displayed in a Program catalog/detail and compared with the skills actually covered by a particular CurriculumVersion. Without this relation, catalog scope would have to be inferred from the current version's Modules; that loses the distinction between intended Program scope and version-specific delivered coverage and cannot describe an approved Program scope before its first curriculum is complete.

Design boundaries:

- Each Program belongs to exactly one Career Path. Each `(program_id, skill_id)` declaration must reference a skill already present in that Program's Path's `path_skills` relation. Use a composite foreign key or equivalent database-enforced path consistency.
- A skill may be declared by multiple Programs on the same Path. The pair `(program_id, skill_id)` is unique; do not make `skill_id` globally unique across Programs.
- Store only the Program-to-skill membership and, if approved for display, ordering/label metadata. Do not copy `path_skills.target_level` or `weight`, and do not make `program_skills` a second source of truth for those values.
- Catalog skill badges/descriptions can use declared `program_skills` rows. Learning coverage analysis should compare that intended set with actual `modules.primary_skill_id` values in each CurriculumVersion. Do not claim coverage for a skill without actual module evidence.
- Publication validation should ensure each Module's `primary_skill_id` is a valid skill for the owning Career Path. The ProgramSkill set may describe broader intended scope; it does not mean every version already teaches every declared skill.

### Skill Assessment remains Path-based

The current Skill Assessment remains CareerPath/skill-based. Assessment attempts validate membership through `path_skills`; the current enrollment route requires completed results for every skill in the selected Path. K-06 keeps assessment as an enrollment prerequisite. Neither Program catalog browsing, Program detail, nor selecting a Program requires an assessment result. The result is checked only when the participant attempts enrollment.

Do not narrow that prerequisite to the skills in `program_skills`. Do not change assessment endpoints, answer validation, scoring, cooldown, ownership, or Skill Gap. K-11 continues to aggregate completed-module evidence across the participant's enrollments on the same Career Path and does not auto-fill mastery from ProgramSkill declarations.

A future change from all Path skills to a Program-specific prerequisite would require an explicit product decision and compatibility review. It remains an open future decision, not target behavior in this proposal.

## 6. Catalog selection, Skill Assessment, enrollment, and Learning Journey

The current application contract is unchanged by this proposal. The following separates discovery and choice from the assessment gate for enrollment.

### Participant path

1. **Browse catalog:** the participant may view available Program listings without a Career Discovery result or Skill Assessment result.
2. **Open Program detail:** the participant may inspect an available Program and its real published outline/content without either result. Unavailable or unpublished data is represented as unavailable/empty, not synthesized.
3. **Choose Program:** choosing or recording a Program selection is allowed without Career Discovery or Skill Assessment. Career Discovery recommendations can link to matching Programs but do not filter or authorize the catalog.
4. **Skill Assessment:** assessment stays CareerPath/`path_skills` based. It is not a prerequisite to browse, open detail, or choose. The current rule requires completed assessment results for all skills in the selected Career Path before enrollment.
5. **Enroll:** only at this step does the server validate the Skill Assessment prerequisite, authenticated participant, selected Program and its Path, a current PUBLISHED CurriculumVersion/Class pair, and the one-global-ACTIVE-enrollment rule.

### Enrollment behavior

Target behavior is already established by K-05–K-10 and K-32–K-34; this proposal does not change those decisions:

- A future enrollment request uses positive integer `programId` (K-08). The service resolves the current PUBLISHED CurriculumVersion and its paired PUBLISHED Class under the Program publication lock. The assessment prerequisite is the entire Career Path's current `path_skills` set, not a ProgramSkill subset.
- If the participant already has an ACTIVE enrollment on the requested Program, return that same enrollment even if its bound Class/Version has since been archived (K-07/K-33). If they have an ACTIVE enrollment on another Program, return controlled 409; do not return the other enrollment as if the requested choice succeeded.
- Enrollment still stores `class_id`; it does not point to a floating “latest version”. Re-enroll after COMPLETED/ARCHIVED binds the latest published version, starts a new attempt with empty new progress/roadmap/reflection state, and preserves prior history read-only (K-06).
- Roadmap rows are generated from Modules in the enrolled version. For Program enrollment, copy `modules.position` to `roadmap_items.position`; later Program Module N unlocks only after N-1 is COMPLETED. Retain `orderModulesByPrerequisite` for legacy Path enrollments without changing their saved roadmaps (K-16).
- Lesson unlock state is computed server-side in order (K-14). The server owns completion and updates lesson and affected module progress atomically when the completion evidence and required evaluations satisfy approved criteria (K-12, K-15). Until lesson criteria are approved, only `START` is accepted. K-41 publication validation prevents publishing required lessons without valid server-verifiable criteria.
- COMPLETED/ARCHIVED enrollments keep read access to their bound content as specified by K-10/K-30, while mutations are denied. Archiving a Class or version does not rewrite or invalidate the enrollment's version history.

The audited database had no Class, Module, enrollment, or progress rows, and no Program/Version/Lesson schema. Runtime behavior for this target cannot be demonstrated from Stage 5 data and requires implementation plus populated integration fixtures under an approved future stage.

## 7. CurriculumVersion/Class pairing and publication

Use immutable release semantics (K-01, K-32–K-34, K-39):

- **Pair cardinality:** one CurriculumVersion can be paired with at most one Class, and each Class can reference at most one CurriculumVersion. A DRAFT CurriculumVersion may have no Class. A CurriculumVersion may become PUBLISHED only when exactly one valid paired Class exists; that Class must also satisfy its required moderation/publication state.
- **Database responsibilities:** a nullable `classes.curriculum_version_id` foreign key can ensure an assigned version exists; UNIQUE on that column enforces at most one Class per version. A separate generated/conditional unique guard enforces at most one PUBLISHED version per Program, and another scoped guard enforces at most one PUBLISHED Class per version. These guards protect cardinality and concurrent writes. A foreign key and unique key alone do not guarantee that every PUBLISHED CurriculumVersion has a Class.
- **Publication service responsibilities:** before changing publication state, the service validates that the candidate is DRAFT, loads exactly one paired Class, checks Class/version/Program/CareerPath consistency, verifies the Class is eligible and not already published, and validates all publication requirements. It rejects publication if the pair is missing or invalid. This existence and state validation is required because ordinary FK/UNIQUE constraints cannot require a child row conditionally based on a parent status.
- **Atomic version switch:** lock the Program row; revalidate the candidate and current published version while holding the lock; archive the old published version first; publish the new version and its Class in the same transaction; commit only if all state transitions succeed. Roll back the entire transaction on any failure. Enrollment resolves the current pair using the same Program-level lock protocol so it cannot observe an intermediate state (K-32, K-34).
- Published CurriculumVersion content and structure are immutable. Corrections create a new version. Existing enrollments remain bound to their original Class/version; new enrollment and re-enrollment use only the latest published version/Class pair (K-01, K-10, K-32, K-33).
- **Lesson readiness:** Program 01 is the approved pilot scope (5 Modules, 25 Lessons, K-03). The outline/titles are not, by themselves, approved lesson content or completion rules. Approved Lesson content and per-lesson completion criteria must be available before publication. K-12 requires server validation of completion; K-41 requires every required Lesson in the version to have structured, valid, server-verifiable criteria at publication. If any are missing or invalid, publication is rejected and the version stays DRAFT. Do not invent Lesson material or criteria.
- Modules and Lessons remain owned by CurriculumVersion through their parent relationship. Do not copy the curriculum tree per Class or enrollment; learner-specific progress belongs to the Learning Journey.

## 8. Alternatives

| Option | Description | Advantages | Costs and risks | Assessment |
|---|---|---|---|---|
| A — Stable Program + immutable CurriculumVersion + one Class pair per published version | Program identifies the offer; version owns Modules/Lessons; Class is delivery/publication context; enrollment keeps `class_id`. | Directly matches K-01/K-32/K-34/K-39; preserves current enrollment anchor; supports multiple Programs on a Path and historical curriculum access; separates catalog identity from release. | Requires forward schema changes, content ownership migration, path/class/module query updates, publication locking, and explicit historical mappings; composite FK design is nontrivial. | **Recommended.** It aligns with the Decision Log and existing class-based enrollment without treating Class as curriculum owner. |
| B — Treat each Class as a Program/version | Add stable metadata to Class and create a new Class for every revision. | Less conceptual change for current enrollment and some existing routes; simple lookup from enrollment. | Conflates stable offer, version, and delivery; makes one Program's history/unique publication rule awkward; leaves Modules Class-owned contrary to K-39; direct conflict with final decision. | Reject unless K-39 is formally changed by the owner; not a compatible implementation choice. |
| C — Static/local catalog plus current Path/Class/Module schema | Continue using course-catalog array and treat each item as a link to a Path/Class. | No immediate database migration; catalog preview can be shown quickly. | Does not persist Program identity, cannot reliably select among multiple Programs on one Path, cannot version curricula as specified, and cannot truthfully guarantee enrollment/content belongs to a named Program. | Suitable only as non-authoritative preview; does not satisfy the target domain model. |
| D — Duplicate all content per Class or per enrollment | Copy Modules/Lessons into each Class or participant journey. | Isolates each delivery and makes some legacy queries appear straightforward. | Duplicates immutable content, creates inconsistent edits and version lineage, inflates migration/data risk, and conflicts with Modules owned by CurriculumVersion. Per-enrollment copies also confuse shared curriculum with learner state. | Reject; content belongs to CurriculumVersion and learner state belongs to Enrollment. |

## 9. API and frontend impact (proposal only)

### Existing surfaces to preserve

- `GET /api/career-paths` remains the Path discovery surface.
- Career Discovery endpoints/pages remain optional recommendation flow.
- Skill Assessment endpoints remain Path/skill-based and retain existing authentication, answer validation, scoring, cooldown and attempt ownership.
- `GET /api/skill-gaps` continues Path-based calculation using assessment evidence and completed module evidence across the same Path; no mastery auto-fill.
- Existing `POST /api/enrollments` continues to work under its current Career Path contract until a separate compatibility release. Do not change it as part of this proposal.
- Existing legacy Path-based roadmap ordering and stored roadmap rows are not rewritten.

### Target APIs for a separately approved implementation

The existing API design proposal describes a catalog shape such as `GET /api/learning-programs?careerPathId=` and `GET /api/learning-programs/[programId]`, plus a Program-aware enrollment request using `programId` consistent with K-08. These are future design surfaces, not endpoints implemented in this task. Responses should expose only actually published Programs/Versions and actual approved content; no placeholder mentor, assessment, progress, Lesson, resource, or completion state.

If Program enrollment and legacy Path enrollment need to coexist during rollout, preserve the old `careerPathId` input only under K-08: resolve it only if exactly one Program/Class is published for that Path; otherwise return `409 PROGRAM_SELECTION_REQUIRED`. Remove the compatibility path only after clients send `programId`. Do not change or deploy this contract without explicit implementation approval.

Every future route must derive participant identity from the authenticated session, validate enrollment ownership and Class-Version-Program-Path consistency on the server, and return controlled 401/403/404/409 responses without leaking other participant state. Publication and enrollment transactions require consistent Program-level locking. Listing endpoints use explicit empty states where no real records exist; loading/error states are frontend concerns and cannot fabricate catalog or learning data.

Frontend changes, when later authorized, would separate Path browsing from Program catalog/detail and enrollment actions; show recommendations as optional links; render actual CurriculumVersion outline and enrollment-bound roadmap; preserve existing Discovery, Assessment, Skill Gap, and Dashboard routes. No frontend page is modified in this sprint.

## 10. Migration sequence and compatibility risks

No migration is included in this proposal. Any later implementation must use a new forward-only migration; historical migrations `0001`–`0008` remain immutable. Do not assume the Stage 5 development database snapshot represents other environments or that all environments have empty e-learning tables.

### Conceptual migration sequence

1. **Audit target data:** inspect schema, contract, migration ledger, and actual row counts/references separately in every target environment. Capture a backup and identify data owners before planning writes; the Stage 5 zero-row finding applies only to the audited development snapshot.
2. **Prepare Program and CurriculumVersion records:** define approved stable Program identities and version records, preserve Career Path ownership, and create no fictitious content or offerings.
3. **Map historical Class and Module records:** prepare a reviewed, deterministic mapping from every historical Class to a Program/Version and every Module to its owning Version. Resolve ambiguous or absent mappings before DDL/backfill; do not infer solely from titles, slugs, Path, or catalog position.
4. **Add new relationships:** add the forward schema support for Program, CurriculumVersion, `program_skills`, Class-Version pairing, and Module-Version ownership, initially in a compatibility-safe form that allows validation and staged backfill.
5. **Migrate Module ownership:** backfill each Module's CurriculumVersion while retaining its stable ID and preserving references from projects, quizzes, roadmap items, module progress, and other child rows. Verify every Module maps to the version paired with its Class.
6. **Update constraints and indexes:** after data checks pass, add the final FKs, candidate keys, uniqueness and published-state guards; then remove/replace legacy Class/Path and active-skill constraints only when equivalent target integrity is proven.
7. **Update schema contract and verifier:** update the schema contract, verification code, migration fixtures, and negative/concurrency tests together with the approved forward migration. Keep the contract aligned with the deployed schema at each rollout stage.
8. **Validate learner state:** prove Enrollment, roadmap ordering, progress, quiz/project/submission references and Skill Gap evidence still resolve to the same participant and correct version. Compare counts and key relationships before/after; preserve historical IDs and access.
9. **Release old structure only after proof:** remove the direct Module-to-Class ownership field and obsolete constraints only after all environments have complete mappings, all references pass validation, and deployed API/read paths no longer depend on the old structure. Retain rollback/forward-repair strategy for the transition.

### Principal risks

- **Historical content and learner state:** Class/Module identity is referenced by enrollment, roadmap, module progress, quiz, project, submission, review and related records. A migration must preserve those references and prove each learner's history remains on the same version. The development snapshot had zero rows in the inspected tables; this is not permission to delete data or assume another environment is empty.
- **Constraint transition:** current uniqueness permits one PUBLISHED Class per Career Path and one active Module per skill per Class. The Program model needs multiple Programs/Versions per Path and allows repeated primary skills. Replace the guards only after Program/Version and skill constraints, Skill Gap queries, FKs, and fixtures have tested equivalents.
- **Enrollment compatibility:** the current API accepts `careerPathId`; K-08's target uses `programId` and conditional legacy mapping. Staged rollout must preserve K-05 one-global-ACTIVE enrollment, K-06 assessment/re-enrollment/attempt rules, K-07 idempotency and controlled conflict behavior.
- **Roadmap and Skill Gap:** current code depends on `modules.class_id`, `career_path_id`, `primary_skill_id`, prerequisite ordering, and existing progress joins. Update queries coherently while preserving K-11 and K-16; do not rewrite legacy saved roadmaps.
- **Concurrent publication/enrollment:** Program-level locks, consistent lock ordering, unique guards, rollback and conflict mapping need integration tests on supported MySQL. The database constraints and service checks cover different invariants and neither substitutes for the other.
- **Content readiness:** Program 01 is the pilot target, but the planning outline is not proof that all approved lesson content and criteria exist. Do not publish until content sources and K-12/K-41 criteria are approved and validated.

## 11. Remaining design details and implementation gate

The product relationships and participant rules above follow the current Decision Log. These technical details still require a focused schema/API review before implementation; listing them here does not alter K-01–K-42:

- Exact Program metadata fields, lifecycle, slug rename policy, and schema names/types for `programs`, `program_skills`, and `curriculum_versions`.
- Exact composite candidate keys, nullability, generated unique-key expression, FK update/delete behavior, and supporting indexes validated against MySQL 8.4.
- Reviewed mappings for historical Classes, Modules, materials, and learner state in each deployment environment.
- Exact structured Lesson completion-criteria representation and approved Program 01 lesson content. Titles or an outline alone do not satisfy K-12/K-41.
- API rollout details for `programId`, legacy `careerPathId` compatibility and its removal point; the existing contract remains unchanged until an approved release.
- Publication author/reviewer/moderation records needed to satisfy K-27–K-34 alongside the current `class_moderations` limitations.
- Any proposal to change assessment from all Path `path_skills` to Program-specific prerequisites. Current behavior remains Path-based and unchanged; such a change needs an explicit decision first.

**Approval gate:** review this proposal and resolve the listed technical details before any DDL, migration, Program API, enrollment contract rollout, seed/content import, or frontend implementation. No implementation is authorized by this proposal.

## 12. Source consistency and verification

The proposal follows the authoritative `DECISION_LOG.md` K-01–K-42, especially K-01/K-02/K-03, K-05–K-16, K-32–K-34, K-39 and K-41. It is consistent with the active `DATABASE_DESIGN_PROPOSAL.md` and `API_DESIGN_PROPOSAL.md`: stable Program identity, immutable CurriculumVersion, Class pairing, Module ownership by version, enrollment via `class_id`, Path-level assessment, optional Discovery, and server-validated Lesson completion/publication.

`API_CONTRACT.md` and `DATABASE_TECHNICAL_DESIGN.md` explicitly identify themselves as historical Phase 2.3 proposals superseded by the Decision Log and the active API/database proposals. Their historical assumptions (including 16 Modules per Path/48 total and 12 Milestones) are not current target requirements. They remain unchanged; implementation must use the current K-01–K-42 decisions and active proposals. The Stage 5 audit is evidence about the audited `bakatkita_dev` schema snapshot and code, not proof that every deployment is empty or that the proposed domain model is implemented.

This is a documentation-only architecture review. No database, schema, application code, API, configuration, test, migration, seed, or dependency was changed.
