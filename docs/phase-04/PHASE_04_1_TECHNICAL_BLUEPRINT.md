# Phase 04.1 — Technical Blueprint

**Status:** Architecture blueprint; implementation not authorized by this document  
**Scope:** Dedicated Program learning entities and coexistence with existing Career Path and curriculum implementations  
**Basis:** Product Owner decisions recorded through 30 November 2026; static review of repository code, migrations 0001–0010, and `schema-contract.json`

> **Decision labels used below**
>
> - **PO-approved** — direction explicitly approved by the Product Owner in the supplied Phase 04.1 Stage 2 task.
> - **Existing-schema fact** — observed in the current migrations/schema contract; it is not a proposal.
> - **Technical recommendation** — proposed design for review, not implementation authorization.
> - **Requires Product Owner approval** — product/physical choice remains open.
> - **Blocked by unresolved decision** — work depends on a decision that is not yet closed.

## 1. Executive summary

**PO-approved:** Alternative C is the approved architecture direction: introduce dedicated Program learning entities while retaining existing Career Path and JSON curriculum paths during a controlled coexistence period. This approves the direction only. It does not approve a schema migration, backfill, API implementation, content migration, or release.

The dedicated model proposed here adds Lesson, LessonResource, LessonProgress, and Reflection concepts under the existing Program → CurriculumVersion → Class → Module structure. A Program Enrollment is the learner's attempt boundary. A new enrollment receives a new progress chain. Existing enrollment history is immutable and is never moved, copied, overwritten, or reused.

The current `materials` and `material_progress` tables remain operational for the existing workflows while new Lesson entities are introduced and validated. No automatic conversion from Material to Lesson is assumed. The preferred integrity design puts explicit `class_id` and `curriculum_version_id` on `lesson_progress` and uses composite foreign keys to prove the Enrollment, Class, Module, and Lesson belong to one coherent tuple. The exact physical layout remains subject to Product Owner approval.

K-41 remains blocked, so the blueprint deliberately does not define completion evidence, evidence validation, retry behavior, or aggregate completion rules. K-42 also remains an implementation dependency for attempt-number capacity. Program 01 remains DRAFT at Rp0, publication remains blocked by editorial readiness blockers, and Phase 04 implementation is not authorized here.

## 2. Approval boundary

This document is a technical blueprint for review. Its architecture direction is **PO-approved**, but the entity columns, constraints, endpoint contracts, rollout sequence, and migration shape below are proposals unless explicitly marked as existing facts or existing PO decisions.

This document does not authorize:

- Any code, DDL, migration, schema-contract, seed, data backfill, or database change.
- Any change to Career Path behavior or existing API contracts.
- Publication, pricing changes, or editorial acceptance for Program 01.
- A lesson-completion policy, evidence model, or K-41 closure.
- Any Phase 04 implementation or deployment.

**Technical recommendation:** Review and approve the physical model and unresolved policy items in Section 17 first. Then produce a separately scoped implementation plan and forward-only migration proposal for explicit approval.

## 3. Product Owner decision references

The following are treated as the authoritative product constraints for this blueprint:

| Reference | Decision/status | Consequence for this blueprint |
|---|---|---|
| Alternative C | **PO-approved** architecture direction | Dedicated Program learning entities coexist with legacy pathways; no automatic legacy conversion. |
| PO-H06 Lesson | Approved concept constraints | Stable Lesson identity; Module-owned; positive unique order; all pilot Lessons explicitly required before publication; follows CurriculumVersion lifecycle; sequential progression; no separate Lesson publication lifecycle. Content fields remain open. |
| PO-H07 LessonResource | Approved concept constraints | A resource is either a File or a valid HTTP/S URL; exactly one locator; no server-side preview, proxy, or fetch; access is entitlement-gated; no locked-resource leakage; file ownership/readiness must be respected. Physical fields and legacy mapping remain open. |
| PO-H08 Reflection | Approved concept constraints | One Reflection per Enrollment/Lesson; unscored plain text; trimmed length 20–2000 configurable; optional; writable after Lesson starts; editable only while Enrollment is ACTIVE; read-only after COMPLETED or ARCHIVED; latest answer only, no history. Physical fields/config source remain open. |
| PO-H09 LessonProgress | Approved concept constraints | Stable BIGINT identity; one row per Enrollment/Lesson; preserve Enrollment/Class/CurriculumVersion/Module/Lesson tuple; status/timestamps server-owned; no client-controlled lock state; evidence details remain blocked by K-41. Status vocabulary and exact keys remain open. |
| K-41 | **Blocked** | No evidence schema, validator, completion/retry, or aggregate rule may be inferred here. |
| K-42 | **Unresolved dependency** | Existing attempt counters use TINYINT while decision target is BIGINT; a forward-only change must be resolved before capacity-dependent implementation. |
| PO-H10 mapping ledger | Approved migration discipline | If any legacy mapping is later authorized, retain immutable source IDs; quarantine ambiguous/orphan rows; do not use heuristics, auto-select newest version, delete, or overwrite. No backfill is authorized now. |
| Phase 04.1 Stage 1 final design | Existing approved design constraints | New Program Enrollment provisions a fresh ModuleProgress chain; old attempt history remains untouched; no Program Roadmap is automatically created; entitlement and server-side workflow rules remain authoritative. |

The source of record is `docs/srs/phase-2-curriculum/DECISION_LOG.md` and the approved Phase 04.1 design at `docs/phase-04/PHASE_04_1_TECH_DESIGN.md`. This blueprint does not revise either source.

## 4. Architecture principles

1. **Separate domain ownership.** Program learning state is owned by Program Enrollment and dedicated Program learning entities. Career Path learning remains on its established path.
2. **Enrollment is an attempt boundary.** Every new Program Enrollment provisions a fresh progress chain. No progress ID or row is reused across Enrollment attempts.
3. **History is append-preserving.** Re-enrollment creates new state; it does not delete, move, copy, or overwrite prior progress or Reflection data.
4. **Database constraints prove identity.** Composite foreign keys should make cross-Enrollment, cross-Class, cross-Version, cross-Module, and cross-Lesson combinations unrepresentable where practical. Services still enforce lifecycle and authorization rules.
5. **Server owns state transitions.** The client cannot assert eligibility, unlock state, completion, timestamps, attempts, or evidence validity.
6. **No implicit legacy migration.** Existing Material data is not presumed equivalent to Lesson content or progress.
7. **Publication is gated by editorial readiness.** A structurally valid schema does not imply content is publishable.
8. **Coexistence is temporary but explicit.** New Program routes must not silently fall back to Career Path or JSON prototype data.

## 5. Conceptual model

```mermaid
erDiagram
  PROGRAM ||--o{ CURRICULUM_VERSION : versions
  CURRICULUM_VERSION ||--o{ CLASS : offered_as
  CLASS ||--o{ MODULE : contains
  MODULE ||--o{ LESSON : contains
  LESSON ||--o{ LESSON_RESOURCE : provides
  CLASS ||--o{ ENROLLMENT : enrolls
  ENROLLMENT ||--o{ MODULE_PROGRESS : provisions
  MODULE ||--o{ MODULE_PROGRESS : tracks
  ENROLLMENT ||--o{ LESSON_PROGRESS : attempts
  LESSON ||--o{ LESSON_PROGRESS : tracks
  ENROLLMENT ||--o{ REFLECTION : writes
  LESSON ||--o{ REFLECTION : receives
  MODULE ||--o| QUIZ : may_have
  MODULE ||--o| PROJECT : may_have
  MODULE_PROGRESS ||--o{ QUIZ_ATTEMPT : attempts
  MODULE_PROGRESS ||--o| PROJECT_PROGRESS : tracks
```

The diagram is conceptual. It does not imply the exact cardinality of existing quiz/project records beyond the current schema facts described in Section 10, nor does it authorize a migration.

## 6. Physical entity proposal

All items in this section are **Technical recommendation** unless identified as existing facts. Types are indicative MySQL-family types consistent with the current schema; exact nullability, collation, names, and indexes require a migration review.

### 6.1 `lessons` (proposed)

| Candidate field | Purpose / constraint proposal |
|---|---|
| `id BIGINT UNSIGNED` | Stable primary key. |
| `module_id BIGINT UNSIGNED NOT NULL` | Owning Module. |
| `class_id BIGINT UNSIGNED NOT NULL` | Redundant identity column to permit direct composite proof against Module and to simplify scoping. |
| `title` and approved content fields | Content model remains unresolved; do not prescribe a body format before content/editorial review. |
| `position SMALLINT UNSIGNED NOT NULL` | Order within Module; add `CHECK (position > 0)` and `UNIQUE(module_id, position)`. Existing Module positions are unsigned but permit zero; Lesson policy is explicitly positive. |
| `is_required BOOLEAN NOT NULL` | No implicit default. Every pilot Lesson's requiredness is explicit before publication. |
| `created_at`, `updated_at` | Server-managed audit timestamps, exact update policy to be specified. |

Candidate keys: `PRIMARY KEY(id)`, `UNIQUE(id,module_id,class_id)`, and `UNIQUE(module_id,position)`. Candidate FK: `(module_id,class_id) → modules(id,class_id)`. No independent `is_published` lifecycle is proposed; availability follows the parent CurriculumVersion/Class/Program publication lifecycle.

### 6.2 `lesson_resources` (proposed)

| Candidate field | Purpose / constraint proposal |
|---|---|
| `id BIGINT UNSIGNED` | Stable resource identity. |
| `lesson_id`, `module_id`, `class_id` | Parent identity; redundant tuple allows a composite FK to Lesson. |
| `file_id BIGINT UNSIGNED NULL` | Existing File reference. |
| `external_url` | HTTP/S destination. Length/type and canonical validation to be decided. |
| `position SMALLINT UNSIGNED NOT NULL` | Positive order within Lesson; unique by Lesson and position. |
| `label` / `resource_type` | Optional presentation metadata; exact fields remain open. |

Candidate keys: `PRIMARY KEY(id)`, `UNIQUE(id,lesson_id)`, `UNIQUE(lesson_id,position)`. Candidate FKs: `(lesson_id,module_id,class_id) → lessons(id,module_id,class_id)` and `file_id → files(id)`. Require exactly one locator using a check equivalent to `(file_id IS NULL) <> (external_url IS NULL)`; validate HTTP/S scheme in the service as well. The current `materials` check is weaker and permits both locators to be NULL, so it must not be copied as proof of this rule.

### 6.3 `lesson_progress` (proposed)

| Candidate field | Purpose / constraint proposal |
|---|---|
| `id BIGINT UNSIGNED` | Stable progress identity, as required by PO-H09. |
| `enrollment_id BIGINT UNSIGNED NOT NULL` | Specific attempt. New Enrollment means new rows. |
| `class_id BIGINT UNSIGNED NOT NULL` | Explicit Class identity. |
| `curriculum_version_id BIGINT UNSIGNED NOT NULL` | Explicit Version identity for direct tuple proof and auditability. |
| `module_id BIGINT UNSIGNED NOT NULL` | Parent Module identity. |
| `lesson_id BIGINT UNSIGNED NOT NULL` | Parent Lesson identity. |
| `status` | Server-owned state. Exact values and transition graph are unresolved; do not freeze an enum yet. |
| `started_at`, `completed_at` | Server-owned timestamps; invariants depend on approved status model. |
| K-41 evidence fields | Omitted pending K-41. Do not use a generic JSON field without an approved evidence contract. |

Candidate keys: `PRIMARY KEY(id)`, `UNIQUE(enrollment_id,lesson_id)`. The unique pair enforces one LessonProgress per Enrollment/Lesson while allowing a distinct row for the same Lesson in a later Enrollment. An optional `UNIQUE(id,enrollment_id,lesson_id)` may support dependent references if approved.

### 6.4 `reflections` (proposed)

Candidate columns: stable `id BIGINT UNSIGNED`, `enrollment_id`, `class_id`, `curriculum_version_id`, `module_id`, `lesson_id`, `body TEXT`, and server-owned `created_at`/`updated_at`. Candidate key `UNIQUE(enrollment_id,lesson_id)` enforces one current Reflection per attempt and Lesson. Use composite FKs matching LessonProgress. Validate trimmed character count against the approved configurable 20–2000 range at the service boundary. The configuration owner/source, exact upper bound configuration behavior, and whether a database hard ceiling is required remain open. No Reflection history table or overwrite of prior Enrollment data is proposed.

### 6.5 Facts in the existing schema

**Existing-schema fact:** `materials` is Module-owned, has `class_id`, resource locator columns and a `material_progress` relation. It has inbound references from `material_progress` and `enrollments.last_accessed_material_id`; therefore it cannot simply be removed while those references remain. The current `material_progress` has no standalone progress ID; its primary key is `(module_progress_id,material_id)`.

## 7. Relational and composite-key design

The target is to let MySQL reject mismatched tuple identities, rather than relying only on application joins.

### 7.1 Existing tuple foundations

**Existing-schema fact:** Current migrations/contracts expose candidate keys including `classes(id,program_id,curriculum_version_id)`, `modules(id,class_id)`, `enrollments(id,class_id)`, and `enrollments(id,class_id,program_id,curriculum_version_id)`. Enrollment has a composite relation to the selected Class/Program/Version tuple. `module_progress` ties Enrollment and Module through shared Class identity. Current `material_progress` uses two composite FKs sharing `module_id` to require that the Material belongs to the ModuleProgress Module.

The schema contract is a static snapshot from the isolated MySQL 8.4.3 schema after migrations 0001–0010. This blueprint does not query or assert the current state of any live database.

### 7.2 Candidate tuple constraints for new entities

For the proposed Lesson table, use `UNIQUE(id,module_id,class_id)` and FK `(module_id,class_id) → modules(id,class_id)`. This makes each Lesson's Module/Class tuple explicit and verifiable.

For LessonResource, reuse the exact Lesson tuple in a composite FK. This prevents a resource row from naming a Lesson while carrying a different Module or Class.

For LessonProgress and Reflection, the recommended direct tuple is `(enrollment_id,class_id,curriculum_version_id,module_id,lesson_id)`. It needs these constraints:

1. Add an exact candidate key on Enrollment: `UNIQUE(id,class_id,curriculum_version_id)`. The current four-column Enrollment key containing `program_id` is not an exact referenced key for this three-column FK.
2. Add `UNIQUE(id,curriculum_version_id)` on Class if using FK `(class_id,curriculum_version_id) → classes(id,curriculum_version_id)`. Current Class uniqueness on Version and on the larger Program/Class/Version tuple does not equal this exact referenced tuple.
3. FK `(enrollment_id,class_id,curriculum_version_id) → enrollments(id,class_id,curriculum_version_id)`.
4. FK `(class_id,curriculum_version_id) → classes(id,curriculum_version_id)`.
5. FK `(module_id,class_id) → modules(id,class_id)`.
6. FK `(lesson_id,module_id,class_id) → lessons(id,module_id,class_id)`.
7. `UNIQUE(enrollment_id,lesson_id)` for the one-row-per-attempt/Lesson rule.

Together these constraints establish that the Enrollment and Class agree on Class and Version, the Module belongs to that Class, and the Lesson belongs to that Module and Class. Since Class identifies its CurriculumVersion and Module is class-owned, the full tuple is proven without redundantly placing `curriculum_version_id` on Module and Lesson.

### 7.3 Why the candidate unique keys matter

MySQL composite FKs must reference a compatible indexed key. A logically related longer key is not a substitute for the exact key required by the proposed FK. The migration proposal must verify referenced key order, unsigned/type compatibility, storage engine, and delete/update actions against MySQL 8.4.3. Foreign keys should use RESTRICT semantics consistent with Phase 03 integrity policy.

## 8. LessonProgress FK options

Two options were evaluated.

| Option | Stored tuple | Database guarantee | Trade-off |
|---|---|---|---|
| A — Class only | Enrollment, Class, Module, Lesson | Enrollment/Class and Module/Class agreement, plus Lesson/Module/Class agreement. CurriculumVersion is inferred transitively because the Enrollment is bound to the Class and Class to Version. | Fewer repeated values, but Version is not stored on the progress row; audits and joins need to resolve it through Class. |
| B — Class and CurriculumVersion | Enrollment, Class, Version, Module, Lesson | Direct FK from progress to Enrollment/Class/Version and to Class/Version, plus Module/Class and Lesson/Module/Class. | More redundant data, but explicit Version on the progress record supports straightforward audit/reporting and makes a mismatched Enrollment/Class/Version row directly rejectable. Requires exact candidate keys described in Section 7. |

**Technical recommendation:** Option B. Its additional identity columns are justified by PO-H09's requirement to preserve the full tuple and by auditability. The duplicated tuple is constrained by composite FKs rather than trusted as application-maintained data. This is a recommendation, not final physical approval.

An optional stronger direct-link variant could also add `curriculum_version_id` to Module and Lesson and composite unique/FK paths through those rows. **Technical recommendation:** do not add these extra copies unless a later query or integrity requirement demonstrates they are necessary; Class already fixes the Version for its Modules and Lessons.

### 8.1 Status and temporal constraints

**Requires Product Owner approval:** status vocabulary and transition graph. After that decision, propose database checks for valid status and timestamp consistency, for example whether `completed_at` must be non-NULL exactly in the completed state. Do not invent status values or constraints before the lifecycle policy is approved. There is no `is_locked` column; unlock is derived by the server from Enrollment state, sequence, and approved progress rules.

## 9. Legacy coexistence strategy

**PO-approved:** Alternative C means dedicated Program entities coexist with legacy Career Path and curriculum implementations during transition.

1. Keep `materials`/`material_progress` available for existing consumers until a separately approved retirement plan proves there are no remaining references.
2. Do not treat each Material as a Lesson automatically. Material content type, resource location, ordering, and completion semantics are not equivalent to the PO-approved Lesson model.
3. Do not backfill LessonProgress from `material_progress` without a separately approved mapping, source reconciliation, and immutable mapping ledger under PO-H10.
4. If mapping is later approved, quarantine ambiguous, orphaned, or conflicting records. Never use title/order heuristics, choose the newest CurriculumVersion automatically, or delete/overwrite source history.
5. Route Program learning requests to dedicated Program services. Career Path requests continue through their existing handlers and contracts. No silent fallback between domains.
6. During coexistence, report and monitor both systems separately; a legacy progress row must not be interpreted as Program Lesson completion.

The database has inbound FKs to Material, including learner progress and the Enrollment last-accessed Material pointer. Removal/replacement of Material therefore requires explicit consumer migration and a later schema plan.

## 10. Quiz and Project compatibility

**Existing-schema fact:** Quiz and Project are Module-level entities in the current schema. Quiz attempts reference ModuleProgress and Quiz using shared Module identity; quiz answer tables use composite keys to keep attempt, quiz, question, and option aligned. ProjectProgress relates to ModuleProgress and Project using shared Module identity; Submissions relate to ProjectProgress, Project, and rubric. These workflows are not Lesson-owned today.

**Technical recommendation:** retain Quiz and Project at Module scope for this stage. A Lesson completion must not implicitly create, relocate, duplicate, or redefine Quiz/Project records. If product later requires a Lesson-specific assessment association, that is a separate schema and workflow decision.

The Stage 1 Program provisioning design remains applicable: each new Program Enrollment creates a fresh ModuleProgress row for each Module in the selected Class/version as part of the Enrollment transaction. Quiz attempts, ProjectProgress, Submissions, and any dependent records must belong to that new attempt chain according to their workflow. Earlier Enrollment records remain untouched. No Program Roadmap is created unless a separate design explicitly approves one.

**K-42 dependency:** `project_progress.current_attempt_no`, `max_attempts`, and `submissions.attempt_no` currently use TINYINT in the schema, while K-42 records a BIGINT target and unresolved `max_attempts` null/default behavior. Resolve K-42 and prepare an approved forward-only schema plan before relying on larger attempt capacity. No migration is proposed here.

## 11. API and service boundary proposal

The following is a boundary sketch, not an approved API contract. Route naming, response shapes, pagination, and error codes require API review.

| Operation | Candidate boundary | Server responsibilities |
|---|---|---|
| List lessons | `GET /api/program-enrollments/:enrollmentId/lessons` | Authenticate USER; verify ownership and permitted Enrollment state; return only data entitled for the current sequence. |
| Read lesson | `GET /api/program-enrollments/:enrollmentId/lessons/:lessonId` | Verify the lesson belongs to the Enrollment's Class/Version/Module; return locked-safe fields only. |
| Start/complete lesson progress | `POST`/`PATCH` under the enrollment/lesson scope | Verify owner, ACTIVE state, sequence/unlock, idempotency, and server-side completion criteria; write server timestamps only. Exact commands depend on K-41. |
| Read/write Reflection | `GET`/`PUT` under enrollment/lesson scope | Enforce one row per attempt/Lesson; validate trimmed length; allow writes only after start and while ACTIVE; read-only after COMPLETED/ARCHIVED. |
| Read resource | Resource metadata or signed-access boundary | Verify entitlement and resource readiness before exposing access. File authorization must be explicit. External URL handling must not proxy/fetch it server-side. |

Services should accept authenticated principal and resource identifiers, not client assertions of `class_id`, version, completion, unlock, status, or timestamps. Resolve authoritative tuple from Enrollment and database relations. Use transactions for changes that must preserve progress and Enrollment invariants. Keep Career Path service entry points and response contracts isolated.

## 12. Security and lifecycle

- **Authentication/ownership:** require an authenticated learner and prove the Enrollment belongs to that learner on every read and write.
- **Entitlement:** content access derives from server-side Enrollment state and the approved entitlement policy. COMPLETED learners retain the read entitlement described in the Phase 04.1 design. Reflection writes stop after completion or archive. The precise read entitlement for ARCHIVED Enrollment must be confirmed if not already fixed by the controlling design.
- **Sequence:** enforce sequential Lesson unlock on the server. Never return hidden lesson content, resource URLs, file metadata, or completion details for locked Lessons if those reveal protected content.
- **State:** client cannot assign progress status, unlock state, completion timestamps, attempt number, or evidence validity.
- **Files:** verify File purpose/ownership and an explicit readiness/access condition before allowing learner access. Current File rows do not themselves expose a complete readiness state; storage lifecycle contract is a prerequisite.
- **External URLs:** accept only approved HTTP/S URLs; do not resolve, preview, fetch, or proxy the URL on the server. Apply output escaping and safe link attributes in the client.
- **Request integrity:** apply existing CSRF/origin protections to mutations; rate-limit writes and validate identifiers and payload sizes.
- **Auditability:** log actor, Enrollment, Lesson, action, outcome, and correlation ID without logging Reflection body or sensitive resource credentials.
- **Cross-domain separation:** do not let a Career Path enrollment authorize Program data or vice versa.

## 13. Publication and editorial readiness

Publication remains blocked until all editorial readiness blockers already recorded for Program 01 are resolved and an explicit owner decision authorizes publication. The schema blueprint does not clear editorial blockers.

Before a pilot Class/version can be considered publishable, the operational checklist should verify:

- Every pilot Lesson has an explicit required/optional value; no implicit default determines completion.
- Lesson positions are positive, unique within each Module, and match the approved sequence.
- Lesson content and every resource are reviewed; each resource has exactly one valid locator.
- File resources pass the approved ownership, purpose, upload completion, malware/readiness, and learner-access checks.
- Required content is present for the selected CurriculumVersion, and all dependencies on quiz/project workflow are explicit.
- Program remains DRAFT and Rp0 until owner-approved editorial and commercial gates are satisfied.

**Existing product guardrail:** Program 01 is DRAFT with price Rp0; it must not be published before all editorial readiness blockers are resolved. Phase 04 remains unimplemented.

## 14. K-41 and K-42 dependencies

### K-41 — Lesson completion evidence (**Blocked**)

No implementation-ready decision exists for evidence meaning, evidence fields, validators, retry/attempt rules, aggregation, reopen behavior, or completion acceptance. Do not set a Lesson to COMPLETED based on client claims or assume that opening/reading is sufficient. Before implementation, Product must decide the completion model for each Lesson type, whether evidence is required, server-verifiable evidence, retry policy, and how progress aggregates to Module/Enrollment completion.

### K-42 — attempt number capacity (**Unresolved dependency**)

Current TINYINT storage conflicts with the decision target for BIGINT attempt numbers; `max_attempts` null/default policy also needs resolution. Any new use of attempt counters must wait for an approved forward-only migration design and compatibility plan. This blueprint includes no schema change.

## 15. Migration and rollout strategy (design only)

This is a proposed sequence; no SQL or migration file is included.

1. **Decision closure:** approve physical identity option, Lesson content fields, resource contract, Reflection config source, status vocabulary, K-41, K-42, and archived entitlement.
2. **Schema proposal:** produce forward-only migration design for candidate entities, exact unique keys, composite FKs, checks, and indexes. Validate MySQL 8.4.3 composite-FK requirements and existing FK naming/actions. Do not edit migrations 0001–0010.
3. **Contract/review:** update schema contract only in its separately authorized task; review all inbound/outbound relationships and expected counts. No baseline is changed by this blueprint.
4. **Service and API implementation:** add dedicated Program learning services and routes behind explicit authorization and entitlement checks; preserve Career Path contracts.
5. **Content authoring:** create new Lesson/Resource records only from approved content. No automatic Material conversion. If mapping is later approved, use an immutable mapping ledger and quarantine exceptions.
6. **Isolated validation:** apply the approved forward migration and tests only to a designated scratch database; validate negative FK cases, lifecycle, transaction rollback, and legacy coexistence.
7. **Pilot gate:** verify editorial readiness, data integrity, access control, observability, recovery, and owner approval before any production rollout.
8. **Retirement gate:** keep legacy Material path until all consumers and references are accounted for and a separate retirement plan is approved.

Rollback planning must account for new writes and any mapping ledger. Do not drop or reverse existing history as a shortcut. Exact deploy/rollback mechanics require a later operational plan.

## 16. Testing strategy (not executed)

No tests were run for this document. The following is a future test plan, conditional on approved implementation:

### 16.1 Database integrity tests

- Reject Lesson whose `(module_id,class_id)` does not match a Module.
- Reject duplicate Lesson position in one Module and non-positive position.
- Reject LessonResource rows with both locators or neither locator; reject mismatched Lesson/Module/Class tuple and invalid File reference.
- Reject LessonProgress with Enrollment/Class/Version mismatch, Module from another Class, or Lesson from another Module/Class.
- Reject duplicate `(enrollment_id,lesson_id)` while permitting a new row for the same Lesson under a distinct Enrollment.
- Reject cross-attempt Reflection identity and duplicate Reflection per Enrollment/Lesson.
- Verify RESTRICT behavior preserves historical attempt records.

### 16.2 Service and API tests

- Ownership, non-owner access, missing/foreign Enrollment, wrong Program/Class/Version, and Career Path/Program isolation.
- ACTIVE, COMPLETED, and ARCHIVED read/write behavior, including the approved archived entitlement policy.
- Sequential unlock and locked-content/resource non-disclosure.
- Server authority over status/timestamps; malformed payloads and forged client fields are rejected or ignored safely.
- Reflection trimmed length, configuration boundary, optionality, edit-after-start, and write freeze after terminal status.
- File readiness/ownership and external URL policy without server fetch/proxy.
- Transaction retry, duplicate submissions, rollback, and connection cleanup under failure.

### 16.3 Compatibility and rollout tests

- Existing Career Path routes and behavior remain unchanged.
- Existing Material/MaterialProgress records and Enrollment last-accessed pointers remain intact.
- No legacy Material progress grants Program Lesson completion.
- New Program Enrollment creates a fresh ModuleProgress chain and fresh lesson rows when the workflow is approved; prior attempt IDs and rows remain unchanged.
- Migration ledger/checksums for historical migrations remain unchanged; validate only in designated scratch environments.

## 17. Unresolved decisions

| Item | State | Needed before implementation |
|---|---|---|
| Exact Lesson content fields and supported body/media forms | **Requires Product Owner approval** | Approve editorial/content schema and authoring workflow. |
| Exact physical FK option for LessonProgress | **Requires Product Owner approval** | Review Option B recommendation and any reporting needs. |
| LessonProgress status vocabulary and state machine | **Requires Product Owner approval** | Define state values, timestamps, reopen/terminal behavior. |
| K-41 evidence/completion criteria and aggregation | **Blocked by unresolved decision** | Product decisions and validator contract. |
| K-42 attempt capacity and `max_attempts` null/default | **Blocked by unresolved decision** | Approve BIGINT target and compatibility/migration rules. |
| Reflection configurable length source, effective limits, and DB ceiling | **Requires Product Owner approval** | Name configuration owner and define environment/content behavior. |
| LessonResource metadata, URL normalization, and File readiness lifecycle | **Requires Product Owner approval** | Define exact URL and storage/access contract. |
| ARCHIVED Enrollment read entitlement for lesson content/resources | **Requires Product Owner approval** if not settled in controlling approved design | State precisely which read operations remain available. |
| Material-to-Lesson mapping or no mapping for existing content | **Blocked by unresolved decision** | Any mapping requires PO-H10 ledger, quarantine, and separate authorization. |
| Lesson authoring/publishing workflow and pilot requiredness review | **Requires Product Owner approval** | Define owner, review evidence, and release gate. |
| Exact API routes/response/error contract | **Requires Product Owner/API review** | Approve contract without changing Career Path APIs. |
| Retention policy for old progress and Reflection data | **Requires Product Owner approval** | Confirm retention/erasure obligations; this blueprint assumes no destructive migration. |

## 18. Risk register

| Risk | Impact | Mitigation / gate | State |
|---|---|---|---|
| LessonProgress identity tuple is incomplete or inconsistent | Cross-version or cross-class progress leakage | Option B explicit tuple and exact composite FK keys; negative DB tests | Open until schema approval |
| Composite-FK candidate keys are not exact/type-compatible | Migration failure or weakened integrity | Validate exact key order/types and MySQL 8.4.3 behavior in a scratch database | Open |
| K-41 remains unresolved | Client or heuristic may mark lessons complete incorrectly | Block completion implementation until approved evidence contract | **Blocked** |
| K-42 remains unresolved | Attempt overflow or incompatible Project/Submissions writes | Resolve BIGINT and `max_attempts` policy before dependent release | **Blocked** |
| Legacy Material is treated as equivalent to Lesson | Incorrect completion or data loss | Keep distinct models; no automatic mapping; PO-H10 ledger if later authorized | Open |
| New routes reuse prototype/JSON behavior | Unauthorized access or inconsistent progress | Dedicated service boundary; server-side Enrollment entitlement; no fallback | Open |
| File locator exists but file is not ready/authorized | Broken or exposed learner resource | Define readiness lifecycle; authorize every access | Open |
| Locked Lesson metadata leaks | Content disclosure before sequence unlock | Return only approved locked-safe fields; test response payloads | Open |
| Editorial readiness is assumed from schema completeness | Premature publication of Program 01 | Keep publication blocked and preserve editorial blockers | **Guardrail active** |
| Coexistence creates conflicting progress sources | Reports or UI show misleading completion | Separate domain services and reporting; explicit migration/retirement gate | Open |

## 19. Recommendation and prerequisites

**Technical recommendation:** Proceed with Alternative C as the approved architecture direction, using dedicated Program Lesson/Resource/Progress/Reflection entities alongside the existing legacy model. Prefer explicit `class_id` and `curriculum_version_id` in LessonProgress with composite foreign keys, subject to final physical approval. Keep Quiz and Project module-owned, preserve all prior Enrollment attempt chains, and prohibit automatic Material-to-Lesson backfill.

Before implementation is proposed for approval:

1. Close K-41 and K-42.
2. Approve the exact LessonProgress key/FK option and status lifecycle.
3. Approve Lesson content, Resource readiness, Reflection configuration, archived entitlement, and API contract details.
4. Define the editorial readiness evidence and keep Program 01 DRAFT/Rp0 until every blocker is cleared.
5. Submit a separate forward-only migration and implementation plan with isolated-database validation criteria.

**Final boundary:** This is a design artifact only. No schema, migration, database, code, test, or Phase 04 implementation is performed or authorized by this blueprint. Product Owner review is the next step.
