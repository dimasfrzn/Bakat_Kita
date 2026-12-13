# Phase 04.1 Technical Specification

**Status:** DRAFT — TECHNICAL SPECIFICATION FOR REVIEW

**Version:** 1.2  
**Last updated:** 2026-12-02

**Scope:** Documentation and static technical analysis of the additive Program Lesson schema direction.

**Authority:** This document carries approved Product Owner decisions into a reviewable technical proposal. Recommendations and physical representations labeled PROPOSED are not Product Owner approvals.

## A. Document Control and Authorization Boundary

This specification analyzes a future additive Phase 04.1 schema for `lessons`, `lesson_resources`, `lesson_progress`, and `reflections` under Alternative C. The existing legacy model remains in place. Migrations 0001–0010 remain immutable.

This is a documentation-only artifact. No SQL, DDL, migration file, schema, source code, test, database operation, live database read, or migration execution is authorized by this document or was performed to prepare it. This document does not authorize migration authoring, preflight, database access, or execution. Those actions require their own explicit authorization.

The explicit PO requirements identified below remain approved within their stated scope. Unapproved key, constraint, index, and column representations are static proposals for technical review. The checked-in schema contract is a snapshot of an isolated MySQL 8.4.3 database after migrations 0001–0010; it is not evidence of current live database state.

## B. Evidence and Authority Register

| Source | Exact location used | Classification | What it supports | Limitation |
|---|---|---|---|---|
| [Physical Schema PO Decision Record](PHASE_04_1_PHYSICAL_SCHEMA_PO_DECISION_RECORD.md) | §§4–10, 19–20 | APPROVED DECISION | PO-PS-01 through PO-PS-07, Alternative C, trigger strategy, legacy preservation, and the five approved standards. | Design approval is not DDL or implementation approval. |
| Current Product Owner decisions (2026-12-01) | Current task instruction: O-02, O-03, O-06, O-07 | APPROVED DECISION | Structured Lesson content contract; required LessonResource label and STD-LABEL limit; three LessonProgress status names; no Quiz/Project-to-Lesson mapping for Program 01 pilot. | At that date these decisions did not specify physical columns, label normalization, lifecycle transitions, timestamp implementation, criteria schema, or validator implementation. O-06 lifecycle semantics were subsequently approved on 2026-12-02; physical/implementation details and validator readiness remain open. |
| Current PO/Technical Authority decisions (2026-12-02) | Explicit current task instruction: O-01–O-09 | APPROVED / PARTIALLY ACCEPTED / DEFERRED DECISION, limited by each disposition in §§N and P | Naming direction; deferred physical Lesson Content structure; LessonResource design baseline; type/charset direction; Reflection row semantics; LessonProgress lifecycle; Required Lesson criteria/evidence principles and mapping boundaries; deferred File readiness; accepted URL security policy with follow-up. | Authority is the user designated as PO and Technical Authority; no personal name or decision ID supplied. These decisions do not establish implementation, live target state, runtime verification, DDL, or later-gate authorization. |
| [Consolidated Technical Decision Closure](PHASE_04_1_CONSOLIDATED_TECHNICAL_DECISION_CLOSURE.md) | §§2–4, 6–10, 12–13 | APPROVED DECISION / TECHNICAL RECOMMENDATION / OPEN | Authority hierarchy; K-41 separation; current evidence gaps; technical issues that remain open. | Recommendations remain proposals; validator and storage readiness are not established by this document. |
| [Migration Readiness Review](PHASE_04_1_MIGRATION_READINESS_REVIEW.md) | §§3–9, 11–15 | STATIC SCHEMA EVIDENCE / OPEN | Baseline inventory, Option B identity, relational proof obligations, dependency boundaries, and readiness limitations. | Uses static repository evidence and does not establish current database state. |
| [Migration Plan](PHASE_04_1_MIGRATION_PLAN.md) | §§2–10 | APPROVED DECISION / TECHNICAL RECOMMENDATION / OPEN | Current approved decisions, target scope, conceptual stages, and the previously open Reflection-to-Lesson key issue, resolved technically in this specification. | Its stages are conceptual, not final DDL order or migration authorization. |
| [Technical Blueprint](PHASE_04_1_TECHNICAL_BLUEPRINT.md) | §§3–9, 14–19 | TECHNICAL RECOMMENDATION / OPEN | Existing tuple patterns, Option B recommendation, sequence and lifecycle proposals, and gaps. | Earlier version proposed `module_id` on Reflection; that proposal is superseded by PO-PS-07 and is not followed here. |
| [Schema Reuse Feasibility Audit](PHASE_04_1_SCHEMA_REUSE_FEASIBILITY_AUDIT.md) | §§4–12, 15–19 | STATIC SCHEMA EVIDENCE / VERIFIED SOURCE PATTERN / OPEN | Existing entities and relationships, legacy dependencies, reuse gaps, and why dedicated Program entities are needed. | No live rows were inspected; source patterns do not establish production Lesson behavior. |
| [K-41 Validator Readiness Audit](PHASE_04_1_K41_VALIDATOR_READINESS_AUDIT.md) | §§2–8, 11 | STATIC SCHEMA EVIDENCE / VERIFIED SOURCE PATTERN / OPEN | Four-category allowlist, validator gaps, publication versus completion boundary, and service dependencies. | Audit reports no production Lesson validator in the inspected baseline; it does not approve an evidence schema. |
| [Technical Design](PHASE_04_1_TECH_DESIGN.md) | §§2–3, 5, 7, 10–13 | VERIFIED SOURCE PATTERN / STATIC SCHEMA EVIDENCE | Program enrollment transaction and existing schema context. | This is not a Lesson implementation and does not prove Lesson service readiness. |
| [Physical Schema Decision Review](PHASE_04_1_PHYSICAL_SCHEMA_DECISION_REVIEW.md) | §§4–10, 13–15 | TECHNICAL RECOMMENDATION / STATIC SCHEMA EVIDENCE / OPEN | Prior physical alternatives, exact parent key gaps, and MySQL compatibility concerns. | Its Reflection tuple includes a proposed `module_id`; the later approved PO-PS-07 identity omits it and controls. |
| [Decision Log](../srs/phase-2-curriculum/DECISION_LOG.md) | §§J, K-13, K-14, K-17, K-40 | APPROVED DECISION / HISTORICAL DECISION EVIDENCE | PO-H06 through PO-H10, sequential access, Reflection semantics, and K-41/K-42 history. | Historical evidence is subordinate to later explicit PO decisions for the same scope. |
| [Phase 03 Validation Report](../database/PHASE_03_VALIDATION_REPORT.md) | §§A–K | STATIC SCHEMA EVIDENCE | Historical validation of the isolated Phase 03 baseline and its migration/verifier results. | Does not prove any present live state or Phase 04.1 implementation. |
| [`schema-contract.json`](../../bakatkita-db/db/contract/schema-contract.json) | Root metadata and `tables[]` entries for `classes`, `curriculum_versions`, `modules`, `enrollments`, `files`, `materials`, `module_progress`, `material_progress`, `quizzes`, `quiz_attempts`, `projects`, `project_progress`, and `submissions` | STATIC SCHEMA EVIDENCE | Post-0010 table/column/key/FK/check/trigger snapshot; reports MySQL 8.4.3, InnoDB, 57 tables, 107 FKs, 45 composite FKs, and ledger version 0010. | It is generated from an isolated database snapshot, not a live target inspection. |
| Migrations `0001`–`0010` | Read-only inspection of all ten files; particularly 0003–0005 and 0009–0010 for parent and legacy progress definitions | STATIC SCHEMA EVIDENCE | Immutable source of the checked-in schema evolution and exact pre-Phase-04.1 SQL relationships. | Migration text does not prove the state of any current database. |
| MySQL 8.4 Reference Manual | FOREIGN KEY constraints, CHECK constraints, CREATE TABLE, atomic DDL, and implicit commit sections; links in §L | TECHNICAL REFERENCE | Version-specific FK, index, CHECK, NULL, uniqueness, and DDL behavior. | Static manual review only; no compatibility execution or target-specific test was performed. |

### Baseline facts relevant to this specification

- The contract contains no `lessons`, `lesson_resources`, `lesson_progress`, or `reflections` table. Their absence is an expected baseline gap.
- Existing `modules(id,class_id)` is a unique referenced key. Existing Program Class keys include `(id,program_id,curriculum_version_id)`; the approved exact `(id,curriculum_version_id)` key is absent.
- Existing Enrollment keys include `(id,class_id)` and `(id,class_id,program_id,curriculum_version_id)`. The approved exact `(id,class_id,curriculum_version_id)` key is absent; `program_id` interrupts the required order.
- The current `classes.curriculum_version_id` and `enrollments.curriculum_version_id` columns are nullable to support the legacy model. Program rows are related through the existing Class/Program/Version FK and pair checks. New Program child identity columns proposed below are non-NULL so a composite FK cannot be bypassed with a NULL component.
- Relevant identity columns in the current contract use `BIGINT UNSIGNED`. That is compatibility evidence for proposals, not an approved declaration for every new child column.
- Legacy `materials`, `material_progress`, `module_progress`, Quiz, Project, Submission, and their relations remain intact. No automatic data mapping, backfill, reassignment, overwrite, deletion, or history rewrite is included.

## C. Approved Logical Data Model

The words APPROVED and PROPOSED are intentionally separate. A field's technical representation does not become approved merely because it is the current recommendation.

| Entity | Approved attributes and invariants | Proposed technical representation | Unresolved attributes / rules | Enforcement boundary |
|---|---|---|---|---|
| Lesson | Stable `BIGINT UNSIGNED` ID; explicit `module_id`, `class_id`; positive position unique within Module; `is_required BOOLEAN NOT NULL` with no default; all Program 01 pilot Lessons are Required; lifecycle follows CurriculumVersion; no independent publication lifecycle. Structured learner-facing content includes core learning content, objectives, materials, instructions/guidance, and supporting resources; editorial/internal-review metadata is conceptually separate. | Dedicated row; primary key on `id`; FK to Module using `(module_id,class_id)`; CurriculumVersion is derived through the Module's Class, so Lesson does not duplicate `curriculum_version_id`; explicit composite keys in §D. | Physical content fields/structure, physical types for `position` and references, timestamps, authoring metadata, and exact constraint names. | Database: identity, ownership tuples, order uniqueness and positive position. Service: publication/version lifecycle, authoring and access rules. |
| LessonResource | Exactly one File or HTTP/HTTPS URL locator; position unique per Lesson; no redundant `type`; every learner-facing Resource has a required label of at most 255 Unicode characters under STD-LABEL; apply STD-URL/STD-FILE; delivery is entitlement-gated; File FK alone does not establish readiness. | O-03 accepted design baseline: stable `BIGINT UNSIGNED AUTO_INCREMENT` ID; required `VARCHAR(255)` label using `utf8mb4`; `INT UNSIGNED` position; no timestamps absent a concrete need; collision-safe reorder using parent Lesson locking and a safe temporary ordering strategy. | Exact collation/normalization, detailed reorder implementation, target feasibility; File owner/readiness model. | Database: identity, relation, locator invariant, order uniqueness, RESTRICT FKs. Service/storage: label validation, URL safety, File readiness, entitlement and delivery/takedown checks. Accepted direction is not DDL approval. |
| LessonProgress | Stable `BIGINT UNSIGNED` ID; one row per Enrollment/Lesson; explicit `(enrollment_id,class_id,curriculum_version_id,module_id,lesson_id)` identity; status vocabulary exactly `NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`; O-06 lifecycle rules in §J; state and progress timestamps server-owned; fresh chain per new Enrollment. | `id` primary key; all five identity values NOT NULL; one unique full identity tuple; FKs to exact Enrollment and Lesson tuples in §D. | Physical timestamp columns/types/defaults; transactional and idempotency implementation; evidence/criterion representation; implementation evidence and validator readiness. | Database: unique identity and cross-scope relations. Service/transaction: owner authorization, approved lifecycle, server-owned status/evidence, and provisioning. K-41 completion remains blocked until criteria/validators are ready. |
| Reflection | Explicit `(enrollment_id,class_id,curriculum_version_id,lesson_id)` identity; `body TEXT`; one current Reflection per Enrollment/Lesson; optional, unscored, latest-answer-only; every persisted row has a non-NULL valid body of 20–2,000 characters after agreed Unicode boundary-whitespace handling; empty rows prohibited; editable after Lesson start only while ACTIVE; read-only after COMPLETED/ARCHIVED. | Composite primary key on the approved identity, all identity fields NOT NULL; body NOT NULL if a row exists; FKs to exact Enrollment and Lesson tuples in §D; one current row follows from the key. No `module_id`. | Timestamps/defaults; exact CHECK expression and service/MySQL equivalence; implementation evidence. | Database candidate: identity, ownership and absolute hard bounds. Service: effective configured cap, approved whitespace handling and character counting, authorization, start condition, and terminal read-only policy. Approved row semantics do not imply implementation. |

### Ownership and lifecycle proof

An Enrollment is the attempt boundary. A new Program Enrollment receives a fresh LessonProgress chain; a chain or Reflection is never reused across Enrollments. Runtime authorization must bind the authenticated principal to the Enrollment owner and enforce Enrollment state and CurriculumVersion eligibility. FKs prevent inconsistent stored tuples but do not establish that a caller is authorized to read or mutate them.

The Module belongs to a Class through existing relational constraints. Lesson stores `class_id` and `module_id`; F-L1 binds them to the exact Module/Class row. The Module's Class has one `curriculum_version_id`, so a Lesson's Version is derived through Module→Class→CurriculumVersion and need not be duplicated on Lesson. LessonProgress and Reflection retain their approved stored `class_id` and Version identity and reference Lesson through `(lesson_id,class_id,module_id)` and `(lesson_id,class_id)` respectively. F-P1/F-F1 bind their Class/Version to Enrollment; the existing Enrollment-to-Class/Program/Version FK chain binds that pair to the same Class-owned Version. Thus the shared Class plus Class-owned Version proves the transitive Lesson/Enrollment relation without changing either approved child identity. Reflection still has no `module_id`. This is a declarative relational proof, not runtime authorization or validator readiness.

For every Program 01 pilot, PO-H06 makes each Lesson Required. The structured learner-facing content contract approved for O-02 does not approve a physical column layout or make editorial/internal-review metadata learner-facing. O-06 approves only forward LessonProgress transitions: `NOT_STARTED` becomes `IN_PROGRESS` after an explicit learner start action; GET/open does not start a Lesson; `COMPLETED` is determined server-side from approved criteria and verifiable evidence; participants cannot set completion; and start/completion timestamps are recorded consistently. Reopening a completed Lesson while the Enrollment is ACTIVE does not move progress status backward. K-12 keeps completion dependent on ready criteria/validators; K-14 governs ordered access and reopening; K-15 module completion remains server-determined. Physical timestamp fields/types and implementation remain open; terminal Enrollment behavior follows STD-ARCH.

## D. Composite FK and Candidate-Key Specification

All tuples below are ordered. Parent and child columns must have compatible declarations. Every new FK is proposed with `ON DELETE RESTRICT ON UPDATE RESTRICT`. Exact constraint names remain technical proposals pending collision review.

### D.1 Parent keys: current evidence and required keys

| Parent tuple | Baseline evidence | Needed status |
|---|---|---|
| `classes(id,curriculum_version_id)` | Absent. `uq_classes_program_version_tuple` is `(id,program_id,curriculum_version_id)`; `uq_classes_curriculum_version` is `(curriculum_version_id)`. Neither is the approved exact two-column key. | PO-PS-01 APPROVED; add this exact unique key in a separately authorized forward-only migration. `curriculum_version_id` remains nullable for legacy Classes; new Program child identity values remain non-NULL. The Lesson FK design in this specification derives Version through Module/Class and does not directly reference this key. |
| `enrollments(id,class_id,curriculum_version_id)` | Absent. `uq_enrollments_class_program_version` is `(id,class_id,program_id,curriculum_version_id)`, so `program_id` is an intervening column; it is not an exact key or usable leftmost prefix for this FK. | PO-PS-01 APPROVED; add this exact unique referenced key in a separately authorized forward-only migration. Program child FK values are all non-NULL. |
| `modules(id,class_id)` | Present as `uq_modules_1`, with both columns `BIGINT UNSIGNED NOT NULL`. | Existing STATIC SCHEMA EVIDENCE; reuse as the Lesson Module/Class parent key. |
| `files(id)` | Present as the `files` primary key; `id` is `BIGINT UNSIGNED NOT NULL`. | Existing STATIC SCHEMA EVIDENCE; reuse for optional File locator. |
| `lessons(id)` | Not present in baseline. | Proposed primary key, subject to physical review. |
| `lessons(id,class_id)` | Not present in baseline. | Proposed exact unique referenced key for Reflection to identify a Lesson in the Enrollment's Class. Although `id` is itself unique, the exact ordered composite target makes the intended scope relation explicit under MySQL 8.4 standard-key rules. |
| `lessons(id,class_id,module_id)` | Not present in baseline. | Proposed exact unique referenced key to bind LessonProgress to the Lesson's Module and Class. It is redundant as a uniqueness fact because `id` is a PK, but required as an explicit composite FK target under standard-key rules. |

Do not substitute a wider key for either PO-PS-01 key. A similar set of columns in a different order is not equivalent for FK matching. PO-approved key names are not specified here.

### D.2 Proposed FK catalog

| ID | Child table and ordered child tuple | Parent table and ordered parent tuple | Purpose and static proof | Child supporting index proposal |
|---|---|---|---|---|
| F-L1 | `lessons(module_id,class_id)` | `modules(id,class_id)` | Proves the selected Module belongs to the Lesson's explicit Class. Parent UQ exists in baseline. | `(module_id,class_id)`; separate from `(module_id,position)` because their second columns differ. |
| F-R1 | `lesson_resources(lesson_id)` | `lessons(id)` | Resource belongs to exactly one Lesson; no duplicated Module/Class/Version fields are needed on Resource. | `(lesson_id,position)` unique key supports the FK by its leftmost prefix. |
| F-R2 | `lesson_resources(file_id)` | `files(id)` | File locator refers to an existing File row. `file_id` is NULL for a URL resource. | `(file_id)`; explicit named index proposed. |
| F-P1 | `lesson_progress(enrollment_id,class_id,curriculum_version_id)` | `enrollments(id,class_id,curriculum_version_id)` | Binds all approved Enrollment identity values to one Program attempt. Exact PO-PS-01 parent key is absent. | `(enrollment_id,class_id,curriculum_version_id)`; prefix of proposed unique full LessonProgress identity. |
| F-P2 | `lesson_progress(lesson_id,class_id,module_id)` | `lessons(id,class_id,module_id)` | Binds Progress to the exact Lesson, Module, and Class. The Lesson's Module/Class FK and Class-owned Version establish its derived Version; F-P1 binds the same Class/Version to the Enrollment. | `(lesson_id,class_id,module_id)`; explicit named index. |
| F-F1 | `reflections(enrollment_id,class_id,curriculum_version_id)` | `enrollments(id,class_id,curriculum_version_id)` | Binds the Reflection to the exact Enrollment attempt and the Class/Version on that attempt. Exact PO-PS-01 parent key is absent. | Prefix of the proposed Reflection primary key. |
| F-F2 | `reflections(lesson_id,class_id)` | `lessons(id,class_id)` | Binds Reflection to a Lesson in the same Class without adding `module_id` or `curriculum_version_id` to Lesson. F-F1 and the Enrollment-to-Class/Version chain establish the matching Version. | `(lesson_id,class_id)`; explicit named index. |

`lesson_progress` and `reflections` identity columns in these FKs must be `NOT NULL`. InnoDB permits a composite child FK with NULL components to avoid a parent match; allowing NULL identity members would defeat the intended proof. `lesson_resources.file_id` is intentionally nullable because the locator XOR chooses File or URL.

### D.3 Reflection-to-Lesson resolution

PO-PS-07 approves Reflection identity `(enrollment_id,class_id,curriculum_version_id,lesson_id)` and explicitly does not approve `module_id`. The proposed F-F2 parent key `lessons(id,class_id)` resolves the relation without changing that identity or adding `curriculum_version_id` to Lesson:

1. F-F1 proves the Reflection's Enrollment, Class, and CurriculumVersion tuple.
2. F-F2 proves the Reflection's Lesson belongs to the same Class.
3. A Class row has one `curriculum_version_id`; the Enrollment's F-F1 and existing Program FK chain identify that same Class/Version. F-L1 proves that the Lesson's Module belongs to the Lesson's Class, so the Lesson inherits that Class-owned Version.
4. Therefore Lesson, Enrollment, and Reflection share the same Class and the same Class-owned CurriculumVersion. Reflection does not need `module_id` or a Lesson key containing it.

This is a valid relational proposal using only approved Reflection identity fields and an exact proposed Lesson unique key. It closes the logical tuple question at the technical-design level, not the PO approval, migration, or implementation gates. If reviewers reject a composite Lesson key `(id,class_id)`, the Reflection FK becomes OPEN again and must not be forced through a non-unique prefix or a fabricated `module_id`.

## E. UNIQUE and Index Catalog

The names below are recommendations, not approved names. An implementation design must check schema-wide collisions and actual index definitions before authoring DDL.

| Table | Proposed ordered key/index | Role and status | Overlap analysis |
|---|---|---|---|
| `classes` | `UNIQUE(id,curriculum_version_id)` | PO-PS-01 APPROVED REQUIREMENT; exact FK parent key. | Redundant for uniqueness because `id` is already primary, but the exact referenced tuple is needed. Existing `(id,program_id,curriculum_version_id)` cannot substitute. |
| `enrollments` | `UNIQUE(id,class_id,curriculum_version_id)` | PO-PS-01 APPROVED REQUIREMENT; exact FK parent key. | Redundant for uniqueness because `id` is primary, but required as exact FK target. Existing `program_id` interruption prevents reuse. |
| `lessons` | `PRIMARY KEY(id)` | TECHNICAL PROPOSAL; stable Lesson identity. The ID type is approved `BIGINT UNSIGNED`. | InnoDB secondary indexes copy the PK, so keep this short. |
| `lessons` | `UNIQUE(id,class_id)` | TECHNICAL PROPOSAL; F-F2 parent candidate. | Uniqueness fact is redundant with PK; required as the exact composite referenced tuple. |
| `lessons` | `UNIQUE(id,class_id,module_id)` | TECHNICAL PROPOSAL; F-P2 parent candidate. | Redundant with PK and overlaps the prior key at `(id,class_id)`; keep both only because Reflection and Progress require different exact FK tuples. |
| `lessons` | `UNIQUE(module_id,position)` plus `INDEX(module_id,class_id)` | TECHNICAL PROPOSAL for per-Module ordering and F-L1 child support. | Ordering key `(module_id,position)` does not support `(module_id,class_id)` because its second column differs. No Lesson Class/Version FK is needed; Version is derived through Module/Class. |
| `lesson_resources` | `PRIMARY KEY(id)` | ACCEPTED DESIGN BASELINE; physical DDL and implementation not approved. Stable Resource identity independent of ordering position. | `UNIQUE(lesson_id,position)` supplies order uniqueness; changing position does not change the row's primary identity or external references. |
| `lesson_resources` | `UNIQUE(lesson_id,position)` | APPROVED REQUIREMENT; enforces one position per Lesson and supports F-R1 by prefix. | Also supplies `lesson_id` FK index; no separate Lesson ID index needed. |
| `lesson_resources` | `INDEX(file_id)` | TECHNICAL PROPOSAL; child support for F-R2. | No current Resource key begins with `file_id`; an explicit index avoids implicit InnoDB index naming. Nullable File IDs are valid for URL rows. |
| `lesson_progress` | `PRIMARY KEY(id)` | APPROVED stable ID type; primary-key representation is TECHNICAL PROPOSAL. | Short clustered key; does not replace scoped uniqueness. |
| `lesson_progress` | `UNIQUE(enrollment_id,class_id,curriculum_version_id,module_id,lesson_id)` | APPROVED LOGICAL REQUIREMENT / TECHNICAL PROPOSAL for the physical unique key. It enforces the full PO-PS-07 identity and one row per Enrollment/Lesson when both parent FKs hold. It supports F-P1 by prefix. | Avoid a separate `UNIQUE(enrollment_id,lesson_id)` unless later required: because the FKs determine Class/Version from Enrollment and Module/Class from Lesson, repeating the same Enrollment/Lesson pair must repeat the full tuple. |
| `lesson_progress` | `INDEX(lesson_id,class_id,module_id)` | TECHNICAL PROPOSAL; child support for F-P2. | No other required key starts with `lesson_id`; not redundant with the enrollment-first unique index. |
| `reflections` | `PRIMARY KEY(enrollment_id,class_id,curriculum_version_id,lesson_id)` | APPROVED LOGICAL IDENTITY / TECHNICAL PROPOSAL for PK. Enforces one current row per full identity and supports F-F1 by prefix. | No separate duplicate unique key on the same tuple. No separate `(enrollment_id,lesson_id)` unique key is needed because F-F1/F-F2 fix Class/Version for the same Enrollment/Lesson. |
| `reflections` | `INDEX(lesson_id,class_id)` | TECHNICAL PROPOSAL; child support for F-F2. | Different leading order from Reflection PK; required for Lesson-parent lookup. |

All identity and locator FK columns are non-prefix indexes. `TEXT`/`BLOB` fields must not be used as FK/index tuple members. URL and Reflection body are not indexed. No target-specific key collision, duplicate-data, row-size, or index-size check has been run.

## F. CHECK and Validation Specification

MySQL 8.4 evaluates an enforced CHECK on INSERT/UPDATE and rejects FALSE; TRUE and UNKNOWN (including some NULL expressions) pass. Every invariant requiring a non-NULL value must therefore include `NOT NULL` or an expression that explicitly rejects NULL.

| Rule | Database enforcement candidate | Service enforcement | NULL and boundary behavior | Later tests required |
|---|---|---|---|---|
| Lesson position is positive | `CHECK(position > 0)` plus `position NOT NULL`; unique key per Module. | Validate positive integer before write; serialize concurrent order allocation in the owning transaction. | NULL must not pass as UNKNOWN; zero rejected; positive lower and maximum physical value need testing. PO sets no maximum. | Reject NULL/0; accept 1; reject duplicate position within same Module; allow same position in a different Module. |
| Exactly one Resource locator | `CHECK((file_id IS NULL) <> (external_url IS NULL))`. | Validate File existence/readiness or parse URL; reject empty/malformed URL and disallowed schemes. | Both NULL and both non-NULL evaluate FALSE; exactly one non-NULL passes. Empty string is non-NULL and so must be rejected by service validation. | Four NULL/non-NULL combinations; empty string; whitespace-only string; malformed URL; valid HTTP and HTTPS. |
| Resource position unique per Lesson | `UNIQUE(lesson_id,position)`. | Validate user input; transactionally allocate/order changes to handle races. | Duplicate positions rejected only within same Lesson; no approved positive/minimum bound for Resource position. | Duplicate same-Lesson position fails; duplicate position on different Lesson succeeds; concurrent reorder/allocation. |
| Reflection absolute trimmed body bounds | Candidate enforced `CHECK(body IS NOT NULL AND CHAR_LENGTH(REGEXP_REPLACE(body, '^[\\u0009-\\u000D\\u0020\\u0085\\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000]+|[\\u0009-\\u000D\\u0020\\u0085\\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000]+$', '')) BETWEEN 20 AND 2000)`; candidate `body NOT NULL` as an additional declaration. | Service performs the same leading/trailing whitespace normalization, counts Unicode code points after normalization, enforces the effective server-configured cap (20–2000), validates plain text, and rejects client overrides. | NULL must fail; normalized count 19 fails; 20 passes; 2000 passes; 2001 fails the absolute ceiling. `CHAR_LENGTH` counts characters, not bytes. SQL `TRIM()` alone is not equivalent to the supported whitespace set. | Boundary values under configured minimum/maximum, multibyte text, each supported whitespace code point at either edge and internally, NULL, and invalid configuration. |
| Boolean requiredness representation | Candidate `BOOLEAN NOT NULL` with no explicit default as approved, plus recommended explicit `CHECK(is_required IN (0,1))`. In MySQL 8.4 `BOOLEAN` is a synonym for `TINYINT(1)`; zero is false and any nonzero value is treated as true, so the type alone does not restrict storage to 0/1. | Accept only boolean values in application inputs and always include the field in writes; no implicit requiredness default. | NULL rejected by NOT NULL; enforced CHECK rejects values outside 0/1. If an INSERT omits the field, strict SQL mode raises an error; non-strict mode can insert the implicit numeric default 0 with a warning. MySQL 8.4 defaults to strict mode, but target SQL mode must be verified; no live configuration was inspected. | Explicit 0/1 pass, NULL and other integers fail. Omitted value errors in strict mode; in non-strict mode it can become 0. |
| LessonProgress approved status vocabulary | Candidate same-row `CHECK(status IN ('NOT_STARTED','IN_PROGRESS','COMPLETED'))` with the §G proposed `VARCHAR(16) ascii_bin NOT NULL`; no default. | Service writes only server-owned approved names; explicit transition/authorization rules remain separate. | NULL rejected by NOT NULL; unknown names rejected by CHECK. No initial status or transition is inferred by this vocabulary constraint. | Accept only the three names; reject NULL and any other value. Transition, retry, completion and timestamp tests remain future work. |

No CHECK is proposed for status/timestamp consistency, criterion vocabulary, evidence payloads, URL parsing, or completion state while those details remain open. CHECK constraints cannot query another table or application configuration; they do not replace service rules.

## G. Physical Column Declaration Register

“Approved” below means the product decision fixes the attribute/type. “Proposed” is a technical candidate subject to review. “OPEN” means do not freeze it in a migration without closing the listed issue. FK compatibility proposals use the parent contract's unsigned 64-bit identity declarations; they do not infer approval from adjacent columns.

| Entity / column | Approved type/attribute | Proposed declaration | Null/default | Charset/collation or timestamp | FK compatibility / evidence | Status |
|---|---|---|---|---|---|---|
| Lesson `id` | Stable `BIGINT UNSIGNED` | `BIGINT UNSIGNED` generated identity; PK | NOT NULL; no value default | Numeric | Identity type approved by PO-PS-02. | APPROVED type; physical generation technical proposal |
| Lesson `module_id` | Explicit identity attribute | `BIGINT UNSIGNED` | NOT NULL; no default | Numeric | Matches `modules.id`; exact declaration proposed. | APPROVED attribute; type proposed |
| Lesson `class_id` | Explicit identity attribute | `BIGINT UNSIGNED` | NOT NULL; no default | Numeric | Matches `modules.class_id` and `classes.id`. | APPROVED attribute; type proposed |
| Lesson `position` | Positive, unique within Module | **RECOMMENDED:** `INT UNSIGNED`; range 0–4,294,967,295, with `CHECK(position > 0)` giving usable values 1–4,294,967,295 | NOT NULL; no default | Numeric | 4-byte ordinal with a large physical ceiling; this is a representational limit, not a PO-approved business maximum. | TECHNICAL RECOMMENDATION; review required |
| Lesson `is_required` | `BOOLEAN NOT NULL`, no default | MySQL `BOOLEAN`/`TINYINT(1)` plus recommended explicit `CHECK(is_required IN (0,1))` | NOT NULL; no default | Numeric | Not an FK. | PO attribute APPROVED; CHECK TECHNICAL RECOMMENDATION |
| Lesson content/editorial fields | None approved | None selected | OPEN | OPEN | Content schema intentionally not supplied by physical-schema approval. | OPEN |
| Lesson timestamps | None approved | Optional conventional `created_at` / `updated_at` `DATETIME` proposal | Nullability/default/update behavior OPEN | Must define precision and server ownership if adopted | No FK. | OPEN |
| Resource `id` | Stable `BIGINT UNSIGNED AUTO_INCREMENT` Resource ID accepted by O-03 as a design baseline | `BIGINT UNSIGNED AUTO_INCREMENT`; primary key | NOT NULL; generated; no ordinary value default | Numeric | Aligns with existing repository identity width and decouples references from mutable order. | DESIGN BASELINE ACCEPTED; DDL/implementation not approved |
| Resource `lesson_id` | Lesson association | `BIGINT UNSIGNED` | NOT NULL; no default | Numeric | Matches `lessons.id`. | Attribute approved; type proposed |
| Resource `file_id` | Optional File locator | `BIGINT UNSIGNED` | NULL for URL alternative; no default | Numeric | Matches `files.id`; File purpose `MATERIAL` approved by STD-FILE. | Logical role approved; physical details proposed |
| Resource URL column | HTTP/HTTPS URL locator; STD-URL max 2048 chars at API and storage | **RECOMMENDED:** `VARCHAR(2048) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin`; not indexed; row-size feasibility still requires review | NULL for File alternative; no default | Binary comparison avoids case/accent-folding URL values; parser still owns URL semantics | Not indexed or used as FK. `VARCHAR(M)` length is in characters. | TECHNICAL RECOMMENDATION; feasibility/review required |
| Resource `position` | Unique within Lesson; `INT UNSIGNED` accepted by O-03 as a design baseline | `INT UNSIGNED`; physical range 0–4,294,967,295; the existing proposal assigns positive one-based ordinals | NOT NULL; no default | Numeric | The accepted type does not itself approve a business maximum or detailed allocation behavior. | TYPE DIRECTION ACCEPTED; detailed implementation/feasibility open |
| Resource `label` | Required, non-NULL learner-facing label; maximum 255 Unicode characters under STD-LABEL, consistently counted and never silently truncated; `VARCHAR(255)` using `utf8mb4` accepted by O-03 as a design baseline | `VARCHAR(255) CHARACTER SET utf8mb4`; not indexed | NOT NULL; no default | `utf8mb4_0900_ai_ci` is a candidate collation consistent with the checked-in default; no normalization is implied. Service validates code-point count and rejects truncation. | Not an FK/index field. | DESIGN BASELINE ACCEPTED; exact collation/normalization and implementation remain open |
| Resource `type` | Redundant locator `type` prohibited | Do not add locator type | — | — | Locator kind derives from exactly-one File/URL value. | APPROVED constraint |
| LessonProgress `id` | Stable `BIGINT UNSIGNED` ID | `BIGINT UNSIGNED` generated identity; PK | NOT NULL; no value default | Numeric | Type approved by PO-H09/PO-PS-07 context. | APPROVED type; physical generation proposal |
| LessonProgress identity fields | Explicit Enrollment/Class/Version/Module/Lesson values | Each `BIGINT UNSIGNED` to match exact current parent identifiers | All NOT NULL; no defaults | Numeric | Signedness and width must match each parent FK column. | Logical identity approved; declarations proposed |
| LessonProgress `status` | Server-owned state; approved names exactly `NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`; O-06 forward-only/start/completion/reopen semantics as specified in §§C and J | **RECOMMENDED:** `VARCHAR(16) CHARACTER SET ascii COLLATE ascii_bin` with same-row CHECK restricting values to those three names | NOT NULL; no default; service supplies a state explicitly | ASCII status vocabulary | Not an FK. | Lifecycle semantics APPROVED; physical representation is a technical proposal; implementation evidence open |
| LessonProgress evidence/criterion fields | Four K-41 categories are allowed vocabulary only; all NOT YET IMPLEMENTED | No generic JSON or category-specific storage selected | — | — | Criteria and validator require separate design; categories do not dictate payload shape. | OPEN / K-41 dependency |
| LessonProgress timestamps | Start and completion timestamps must be recorded consistently; server-owned | Physical names/types/precision/defaults not selected | Nullability/default/update semantics OPEN | DATETIME is a candidate only, not an approval | Not an FK. | SEMANTIC REQUIREMENT APPROVED; physical columns/types and implementation OPEN |
| Reflection identity fields | Explicit Enrollment/Class/Version/Lesson values | Each `BIGINT UNSIGNED` to match exact parent identifiers | All NOT NULL; no defaults | Numeric | No `module_id`. | Logical identity approved; declarations proposed |
| Reflection `body` | `TEXT`; Reflection optional; every persisted row requires a non-NULL valid body of 20–2,000 characters after agreed Unicode boundary-whitespace handling; empty rows prohibited | `TEXT CHARACTER SET utf8mb4`; `NOT NULL`, no default; service trims/validates and the CHECK enforces the absolute bound | Row absent means no Reflection; body NOT NULL if a row exists | Code-point counting after boundary whitespace handling; collation does not define the limit | Not indexed or used as FK. | ROW SEMANTICS AND BODY NULLABILITY APPROVED; exact CHECK/equivalence and implementation open |
| Reflection timestamps | PO-H08 names `created_at` and `updated_at` conceptually; physical timestamp DDL remains unapproved | **RECOMMENDED:** `DATETIME(6)` UTC values written by the service; no automatic `ON UPDATE` or database default until event semantics are approved | Null/default/update semantics remain OPEN; server-owned | UTC application policy and precision require implementation contract | Not an FK. | PROPOSAL; semantics/physical policy OPEN |

The checked-in table default is `utf8mb4_0900_ai_ci`; this is evidence for existing tables only. It does not approve the default for new tables. All FK tuples are numeric, so string collation does not affect those FK comparisons. Do not infer a field type or default from business character limits or neighboring table columns.

## H. LessonResource Specification

### Identity and ordering

**O-03 design baseline ACCEPTED (2026-12-02):** stable `BIGINT UNSIGNED AUTO_INCREMENT id`, `INT UNSIGNED position`, no timestamps unless a concrete requirement justifies them, and collision-safe reordering using parent Lesson locking with a safe temporary ordering strategy. This accepts the design direction only; detailed reorder mechanics, target feasibility, and runtime behavior remain OPEN/NOT VERIFIED. The stable ID keeps references and resource identity independent of mutable order. No DDL or implementation is approved by this decision.

### Locator model

The approved logical locator is exactly one of `file_id` or an HTTP/HTTPS URL. A redundant `type` column is prohibited. The candidate database rule is the XOR CHECK in §F. The File FK proves only that a File row exists; it does not prove that the object exists durably, upload completed, content passed safety/moderation, owner/purpose is compatible, or the learner has entitlement.

STD-URL is approved at a maximum of 2048 characters at API and storage boundaries, parsed HTTP/HTTPS only, rejection of malformed URLs and unsupported schemes, preserved path/query semantics, and no server fetch or proxy. STD-URLSAFE requires standards-aware parser and safe treatment of credentials, control characters, IDNs, and external links within STD-URL; it is not a sixth standard and needs no additional PO decision. The exact parser/library, canonicalization, internationalized-host conversion, and rendering headers are implementation details for security review. They must not change path/query semantics or fetch the destination.

STD-LABEL caps stored/API labels at 255 Unicode characters with consistent character-count semantics and no silent truncation. O-03 accepts `LessonResource.label` as a required `VARCHAR(255)` using `utf8mb4` design baseline; each learner-facing Resource must have a label and it must not be NULL. The repository-default collation remains only a candidate, and exact collation and normalization remain subject to technical review. The service must validate the approved count and reject oversize input before persistence, independent of target SQL mode. This design acceptance is not DDL or implementation approval.

### Delivery contract

Before returning a File resource or its protected locator, the service/storage layer must establish the authorized owner or system actor, compatible `MATERIAL` purpose, completed upload, durable object availability, safety/readiness or moderation state, learner entitlement at delivery, and takedown/deletion restrictions. The present availability of each check is UNKNOWN unless a source implementation proves it. A File FK cannot replace these checks. Locked resource URLs/metadata must not leak to an unentitled learner. External URLs are direct links; the server does not preview, fetch, or proxy them.

## I. Reflection Specification

Reflection is one current, optional, unscored, plain-text answer per Enrollment/Lesson. Its approved stored identity is `(enrollment_id,class_id,curriculum_version_id,lesson_id)`. The approved body type is `TEXT`. It is editable after the Lesson starts only while the Enrollment is ACTIVE; it is read-only after COMPLETED or ARCHIVED. Updating the single current row replaces the current answer; no revision-history table is introduced. A new Enrollment has a new Reflection identity and cannot inherit a prior Enrollment's row.

The proposed `PRIMARY KEY(enrollment_id,class_id,curriculum_version_id,lesson_id)` enforces one current row at the approved Option B identity. F-F1 and F-F2 are the exact proposed ownership and Lesson relationships. The Reflection-to-Lesson relation is technically resolved in §D.3 without adding `module_id`.

STD-REFCFG requires a server-side environment setting parsed as an integer from 20 through 2000 inclusive; validate server-side, prohibit client override, and do not silently fall back on invalid configuration. The variable name is an implementation detail. The database retains the approved absolute 20–2000 bounds; the service additionally enforces the effective configured cap within those bounds. A static CHECK cannot consult an application environment variable.

**Agreed Unicode boundary-whitespace handling:** before validation and persistence, the service removes only leading and trailing characters in Unicode `White_Space` (Unicode property set: U+0009–U+000D, U+0020, U+0085, U+00A0, U+1680, U+2000–U+200A, U+2028, U+2029, U+202F, U+205F, U+3000). Internal whitespace is preserved. Count Unicode code points after that boundary handling, not bytes or grapheme clusters. Apply the same supported set in the database expression; SQL `TRIM()` alone is not equivalent. Unicode normalization such as NFC is not implied. The semantic boundary rule is approved; the exact MySQL CHECK expression and service/MySQL implementation equivalence remain OPEN / NOT VERIFIED until validated with authorized tests.

The effective configured cap is itself an integer from 20 through 2000 inclusive; it is the service's upper bound, while the approved absolute minimum remains 20. Therefore no separate question exists about a cap below 20. **APPROVED O-05 row semantics:** Reflection is optional; absence of a row means no Reflection; each persisted row must have a non-NULL valid body of 20–2,000 characters after the agreed Unicode boundary-whitespace handling; empty Reflection rows are not allowed. **OPEN / NOT VERIFIED:** implementation confirmation that the selected service runtime and exact MySQL CHECK expression use the same boundary-whitespace set and code-point count; exact CHECK expression validation; timestamp fields/defaults and implementation evidence. The agreed handling removes the listed Unicode White_Space set from both boundaries before counting and persistence, preserves internal whitespace, performs no Unicode normalization, and counts Unicode code points. Later authorized boundary tests must prove equivalence. SQL `TRIM()` alone is not claimed to handle the full supported set. Do not encode an unapproved status or history model.

## J. LessonProgress and K-41 Boundary

### LessonProgress identity, provisioning, and state

The exact approved identity is `(enrollment_id,class_id,curriculum_version_id,module_id,lesson_id)` with stable `BIGINT UNSIGNED id`. The proposed unique full identity tuple enforces at most one row per Enrollment/Lesson after F-P1 and F-P2 establish that Class/Version/Module/Lesson are the values actually owned by that Enrollment and Lesson. A re-enrollment receives a fresh chain. Legacy `material_progress` and `module_progress` rows are neither copied nor reinterpreted.

**APPROVED PO DECISIONS:** stable LessonProgress ID; the full five-field Option B identity; one row per Enrollment/Lesson; server-owned state and progress timestamps; fresh chain for a new Enrollment; no reuse of legacy progress; and the status vocabulary `NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`. O-06 further approves forward-only transitions: `NOT_STARTED` becomes `IN_PROGRESS` only after explicit learner action to start; GET/open does not start a Lesson; `COMPLETED` is server-determined from approved completion criteria and verifiable evidence; participants cannot manually set completion; start/completion timestamps are recorded consistently; reopening a completed Lesson does not move progress status backward. Physical columns/types and implementation evidence remain open. K-41's allowlist is exactly the four categories below, and all remain `NOT YET IMPLEMENTED`.

**Technical recommendations (PROPOSED):** store status/evidence and timestamps as service-owned values; implement the approved transitions and completion checks transactionally and idempotently; use FK/UNIQUE constraints only for identity and ownership. These recommendations do not approve physical timestamp columns/types, transactional or idempotency implementation, or validator readiness.

**Still OPEN / NOT VERIFIED:** physical timestamp column names/types/defaults; transactional implementation, idempotency and retry behavior; sequence read behavior and terminal access implementation; atomic chain provisioning; evidence storage details; aggregation; error/reason codes; and K-41 validator readiness. The approved transition semantics themselves are not open. PO-H06/K-14/K-12/K-15 and STD-ARCH continue to govern their approved lifecycle/access scopes. Reopening a completed Lesson while the Enrollment remains ACTIVE does not move its progress status backward. Do not copy `material_progress` or `module_progress` statuses by assumption. Table existence, FK/UNIQUE constraints, and category allowlisting do not mean a validator exists or is ready.

### K-41 publication and learner-completion boundary

The approved allowlist contains exactly:

1. `EXPLICIT_ACKNOWLEDGEMENT`
2. `REFLECTION_SUBMITTED`
3. `MODULE_QUIZ_PASS`
4. `MODULE_PROJECT_APPROVED`

All four categories are **NOT YET IMPLEMENTED** in the inspected baseline; none has a production Lesson validator ready for use. No fifth category is allowed. The readiness audit identified this as an expected implementation gap because baseline tables and validators for Lessons do not exist. The proposed tables and FKs in this document do not change that status.

Publication validation and learner completion are separate operations:

- Before a CurriculumVersion may publish, every Required Lesson must have an explicit, structured, valid, server-verifiable criterion. Missing or invalid criteria reject publication and leave the Version DRAFT.
- At learner completion time, a server validator must verify the learner's evidence against that Lesson's approved criterion and exact Enrollment/Version/Module/Lesson identity. A publication check does not prove learner evidence; a learner completion check does not repair invalid publication criteria.

Category boundaries:

| Category | Minimum server-verifiable basis | Status / restriction |
|---|---|---|
| `EXPLICIT_ACKNOWLEDGEMENT` | Authenticated, server-recorded acknowledgement tied to the specific Enrollment and Lesson; counts only where that Lesson's explicit criterion permits it. | NOT YET IMPLEMENTED; generic page views, clicks, or client events are not evidence. |
| `REFLECTION_SUBMITTED` | Reflection row for the same Enrollment/Lesson, with body and lifecycle checks passing; row existence alone is insufficient unless the criterion names it. | NOT YET IMPLEMENTED; Reflection remains globally optional. |
| `MODULE_QUIZ_PASS` | Persisted authoritative passing attempt; any future Lesson association must be explicitly approved and validated against the Enrollment, Module, Quiz, and Version. | NOT YET IMPLEMENTED; no Quiz-to-Lesson mapping is approved for Program 01 pilot; Quiz remains Module-level. The current JSON-backed score prototype is not a persisted validator. |
| `MODULE_PROJECT_APPROVED` | Authoritative approved Project result; any future Lesson association must be explicitly approved and validated against the Enrollment, Module, Project, and Version. | NOT YET IMPLEMENTED; no Project-to-Lesson mapping is approved for Program 01 pilot; Project remains Module-level. |

Validator absence blocks publication or learner completion for affected scope; it is not a blanket prerequisite to this schema-focused specification. Evidence payloads, detailed per-Lesson criterion representation, validator implementation, retry, aggregation, and physical completion-timestamp realization remain OPEN. No category is assumed ready because a related legacy mechanism exists.

## K. Dependency Graph and Physical Creation Order

This graph follows the proposed FK tuples, not merely the Migration Plan's conceptual stage labels. It describes dependencies only; it is not a migration script or authorization.

```mermaid
flowchart TD
  CKey[Classes exact UQ: id, curriculum_version_id; PO-PS-01 requirement]
  EKey[Enrollments exact UQ: id, class_id, curriculum_version_id]
  Modules[Existing modules: id, class_id UQ]
  Files[Existing files: id PK]
  Lessons[Lessons: PK id; exact composite keys for Reflection and Progress tuples]
  Resources[LessonResource]
  Progress[LessonProgress]
  Reflection[Reflection]

  Modules --> Lessons
  EKey --> Progress
  EKey --> Reflection
  Lessons --> Resources
  Files --> Resources
  Lessons --> Progress
  Lessons --> Reflection
```

1. Establish both PO-PS-01 approved exact parent keys as separate key prerequisites; they have no mutual FK dependency. The Class key remains an approved parent-key requirement but has no direct Lesson FK after Version is derived through Module/Class.
2. Introduce Lesson after its Module parent key is available. The Lesson's F-L1 FK proves Class ownership, and Lesson creates the exact unique tuples needed by downstream children. No Lesson→Class/Version FK or stored Version column is required.
3. Introduce LessonResource after Lesson and the existing File parent are available.
4. Introduce LessonProgress after Enrollment and Lesson keys are available.
5. Introduce Reflection after Enrollment and Lesson keys are available. Its F-F2 edge requires `lessons(id,class_id)` as the exact composite parent key.

Resource, Progress, and Reflection are sibling children and have no FK dependency on each other. K-41 validator readiness is a publication/completion gate, not a parent-key dependency. K-42 is outside this graph and outside this specification.

## L. MySQL 8.4.3 Compatibility Review

This section is static analysis against the official MySQL 8.4 documentation and the repository's MySQL 8.4.3 contract metadata. No live compatibility test was run.

| Topic | Static finding | Design consequence |
|---|---|---|
| Composite FK referenced key | MySQL 8.4 defaults `restrict_fk_on_non_standard_key=ON`; non-unique or partial referenced keys are rejected. Reference columns must be indexed in the same leading order. | Create exact unique parent tuples; do not rely on a wider key, a prefix of a wider unique key, or a legacy InnoDB extension. |
| FK data types | Corresponding fixed-precision numeric columns must have the same size and sign. Character FK columns require matching charset/collation. Parent/child tables must use the same engine. | Proposed identity columns use exact `BIGINT UNSIGNED` declarations matching current parent IDs; verify all declarations and InnoDB engine in later migration review. |
| Child indexes | InnoDB requires an index beginning with the FK child columns in the same order; it may auto-create and later drop a redundant one. | Catalog every ordered child index in §E and check leftmost prefixes before DDL. Explicit names improve verification and avoid accidental duplication. |
| CHECK enforcement | CHECK is enforced unless declared NOT ENFORCED. FALSE fails; TRUE or UNKNOWN passes. Deterministic built-in functions/operators are allowed; subqueries, variables, stored functions, and cross-table lookups are not. | Use checks only for same-row facts. Add NOT NULL or explicit NULL rejection wherever UNKNOWN must not pass. Keep config, ownership, lifecycle, and URL parser rules in services. |
| BOOLEAN storage | `BOOL` and `BOOLEAN` are synonyms for `TINYINT(1)`; zero is false and nonzero is true. The declaration does not limit stored values to 0 and 1. An enforced `CHECK(is_required IN (0,1))` is a deterministic same-row condition allowed by MySQL 8.4 CHECK rules. | Preserve `NOT NULL` and no default as approved; recommend the explicit 0/1 CHECK. CHECK rejects FALSE, while NOT NULL rejects NULL. |
| Missing value without explicit default | In MySQL 8.4, omission of a `NOT NULL` column with no explicit default is an error in strict SQL mode; without strict mode, MySQL inserts the type's implicit default (numeric `0`) and warns. The MySQL 8.4 default SQL mode includes `STRICT_TRANS_TABLES`, but installations can change it. | The table declaration still has no explicit default. Service writes must supply `is_required`; deployment SQL mode is an implementation/runtime configuration to confirm. Do not claim omission always fails from DDL alone. |
| Reflection whitespace expression | MySQL 8.4 uses ICU for regular expressions; `REGEXP_REPLACE()` is a built-in function and CHECK permits deterministic built-ins. Default SQL `TRIM()` does not implement the full supported Unicode White_Space boundary set. | Candidate CHECK uses a regex edge trim with the same explicit code point set defined in §I, then `CHAR_LENGTH` in 20–2000. This is a static compatibility proposal; validate the exact expression in later authorized implementation review. |
| TEXT in keys/FKs | TEXT/BLOB indexes require prefixes; FK prefix indexes are unsupported. | `Reflection.body TEXT` is not part of any key, unique index, or FK. |
| UNIQUE and NULL | A MySQL UNIQUE index permits multiple NULL values. Composite FKs can avoid parent matching when child components contain NULL. | Identity columns are proposed NOT NULL; one-row identity must not depend on nullable unique tuples. Optional locator NULLs are controlled by the XOR CHECK. |
| Referential actions | `RESTRICT` is explicit and supported; existing project relationships use RESTRICT/RESTRICT. `MATCH` clauses must be avoided because MySQL ignores them and can ignore referential actions. | All proposed FKs use explicit `ON DELETE RESTRICT ON UPDATE RESTRICT`; no cascade or MATCH clauses. |
| DDL atomicity and transaction boundaries | InnoDB supports atomic individual DDL statements, but atomic DDL is not transactional DDL; DDL implicitly ends an active transaction. A sequence of statements is not one atomic unit. | Never assume a multi-statement migration rolls back as a whole. Inspect ledger and physical state after every stop; migration recovery must be forward-only and explicitly planned. |

The parent keys with nullable Version columns are exact unique tuples approved by PO-PS-01 and have `id` first, with `id` itself non-NULL/unique. New child identity tuples remain non-NULL. This makes Program-child references explicit while retaining nullable legacy records. Actual creation under the target server configuration and all target data/index feasibility remain unverified.

**Official references:** [MySQL 8.4 FOREIGN KEY Constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html); [MySQL 8.4 CHECK Constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-check-constraints.html); [MySQL 8.4 BOOLEAN/TINYINT type syntax](https://dev.mysql.com/doc/refman/8.4/en/numeric-type-syntax.html); [MySQL 8.4 default values and missing NOT NULL values](https://dev.mysql.com/doc/refman/8.4/en/data-type-defaults.html); [MySQL 8.4 SQL modes and strict behavior](https://dev.mysql.com/doc/refman/8.4/en/sql-mode.html); [MySQL 8.4 regular expressions and ICU](https://dev.mysql.com/doc/refman/8.4/en/regexp.html); [MySQL 8.4 CREATE TABLE and UNIQUE/NULL behavior](https://dev.mysql.com/doc/refman/8.4/en/create-table.html); [MySQL 8.4 Atomic DDL support](https://dev.mysql.com/doc/refman/8.4/en/atomic-ddl.html); [MySQL 8.4 Statements that cause implicit commit](https://dev.mysql.com/doc/refman/8.4/en/implicit-commit.html).

## M. Verification and Recovery Specification

These are requirements for a later separately authorized migration and are not executed checks or current-state claims.

### Pre-migration evidence

- Confirm exact approved target/schema identity and permitted maintenance window.
- Read the target migration ledger; verify migrations 0001–0010 are present with expected names/checksums/status and no Phase 04.1 entry exists unexpectedly.
- Compare the actual schema to the reviewed contract, including exact parent unique key column order, nullability, type/signedness, engine, collation, existing FK actions, and trigger inventory.
- Read-only check duplicate and NULL conditions before adding the approved parent keys; inspect related row counts, index sizes, table sizes, and metadata locks.
- Reconcile the approved exact Class/Enrollment tuples with live rows; do not assume the contract snapshot proves the target is unchanged.

### Post-migration verifier and acceptance

- Verify exact unique key order and uniqueness for PO-PS-01 parent tuples.
- Verify every proposed FK's child tuple, parent tuple, matching numeric declarations, child support index, and RESTRICT/RESTRICT action.
- Verify Lesson Module/Class ownership and derive the Version through that Class; verify Progress/Reflection Class/Version identity against the Enrollment. Lesson has no stored `curriculum_version_id`.
- Verify Progress/Reflection Enrollment, Class, Version, Module, and Lesson identity isolation, including cross-Enrollment and cross-Version negative cases.
- Verify Resource exact-one locator, same-Lesson position uniqueness, File FK, URL storage-length boundary, and service validations; do not interpret FK success as File readiness.
- Verify Reflection trimmed absolute bounds and configured service cap, optionality, latest-answer-only update, and ACTIVE versus terminal write behavior.
- Verify new Program Enrollment provisioning makes a fresh progress chain and does not reuse MaterialProgress, ModuleProgress, or another Enrollment's rows.
- Verify legacy table definitions, foreign keys, triggers, and historical rows remain unchanged; no mapping/backfill/reassignment/deletion occurred.
- Verify K-41 publication criteria and learner validators separately when those implementation gates are authorized; schema presence alone is not validator readiness.
- Record schema-contract and verifier changes only under separate authorization; no schema contract was changed for this specification.

### Stop and recovery points

Stop before DDL on unexpected ledger/schema drift, duplicate or NULL key values, incompatible declarations, missing index support, unexpected target version, or unexplained legacy row impact. Stop after any DDL error or interrupted deployment until the actual applied subset and migration ledger are reconciled. Distinguish each committed DDL statement from later statements; do not infer success from a process exit or migration filename alone.

Before execution, operations must review backup/restore evidence, recovery decision points, partial-DDL detection, forward repair steps, resume criteria, and service compatibility. No rollback guarantee, atomic multi-statement behavior, destructive reversal, or live recovery command is asserted here.

## N. OPEN Register and PO Escalation

By explicit task instruction, the user is the Product Owner and Technical Authority for these decisions; no personal name was supplied. PO and Technical Authority dispositions dated 2026-12-02 are recorded below and in §P.2. They resolve or defer the named product/design questions only within the approved scope. Remaining technical verification, physical specification, implementation, and operational authorization stay OPEN, NOT VERIFIED, or DEFERRED as stated per item.

| ID | Exact issue | Why static technical analysis cannot close it / evidence checked | Needed closure | Review owner and downstream blocker |
|---|---|---|---|---|
| O-01 | Final new table/constraint/index names and schema-wide name collision check. | **PARTIALLY ACCEPTED by PO/Technical Authority (2026-12-02):** naming-convention direction is accepted as a design baseline; no live-metadata collision check is claimed. | Carry forward lowercase `<kind>_<table>_<purpose>` names, within MySQL's 64-character symbol limit; exact names and target-schema collision checks remain for authorized technical review/preflight. | Naming direction ACCEPTED as design baseline; exact names and collision state OPEN / NOT VERIFIED; no DDL authorization. |
| O-02 | Physical Lesson content structure/editorial metadata separation and final `position` physical type/range. | **PO DECISION (2026-12-02):** defer physical Lesson Content structure until the editorial content contract is sufficiently detailed. The existing structured learner-facing contract and separation of internal-review metadata remain; no physical fields are approved. | Defer field/column selection. Retain `INT UNSIGNED`/positive CHECK only as a technical proposal for position; its business maximum and physical acceptance remain undecided. | Deferral decision RECORDED; physical content fields and position type/range remain OPEN; no columns invented. |
| O-03 | Physical declaration/generation policy for LessonResource identity, label, timestamp policy, and collision-safe reorder. | **ACCEPTED by PO/Technical Authority (2026-12-02) as a design baseline:** stable `BIGINT UNSIGNED AUTO_INCREMENT` ID; label `VARCHAR(255)` with `utf8mb4`; position `INT UNSIGNED`; omit timestamps absent a concrete need; collision-safe reorder using parent Lesson locking and a safe temporary ordering strategy. | Preserve required/non-NULL learner-facing label and approved design direction. Exact collation, detailed normalization, and technical verification of reorder/physical declarations remain OPEN; do not imply implementation or runtime verification. | Design baseline ACCEPTED; unresolved physical details and verification remain OPEN/NOT VERIFIED; no DDL authorization. |
| O-04 | Exact physical declarations and table charset/collation for new FK columns, URL, and label. | **PARTIALLY ACCEPTED by PO/Technical Authority (2026-12-02):** IDs/FK columns matching `BIGINT UNSIGNED`; URL `VARCHAR(2048)` using `utf8mb4`; label `VARCHAR(255)` using `utf8mb4`; Reflection body `TEXT` using `utf8mb4`. | Keep these as accepted type/charset directions. Final collation and FK compatibility verification remain OPEN; row/index feasibility and target-specific compatibility are NOT VERIFIED. | Type/charset direction PARTIALLY ACCEPTED; final collation/FK compatibility and feasibility OPEN/NOT VERIFIED; no approved executable DDL. |
| O-05 | Reflection body nullability and implementation confirmation of the trim/count contract and exact MySQL CHECK expression. | **PO DECISION (2026-12-02):** Reflection is optional; every persisted record must contain a non-NULL valid body of 20–2,000 characters after agreed Unicode whitespace boundary handling; no empty Reflection records. | Represent optionality by absence of a row and use a valid body for every persisted row. Verify service/MySQL equivalence and exact CHECK expression only under later applicable authorization. | Row semantics and bounds APPROVED; technical/runtime equivalence and physical CHECK remain OPEN/NOT VERIFIED; no SQL test performed. |
| O-06 | LessonProgress physical representation and implementation of approved lifecycle. | **PO DECISION (2026-12-02):** preserve `NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`; forward transitions only; GET/open does not start; server-side validation controls transitions/completion; participant cannot manually set completion; record start/completion timestamps consistently. | Preserve K-12 and other approved access/lifecycle rules. Exact physical representation/timestamp implementation and service evidence remain to be reviewed; completion behavior remains dependent on valid K-41 criteria/validators. | Lifecycle semantics APPROVED; implementation, physical details, and validation OPEN/NOT VERIFIED; no implementation authorization. |
| O-07 | K-41 per-Lesson criterion representation, evidence storage, retry/aggregation/reason codes, and validators. | **PO DECISION (2026-12-02):** every Required Lesson needs explicit completion criteria and verifiable evidence; preserve exactly `EXPLICIT_ACKNOWLEDGEMENT`, `REFLECTION_SUBMITTED`, `MODULE_QUIZ_PASS`, `MODULE_PROJECT_APPROVED`; acknowledgement counts only when explicitly required by the criterion; no implicit mapping; Program 01 pilot has no Quiz/Project mapping; validators remain unimplemented until implementation and testing. | Carry these constraints into per-Lesson editorial criteria and later validator design. Criterion/evidence representation and validation are not implemented or verified. | Product principles APPROVED; per-Lesson criteria/evidence details and validators OPEN/DEFERRED; all four validators `NOT YET IMPLEMENTED`. |
| O-08 | File readiness, owner/system actor, completed upload, durable object, moderation, entitlement and takedown/deletion proof. | **DEFERRED by PO/Technical Authority (2026-12-02):** acceptance waits for evidence of ownership, completed upload, durable storage, safety/moderation readiness, entitlement, and takedown/deletion handling. Static File row/FK proves no runtime readiness. | Obtain and review evidence in the responsible storage/service workstream before accepting File-resource readiness or delivery. | DEFERRED; implementation/readiness NOT VERIFIED; File-resource delivery remains blocked. |
| O-09 | URL parser/canonicalization and IDN/external-link rendering details within STD-URL/URLSAFE. | **ACCEPTED WITH FOLLOW-UP by PO/Technical Authority (2026-12-02):** HTTP/HTTPS only; standards-aware parser; reject malformed input, unsafe credentials, and control characters; safe IDN handling; preserve path/query; no fetch/proxy. | Preserve policy baseline; choose and review concrete parser and perform runtime security review during separately authorized implementation. | Security policy ACCEPTED; parser/library and runtime review DEFERRED/NOT VERIFIED; no implementation authorization. |
| O-10 | Target duplicate/NULL checks, key creation feasibility, index-size/collision data, lock/runtime impact. | No live DB inspection or preflight was authorized or performed; static contract cannot represent current target drift/data. | Perform named-target read-only preflight only after separate Gate 4 authorization. | DEFERRED to Gate 4; target facts NOT VERIFIED; execution blocked. |
| O-11 | Final DDL order, verifier implementation, schema-contract update, tests, backup/restore and partial-DDL recovery runbook. | This specification is not migration authorization; DDL/runtime and target operational behavior are not exercised. | After technical/PO review, prepare migration artifacts only under separate Gate 3 authorization; perform preflight/backup/execution/recovery under their own gates and verifier execution at the authorized acceptance stage. | DDL order recommendation is conceptual only; authoring/deployment/preflight/verification DEFERRED to later gates; 0001–0010 immutable. |

The decisions recorded here are limited to their stated scope and do not approve executable DDL. Obtain a new PO decision only if a future design changes an approved business invariant, adds a Quiz/Project-to-Lesson mapping, changes an approved identity, or alters an approved lifecycle/access rule. The approved parent unique tuples remain design requirements; their implementation and target verification are separately authorized stages.

### Technical analysis closed within this proposal

The following relational/technical questions have a concrete static answer in this draft, subject to technical review and separate implementation authorization:

1. The two exact PO-PS-01 parent tuples and why current wider keys cannot substitute (§D.1).
2. The exact Lesson-to-Module/Class FK and transitive Class-owned Version proof (§§C–D.3).
3. The exact Enrollment and Lesson tuples for LessonProgress (§D.2).
4. A Reflection-to-Lesson relation using `(lesson_id,class_id)` without `module_id` or a stored Lesson Version (§D.3).
5. The exact Enrollment and Lesson tuples for Reflection (§D.2–D.3).
6. The LessonResource Lesson and File relations (§D.2).
7. Child support indexes and overlap analysis for the proposed FKs (§E).
8. Database versus service boundary for the approved same-row checks (§F).
9. A dependency order following the proposed FK graph (§K).
10. The key MySQL 8.4.3 compatibility constraints affecting those proposals (§L).
11. `BOOLEAN` alias/range behavior, explicit 0/1 CHECK recommendation, NOT NULL/no-default behavior, and strict versus non-strict missing-value handling (§§F, L).
12. Reflection boundary whitespace/code point recommendation and matching absolute database bounds without relying on SQL `TRIM()` for Unicode semantics (§§F, I, L).
13. LessonResource stable-ID recommendation, independent position uniqueness, and reorder implications (§§E, H).
14. LessonProgress approved lifecycle semantics versus proposed implementation guidance and OPEN physical/implementation details, with K-41 categories still NOT YET IMPLEMENTED (§J).

These are resolved as a technical proposal only; they do not establish that the proposal has been reviewed, implemented, or approved for DDL.

## O. Traceability Matrix

| Decision | Specification treatment | Evidence | Remaining gap / status |
|---|---|---|---|
| Alternative C | Dedicated Program entities coexist with legacy model; no mapping/backfill/reassignment/history rewrite. | PO Decision Record §§3, 9; PO-H10 in Decision Log §J; migrations and contract. | APPROVED; implementation separately authorized. |
| PO-PS-01 | Exact Enrollment `(id,class_id,curriculum_version_id)` and Class `(id,curriculum_version_id)` keys treated as exact required parent tuples. | PO Decision Record §4; contract table indexes; migrations 0009–0010. | APPROVED; both absent from baseline and not implemented. |
| PO-PS-02 / PO-H06 / O-02 | Lesson ID, Module/Class identity, positive Module-local position, `BOOLEAN NOT NULL` with no default, explicit requiredness; all Program 01 pilot Lessons are Required; inherited Version lifecycle; no independent publication lifecycle. Version is derived through the Lesson's Module/Class FK; no Lesson Version field is added. | PO Decision Record §5; Decision Log §J and PO-H06; PO/Technical Authority decision dated 2026-12-02. | Structured learner-facing content contract is APPROVED and physical Lesson Content structure is explicitly deferred pending editorial detail; position type/range remains open. A same-row `CHECK(is_required IN (0,1))` is a TECHNICAL RECOMMENDATION only. |
| PO-PS-03 / PO-H07 / O-03 | One File or HTTP/HTTPS URL, per-Lesson order, no redundant type, required non-NULL learner-facing label of max 255 Unicode characters, entitlement gating, File readiness checks; accepted physical design direction as scoped in §N. | PO Decision Record §6 and §19; Decision Log §J; PO/Technical Authority decision dated 2026-12-02. | Resource design direction ACCEPTED as a baseline; exact collation/normalization and implementation verification remain OPEN/NOT VERIFIED. File readiness remains separate. |
| PO-PS-04 / PO-H08 / STD-REFCFG / O-05 | `body TEXT`, one optional current answer, unscored, 20–2000 trimmed bound and configured server cap; ACTIVE write, terminal read-only; every persisted row non-NULL and valid, no empty row. | PO Decision Record §§7, 19; Decision Log §J; PO/Technical Authority decision dated 2026-12-02. | Row semantics and bounds APPROVED; exact physical CHECK and service/MySQL equivalence remain OPEN/NOT VERIFIED. |
| PO-PS-05 | No new triggers where FK/UNIQUE/CHECK/service transactions suffice; preserve existing triggers. | PO Decision Record §8; contract trigger catalog; migrations 0010. | APPROVED; this proposal uses declarative constraints and service rules. |
| PO-PS-06 / PO-H10 | Preserve legacy entities/relations/history; new Enrollment gets fresh progress chain; no automatic mapping. | PO Decision Record §9; Decision Log §J; Schema Reuse Audit §§12, 18. | APPROVED; any future mapping needs separate approval and immutable source-ID/quarantine controls. |
| PO-PS-07 Option B | LessonProgress stores Enrollment/Class/Version/Module/Lesson; Reflection stores Enrollment/Class/Version/Lesson; Reflection has no `module_id`. | PO Decision Record §20; Closure §3; Migration Readiness Review §§4–5. | APPROVED logical identity; exact FKs/indexes are proposed in §§D–E. |
| PO-H09 / O-06 | Stable LessonProgress ID, one row per Enrollment/Lesson; server-owned forward-only transitions; GET/open does not start; completion cannot be participant-set; start/completion timestamps recorded consistently; exact status names. | Decision Log §J; PO Decision Record §10; PO/Technical Authority decision dated 2026-12-02; K-41 Audit §3. | Lifecycle semantics APPROVED; physical details and implementation evidence remain OPEN/NOT VERIFIED; preserve existing K-12/K-14/K-15/STD-ARCH boundaries. |
| K-41 / O-07 | Exactly four categories; explicit criteria/evidence for each Required Lesson; acknowledgement only when explicitly required; no implicit mapping; no Quiz/Project mapping for Program 01 pilot; validators not implemented. | K-41 Audit §§2, 4–7; Closure §4; Decision Log §J; PO/Technical Authority decision dated 2026-12-02. | Product principles APPROVED. Per-Lesson criterion/evidence design remains OPEN; all four validators remain `NOT YET IMPLEMENTED`. |
| O-01 / O-03 / O-04 / O-08 / O-09 | Naming direction; Resource design baseline; physical type/charset direction; deferred File readiness; accepted URL security policy with follow-up. | PO/Technical Authority decision dated 2026-12-02, recorded in §N. | O-01/O-04 partial acceptance; O-03 acceptance as design baseline; O-08 deferred; O-09 accepted with follow-up. Target checks, compatibility, readiness and implementation remain unverified/deferred as stated in §N. |
| K-12 / K-14 / K-15 / STD-ARCH | START-only until criteria/validators are ready; sequential Lesson access while ACTIVE; completed Lesson reopen only while ACTIVE; Module completion is server-determined under approved Lesson/evaluation conditions; terminal Enrollment is read-only for learning mutations and follows STD-ARCH. | Decision Log K-12, K-14, K-15 and PO-H06/PO-H09; PO Decision Record §19; current PO decision for O-06. | Approved lifecycle/access constraints; integration and implementation evidence NOT VERIFIED. These constraints do not settle physical timestamp fields/types or their implementation. |
| O-02 | Structured learner-facing Lesson content contract; editorial/internal review is conceptually separate; physical Lesson Content structure deferred until editorial contract is sufficiently detailed. | PO decisions dated 2026-12-01 and 2026-12-02. | Contract APPROVED; physical content representation deferred; position type/range remains proposed/open. |
| O-03 / STD-LABEL | Required/non-NULL learner-facing Resource label, max 255 Unicode characters, consistent count, no silent truncation; physical Resource design direction as stated in §N. | PO decisions dated 2026-12-01 and 2026-12-02; PO Decision Record §19. | Label requirement and physical design direction accepted within stated scope; exact collation, normalization details, and verification remain OPEN/NOT VERIFIED. |
| O-05 | Reflection optionality, valid non-NULL body for each persisted row, 20–2,000 characters after agreed boundary whitespace handling; no empty rows. | PO/Technical Authority decision dated 2026-12-02; STD-REFCFG. | Row semantics and bounds APPROVED; service/MySQL equivalence and physical CHECK remain NOT VERIFIED. |
| O-06 | Status vocabulary and server-owned forward-only lifecycle, GET/open non-start behavior, completion restrictions, and consistent start/completion timestamps. | PO/Technical Authority decision dated 2026-12-02; K-12/K-14/K-15/STD-ARCH. | Lifecycle semantics APPROVED; physical/implementation details and evidence remain OPEN/NOT VERIFIED. |
| O-07 | Explicit completion criteria and verifiable evidence for each Required Lesson; exact four categories, explicit acknowledgement requirement, no implicit mapping, no Program 01 pilot Quiz/Project mapping. | PO/Technical Authority decision dated 2026-12-02; K-41. | Principles APPROVED; per-Lesson criteria/evidence design remains OPEN and validators remain NOT YET IMPLEMENTED. |
| O-08 | File readiness, owner/system actor, completed upload, durable object, moderation, entitlement and takedown/deletion proof. | PO/Technical Authority decision dated 2026-12-02. | Acceptance DEFERRED pending evidence; implementation/readiness NOT VERIFIED. |
| O-09 | URL parser/canonicalization and IDN/external-link rendering details within STD-URL/URLSAFE; accepted security policy baseline. | PO/Technical Authority decision dated 2026-12-02; STD-URL/URLSAFE. | Policy ACCEPTED WITH FOLLOW-UP; concrete parser/runtime security review DEFERRED/NOT VERIFIED. |
| K-42 | Excluded from this Lesson specification and dependency graph; no `max_attempts` type inferred. | PO Decision Record §10; Closure §5; Migration Plan §7. | Separate reaffirmed workstream only. |
| STD-URL (including URLSAFE implementation) | Maximum 2048 characters, parsed HTTP/HTTPS, reject malformed/unsupported schemes, preserve path/query, no fetch/proxy; parser and external-link security are implementation requirements within this standard. | PO Decision Record §19; Closure §§6.1, 6.2; K-41 Audit §7. | Approved; parser/storage implementation details remain subject to review. URLSAFE is not a sixth standard. |
| STD-LABEL / O-03 | Every learner-facing LessonResource label is required/non-NULL; maximum 255 Unicode characters, consistent character counting, never silently truncate. | PO Decision Record §19; Closure §6.2; PO/Technical Authority decisions dated 2026-12-01 and 2026-12-02. | Required label and limit APPROVED; `VARCHAR(255)` with `utf8mb4` accepted as a design baseline on 2026-12-02; exact collation, normalization, and implementation remain OPEN/NOT VERIFIED. |
| STD-REFCFG | Server environment integer 20–2000 inclusive; validate; no client override/fallback; variable name implementation detail. | PO Decision Record §19; Closure §6.3; K-41 Audit §7. | Approved behavior; service and CHECK agreement remains to implement. |
| STD-ARCH | COMPLETED/ARCHIVED read eligible historic materials without sequence; no learning mutations; Version PUBLISHED/ARCHIVED only; ACTIVE follows approved lifecycle. | PO Decision Record §19; Closure §6.5; K-41 Audit §7. | Approved; enforcement at runtime remains unimplemented/subject to future authorization. |
| STD-FILE | Reuse `MATERIAL`; no purpose added solely for Resource; FK proves row relation only; service checks readiness/access. | PO Decision Record §19; Closure §6.6; Migration Readiness Review §11. | Approved design; actual storage readiness mechanisms are UNKNOWN. |

## Review Outcome and Boundary

The static analysis supplies exact proposed FK tuples, parent-key gaps, candidate child indexes, a Reflection relation that respects PO-PS-07, same-row CHECK candidates, and a dependency graph. It does not claim current target compatibility, production validators, File readiness, successful migration, or FINAL APPROVED status. All unresolved product, physical, service, and operational items remain visible in §N.

## P. Gate 2 Final Technical Disposition Register

### P.1 Disposition meanings and Gate 2 boundary

This register closes the documentation analysis for the current Gate 2 pass; it does not approve proposed DDL or transition the readiness checklist's Gate 2 from `BLOCKED`. The applicable PO and technical review authorities must accept or decide the items below before Gate 2 acceptance. No item is marked APPROVED merely because a recommendation is recorded here.

| Classification | Meaning in this specification |
|---|---|
| `APPROVED` | Existing explicit PO decision or standard, limited to its stated scope. |
| `PROPOSED — FOR TECHNICAL REVIEW` | Static technical recommendation; not PO approval or executable DDL. |
| `OPEN — REQUIRES PO DECISION` | Product semantics or physical interpretation requiring explicit PO disposition. |
| `DEFERRED — NEXT GATE` | Target-specific, implementation, operational, or validation work outside Gate 2 authorization. |
| `NOT VERIFIED` | No direct evidence of runtime, target, implementation, or validation state. |

### P.2 O-01 through O-11 final dispositions

The exact item statements and evidence remain in §N. This table records the disposition of each item for Gate 2 handoff.

| Item | Gate 2 disposition | Required next action / boundary |
|---|---|---|
| O-01 | `PARTIALLY ACCEPTED — design baseline`; exact names/collisions `OPEN — NOT VERIFIED` | Carry forward the accepted naming-convention direction; verify exact names and schema-wide collisions at the separately authorized stage. |
| O-02 | `APPROVED — physical content structure deferred`; position type/range `OPEN` | Preserve the approved learner-facing contract and defer physical Lesson Content fields until editorial needs are sufficiently detailed. Review the proposed `INT UNSIGNED` position ceiling; it is not a business maximum. |
| O-03 | `ACCEPTED — design baseline`; collation/normalization and verification `OPEN` | Preserve accepted ID, label, position, timestamp-omission, and collision-safe reorder directions. Resolve exact physical details without implying implementation. |
| O-04 | `PARTIALLY ACCEPTED — type/charset direction`; collation/FK compatibility `OPEN — NOT VERIFIED` | Preserve accepted type/charset direction; finish review of exact collation, parent/child compatibility, row/index feasibility, and target-specific constraints. |
| O-05 | `APPROVED — row semantics and bounds`; technical validation `NOT VERIFIED` | No empty persisted Reflection rows; verify service/MySQL whitespace and code-point equivalence and physical CHECK only under later authorization. |
| O-06 | `APPROVED — lifecycle semantics`; implementation/physical evidence `OPEN — NOT VERIFIED` | Preserve forward-only, server-owned behavior and timestamp requirements. Review physical representation and implementation evidence; completion remains subject to K-41 criteria/validators. |
| O-07 | `APPROVED — product principles`; per-Lesson details `OPEN`; implementation `DEFERRED` | Apply explicit criterion/evidence requirement and four-category/no-implicit-mapping boundaries. Define per-Lesson criteria and separately implement/test validators; all four remain `NOT YET IMPLEMENTED`. |
| O-08 | `DEFERRED — external storage/service evidence`; readiness `NOT VERIFIED` | Obtain the required owner, upload, durable storage, safety/moderation, entitlement, and takedown/deletion evidence before accepting delivery readiness. |
| O-09 | `ACCEPTED WITH FOLLOW-UP — policy baseline`; implementation review `DEFERRED` | Preserve the approved HTTP/HTTPS/parser safety policy; select and review a concrete parser and perform runtime security review later. |
| O-10 | `DEFERRED — GATE 4; NOT VERIFIED` | Named-target read-only preflight only after separate authorization; inspect duplicate/NULL feasibility, exact key/index state, locks and data. No live inspection occurred. |
| O-11 | `DEFERRED — GATE 3/4/5/6; NOT AUTHORIZED` | DDL authoring, target verifier implementation/execution, schema-contract changes, tests, backup/restore and recovery operations require the later applicable authorization. Keep migrations 0001–0010 immutable. |

### P.3 Remaining OPEN and DEFERRED work

The PO/Technical Authority decisions recorded on 2026-12-02 resolve the listed decision requests within their stated scope. They do not close evidence-dependent physical, runtime, editorial, or operational work. No new PO decision is requested by this specification unless a later proposal would change an approved invariant.

| Item | Remaining OPEN / DEFERRED work | Boundary |
|---|---|---|
| O-01 | Exact names and target-schema collision verification. | No target metadata was inspected; no live collision claim. |
| O-02 | Physical content fields remain deferred pending sufficient editorial contract detail; position type/range and business maximum remain open. | Do not infer fields or business maximum from the logical contract. |
| O-03 | Exact collation/normalization and detailed technical review of declarations/reorder strategy. | Accepted design direction does not establish executable DDL or runtime behavior. |
| O-04 | Final collation, FK compatibility, row/index feasibility and target-specific review. | Partially accepted type/charset direction only. |
| O-05 | Service/MySQL Unicode boundary handling and code-point equivalence; physical CHECK specification. | No SQL/runtime compatibility test has been performed. |
| O-06 | Physical representation and implementation evidence for the approved server-owned lifecycle/timestamps. | No implementation is authorized; preserve K-12/K-14/K-15/STD-ARCH. |
| O-07 | Per-Required-Lesson criterion/evidence definitions and all validator implementation/testing. | Exact categories and mapping boundaries remain; all four validators `NOT YET IMPLEMENTED`. |
| O-08 | Required storage/service ownership and delivery-readiness evidence. | Deferred until evidence exists; current readiness `NOT VERIFIED`. |
| O-09 | Concrete parser selection and runtime security review. | Approved policy baseline only; no parser implementation/review claimed. |
| O-10/O-11 | Named-target preflight, DDL authoring/execution, verifier, operational recovery and acceptance work. | Deferred to Gates 3–6 with separate stage-specific authorizations. |

### P.4 Technical dispositions completed statically

The following 14 design questions have explicit static dispositions in §§C–F and K–L: (1) the two exact PO-PS-01 parent key tuples and why wider/interrupted keys cannot substitute; (2) Lesson-to-Module/Class ownership and derived Version proof; (3) ordered LessonProgress Enrollment and Lesson tuples; (4) Reflection's exact Enrollment and Lesson tuples without `module_id`; (5) LessonResource-to-Lesson and optional File tuples; (6) exact ordered child-support index proposals and overlap; (7) candidate unique keys for identities and positions; (8) candidate same-row checks and NULL behavior; (9) all FK actions as `RESTRICT` on delete and update; (10) the dependency graph; (11) matching numeric FK width and signedness recommendation; (12) MySQL 8.4.3 restrictions on candidate keys, FK indexes, CHECK/NULL behavior and DDL atomicity; (13) `BOOLEAN` storage range and explicit 0/1 CHECK recommendation; and (14) Reflection boundary whitespace and code-point recommendation.

These 14 are static technical dispositions, not 14 PO approvals or implementation verifications. The PO decisions recorded in §§N and P.2 do not convert proposals into executable DDL or supply outstanding technical/target evidence in §P.3. The dependency graph is a conceptual order only, not final statement-by-statement DDL ordering.

### P.5 Traceability and cross-document consistency

| Authority / artifact | Preserved requirement | Specification disposition |
|---|---|---|
| Alternative C | Dedicated Program entities coexist with legacy entities and relations; no automatic mapping/backfill/reassignment/history rewrite. | Preserved in §§A, C, J, K, O; implementation acceptance deferred. |
| PO-PS-01 | Exact Enrollment `(id,class_id,curriculum_version_id)` and Class `(id,curriculum_version_id)` parent keys. | Exact order retained in §§D, K, O; absent from static baseline and not implemented. |
| PO-PS-02 | Lesson stable `BIGINT UNSIGNED id`, Module/Class identity, positive Module-local position, explicit `BOOLEAN NOT NULL` without default, inherited Version lifecycle. | Preserved; positive position CHECK candidate and ID/reference types are proposals; content fields remain OPEN. |
| PO-PS-03 | Exactly one File or HTTP/HTTPS URL, unique Lesson-local position, no redundant `type`; no fetch/proxy; service owns readiness/access. | Preserved; O-03 Resource design baseline is accepted. XOR/UNIQUE/FK candidate rules, O-04 details, and implementation remain subject to review. |
| PO-PS-04 | Reflection `TEXT`, optional/unscored/latest-answer-only; bounds 20–2000 after agreed boundary-whitespace handling; configured server cap; ACTIVE write and terminal read-only; each persisted row has a non-NULL valid body and empty rows are prohibited. | Preserved; O-05 row semantics and body nullability are APPROVED. Exact boundary implementation and service/MySQL equivalence remain NOT VERIFIED. |
| PO-PS-05 | No new triggers where FK/UNIQUE/CHECK/service transactions suffice; retain existing triggers. | Preserved; existing definitions are static baseline evidence, not live target verification. |
| PO-PS-06 | Legacy coexistence and no automatic mapping/history movement. | Preserved; migration/data acceptance deferred. |
| PO-PS-07 — Option B | LessonProgress identity Enrollment/Class/Version/Module/Lesson; Reflection Enrollment/Class/Version/Lesson, no Reflection `module_id`. | Exact ordered FK and candidate-key proposals preserved in §§C–E; no transitive-only identity substitution. |
| Five standards | STD-URL, STD-LABEL, STD-REFCFG, STD-ARCH, STD-FILE. | All five retained in §§B, H–J, O; runtime/storage implementation remains unverified. URLSAFE remains within STD-URL, not a sixth standard. |
| K-41 | Exact four categories; no Quiz/Project-to-Lesson mapping; publication and learner validation are distinct. | Preserved in §J; all categories remain `NOT YET IMPLEMENTED`; no criterion or validator is claimed available. |
| PO/Technical Authority dispositions dated 2026-12-02 | O-01 partially accepts naming direction; O-02 defers physical content structure; O-03 accepts Resource design baseline; O-04 partially accepts type/charset direction; O-05 approves Reflection row semantics/bounds; O-06 approves lifecycle semantics; O-07 approves criteria/evidence principles and mapping limits; O-08 defers pending evidence; O-09 accepts URL security policy with follow-up. | Recorded in §§N, O, and P.2–P.3. These decisions do not approve implementation, live target checks, DDL, or later-gate operations. |
| K-42 | Separate Project Attempt Management workstream. | Excluded from the Lesson graph and DDL scope; no K-42 implementation decision added. |
| Migration Plan | Existing physical relationships remain proposed; no migration authoring/execution authorization. | Ordered tuples and dependency graph align with §§4–5; recommendations remain distinct from approved requirements; no DDL order or execution readiness claimed. |
| Implementation Readiness Checklist | Gate 2 acceptance requires applicable OPEN items resolved or explicitly accepted by the proper authority and traceable technical evidence. | Checklist remains unchanged: Gate 2 `BLOCKED`, BLK-01 `OPEN`, E-01–E-10 `OPEN`, and EVD-01–EVD-05/EVD-10 `NOT VERIFIED`. The 2026-12-02 dispositions update decision traceability but do not substitute for required acceptance evidence or self-approve Gate 2. |
| Migrations 0001–0010 | Historical migration files remain immutable. | Preserved as a hard boundary; no file was edited, checked out, or executed in this documentation task. |

### P.6 Change Log

| Version | Date | Change |
|---|---|---|
| 1.1 | 2026-12-02 | Gate 2 technical disposition pass: added physical type/null/default/collation recommendations, refined Reflection and LessonResource boundaries, updated O-01–O-11 dispositions, PO decision requests, and traceability. Approved decisions are unchanged; target, runtime, DDL and validators remain unverified or unauthorized. |
| 1.2 | 2026-12-02 | Recorded PO/Technical Authority dispositions for O-01–O-09; updated residual OPEN/DEFERRED work and traceability. Gate 2 remains BLOCKED; no implementation, target verification, DDL, or later-gate authorization is implied. |

**Current status:** DRAFT — TECHNICAL SPECIFICATION FOR REVIEW. No Product Owner review, migration authoring approval, preflight approval, or database execution approval is represented as complete.
