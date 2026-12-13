# Sprint 4I — Technical Design Consolidation & Implementation Readiness

**Project:** BakatKita
**Phase:** Phase 2 — Curriculum Architecture
**Status:** Documentation and validation only; implementation is not authorized
**Assessment date:** 2026-11-22

## 1. Executive Summary

Sprint 4I consolidates the target Program/Curriculum domain and examines its fit with the current schema and consumers. The target remains CareerPath → Program → CurriculumVersion → Module → Lesson. A CurriculumVersion may be a draft without a Class; a published Version must be published atomically with one valid Class. Enrollment remains Class-anchored, while Module ownership moves to CurriculumVersion (K-39).

**Overall readiness: BLOCKED for migration authoring or execution; READY FOR IMPLEMENTATION REVIEW for the bounded domain and Module FK design.** The design direction is supported by K-39 and the Sprint 4H-C correction, but the canonical Program table name, legacy mapping, lesson criteria/content, title snapshot policy, `published_path_key` transition, and actual consumer coverage are not resolved or verified. No migration or application change is authorized by this report.

The transitional ownership predicate `class_id IS NOT NULL OR curriculum_version_id IS NOT NULL` is a valid MySQL 8.4.3 CHECK with the candidate Class triple FK, Version/Path FK, and legacy Class/Path FK when the referential actions are RESTRICT/RESTRICT. A synthetic scratch test created the complete candidate constraint set, accepted Legacy, Draft, and Mapped rows, rejected Orphan and mismatched tuples, and confirmed RESTRICT behavior. Therefore CHECK is preferred over a trigger for the current candidate. The CHECK enforces owner presence only; service validation still controls which state is eligible and all publication/access rules.

**Evidence:** repository design documents, migrations 0001–0008, schema contract, verifier, implementation scan, and isolated MySQL 8.4.3 scratch tests. **Limit:** the scratch schema used synthetic data and did not verify live environment rows, full application behavior, backups, restore, deployment ordering, or production/staging consumers.

## 2. Scope and Source Traceability

Only this Sprint 4I document is created. The working tree already contained unrelated modifications and untracked files before this task; they were preserved. No separate `SPRINT_4C_DESIGN_CORRECTION_VALIDATION.md` was present: the correction material is embedded in [Sprint 4B](SPRINT_4B_TECHNICAL_DATABASE_DESIGN.md), and the controlling standalone correction is [Sprint 4H-C](SPRINT_4H_C_DESIGN_CORRECTION_VALIDATION.md).

| Source inspected | Use and traceability | Status / limit |
|---|---|---|
| [Decision Log](DECISION_LOG.md), K-01–K-42 and Section C | Business rules, target architecture, enrollment, completion, publication, unresolved Program naming | Inspected; decisions preserved, not reinterpreted |
| [Program Domain Architecture Proposal](PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md) | Stable Program and immutable versions; existing Class and consumer dependencies | Inspected; proposal is not live schema |
| [Sprint 4B](SPRINT_4B_TECHNICAL_DATABASE_DESIGN.md), including embedded 4C reconciliation | Existing schema conflict and candidate designs | Inspected; no separate 4C file found |
| [Sprint 4D](SPRINT_4D_LESSON_CONTENT_SPECIFICATION.md) and [Sprint 4E](SPRINT_4E_PROGRAM_01_LESSON_CONTENT_BLUEPRINT.md) | Lesson content, required status, criteria and project boundaries | Inspected; criteria and required classification remain unresolved |
| [Sprint 4F](SPRINT_4F_PRODUCT_SME_DECISION_PACK.md) and [Sprint 4G](SPRINT_4G_PROTOTYPE_READINESS_AUDIT.md) | SME decisions, prototype and consumer readiness | Inspected; audited prototype blockers remain |
| [Sprint 4H-A](SPRINT_4H_DATABASE_DISCOVERY_REPORT.md), [Sprint 4H-B](SPRINT_4H_B_PROGRAM_DOMAIN_FOUNDATION_DESIGN.md), [Sprint 4H-C](SPRINT_4H_C_DESIGN_CORRECTION_VALIDATION.md) | Discovery, target foundation, corrected transitional ownership design | Inspected; H-C CHECK compatibility claim is corrected here based on MySQL validation |
| `bakatkita-db/db/migrations/0001` through `0008` | Actual tables, FKs, keys, nullability, CHECKs and current schema | Inspected as files only; no project DB connection |
| `bakatkita-db/db/contract/schema-contract.json`; `bakatkita-db/db/verify-schema.js` | Contract and verification scope | Inspected; neither executed against a database |
| `API_CONTRACT.md`, `DATABASE_TECHNICAL_DESIGN.md`, `CURRICULUM_API_IMPACT.md` | API/domain assumptions and compatibility | Inspected; current implementation evidence takes precedence for runtime claims |
| `app/api`, selected page/component/library files | Active routes and direct legacy Class/Path consumers | Inspected; external jobs, analytics, exports and integrations are not established by repository scan |
| MySQL 8.4 official references | CHECK, FK and referential action rules | [CHECK constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-check-constraints.html), [foreign keys](https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html), [ALTER TABLE](https://dev.mysql.com/doc/refman/8.4/en/alter-table.html), [CREATE TABLE](https://dev.mysql.com/doc/refman/8.4/en/create-table.html) |

The typo `Logical Logical owner predicate` appears in the State C row in Sprint 4H-C. It is recorded for a separate correction pass; that document is not changed here. Historical and simulated product assumptions remain labeled as such. In particular, P9 is not promoted to approved product policy. The proposed title snapshot recommendation and the unresolved Program table naming conflict are unchanged.

## 3. Baseline Architecture

| Area | Consolidated rule | Status / evidence / limit |
|---|---|---|
| Domain | CareerPath has Programs; each Program has CurriculumVersions; a Version owns Modules and Lessons | DECIDED direction, K-39 and architecture proposal; schema is not implemented |
| Publication | Draft Version may have no Class. Published Version must have exactly one valid paired Class; at most one Version is PUBLISHED per Program | DECIDED, K-32/K-39; reciprocal existence and statuses require publication transaction/service validation |
| Immutability/history | Published Version is immutable; correction creates a new Version. Existing enrollments remain bound to their Class and historical Version | DECIDED, K-01/K-10/K-33/K-39; no rebinding/cascade is proposed |
| Enrollment | Enrollment retains `class_id`; active enrollment and re-enrollment semantics remain K-05–K-10 and K-33 | DECIDED; current schema is already Class-anchored |
| Discovery and assessment | Career Discovery is optional; Program browse/select does not require it. Enrollment assessment prerequisite still covers applicable `path_skills`; `program_skills` does not replace it or alter Skill Gap aggregation | DECIDED, K-06/K-08/K-11 and Sprint 4I baseline; target behavior requires service/API migration |
| Learning | Completion is server-derived; video playback alone does not complete a Lesson; Quiz remains Module-level | DECIDED, K-12/K-15/K-17/K-41; Lesson progress/criteria are not in current schema |
| Projects | Project remains Program-specific at Module 05. K-15, K-35, and K-40 have distinct meanings | DECIDED, see §7 and §9 |
| Limits | K-02 counts are planning baseline, not database constraints. Program 01 is the only defined pilot; P02–P10 content is not invented | DECIDED, K-02/K-03/K-40 |

The current database is a legacy Class/Module/Material model. It has no live Program, CurriculumVersion, Lesson, LessonProgress, or LessonReflection tables in migrations 0001–0008. Current `modules.class_id` is NOT NULL. The migration files are a repository artifact, not proof of the state of any deployed database.

## 4. Canonical Entity Relationship

```text
CareerPath 1 ── N Program 1 ── N CurriculumVersion 1 ── N Module 1 ── N Lesson
                                      │ 0..1 Class while DRAFT
                                      └── exactly 1 valid Class when PUBLISHED

Enrollment N ── 1 Class ── CurriculumVersion
```

| Relationship | Cardinality and ownership | Integrity / lifecycle boundary |
|---|---|---|
| CareerPath → Program | One Path to many Programs | Program stores Path ownership; exact table name unresolved (`programs` vs `learning_programs`) |
| Program → program_skills | Program to zero or more skill links; each link identifies one Program and Skill | Candidate FKs/keys require finalized naming and reviewed design; does not replace `path_skills` enrollment prerequisite |
| Program → CurriculumVersion | One Program to many ordered versions | Unique Program/version number; at most one published Version per Program per K-32; status and publication transaction require service |
| CurriculumVersion ↔ Class | Draft Version may have zero Class; publication requires one valid paired Class | DB can enforce at-most-one with a unique Version reference; reciprocal existence/status is a transaction rule |
| CurriculumVersion → Module → Lesson | Version owns Modules; Module owns ordered Lessons | Module must not be semantically owned by Class in final model; Lesson schema remains proposed |
| Enrollment → Class | Many enrollments may refer to a Class, subject to K-05 uniqueness rules | Existing FK is retained; Class binds the enrolled cohort to a Version |

**Status: READY FOR IMPLEMENTATION REVIEW.** Evidence: K-39 and Sprint 4H-B/C. Limit: table naming and exact production migration remain blocked; this is a canonical logical model, not approved executable schema.

## 5. Module Ownership and FK Design

### 5.1 Candidate tuple design

The Sprint 4H-C candidate is retained for review:

| Candidate relationship | Required parent key and child order | Purpose / condition |
|---|---|---|
| Class candidate key | `UNIQUE(id, curriculum_version_id, career_path_id)` | Exact ordered parent key for the triple FK |
| Module → Class triple FK | `(class_id, curriculum_version_id, career_path_id)` → `Class(id, curriculum_version_id, career_path_id)` | When all three child values are populated, proves the exact tuple belongs together |
| Module → Version/Path FK | `(curriculum_version_id, career_path_id)` → `CurriculumVersion(id, career_path_id)` | Independently proves Version/Path ownership, including Draft with no Class |
| Transitional Module → legacy Class/Path FK | `(class_id, career_path_id)` → `Class(id, career_path_id)` | Preserves existing Class/Path consistency while legacy rows/readers require it |
| Module owner presence CHECK | `class_id IS NOT NULL OR curriculum_version_id IS NOT NULL` | Rejects only the no-Class/no-Version orphan combination; it does not validate tuple equality or phase eligibility |

All candidate FK columns must have compatible types and signedness: `BIGINT UNSIGNED` as proposed for IDs. Parent and child column order must be identical. InnoDB needs suitable child indexes; MySQL may create supporting indexes, but final index names/order should be explicitly reviewed. The candidate parent keys must be declared unique in the referenced order. The Class triple key supplements, not substitutes for, the existing `(id, career_path_id)` candidate while the legacy FK remains.

Current migration 0003 has `modules.class_id BIGINT UNSIGNED NOT NULL`, `modules.career_path_id BIGINT UNSIGNED NOT NULL`, Class key `(id, career_path_id)`, and Module→Class/Path plus Path/Skill RESTRICT FKs. The proposed Version column and triple keys do not exist in that migration. Therefore the exact triple relationship is a candidate target, not an existing constraint.

### 5.2 CHECK compatibility finding

**Status: READY FOR IMPLEMENTATION REVIEW; scratch-verified on MySQL 8.4.3.** MySQL accepts the direct CHECK together with all three candidate FKs using `ON DELETE RESTRICT ON UPDATE RESTRICT`. MySQL's CHECK limitation is relevant where a checked column is used by a foreign-key referential action that changes the child value (for example CASCADE or SET NULL); it does not make this RESTRICT-only candidate invalid. MySQL documents NO ACTION as equivalent to RESTRICT for InnoDB. A CHECK is enforced by default and rejects FALSE; TRUE or UNKNOWN passes, so the owner columns' intended nullability and FK rules must still be considered explicitly.

Synthetic results: all candidate table constraints were created successfully; A, B, and C were inserted; D was rejected with CHECK violation 3819; a mismatched Class/Version/Path tuple and mismatched Version/Path tuple were rejected by FK 1452; deletion/update of referenced Class or Version parents was rejected by RESTRICT (1451). A separate small action-compatibility probe found CHECK incompatible with CASCADE, SET NULL, and SET DEFAULT on checked child columns (3823). RESTRICT and NO ACTION probes accepted the CHECK. A trigger alternative also rejected D in an isolated probe, but is unnecessary for the current FK action set.

The CHECK can be added only after reviewing existing rows: MySQL rejects adding/enforcing it if any row evaluates FALSE. Current migration 0003 makes `class_id` NOT NULL, so rows represented by that migration satisfy the predicate, but deployed environment state and any prior schema drift are NOT VERIFIED. Do not infer data safety from the migration file alone.

### 5.3 CHECK truth table and alternatives

| Combination | Predicate | CHECK | Service meaning |
|---|---:|---|---|
| A: Class present, Version NULL, Path present | TRUE | Accept | Existing unmapped legacy state only, after explicit approval/inventory |
| B: Class NULL, Version present, Path present | TRUE | Accept | Draft only after nullable expansion and consumer compatibility |
| C: Class and Version present, Path present | TRUE | Accept | Mapped; all relevant tuple FKs must pass |
| D: Class NULL, Version NULL, Path present | FALSE | Reject | Orphan; never eligible |

**Recommendation: CHECK primary.** It is a simple declarative presence guard and has been proven compatible with the specified RESTRICT FK set. **Trigger: fallback only** if a later reviewed design requires a child-changing referential action on these columns and the action cannot be redesigned. Trigger brings ordering, migration, update/insert coverage, and maintenance burden; a trigger does not replace service state validation or tuple FKs. Do not use `SET DEFAULT` as a substitute: the MySQL manual says InnoDB rejects it; a separate scratch probe accepted the clause but did not apply a default on referenced-parent delete and instead raised 1451. Avoid relying on this inconsistent behavior.

State E retires `Module.class_id`. The transitional CHECK must be dropped or replaced in the same reviewed contract transition before/when that column is removed; do not leave an expression referencing a retired column. Final Version/Path columns must be NOT NULL and keep the independent Version/Path FK. Enrollment remains Class-anchored. Any removal/replacement is a later migration design decision, not performed here.

## 6. Migration State A–E

| State | Ownership `(class_id, curriculum_version_id, career_path_id)` | DB owner presence | DB tuple enforcement and NULL bypass | Service eligibility / transition |
|---|---|---|---|---|
| A — Legacy Module | `(NOT NULL, NULL, NOT NULL)` | CHECK passes | Version/Path and triple FKs bypass due NULL Version. Legacy Class/Path FK remains active and must match. | Accepted only for an approved unmapped legacy row. Do not create new rows in A. Inventory and deterministically map or explicitly hold before contract. |
| B — Draft Module | `(NULL, NOT NULL, NOT NULL)` | CHECK passes | Triple and legacy Class FKs bypass due NULL Class. Independent Version/Path FK remains active and must match. | Draft-only. Enable only after `class_id` is nullable and all old consumers are upgraded, gated, or isolated. No learner access. |
| C — Mapped Module | `(NOT NULL, NOT NULL, NOT NULL)` | CHECK passes | All three FKs apply: triple FK proves Class/Version/Path; independent FK proves Version/Path; legacy FK preserves Class/Path tuple. | Required complete mapped shape. Reject partial or mismatched mappings. Published access and immutability require service lifecycle rules. |
| D — Orphan Module | `(NULL, NULL, NOT NULL)` | CHECK fails | Every composite FK can be bypassed due a NULL child part; FKs alone do not reject D. | Never eligible. CHECK rejects; service also rejects. |
| E — Final Module | Class column retired; Version/Path NOT NULL | Transitional CHECK removed/replaced; NOT NULL enforces owner presence | Independent Version/Path FK remains mandatory; no Module→Class FK. | Final Version-owned form after all consumers/history are migrated. Enrollment still references Class. |

For current transition states A–D, the CHECK enforces only **ownership presence**. FKs enforce only **matching populated tuples**. Migration-state eligibility and the rule that A remains an approved legacy exception are **service/migration enforced**. Version/Class publication, Version immutability, authorization, learner visibility, Lesson access, and completion are **service enforced**. A mapped Module must have all three ownership columns populated and pass the triple FK. A Draft Module must have Version and Path populated while Class is NULL. A legacy row with Class populated and Version NULL is accepted only while it remains an approved unmapped legacy state.

**Status: READY FOR IMPLEMENTATION REVIEW.** Evidence: truth-table evaluation plus MySQL scratch tests above. Limit: no live rows or environment-specific mapping were inspected.

## 7. Downstream Relationship Impact

The inventory distinguishes actual migration relationships from proposed Lesson-domain relationships. “Candidate” means design direction only; it is not a claim that a live table/column exists. Historical rows must retain their current identifiers and relationships until a verified replacement path exists.

| Relationship | Cardinality / owner; actual or candidate key/FK evidence | Change, history and backfill risk | Validate before contract |
|---|---|---|---|
| CareerPath → Program | 1:N; Program candidate owner FK to Path; name unresolved | Create Program mapping only where unambiguous; multiple Programs per Path conflict with current published guard | Canonical table name, unique slug/key and Path mapping |
| Program → program_skills | 1:N link rows; candidate composite identity/FKs, exact keys not finalized | Preserve Path-wide `path_skills`; do not repurpose link rows as enrollment prerequisite | Skill links, duplicates, and semantic separation from K-06/K-11 |
| Program → CurriculumVersion | 1:N; candidate Program FK, unique version number, one-published guard | Versions have no existing production rows in migrations; no history backfill assumed | Program identity, version sequence and status invariants |
| CurriculumVersion ↔ Class | Draft 0..1, PUBLISHED exactly 1 valid pair; candidate unique Class Version key and Version/Path FK | Pairing must be deterministic; old Class publication/Path key constrains multi-Program rollout | Exact pair, uniqueness, status reciprocity, moderation and lock behavior |
| CurriculumVersion → Module | Version 1:N; proposed Version/Path FK and unique ordered position; current Module has Class/Path FKs | Map only one-to-one/otherwise unambiguous legacy Class/Module data; preserve legacy columns during expand | Every Module maps to approved Version and Path; positions and repeated primary skills |
| Module → Lesson | 1:N candidate; no Lesson table in migrations 0001–0008 | New content structure; no Lesson history to backfill from Module Material without approved mapping | Lesson identity/order, required status, content and K-41 criteria |
| Lesson → Resource/File/Asset | 1:N candidate; existing `materials.module_id` and `files` cannot be assumed equivalent to Lesson resources | Resource ownership/type/access policy unresolved; moving assets may break URLs/permissions | File references, visibility, rights, storage and preservation plan |
| Enrollment → Class | N:1 actual; `enrollments.class_id` FK to Class; unique user/Class and active-key rules | Keep unchanged; no enrollment rebind to new Version/Class | ACTIVE/COMPLETED/ARCHIVED rows, uniqueness, and same-Program rollover behavior |
| Enrollment → ModuleProgress → Module | Enrollment/Module progress; actual FKs tie progress to enrollment/Class and Module/Class | New Version-owned Module relation can invalidate current `(module_id,class_id)` assumption; add/transition mapping without dropping historical evidence | Each progress row's enrollment, Class, Module and Version resolve consistently |
| Enrollment → LessonProgress | Candidate; no table in current migrations | New server-derived progress; no lesson progress backfill source confirmed | Completion evidence, uniqueness scope, idempotency and K-12/K-15 rules |
| Enrollment → LessonReflection | Candidate; no table in current migrations; K-13 one private unscored reflection per enrollment/Lesson | Pending values 20–2000 and privacy controls; no history table for pilot | Ownership/auth, length policy, retention and uniqueness |
| Module → Quiz → Questions → Options | Actual Module→Quiz unique Module; Quiz→Question→Option FKs in 0003; candidate keys constrain IDs/order | Quiz remains Module-level (K-17); avoid moving quiz ownership with Class | Quiz/Question/Option histories, order, correctness secrecy and FK chain |
| Quiz Attempts and Answers | Actual attempts tie ModuleProgress and Quiz to same Module; answers tie attempt, question and option | Preserve attempt evidence while Module/Class relation changes; no re-parenting | All attempts/answers resolve to same learner, Module, Quiz, Question and option |
| Module → Final Project | Actual one Project per Module via unique Module FK; Program-specific target under K-18/K-40 | Project remains separate from Lesson named “Final Project Submission”; do not invent P02–P10 briefs | Project-to-Module and program/version mapping; Module 05 semantics |
| Project Progress and Submissions | Actual ProjectProgress ties ModuleProgress and Project; Submissions tie ProjectProgress/Project and Rubric/Project | Preserve attempt number, open submission, status history, and K-20–K-23 lifecycle | All historical project progress/submissions match enrolled Version and project |
| Project → Rubric → Criteria | Actual Project/Rubric relation and criteria; current weight field differs from K-37 target | K-37 schema reconciliation needed; criteria snapshot/history immutable as required | Weight total, mandatory thresholds, rubric version and old score interpretation |
| Submission → Review, Assignment, Scores | Actual composite FKs connect Submission/Rubric, Review/Assignment/Mentor and ReviewScores/Criteria | Preserve review history and assignment lifecycle; don't overwrite current review semantics | Every score maps to its review/rubric/criterion; reviewer roles and assignment history |
| Moderation and Publication Records | Actual `class_moderations` is one-stage; proposed richer stages are unresolved | Version publication requires distinct actors and possibly new moderation model; avoid overwriting moderation audit | Actor distinction, skipped mentor recommendation, retry/rejection and status history |

Current migrations use RESTRICT FKs extensively, which supports explicit historical preservation, but it does not itself define retention or guarantee that a proposed re-parenting is safe. No `ON DELETE CASCADE` or automatic enrollment rebind is recommended. Detailed key names beyond those verified in migrations are intentionally not invented.

## 8. API and Consumer Compatibility

The repository scan found current Enrollment, Dashboard, Roadmap, Skill Gap and fixed video routes. No implemented Program/Version/Lesson/Quiz/Project/Review API matching the proposed domain was found. The Decision Log's future API names are requirements/proposals, not evidence of implementation.

| Consumer | Observed dependency | Required compatibility work / disposition |
|---|---|---|
| Enrollment API | Accepts `careerPathId`, resolves a published Class by Path, reads Module by `class_id`, creates Class-bound enrollment/roadmap/progress | Add Program selection per K-08; keep legacy `careerPathId` only under its specified one-published selection rule, otherwise 409; preserve K-06 assessment and K-05/K-07/K-33 idempotency/active constraints |
| Catalog/detail | Static catalog in `lib/elearning/course-catalog.js` and program detail page; published Class checked by Path | Replace/bridge static catalog only after canonical Program naming and publication resolver; catalog browse remains usable without Discovery/Assessment |
| Dashboard | Reads Class/Path/Module/progress | Dual-read or adapt by Enrollment Class → Version → Module while retaining historical records; counts must not conflate Program with Path |
| Roadmap | Reads enrollment/Class/Path and Class-owned Modules | Adapt to Version-owned Modules, but preserve old enrollment's Version and K-16 ordering; do not rebind |
| Skill Gap | Uses Path skills and completed Modules; Module/Class joins | Keep aggregation over applicable `path_skills` and completed Modules (K-11); do not substitute Program skills |
| Learning progress, Lesson access/completion, Reflection | No corresponding routes/schema found | New implementation later; access and progress must be server authorized; apply K-10, K-12, K-13, K-30, K-41 |
| Quiz | Existing schema, no inspected Quiz API route | Preserve Module-level quiz and answer-key secrecy (K-17/K-31); audit any consumers beyond app routes before contract |
| Final Project, Submission, Review | Existing schema; no matching active API route found in inspected app API set | Future services must preserve K-15/K-20–K-25/K-35–K-40; Gate A remains independent of project/submission/review state |
| Admin/Mentor | Prototype audit reports placeholders; moderation schema currently one-stage | Keep role/actor rules K-24/K-27/K-28; publication is blocked pending workflow design |
| Background jobs, analytics, exports, external integrations | No authoritative inventory found in reviewed repository paths | NOT VERIFIED; discover ownership/queries/consumers in each deployed environment before nullable expansion or contract |

Recommended deployment sequence is additive: publish stable identifiers/resolvers; deploy dual-compatible readers and writers; gate creation of Draft Class-less Modules until every old reader is compatible; backfill only deterministic mappings; validate; switch consumers; observe; only then retire legacy Module/Class relationships. Dual-write must not create contradictory ownership. Stop sending legacy `careerPathId` only after UI and all clients have switched and K-08 behavior is implemented. Direct database consumers must be inventoried; repository search cannot establish their absence.

**Status: NOT VERIFIED for complete consumer compatibility.** Evidence: active route and UI/library inspection plus Sprint 4G. Limit: external, scheduled, analytics, export, and deployed consumers were not accessible or established.

## 9. Publication and Transaction Design

This is a conceptual sequence, not SQL or implementation:

1. Create a DRAFT CurriculumVersion under the Program; assign version sequence under a Program lock.
2. Create/edit Version-owned Draft Modules and Lessons. Class may be absent. State B is permitted only after nullable expansion and consumer gates.
3. Validate required Lessons, structured server-verifiable completion criteria, resources and rubric/content requirements. Missing/invalid required criteria reject publication and leave Version DRAFT (K-41).
4. Complete moderation with author, reviewer and approver actor separation per K-27/K-28; a skipped reviewer, if permitted, is logged.
5. In one transaction, lock Program consistently, revalidate that no conflicting published Version exists, archive the prior Version/Class pair as K-32 requires, and publish the new Version with its valid Class. Enforce K-34's consistent Program lock order also used by enrollment.
6. Resolve enrollment against the published Program/Version/Class under the same ordering rules. Existing same-Program ACTIVE enrollment returns existing (K-33); a different active Program remains K-07 behavior. Do not transfer an old enrollment.
7. Reads for existing enrollments resolve their original Class and Version; K-10 determines historical content access. Published Version content remains immutable.

Program lock contention and inconsistent lock order can deadlock or permit two concurrent publishers/enrollments to observe stale state. Revalidate uniqueness and statuses after acquiring locks. Roll back all publication changes if content, moderation, pair, or concurrency validation fails; no half-published Version/Class pair may be visible. If archiving the old pair is part of the atomic rollover and new publication fails, transaction semantics must leave a valid state per K-32; exact recovery and retry behavior require implementation review. Database unique keys protect selected at-most-one invariants, not reciprocal existence, actor roles, eligibility, or content completeness.

**Status: READY FOR IMPLEMENTATION REVIEW.** Evidence: K-01/K-27/K-28/K-32/K-34/K-39. Limit: lock implementation and actual isolation behavior are not tested in an application transaction.

## 10. Data Migration Strategy

No migration is ready to execute. Suggested sequence for a future separately authorized design and implementation:

| Phase | Actions and exit criteria | Readiness / risk |
|---|---|---|
| 0 — Discovery | Inventory each environment's schema/version, migration state, row counts, orphan/duplicate data, actual FK/index definitions, writers/readers, credentials and integrations. Do not infer production from migration files. | BLOCKED until environment access and owner approval; this Sprint did not connect to project DB |
| 1 — Recovery preparation | Take approved backup; rehearse restore and point-in-time/rollback plan on isolated copy; record DDL implicit commit behavior and forward-repair steps | NOT VERIFIED; backup and restore not performed |
| 2 — Expand | Add reviewed Program/Version/Module relationships and exact parent candidate keys/FKs; add nullable Version to Module; preserve Class/Path and downstream constraints. Add CHECK only after duplicate/orphan preflight and validate existing rows. | READY FOR IMPLEMENTATION REVIEW only; exact names and migration order unresolved |
| 3 — Consumer compatibility | Deploy Version-aware resolvers/readers/writers and monitoring. Gate Class-less Draft Module writes until all old consumers tolerate NULL Class. Keep Enrollment Class-bound. | NOT VERIFIED; external consumers unknown |
| 4 — Backfill | Create Program/Version mappings only when source relationship is unique and approved. Backfill Module Version/Path and Class candidate tuple. Quarantine ambiguous rows for human resolution; never guess. | BLOCKED pending per-environment mapping evidence |
| 5 — Validate | Check ownership A/B/C/D counts, exact FK tuples, unique keys, Class/Version publication pairing, Version status, Path consistency, Skills, and every downstream record. Verify Enrollment ACTIVE/COMPLETED/ARCHIVED; ModuleProgress, Lesson/Material progress, reflections, Quiz attempts/answers, ProjectProgress, Submissions, Rubric, Assignments, Reviews, Scores, certificates and reports. | NOT VERIFIED; no live data inspection |
| 6 — Switch | Route catalog/enrollment/roadmap/dashboard/Skill Gap and any direct clients to canonical Program/Version resolver. Observe consistency and rollback thresholds; stop legacy writes only after all consumers pass. | BLOCKED pending consumer inventory and product decisions |
| 7 — Contract | Only after evidence: drop obsolete Module/Class FK/column and old indexes/keys, retain Module Version/Path FK, retain Enrollment Class FK, remove/replace transitional CHECK before retiring referenced column. Preserve history and support forward repair. | BLOCKED; no contract readiness established |

DDL operations may implicitly commit and cannot be treated as transactionally reversible. Each migration needs idempotent preconditions where feasible, postcondition checks, a forward repair path, and a tested restore plan. Do not promise rollback by transaction. Backfill must be resumable and auditable, use deterministic keys, and leave ambiguous rows untouched. No database rows or schema were changed in this task.

## 11. MySQL 8.4.3 Constraint Compatibility

**Environment result: VERIFIED on local MySQL 8.4.3 scratch server, isolated from the project database.** The binary reported MySQL 8.4.3. Synthetic parent and child tables represented the exact candidate composite keys and all three RESTRICT/RESTRICT FKs plus owner CHECK. Parent rows were synthetic. Temporary datadirs were cleaned after testing; no BakatKita database or application connection was used.

| Validation | Result |
|---|---|
| Create Class triple candidate key, Version/Path parent key, all three Module FKs, and CHECK together | PASS |
| Insert A Legacy | PASS; legacy Class/Path FK active; Version-containing FKs bypassed by NULL |
| Insert B Draft | PASS; Version/Path FK active; Class-containing FKs bypassed by NULL |
| Insert C Mapped | PASS; all three FKs active and consistent |
| Insert D Orphan | REJECTED by CHECK, error 3819 |
| Mismatched Class/Version/Path tuple | REJECTED by triple FK, error 1452 |
| Mismatched Version/Path | REJECTED by independent FK, error 1452 |
| Delete/update referenced Class and Version parents under RESTRICT | REJECTED, error 1451 |
| Compare action compatibility | CHECK creation worked with RESTRICT and NO ACTION; CASCADE and SET NULL on checked FK child columns were rejected, error 3823 |
| Trigger alternative probe | Trigger could reject orphan, but is not needed for this RESTRICT design |

For InnoDB, NO ACTION is immediate and equivalent to RESTRICT; it is not deferred validation. CASCADE or SET NULL changes child values and conflicts with CHECK use on those FK action columns under MySQL's rules. The scratch probe with SET DEFAULT is not a viable workaround: while one DDL probe preserved the clause, deleting a referenced parent raised 1451 and did not set a child default; the MySQL manual also states InnoDB rejects SET DEFAULT. This action is not recommended.

CHECK acceptance is not proof of schema-wide migration safety: existing rows must be checked before adding/enforcing it, and MySQL rejects the constraint if a row evaluates FALSE. The current migration's NOT NULL `class_id` suggests the existing documented shape satisfies the predicate, but deployed schema drift and actual rows were not checked. This scratch test does not cover every production index, charset, SQL mode, application transaction, or concurrent deployment behavior.

## 12. Open Decisions and Risks

| Open item | Current evidence and consequence | Status |
|---|---|---|
| Program table name: `programs` vs `learning_programs` | Decision Log Section C records conflict; API/design names do not settle canonical schema | BLOCKED |
| Program title change and Version title snapshot source/timing | Preserve Sprint 4H-C title snapshot recommendation as recommendation only; no policy decision added | PENDING VALIDATION |
| Required/optional Lesson classification | Sprint 4E says all 25 Program 01 Lessons NOT DECIDED | BLOCKED for publication/content completion |
| K-41 completion criteria representation and validators | Gate decided; field/model/type and validators not approved | BLOCKED for publication implementation |
| Lesson content/resources/usage rights | Sprint 4D/4E do not establish approved production assets or rights | PENDING VALIDATION |
| Is Project approval a Module 05 completion condition? | K-15 says only if explicitly approved; K-35 Gate A and K-40 Program gate remain separate | OPEN; do not assume yes |
| Project briefs/rubrics for P02–P10 | K-03/K-40 prohibit invention | NOT AVAILABLE |
| Rubric schema for K-37 | Current migration fields require reconciliation with mandatory criteria, threshold, immutable history | PENDING VALIDATION |
| Existing `published_path_key` | Limits one Published Class per Path; conflicts with multiple Programs per Path | BLOCKED until replacement guard and collision plan |
| Staging/production data mapping | No connection or environment dump used | NOT VERIFIED |
| External consumers, jobs, analytics, exports | Repository scan is not an operational inventory | NOT VERIFIED |
| Backup, restore, DDL recovery | No rehearsal performed | NOT VERIFIED |
| Sprint 4H-C typo | `Logical Logical owner predicate` in State C row; correction is outside Sprint 4I file scope | Recorded, not changed |

Risk controls: retain current constraints until consumer/history checks pass; avoid cascading deletion/rebind; keep Program naming unresolved; don't infer Lesson criteria or project rules; and require an environment-specific preflight before migration. The 4H-C assertion that CHECK is incompatible with RESTRICT is superseded technically by this scratch-verified result, while its other decisions and statuses remain untouched.

## 13. Implementation Readiness Matrix

| Work item | Status | Evidence | Remaining limit / gate |
|---|---|---|---|
| Logical Program/Version/Class/Module direction | READY FOR IMPLEMENTATION REVIEW | K-39, architecture proposal, 4H-B/C | Canonical names and detailed schema sign-off |
| Candidate Module tuple FKs and keys | READY FOR IMPLEMENTATION REVIEW | H-C candidate; exact order validated in scratch | Full migration definition/index review and live row preflight |
| Owner CHECK with RESTRICT FKs | READY FOR IMPLEMENTATION REVIEW | MySQL 8.4.3 scratch DDL and state tests | Environment rows and final migration review |
| State eligibility and API/service rollout | PENDING VALIDATION | K-39 and active consumer scan | All readers/writers and transition policy |
| Program naming | BLOCKED | Decision Log Section C | Product/architecture decision required |
| Lesson publication schema/content | BLOCKED | K-41 + 4D/4E readiness | Required set, criteria model, content and resource approvals |
| Title snapshot policy | PENDING VALIDATION | H-C recommendation retained | Explicit product decision; no change made |
| Rubric schema reconciliation | PENDING VALIDATION | K-37 vs migration 0003/0005 | Approved historical representation and criteria mapping |
| `published_path_key` migration | BLOCKED | Migration 0003 and H-C | Collision analysis and replacement invariant |
| Per-environment data mapping | NOT VERIFIED | No project DB connected | Discovery of each target environment |
| External and scheduled consumers | NOT VERIFIED | Repository scan only | Owner inventory and compatibility evidence |
| Backup/restore and forward repair | NOT VERIFIED | Not run | Approved rehearsal |
| Migration authoring | BLOCKED | unresolved blockers above | Separate explicit authorization after review |
| Migration execution | BLOCKED / NOT AUTHORIZED | Scope says documentation only | Separate explicit authorization and readiness approval |

“Ready conceptually” means the domain direction is documented. “Ready for implementation review” means a reviewer can assess a bounded candidate. Neither means migration-ready. This Sprint does not establish that any change is ready to execute in an environment.

## 14. Recommended Sprint 4J Scope

1. Resolve canonical Program table naming and the title snapshot policy without changing K-01–K-42 interpretations.
2. Approve a complete target schema contract with exact candidate keys, FK names/order/actions, nullability, indexes, CHECK, and State A–E service gates.
3. Decide Lesson required status, completion criteria representation/validators, resource rights, and publication acceptance without fabricating content.
4. Reconcile K-37 rubric needs with existing rubric/submission/review history; decide the Module 05 Project condition under K-15 while preserving K-35 and K-40 separately.
5. Inventory consumers in each environment, including external jobs/direct SQL/exports; design additive rollout and stopping criteria for legacy fields.
6. Perform authorized, read-only environment discovery and deterministic mapping assessment; prepare backup/restore and DDL forward-repair plan.
7. Correct the isolated Sprint 4H-C typo in a separately scoped document correction if requested.

Sprint 4J should first produce reviewed decisions and a migration-ready plan. It should not execute DDL until data mapping, consumer compatibility, recovery, and explicit authorization are complete.

## 15. Scope Confirmation

- Created only `SPRINT_4I_TECHNICAL_DESIGN_CONSOLIDATION.md`.
- Did not modify application source, database, schema contract, migrations 0001–0008, seeds, dependency/package files, configuration, Decision Log, or any other document.
- Did not connect to a BakatKita database. MySQL testing used synthetic data in a temporary scratch server/datadir only; temporary test artifacts were removed.
- Did not stage, commit, reset, clean, checkout, or stash. Existing modified and untracked files were preserved.
- The CHECK is technically valid with the candidate FK set as specified using RESTRICT/RESTRICT. It permits A, B, C and rejects D. FKs remain consistent: Version/Path independently verifies Version ownership; the triple FK verifies mapped Class/Version/Path; the legacy Class/Path FK remains usable for State A and transition. NULL child parts bypass their respective composite FK, so the CHECK is necessary for rejecting D.
- The CHECK does not enforce migration-state eligibility, publication, authorization, or learner access. Those remain service/migration rules. Existing-row compatibility and deployment readiness remain environment-specific and NOT VERIFIED.
- Remaining blockers include Program naming, data mapping, complete consumers, Lesson publication content/criteria, title policy, `published_path_key` transition, rubric reconciliation, and recovery rehearsal.
