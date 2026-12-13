# Sprint 5B-H — K-41 Lesson Completion Decision Package

**Status: BLOCKED.** Project Owner ratified PO-H06 on 2026-11-22: every pilot Lesson is required and requiredness must be explicit before publication. This resolves requiredness policy only. K41-D1–D9 remain open as specified below; criteria vocabulary, evidence, validator, aggregation, and implementation are not approved. Publication stays disabled.

## Fixed constraints

- Every required Lesson in a CurriculumVersion must have structured completion criteria that the server can validate.
- Publication must be rejected and Version remain DRAFT if required criteria are missing or invalid.
- K-41 applies to all Programs and strengthens K-12; K-04 orders by position; neither titles nor order alone establish completion.
- K-14 computes unlock server-side, returns 409 for locked START, hides locked content/resources, and allows completed Lesson reopening while Enrollment is ACTIVE.
- K-15 completion is server-derived from all required Lessons and mandatory evaluations; one server function owns the decision, never a client endpoint.
- K-17 Lesson knowledge check is unscored reflection; scored Quiz remains Module-level.
- No lesson contents, requiredness, answer keys, criteria or validator semantics are specified here.

## Decision package

| Decision | Options for owner | Recommendation (not approved) | Consequence if unresolved |
|---|---|---|---|
| K41-D1: required vs optional Lesson | Pilot policy is DECIDED: all Lessons required; requiredness is explicit with no implicit default. Broader future policy remains open. | PO-H06 ratified all pilot Lessons as required. Do not infer criteria or validator behavior from requiredness. | Criteria vocabulary, evidence, validator and aggregation remain unresolved; publication is blocked. |
| K41-D2: criteria coverage | Criteria on every Lesson; criteria only on required Lessons; criteria at Module level | Every required Lesson must have at least one criterion. Optional Lesson criteria remain optional unless it grants completion credit or is a mandatory evaluation, in which case owner must declare it. | Publication service cannot determine completeness of specification. |
| K41-D3: supported criterion vocabulary | Allowlisted typed criteria families; arbitrary schema/JSON; application-specific callbacks | Allowlist typed criteria categories with stable versioned schema and validator identifier; no arbitrary executable expressions. Exact categories are owner choices and are intentionally not enumerated as approved. | No safe type/evidence contract can be authored. |
| K41-D4: evidence | Server-observed action; learner text reflection; Quiz result; resource/file evidence; combinations | For each approved criterion, specify evidence source and whether evidence is server-generated or submitted. Trust only authenticated, server-verifiable evidence. K-17 reflection is unscored and cannot imply Quiz success. | Cannot determine what progress stores or how APIs prove completion. |
| K41-D5: validator | Single generic validator; typed validator registry; per-Lesson arbitrary custom code | Versioned allowlisted validator registry with strict input schema, deterministic output and no arbitrary code. Each validator needs positive, negative and boundary tests. | Criteria cannot be considered server-verifiable. |
| K41-D6: missing/invalid/incomplete evidence | Reject with generic error; return reason codes; allow retry | Keep Lesson incomplete; return stable machine-readable reason codes that do not reveal hidden content. Validation failure must not mark progress or Module complete. Retry behavior follows K-14/K-15 and is idempotent. | Cannot safely publish or transition progress. |
| K41-D7: publication validation | Validate only on author save; validate at publish; validate at publish and on later edits | Validate the complete Version snapshot at publication inside the same service transaction before changing Version/Class status; any post-publication criteria change creates a new draft Version rather than mutating historical published criteria. | Could publish incomplete criteria or mutate historical completion semantics. |
| K41-D8: completion semantics | First valid evidence completes; all criteria required; criterion-specific quorum | Require all criteria designated mandatory by the approved Lesson policy; record server determination and completion timestamp. Any exception or partial completion rule must be explicit in approved vocabulary. | K-15 cannot derive Lesson/Module completion reliably. |
| K41-D9: relationship with K-14/K-15 | Duplicate lock/completion fields; server-derived state; client state | Persist progress state only; compute lock from prior ordered Lesson completion and enrollment lifecycle; use a single server completion service; never persist `is_locked` or accept client completion claims. | Risks inconsistent gates, unauthorized content disclosure and divergent Module completion. |

## Proposed implementation boundary

The following are proposed technical controls after owner approval, not existing schema decisions:

1. Criteria belong to an immutable CurriculumVersion/Lesson snapshot. Published criteria cannot be edited in place.
2. Publication validator checks requiredness is explicit, every required Lesson has criteria, every criterion schema/version is supported, and each configured validator is registered and server-verifiable.
3. Runtime validator accepts authenticated user, Enrollment, original Class/Version/Module/Lesson IDs, criterion schema version and server-observed/request evidence. It checks the full historical ownership tuple and K-14 eligibility before reading or returning content.
4. Invalid, missing or incomplete evidence yields no completion write. Completion/progress and any evidence record are committed atomically only after all checks pass.
5. Module completion calls one canonical server function implementing K-15; quiz success remains a separate mandatory evaluation input where approved. Reflection is unscored and does not imply Quiz completion.
6. Locked Lesson start returns HTTP 409; response may include only permitted Lesson title/state, not body, criteria answers or resources.
7. Published Version criteria changes create a new draft Version. Existing Enrollment and progress retain original Version and criteria identity.

No evidence payload, JSON shape, criterion names, validator formula, scoring threshold, Lesson requiredness value, Program 01 content or Program 02–10 content is proposed as a fact.

## Approval statements

Owner may approve the individual decisions using the exact statements below after filling in the bracketed policy selections:

- “I approve K41-D1: Lesson requiredness is [selection], and every new Lesson must have an explicit requiredness value before publication.”
- “I approve K41-D2: The criteria coverage rule is [selection].”
- “I approve K41-D3: The supported criteria vocabulary and versioning rules are [owner-provided list/specification].”
- “I approve K41-D4: Each criterion's evidence source and trust rule are [owner-provided mapping].”
- “I approve K41-D5: The server validator contract is [owner-provided validator schema/rules and supported versions].”
- “I approve K41-D6: Missing, invalid and incomplete evidence use [reason codes/retry policy] and cannot complete a Lesson.”
- “I approve K41-D7: Publication validates [approved scope] atomically; published criteria changes follow [approved versioning rule].”
- “I approve K41-D8: Lesson completion requires [owner-approved criterion aggregation rule].”
- “I approve K41-D9: K-14 lock and K-15 Module completion follow the server-derived behavior stated in this package, subject to [any explicit exception].”

## Exit condition

K-41 remains **BLOCKED** until the Owner-approved criteria vocabulary, evidence mapping, validator contract, invalid-evidence behavior, publication check and K-14/K-15 integration receive technical implementation and pure service regression tests. Publication must stay disabled; no target columns or DDL for criteria/evidence can be finalized yet.

## Ratification reconciliation — 2026-11-22

PO-H06's pilot requiredness policy is DECIDED and recorded in [Decision Log §J](DECISION_LOG.md). The K41-D1 table above is narrowed accordingly; D2–D9 and the non-requiredness questions in D1 remain BLOCKED/PENDING. The retained approval statements are historical templates for the still-open K-41 decisions, not evidence that PO-H06 is pending. This ratification does not resolve K-41 or enable publication.
