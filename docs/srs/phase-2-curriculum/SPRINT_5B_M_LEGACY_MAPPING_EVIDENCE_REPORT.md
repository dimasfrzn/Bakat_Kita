# Sprint 5B-M — Legacy Mapping Evidence Review

**Status: NOT VERIFIED — source-data gate not satisfied.** No database was contacted and no rows, counts, duplicates, or orphans were inspected. PO-H10 requires immutable source IDs, no heuristic mapping, quarantine of ambiguity, and no automatic latest-Version binding.

## Gate and evidence

The available evidence is static migration/schema documentation only. It can establish declared table/column/FK structure and possible source identities; it cannot establish live database identity, actual row contents, data quality, File readiness, or mapping cardinality. The required source environment, exact database, authorized read-only identity/scope, and explicit authorization to inspect rows were not provided. No connection or query was attempted.

| Source relationship | Deterministic rule to evaluate after authorization | Counts / duplicates / orphans / ambiguity | Current disposition |
|---|---|---|---|
| CareerPath → Program | Preserve source CareerPath ID and use only an Owner-approved mapping; never merge distinct entities by name. | NOT INSPECTED | INSUFFICIENT_EVIDENCE |
| Class → CurriculumVersion/Class | Prove exact historical Class/Version identity; do not attach to latest Version. | NOT INSPECTED | INSUFFICIENT_EVIDENCE |
| Module → Version-owned Module | Preserve Module ID and prove source Class/Version ownership tuple. | NOT INSPECTED | INSUFFICIENT_EVIDENCE |
| Material → LessonResource | Preserve Material ID; prove owning Module/Lesson mapping and File or external locator readiness. | NOT INSPECTED | INSUFFICIENT_EVIDENCE |
| Enrollment | Retain immutable Enrollment ID and `class_id`; never rebind to latest Version. | NOT INSPECTED | INSUFFICIENT_EVIDENCE |
| ModuleProgress / MaterialProgress | Preserve source identities and original Enrollment/Class/Version/Module relationship. Never fabricate LessonProgress from ModuleProgress alone. | NOT INSPECTED | INSUFFICIENT_EVIDENCE |
| Quiz / QuizAttempt / answers | Preserve attempt and parent identities; establish whether target remains Module-level and how historical ownership is proven. | NOT INSPECTED | INSUFFICIENT_EVIDENCE |
| File references | Preserve File ID; prove ownership, readiness, and referenced-object availability. | NOT INSPECTED | INSUFFICIENT_EVIDENCE |
| Project / Submission / Review / Certificate | Preserve source IDs, attempts and historical parent tuples; do not invent missing workflows or target identity. | NOT INSPECTED | INSUFFICIENT_EVIDENCE |

No exception rows are classified because no row evidence exists. On authorized inspection, use documentation dispositions `MISSING_SOURCE`, `DUPLICATE_MAPPING`, `AMBIGUOUS_MAPPING`, `INVALID_RELATIONSHIP`, `ORPHAN_RECORD`, and `INSUFFICIENT_EVIDENCE`; retain source identity and reason for every quarantine. These are not proposed database enums.

## Evidence checklist to unblock

Obtain written authorization naming the exact environment/database, read-only principal and permission proof, allowed tables/row scope, and permitted read-only operations. Capture a schema/source snapshot identity, stable PKs, parent identities, row and duplicate/orphan/ambiguity counts, File readiness evidence, and reproducible deterministic mapping rules. Keep private learner content out of reports. Mapping remains **NOT READY FOR BACKFILL DESIGN** until identity, tuple, constraints, exceptions, and required Owner approvals are evidenced.
