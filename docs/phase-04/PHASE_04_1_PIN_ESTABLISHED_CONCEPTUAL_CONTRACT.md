# Phase 04.1 — PinEstablished Conceptual Contract

**Status: DRAFT — CONCEPTUAL CONTRACT FOR TECHNICAL REVIEW**

## 1. Document Control and Status

| Item | Value |
|---|---|
| Purpose | Conceptual contract for historical Enrollment pin evidence |
| Scope | Event identity, evidence payload, atomicity, immutability, activation verification, idempotency/recovery, archive coordination |
| Decision basis | Technical Finalization 04 selected Alternative B as a `TECHNICAL RECOMMENDATION` |
| Physical schema | Not approved; all physical choices remain open |
| Implementation | Not authorized by this document; not verified |

This document is a design proposal. It does not approve physical schema, SQL, migration, implementation, or Gate closure.

## 2. Purpose and Scope

Define the conceptual evidence required to verify that an Enrollment was pinned while its Program, Class, and CurriculumVersion met the approved `PUBLISHED` requirements. This contract distinguishes Enrollment creation, pin establishment, and activation. It does not prescribe a new Enrollment status or physical event structure.

The baseline source audit found that the Program Enrollment service checks current publication status and inserts the Enrollment directly as `ACTIVE`, but no separate `PinEstablished` writer or historical-evidence activation reader was found. See `lib/programs/program-service.js` (status reads and insert) and migrations `0001`, `0009`, and `0010` (audit definitions and identity constraints). Archive/publication writers were `NOT FOUND IN AUDITED SCOPE`; this document does not repeat that audit.

## 3. Approved PO Decision Baseline

The following are **APPROVED PO DECISION** and are preserved:

- A valid pin established while Program, Class, and CurriculumVersion meet `PUBLISHED` requirements remains eligible for activation after any or all become `ARCHIVED`.
- Activation uses the original pin and must not automatically repin. Missing/invalid evidence or identity mismatch fails closed.
- New Enrollment and re-enrollment follow K-32; `ACTIVE` Enrollment follows K-10.
- Activation and eager provisioning of every Lesson in the pinned CurriculumVersion are atomic. New LessonProgress rows start as `NOT_STARTED`; each Enrollment gets a fresh chain without reusing, moving, copying, or deleting legacy progress.
- LessonProgress retains Option B identity: `(enrollment_id, class_id, curriculum_version_id, module_id, lesson_id)`.
- K-41 remains a completion dependency. `EXPLICIT_ACKNOWLEDGEMENT`, `REFLECTION_SUBMITTED`, `MODULE_QUIZ_PASS`, and `MODULE_PROJECT_APPROVED` remain **NOT YET IMPLEMENTED**.
- Alternative C, PO-PS-01 through PO-PS-07, K-42, Hybrid Relational Model, LessonResource decisions, and the five Standard Technical Decisions remain unchanged.

These approvals do not approve physical declarations or implementation.

## 4. Conceptual Architecture and Lifecycle Context

Conceptual sequence: publication eligibility is checked when a pin is established; the Enrollment stores that pin and its evidence; activation later verifies the same pin and provisions its LessonProgress chain. Pin establishment and activation are distinct concepts, even if a future authorized flow places them in one request. No Enrollment status or separate state transition is specified here.

**Source evidence:** `lib/programs/program-service.js` checks Program, Class, and CurriculumVersion publication status and inserts the identity tuple with `ACTIVE` status in one transaction; it provisions `module_progress`, not LessonProgress. `app/api/enrollments/route.js` has a separate legacy path. `status_history` and `audit_logs` are defined in migration `0001`, but no relevant writer was found in the audited scope. These are source observations, not runtime or deployment verification.

## 5. Event Identity Contract

**Objective.** Represent one successful establishment of an Enrollment pin.

**Conceptual requirements and behavior.** Each event belongs to exactly one Enrollment and evidences that Enrollment's Program/Class/CurriculumVersion tuple. It must be distinguishable from other events and linkable to the historical pin it proves. It does not replace the Enrollment or become an alternative source for silently changing its stored identity. Identity validation must establish that the event and Enrollment refer to the same tuple and that the Class belongs to the identified Program and CurriculumVersion.

**Invariants.** An event cannot evidence another Enrollment's pin; its tuple must agree with the stored pin; it cannot establish a new pin by correcting an old one; automatic repinning is prohibited.

**Failure behavior.** Missing or ambiguous Enrollment linkage, duplicate/conflicting identity, or tuple mismatch means the event cannot validate the pin; activation fails closed.

**Dependencies and status.** Identity mechanism and event cardinality need physical design. **TECHNICAL RECOMMENDATION:** one authoritative event per successful pin establishment. **OPEN — PHYSICAL DESIGN REQUIRED:** event identity, persistence, and physical relationship; no primary key, table, or column is selected.

## 6. Evidence Payload Contract

**Objective.** Preserve enough evidence to verify historical pin eligibility after entities are archived.

**Conceptual requirements and behavior.** Evidence must identify the Enrollment, Program, Class, and CurriculumVersion; record that each of the three entities satisfied `PUBLISHED` requirements at pin time; distinguish pin time from Enrollment creation and activation times; identify the actor or system authority responsible; and carry a correlation reference and sufficient identity-validation context. Historical truth must come from the evidence captured at pin establishment, not be inferred from current statuses.

**Invariants.** All three publication facts refer to the same pin-establishment decision and identity tuple. Timestamp semantics must identify the pin event, not substitute a generic `created_at`. Actor identity alone does not prove authority; that authority must be verifiable.

**Failure behavior.** Incomplete status, time, actor/authority, or identity evidence is invalid for activation and fails closed.

**Dependencies and status.** The conceptual facts are **TECHNICAL RECOMMENDATION** derived from the approved historical-verification requirement. Exact payload, timestamp representation/precision (including UTC handling), actor-authority reference, correlation format, and validation rules are **OPEN — PHYSICAL DESIGN REVIEW REQUIRED**. None is a new PO approval.

## 7. Atomicity Contract

**Objective.** Prevent a stored pin and its evidence from disagreeing.

**Conceptual requirements and behavior.** Pin establishment, storage of the Enrollment identity, and recording of its `PinEstablished` evidence form one consistency unit: success exposes both the same pin and evidence; failure leaves neither as an established pin. Activation and eager LessonProgress provisioning form a separate PO-approved atomic unit. This distinction does not prescribe whether future product flow combines pin establishment and activation in one request or transaction.

**Invariants.** No established pin may be treated as valid without verifiable evidence; no evidence may attest to a pin that was not established. Partial progress provisioning cannot accompany a successful activation.

**Failure behavior.** Failure during pin/evidence recording or activation/provisioning must not be reported as success. An uncertain outcome must be treated as unknown and reconciled against stored evidence before retry.

**Dependencies and status.** **TECHNICAL RECOMMENDATION:** persist pin identity and evidence under one future-authorized atomic boundary. **NOT VERIFIED:** runtime atomicity and recovery. Transaction boundary, database behavior, and coordination with activation are **OPEN**; no lock order or isolation level is selected.

## 8. Immutability Contract

**Objective.** Retain trustworthy historical evidence without silently rewriting the original pin.

**Conceptual requirements and behavior.** `PinEstablished` is append-only in intent: historical identity and publication facts are not edited to make a different pin appear valid, and evidence is not removed through ordinary operations. Any correction must preserve the original evidence and leave an auditable history; it cannot silently change the pinned tuple. Access to establish, inspect, or administer evidence must be appropriately restricted, and retention must continue after archive.

**Invariants.** Stored Enrollment identity must remain consistent with the evidence used for activation. Archive does not erase evidence. Recovery cannot overwrite historical evidence or repin automatically.

**Failure behavior.** Evidence that has changed, disappeared, or cannot be authenticated is invalid; activation fails closed and requires controlled investigation.

**Dependencies and status.** Append-only is a **TECHNICAL RECOMMENDATION**, not an implemented fact. Application controls, database enforcement, access control, retention, and correction governance are **OPEN**. Preserve PO-PS-05: do not use a new trigger as the default solution; assess any enforcement mechanism separately.

## 9. Activation Verification Contract

**Objective.** Activate only the historically pinned Enrollment and provision progress from its exact curriculum.

**Conceptual sequence.** Authenticate the actor; validate Enrollment ownership and eligibility; read the stored Enrollment tuple; retrieve evidence linked to that Enrollment; validate the evidence and Program/Class/CurriculumVersion relationships; verify that evidence records all three as `PUBLISHED` at pin time; allow present-day `ARCHIVED` status under the approved decision; reject any replacement pin; obtain Lessons from the pinned CurriculumVersion; validate Class/Module/Lesson identity; then atomically activate and eagerly provision Option B LessonProgress with initial `NOT_STARTED` state.

**Invariants.** Current `ARCHIVED` status does not invalidate otherwise valid historical evidence. It does not waive evidence or identity checks. No latest-version lookup, automatic repair, or repinning is allowed. Every progress row derives from a Lesson in the pinned CurriculumVersion. K-41 remains a separate dependency for completion.

**Failure behavior.** Missing/invalid evidence, unverifiable authority, tuple mismatch, invalid Lesson chain, or incomplete provisioning fails closed; no partial activation is reported.

**Dependencies and status.** Expected behavior follows **APPROVED PO DECISION**. The sequence is a **TECHNICAL RECOMMENDATION**. Separate activation, historical evidence reader, runtime identity validation, and LessonProgress provisioning are **NOT YET IMPLEMENTED** in the audited baseline; actual behavior is **NOT VERIFIED**.

## 10. Idempotency and Recovery Contract

**Objective.** Make retries preserve one historical pin and one correct activation/progress result.

**Conceptual requirements and behavior.** Repeating the same pin request must not establish a new historical pin; duplicate evidence for that same establishment must not be accepted as another pin. Repeated activation must not create duplicate progress chains. Rollback recovery preserves the original pin and evidence. If a commit result is ambiguous, the system first determines whether the original operation committed; it does not assume success or start a replacement pin. An `ACTIVE` Enrollment alone is not proof that its progress chain is complete or consistent.

**Invariants.** Never overwrite evidence, repin, or create duplicate progress. Recovery must preserve historical evidence and identity. Inconsistent state is not repaired automatically.

**Failure behavior.** Deadlock/timeout follows a separately designed safe retry policy; an uncertain commit or mismatched chain is held for verification/manual investigation rather than treated as success.

**Dependencies and status.** Idempotency keys or other request identity, duplicate-event prevention, retry limits, timeout policy, ambiguous-commit recovery, and inconsistent-state procedures are **OPEN**. Existing source has limited Enrollment duplicate/deadlock handling, but it does not verify this contract end-to-end; runtime recovery is **NOT VERIFIED**.

## 11. Archive Coordination Contract

**Objective.** Ensure a pin's publication evidence is coherent while preserving a valid pin after archive.

**Conceptual requirements and behavior.** Pin establishment must evaluate all three publication requirements consistently with publication/archive transitions. An archive after a valid pin does not alter its identity or invalidate the evidence. Activation after archive uses the original tuple and evidence. A publication or archive racing with pin establishment must resolve to one unambiguous outcome: a pin is established only when the required publication facts are valid at its establishment point; otherwise it fails closed.

**Invariants.** No current-status substitution for historical facts, no automatic repinning, and no change to an established pin because another version becomes current.

**Failure behavior.** If a coherent status decision cannot be established during a concurrent transition, pin establishment fails or remains unestablished; activation cannot infer success later.

**Dependencies and status.** **TECHNICAL RECOMMENDATION:** future lifecycle writers coordinate status checks and pin evidence under an explicitly reviewed consistency boundary. Archive/publication writers were **NOT FOUND IN AUDITED SCOPE**. Lock order, isolation, transaction coordination, and race safety are **OPEN / NOT VERIFIED**. `FOR UPDATE` alone is not evidence of race safety.

## 12. Cross-Area Consistency Review

The seven areas are mutually consistent: Event Identity binds exactly one Enrollment pin; Evidence Payload supports historical Activation Verification; Atomicity protects the tuple/evidence pair; Immutability preserves it through recovery and archive; Idempotency avoids duplicate evidence/progress; Archive Coordination preserves valid archived pins. None authorizes automatic repinning or changes Option B, eager provisioning, initial `NOT_STARTED`, K-41, Alternative C, PO-PS-01–PO-PS-07, K-42, LessonResource, or the five standards. No physical schema or runtime behavior is implied.

## 13. Failure Scenario Matrix

| # | Condition | Expected behavior / failure handling | Protected invariant | Status / dependency |
|---:|---|---|---|---|
| 1 | Event missing | Reject activation; fail closed. | No activation without evidence. | **NOT YET IMPLEMENTED** |
| 2 | Event invalid | Reject and route for investigation. | Only verifiable pin evidence counts. | **OPEN** validation contract |
| 3 | Duplicate event | Do not establish a second pin; detect conflict. | One event per pin establishment. | **OPEN** duplicate prevention |
| 4 | Wrong Enrollment reference | Reject evidence. | Event cannot prove another Enrollment. | **OPEN** identity design |
| 5 | Wrong Program/Class/Version tuple | Reject; no repair or repin. | Event and stored pin agree. | **OPEN** identity validation |
| 6 | A status was not `PUBLISHED` at pin time | Do not establish a valid pin. | All three publication facts required. | **APPROVED PO DECISION**; runtime **NOT VERIFIED** |
| 7 | Timestamp unverifiable | Reject evidence. | Pin time distinct from creation/activation. | **OPEN** timestamp semantics |
| 8 | Actor/authority invalid | Reject evidence. | Pin authority must be verifiable. | **OPEN** authorization reference |
| 9 | Evidence changed or deleted | Fail closed; preserve investigation path. | Historical evidence is not silently rewritten. | **OPEN** enforcement/retention |
| 10 | Evidence unavailable after archive | Reject activation. | Archive does not waive evidence. | **NOT YET IMPLEMENTED** |
| 11 | Archive races with pin establishment | Resolve under reviewed coordination or fail pin establishment. | No ambiguous publication snapshot. | **NOT VERIFIED** archive writer/coordination |
| 12 | Publication changes during pin establishment | Establish only if coherent checks satisfy requirements; otherwise fail. | Valid publication at pin point. | **NOT VERIFIED** publication writer/coordination |
| 13 | Activation after archive with valid evidence | Activate original pin if all other eligibility checks pass. | Archived pinned entity activation. | **APPROVED PO DECISION**; flow **NOT YET IMPLEMENTED** |
| 14 | Activation after archive without evidence | Fail closed. | No historical inference from current state. | **APPROVED PO DECISION**; reader **NOT YET IMPLEMENTED** |
| 15 | Client supplies replacement Version | Reject/ignore as a pin source; retain stored tuple. | No client repinning. | **TECHNICAL RECOMMENDATION**; activation **NOT VERIFIED** |
| 16 | Duplicate activation request | Return/reconcile same result without a second chain. | Idempotent activation. | **OPEN** idempotency contract |
| 17 | Deadlock or lock timeout | Roll back or retry only under approved safe policy; do not report partial success. | Atomic pin/evidence and activation/provisioning. | Runtime **NOT VERIFIED** |
| 18 | Ambiguous commit | Verify original outcome before retry; do not assume or repin. | No duplicate pin/evidence/progress. | **OPEN** recovery |
| 19 | Enrollment `ACTIVE`, progress incomplete | Treat as inconsistent; do not assume activation complete. | Status is not proof of chain correctness. | **OPEN** recovery; provisioning **NOT YET IMPLEMENTED** |
| 20 | Lesson identity mismatch | Fail the entire activation/provisioning unit. | Progress comes only from pinned curriculum. | **APPROVED PO DECISION**; validation **NOT VERIFIED** |
| 21 | Recovery attempts automatic new pin | Reject recovery action; preserve original evidence for review. | No automatic repinning. | **APPROVED PO DECISION** |

## 14. OPEN Items

- Physical event identity, persistence, relationship, and payload representation.
- Timestamp semantics/format, actor-authority reference, correlation, and historical verification rules.
- Atomic transaction boundary and activation separation without inferring an Enrollment status.
- Append-only enforcement, access control, retention, and correction governance.
- Idempotency, duplicate prevention, retry policy, ambiguous-commit recovery, and manual investigation procedure.
- Archive/publication writer contract and cross-writer coordination.
- Physical FK, UNIQUE, CHECK, index, and type/signedness design, if needed.

All physical choices are **OPEN — PHYSICAL DESIGN REVIEW REQUIRED**.

## 15. NOT VERIFIED Items

- An authoritative existing historical pin-evidence source or writer.
- Runtime atomicity, transaction isolation, lock ordering, and race safety.
- Archive/publication writer coordination and actual archive lifecycle implementation.
- Ambiguous-commit recovery and end-to-end idempotent activation.
- Deployed physical constraints or enforcement of immutable publication/evidence.
- A separate activation implementation and Option B LessonProgress provisioning implementation.
- Any operational authorization, audit access, or evidence-retention controls.

These are evidence gaps, not claims about live database state.

## 16. Technical Recommendations

1. Use one authoritative `PinEstablished` evidence record conceptually tied to the exact Enrollment and stored tuple; do not treat generic audit logging as sufficient without proof it meets this contract.
2. Record all three publication facts and a distinct pin timestamp with verifiable actor/authority context.
3. Make pin/evidence establishment one consistency unit, and keep the approved activation/provisioning atomicity intact.
4. Preserve evidence append-only in intent and require explicit investigation for inconsistency; do not mutate published pin identity or default to new triggers.
5. Validate historical evidence on activation; current `ARCHIVED` status is allowed only for a valid original pin.
6. Design archive/publication coordination before claiming pin-time race safety.

These are `TECHNICAL RECOMMENDATION`, not PO approval, physical design, or implementation.

## 17. Physical Design Dependencies

**OPEN — PHYSICAL DESIGN REVIEW REQUIRED:** event identity and Enrollment relationship; payload representation; physical immutability/enforcement; candidate constraints/indexes and matching types; retention/access controls; and any required coordination with existing approved keys. No table, column, key, constraint, trigger, routine, or engine setting is selected here. PO-PS-05 remains in force.

## 18. Implementation Dependencies

Before implementation authorization, separately define and review pin writer/evidence atomicity, actor authorization, evidence reader and fail-closed activation, idempotency/recovery, archive/publication coordination, and the approved atomic LessonProgress provisioning flow. Runtime/integration evidence would then be required. K-41 validators remain **NOT YET IMPLEMENTED** and continue to block Lesson completion; this contract does not change that dependency.

## 19. Governance and Gate Status

This document preserves the requested status baseline:

- Gate 1: `APPROVED`
- Gate 2: `OPEN`
- Gate 3: `BLOCKED`
- Gate 4: `BLOCKED`
- Gate 5: `BLOCKED`
- Gate 6: `NOT STARTED`

Creating this proposal does not close Gate 2, open Gate 3, approve physical schema, authorize migration, or authorize implementation.

## 20. Final Review Summary

The conceptual contract recommends `PinEstablished` evidence because the audited source did not establish an authoritative historical pin-evidence mechanism. It defines the seven requested areas and covers all 21 failure scenarios while preserving approved PO decisions. Physical design, runtime behavior, archive coordination, and implementation remain open or unverified as identified above.
