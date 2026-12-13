# Phase 04.1 Stage 2 — Schema Reuse Feasibility Audit (PO-H06–PO-H09)

**Status:** Read-only technical feasibility audit; no mapping is approved by this report.

**Schema evidence boundary:** Findings below are based on checked-in migrations 0001–0010, the checked-in `schema-contract.json` snapshot, decision documents, and repository implementation. The contract describes an isolated MySQL 8.4.3 schema after migrations 0001–0010. No live database was queried, so this report does not assert that any current database has this schema.

## 1. Executive Summary

The existing schema provides useful structural foundations, but it does not meet PO-H06–PO-H09 as a drop-in reuse without changing semantics or adding structures.

- `materials` has a stable `BIGINT UNSIGNED` ID, Module ownership, and per-Module position uniqueness. It does not enforce positive position (zero is allowed), and `is_required` is nullable. Its content/resource/editorial fields give it broader semantics than a lesson identity. **PARTIAL** candidate for Lesson.
- `files` is an owned asset record; `materials.file_id` and `materials.external_url` are optional locators on the content record. The CHECK prohibits both being set but permits neither. There is no distinct ordered LessonResource relation, readiness/access state, or exactly-one-locator rule. **GAP** for PO-H07.
- No Reflection entity/table with PO-H08 semantics was found. Enrollment surveys, submission reviews, and Program reviews have different parents and purposes. **GAP**.
- `material_progress` has a sound relational chain for one Material per Enrollment/module progress, including direct composite FKs that enforce same-Module identity. It has no stable row ID and is specifically Material progress with completion-oriented legacy semantics. It is **PARTIAL**, not automatically LessonProgress.
- `quizzes` and projects are Module-level, not Material-level. Their current FKs can remain meaningful if Lesson is separated while Module and `module_progress` remain. Changing/removing `module_progress` or moving quizzes/projects to lesson scope would require adaptation. No Quiz- or Project-specific triggers were found in migrations 0001–0010; their integrity relies on FKs, unique keys, checks, and application guards noted in the schema.
- Reinterpreting or dropping `materials` would affect direct references from `material_progress` and `enrollments.last_accessed_material_id`. Those references and legacy data must be retained or migrated through an owner-approved mapping; no deletion or heuristic mapping is supported.
- K-41 remains BLOCKED and is separate from the structural mapping gaps. The status/evidence columns in `material_progress` do not decide criteria vocabulary or publication validation.

**Conditional technical direction:** dedicated conceptual Program Lesson, LessonResource, Reflection, and LessonProgress structures that coexist with legacy Material/progress data are the closest semantic fit. This is an alternative for Product Owner review, not an approved design or migration plan.

## 2. Audit Scope and Restrictions

Inspected the checked-in migrations 0001–0010, current `db/contract/schema-contract.json`, the relevant Product Owner Decision Log/addenda, and related route/service/UI source. No SQL client, database command, migration, test, seeder, reset, build, or application script was run. No database or source file was changed. This report is the sole permitted new file.

The contract labels its scope `current_migrations_0001_0010` and says it was refreshed from `INFORMATION_SCHEMA` on isolated MySQL 8.4.3. It records 57 tables, 107 foreign keys, 45 composite foreign keys, 91 unique keys, 31 checks, and 8 triggers. This is documentary evidence about the isolated snapshot, not a live-state check.

## 3. Product Owner Decisions Examined

The current decision source is [DECISION_LOG.md](../srs/phase-2-curriculum/DECISION_LOG.md):

- PO-H06, lines 233: Lesson has stable `BIGINT UNSIGNED` ID, belongs to Module, positive unique Module position, explicit requiredness for publication, follows CurriculumVersion lifecycle, no independent publication lifecycle, sequential access; content schema is not decided and K-41 remains open.
- PO-H07, lines 234: a LessonResource is either a system-owned File or valid HTTP/HTTPS URL, exactly one locator, no server-side preview/proxy/fetch, entitlement-gated and hidden for locked Lessons; file ownership/readiness and physical fields/order/mapping remain pending.
- PO-H08, lines 235: optional one Reflection per Enrollment/Lesson, unscored plain text, trimmed 20–2,000 characters with configurable limit, editable only while Enrollment ACTIVE, latest answer active, read-only after terminal status, no revision history; physical fields remain pending.
- PO-H09, lines 236: stable `BIGINT UNSIGNED` ID, one row per Enrollment/Lesson, retain Enrollment/Class/CurriculumVersion/Module/Lesson identity, server-owned status/timestamps, no client completion claim or stored `is_locked`; vocabulary and key details remain pending.
- K-41, lines 239: publication requires structured server-verifiable criteria for every required Lesson; missing/invalid criteria block publication. The decision explicitly does not define vocabulary, evidence, validator, error codes, retry, aggregation, or K-14/K-15 integration.
- K-42, lines 177 and addendum 212: target `project_progress.current_attempt_no` and `submissions.attempt_no` are `BIGINT UNSIGNED`; migrations 0001–0008 remain immutable and any future change requires a separate forward-only migration.

The Decision Log ratifies PO-H06–PO-H09 as product semantics but explicitly leaves physical content/resource/reflection/progress details for technical review. This audit does not decide those pending details.

## 4. Schema Inventory

### 4.1 Core structures in the contract and migration source

| Table | Relevant structure and constraints | Meaning for this audit |
|---|---|---|
| `classes` | `id BIGINT UNSIGNED`; status and nullable Program/version fields; unique `curriculum_version_id`, unique `(id,program_id,curriculum_version_id)`; FKs to Program/path and `(curriculum_version_id,program_id)` to `curriculum_versions`. | Class anchors a curriculum version. Program Enrollment must retain its matching Class/version tuple. |
| `modules` | `id BIGINT UNSIGNED`; `class_id`, nullable `program_id`; `position SMALLINT UNSIGNED`; unique `(class_id,position)`, plus `(id,class_id)` and Program tuple keys; FKs to Class by `(id,class_id)` and `(id,program_id)`. | Module identity is stable and class-scoped. Unsigned position allows zero, so it does not itself enforce PO-H06 positive position. |
| `materials` | `id BIGINT UNSIGNED`; `module_id`, `class_id`, nullable `file_id`, `material_type`, title/content/URL/position, nullable `is_required`, editorial `content_status`, and nullable criteria type/JSON; unique `(id,module_id)`, `(id,class_id)`, `(module_id,position)`; FKs to Module by ID and `(module_id,class_id)`, to File by `file_id`. | Material is a content entity with optional embedded locator and editorial/completion fields, not an independently identified Resource relation. |
| `module_progress` | Stable `id`; Enrollment, Class, Module; status and timestamps; unique `(enrollment_id,module_id)` and `(id,module_id)`; composite FKs `(enrollment_id,class_id)` to Enrollment and `(module_id,class_id)` to Module. | Provides one Module progress record per Enrollment/Module and anchors class consistency. |
| `material_progress` | Composite PK `(module_progress_id,material_id)`; carries `module_id`; status `STARTED`/`COMPLETED`, `started_at`, `completion_evidence`, `completed_at`; FKs `(module_progress_id,module_id)` and `(material_id,module_id)`. | Enforces same-Module Material progress through direct composite FKs, but has no independent stable row ID or direct Enrollment/version columns. |
| `files` | `id BIGINT UNSIGNED`, unique `storage_key`, `purpose` (`AVATAR`, `MATERIAL`, `SUBMISSION`), `uploaded_by`, file metadata and creation time; owner FK to `users`. | Represents a stored asset and uploader, not a LessonResource association or readiness/entitlement state. |
| `quizzes` | One Quiz per `module_id` (`UNIQUE(module_id)`), composite unique `(id,module_id)`, FK to Module. | Quiz remains Module-level under the current structure. |
| `quiz_attempts` | `module_progress_id`, `module_id`, `quiz_id`, attempt status/score/timestamps; generated open key unique; composite FKs to ModuleProgress and Quiz by shared Module. | Attempt is anchored to an Enrollment indirectly through ModuleProgress, not to a Material/Lesson. |
| `projects` | Unique one per `module_id`; Program identity optional for legacy; composite FK `(module_id,program_id)` to Module; Program draft project may have null brief. | Project is Module-level and can remain independent of Lesson identity. |
| `project_progress` | One per `module_progress_id`; includes `module_id` and `project_id`; FKs ensure both belong to same Module. | Project progress follows Module progress, not Material progress. |
| `enrollments` | Stable `id`; Class, Program, Version, status, attempt and archive/payment metadata; FK `(class_id,program_id,curriculum_version_id)` to matching Class tuple; `last_accessed_material_id,class_id` references `materials(id,class_id)`. | Enrollment version is fixed through its Class tuple; legacy last-accessed Material reference is a direct dependency on `materials`. |

Migration source references: [0001 files](../../bakatkita-db/db/migrations/0001_domain_a_akun_sistem.sql), [0003 classes/content](../../bakatkita-db/db/migrations/0003_domain_d_kelas_konten.sql), [0004 Enrollment](../../bakatkita-db/db/migrations/0004_domain_c_journey_peserta.sql), [0005 progress/quiz/project](../../bakatkita-db/db/migrations/0005_domain_e_progres_review.sql), [0009 Program foundation](../../bakatkita-db/db/migrations/0009_program_database_foundation.sql), and [0010 hardening](../../bakatkita-db/db/migrations/0010_program_integrity_hardening.sql). The contract snapshot is [schema-contract.json](../../bakatkita-db/db/contract/schema-contract.json).

### 4.2 Additional entities and relations

- No `lessons`, `lesson_resources`, `lesson_progress`, or `reflections` table is present in the current contract or migrations 0001–0010.
- `quiz_questions` and `quiz_question_options` belong to Quiz and preserve question/option ownership. `quiz_attempt_answers` uses composite FKs to ensure attempt/Quiz, question/Quiz, and selected option/question consistency.
- `projects` relate to `rubrics`; submissions relate to project progress/project and rubric/project, and optionally to `files`. Reviews and review scores are tied to submissions/assignments/rubrics, not learner reflections.
- Enrollment-level `satisfaction_surveys` is not a substitute for one optional response per Lesson.
- The contract has 8 triggers: Enrollment insert/update validation, Module Program/Class validation, Certificate identity validation, and Program review immutability after certificate issuance. No trigger on `materials`, `material_progress`, `quizzes`, `quiz_attempts`, `projects`, or `project_progress` is recorded.

### 4.3 Attempt-type contract discrepancy

Migration 0005 declares `project_progress.current_attempt_no`, `project_progress.max_attempts`, and `submissions.attempt_no` as `TINYINT UNSIGNED`. The current `schema-contract.json` snapshot also records those fields as `tinyint unsigned`. K-42 instead requires target `BIGINT UNSIGNED` for the two attempt-number fields and says historical migrations are immutable. This is a known target-schema gap requiring a future approved migration; it is not evidence that the current DB differs from the contract. `max_attempts` target semantics also need reconciliation with the current `NOT NULL DEFAULT 4` column and K-42's nullable/no-default target.

## 5. Lesson — PO-H06

**Candidate:** `materials`.

| Requirement | Evidence and assessment |
|---|---|
| Stable ID | `materials.id BIGINT UNSIGNED AUTO_INCREMENT` exists: type matches the requested ID shape. **Partial fit.** The ID currently identifies Material, so reusing it as Lesson changes or aliases its semantic meaning. |
| Module ownership | `materials.module_id` has FK to `modules`; `(module_id,class_id)` references the matching Module/Class pair. **Database-enforced.** |
| Positive unique position | `UNIQUE(module_id,position)` enforces uniqueness, but `position SMALLINT UNSIGNED` admits zero and has no positive CHECK. **Partial; positive constraint missing.** |
| Explicit requiredness | `is_required` is nullable and has no implicit non-null/default contract. Migration 0009 CHECK permits `NULL`; publication policy must reject unknown requiredness in server validation. **Partial.** |
| CurriculumVersion lifecycle | Material is linked to Module, Module to Class, and Program Class to CurriculumVersion. The chain ties the content to its version without an independent Material publication lifecycle. `content_status` is editorial DRAFT/APPROVED, not version lifecycle. **Indirect structural fit, but not a separately modeled Lesson lifecycle.** |
| Sequential access | No database ordering state or unlock trigger exists. Unique position provides order only. K-14 requires server-side order enforcement. **Application/service requirement, not schema guarantee.** |
| Semantics | Material includes `material_type` (`TEXT`, `VIDEO_LINK`, `FILE`), content text, file/URL locator, editorial state and completion criteria. Lesson is a learning unit and PO-H07 models its resources separately. Conflating the whole Material record with Lesson would conflate content, locator, editorial status, and progress semantics. |

**Conclusion: PARTIAL.** Reuse could be considered only if Product Owner explicitly accepts Material as the physical Lesson identity and separate resource relationships are added or otherwise decided. The audit does not make that semantic decision. A dedicated Lesson identity avoids forcing the legacy Material meaning onto PO-H06.

## 6. LessonResource — PO-H07

**Candidates:** `files` and the optional `materials.file_id` / `materials.external_url` fields.

- `files` is an asset registry: uploader FK, storage key, purpose, filename, MIME type, size and timestamp. No access-ready/status field or Lesson ownership/order exists there.
- `materials.file_id` is nullable and points to a File. `materials.external_url` is nullable. Migration 0009's `chk_materials_single_locator` rejects both being present, but permits both to be `NULL`; it does **not** enforce exactly one locator. `chk_materials_http_url` checks a string prefix, not complete URL validity.
- The locator is embedded in the Material row, so it has no independent Resource ID or ordering. A Material has at most one such locator, not an ordered collection of resources.
- File owner (`uploaded_by`) is recorded, but there is no constraint that the owner is the lesson owner, that the file is ready for access, or that current user has enrollment entitlement. Reusing a File as a LessonResource association would change the meaning of asset ownership.
- An external URL can be rendered as a normal external link without proxy/fetch, but this behavior is not a database guarantee; API/UI must avoid server-side fetch and conceal URLs for locked/ineligible Lessons.

**Conclusion: GAP.** A File is not a LessonResource; a Material locator is not a resource relation. Existing `files` assets may be referenced after ownership/readiness and mapping rules are approved, while preserving File identity and other consumers.

## 7. Reflection — PO-H08

No Reflection table was found in migrations or the current schema contract. Existing candidates do not match:

- `reviews` and review score structures belong to mentor review of project submissions and rubrics.
- `program_reviews` are rating/text feedback attached to Enrollment + Program and are locked after certificate issue.
- `satisfaction_surveys` attach at Enrollment level, not Enrollment/Lesson.
- Assessment/quiz answers are scored or tied to assessment attempts and do not represent private, editable, optional reflection text.

The checked-in structures do not provide one row per Enrollment/Lesson, trimmed 20–2,000 character plain-text semantics, latest-answer editing while ACTIVE, terminal read-only behavior, or optionality per Lesson. Those validations would need a dedicated logical/physical model and server service. **Conclusion: GAP.** No existing table should be repurposed based on name similarity.

## 8. LessonProgress — PO-H09

**Candidate:** `material_progress`, joined to `module_progress`.

The existing row has no standalone `id`; its PK is `(module_progress_id,material_id)`. It has a Material-specific `STARTED`/`COMPLETED` state, `started_at`, `completion_evidence`, and `completed_at`. Migration 0009 adds a CHECK enforcing the column combinations for those two states. It is not a neutral LessonProgress contract: legacy migration 0005 originally represented a row as completion with `completed_at DEFAULT CURRENT_TIMESTAMP`, and 0009 preserves existing rows as completed while adding the newer states.

PO-H09 is partially supported by the ancestry/unique rules (detailed in §9), and new Enrollment attempts get distinct `module_progress` rows because of `UNIQUE(enrollment_id,module_id)`. But `material_progress` does not meet the required stable `BIGINT UNSIGNED` progress ID, and status/evidence semantics remain tied to Material and unresolved K-41. **Conclusion: PARTIAL, not an automatic reuse decision.**

## 9. Composite Identity and Relational Chain (`material_progress`)

### 9.1 Reconstructed chain

`material_progress(module_progress_id, material_id, module_id)` is constrained by two direct composite FKs:

1. `(module_progress_id,module_id) → module_progress(id,module_id)`.
2. `(material_id,module_id) → materials(id,module_id)`.

The `module_progress` row is constrained by:

3. `(enrollment_id,class_id) → enrollments(id,class_id)`.
4. `(module_id,class_id) → modules(id,class_id)`.

The Material is constrained by:

5. `(module_id,class_id) → modules(id,class_id)`.

For Program identity, Enrollment has `(class_id,program_id,curriculum_version_id) → classes(id,program_id,curriculum_version_id)`; Class has `(curriculum_version_id,program_id) → curriculum_versions(id,program_id)`. Thus the path is:

`material_progress → module_progress → (Enrollment, Class, Module) → CurriculumVersion`,

and independently `material_progress → Material → the same Module/Class`. Both `module_id` and `class_id` must agree at the join points. These FKs use RESTRICT actions in the migration/contract.

### 9.2 Explicit answers to PO-H09 identity questions

1. **Is `(module_progress_id,material_id)` sufficient for unique Enrollment/Lesson progress?** For the current Material model, it is functionally sufficient for one row per Enrollment/Material: `module_progress` has a unique `(enrollment_id,module_id)` and a Material belongs to one Module; the PK prevents duplicate Material rows within that progress. It is not a PO-H09 physical match because it has no independent stable progress ID and the second identity is `material_id`, not an approved Lesson ID.
2. **Do `module_id` and the direct composite FKs prove the Material and ModuleProgress use the same Module?** Yes. Both FK column pairs include that same `module_id` and reference unique `(id,module_id)` pairs.
3. **Do Enrollment and Class fields on ModuleProgress constrain its Module to the same Class?** Yes. The two parent FKs share `class_id`: Enrollment must have the selected Class and Module must belong to that Class. This is enforced by the database, not only the service.
4. **Is the entire Enrollment/Class/Version/Module/Material tuple one direct FK?** No. Same-Module Material identity is directly constrained by the two `material_progress` composite FKs; Enrollment/Class and Module/Class are separate composite FKs; version is reached through Enrollment/Class and Class/Version. The full tuple is guaranteed through a chain of several FKs, not one composite FK.
5. **Which integrity is direct, chained, or application-only?** Direct: progress row's `module_progress_id` and `material_id` both reference the same `module_id`. Chained: ModuleProgress Enrollment and Module share `class_id`; Enrollment's Program/version matches Class; Class's version belongs to its Program. Application-only: sequential unlock, whether access is allowed now, server-owned timestamps/status transitions, K-41 evidence meaning, and any aggregate completion rule.
6. **Can CurriculumVersion changes make progress ambiguous?** For Program rows, Enrollment's composite Class/Program/Version FK plus Class's Version/Program FK pins the version; RESTRICT prevents changing referenced tuple values while dependent rows remain. Progress can recover the version through its Enrollment/Class chain, but it does not store the version directly. That is relationally identifiable for the constrained Program tuple, though queries and audits must join the chain. Legacy Classes/Enrollments with NULL Program/version remain outside that Program-version guarantee.
7. **Can progress from Enrollment A point at another Class's Module/Material?** The shared class and module composites prohibit a ModuleProgress row whose Enrollment and Module have different Class IDs, and the Material pair prohibits a Material from a different Module. This prevents cross-Class and cross-Module combinations in the current schema. A future Lesson model must preserve equivalent anchor constraints.
8. **Does it satisfy stable `BIGINT UNSIGNED` LessonProgress ID?** No. The existing compound PK is not a standalone ID. A dedicated PO-H09 identity or an approved extension is needed; exact physical keys remain a technical/PO decision.

**Summary distinction:** material-to-module and progress-to-module equality is enforced directly by composite FKs; Enrollment/Class/Version ancestry is enforced through a chain of composite FKs; order, entitlement, and completion/evidence policies are application/service responsibilities. The chain is strong enough to prevent cross-Class/Module assignment for the represented legacy Material graph, but it is not a direct physical PO-H09 tuple and it does not make Material semantically identical to Lesson.

## 10. Quiz and Project Descendant Impact

### 10.1 Quiz

- `quizzes` has `UNIQUE(module_id)`, `(id,module_id)` unique, and FK to `modules(id)`. It has no direct or indirect FK to `materials`; its content ownership is Module-level.
- `quiz_attempts` has composite FKs `(module_progress_id,module_id) → module_progress(id,module_id)` and `(quiz_id,module_id) → quizzes(id,module_id)`. Its generated `open_key` is unique for an in-progress attempt per ModuleProgress. Attempts therefore tie indirectly to Enrollment/Class through ModuleProgress, not to a Material/Lesson.
- `quiz_attempt_answers` preserves attempt/Quiz identity, question/Quiz ownership, and option/question ownership using composite FKs. This is relevant historical evidence that should remain intact if Lessons are added.
- No Quiz or QuizAttempt trigger exists in 0001–0010. The relationships above are constraint-enforced; app-only access/unlock, attempt workflow, persistence timing, and result disclosure are not supplied by those FKs.
- If module quizzes remain module-level (K-17), separating Lesson need not change Quiz FKs. If Quiz is redesigned as per-Lesson or depends on Lesson completion rows, that is an extension/relationship change, not a consequence automatically handled by current schema.

### 10.2 Project

- `projects` is one per Module (`UNIQUE(module_id)`), with FK to Module; migration 0009 adds Program identity and composite `(module_id,program_id) → modules(id,program_id)`. No FK to Material/Lesson exists.
- `project_progress` is unique per ModuleProgress and has FKs `(module_progress_id,module_id) → module_progress(id,module_id)` and `(project_id,module_id) → projects(id,module_id)`. It is tied to a participant's Module attempt and a project belonging to the same Module.
- Submissions reference ProjectProgress/Project and Rubric/Project by composite FKs and optional File. No direct Lesson/Material FK exists.
- No Project, ProjectProgress, or Submission trigger is defined in migrations 0001–0010. The existing FK graph preserves Module identity; Gate A/Gate B and lifecycle transitions require service/application enforcement.
- If Module and ModuleProgress remain, dedicated Lesson entities do not directly invalidate these FKs. If ModuleProgress is replaced or Project is relocated to a Lesson, FKs, unique constraints, and application aggregation need adaptation. Project histories must remain associated with their original Enrollment/module chain.

### 10.3 K-42 target mismatch affecting project descendants

The current migration and contract use `TINYINT UNSIGNED` for project/submission attempt numbers, while K-42 targets `BIGINT UNSIGNED` and nullable/no-default `max_attempts`. A Lesson split does not cause this discrepancy, but a Stage 2 Project implementation must not silently treat the existing physical definition as K-42-compliant. Any correction is a separate approved forward-only migration, outside this audit.

## 11. Mapping and Gap Matrix

| PO decision | Existing candidate | Evidence | Fit | Gap | Risk |
|---|---|---|---|---|---|
| PO-H06 Lesson | `materials` | Stable unsigned BIGINT ID; Module FK; unique `(module_id,position)`; nullable requiredness; `SMALLINT UNSIGNED` position. Migration 0003 and 0009; contract `materials`. | **PARTIAL** | Zero position allowed; requiredness nullable; Material combines content/locator/editorial/criteria semantics; no independent lesson publication lifecycle or server unlock constraint. | Reuse could silently redefine legacy Material records and clients. |
| PO-H07 LessonResource | `files`, Material `file_id`/`external_url` | File owner/asset metadata; optional locator fields; XOR-like check only forbids both non-NULL. Migration 0001, 0009; contract `files`, `materials`. | **GAP** | No relation ID/order, readiness/access state, exact-one constraint, strict URL validation, or approved legacy mapping. | Repurposing File changes asset meaning; locked resource URL may leak unless API controls it. |
| PO-H08 Reflection | `satisfaction_surveys`, `reviews`, `program_reviews` considered and rejected | Survey is Enrollment-level; reviews belong to submission/Program and have different lifecycle. Contract and migrations contain no Reflection. | **GAP** | No Enrollment/Lesson pair, plain-text constraints, optional/latest editable response lifecycle. | Reuse would mix separate product domains and break ownership semantics. |
| PO-H09 LessonProgress | `material_progress` + `module_progress` | Composite PK and two direct same-Module FKs; ModuleProgress joins Enrollment/Class and Module/Class. Migration 0005/0009; contract tables. | **PARTIAL** | No stable row ID; second identity is Material; K-41 evidence semantics unresolved; state default/legacy semantics are completion-oriented. | Misinterpreting rows as LessonProgress could distort history and allow incompatible app semantics. |

**Counts:** MATCH 0; PARTIAL 2; GAP 2; UNKNOWN 0 for the four mappings based on checked-in artefacts. Live DB correspondence remains unverified and is explicitly outside these counts.

## 12. Descendant-Table Impact Matrix

| Descendant | Existing relation | Keep Material | Extend Material | Separate Lesson | Evidence / classification |
|---|---|---|---|---|---|
| `quizzes` | Module FK and unique one-per-Module; no Material FK. | **Not directly affected** if Module quiz semantics remain. | **Adaptable without changing semantics** if new Lesson data does not relocate Quiz. | **Not directly affected** if Quiz remains module-level; **requires extension** only if quizzes become lesson-level. | Migration 0003 `quizzes`; 0005/contract `quiz_attempts`; K-17. No related trigger found. |
| `quiz_attempts` and answers | Attempts connect ModuleProgress and Quiz through shared `module_id`; answers connect attempt/Quiz/question/option. | **Not directly affected.** | **Adaptable without changing semantics** while module identity stays stable. | **Requires extension** only if attempt identity/access must include Lesson; replacing ModuleProgress would require FK changes. | Migration 0005 composite FKs and unique open-attempt key. No Quiz trigger found. |
| `projects` | Module FK, unique one per Module, plus Program/Module composite FK from 0009. | **Not directly affected.** | **Not directly affected** unless Project is moved to a Lesson. | **Not directly affected** if Final Project remains Module 05; **requires redesign** if moved to Lesson. | Migrations 0003/0009; no Material FK or Project trigger. |
| `project_progress` / submissions | ModuleProgress + Project share Module; submissions tie to project progress/project/rubric. | **Not directly affected** by Material identity. | **Adaptable without semantic change** while the ModuleProgress chain remains. | **Requires extension/relational change** if ModuleProgress is replaced or Project becomes lesson-scoped; otherwise retain historic chain. | Migration 0005 composite FKs/unique keys. No ProjectProgress trigger found. K-42 attempt-type mismatch is independent. |

### 12.1 Direct references to Material

The contract contains two inbound Material FKs: `material_progress(material_id,module_id) → materials(id,module_id)` and `enrollments(last_accessed_material_id,class_id) → materials(id,class_id)`. `materials` also references Module and File. No quiz, quiz-attempt, project, or project-progress table directly references Material. Dropping/replacing Material without preserving these dependencies would break the FK graph and historical last-access/progress semantics.

### 12.2 Alternatif C proof obligations

Separating Lesson does **not** inherently break Quiz or Project relations because they reference Module/ModuleProgress, not Material. It **does** require a new target for the two direct Material references or a coexistence/mapping strategy. If the existing progress graph is retained for legacy, its FKs remain valid; if Program progress moves to LessonProgress, module aggregation must deliberately account for both systems without rewriting old history. No Quiz/Project trigger needs rewriting based on the inspected migrations because none exists; module/enrollment/certificate/review triggers remain attached to those entities. No existing historical data was inspected, so the row-level mapping/backfill impact is **UNKNOWN** until owner-approved source-data preflight.

## 13. Alternative Architecture Comparison

| Dimension | A — Reuse existing | B — Extend existing | C — Dedicated conceptual entities |
|---|---|---|---|
| PO-H06–H09 fit | Insufficient: Material/MaterialProgress are only partial; no resource relation or Reflection. | Can satisfy by adding dedicated associations and missing semantics while retaining existing entities. | Best semantic fit if each PO entity has an explicit identity and lifecycle. |
| Legacy impact | Lowest immediate schema work but highest semantic conflation risk if Material is renamed in practice. | Moderate; legacy Material rows remain, but added fields/relations need dual-use rules. | Highest structural work; manageable only with coexistence and immutable source-ID mapping. |
| Integrity risk | Existing chain protects same Module/Class, but no standalone LessonProgress ID, exact resource relation, or Reflection. | Additional constraints and transition rules required; risk of duplicate sources of truth. | New direct relationships can express PO tuples; requires careful FK design and migration ledger. |
| API/service impact | Existing consumers continue, but must add entitlement, K-41, sequencing, reflection and status rules. | New write/read APIs and compatibility handling. | New Program APIs/services plus explicit legacy adapters; avoid changing Career Path contracts. |
| Quiz/Project | Lowest direct impact if module-level semantics remain. | Low–moderate; adapt only if new entities affect aggregation or module progress. | Can preserve Quiz/Project module chain; high impact only if ModuleProgress or project scope is also redesigned. |
| Mapping/migration | May avoid row migration but reinterprets data. | Existing data preserved; mapping to added entities still needed for Program. | Requires owner-approved immutable source-ID ledger, quarantine for ambiguous rows, and coexistence; no heuristic backfill. |
| PO decisions still needed | Whether Material is acceptable canonical Lesson, contrary to current separation of concepts; physical resource/reflection/progress details. | Field ownership, dual-write/read, legacy behavior, reconciliation. | Exact entity keys, resource ordering/locator constraints, reflection fields, progress vocabulary and aggregation. |

**Conditional feasibility recommendation:** Alternative C with coexistence is the safest semantic fit to PO-H06–PO-H09 because it keeps Material/File/progress legacy meanings intact and permits LessonResource/Reflection/Progress identities to match their own rules. It carries the most migration/API work and is not approved by this report. Alternative B may be viable if the PO elects to retain Material as a legacy content backing entity while introducing explicit Lesson concepts; the boundary must be documented. Pure Alternative A is not sufficient based on evidence.

## 14. Legacy and Version Lifecycle Impact

- Preserve existing Material IDs, `material_progress` rows, and `enrollments.last_accessed_material_id`; RESTRICT FKs prevent casual deletion or identity changes.
- Do not map by title/order alone. PO-H10 requires immutable source IDs, owner-approved mapping, quarantine of ambiguous/orphaned data, and no auto-selection of a newest Version.
- Existing Module/Project/Quiz structures are Class/Module scoped. Program history is version-identifiable through Enrollment→Class→CurriculumVersion chain; avoid moving existing progress to a new CurriculumVersion.
- A Lesson lifecycle following CurriculumVersion can use its Module/Class ancestry, but published-version immutability and version replacement must be handled by server lifecycle rules. Existing FK chain protects identity references; it does not itself implement publication workflow or prevent arbitrary application reads.
- Legacy Career Path consumers still rely on `materials`, `module_progress`, `material_progress`, roadmaps, quizzes and projects. Keep their behavior and rows intact during any future Program-specific extension.

## 15. K-41 and Unresolved Dependencies

K-41 remains **BLOCKED**. `materials.completion_criteria_type`, JSON criteria, `material_progress.status`, and `completion_evidence` establish storage capability only. They do not choose criteria vocabulary/evidence, validate criteria correctness, implement publication checks, or define aggregation/retry/error behavior. PO-H06 says all pilot Lessons are required but explicitly does not close K-41. This blocker is independent of whether Lesson, Resource, Reflection, and Progress reuse or get dedicated structures.

Other dependencies include exact positive position enforcement, explicit requiredness, physical Lesson/Resource/Reflection/Progress keys, version snapshot/query behavior, and the K-42 attempt-number forward-only target correction. No migration recommendation here authorizes a schema change.

## 16. Product Owner Questions

1. Is `materials` allowed to remain the physical content backing for a distinct Lesson identity, or must Lesson have its own physical row?
2. Should each LessonResource be a separate ordered association to a File or external URL, and what constitutes File ownership/readiness?
3. What are the exact physical key and fields for Reflection, including configurable max length source and plain-text storage/validation contract?
4. Should LessonProgress receive its own stable ID while retaining a direct or chained Enrollment/Class/Version/Module/Lesson tuple? Which constraints are required to be direct composite FKs?
5. Which server-side lifecycle and read/write rules apply to old Material rows versus new Program Lesson rows?
6. How should legacy Material references (`last_accessed_material_id`, `material_progress`) coexist with new Lesson/Progress identity, without migration or reinterpretation until mappings are approved?
7. Should module quizzes and projects stay Module-level under K-17/K-40? This audit assumes no scope change unless PO decides otherwise.
8. Confirm forward-only implementation direction for the K-42 `BIGINT UNSIGNED` target and `max_attempts` nullable/no-default semantics.
9. Approve K-41 criteria/evidence/validator decisions separately; this schema reuse audit cannot close them.

## 17. Conditional Technical Recommendations

| Recommendation | Classification | Reason and evidence |
|---|---|---|
| Reuse Module and Class identities and their FK ancestry for Program Lesson ownership. | **Reusable without semantic change**, subject to existing Class/version tuple. | `materials`/Module/Class and Enrollment/Class/Version composite FK chain; migration 0009 and schema contract. |
| Reuse `files` as stored-asset identity only, not as LessonResource itself. | **Reusable without semantic change** as an asset. | `files` has storage/owner/purpose metadata but lacks Lesson relation, order/readiness/entitlement. |
| Keep existing Quiz/Project and their ModuleProgress relationships if their scope remains Module-level. | **Reusable without semantic change** for their current scope. | Migrations 0003/0005/0009 use Module and ModuleProgress FKs; no Material FKs or related triggers found. |
| Treat Material and MaterialProgress as a possible legacy adapter/backing only, not as an approved Lesson/LessonProgress equivalence. | **Reusable with extension/adapter**, pending PO semantics. | Stable content ID and strong chained identity exist, but Material is broader, requiredness/positive position gaps remain, and progress lacks stable ID. |
| Introduce explicit Resource association and Reflection semantics if PO-H07/H08 remain as ratified. | **Must be separated conceptually**; physical schema is not decided. | No existing entity provides resource ordering/one locator or the one-per-Enrollment/Lesson reflection lifecycle. |
| Add an explicit stable LessonProgress identity if PO-H09 stable ID remains mandatory. | **Must be separated or extended physically**; design pending. | Current PK is `(module_progress_id,material_id)`, not a standalone progress ID. |
| Decide criteria semantics and publication validator. | **Cannot be decided by schema reuse audit.** | K-41 expressly blocks invented vocabulary/evidence/validation rules. |
| Reconcile K-42 target attempt types through a future approved migration. | **Requires separate forward-only schema work.** | Migration/contract record TINYINT while Decision Log target is BIGINT; historical migrations are immutable. |

## 18. Implementation Evidence and Consistency

- `lib/programs/program-service.js` creates an Enrollment and `module_progress` rows for active Modules. It does not provision `material_progress`, LessonProgress, Reflection, QuizAttempt, or ProjectProgress in that path.
- `lib/elearning/curriculum-service.js` reads `data/curriculum/learning_roadmap.json`; it scores JSON quiz answers in memory. It is not a database-backed Lesson/Quiz service.
- `app/api/curriculum/lesson/route.js` requires an authenticated USER but documents that localStorage purchase ownership is only a prototype UI check; it does not check Enrollment or Lesson entitlement server-side.
- `app/api/curriculum/quiz/route.js` requires USER and scores the JSON quiz; it does not persist a QuizAttempt or authorize against Enrollment/ModuleProgress.
- `components/learning/curriculum-lesson-view.js` and `lib/elearning/local-video-progress.js` use localStorage for mock purchase/progress state.
- `app/api/videos/video1/route.js` serves a static video and has no enrollment/resource authorization check.
- No Program MaterialProgress API/service, Reflection API, LessonProgress service, project/submission API/service, or Program completion/certificate calculation was found in the inspected application routes.
- The new Program enrollment branch in `app/api/enrollments/route.js` is discriminated by `type: PROGRAM`; the legacy Career Path flow remains separately implemented in the same route. No code was changed or executed in this audit.

The implementation therefore does not yet use the full Phase 03 schema graph for Program learning. The fact that the schema has quiz/project/progress tables is not evidence that the application enforces their constraints or product workflows.

## 19. Conclusion and Feasibility

Schema reuse is **feasible in part**, but pure reuse is not sufficient for PO-H06–PO-H09 as written.

- **Can reuse without semantic change:** existing Module/Class/Version identities and current Module-level Quiz/Project structures, if their scope stays unchanged; `files` as file-asset records.
- **Can reuse only with explicit extension/adapter:** Material and its strong MaterialProgress-to-ModuleProgress chain, if the PO accepts the boundary and the stable Lesson/Progress identities, position positivity, requiredness, and version/access rules are addressed.
- **Should remain conceptually distinct under current decisions:** LessonResource from File, Reflection from reviews/surveys/answers, and LessonProgress from MaterialProgress unless the PO explicitly changes those semantics.
- **Cannot be concluded from current evidence:** actual live database state, row-level mapping/backfill impact, file readiness/ownership mapping, and K-41 criteria.

The most semantically coherent candidate is dedicated Program Lesson, LessonResource, Reflection, and LessonProgress identities coexisting with legacy Material/progress structures, while retaining Module as the shared curriculum parent. This minimizes reinterpretation of old records and leaves Quiz/Project Module relations intact. It increases schema/API/mapping work and requires separate Product Owner and implementation approval. It is a conditional feasibility finding, not a final blueprint, architecture decision, migration, or authorization to implement.

## 20. Audit Completion and Worktree

The pre-audit status check found 246 root worktree entries and 19 nested `bakatkita-db` entries; the allowed report file did not exist. No database, migration, seed, source code, test, or existing document was changed during this audit. After creating this report, the root status will contain this one additional untracked report path relative to the captured baseline; all prior local changes are to be preserved.
