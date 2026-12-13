# Phase 04.1 — Gate 2 Evidence Review Record

## A. Document Control

| Field | Value |
|---|---|
| Document purpose | Record a focused documentary review and decision-evidence alignment for selected Gate 2 evidence items. |
| Review date | 2026-12-02 |
| Reviewer role | Product Owner / Technical Authority, as designated for this review record |
| Review scope | Documentation review and static technical analysis only |
| Gate 2 disposition | `BLOCKED` — selected evidence items are partially reviewed; material physical-design and verification gaps remain. |
| Authorization boundary | This record does not approve DDL, migration authoring/execution, target inspection, implementation, or a Gate transition. It records no new PO decision. |

### Sources read directly

1. `docs/phase-04/PHASE_04_1_IMPLEMENTATION_READINESS_CHECKLIST.md` — Gate criteria, D/E readiness items, evidence register, blockers, gates, and summary; updated 2026-12-02.
2. `docs/phase-04/PHASE_04_1_TECHNICAL_SPECIFICATION.md` — v1.2, including §§C–P and the 2026-12-02 O-01–O-09 dispositions.
3. `docs/phase-04/PHASE_04_1_GATE_2_TECHNICAL_CLOSURE_REPORT.md` — v1.2, including §4 dispositions and the synchronized BLOCKED conclusion (original decision disposition recorded in v1.1).
4. `docs/phase-04/PHASE_04_1_MIGRATION_PLAN.md` — proposed relationships, conceptual stages, acceptance-to-verifier matrix, and authorization boundaries.
5. `docs/phase-04/PHASE_04_1_PHYSICAL_SCHEMA_PO_DECISION_RECORD.md` — PO-PS-01–07, including the Option B identities.
6. `docs/phase-04/PHASE_04_1_CONSOLIDATED_TECHNICAL_DECISION_CLOSURE.md` — consolidated decision context and remaining Gate/implementation boundaries.

The dated decisions in Technical Specification v1.2 and Closure Report v1.2 (original disposition table v1.1) are used as the current source for the 2026-12-02 dispositions. The draft Migration Plan and Consolidated Technical Decision Closure contain earlier proposal language that described some O-03/O-05/O-06 details as OPEN. This record reconciles those historical statements with the later bounded decisions in Technical Specification §§N/P and Closure Report §4; it does not treat them as current PO decision requests or as final DDL. The Migration Plan remains an unapproved conceptual plan.

## B. Evidence Review Matrix

The dispositions below distinguish review of documented design from completion of the underlying acceptance criteria. `REVIEWED — PARTIALLY ACCEPTED` is not `VERIFIED` and does not establish implementation, live-target compatibility, or runtime behavior.

### EVD-01 — Parent Candidate-Key and FK Tuple Specification

| Review field | Finding |
|---|---|
| Required acceptance criteria | Exact ordered tuples, ownership relationships, and compatible references are explicit; logical decisions are distinguished from proposed physical declarations. |
| Sources and references | Technical Specification §§C–E, K, O, P; Migration Plan §§2, 5–6; PO Decision Record §§4, 20; Closure Report §§3–4. |
| Findings | The specification preserves the exact PO-PS-01 parent tuples: `enrollments(id,class_id,curriculum_version_id)` and `classes(id,curriculum_version_id)`. It preserves PO-PS-07 Option B: LessonProgress identity `(enrollment_id,class_id,curriculum_version_id,module_id,lesson_id)` and Reflection identity `(enrollment_id,class_id,curriculum_version_id,lesson_id)`. The Module/Class and Enrollment/Class/Version relationships and proposed FK tuple order are documented. |
| Accepted decisions | PO-PS-01 exact logical parent keys and PO-PS-07 Option B identities remain approved within their stated scope. No `module_id` is added to Reflection. |
| Remaining OPEN items | Physical FK declarations, exact compatibility of child/parent types and signedness, final key/index choices, and implementation feasibility remain OPEN or NOT VERIFIED. |
| Evidence limitations | These are specification and proposal references only. No target schema, live database, data, or runtime FK compatibility was inspected. |
| Review disposition | `REVIEWED — PARTIALLY ACCEPTED` |
| Current evidence status | `REVIEWED — PARTIALLY ACCEPTED`; implementation/target compatibility `NOT VERIFIED`. |

### EVD-02 — Lesson/Resource Declaration Review

| Review field | Finding |
|---|---|
| Required acceptance criteria | Lesson and Resource fields, nullability, defaults, generation, and checks are reviewed; accepted rules are retained and unresolved declarations remain explicit. |
| Sources and references | Technical Specification §§C, F–H, N–P; Migration Plan §§4–6, 9; PO Decision Record §§5–6, 19; Closure Report §4. |
| Findings | O-02 defers physical Lesson Content structure. O-03 accepts the Resource design baseline: stable `BIGINT UNSIGNED AUTO_INCREMENT` ID; required `VARCHAR(255)` label using `utf8mb4`; `INT UNSIGNED` position; no timestamps absent a concrete need; collision-safe reordering using parent Lesson locking and a safe temporary ordering strategy. O-04 partially accepts type/charset direction for IDs/FKs, URL, label, and Reflection body. Other proposed declarations and CHECK details are not thereby approved. |
| Accepted decisions | The O-02 deferral, bounded O-03 design baseline, and O-04 partial type/charset direction are recorded. No DDL, migration, or implementation is authorized. |
| Remaining OPEN items | Exact collation and normalization; FK compatibility; row/index and target feasibility; other physical types, nullability/defaults and generation; exact CHECK declarations and validation; detailed reorder implementation. |
| Evidence limitations | The declaration matrix is a static design artifact. No DDL was created or executed; no target or MySQL runtime validation was performed. |
| Review disposition | `REVIEWED — PARTIALLY ACCEPTED` |
| Current evidence status | `REVIEWED — PARTIALLY ACCEPTED`; residual physical declarations and implementation `OPEN / NOT VERIFIED`. |

### EVD-03 — Resource Identity, Locator, Ordering, and URL Security

| Review field | Finding |
|---|---|
| Required acceptance criteria | Resource identity, exactly-one locator, Lesson-local order, reorder design, and URL policy are dispositioned without conflating accepted policy/design with runtime implementation. |
| Sources and references | Technical Specification §§C, E, H, N–P; Migration Plan §§2, 4–6, 9, 11; PO Decision Record §§6, 19; Closure Report §4. |
| Findings | Resource uses a stable identity independent of mutable position; the locator rule is exactly one File or HTTP/HTTPS URL; position is unique per Lesson and no redundant `type` is introduced. O-03 accepts the stable ID, position type direction, and collision-safe reorder design using a parent Lesson lock and safe temporary ordering. STD-URL is the approved policy baseline; O-09 accepts it with follow-up. URLSAFE remains within STD-URL. |
| Accepted decisions | O-03 design baseline and the exactly-one locator, unique Lesson-local order, and approved URL policy are preserved. No fetch/proxy behavior is allowed by the policy. |
| Remaining OPEN items | Exact collation/normalization; detailed reorder mechanics and feasibility; concrete parser selection, IDN/external-link handling review, and runtime security verification; File readiness remains deferred under O-08. |
| Evidence limitations | No parser, service, browser, runtime, storage, or target behavior was tested. A documented policy does not prove safe URL or File delivery implementation. |
| Review disposition | `REVIEWED — PARTIALLY ACCEPTED` |
| Current evidence status | `REVIEWED — PARTIALLY ACCEPTED`; parser/runtime, target, and File readiness `OPEN / NOT VERIFIED` or `DEFERRED` as applicable. |

### EVD-04 — Progress/Reflection Physical Identity and Lifecycle

| Review field | Finding |
|---|---|
| Required acceptance criteria | PO-PS-07 identities are preserved; O-05/O-06 semantics are accurately recorded; unresolved physical and implementation work is explicit. |
| Sources and references | Technical Specification §§C–E, G, I–J, N–P; Migration Plan §§4–6, 9, 11; PO Decision Record §§7, 10, 20; Closure Report §4; Consolidated Decision Closure §§3–4. |
| Findings | PO-PS-07 Option B remains: Progress stores Enrollment/Class/Version/Module/Lesson; Reflection stores Enrollment/Class/Version/Lesson and has no `module_id`. O-05 approves optional Reflection by row absence; every persisted row has a non-NULL valid body within 20–2,000 characters after agreed Unicode boundary-whitespace handling; empty rows are prohibited. O-06 approves the exact three statuses, forward-only transitions, explicit learner start (GET/open does not start), server-determined completion using approved criteria and verifiable evidence, no participant-set completion, consistent start/completion timestamps, and no status regression on reopening a completed Lesson. |
| Accepted decisions | O-05 Reflection row semantics/bounds and O-06 lifecycle semantics are approved. The prior PO-confirmation questions about body nullability/empty rows and whether lifecycle transitions are approved are resolved. |
| Remaining OPEN items | Physical key/index/FK declarations; exact CHECK expression and service/MySQL equivalence; timestamp columns/types/defaults; transactional/idempotent implementation and retry behavior; criterion/evidence representation and runtime implementation. |
| Evidence limitations | No database/service implementation, boundary test, learner test, or K-41 validator was inspected or executed. All four K-41 validators remain `NOT YET IMPLEMENTED`. |
| Review disposition | `REVIEWED — PARTIALLY ACCEPTED` |
| Current evidence status | `REVIEWED — PARTIALLY ACCEPTED`; physical/runtime implementation and validation `OPEN / NOT VERIFIED`. |

### EVD-10 — Physical Specification, FK/Index Matrix, Dependency Map, and DDL Plan

| Review field | Finding |
|---|---|
| Required acceptance criteria | The physical specification and ordered FK/index matrix are reviewed; dependency relationships and statement-level DDL order are distinguished; no proposed sequence is mislabeled final DDL. |
| Sources and references | Technical Specification §§C–F, K, M, N–P; Migration Plan §§5–6, 8–10, 12–13; Closure Report §§4, 6, 8. |
| Findings | The Specification contains candidate keys, ordered FK/index proposals, and a dependency graph. The Migration Plan describes conceptual stages and acceptance conditions. The sources explicitly distinguish conceptual dependency from statement-by-statement DDL order and state that implementation authoring is not authorized. |
| Accepted decisions | Approved PO constraints and bounded O-01–O-09 dispositions are reflected as requirements or design baselines; the proposed physical matrix remains a proposal where not explicitly accepted. |
| Remaining OPEN items | Material physical declarations, compatibility/feasibility, exact final names and collision checks, applicable CHECK and index details, and statement-level DDL ordering remain OPEN. O-10/O-11 target, authoring, and later-gate work remains deferred/not authorized. |
| Evidence limitations | No executable DDL was generated or reviewed, no target feasibility/preflight was performed, and no migration was authored or executed. |
| Review disposition | `REVIEWED — PARTIALLY ACCEPTED` |
| Current evidence status | `REVIEWED — PARTIALLY ACCEPTED`; final physical design and DDL plan `OPEN / NOT VERIFIED`. |

## C. Evidence Status Rules and Adjacent Evidence

- `VERIFIED` requires evidence that meets the full stated acceptance criteria. None of EVD-01, EVD-02, EVD-03, EVD-04, or EVD-10 is marked `VERIFIED` by this record.
- `REVIEWED — DESIGN BASELINE ACCEPTED` means only that a bounded design direction was reviewed and accepted; it is not DDL or implementation approval.
- `REVIEWED — PARTIALLY ACCEPTED` means some bounded requirements/design directions are accepted while material criteria or details remain OPEN/NOT VERIFIED.
- `NOT VERIFIED` remains appropriate where required technical/runtime/target evidence is absent. In particular, EVD-05 Reflection service/MySQL equivalence and boundary results remain `NOT VERIFIED`; under D-11/G-01 they are required for separately authorized application/service implementation acceptance (BLK-05), not for BLK-01 or Gate 2 closure.
- O-08 is `DEFERRED` pending storage/service readiness evidence. Target preflight, DDL authoring/execution, migration runner, backup/restore, and application/validator evidence remain outside this review and retain their existing statuses.

No evidence-register status is upgraded to `VERIFIED` by this documentary review. The checklist records the selected evidence items as `REVIEWED — PARTIALLY ACCEPTED`; the unresolved acceptance criteria remain open.

## D. Gate 2 Conclusion

**Verdict: `BLOCKED`.** The review records partial documentary acceptance for EVD-01–EVD-04 and EVD-10, but does not close their remaining physical-design requirements. EVD-05 remains `NOT VERIFIED`; Reflection service/MySQL equivalence and boundary validation are absent and remain a separately authorized application/service implementation acceptance prerequisite under D-11/G-01 and BLK-05, not a Gate 2 closure prerequisite. Gate 2 remains blocked because applicable physical/design criteria and evidence remain open, including EVD-01–EVD-04 and EVD-10. Other target-specific and operational evidence remains unavailable or deferred. The updated decision traceability does not meet all Gate 2 acceptance criteria and does not authorize DDL, migrations, preflight, database operations, or implementation.

Gate statuses are unchanged: Gate 1 `APPROVED` (planning baseline only); Gate 2 `BLOCKED`; Gates 3–5 `BLOCKED`; Gate 6 `NOT STARTED`. All four K-41 validators remain `NOT YET IMPLEMENTED`.

## E. Review Limitations and Explicit Non-Activities

This was a focused static documentary review. No live database connection, database inspection, preflight, SQL/DDL, migration authoring or execution, source code/API change, test, build, deployment, browser operation, or Git operation was performed. No implementation, runtime compatibility, learner, or SME validation is claimed. Historical migrations `0001–0010` were not modified.

## Change Log

| Version | Date | Change |
|---|---|---|
| 1.0 | 2026-12-02 | Created this focused Gate 2 Evidence Review Record for EVD-01, EVD-02, EVD-03, EVD-04, and EVD-10. |
| 1.1 | 2026-12-02 | Clarified that EVD-05 remains NOT VERIFIED and is a separately authorized application/service acceptance prerequisite under D-11/G-01 and BLK-05, not a BLK-01/Gate 2 closure prerequisite. |
