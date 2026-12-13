# Sprint 5B-J — Physical Schema Closure Report

**Classification:** Documentation design closure; no executable DDL.

**Decision:** Physical target contract remains **PARTIAL / NOT READY TO FREEZE**.

**Authority:** Decision Log K-01–K-42 and PO-H01–PO-H10 ratification in §J. `programs` is the canonical physical Program table.

## 1. Scope and evidence boundary

This report reconciles immutable migrations 0001–0008, the legacy schema contract, Sprint 5B-F/G/H/I catalogs, and the current target contract. Migration definitions are static source evidence only. This sprint did not connect to MySQL, inspect live rows/indexes, run SQL, or verify physical behavior. “DECIDED” means approved business semantics. “PROPOSED” means an explicit physical candidate requiring technical review. “BLOCKED” means the field or constraint cannot be responsibly finalized from current approved sources.

The target contract currently has `tables: []` and `catalog_complete: false`. No target table below is represented as a complete executable column contract. Unknown fields are intentionally not inferred from entity names.

## 2. Table-level physical specification register

### 2.1 `programs`

Purpose: catalog identity for a Program associated with a CareerPath. Public availability derives from a qualifying PUBLISHED CurriculumVersion.

| Column / object | Candidate physical definition | Status / constraint |
|---|---|---|
| `id` | `BIGINT UNSIGNED`, primary identity; auto-increment behavior not approved | PROPOSED. Stable target identity and allocation policy need technical confirmation. |
| `career_path_id` | `BIGINT UNSIGNED NOT NULL`, no default | PROPOSED. FK to `career_paths(id)`; exact child index and named parent key closure required. |
| `slug` | Required text identifier, globally unique; lowercase URL-safe values | DECIDED semantics; SQL type/length/collation/default/index name BLOCKED. Alias/redirect policy is not approved. |
| `title` | Required text | DECIDED requiredness; type/length/collation/default BLOCKED. |
| `description` | Optional text | DECIDED optionality; type/length/collation/default BLOCKED. |
| timestamps / status / extra fields | None can be inferred | BLOCKED. No Program publication status, category, thumbnail, or timestamp fields are owner-approved. |
| candidate keys | PK `(id)`; UNIQUE `(id,career_path_id)` for exact composite references; UNIQUE slug | PROPOSED pending full physical definition and review. |

### 2.2 `program_skills`

Purpose: declare Program-to-Skill association scoped to the same CareerPath. It does not replace `path_skills` as the assessment prerequisite source.

| Column / object | Candidate physical definition | Status / constraint |
|---|---|---|
| `program_id`, `career_path_id`, `skill_id` | Each `BIGINT UNSIGNED NOT NULL`, no default | PROPOSED; values must match `programs`/`path_skills` parents. |
| PK/unique | Candidate PK or UNIQUE `(program_id,skill_id)` | PROPOSED; choose one identity strategy after consumer/query review. Do not add surrogate ID or timestamps by convention. |
| FK | `(program_id,career_path_id)` → `programs(id,career_path_id)`; `(career_path_id,skill_id)` → `path_skills(career_path_id,skill_id)` | PROPOSED; RESTRICT/RESTRICT follows existing relationship convention. Exact child support indexes are required in the same order. |
| Other columns/checks | None approved | BLOCKED / not specified. |

### 2.3 `curriculum_versions`

Purpose: immutable curriculum release history owned by a Program and its CareerPath.

| Column / object | Candidate physical definition | Status / constraint |
|---|---|---|
| `id` | `BIGINT UNSIGNED` identity, PK `(id)` | PROPOSED; auto-increment behavior needs review. |
| `program_id`, `career_path_id` | `BIGINT UNSIGNED NOT NULL`, no default | PROPOSED; preserve Program/Path tuple and independent CareerPath FK unless architecture review expressly removes it. |
| `version_no` | Positive `INT UNSIGNED`, unique per Program; allocated in transaction while locking Program; no reuse, gaps allowed | DECIDED semantics/type; physical NOT NULL/no-default, CHECK name/expression and allocator implementation need technical review. Candidate UNIQUE `(program_id,version_no)`. Separate from K-06 and K-42. |
| `status` | Values `DRAFT`, `PUBLISHED`, `ARCHIVED` | DECIDED vocabulary; SQL representation, null/default, CHECK and remaining transitions PROPOSED/BLOCKED. Do not assume ENUM or a DRAFT default. |
| K-32 generated guard | Candidate nullable STORED `published_program_id = IF(status='PUBLISHED',program_id,NULL)` with UNIQUE | Invariant DECIDED; generated type/name/expression/index implementation PROPOSED and MySQL NOT VERIFIED. |
| title snapshot | Value fixed at publication; immutable thereafter | DECIDED semantic behavior; column name/type/length/collation/default BLOCKED. Historical values require evidence. |
| timestamps/actors/other fields | No complete approved inventory | BLOCKED. |
| FKs/keys | `(program_id,career_path_id)` → Program `(id,career_path_id)`; `career_path_id` → CareerPath PK; UNIQUE `(id,career_path_id)` candidate; UNIQUE `(program_id,version_no)` candidate | PROPOSED; exact redundancy, child indexes, and generated unique key require technical review. K-32 remains independent from K-39. |

### 2.4 Existing `classes` and `modules` (modified ownership)

These are legacy tables, not new tables. Preserve their existing columns and keys from 0001–0008. New Version ownership is **PROPOSED** and cannot be called installed or final. Candidate `curriculum_version_id` is `BIGINT UNSIGNED`; nullable expansion is needed only for approved old/unmapped rows, with final nullability/cutover gated on mapping and consumer handoff. Do not infer Version by Path, title, or recency.

Candidate Class relationships: `(curriculum_version_id,career_path_id)` → `curriculum_versions(id,career_path_id)`; exact UNIQUE parent candidate `(id,curriculum_version_id,career_path_id)` (or an explicitly justified narrower parent key); K-39 UNIQUE `(curriculum_version_id)` remains independent. Candidate Module relationships: `(curriculum_version_id,career_path_id)` → Version; transitional `(class_id,curriculum_version_id,career_path_id)` → Class; existing Class/Path and PathSkill relationships remain until approved contract cutover. Module owner-presence CHECK candidate is `class_id IS NOT NULL OR curriculum_version_id IS NOT NULL`; it does not replace tuple FKs or service eligibility. `modules.class_id` retirement requires every consumer/history dependency to move.

For every nullable composite tuple, any NULL can bypass FK matching. Database constraints establish presence only where an explicit CHECK exists and match populated tuples only; service validation must restrict writes to approved migration states and enforce publication/access policy.

### 2.5 `lessons`

Purpose: stable, ordered lesson identity owned by a Module and its Version.

| Column / object | Candidate physical definition | Status / constraint |
|---|---|---|
| `id` | Stable `BIGINT UNSIGNED` identity, candidate PK `(id)` | DECIDED stable type; physical generation strategy PROPOSED. |
| `module_id` | `BIGINT UNSIGNED NOT NULL`, no default | Ownership DECIDED; FK to `modules(id)`; candidate UNIQUE `(id,module_id)` parent tuple for historical relationships. |
| `position` | Positive integer, unique within Module | DECIDED behavior; width/type and SQL positive CHECK BLOCKED pending technical choice. Candidate UNIQUE `(module_id,position)`. |
| requiredness | Every pilot Lesson required; explicit before publication, no implicit default | DECIDED semantics; exact column name/type/nullability/check are PROPOSED and must not use a default that masks missing author input. |
| title/body/content/lifecycle fields | No content schema or independent Lesson publication lifecycle approved | BLOCKED. Lesson lifecycle follows Version; published changes require a new Version. |
| criteria/evidence | No candidate columns defined | BLOCKED by K-41; do not add columns, indexes, vocabularies, or JSON. |

### 2.6 `lesson_resources`

Purpose: attach an authorized learner-facing File or external URL to a Lesson.

| Column / object | Candidate physical definition | Status / constraint |
|---|---|---|
| resource identity | Candidate stable `BIGINT UNSIGNED` surrogate ID | PROPOSED; owner did not select physical PK. |
| `lesson_id`, `module_id` | `BIGINT UNSIGNED NOT NULL` | Relationship intent DECIDED; FK `(lesson_id,module_id)` → `lessons(id,module_id)`; exact support index same order. |
| `file_id` | Nullable `BIGINT UNSIGNED` → `files(id)` | Locator policy DECIDED; physical name/nullability/FK/index PROPOSED. FK RESTRICT/RESTRICT; service must check File ownership and access readiness. |
| external URL | Nullable character value, length/type not specified | HTTP/HTTPS validity and external-link-only behavior DECIDED; exact SQL type/length BLOCKED. Server must validate URL; no fetch/proxy/preview. |
| locator CHECK | Candidate exactly-one expression: `(file_id IS NOT NULL) <> (external_url IS NOT NULL)` | PROPOSED. Does not prove URL validity, File ownership/readiness, or learner authorization. |
| ordering/kind/rights/visibility/timestamps | No such fields approved | BLOCKED; do not infer order, `resource_type`, rights, or public visibility fields. Access/locked-resource hiding is service-enforced. |

### 2.7 `lesson_progress`

Purpose: server-owned Lesson progress preserving original Enrollment and curriculum ownership.

| Column / object | Candidate physical definition | Status / constraint |
|---|---|---|
| `id` | Stable `BIGINT UNSIGNED` identity | DECIDED type/identity stability; physical PK generation PROPOSED. |
| owner tuple | `enrollment_id`, `class_id`, `curriculum_version_id`, `module_id`, `lesson_id`, candidate `BIGINT UNSIGNED NOT NULL` for new mapped rows | Historical tuple DECIDED; expand nullability for legacy rows and target nullability require migration-state review. |
| uniqueness | UNIQUE `(enrollment_id,lesson_id)` | DECIDED one row per pair; named key and MySQL definition PROPOSED. |
| status/timestamps | Server-owned status and timestamps | DECIDED source of writes; exact column names/types/defaults and status vocabulary BLOCKED. No status values/default are invented here. |
| evidence/lock | No evidence before K-41; no persisted `is_locked` | Evidence BLOCKED. Lock and completion eligibility are service-derived under K-14/K-15/K-41. |
| FKs | `(enrollment_id,class_id)` → Enrollment `(id,class_id)`; `(class_id,curriculum_version_id)` → Class exact UNIQUE; `(module_id,curriculum_version_id)` → Module exact UNIQUE; `(lesson_id,module_id)` → Lesson exact UNIQUE | PROPOSED; every FK RESTRICT/RESTRICT and exact ordered child support index needed. No rebind to latest Version. |

### 2.8 `lesson_reflections`

Purpose: current unscored learner reflection for an Enrollment/Lesson pair, without revision history.

| Column / object | Candidate physical definition | Status / constraint |
|---|---|---|
| identity | Physical PK not selected | BLOCKED. Do not assume surrogate ID or composite PK. |
| owner tuple | `enrollment_id`, `class_id`, `curriculum_version_id`, `module_id`, `lesson_id`, candidate `BIGINT UNSIGNED NOT NULL` for new rows | K-13/provenance semantics DECIDED; physical expansion/nullability pending. |
| uniqueness | UNIQUE `(enrollment_id,lesson_id)` | DECIDED semantic cardinality; exact named key PROPOSED. |
| body | Plain text, trim and configurable 20–2,000 character validation | DECIDED semantics; column name/type/charset/collation and DB length CHECK BLOCKED. Enforce configured character count in service; SQL byte capacity is not equivalent. |
| timestamps/status | K-13 edit/read lifecycle follows Enrollment | No timestamp fields are expressly approved; do not invent them. Service enforces ACTIVE edit and COMPLETED/ARCHIVED read-only. |
| FKs | Same four ordered provenance edges as LessonProgress; no FK to progress | PROPOSED parent keys/indexes; independent reflection row and no mandatory reflection per Lesson. |

## 3. FK, parent-key and child-index audit

Every proposed FK uses matching `BIGINT UNSIGNED` child/parent types from legacy definitions where the parent is legacy. All new FK actions are proposed `RESTRICT`/`RESTRICT`, matching existing migration convention; no cascade is warranted for historical records. These are candidate definitions, not installed constraints.

| Child ordered columns | Parent ordered columns and exact candidate key | Child supporting index | Status / reason |
|---|---|---|---|
| `programs(career_path_id)` | `career_paths(id)` PRIMARY | `(career_path_id)` | PROPOSED; required owner association. |
| `program_skills(program_id,career_path_id)` | `programs(id,career_path_id)` UNIQUE | Same order | PROPOSED; prevents cross-Path ProgramSkill. |
| `program_skills(career_path_id,skill_id)` | `path_skills(career_path_id,skill_id)` PRIMARY | Same order | PROPOSED; preserves assessment PathSkill boundary. |
| `curriculum_versions(program_id,career_path_id)` | `programs(id,career_path_id)` UNIQUE | Same order | PROPOSED; same Path ownership. |
| `curriculum_versions(career_path_id)` | `career_paths(id)` PRIMARY | `(career_path_id)` | PROPOSED independent edge; remove only after explicit architecture revision. |
| `classes(curriculum_version_id,career_path_id)` | `curriculum_versions(id,career_path_id)` UNIQUE | Same order | PROPOSED; mapped Class/Version path agreement. |
| `modules(curriculum_version_id,career_path_id)` | `curriculum_versions(id,career_path_id)` UNIQUE | Same order | PROPOSED; Version-owned Module. |
| `modules(class_id,curriculum_version_id,career_path_id)` | `classes(id,curriculum_version_id,career_path_id)` UNIQUE | Same order | PROPOSED transitional match; candidate key needed to prove same mapped Class/Version/Path. |
| `lessons(module_id)` | `modules(id)` PRIMARY | `(module_id)` or leading prefix of UNIQUE `(module_id,position)` | PROPOSED; Lesson ownership. |
| `lesson_resources(lesson_id,module_id)` | `lessons(id,module_id)` UNIQUE | Same order | PROPOSED; avoids resource crossing Modules. |
| `lesson_resources(file_id)` | `files(id)` PRIMARY | `(file_id)` | PROPOSED; nullable for URL resource; exact locator policy CHECK remains separate. |
| `lesson_progress(enrollment_id,class_id)` | `enrollments(id,class_id)` UNIQUE `uq_enrollments_2` | Same order | Parent key DECIDED/EXISTING; target child index PROPOSED. |
| `lesson_progress(class_id,curriculum_version_id)` | `classes(id,curriculum_version_id)` UNIQUE | Same order | PROPOSED exact Class history key. |
| `lesson_progress(module_id,curriculum_version_id)` | `modules(id,curriculum_version_id)` UNIQUE | Same order | PROPOSED exact Module history key. |
| `lesson_progress(lesson_id,module_id)` | `lessons(id,module_id)` UNIQUE | Same order | PROPOSED exact Lesson parent key. |
| `lesson_reflections` four provenance tuples | Same four parent keys as LessonProgress | One exact ordered leading index per FK | PROPOSED; no Reflection→Progress FK. |

The `(enrollment_id,lesson_id)` unique key does not support the other three history FKs because their leading ordered tuples differ. Avoid duplicate indexes only when one exact ordered full-column index already supports both a UNIQUE/PK and FK. Before accepting the Module/Class triple FK, technical review must confirm it adds a necessary integrity guarantee and that its parent candidate key is justified; it must not be dropped merely because it is redundant-looking.

## 4. Constraint and lifecycle matrix

| Rule | Database candidate | Service/transaction enforcement | Status |
|---|---|---|---|
| PO-H01 slug | UNIQUE slug; optional DB checks cannot reliably implement every URL normalization policy | normalize lowercase URL-safe value; DRAFT-only edit; reject published edits | Semantics DECIDED; representation PROPOSED. |
| PO-H02 catalog visibility | No Program status column | derive public availability from qualifying PUBLISHED Version | DECIDED; query contract pending. |
| PO-H03 sequence | CHECK positive; UNIQUE `(program_id,version_no)` | lock Program row and allocate in transaction; no reuse; gaps allowed; controlled overflow | DECIDED; implementation NOT VERIFIED. |
| PO-H04/K-32/K-39 | K-32 generated nullable key UNIQUE; K-39 UNIQUE Class Version | atomic Version/Class publish, archive prior Version in same transaction; Class status separate; moderation/access gates | Semantics DECIDED; generated behavior NOT VERIFIED. |
| PO-H05 snapshot | Published snapshot update may be guarded by permissions/triggers only if later specified | set at publish; prohibit edits thereafter; map old values only from evidence | Semantic DECIDED; field BLOCKED. |
| PO-H06/K-14/K-16 | positive unique position; explicit requiredness value | ordered unlock; next Lesson starts only after prior COMPLETED; published edits create new Version | Policy DECIDED; physical field BLOCKED. |
| K-15/K-17/K-41 | No criteria/evidence DDL finalized | single server completion function; Quiz remains Module-level; publication rejects absent/invalid criteria and keeps Version DRAFT | K-41 BLOCKED; publication disabled. |
| PO-H07 resources | exactly-one File/URL CHECK candidate; File FK | URL validation and external navigation, File owner/readiness, authorization, locked response concealment | Semantics DECIDED; DB/service split as shown. |
| PO-H08/K-13 | UNIQUE Enrollment/Lesson candidate; optional broad body constraint only after charset/length review | trim/configurable character count; status-based edit/read rules; latest response updates same logical row | Semantics DECIDED; physical shape BLOCKED. |
| PO-H09 progress | UNIQUE Enrollment/Lesson plus four history FKs | server-only transitions/timestamps; K-14 reopening rule; no client completion claim | Semantics DECIDED; vocabulary/columns BLOCKED. |
| PO-H10 mapping | Unique/FKs/checks validate only mapped values | immutable source-ID ledger; quarantine; never overwrite legacy; separately authorize any migration | Process DECIDED; row mapping pending. |
| K-06 | positive attempt CHECK; UNIQUE `(user_id,class_id,attempt_no)`; preserve `active_user_key`/`uqg_enrollments_1` | User row `SELECT ... FOR UPDATE`, deterministic transaction allocation, cutover retirement of old pair unique only when approved | Design decided; source-data preflight and MySQL NOT VERIFIED. |
| K-09 | nullable actor/time/reason; actor FK; all-or-none status CHECK candidate | trim/validate reason, actor authorization, UTC metadata and status updated atomically; preflight archived rows | Design decided; limit source and data preflight pending. |
| K-42 | BIGINT UNSIGNED counters and unique attempt pair as separate target design | lock `project_progress`, increment + submission insert in one transaction; rollback on overflow/failure | Unchanged; do not collapse into K-06. |

## 5. K-41 boundary

K-41 remains **BLOCKED**. PO-H06 decides every pilot Lesson is required and that requiredness is explicit, but it does not approve completion criteria, criterion vocabulary, evidence storage, validator schema, aggregation, failure reason codes, retry semantics, publication implementation, or K-14/K-15 integration details. No columns, JSON fields, criteria indexes, or validator tables are finalized here. Publication stays disabled.

## 6. Verifier and contract findings

The verifier core can compare a complete supplied contract/snapshot for ordered PK/UK/FK columns, exact candidate parent keys, child support indexes, type/signedness, nullability/defaults, generated expressions, enforced CHECKs, triggers, duplicate index definitions and migration ledger. The existing target comparison returns `NOT_VERIFIED` for an incomplete contract and does not treat fixtures as live schema evidence. It does **not** currently emit separate per-object `MISSING SPECIFICATION`, `PROPOSED`, `DECIDED`, and `BLOCKED` statuses from catalog metadata; it has no complete target fields to compare and reports generic coverage `NOT_VERIFIED`.

No verifier implementation change is warranted in this documentation sprint. The target contract keeps `tables: []`, `catalog_complete: false`, and MySQL `NOT_VERIFIED`; this avoids falsely treating candidate design prose as an approved contract. Future verifier enhancement requires a closed item-status schema and corresponding pure tests before claiming this distinction is machine-enforced.

## 7. Freeze disposition and source traceability

**Schema freeze: NOT READY.** All seven new target tables still have fields, types, nullability/defaults, keys/checks, or content-dependent blockers; some relationship candidates are traceable, but no complete column contract exists. Physical FK behavior, generated uniqueness, checks, and indexes are **NOT VERIFIED AGAINST MYSQL**. Legacy source rows and mapping results are **NOT INSPECTED**. Consumer handoff and recovery gates remain open.

Primary references: Decision Log K-06, K-09, K-13–K-17, K-32, K-39, K-41, K-42 and §J PO-H01–PO-H10; migrations 0001–0008 (immutable); Sprint 5B-F catalog; Sprint 5B-G field closure, FK review and consumer audit; Sprint 5B-H mapping and freeze reports; Sprint 5B-I ratification report; target contract and its pure verifier tests. This report does not authorize Migration 0009 or alter older historical reports.
