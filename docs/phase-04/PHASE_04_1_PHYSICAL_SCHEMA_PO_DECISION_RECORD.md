# Phase 04.1 — Physical Schema PO Decision Record

**Stage status:** `PHYSICAL SCHEMA DECISION CLOSURE — PO DECISIONS RECORDED`
**Record scope:** PO-PS-01 through PO-PS-07 and their relationship to prior approved decisions
**Approval boundary:** Documentation/design only. No migration, schema, database, data, or implementation authorization is granted here.

Labels in this record are used as follows: **APPROVED**, **RECOMMENDED**, **OPEN DECISION**, **BLOCKED**, **UNKNOWN**, and **SUPERSEDED**. A recommendation or unresolved item is never promoted to **APPROVED** by this record.

## 1. Executive Summary

This record formalizes PO-PS-01 through PO-PS-06 from the Physical Schema closure and the later additive PO-PS-07 decision. **PO-PS-01 through PO-PS-07 are APPROVED** as design decisions, with their implementation limits preserved. Historical documents remain unchanged and continue to be the audit trail.

The new authority rule is narrow: PO-PS decisions take precedence only over older statements that directly conflict within the same scope. PO-H06 through PO-H10, the Phase 03 FINAL APPROVED baseline, and the Stage 1 approved design remain in force wherever they do not conflict. K-41 and K-42 are not superseded by PO-PS decisions.

The approved decisions close the architecture and seven physical-design decisions within their defined scopes. PO-PS-07 is additive: it approves explicit `curriculum_version_id` storage in LessonProgress and Reflection and does not supersede or reopen PO-PS-01 through PO-PS-06 or PO-H06 through PO-H10. The Product Owner has also approved the five Standard Technical Decisions STD-URL, STD-LABEL, STD-REFCFG, STD-ARCH, and STD-FILE recorded in §19. LessonProgress state details, exact composite constraints/indexes, and other implementation-specific details remain open. The K-41 readiness audit is complete and records validator implementation as **NOT YET IMPLEMENTED — EXPECTED BASELINE GAP**; the four-category allowlist and completion principles remain approved. K-42 was explicitly **REAFFIRMED** by the Product Owner on 2026-11-30 without substantive changes; this separate addendum resolves the OPEN / UNRESOLVED authority conflict recorded for the closure gate. Reaffirmation is a design decision, not migration or implementation authorization.

The consolidated technical decision closure package records these decisions and remaining dependencies. The next step is Product Owner review. Migration Plan, DDL, migration execution, schema changes, backfill, and implementation remain unauthorized.

## 2. Approval Authority and Scope

PO-PS-01 through PO-PS-06 are explicit Product Owner approvals from the physical-schema closure. PO-PS-07 is a later, additional explicit Product Owner approval dated 2026-12-01. Each applies only to its stated scope and is design approval, not implementation authorization. PO-PS-07 does not amend, replace, revoke, reopen, reinterpret, or supersede any prior decision.

This record archives the PO decisions and reconciles the cited sources as part of the three-document scope for this task. It does not revise the Technical Design, Technical Blueprint, Physical Schema Decision Review, Decision Log, Phase 03 report, schema contract, migrations, code, or data.

## 3. Reference Documents and Decision Hierarchy

The review used the current contents of:

1. `docs/phase-04/PHASE_04_1_TECH_DESIGN.md`
2. `docs/phase-04/PHASE_04_1_TECHNICAL_BLUEPRINT.md`
3. `docs/phase-04/PHASE_04_1_PHYSICAL_SCHEMA_DECISION_REVIEW.md`
4. `docs/srs/phase-2-curriculum/DECISION_LOG.md`
5. `docs/database/PHASE_03_VALIDATION_REPORT.md`
6. Migrations `bakatkita-db/db/migrations/0001` through `0010`
7. `bakatkita-db/db/contract/schema-contract.json`

Decision authority for Phase 04.1, within the relevant scope:

1. Latest explicit PO decision for that scope, including additive PO-PS-07 and PO-PS-01 through PO-PS-06.
2. Earlier approved PO decisions that do not conflict with the latest decision.
3. Approved design/approval artifacts that do not conflict with PO decisions.
4. `DECISION_LOG.md` as historical decision record and trace of prior approvals.
5. Technical recommendations without PO approval.
6. Unapproved assumptions or implementation interpretations.

This hierarchy does not authorize Codex to create a new Product Owner decision. A conflict outside the specific PO-PS scope, or one that cannot be resolved under this hierarchy, remains an **OPEN DECISION**. PO-PS-07 resolves only whether `curriculum_version_id` is physically stored in LessonProgress and Reflection; exact constraints, indexes, SQL, and implementation remain outside its approval.

**APPROVED baseline fact:** Phase 03 is FINAL APPROVED at 57 tables, 107 FKs, and 45 composite FKs; all FKs use RESTRICT on update and delete. Migrations 0001–0010 remain immutable. The schema contract declares a snapshot of the isolated MySQL 8.4.3 schema after migrations 0001–0010. No live database was inspected for this record.

## 4. PO-PS-01 — Parent Candidate Unique Keys

**Status: APPROVED.**

The Product Owner approves adding these parent candidate keys:

- `UNIQUE (id, class_id, curriculum_version_id)` on `enrollments`.
- `UNIQUE (id, curriculum_version_id)` on `classes`.

The approved rationale is to support standard composite FK references for the full Program Enrollment/Class/Version identity. Migrations 0001–0010 are immutable; the keys may be added only through a later forward-only Phase 04 migration with separate authorization. Non-unique or partial referenced keys are not an acceptable substitute.

Static baseline evidence in the Physical Schema Decision Review and contract shows the exact keys are absent. Existing unique indexes are `uq_enrollments_class_program_version(id,class_id,program_id,curriculum_version_id)` and `uq_classes_program_version_tuple(id,program_id,curriculum_version_id)`; the requested subsets skip an interposed `program_id` and are not the exact referenced keys. `modules(id,class_id)` is already available as `uq_modules_1`.

Names, implementation order, and index build details remain **OPEN / implementation-specific**. The approved keys have **not** been implemented. A later, separately authorized preflight must verify the baseline and live schema, data compatibility, exact types/signedness, key names, and MySQL 8.4.3 FK compatibility before any migration execution. This approval does not authorize a migration or schema change.

## 5. PO-PS-02 — Lesson Physical Structure

**Status: APPROVED.**

Approved physical direction:

- `id BIGINT UNSIGNED`.
- `module_id` and explicit `class_id`.
- Positive `position`, unique within one Module.
- `is_required BOOLEAN NOT NULL` with no default.
- Lesson follows the CurriculumVersion lifecycle and has no independent publication lifecycle.
- Lesson content fields remain an **OPEN DECISION**.
- Lesson-to-Module/Class composite FK must use valid referenced keys.

The Physical Schema Decision Review's corresponding recommendation is therefore **APPROVED**. Exact constraint/index names, FK DDL, and supporting index layout remain **OPEN / implementation-specific**. The current baseline provides `modules(id,class_id)` as the referenced unique key; no Lesson table exists yet. The pilot publication rule that requiredness is explicit remains active.

This decision does not approve content fields, completion criteria, LessonProgress status, evidence storage, or a publication implementation. K-41 remains separate.

## 6. PO-PS-03 — LessonResource Physical Structure

**Status: APPROVED.**

Approved physical direction:

- Each resource has exactly one locator: a File or an HTTP/HTTPS URL.
- Both locators may not be set together; neither may be absent.
- `position` is unique per Lesson.
- Do not store a `type` field when it only duplicates the locator kind.
- File readiness, ownership, purpose, and entitlement are service-contract validations.
- No server-side fetch or proxy for external URLs.

The corresponding exactly-one-locator, per-Lesson-ordering, no-redundant-type, and no-fetch recommendations in the Physical Schema Decision Review are now **APPROVED**. The existing Material locator CHECK is not a substitute: migration 0009 permits both locators to be NULL and therefore does not enforce the new resource rule.

At the time PO-PS-03 was recorded, URL and label maxima remained open. They are now closed as design decisions by STD-URL and STD-LABEL in §19. Exact physical columns/FKs, URL parser edge handling and implementation details remain open. The current Files table establishes File row identity but does not prove readiness or entitlement; database FK existence alone is insufficient. STD-FILE approves `MATERIAL` purpose reuse while readiness mechanisms remain an external/service implementation dependency.

## 7. PO-PS-04 — Reflection Physical Structure

**Status: APPROVED.**

Approved physical direction:

- `body TEXT`.
- One Reflection per Enrollment/Lesson.
- Absolute trimmed length bounds: 20–2000 characters.
- Effective configurable limit is validated by the service and cannot exceed those absolute bounds.
- Reflection remains optional and unscored; the latest answer replaces the prior answer; no revision history.
- Lifecycle follows PO-H08: write after Lesson start while Enrollment is ACTIVE; read-only after COMPLETED or ARCHIVED.

The Physical Schema Decision Review's `TEXT` and one-current-answer direction are now **APPROVED**. STD-REFCFG in §19 closes the configuration source rule; the variable name and exact service mechanism are implementation details, while database CHECK details remain open. A future CHECK and service validation must not disagree with the approved absolute bounds or configured effective cap. This approval does not authorize implementation or a database constraint.

## 8. PO-PS-05 — Trigger Strategy

**Status: APPROVED.**

Do not add new triggers while integrity can be enforced using FKs, UNIQUE, CHECK, and service transactions. Existing triggers on Enrollment and Module remain in place. Migrations 0009 and 0010 are immutable. Any future invariant that cannot be enforced with those mechanisms requires a separate technically justified trigger proposal and approval. Existing triggers must not be duplicated, removed, or changed under this decision.

The “no new trigger currently recommended” conclusion in the Physical Schema Decision Review is now **APPROVED**. Static migration/contract evidence identifies `trg_enrollments_validate_bi`, `trg_enrollments_validate_bu`, `trg_modules_validate_program_bi`, and `trg_modules_validate_program_bu` from migration 0010. Child INSERTs to future LessonProgress/Reflection tables do not invoke those table-specific Enrollment/Module triggers; their tuple integrity is to be enforced declaratively, while authorization/lifecycle rules belong to services. The Phase 03 report records that its isolated baseline schema verifier matched the trigger contract. No live trigger inspection was run here.

## 9. PO-PS-06 — Legacy Coexistence

**Status: APPROVED.**

Keep `materials`, `material_progress`, `module_progress`, `quizzes`, `quiz_attempts`, `projects`, `project_progress`, and all legacy relationships. Do not automatically map Material to Lesson. Do not overwrite, delete, move, or reassign historical progress. Quiz and Project remain Module-level. Each new Enrollment has its own progress chain. PO-H10's immutable source-ID mapping ledger and quarantine rules continue to apply if any future mapping is separately authorized.

The coexistence recommendation in the Physical Schema Decision Review is now **APPROVED**. Legacy Material references, including `enrollments.last_accessed_material_id`, remain intact. This does not authorize backfill, content conversion, or retirement of legacy tables.

## 10. Decision Reconciliation Matrix

| Decision ID | Decision | Source | Status before this record | Status after this record | Supersession | Impact |
|---|---|---|---|---|---|---|
| PO-PS-01 | Add exact Enrollment and Class candidate unique keys | Latest explicit PO direction in supplied closure instruction | **RECOMMENDED** in physical review | **APPROVED** | None | May inform a future forward-only migration after separate authorization; not implemented. |
| PO-PS-02 | Lesson physical identity, ordering, requiredness, and inherited lifecycle | Latest explicit PO direction | **RECOMMENDED** in physical review; concept partly present in PO-H06 | **APPROVED** | Refines, does not supersede PO-H06 | Content fields and implementation constraints remain open. |
| PO-PS-03 | Resource locator, ordering, type, and access rules | Latest explicit PO direction | **RECOMMENDED** in physical review; concept present in PO-H07 | **APPROVED** | Refines, does not supersede PO-H07 | URL/label limits are closed by STD-URL/STD-LABEL; service readiness implementation remains. |
| PO-PS-04 | Reflection `TEXT`, one current row, absolute length/config semantics | Latest explicit PO direction | **RECOMMENDED** in physical review; behavior in PO-H08 | **APPROVED** | Refines, does not supersede PO-H08 | Configuration policy is closed by STD-REFCFG; database/service implementation remains. |
| PO-PS-05 | No new triggers unless declarative/service mechanisms are insufficient | Latest explicit PO direction | **RECOMMENDED** in physical review | **APPROVED** | None | Existing 0010 triggers preserved. |
| PO-PS-06 | Preserve legacy entities and relations; no auto mapping | Latest explicit PO direction | **RECOMMENDED** in physical review; principles in PO-H10 | **APPROVED** | Reinforces PO-H10 | No backfill or data movement authorized. |
| PO-PS-07 | Store `curriculum_version_id` explicitly in LessonProgress and Reflection (Option B) | Explicit Product Owner decision in current conversation, dated 2026-12-01 | Option A/Option B was OPEN in the readiness review | **APPROVED — OPTION B** | Additive; does not supersede PO-PS-01–06 or PO-H06–H10 | Logical identity columns are resolved; exact FKs, candidate keys, indexes, CHECKs, and implementation remain separate design/authorization work. |
| PO-H06 | Lesson identity/order/requiredness/lifecycle | Decision Log Section J, ratified 2026-11-22 | **APPROVED** | **APPROVED** | None | Continues except where PS-02 adds physical detail. |
| PO-H07 | Resource locator/access and legacy non-mapping | Decision Log Section J | **APPROVED** | **APPROVED** | None | Continues; PS-03 refines physical direction. |
| PO-H08 | Reflection product semantics | Decision Log Section J / K-13 | **APPROVED** | **APPROVED** | None | Continues; PS-04 adds approved body type and absolute bounds. |
| PO-H09 | LessonProgress identity, server-owned progress, evidence dependency | Decision Log Section J | **APPROVED** | **APPROVED** | None | Full tuple and K-41 dependency continue; PS-01 supplies approved parent keys, not child DDL. |
| PO-H10 | Immutable source-ID mapping ledger/quarantine | Decision Log Section J | **APPROVED** | **APPROVED** | None | Continues; no mapping is authorized now. |
| K-41 | Required Lesson completion criteria/publication gate; evidence implementation details | Decision Log Sections H, F, J; focused validator readiness audit | Publication gate **APPROVED**; evidence/validator details **BLOCKED** | Gate and principles remain approved; validator audit complete with expected baseline gaps | Not superseded by PO-PS | Preserve publication rule; audit does not authorize evidence schema or implementation. |
| K-42 | Project attempt-number target and semantics | Decision Log Section H and J; PO reaffirmation addendum dated 2026-11-30 | Historical detailed decision **APPROVED**; explicitly **REAFFIRMED** without substantive changes | **REAFFIRMED — 2026-11-30** | Resolves the closure-gate authority/status conflict; historical source remains unchanged | Design is settled; migration and implementation still require a separate forward-only migration and explicit authorization. |

## 11. Historical Decision Supersession Register

No content is removed or edited in the source documents. Supersession is recorded here only.

| Historical statement | Source and prior status | New authority | Status/effect |
|---|---|---|---|
| `DECISION_LOG.md` opening statement says the Decision Log is the source of truth and applies until a proposal revises it | Decision Log header, historical blanket authority | PO-PS-01 through PO-PS-06 and the explicit decision hierarchy in this record | **SUPERSEDED** only as a blanket precedence rule for the same Phase 04.1 physical-schema scope. The Decision Log remains the historical decision source; non-conflicting approved decisions remain in force. |
| Physical recommendations for parent candidate keys, Lesson, LessonResource, Reflection, trigger strategy, and legacy coexistence | `PHASE_04_1_PHYSICAL_SCHEMA_DECISION_REVIEW.md` | Corresponding PO-PS-01 through PO-PS-06 | Prior **RECOMMENDED** conclusions are now **APPROVED** within the exact scope stated by each PO decision. No historical evidence is deleted. |
| K-41 completion evidence/validator is unresolved | Decision Log PO-H09/K-41 and Phase 04.1 review | K-41 decisions remain unchanged; focused readiness audit recorded separately | **Not superseded.** K-41's approved publication gate and four-category allowlist remain active. The audit classifies absent Lesson validators as expected baseline gaps; evidence schema, criteria, retry/aggregation, and completion implementation remain blocked pending their scoped design and authorization. |
| K-42 has a detailed BIGINT/NULL/default and attempt-allocation decision | Decision Log K-42 row and Section J; historical approval predates this addendum | Product Owner reaffirmation dated 2026-11-30, recorded separately below | The prior OPEN / UNRESOLVED closure-gate status is **RESOLVED** by explicit reaffirmation. K-42 is **REAFFIRMED**, not superseded or substantively changed; Decision Log remains preserved as historical source authority. |
| LessonProgress/Reflection Version storage had alternative physical layouts | Technical Blueprint §8 and the prior Migration Readiness Review; Option B was previously only recommended | Additive PO-PS-07, explicitly approved 2026-12-01 | **RESOLVED — OPTION B APPROVED.** Store `curriculum_version_id` explicitly in both entities. This resolves only the storage choice and does not approve exact FK/index/DDL definitions. |

No direct contradiction was found between PO-PS-01 through PO-PS-07 and PO-H06 through PO-H10. PO-PS-07 is additive; all prior decisions remain active and unchanged. No K-41 or K-42 decision is superseded by PO-PS.

## 12. Remaining Open Decisions

These are grouped to prevent each detail from creating a separate administrative document. Items marked APPROVED are closed design decisions; remaining recommendations stay proposals until approved.

### A. Standard Technical Decisions

| Item | Current recommendation | Reason and impact | Dependency / closure path |
|---|---|---|---|
| STD-URL — LessonResource URL maximum | **APPROVED:** 2048 characters at API and storage; parsed HTTP/HTTPS only; reject malformed/unsupported schemes; no fetch/proxy; preserve path/query semantics; valid URL does not establish destination safety or availability. | Settles the bound and core handling without claiming external destination safety. | Enforce consistently at implementation; no further approval requested. |
| STD-LABEL — LessonResource label maximum | **APPROVED:** 255 characters at API and storage; consistent Unicode character count; UI may wrap or visually truncate, but storage must not silently truncate. | Preserves stored content while giving consistent boundary behavior. | Enforce consistently at implementation; no further approval requested. |
| STD-REFCFG — Reflection configuration | **APPROVED:** server-side environment variable controls the effective limit; integer 20–2000 inclusive; server-validated; clients cannot override; invalid value has no silent fallback; variable name is an implementation detail. Preserve optional, unscored, latest-answer-only semantics. | Establishes one server authority without inventing a business default or variable name. | Implement and validate configuration; no further approval requested. |
| STD-ARCH — Completed/Archived entitlement | **APPROVED:** apply K-10 to Lesson and LessonResource; COMPLETED/ARCHIVED may read eligible historical materials without sequence, cannot mutate LessonProgress, Reflection, Quiz or Submission, and Version must be PUBLISHED or ARCHIVED, never DRAFT. ACTIVE follows approved lifecycle rules. | Extends the approved entitlement rule to the new resource model. | Implement at service/delivery boundaries; no further approval absent a proposed substantive exception. |
| LessonProgress non-completion status vocabulary | **RECOMMENDED:** do not select a DB ENUM or CHECK vocabulary before the consolidated lifecycle contract; keep the state server-owned and define start/non-completion transitions together. | PO-H09 leaves names/transitions open; Stage 1 permits START only until completion rules are approved. Premature values create immutable schema/API coupling. | Depends on K-41 for completion states, but non-completion behavior may be specified without inventing completion criteria. Consolidate with PO-H09. |
| Reflection database CHECK vs service validation | **RECOMMENDED:** DB CHECK enforces trimmed absolute 20–2000 bounds; service enforces the configured effective cap and write lifecycle. | Static CHECK cannot read application configuration; the hard ceiling protects all writers while service can set a lower effective maximum. | Verify MySQL 8.4 expression behavior and ensure write paths use same character semantics. PO-PS-04 is approved; exact constraint remains unimplemented. |
| Constraint naming convention | **RECOMMENDED:** explicit `fk_<child>_<parent>_<identity>`, `uq_<table>_<scope>`, and `chk_<table>_<rule>` patterns; keep names within MySQL limits and check schema-wide FK name collisions. | Predictable names improve diagnostics and verifier coverage. PO-PS-01 specifically leaves final names unsettled. | Final names belong in Migration Plan after collision review, not a new PO decision unless project standards conflict. |
| Supporting indexes / redundancy | **RECOMMENDED:** use the exact approved parent UQs; inspect every child FK's leftmost column order; add only necessary child indexes and avoid duplicate prefixes. | Candidate UQs on `enrollments` and `classes` are logically redundant with `id` PK but approved as exact referenced keys. They incur storage/write cost. | Final index catalog and size/write estimate are implementation-specific; preflight before execution. |
| STD-FILE — File purpose/readiness/ownership | **APPROVED:** reuse existing `MATERIAL` purpose; do not add a purpose solely for LessonResource. FK proves identity/relation only. Service checks authorized owner/system actor, compatible purpose, completed upload, durable object availability, safety/readiness or moderation, entitlement at delivery, and deletion/takedown restrictions. | Resolves purpose while preserving the distinction between a File row and a ready/authorized object. | Readiness mechanisms remain an implementation/external storage dependency; no further approval of purpose requested. |
| URL normalization and validation | **RECOMMENDED:** parse on the server with a standards-aware URL parser; allow only HTTP/HTTPS; reject credentials/unsupported schemes/control characters; document any normalization without rewriting path/query semantics or fetching the URL. | Prefix CHECK alone allows malformed URLs and does not fully specify case/encoding; external URL must remain a direct link, never a server fetch/proxy. | Exact canonicalization, internationalized host, redirect, and link-rendering policy remain **OPEN technical details** within approved STD-URL; the 2048-character maximum is closed. |

### B. Product Owner Decisions / External Dependencies

- **K-41 — AUDITED; IMPLEMENTATION BLOCKED:** the required-Lesson publication gate, criterion/server-authority principles, and four-category allowlist are approved. The completed focused audit found no Lesson validators as expected because the baseline has no Lesson entities. Criteria, validator/storage implementation, retries, aggregation, and completion timestamp details remain learner-completion dependencies; they are not blanket prerequisites to drafting a schema-focused Migration Plan.
- **K-42 — REAFFIRMED on 2026-11-30:** the Product Owner reaffirmed the historical decision without substantive changes, resolving the closure-gate authority/status conflict. A separate forward-only migration and explicit implementation authorization are still required before implementation.
- **Lesson editorial/content fields — OPEN DECISION:** content body/media model and the outstanding Program 01 lesson material are not authorized by physical schema approval.
- **File readiness — OPEN external dependency:** define/prove the approved service checks for upload completion, durable object availability, safety/readiness, and deletion/takedown behavior. `MATERIAL` purpose reuse is approved; a DB File FK cannot prove readiness or entitlement.
- **Archived LessonResource entitlement — APPROVED under STD-ARCH:** apply K-10 to Lesson content and resources; seek PO review only for a proposed substantive exception.
- **Other business decisions:** no additional business policy is inferred. If consolidated review identifies a new business choice, it must be explicitly referred to the PO rather than resolved as a technical assumption.

### C. Implementation-Specific Decisions

These are technical specification details for a future Migration Plan or implementation design, after separate authorization to draft that plan; they are not separate PO decisions now:

- Final constraint/index names after collision check.
- DDL dependency ordering and exact syntax.
- Exact preflight query text and operational runbook.
- Test fixture IDs and assertion names.
- Recovery/rollback mechanics and execution estimate.
- Index storage/write impact measurements on the intended target.
- Schema contract/verifier update mechanics.
- Migration execution and release sequencing.

## 13. K-41 and K-42

### K-41 — Completion Evidence

**Status: AUDITED — EXPECTED BASELINE GAPS; implementation remains BLOCKED.** The approved publication rule remains in force: every Required Lesson must have a valid structured server-verifiable criterion before CurriculumVersion publication. The four-category allowlist and server-authoritative principles are approved. The focused audit found no production Lesson validator, as expected because the approved baseline has no Lesson tables. Actual Lesson criteria, validator components, evidence storage, retries, aggregation, and completion timestamp behavior remain scoped design/implementation dependencies; the audit does not authorize implementation.

The publication gate and exact four-category pilot allowlist are approved. Validator readiness is assessed in `PHASE_04_1_K41_VALIDATOR_READINESS_AUDIT.md`; absent Lesson tables and validators are expected baseline gaps. Do not treat this approval or audit as implementation authorization, and do not add completion constraints or learner-completion behavior before the applicable schema and implementation work is separately authorized.

### K-42 — Project Attempt Number

**Status: REAFFIRMED — 2026-11-30.** The Product Owner explicitly reaffirmed historical K-42 without substantive changes. This separate addendum resolves the OPEN / UNRESOLVED authority conflict previously identified for the consolidated closure gate. `DECISION_LOG.md` is not rewritten; its K-42 entry remains the historical source authority, now reaffirmed by this dated PO record.

The reaffirmed design is:

1. `project_progress.current_attempt_no` target type: `BIGINT UNSIGNED`.
2. `submissions.attempt_no` target type: `BIGINT UNSIGNED`.
3. `project_progress.max_attempts` is nullable and has no default; `NULL` means no business attempt limit. Numeric values remain server-validated. **No physical data type for `max_attempts` is inferred or approved by this reaffirmation.**
4. Attempt allocation locks the `project_progress` row, increments the counter, and inserts the submission in one transaction.
5. Preserve unique `(project_progress_id, attempt_no)` and one-open-submission protection.
6. Attempt numbers must never be reset, decreased, or reused.
7. Reject submissions after Project status `APPROVED`; preserve history and progress for `REVISION`.
8. Overflow or insert failure rolls back the entire transaction without wraparound or partial state.
9. Migrations 0001–0008 remain immutable. Future implementation requires a separate forward-only migration and explicit authorization.

This is a design decision only. It does not authorize a migration, schema change, data conversion, or application implementation. Existing baseline data conversion feasibility remains subject to a separately authorized preflight.

## 14. Migration Readiness Gate

This section records prerequisites only. It is not a migration plan and no query/preflight was run.

### 14.1 Approved Baseline Inputs

The following may be carried as approved design inputs:

- **APPROVED:** Alternative C — dedicated Program learning entities coexist with legacy entities.
- **APPROVED:** PO-PS-01 through PO-PS-07 within their stated scopes; PO-PS-07 is additive and selects explicit Version storage in LessonProgress and Reflection.
- **APPROVED:** PO-H06 through PO-H10 except where directly refined by PO-PS decisions; none are wholly superseded.
- **APPROVED:** Phase 03 FINAL APPROVED baseline and immutable migrations 0001–0010.
- **APPROVED:** Stage 1 Technical Design FINAL APPROVED for Program enrollment/catalog scope, subject to PO-PS hierarchy where directly applicable.
- **APPROVED:** Enrollment is one attempt boundary; each new Enrollment gets its own progress chain.
- **APPROVED:** legacy coexistence, no automatic mapping, and preservation of prior history.
- **APPROVED:** composite identity constraints, valid referenced keys, RESTRICT behavior, and no new triggers while declarative/service mechanisms suffice.

### 14.2 Remaining Design Decisions

The five approved Standard Technical Decisions are recorded in Sections 12A and 19 and require no repeat approval. The focused Migration Readiness Review is complete, and PO-PS-07 resolves the Option A/Option B identity-storage question in favor of Option B. Exact composite FKs, UQs, indexes, CHECKs, type/nullability, compatibility, ordering, verifier, and recovery details remain technical specification dependencies. K-41, editorial, and File-readiness dependencies continue within their respective publication, delivery, and learner-completion scopes. Migration Plan drafting requires separate explicit Product Owner authorization; migration execution requires separate authorization and preflight. Neither is authorized here.

### 14.3 External Blockers and Their Scope

| Dependency | Status | Specific impact |
|---|---|---|
| Focused Migration Readiness Review | **COMPLETE** | The review is recorded in `PHASE_04_1_MIGRATION_READINESS_REVIEW.md`; PO-PS-07 resolves the identity-storage choice in favor of Option B. |
| Remaining technical specification | **OPEN** | Exact composite FKs, UQs, indexes, CHECKs, type/nullability, compatibility, ordering, verifier, and recovery details remain to be specified. These are technical dependencies for any future schema-focused Migration Plan. |
| K-41 validator components | **AUDITED — EXPECTED BASELINE GAP; implementation BLOCKED** | The baseline has no Lesson entities or validators. Publication and learner completion remain blocked until applicable criteria and validators are ready; these scoped gaps do not by themselves require completion before drafting a schema-focused Migration Plan. |
| K-42 attempt-number implementation | **DESIGN REAFFIRMED — IMPLEMENTATION NOT AUTHORIZED** | The 2026-11-30 reaffirmation resolves the authority conflict and fixes the design semantics. Any implementation still requires a separate forward-only migration, explicit authorization, and authorized preflight; it does not change PO-PS approved Lesson/Resource/Reflection decisions. |
| Lesson content/editorial specification | **OPEN DECISION** | Blocks final Lesson content columns and publication completeness; does not invalidate approved identity/ordering/requiredness direction. |
| File readiness contract | **OPEN external dependency** | STD-FILE approves `MATERIAL` purpose; upload completion, durable object availability, safety/readiness, delivery entitlement and takedown mechanisms still must be established for resource publication/access. |
| Archived new-resource entitlement scope | **APPROVED — STD-ARCH** | Apply K-10 to Lesson and LessonResource; any substantive exception requires a new PO decision. |
| Migration Plan drafting | **NOT AUTHORIZED** | Requires separate explicit Product Owner authorization. |
| Migration execution | **NOT AUTHORIZED** | Requires its own separate authorization and preflight before any execution. |

Do not use one unresolved item to block unrelated approved physical design unnecessarily; maintain dependencies at the feature/constraint level above. K-41, editorial, and File-readiness dependencies remain applicable within their respective scopes and are not blanket prerequisites to a schema-focused Migration Plan unless an approved decision explicitly requires that dependency.

### 14.4 Required Preflight Before Any Migration Execution

The later authorized preflight must cover:

- Confirm exact schema/database identity and that the target is the explicitly approved scratch/target environment.
- Verify the two approved candidate unique keys are absent/present as expected, including exact column order and uniqueness metadata.
- Check existing data for duplicate and NULL conditions relevant to the approved keys and new identity tuple.
- Verify all referenced/child FK columns for type, size, signedness, NULLability, engine, and collation where relevant.
- Check constraint/index/FK name collisions and maximum identifier lengths.
- Confirm dependency order for Lessons, Resources, Progress, and Reflection, with RESTRICT-only actions and no cycle.
- Verify Enrollment/Module trigger contract is preserved and no new trigger is introduced without separate approval.
- Determine schema contract/verifier expected updates and maintain Phase 03 history/checksums.
- Define schema/integrity assertions and service tests, including cross-Class/Version/Module/Lesson rejection and historical-row preservation.
- Estimate unique/child index storage and write overhead; identify online/offline DDL behavior.
- Define authorized migration recovery strategy, backup/recovery evidence, and transaction boundaries.

This is a checklist only. No SQL, DDL, DML, database query, migration plan, or execution was performed.

## 15. Consolidated Technical Decision Closure — Current Status and Handoff

The consolidated package is:

`PHASE 04.1 — CONSOLIDATED TECHNICAL DECISION CLOSURE`

It consolidates:

1. K-41 completion evidence and validator contract, preserving its approved publication gate.
2. The explicit K-42 reaffirmation, recorded separately from the unchanged historical Decision Log, with the migration/implementation authorization boundary preserved.
3. All Standard Technical Decisions from Section 12A.
4. Lesson editorial/content and storage decisions needed to complete physical design.
5. The completed focused Migration Readiness Review and its remaining technical specification dependencies.

Use one decision register; each item needs recommendation, rationale, impact, dependency, and explicit approval status. Reuse this record, the Technical Blueprint, and Physical Schema Decision Review rather than repeating the audit. Do not reopen PO-PS-01 through PO-PS-07 unless a fundamental technical conflict is found. A new conflicting decision requires PO escalation and cannot be changed unilaterally.

K-41 publication and category principles remain approved; category-specific validators and actual Lesson criteria remain implementation/editorial dependencies, as assessed in the completed audit. K-42 is REAFFIRMED by the explicit 2026-11-30 PO addendum; no further reaffirmation is requested. The five Standard Technical Decisions in §19 are explicitly approved design decisions, not approvals by inclusion. PO-PS-07 resolves Option A/Option B in favor of Option B. Exact composite FK, UQ, index, CHECK, type/nullability, compatibility, ordering, verifier, and recovery details remain technical specification dependencies. The focused Migration Readiness Review is complete. The next governance gate is final Product Owner review of the synchronized documents. Migration Plan drafting remains unauthorized unless separately and explicitly authorized by the Product Owner; migration execution remains separately unauthorized and requires its own authorization and preflight.

## 16. Risk and Dependency Register

| Risk/dependency | Consequence | State/response |
|---|---|---|
| K-42 reaffirmation mistaken for implementation authorization | Unauthorized or un-preflighted attempt schema changes | **Design REAFFIRMED 2026-11-30; implementation NOT AUTHORIZED.** Preserve the historical row and require a separate forward-only migration authorization and preflight. |
| K-41 validator components absent | Learner completion cannot yet be verified | **AUDITED — EXPECTED BASELINE GAP; implementation BLOCKED.** Preserve the publication gate; build and verify validators only after applicable design and migration work is separately authorized. |
| New parent unique keys not implemented | Composite FKs cannot use the intended exact standard keys yet | **APPROVED design / not implemented.** Separate forward-only migration authorization required. |
| File row exists without readiness/entitlement proof | Unready or unauthorized resource disclosure | **OPEN external dependency.** Service/storage contract required. |
| Legacy Material treated as Lesson | Incorrect progress translation/data loss | **APPROVED prohibition.** No automatic mapping; preserve all legacy relations. |
| Status vocabulary is prematurely fixed | API/schema lock-in before completion rules | **OPEN DECISION.** Consolidate with PO-H09 and K-41. |
| Archived entitlement is applied inconsistently | Learner access differs between legacy materials and new resources | **APPROVED STD-ARCH.** Enforce K-10 for Lesson/LessonResource; seek PO only for a substantive exception. |
| Indexes duplicated or too costly | Larger storage and write cost | **Implementation-specific.** Exact index catalog and impact estimate remain technical specification dependencies. |
| Trigger contract drift on a live database | Runtime differs from audited baseline | **UNKNOWN.** Current contract/report prove audited scratch only; no live DB inspection was authorized. |

## 17. Approval Boundary

This record does not authorize:

- A Migration Plan or SQL migration.
- DDL, DML, migration, reset, seed, database inspection, or database mutation.
- Changes to schema contract, migration runner/guard, migration 0001–0010, source code, or legacy data.
- Backfill, mapping, or content movement.
- Lesson, LessonResource, LessonProgress, or Reflection implementation.
- Publication or editorial clearance for Program 01.

Program 01 remains DRAFT at Rp0; publication remains blocked until editorial readiness blockers are resolved. Phase 04 implementation has not begun. Each later activity needs its own explicit scope and authorization.

## 18. Conclusion

**Stage status:** `PHYSICAL SCHEMA DECISION CLOSURE — PO DECISIONS RECORDED`.

1. **Architecture approved:** Alternative C, with dedicated Program learning entities alongside preserved legacy entities.
2. **Seven physical decisions approved:** PO-PS-01 through PO-PS-07, within their stated scopes and without implementation authorization. PO-PS-07 additively selects Option B and requires explicit `curriculum_version_id` identity storage in both LessonProgress and Reflection; it does not supersede PO-PS-01 through PO-PS-06 or PO-H06 through PO-H10.
3. **Historical record:** the Decision Log's blanket precedence statement is superseded only for this same Phase 04.1 physical-schema scope. PO-H06 through PO-H10 remain active. No source history was edited.
4. **Standard technical decisions:** STD-URL, STD-LABEL, STD-REFCFG, STD-ARCH, and STD-FILE are APPROVED as design decisions; their service/storage mechanisms still require implementation. Other content, status, and storage readiness details remain specifically identified for the relevant owner. The K-42 authority conflict is resolved by the dated reaffirmation.
5. **Blocked work:** K-41 completion evidence/validator implementation remains blocked, with its approved principles and exact four-category allowlist preserved. K-42 remains **REAFFIRMED — 2026-11-30**; migration and implementation remain unauthorized pending separate approval.
6. **Dependencies:** the focused K-41 audit records expected baseline validator gaps; actual criteria and validators remain dependencies for completion implementation, not prerequisites to designing their supporting schema. Editorial and File readiness dependencies apply to their respective scope. K-42 implementation separately requires forward-only migration authorization and preflight.
7. **Authorization:** no Migration Plan, migration, schema change, database operation, code change, or backfill is authorized.
8. **Current next governance gate:** final Product Owner review of the synchronized documents; the focused Migration Readiness Review is complete. Migration Plan drafting requires separate explicit Product Owner authorization. Migration execution requires its own separate authorization and preflight.

The focused Migration Readiness Review is complete and PO-PS-07 resolves the identity-storage choice in favor of Option B. Exact composite FKs, UQs, indexes, CHECKs, type/nullability, compatibility, ordering, verifier, and recovery details remain technical specification dependencies. K-41 validator, editorial, and File-readiness dependencies continue within their respective scopes. Migration Plan drafting and migration execution remain unauthorized under the separate boundaries above. This PO Decision Record, the consolidated closure, and the validator readiness audit record the synchronized decisions and remaining dependencies. Stop here for final Product Owner review.

## 19. Product Owner Standard Technical Decision Addendum

The Product Owner expressly approved the following five standard technical decisions in the current Phase 04.1 instruction. These are design decisions only. The instruction supplied no separate approval date; none is inferred here. They do not modify PO-PS-01 through PO-PS-06, PO-H06 through PO-H10, K-41, or K-42.

### STD-URL — LessonResource URL maximum (**APPROVED**)

- Maximum length is 2048 characters, enforced consistently at API and storage boundaries.
- Accept only parsed HTTP/HTTPS URLs; reject malformed URLs and unsupported schemes.
- Do not fetch or proxy external URLs.
- Preserve path and query semantics.
- A valid URL does not establish that its destination is safe or available.

### STD-LABEL — LessonResource label maximum (**APPROVED**)

- Maximum length is 255 characters, enforced consistently at API and storage boundaries.
- Use consistent Unicode character-count semantics.
- The UI may wrap or visually truncate; stored content must not be silently truncated.

### STD-REFCFG — Reflection configuration (**APPROVED**)

- The effective Reflection character limit is controlled by a server-side environment variable.
- The configured value is an integer from 20 through 2000 inclusive, validated server-side. Clients cannot override it; invalid configuration has no silent fallback.
- The concrete environment variable name is an implementation detail to select consistently during implementation. No additional business default or physical type is inferred.
- Preserve Reflection's approved globally optional, unscored, latest-answer-only semantics.

### STD-ARCH — Completed/Archived entitlement (**APPROVED**)

- Apply K-10 to Lesson and LessonResource.
- COMPLETED and ARCHIVED Enrollments may read eligible historical materials without sequence restrictions and cannot mutate LessonProgress, Reflection, Quiz, or Submission.
- The CurriculumVersion must be PUBLISHED or ARCHIVED, never DRAFT. ACTIVE Enrollment behavior remains under the existing approved lifecycle rules.

### STD-FILE — File purpose and readiness (**APPROVED**)

- Reuse the existing `MATERIAL` File purpose for LessonResource attachments; do not add a new File purpose solely for LessonResource.
- A File foreign key proves row identity and relation only, not readiness or entitlement.
- Service-side validation must verify, as applicable: authorized owner or system actor; compatible `MATERIAL` purpose; completed upload; durable object availability; safety/readiness or moderation status; Enrollment entitlement at delivery time; and applicable deletion/takedown restrictions.
- These readiness mechanisms are not claimed to exist unless actual source evidence proves them. Their implementation remains an external storage/service dependency.

These five decisions close the specified design recommendations. They do not authorize a migration, schema-contract change, application implementation, or database operation. The consolidated closure must record the same five IDs and must not ask the Product Owner to approve them again.

## 20. PO-PS-07 — LessonProgress and Reflection Version Identity Storage

- **Status:** APPROVED — OPTION B.
- **Approval date:** 2026-12-01.
- **Authority:** Explicit Product Owner decision in the current conversation.

The Product Owner approves Option B for physical identity storage in both `LessonProgress` and `Reflection`. `curriculum_version_id` must be stored explicitly in each entity rather than relying solely on transitive inference through Enrollment and Class.

Approved logical identity fields:

- **LessonProgress:** `enrollment_id`, `class_id`, `curriculum_version_id`, `module_id`, and `lesson_id`.
- **Reflection:** `enrollment_id`, `class_id`, `curriculum_version_id`, and `lesson_id`.

Previously approved identity requirements remain applicable. PO-PS-07 adds the explicit Version field to each logical identity and does not remove or replace any approved field. Reflection identity must remain consistent with the corresponding Enrollment, Class, CurriculumVersion, and Lesson. LessonProgress identity must remain consistent across Enrollment, Class, CurriculumVersion, Module, and Lesson.

The future physical design must evaluate and define suitable composite foreign keys, parent unique keys, child supporting indexes, and other referential-integrity constraints to prevent invalid cross-Enrollment, cross-Class, cross-Version, cross-Module, and cross-Lesson combinations. PO-PS-07 does not approve exact FK or UQ definitions, index definitions/names, column order, CHECK constraints, unapproved physical types/lengths, lifecycle/completion rules, or executable implementation details. Those remain for separately authorized technical planning.

PO-PS-07 is **additive**. It does not amend, replace, revoke, reopen, reinterpret, or supersede PO-PS-01 through PO-PS-06 or PO-H06 through PO-H10. All prior decisions, K-41/K-42 boundaries, the five STD decisions, Alternative C, the Phase 03 baseline, and migrations 0001–0010 remain unchanged. This is design approval only; it grants no Migration Plan, migration, schema modification, implementation, or database-operation authorization.
