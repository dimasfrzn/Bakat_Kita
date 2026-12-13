# Sprint 5B-J — Legacy Mapping Preflight Design Report

**Mapping governance:** DECIDED under PO-H10. **Row mappings:** PENDING; no source rows or database were inspected.

**Migration/backfill:** NOT AUTHORIZED. This report defines a reviewable preflight design only.

## 1. Evidence and identity rules

Sources are static definitions in migrations 0001–0008 and the legacy `schema-contract.json`. Stable source IDs are primary identity; names, slugs, titles, and timestamps can corroborate but cannot establish identity alone. PO-H10 requires an immutable owner-approved source-ID mapping ledger. The exact database table, field list, disposition vocabulary, and approval workflow for such a ledger are not yet approved; the register below is a documentation candidate, not a database enum or API contract.

No data availability, row count, uniqueness result, orphan result, File readiness, or mapping outcome is claimed. Static facts such as the existing PK and FK definitions do not establish that current rows satisfy them.

## 2. Mapping source register

| Source table / source PK | Target / target identity | Mapping rule | Required evidence | Validation | Exceptions / approval |
|---|---|---|---|---|---|
| `career_paths.id` (PK) | `programs.id`; target Program also retains `career_path_id` | Create an explicit `source career_paths.id → target programs.id` ledger entry. Never equate the numeric IDs by default. A CareerPath may be related to more than one Program unless a separate cardinality decision constrains it. | Owner-approved Program-to-Path correspondence and immutable source/target IDs; approved Program title/slug values. | Source and target uniqueness; target Program Path FK; global slug uniqueness/normalization; explicit cardinality review. | Missing Program/Path, duplicate or conflicting correspondence → quarantine. Owner resolves mapping and cardinality exceptions. |
| `classes.id` (PK) | Existing `classes.id` preserved; `curriculum_versions.id` is a new target identity mapped for each Class | Preserve Class ID, owner mentor, moderation/status history, and existing Path tuple. Link the Class to an explicitly created/mapped CurriculumVersion through a ledger entry; do not derive version from Class title, Path, timestamp, or current publication. | Approved Class-to-Version identity and lifecycle disposition; evidence for title snapshot at publication; original Class ID. | Validate `classes.career_path_id` matches Version/Program Path; K-39 one Class per Version; preserve existing class history and separate Class status; validate allowed Version lifecycle. | Orphan Class, multiple candidate Versions, K-39 collision, unsupported status/title snapshot → quarantine and owner/technical review. |
| `modules.id` (PK) | Existing `modules.id` preserved; target Module gains explicit Version ownership | Preserve Module ID and its existing `class_id`, `career_path_id`, `primary_skill_id`, title, position and activity history. Assign Version only through the explicit Class→Version mapping and reviewed Module ownership; never infer by name/position alone. | Class mapping, module source ID, CareerPath consistency, owner/content evidence if ownership is not unambiguous. | Verify Module Class/Path agrees with Class; PathSkill membership; Version tuple; uniqueness/order constraints; dependent Quiz/Project/ModuleProgress identities remain attached. | NULL/mixed/orphan owner, conflicting Class/Version, duplicate sequence or changed PathSkill relation → quarantine; preserve source. |
| `materials.id` (PK) | Candidate `lesson_resources` identity; target Lesson identity must already exist | Do not convert a Material directly into a Lesson. Only create a resource mapping after an authored, owner-approved Lesson mapping establishes the exact Lesson. File and URL locator must follow PO-H07; TEXT content is not automatically a supported resource locator. | Material ID; Module ID; explicit Module→Lesson evidence; File/URL evidence; rights/access approval where needed. | Match Material Module to Lesson owner; one locator only; if File, validate referenced File and owner/readiness; if URL, validate HTTP/HTTPS syntax and policy; preserve ordering only if a future approved position field exists. | No Lesson, missing locator, both/no locators, unsafe URL, foreign/missing File, unclear rights → quarantine or leave legacy Material in service. Owner/content review required. |
| `files.id` (PK), `storage_key` UNIQUE | Existing `files.id` remains the resource File target; no File copy or synthetic replacement | Reference the original File ID only where a mapped LessonResource is approved. Do not copy storage keys or manufacture a replacement File/URL. | File ID and source Material link; owner/access-ready evidence from the authorized File service (not inspected in this sprint). | Check File row existence and `purpose` compatibility; validate uploader/ownership, storage readiness and access control through the File subsystem. | Missing row, incompatible purpose, inaccessible/deleted storage object, or ownership mismatch → quarantine resource mapping; preserve File record. |
| `enrollments.id` (PK) | Existing `enrollments.id` preserved; Class remains target owner | Keep `user_id`, `class_id`, status and Enrollment history. Version is resolved only through the explicit original Class mapping; never reassign to latest Version. K-06 `attempt_no` is a separate controlled backfill, not a reason to change Enrollment identity. | Original Enrollment/Class/User IDs; approved Class→Version ledger; K-06 deterministic ordering decision and source evidence for attempts. | Existing FK to Class/User; active-global guard; per `(user_id,class_id)` uniqueness/attempt checks; history and status validation; K-06 positive `INT UNSIGNED` capacity. | Missing user/Class, duplicate/conflicting history, unresolved attempt ordering or overflow → quarantine/remediate only under separately approved plan. |
| `module_progress.id` (PK) | Existing history stays on ModuleProgress; LessonProgress only with Lesson-level evidence | Preserve original Enrollment/Class/Module tuple and status/timestamps. Do not fan out a Module completion into multiple Lesson completions. Create a LessonProgress mapping only for direct evidence tied to a specific Lesson and original Version tuple. | Immutable ModuleProgress ID; actual Lesson-level event/evidence and source-to-Lesson identity; full Enrollment/Class/Version/Module/Lesson chain. | Validate every ownership edge; distinguish Module status from Lesson evidence; apply K-14/K-15/K-41; no latest-Version fallback. | Missing Lesson evidence, ambiguous Lesson, invalid owner tuple → quarantine LessonProgress conversion; keep ModuleProgress unchanged. K-41 blocks completion backfill decisions. |
| `quizzes.id` (PK), `quiz_questions.id`, `quiz_question_options.id` | Existing Module-level Quiz graph retained | Preserve Quiz, question and option IDs and existing Module/Quiz/Question tuples. Do not convert Quiz to Lesson criteria or Reflection. K-17 keeps scored Quiz at Module level. | Source IDs and exact existing FK tuples. | Parent membership, answer-option membership, uniqueness, and source constraints using contract/migration definitions. | Orphan/mismatched tuple or missing selected option → quarantine/anomaly report; do not reparent to a new Version/Lesson. |
| `quiz_attempts.id` (PK), `quiz_attempt_answers` composite PK `(attempt_id,quiz_question_id)` | Existing attempt/answer identities and history retained | Keep attempts on original `module_progress_id`, `module_id`, and Quiz; keep answers under original Quiz/Question/Option. No conversion to LessonProgress/evidence. | Immutable attempt/answer IDs and original parent tuple. | Check attempt/Quiz/Module/Progress relationships, answer Question belongs to Quiz, selected Option belongs to Question, and uniqueness/nullable unanswered Option rules. | Broken composite tuple, duplicate or missing parent → quarantine for repair review; never rewrite to a newer Quiz or Version. |

The rows marked “target identity” are target design relations, not completed mapping entries. For target identities that are newly allocated, the mapping ledger must preserve both immutable source PK and assigned target PK; do not silently reuse IDs without a separately reviewed policy.

## 3. Candidate mapping-ledger record (documentation proposal)

For auditable preflight, a record should at least identify source table and immutable source PK, target table and target PK (nullable until assigned), mapping rule/version, evidence reference, validation outcome, exception category, disposition, reviewer/owner decision reference, and timestamp of review. This is **PROPOSED** only. Immutability, correction/supersession representation, retention, access controls, and exact fields require technical/owner review. Do not treat these labels or columns as an approved table design.

## 4. Exception taxonomy and handling

These are report labels only, not approved database ENUM values or API codes.

| Label | Trigger and risk | Quarantine action | Evidence to resolve | Decision owner |
|---|---|---|---|---|
| `MISSING_SOURCE` | Referenced source PK is absent; mapping may point to nonexistent history. | Reject mapping candidate; preserve related legacy rows and record source reference. | Correct source identifier from an authoritative record; do not infer by name. | Data owner; owner approval for any replacement relationship. |
| `DUPLICATE_MAPPING` | One source ID appears more than once or conflicting mappings target the same identity. | Freeze all conflicting ledger entries from use; retain evidence and assign no target. | Provenance, duplicate-resolution evidence and signed owner disposition. | Project Owner/data steward. |
| `AMBIGUOUS_MAPPING` | More than one plausible Program, Version, Class, Module, Lesson or resource target. | Keep source untouched; do not select by latest timestamp/name/position. | Immutable source IDs plus explicit content/business evidence resolving one target. | Project Owner and relevant content owner. |
| `INVALID_RELATIONSHIP` | Candidate violates FK tuple, Path agreement, K-32/K-39, uniqueness, locator, or lifecycle rule. | Exclude from any future batch; record exact violated rule. | Corrected source evidence or separately approved data correction that preserves history. | Data owner plus technical reviewer; owner approves business exception. |
| `ORPHAN_RECORD` | Parent row is absent or cannot be resolved through explicit mapping. | Preserve row in legacy structure; do not delete or synthesize parent. | Verified parent source ID and full ownership path. | Project Owner/data steward. |
| `INSUFFICIENT_EVIDENCE` | Relationship depends on unsupported title, timestamp, inferred completion, or incomplete File evidence. | Leave unmapped and retain legacy behavior; no target write. | Owner-approved immutable-ID crosswalk and any required file/content evidence. | Project Owner and domain owner. |

No exception is auto-resolved. Corrections to a future mapping ledger must preserve the prior decision and its evidence; they must not overwrite source data.

## 5. Preflight sequence (not executed)

1. Obtain separate authorization and an isolated, read-only source snapshot/connection plan. This Sprint did not inspect live rows.
2. Record source schema/version and approved snapshot provenance; verify migration ledger/checksums under the authorized plan.
3. Produce counts and duplicate/orphan reports by immutable PK without changing data.
4. Build draft source-ID crosswalks with evidence references; exclude unresolved rows.
5. Validate target uniqueness, exact parent tuples, signedness, nullability, K-32/K-39, locator rules, and K-06/K-09 prerequisites against fixtures or read-only snapshot output.
6. Have Project Owner/data owner adjudicate exceptions and approve a finalized immutable mapping ledger.
7. Separately review consumer cutover, backup/restore and migration authorization. A passed preflight alone does not authorize writes.

## 6. Status

- PO-H10 mapping governance: **DECIDED**.
- Static source identity/relationship inventory: **REVIEWED FROM MIGRATIONS AND CONTRACT**.
- Row counts, duplicates, orphans, target matches, File readiness, and mapping results: **NOT VERIFIED / NOT INSPECTED**.
- Deterministic mappings: **PENDING** evidence and Owner-approved ledger.
- LessonProgress conversion: **BLOCKED** absent Lesson-level evidence and K-41 closure.
- Database writes, backfill, seed, and Migration 0009: **NOT AUTHORIZED**.
