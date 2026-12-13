# Phase 04.1 Migration Plan

**Status:** DRAFT — REVISED MIGRATION PLAN FOR PRODUCT OWNER REVIEW

**Scope:** Documentation-only planning for a possible additive Phase 04.1 migration. This plan records approved requirements, unapproved technical proposals, conceptual stages, future acceptance evidence, and operational inputs that remain OPEN.

**Baseline statement:** Phase 03 is historically FINAL APPROVED. The present state of any target database or migration ledger is **NOT VERIFIED**.

## 1. Document Status and Scope

This revision incorporates the current proposal in the Technical Specification and findings OR-01 through OR-09 in the Operational Review. It describes what a later, separately authorized migration package and operations runbook must resolve.

The Technical Specification remains `DRAFT — TECHNICAL SPECIFICATION FOR REVIEW`; its proposed tuples, indexes, constraints, and dependency order are not Product Owner approval. This Migration Plan also remains a draft. Historical Phase 03 results do not establish the current target's schema, data, ledger, backup, or recoverability.

## 2. Purpose and Governance Boundaries

The objective is a future additive Phase 04.1 schema under approved Alternative C: dedicated Program learning entities alongside the preserved legacy model. No automatic mapping, backfill, reassignment, overwrite, deletion, or rewriting of historical progress is in scope.

Authorization gates are separate and ordered:

1. Review and approve the Technical Specification. It is currently DRAFT.
2. Review and approve this Migration Plan. This revision is DRAFT for Product Owner review.
3. Obtain separate authorization to author SQL or migration files.
4. Obtain separate authorization for live read-only preflight and target inspection.
5. Obtain separate authorization for database execution.

Approval of this plan does not authorize SQL or migration authoring, implementation, database inspection, preflight, backup, restore, or execution. No command, target environment, operator, maintenance window, or migration-runner behavior is specified unless an authoritative source documents it.

## 3. Source Documents and Decision Baseline

### Decision and evidence hierarchy

Use the latest explicit Product Owner decision for its scope. Technical proposals remain proposals; historical audits describe their recorded evidence only. The key references for this plan are:

| Source | Relevant sections | Use and limitation |
|---|---|---|
| [Technical Specification](PHASE_04_1_TECHNICAL_SPECIFICATION.md) | §§A–O, particularly C–G, H–L, M–O | Current proposed tuples, checks, candidate indexes, dependency graph, verification requirements, and OPEN items. It remains DRAFT and is not DDL or implementation authorization. |
| [Operational Review](PHASE_04_1_OPERATIONAL_REVIEW.md) | §§1–13, findings OR-01–OR-09 | Static findings on backup/restore, partial DDL, acceptance evidence, deployment authority, and resume/recovery gaps. It does not establish live state or operational capability. |
| [Physical Schema PO Decision Record](PHASE_04_1_PHYSICAL_SCHEMA_PO_DECISION_RECORD.md) | §§2–10, 14, 17, 19–20 | Approved PO-PS-01–07, authority boundaries, five standards, K-41/K-42 boundaries, and implementation limits. |
| [Consolidated Technical Decision Closure](PHASE_04_1_CONSOLIDATED_TECHNICAL_DECISION_CLOSURE.md) | §§2–10, 12–17 | Decision hierarchy, K-41 readiness boundary, K-42 reaffirmation, and remaining dependencies. |
| [K-41 Validator Readiness Audit](PHASE_04_1_K41_VALIDATOR_READINESS_AUDIT.md) | §§2–8, 11 | Approved four-category allowlist and validator gaps; all categories remain NOT YET IMPLEMENTED. |
| [Migration Readiness Review](PHASE_04_1_MIGRATION_READINESS_REVIEW.md) | §§3–9, 11–15 | Static baseline evidence, identity choices, and prior readiness gaps; not current database evidence. |
| [Phase 03 Validation Report](../database/PHASE_03_VALIDATION_REPORT.md) | §§A, D, H, K | Historical Phase 03 validation and scratch evidence. It does not prove present target state or restore capability. |
| [Decision Log](../srs/phase-2-curriculum/DECISION_LOG.md) | §J and relevant K-41/K-42 entries | Historical PO-H06–H10 and K-41/K-42 decision record, subordinate to later explicit decisions where applicable. |

### Approved decisions carried forward

- **Alternative C:** dedicated Program entities coexist with existing legacy entities and relationships.
- **PO-PS-01:** exact unique parent keys `enrollments(id,class_id,curriculum_version_id)` and `classes(id,curriculum_version_id)` are approved requirements; absent from the documented post-0010 snapshot and not implemented there.
- **PO-PS-02 / PO-H06:** Lesson has stable `BIGINT UNSIGNED` identity, explicit `module_id` and `class_id`, positive Module-local position, and `is_required BOOLEAN NOT NULL` with no default. Lesson follows CurriculumVersion lifecycle and has no separate publication lifecycle. Content fields remain OPEN.
- **PO-PS-03 / PO-H07:** LessonResource has exactly one File or HTTP/HTTPS URL locator, position unique per Lesson, no redundant `type`, and entitlement-gated access. File-row existence does not establish readiness.
- **PO-PS-04 / PO-H08:** Reflection is optional, unscored, latest-answer-only, uses `body TEXT`, and has approved trimmed length bounds 20–2000 with an effective configured server limit. ACTIVE/terminal write rules remain as approved.
- **PO-PS-05:** do not add triggers where approved FK, UNIQUE, CHECK, and service-transaction mechanisms suffice; preserve existing triggers.
- **PO-PS-06 / PO-H10:** preserve legacy data and relations. No implicit mapping, backfill, reassignment, overwrite, deletion, or historical-progress rewrite. A future mapping requires separate approval and immutable source-ID/quarantine controls.
- **PO-PS-07 — APPROVED, OPTION B:** LessonProgress identity is `(enrollment_id,class_id,curriculum_version_id,module_id,lesson_id)`; Reflection identity is `(enrollment_id,class_id,curriculum_version_id,lesson_id)`. Reflection does not gain `module_id`. Exact physical declarations remain technical design.
- **PO-H09:** LessonProgress has stable `BIGINT UNSIGNED id`, one row per Enrollment/Lesson, and server-owned state/progress timestamps. Vocabulary and lifecycle remain OPEN.
- **K-42 — REAFFIRMED 2026-11-30:** its approved Project attempt-number rules remain a separate workstream, outside this Lesson migration sequence. Reaffirmation is not implementation authorization.
- **Migrations 0001–0010:** immutable under the recorded Phase 03 and PO decisions. The specific 0001–0008 K-42 boundary remains included; the broader 0001–0010 Phase 03 history is also preserved.

The Phase 03 report records a historical FINAL APPROVED baseline, including MySQL 8.4.3 and scratch validation. It also records historical `bakatkita_dev` state at 0001–0008. Neither is evidence of the current state of a future target. Current target identity, schema, data, and ledger are **NOT VERIFIED**.

## 4. Approved Technical Design

This section separates approved invariants from the latest unapproved physical proposal.

| Area | APPROVED requirement | Current technical proposal / OPEN boundary | Source |
|---|---|---|---|
| Lesson identity and Version | Lesson stores `id`, `module_id`, `class_id`; follows its CurriculumVersion lifecycle. | **PROPOSED:** no Lesson `curriculum_version_id`. The Lesson's Class is established by `(module_id,class_id) → modules(id,class_id)`; its Version is derived through Module/Class. Do not add a direct Lesson-to-Version FK without a documented approved decision. | PO Decision Record §5; Technical Specification §§C–D, K. |
| Parent keys | PO-PS-01 exact Class and Enrollment UQs remain required. | **PROPOSED:** add/use the exact keys described in Technical Specification §D.1. The Class key remains a PO-PS-01 requirement but has no direct Lesson FK edge in the current proposal. | PO Decision Record §4; Technical Specification §§D–E, K. |
| LessonProgress | Preserve the five-field PO-PS-07 identity and PO-H09 stable ID/one-row/server-owned fields. | **PROPOSED:** `UNIQUE(enrollment_id,class_id,curriculum_version_id,module_id,lesson_id)`; F-P1 Enrollment tuple and F-P2 `(lesson_id,class_id,module_id)` Lesson tuple. State vocabulary, transitions, timestamp details, completion semantics, evidence storage, and sequence/idempotency behavior remain OPEN. | PO Decision Record §§10, 20; Technical Specification §§C–E, J. |
| Reflection | Preserve four-field PO-PS-07 identity; `body TEXT`; one current row. | **PROPOSED:** primary key on `(enrollment_id,class_id,curriculum_version_id,lesson_id)`; F-F1 exact Enrollment tuple; F-F2 `(lesson_id,class_id) → lessons(id,class_id)`. No `module_id` or stored Lesson Version. | PO Decision Record §§7, 20; Technical Specification §§C–E, I. |
| LessonResource | Exactly one File or HTTP/HTTPS URL; order unique per Lesson; no `type`. | **PROPOSED:** stable `id` primary key plus `UNIQUE(lesson_id,position)`, FKs to Lesson and File, and XOR locator CHECK. Exact declarations, label field/nullability, URL representation, and reorder procedure remain OPEN. | PO Decision Record §§6, 19; Technical Specification §§D–E, H. |
| Requiredness CHECK | `is_required BOOLEAN NOT NULL`, no default; PO-PS-02 is unchanged. | **RECOMMENDED:** explicit `CHECK(is_required IN (0,1))`. MySQL BOOLEAN is a `TINYINT(1)` synonym; zero is false and nonzero is true, so the type alone does not constrain stored values to 0/1. The CHECK is the proposed same-row enforcement. Omission under strict SQL mode errors; non-strict mode may insert implicit numeric 0 with a warning. The MySQL 8.4 default includes strict mode, but target SQL mode is NOT VERIFIED; service writes should supply the field. | PO Decision Record §5; Technical Specification §§F, L. |
| Reflection bounds | Absolute trimmed length 20–2000; STD-REFCFG setting is integer 20–2000 inclusive, validated server-side, no client override or silent fallback. | **PROPOSED:** the service trims only leading/trailing Unicode White_Space characters in this exact set: U+0009–U+000D, U+0020, U+0085, U+00A0, U+1680, U+2000–U+200A, U+2028, U+2029, U+202F, U+205F, U+3000. Internal whitespace is preserved; count Unicode code points after boundary trimming. Unicode normalization such as NFC is not implied. Candidate MySQL `REGEXP_REPLACE` edge normalization plus `CHAR_LENGTH` enforces absolute 20–2000; the service also enforces the effective configured cap within those bounds. Service/MySQL equivalence is NOT VERIFIED; SQL `TRIM()` alone is not the full Unicode rule. | PO Decision Record §§7, 19; Technical Specification §§F, I, L. |
| K-41 | Exactly four approved categories; publication criteria and learner validation are separate. | All four remain **NOT YET IMPLEMENTED**. Schema acceptance does not establish validator readiness. | PO Decision Record §10; K-41 Audit §§2–8; Technical Specification §J. |
| K-42 and legacy | K-42 separate; Alternative C preserves legacy. | No K-42 objects or behavior are added here; no legacy mapping or history rewrite. | PO Decision Record §§9–10, 17; Technical Specification §§A, O. |

The proposed FK/index details are traceable to Technical Specification §§D–F and its dependency graph in §K. They remain **PROPOSED** until reviewed and approved through the appropriate governance gate. Do not infer final DDL from this table.

K-42's nine reaffirmed conditions remain unchanged: `project_progress.current_attempt_no` and `submissions.attempt_no` use target `BIGINT UNSIGNED`; `project_progress.max_attempts` is nullable with no default and NULL means no business limit (its physical type remains unspecified); allocation locks the Project Progress row, increments the counter, and inserts Submission in one transaction; preserve unique `(project_progress_id,attempt_no)` and the one-open-Submission guard; never reset/decrease/reuse attempt numbers; reject Submission after Project APPROVED while preserving history/progress for REVISION; overflow or insert failure rolls back the whole transaction without wraparound or partial state; migrations 0001–0008 remain immutable and any implementation requires separate forward-only migration authorization. K-42 is not included in §6.

The approved five Standard Technical Decisions remain: STD-URL caps URLs at 2048 characters at API/storage boundaries, permits parsed HTTP/HTTPS only, rejects malformed/unsupported schemes, preserves path/query, and prohibits fetch/proxy; STD-URLSAFE parser/security handling is within STD-URL, not a sixth standard. STD-LABEL caps stored/API labels at 255 Unicode characters, with consistent counting and no silent truncation. STD-REFCFG uses a server-side integer setting 20–2000 inclusive, validated with no client override or silent fallback. STD-ARCH allows eligible historical reads for COMPLETED/ARCHIVED Enrollments without sequence and no learning mutations; Version must be PUBLISHED/ARCHIVED, never DRAFT, and ACTIVE follows approved lifecycle. STD-FILE reuses `MATERIAL`, adds no purpose for LessonResource, and requires service checks for authorized owner/system actor, compatible purpose, completed upload, durable object, safety/readiness/moderation, entitlement at delivery, and takedown/deletion restrictions. Actual implementations remain NOT VERIFIED.

## 5. Target Schema and Dependency Overview

The conceptual additive domain scope is `lessons`, `lesson_resources`, `lesson_progress`, and `reflections`, subject to final names and declarations. Existing Classes, Enrollments, Modules, Files, and legacy learning entities remain in place. No live target is presumed to match the repository's isolated schema contract.

### Proposed ordered relationships

| ID | Proposed child tuple | Proposed parent tuple | Purpose / qualification |
|---|---|---|---|
| F-L1 | `lessons(module_id,class_id)` | `modules(id,class_id)` | Binds Lesson to its Module and Class. Parent UQ is in the documented post-0010 snapshot. |
| F-R1 | `lesson_resources(lesson_id)` | `lessons(id)` | Associates Resource with Lesson. |
| F-R2 | `lesson_resources(file_id)` | `files(id)` | File locator identity; `file_id` is NULL for URL locator. |
| F-P1 | `lesson_progress(enrollment_id,class_id,curriculum_version_id)` | `enrollments(id,class_id,curriculum_version_id)` | Binds Progress to the Enrollment attempt. Exact PO-PS-01 key. |
| F-P2 | `lesson_progress(lesson_id,class_id,module_id)` | `lessons(id,class_id,module_id)` | Binds Progress to Lesson/Module/Class; Lesson Version is derived through Class. |
| F-F1 | `reflections(enrollment_id,class_id,curriculum_version_id)` | `enrollments(id,class_id,curriculum_version_id)` | Binds Reflection to the Enrollment attempt. Exact PO-PS-01 key. |
| F-F2 | `reflections(lesson_id,class_id)` | `lessons(id,class_id)` | Binds Reflection to a Lesson in the same Class without adding Module or Version to Reflection. |

Every tuple is ordered. Technical Specification §D proposes exact unique Lesson parent tuples `(id,class_id)` and `(id,class_id,module_id)`; §E proposes child supporting indexes. Proposed FKs use RESTRICT/RESTRICT. Corresponding numeric types/sign must match the parent columns. These remain proposals and are not implementation evidence.

| Entity | Proposed exact key or supporting index | Role and dependency note |
|---|---|---|
| `classes` | `UNIQUE(id,curriculum_version_id)` | PO-PS-01 approved exact key. Legacy `curriculum_version_id` remains nullable. It has no direct Lesson FK in the current proposal. |
| `enrollments` | `UNIQUE(id,class_id,curriculum_version_id)` | PO-PS-01 approved exact parent key for F-P1/F-F1. |
| `modules` | Existing `UNIQUE(id,class_id)` | Parent for Lesson F-L1. |
| `files` | Existing `PRIMARY KEY(id)` | Parent for optional File locator F-R2. |
| `lessons` | `PRIMARY KEY(id)`; `UNIQUE(id,class_id)`; `UNIQUE(id,class_id,module_id)` | Stable Lesson ID; exact composite parent keys proposed for F-F2 and F-P2. No Version column/key is proposed. |
| `lessons` | `UNIQUE(module_id,position)`; `INDEX(module_id,class_id)` | Per-Module order and separate child support for F-L1; the order key does not support `(module_id,class_id)` because the second column differs. |
| `lesson_resources` | `PRIMARY KEY(id)`; `UNIQUE(lesson_id,position)`; `INDEX(file_id)` | Stable Resource identity; per-Lesson order and F-R1 leftmost-prefix support; File FK child support. |
| `lesson_progress` | `PRIMARY KEY(id)`; `UNIQUE(enrollment_id,class_id,curriculum_version_id,module_id,lesson_id)`; `INDEX(lesson_id,class_id,module_id)` | Full approved identity; unique key supports F-P1 prefix; separate Lesson-first index supports F-P2. |
| `reflections` | `PRIMARY KEY(enrollment_id,class_id,curriculum_version_id,lesson_id)`; `INDEX(lesson_id,class_id)` | Approved identity supports F-F1 prefix; separate Lesson-first index supports F-F2. |

The exact approved parent keys and current proposal are documented in Technical Specification §§D–E. Exact names, target collision checks, index sizes, and final physical declarations remain OPEN. Do not substitute a wider or differently ordered referenced tuple for an exact approved key.

The proposed transitive proof is: Lesson F-L1 binds its `class_id` to the Module's Class; that Class owns the CurriculumVersion. Progress F-P2 and Reflection F-F2 bind their child rows to the Lesson's same Class, while F-P1/F-F1 bind their `class_id` and explicit `curriculum_version_id` to the Enrollment. The Enrollment's existing Class/Program/Version relationship binds that pair to the same Class-owned Version. This is declarative tuple integrity, not caller authorization or validator readiness; no direct Lesson-Version FK is part of the proposal.

### Dependency graph and proposed order

The current Technical Specification §K proposes the following dependency relationships:

1. Establish both PO-PS-01 exact parent keys as separate key prerequisites. They have no mutual FK dependency. The Class key is approved but has no direct Lesson FK in the current design.
2. Add Lesson after the existing `modules(id,class_id)` parent key is available. Lesson's F-L1 proves Module/Class ownership; Lesson creates the composite parent tuples required by children.
3. Add LessonResource after Lesson and the existing File parent are available.
4. Add LessonProgress after the Enrollment and Lesson keys are available.
5. Add Reflection after the Enrollment and Lesson keys are available; F-F2 requires `lessons(id,class_id)`.

Resource, Progress, and Reflection are sibling children; none depends on the others. K-41 readiness is a separate publication/completion boundary, not a parent-key dependency. This is a **PROPOSED conceptual order**, not a final DDL sequence, migration package, or authorization. Any unresolved key, type, index, or dependency detail remains OPEN.

## 6. Migration Strategy and Conceptual Stages

The strategy is additive and forward-only. Preserve legacy entities, relationships, data, and historical behavior. Do not edit or replay migrations 0001–0010 as a way to implement Phase 04.1. Do not create an implicit mapping or reuse legacy progress rows.

| Stage | Conceptual scope | Entry/exit evidence required later | Status |
|---|---|---|---|
| A — Governance and technical readiness | Finalize approved technical design, migration plan, verifier criteria, recovery plan, and required roles. | Applicable PO/technical approvals recorded; separate authoring authorization issued. | OPEN; no execution authorization. |
| B — Parent keys | Add exact PO-PS-01 Enrollment and Class keys in an authorized forward-only migration. | Preflight evidence for exact target, key compatibility, data feasibility, and names; post-stage key definition and ledger evidence. | APPROVED logical keys; physical work NOT IMPLEMENTED. |
| C — Lesson | Add Lesson with approved identity/ownership/order/requiredness and proposed F-L1 plus composite child parent keys. No stored Lesson Version field. | Finalized technical spec; verify Module/Class binding, order/requiredness rules, exact candidate keys and ledger state. | Logical attributes APPROVED; physical design PROPOSED/OPEN. |
| D — LessonResource | Add stable Resource identity proposal, per-Lesson ordering, one-locator constraint, and Lesson/File FKs. | Verify exact XOR, position UQ, ordered FKs and supporting indexes; service delivery is separately assessed. | Logical locator APPROVED; physical identity/final declarations OPEN. |
| E — LessonProgress | Add Enrollment-scoped Option B identity and proposed Enrollment/Lesson FKs. | Verify full identity uniqueness, both ordered FK relationships and indexes; no legacy progress copied. | Identity APPROVED; state/evidence physical design OPEN. |
| F — Reflection | Add current Reflection with Option B identity, `body TEXT`, and proposed Enrollment/Lesson FKs. | Verify exact keys, absolute bound, configured service behavior, no historical row reuse. | Logical behavior APPROVED; body nullability and implementation agreement OPEN. |
| G — Closeout | Record post-migration schema/data/ledger and legacy evidence; hand off operational and service limitations. | Required verifier outputs reviewed, all stop conditions closed, deviations explicitly approved. | Future requirement; NOT PERFORMED. |

The final migration-file grouping, statement order, and number of migration files are **OPEN** until the technical proposal is finalized and separately authorized. Do not infer these from the conceptual stages.

## 7. Backup and Restore Readiness

Backup and restore readiness is a mandatory operational gate before execution. The source documents do not establish a backup system, backup scope, consistency method, retention, RPO/RTO, successful restore, or operations owner. Each item below is **OPEN — requires operations-owner input** unless stated otherwise. No backup or restore was performed or inspected.

| Requirement | Future documentation/evidence required | Current status |
|---|---|---|
| Target and scope | Identify the separately approved target and define the schema and data needed to restore the agreed pre-migration state. Determine whether dependent external/object storage, configuration, or other systems are in scope; do not assume. | **OPEN** — requires operations-owner input. |
| Consistency | Define the backup consistency guarantee appropriate to the approved target and the planned DDL/data environment; document the method and evidence. Technology and procedure are not established here. | **NOT DOCUMENTED** |
| Backup verification | Record successful completion, integrity/consistency evidence, scope coverage, timestamp, and reviewer. Exact artifacts and acceptance owner are OPEN. | **NOT DOCUMENTED** |
| Restore verification | Provide evidence from an authorized isolated restore rehearsal or equivalent approved verification. Check restored scope, schema/data integrity, and ledger consistency against explicit criteria. No rehearsal result is available. | **NOT VERIFIED** |
| Restore acceptance | Define objective pass conditions, failure handling, and who accepts that the restore can support recovery. | **OPEN** — requires operations-owner input. |
| Retention and recovery objectives | Specify retention duration, RPO, and RTO only if established by the responsible authority. No values are inferred. | **OPEN** — requires operations-owner input. |
| Roles and gates | Assign backup owner, restore verifier, operational approver, and escalation authority; require approval before execution. No operator names are established. | **OPEN** — requires explicit assignment. |

Backup readiness cannot be considered established until scope, consistency, verification, restore acceptance, and responsible approvals are documented and their evidence is reviewed. Historical Phase 03 scratch results are not backup or restore evidence for a future target.

## 8. Partial DDL State Matrix and Recovery Strategy

MySQL/InnoDB atomicity of an individual DDL statement does not make a multi-statement migration transactionally atomic. Do not assume that a failure or process exit rolls back earlier committed DDL. Actual Phase 04.1 runner behavior, ledger-write order, retry handling, and idempotency are **NOT VERIFIED**.

The following matrix is a documentation control. It does not prescribe commands, repair SQL, destructive cleanup, or rollback. In every uncertain state, stop and reconcile actual schema with ledger before retry or continuation.

| State | Observable evidence required | Immediate stop condition | Automatic retry | Reconciliation | Forward repair | Restore escalation | Approval before continuing |
|---|---|---|---|---|---|---|---|
| Migration not started | Approved target identity; actual schema matches authorized pre-migration evidence; no unexpected Phase 04.1 ledger entry. Absence of a ledger row alone is insufficient. | Any drift, unknown ledger entry, or evidence gap. | **Prohibited** until no DDL application is established; thereafter this is a new authorized start, not an automatic retry. | Required to establish the pre-run state. | Not applicable unless reconciliation finds unrecorded objects; then classify as partial/indeterminate. | Not indicated if clean pre-state is proven; otherwise escalate. | Required execution authorization and approval of preconditions. |
| Migration fully applied and verified | All expected objects/definitions and checks pass; ledger name/checksum/status agrees; verifier evidence reviewed. | Any missing object, failed assertion, unexplained data impact, or ledger/schema mismatch. | **Prohibited**; do not run again after success. | Required for final acceptance and closeout. | Only for a separately identified defect with approved forward plan. | Consider only if recovery is required; not an automatic action. | Acceptance and closeout sign-off; no additional execution implied. |
| DDL partially applied | Actual object inventory identifies an applied subset; statement outcomes and ledger state are collected where available. | Stop immediately after any DDL error, interruption, or partial-state evidence. | **Prohibited.** | Required before any action. | May be considered only under a reviewed repair plan and separate authorization. | Escalate if safe forward repair cannot be demonstrated or data integrity is uncertain. | **OPEN — requires explicit assignment** of technical and operations approvers, plus separate repair/execution authorization. |
| DDL applied but ledger not updated | Actual schema objects match some/all expected statements but ledger lacks corresponding expected entry/status. Runner evidence, logs, schema inventory, and ledger are needed. | Stop; do not infer non-application from the ledger. | **Prohibited.** | Required; reconcile statement/object state against ledger. | May be considered after reconciliation and explicit review; do not manually edit ledger by assumption. | Escalate if state cannot be made consistent through an approved forward plan. | **OPEN — requires explicit assignment** and separate authorization. |
| Ledger updated but physical schema differs | Ledger entry claims a state that actual object definitions do not match. | Stop; ledger status is not proof of schema success. | **Prohibited.** | Required and prioritized before any continuation. | May be considered only after the mismatch is classified and a repair plan approved. | Escalate if schema integrity or data state cannot be established. | **OPEN — requires explicit assignment** and separate authorization. |
| Migration process interrupted | Process/connection interruption evidence; exact last confirmed statement may be absent; inspect actual schema and ledger. | Treat as potentially partial until reconciled. | **Prohibited.** | Required to establish last confirmed successful state. | May be considered only after classification and separate approval. | Escalate if evidence is incomplete or safe repair cannot be established. | **OPEN — requires explicit assignment** and separate authorization. |
| Migration state indeterminate | Conflicting, incomplete, or unavailable logs, schema inventory, or ledger; last successful state cannot be proven. | Stop all migration activity. | **Prohibited.** | Required; if state remains indeterminate, do not continue. | Not permitted until state is established and an approved repair plan exists. | **Escalate for restore decision**; do not assume restore capability or perform one without authorization. | **OPEN — requires explicit assignment**; resume requires documented evidence and separate authorization. |

For all states, the authority to classify the state, accept a forward repair, authorize restore, or approve resumption is **OPEN — requires explicit assignment**. No runner-specific behavior is claimed. Migrations 0001–0010 remain immutable; no destructive rollback or blind rerun is an approved recovery method.

## 9. Acceptance-to-Verifier Matrix

All criteria below are future acceptance requirements. No verifier was implemented or run for this revision, and no current target was inspected. A final verifier and evidence format require separate authorization. “Verification method” describes a class of future evidence, not a script or command.

| Criterion ID / class | Requirement | Expected evidence | Verification method or source | Pass condition | Failure / stop condition | Current status |
|---|---|---|---|---|---|---|
| AC-SCH-01 — Schema structure | Final tables/columns, nullability/defaults, PKs, exact UQs, ordered FKs, supporting indexes, CHECKs, and RESTRICT actions match the approved final technical specification. Include `is_required NOT NULL` with no default and record the disposition of the recommended 0/1 CHECK. | Reviewed object-definition inventory and verifier result for the approved target. | Compare actual object definitions with the approved specification and schema-contract evidence. | Every required object and ordered definition matches; no unexplained object or missing constraint. | Any mismatch, unsupported declaration, missing index, or failed CHECK assertion stops acceptance. | **OPEN** |
| AC-SCH-02 — Lesson identity | Lesson has `id`, `module_id`, and `class_id`; the proposed F-L1 binds `(module_id,class_id)` to `modules(id,class_id)`. Lesson does not store Version in the current proposal. | Exact column/key/FK definitions and positive Module-local position/requiredness assertions. | Static design source: Technical Specification §§C–F; future schema verifier. | Lesson belongs to the referenced Module/Class; its Version is derived through Class; no contradictory direct Lesson-Version FK/column is introduced. | Module/Class mismatch, unexpected Version field/FK, invalid position, or missing approved requiredness stops acceptance. | **PROPOSED**; actual implementation **NOT VERIFIED**. |
| AC-SCH-03 — Resource constraints | Stable `id` proposal, `UNIQUE(lesson_id,position)`, exactly one File or HTTP/HTTPS URL, no redundant `type`, and proposed Lesson/File FKs. | Object definitions plus future evidence for locator combinations, ordering uniqueness, and File row relation. | Technical Specification §§D–H; future DB and service verification. | The exact-one locator and per-Lesson unique order constraints hold; FK actions/column order match final approval. | Zero/two locators, duplicate same-Lesson position, invalid FK, or unsupported locator behavior stops acceptance. | **PROPOSED** |
| AC-SCH-04 — Reflection constraints | Preserve Option B identity and one current row; approved logical requirement `body TEXT`; approved trimmed bounds 20–2000 and STD-REFCFG behavior. Proposed whitespace-normalization semantics remain a technical proposal; service/MySQL normalization equivalence is **NOT VERIFIED**. The physical nullability of `reflections.body` remains **OPEN**: it is not an approved final physical declaration, and no `NOT NULL` or `NULL` declaration may be inferred from this draft. Verify nullability only against the finalized, approved physical Technical Specification after the applicable design decision is resolved. This clarification records the existing OPEN item and introduces no new Product Owner decision. | PK/FK/CHECK definitions and boundary evidence including proposed whitespace code points and effective configuration behavior. | Technical Specification §§F, I, L; future DB/service evidence. | Database absolute bounds and service normalization/count/configuration behavior agree; no client override or invalid-config fallback. | Nullability/key mismatch, bound violation, or DB/service behavior difference stops acceptance. | **OPEN** |
| AC-DATA-01 — Referential integrity | Enrollment, Class, Version, Module, Lesson, Progress, and Reflection tuples cannot cross scopes. Preserve approved Option B tuples exactly. | Read-only target-specific integrity assertions and recorded results for relevant tuples. | Technical Specification §§D, M; future authorized data verifier. | No invalid cross-scope tuple or NULL identity component; all proposed FKs validate against exact parent tuples. | Any orphan, mismatch, duplicate, NULL identity, or unexplained row impact stops acceptance. | **NOT VERIFIED**; no preflight performed. |
| AC-DATA-02 — Locator and Reflection data bounds | Resource has exactly one locator; Reflection meets absolute trimmed 20–2000 bounds and configured cap at service boundary. | Constraint results and authorized service-boundary evidence, including edge whitespace and multibyte cases. | Technical Specification §§F, H–I; future DB/service evidence. | All approved database limits and configured service behavior pass; no invalid locator is accepted. | Any failed boundary or disagreement stops acceptance. | Bounds **APPROVED**; implementation **NOT VERIFIED**. |
| AC-SVC-01 — Service/application | URL validation and external-link safety; Reflection configuration/normalization; File readiness and delivery entitlement; Lesson lifecycle and learner authorization. | Approved application-level verification results for each behavior and relevant access path. | STD-URL, STD-LABEL, STD-REFCFG, STD-ARCH, STD-FILE; Technical Specification §§H–J. | Each applicable service rule is demonstrated independently of DB schema acceptance. | Missing implementation, unauthorized access, unsafe URL, unready File exposure, or config mismatch blocks service/release acceptance. | **NOT VERIFIED**; mechanisms are not established by this plan. |
| AC-SVC-02 — K-41 validators | Each Required Lesson has valid structured criteria; learner evidence is server-verifiable for the exact approved category and scope. | Separate publication and learner-completion evidence for every implemented validator and approved criterion. | PO Decision Record §10; K-41 Validator Readiness Audit §§2–8; Technical Specification §J. | Only after each applicable criterion and validator is implemented and independently verified. | Absence or invalidity blocks affected publication/completion. Do not infer readiness from tables or FKs. | All four categories **NOT YET IMPLEMENTED**. Cannot pass now. |
| AC-LEG-01 — Legacy preservation and immutable history | Preserve legacy entities, relationships, triggers, and historical rows; no implicit mapping/backfill/rewrite; migrations 0001–0010 unchanged. | Before/after legacy object and data evidence; migration-file names/checksums or approved immutable-history comparison; reviewer record. | PO Decision Record §§8–9, 17; Phase 03 Validation Report §§A, H, K; future target evidence bundle. | Legacy scope has no unexplained change; immutable migration files match approved historical evidence. | Any changed legacy history/object or migration file, unexplained data effect, or missing comparison stops acceptance. | Requirement **DOCUMENTED**; future target evidence **NOT VERIFIED**. |
| AC-LED-01 — Migration ledger | Approved target identity and all relevant migration names/checksums/status agree with actual schema state and expected applied subset. | Target-specific ledger extract plus actual object inventory, captured with verification timestamp/reviewer. | Migration Plan §10 below; Phase 03 report is historical only. | Ledger and actual schema agree exactly with the reviewed migration state; no unexplained entries or discrepancy. | Ledger/schema mismatch, unexpected version, or missing evidence stops acceptance and triggers §8 reconciliation. | Current target **NOT VERIFIED**. |
| AC-OPS-01 — Recovery evidence | Backup, restore verification, partial-DDL classification, stop/resume approvals, and recovery evidence are complete. | Approved backup/restore records, restore acceptance, state-matrix evidence, decision log, and assigned roles. | §7 backup gate, §8 state matrix, §§12–13 deployment/recovery controls. | Evidence reviewed by assigned authorities; recovery readiness explicitly accepted before execution. | Missing/unverified backup, unresolved partial state, or unnamed authority blocks execution authorization. | **OPEN** |

## 10. Schema/Ledger Reconciliation and Immutable-History Evidence

### Target-specific evidence bundle

Before any acceptance decision, the authorized evidence record must include, where applicable:

1. Approved target identity and environment designation, recorded before inspection. Its value is **OPEN** until separately supplied.
2. Verification timestamp, reviewer identity, and authorization reference. These values are not available for this draft.
3. Actual target schema comparison against the reviewed final specification, including relevant objects, columns, PK/UQ/FK/index/CHECK definitions, types/signedness, nullability, engine, and actions.
4. Actual migration-ledger entries with migration names, checksums, and status, compared to the expected state and the physical object inventory.
5. Relevant object inventory for Program entities, parent keys, legacy entities/relationships, and triggers.
6. Immutable-history evidence for migrations 0001–0008 and the broader Phase 03 0001–0010 boundary, using the approved file names/checksums or an explicitly approved equivalent comparison. Do not edit old migration files to resolve a mismatch.
7. Authorized data/integrity results, legacy-preservation results, and any unexplained row impact.
8. Evidence references and review outcome for every acceptance criterion in §9.

The exact evidence store, access controls, artifact retention, and reviewer assignment are **OPEN — requires explicit assignment**. Historical Phase 03 validation and an isolated schema contract are not a substitute for this bundle and do not prove current target state.

### Reconciliation rule

The migration ledger is evidence of runner-recorded state, not standalone proof of physical schema. Actual schema is evidence of objects, not proof that the ledger or deployment process is complete. For any mismatch, interruption, or unknown state: stop, capture both sources, classify via §8, record the last confirmed state, and obtain the applicable approval before repair or continuation. The method for collecting target evidence remains subject to separate live-read authorization.

## 11. Service/Application Acceptance Boundaries

Schema acceptance and service/release acceptance are independent. A successful FK, CHECK, or table verifier does not demonstrate user authorization, publication readiness, resource delivery safety, or learner completion.

| Boundary | Future evidence needed | Current status |
|---|---|---|
| URL and external-link safety | Server-side standards-aware URL validation, HTTP/HTTPS-only behavior, malformed/unsupported scheme rejection, safe external-link handling, preserved path/query, and no fetch/proxy. | Requirements APPROVED through STD-URL; implementation **NOT VERIFIED**. |
| Reflection configuration and normalization | Server integer setting 20–2000, invalid configuration rejected without fallback, no client override, proposed boundary whitespace set and code-point counting aligned with DB expression. | STD-REFCFG APPROVED; whitespace semantics **PROPOSED** by Technical Specification; runtime/MySQL equivalence **NOT VERIFIED**. |
| File readiness and entitlement | Authorized owner/system actor, `MATERIAL` purpose, completed upload, durable object, safety/readiness/moderation, entitlement at delivery, takedown/deletion restriction. | STD-FILE APPROVED as design; actual mechanisms **NOT VERIFIED**. |
| Lesson lifecycle and authorization | Version lifecycle, Enrollment ownership, sequential access and terminal read rules enforced in service; database integrity does not authorize a caller. | Business boundaries APPROVED where recorded; implementation **NOT VERIFIED**. |
| K-41 criteria and validators | Publication validation and learner evidence validation are distinct; each category needs its own valid server-authoritative implementation and approved mapping. | All four categories **NOT YET IMPLEMENTED**. No schema result changes this status. |

The approved K-41 allowlist remains exactly `EXPLICIT_ACKNOWLEDGEMENT`, `REFLECTION_SUBMITTED`, `MODULE_QUIZ_PASS`, and `MODULE_PROJECT_APPROVED`. No fifth category is allowed. Quiz/Project remain Module-level; any Lesson mapping requiring a new business relationship needs the applicable separate PO approval. Publication or learner completion remains blocked for affected scope until approved criteria and validators exist.

## 12. Deployment Sequence and Stop Conditions

This is a conceptual control sequence only. Commands, environment names, operator names, and maintenance windows are **NOT DOCUMENTED** and are not supplied here.

| Gate / stage | Required precondition or action | Evidence required to proceed | Stop condition / decision |
|---|---|---|---|
| 1. Design review | Review the Technical Specification and this Migration Plan; keep PROPOSED details distinct from APPROVED PO decisions. | Approval record and closed/accepted technical OPEN list. | Any unresolved tuple or PO conflict stops design finalization; escalation owner is assigned through governance. |
| 2. Migration authoring authorization | Obtain separate explicit authorization before creating migration artifacts. | Recorded scope and authoring authorization. | Plan approval alone is insufficient. |
| 3. Preflight authorization | Obtain separate authorization for live read-only target inspection. | Approved target identity and permitted inspection scope. | No target inspection or query without this authorization. |
| 4. Backup readiness gate | Supply and review §7 backup, consistency, and restore evidence. | Approved backup/restore evidence bundle and assigned reviewers. | Missing evidence or failed restore verification blocks execution. |
| 5. Pre-migration verification | Compare actual target schema, data preconditions, and ledger to approved expected state. | Target-specific evidence bundle; exact types, keys, indexes, triggers, data conditions, and history comparison recorded. | Any drift, duplicate/NULL conflict, unexpected ledger/object, incompatible type, or unexplained legacy impact stops. |
| 6. Execution authorization | Obtain separate explicit database execution authorization after design, operational, and PO gates. | Recorded execution authorization, target, and responsible decision roles. | Authorization does not arise from any prior approval. |
| 7. Migration stages | Follow only the final separately approved DDL order derived from §5. At each authorized stage, capture object and ledger state. | Stage-specific schema/ledger evidence and reviewer sign-off according to the approved runbook. | Any error, interruption, failed assertion, partial state, or evidence gap stops; apply §8. |
| 8. Post-migration verification | Evaluate all applicable AC-SCH, AC-DATA, AC-LEG, and AC-LED criteria; keep AC-SVC and AC-SVC-02 distinct. | Reviewed verifier/evidence results, failures dispositioned under separate approval. | Any failed or missing result blocks schema acceptance; service readiness remains separate. |
| 9. Closeout and handoff | Record final schema/ledger/history/recovery status and unresolved service/K-41 limitations. | Approved closeout record, timestamp, reviewer identity, and operational handoff owner. | Do not represent publication/completion or restore readiness unless independently verified. |

### Mandatory stop conditions

Stop before further DDL on any target identity mismatch, unexpected schema or ledger drift, duplicate or NULL values that block required keys, incompatible declarations, missing supporting indexes, failed acceptance assertion, unexplained legacy impact, unavailable required backup evidence, or unassigned operational authority. Stop after any DDL error or process interruption until actual schema and ledger are reconciled. A process exit code or ledger row alone does not prove success.

Stop notification route, named technical decision-maker, operations approver, and service owner are **OPEN — requires explicit assignment**. Do not proceed while an escalation is awaiting a decision.

## 13. Resume, Forward Repair, and Restore Decision Process

Resume, forward repair, or restore is not automatic. The decision record must identify the target, evidence sources, last confirmed successful state, state classification from §8, data/schema impact, options considered, approver, and authorization reference.

1. Freeze further migration activity after an error, interruption, mismatch, or uncertain result.
2. Under separate authorization, collect actual schema/object inventory and ledger evidence; preserve runner/log evidence where available. Do not infer state from a process exit code or ledger row alone.
3. Classify the state using §8. If the last successful state cannot be established, classify it as indeterminate and do not retry.
4. Reconcile expected objects and actual definitions against the final approved technical specification and expected migration subset.
5. Determine whether a reviewed forward repair is technically supportable. It requires a separately approved repair plan and execution authorization. Do not alter migrations 0001–0010 or manually adjust ledger records by assumption.
6. Consider restore escalation if schema/data integrity cannot be established or a safe forward repair is not supportable. Restore capability itself is **NOT VERIFIED** until §7 evidence is supplied and accepted. No restore is authorized by this plan.
7. Resume only after state classification, reconciled evidence, backup/restore decision, explicit approval by assigned authorities, and separate execution authorization are recorded.
8. Re-run the applicable acceptance evidence after repair or continuation and record closeout; do not waive failed or missing criteria by assumption.

The migration runner's replay/idempotency behavior is **NOT VERIFIED**. Until established by an authoritative implementation review, automatic retry is prohibited in all states that could involve prior DDL.

## 14. Risk Register

| ID | Category | Risk | Finding / mitigation | Status |
|---|---|---|---|---|
| OR-01 | Backup and restore | **HIGH** | Scope, consistency method, verification, restore acceptance, retention objectives, and role assignments require operations input; §7 gates execution on reviewed evidence. | OPEN |
| OR-02 | Partial DDL | **HIGH** | Multi-statement partial application is possible; §8 requires stop, object/ledger reconciliation, and separately approved forward repair or restore escalation. | OPEN |
| OR-03 | Migration state and retry | **HIGH** | Runner-specific ledger/retry/idempotency behavior is NOT VERIFIED; no automatic retry before reconciliation. | NOT VERIFIED |
| OR-04 | Acceptance evidence | **MEDIUM** | §9 establishes criteria and pass/stop evidence classes; actual verifier and results remain future work. | NOT VERIFIED |
| OR-05 | Cross-document consistency | **MEDIUM** | Design tuples, Class-owned Version derivation, and conceptual dependency order are reconciled to the current Technical Specification proposal; proposal approval remains outstanding. | PROPOSED |
| OR-06 | Target/history evidence | **MEDIUM** | §10 specifies the evidence bundle; current target schema/ledger and immutable-file comparison are not supplied. | NOT VERIFIED |
| OR-07 | Service/application acceptance | **HIGH** | Overall service/application readiness remains OPEN; relevant implementation and verification evidence is not established by these documents. Schema acceptance does not establish service/application readiness, which requires its own implementation and verification evidence. All four approved K-41 evidence categories remain NOT YET IMPLEMENTED and do not become ready through schema acceptance. | OPEN |
| OR-08 | Deployment sequence and authority | **MEDIUM** | §12 defines conceptual gates and stop conditions; named owners/escalation route are not established. | OPEN |
| OR-09 | Resume, repair, restore | **HIGH** | §§8, 13 prohibit blind retry and require state reconciliation and explicit approval; restore capability and decision authority remain unverified/open. | OPEN |

**CRITICAL:** None identified from static documentation. No migration is underway or authorized. Reassess if execution is proposed while any HIGH item remains unresolved.

## 15. Outstanding Questions and Required Inputs

The following inputs must be supplied by their responsible authorities; this plan does not invent them:

- **Operations owner:** backup technology and scope; consistency method; retention; RPO/RTO if established; backup verification evidence; restore rehearsal and acceptance; evidence location and reviewer.
- **Database/technical owner:** final reviewed Technical Specification; final migration/DDL package after separate authoring authorization; exact runner behavior and replay/idempotency evidence; final verifier and object/ledger reconciliation evidence format.
- **Operations and technical authority:** names/roles for preconditions, stage sign-off, stop notification, failure classification, forward repair, restore decision, resumption, and closeout. **OPEN — requires explicit assignment.**
- **Deployment owner:** approved environment and any required maintenance window; neither is documented here. **OPEN.**
- **Target owner:** approved target identity and separately authorized live-read/preflight scope. Current target state is **NOT VERIFIED**.
- **Service/storage owners:** implementation and verification evidence for the five approved standards, lifecycle/authorization behavior, and File readiness/delivery.
- **Product/editorial owner:** any required new Lesson-to-Quiz/Project mapping or business-rule change. Do not introduce one by technical assumption.
- **Migration reviewer:** immutable history evidence for 0001–0008 and the broader 0001–0010 boundary, plus the approved target-specific ledger/schema/legacy evidence bundle.

Technical details left OPEN by the Technical Specification—including content fields, physical declarations, nullability, final names, Reflection body nullability, and LessonProgress lifecycle—remain OPEN. Do not resolve them by inference or claim they require a new PO decision unless they change an approved business invariant.

## 16. Final Readiness Assessment

**Status: NOT READY FOR EXECUTION AUTHORIZATION.** This revised document provides an operational state matrix, acceptance-to-evidence criteria, target/immutable-history bundle, conceptual sequence, stop conditions, and resume/repair/restore decision controls. It does not establish the missing operational inputs or prove any target-specific condition.

The Technical Specification remains DRAFT and its FK/index/whitespace implementation details remain proposals pending review. Backup and restore readiness is not established. Runner-specific behavior is NOT VERIFIED. Current target identity/schema/ledger are NOT VERIFIED. Named operational authorities remain OPEN. All four K-41 categories remain NOT YET IMPLEMENTED. These are execution and service-readiness boundaries, not new PO decisions.

This plan may be reviewed by the Product Owner as a draft design/operational planning document. Any approval of this plan must not be interpreted as approval of the Technical Specification, migration authoring, live preflight, database execution, backup, or restore. The separate authorization gates in §2 remain mandatory.

## 17. Explicit Out-of-Scope Activities

This revision is documentation-only. No SQL or migration file was created, changed, deleted, or executed. No database, schema, table, column, index, constraint, or data was changed or inspected. No live database connection, query, preflight, backup, restore, migration, rollback, seed, reset, source-code change, or test was performed. No Git commit, amend, rebase, reset, checkout, clean, push, or other history operation was performed.

This document is not permission to author SQL, modify schema, inspect a live database, or execute a migration. It does not change any approved Product Owner decision or claim the current target is at the historical Phase 03 baseline.
