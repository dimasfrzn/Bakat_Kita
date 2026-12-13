# Sprint 4H-C — Design Correction & Constraint Validation

**Project:** BakatKita
**Scope:** documentation/design validation only
**Status labels:** DECIDED, PROTOTYPE ASSUMPTION, PROPOSED, PENDING VALIDATION, BLOCKED, NOT VERIFIED

## 1. Executive Summary

This report corrects three gaps in Sprint 4H-B: Module–Class–CurriculumVersion tuple integrity; Program title snapshots for historical enrollment; and implementation-readiness classification.

**PROPOSED integrity correction:** add an exact ordered Class candidate key UNIQUE(id, curriculum_version_id, career_path_id), and a matching Module FK (class_id, curriculum_version_id, career_path_id) to that tuple. Keep an independent Module-to-Version/Path FK so a draft Module without a Class still proves Version ownership. Retain the legacy Module-to-Class/Path FK while old rows/readers need it. Corresponding columns must be compatible BIGINT UNSIGNED types; actions RESTRICT/RESTRICT follow current schema convention. This is a logical design candidate, not approved DDL.

A composite FK alone cannot validate tuples with NULL parts. MySQL InnoDB permits a composite FK row with one or more NULL child columns without a parent match. PROPOSED logical owner-presence CHECK: class_id IS NOT NULL OR curriculum_version_id IS NOT NULL. Its truth table prevents both Class and Version ownership from being absent, while FK constraints validate populated tuples and service rules restrict which state is allowed. However, MySQL 8.4 prohibits CHECK constraints on columns used by FK referential actions; the current composite FKs use RESTRICT actions on these columns. Therefore this direct CHECK is not compatible with the proposed FK set unless that restriction is otherwise resolved. A technically compatible database-enforced alternative is BEFORE INSERT and BEFORE UPDATE triggers that reject rows where both NEW.class_id and NEW.curriculum_version_id are NULL; triggers can coexist with the FKs. Keep this as a PROPOSED alternative, and validate trigger ownership/order in a later implementation design. Draft Module creation is feasible only after modules.class_id NOT NULL and its old ownership requirement are relaxed in a compatibility-safe expand stage. Final ownership requires Version/Path NOT NULL; remove or replace this transitional CHECK when Module.class_id is retired. Enrollment.class_id remains.

**PROPOSED title recommendation:** retain Program's current catalog title and stable slug; store an immutable title snapshot on each CurriculumVersion. Historical enrollment resolves Class → Version snapshot; current catalog uses Program.title. Product renaming policy remains PENDING VALIDATION.

Overall readiness is **BLOCKED for executable schema/migration approval** by canonical Program table naming, cross-environment data/consumer discovery, title policy, lesson/content/criteria and rubric inputs, and rollout/concurrency validation. The corrected relationship is READY FOR IMPLEMENTATION REVIEW as a design candidate only.

## 2. Source Traceability

| Source | Evidence used | Trace |
|---|---|---|
| DECISION_LOG.md, Sections A–C, K-01–K-42 | Version, enrollment, progress, Quiz, Project, moderation, publication, ownership | Reviewed; labels retained |
| PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md (actual Sprint 4A filename) | Program/Version/Module domain | Reviewed; proposal remains PROPOSED |
| SPRINT_4B_TECHNICAL_DATABASE_DESIGN.md, embedded Sprint 4C reconciliation | Candidate keys, lifecycle, rollout, blockers | Reviewed; 4C is embedded, not separate |
| SPRINT_4F_PRODUCT_SME_DECISION_PACK.md; SPRINT_4G_PROTOTYPE_READINESS_AUDIT.md | Product/content, routes, media, readiness | Reviewed |
| SPRINT_4H_DATABASE_DISCOVERY_REPORT.md | Repository/current DB discovery scope | Reviewed; applies only to its stated environment/time |
| SPRINT_4H_B_PROGRAM_DOMAIN_FOUNDATION_DESIGN.md | Candidate entities, constraints, transition, title gap | Reviewed |
| Migrations 0001–0008 | Keys, nullability, RESTRICT, ownership links | Inspected; immutable |
| db/contract/schema-contract.json; db/verify-schema.js | Contract and verification approach | Located/reviewed; not executed |
| API_CONTRACT.md, CURRICULUM_API_IMPACT.md and related architecture/database docs | Class/Module/Enrollment consumers | Reviewed |

**Decision coverage:** K-01–K-04, K-32–K-34 and K-39 cover release/version/Class; K-05–K-11 and K-33 enrollment/history; K-12–K-17 and K-41 Lesson/Module/Quiz/completion; K-18–K-26 and K-35–K-38/K-40/K-42 Project/rubric/reviews/attempts; K-27–K-30 moderation/access. K-31 answer disclosure was checked. K-02 quantities remain planning baselines, not DB constraints. Decision Log Section C conflicts on programs vs learning_programs; unresolved.

## 3. Sprint 4H-B Review Findings

| Finding | 4H-B position | Correction |
|---|---|---|
| Module/Class/Version | Current design does not use exact triple FK and leaves class_id compatibility unresolved | Triple is required to prevent mismatches; exact parent UNIQUE is needed. Draft writes require a compatible nullable class_id stage. |
| Draft without Class | H-B notes current class_id NOT NULL blocks it | Relax only after old readers can handle unpaired draft Modules. |
| Title snapshot | Program title/current identity described, but no explicit snapshot | Version title snapshot is PROPOSED; product rename behavior remains PENDING VALIDATION. |
| Candidate keys | Embedded 4C says triple is unnecessary for its then-current FK set | Corrected FK references it, so exact triple UNIQUE is required now. |
| Readiness | Design readiness is mixed with open content/rollout constraints | This report separates design review from migration approval. |

Retained blockers: canonical table name; existing published_path_key conflict across Programs under a Path; unresolved required Lesson classification/content/criteria; no invented criteria columns under K-41; live behavior and external consumers NOT VERIFIED.

## 4. Module–Class–Version Integrity Design

**Candidate logical relationship:**

- Class parent candidate key UNIQUE(id, curriculum_version_id, career_path_id).
- Module FK (class_id, curriculum_version_id, career_path_id) → Class (id, curriculum_version_id, career_path_id).
- Version/Path key UNIQUE(id, career_path_id); independent Module FK (curriculum_version_id, career_path_id) → Version (id, career_path_id).
- Retain transitional FK (class_id, career_path_id) → Class (id, career_path_id) for legacy rows/readers.
- Use compatible BIGINT UNSIGNED types, exact ordered child indexes, and RESTRICT/RESTRICT actions. Verify the final contract/index order before DDL.

Existing Class UNIQUE(id, career_path_id) omits Version; H-B's UNIQUE(id, curriculum_version_id) omits Path. Neither proves the triple. Exact triple UNIQUE is needed because the corrected FK references that exact order. Existing pair key remains only while legacy FK exists; remove only after its FK/consumers are retired.

Example: Class (7,12,3) with Module (class=7, version=13, path=3) has no matching triple and is rejected. Draft Module (class=NULL, version=12, path=3) passes independent Version/Path validation. Module (class=7, version=NULL, path=3) can bypass the triple FK, so service/backfill must reject it except where an explicitly defined legacy state allows it; eliminate partial tuples before contract. Final design has Version/Path NOT NULL and no Module.class_id, so ownership does not rely on nullable Class FK.

MySQL 8.4 documents that InnoDB composite FK rows with one or more NULL child FK columns need not match a parent. Explicit MATCH clauses are not a fix. MySQL 8.4 supports enforced CHECK constraints; a CHECK must evaluate TRUE or UNKNOWN, while FALSE rejects the row. Adding/enforcing it fails if existing rows violate it. But MySQL 8.4 also prohibits a CHECK on columns used by FK referential actions, and the proposed ownership columns participate in RESTRICT FKs. Thus do not claim this direct CHECK can coexist with the candidate FKs. If considered in isolation, current modules.class_id NOT NULL means current-schema legacy rows satisfy the predicate; still validate every target environment. For a compatible database-level presence guard while retaining those FKs, use a BEFORE INSERT/UPDATE trigger that rejects both ownership IDs NULL, plus service-level state validation. See [MySQL 8.4 Foreign Key Constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table.html), [CHECK Constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-check-constraints.html), and [ALTER TABLE](https://dev.mysql.com/doc/refman/8.4/en/alter-table.html). No DDL was run.

## 5. Migration State Analysis

| State | Ownership values | Database-enforced ownership presence | Database-enforced tuple matching | Service-enforced eligibility and behavior |
|---|---|---|---|---|
| A — Legacy Module | class_id NOT NULL; curriculum_version_id NULL; career_path_id NOT NULL | Logical owner predicate passes; a presence trigger permits it. Version/Path FK is bypassed because Version is NULL | Legacy FK (class_id, career_path_id) must match Class. Triple FK is bypassed because Version is NULL. | Accepted only while explicitly approved as an unmapped legacy row. Do not treat this as a valid final or mapped state. Backfill or halt contract if it remains. |
| B — Draft Module | class_id NULL; curriculum_version_id NOT NULL; career_path_id NOT NULL | Logical owner predicate passes; trigger alternative permits it. Independent Version/Path FK must match | Class/Path and Class/Version/Path FKs are bypassed because class_id is NULL; independent Version/Path FK remains active | Allowed only for draft editing. No learner access. Old consumers must be upgraded, gated or isolated before these rows are created. |
| C — Mapped Module | class_id NOT NULL; curriculum_version_id NOT NULL; career_path_id NOT NULL | Logical Logical owner predicate passes; a presence trigger permits it and rejects the orphan combination. Both ownership anchors exist | Triple FK proves exact Class/Version/Path tuple; independent Version/Path FK also matches. Legacy Class/Path FK may be retained during transition. | Required complete mapped state. Reject mismatch/partial mappings; published access and immutability require lifecycle service rules. |
| D — Orphan Module (invalid) | class_id NULL; curriculum_version_id NULL; career_path_id NOT NULL | Logical CHECK evaluates FALSE; trigger alternative rejects insert/update | All Class/Version composite FKs can be bypassed by NULLs, so they cannot reject this state on their own | Never an allowed migration state. Do not write or backfill an orphan. |
| E — Final Module | Module.class_id retired; curriculum_version_id NOT NULL; career_path_id NOT NULL | Transitional CHECK/trigger is removed or replaced as part of retiring class_id; NOT NULL Version/Path enforce final owner presence | Independent Version/Path FK remains mandatory. No Class FK is required for Module ownership. | Version owns Module under K-39. Enrollment remains Class-anchored. Retire class_id only after all consumers and legacy rows are migrated. |

The logical CHECK expression is a presence guard only. It permits A, B and C, rejects D, and does not establish whether A is an approved legacy row or B is a draft row. Its direct use is blocked by MySQL 8.4 FK referential-action compatibility for this FK set; the trigger alternative enforces the same truth table. It does not prove Class/Version/Path equality, Version status, Class publication, required reciprocal Class existence, moderation, or learner access. Service validation must enforce migration-state eligibility, while the independent Version/Path FK and complete non-null triple FK enforce their respective tuple matches. A published pair is a mapped state plus the required status and transaction rules; publication is not a separate ownership-nullability combination.

**Introduction and final transition:** current schema requires modules.class_id NOT NULL, so current-schema rows cannot have both class_id and curriculum_version_id NULL. Still inventory each target environment. The direct CHECK cannot be added alongside the candidate RESTRICT FKs under MySQL 8.4 rules; use the proposed BEFORE INSERT/UPDATE trigger guard before enabling class_id NULL writes. If a later reviewed design makes a direct CHECK compatible with the retained ownership FKs, MySQL will reject adding/enforcing it when any existing row evaluates FALSE, so validate rows first. In State E, drop the transitional trigger (or CHECK, if separately made compatible) in the reviewed contract step that retires class_id, or replace it with an invariant on remaining owner columns if they are not physically NOT NULL. Do not leave a guard referencing a removed column.

## 6. Program Title and Version Snapshot Analysis

| Option | History, URL and catalog | Workflow, complexity and cost |
|---|---|---|
| A — Immutable title after first publication | Accurate if enforced; stable title/slug. Rename needs a new Program or separately approved mechanism and may fragment catalog identity/URLs. | Simple reads; strict update and exception policy. Product rule unresolved. |
| B — Version title snapshot | Historical enrollment resolves Class → Version snapshot; stable Program identity/slug; current catalog uses Program.title. | Snapshot at version creation and immutable after publish. Simple read path; low-to-moderate implementation cost. |
| C — Controlled title history | Can retain edits, but enrollment still needs deterministic title tied to its Version/publication or temporal query. | More write rules and query complexity; higher cost. A history table alone does not pin release title. |

**Recommendation — PROPOSED:** Option B. Add a Version title snapshot (logical candidate; length/locale subject to product review), keep Program.title as current catalog title and slug stable. Do not backfill historical snapshots from today's title as though historically verified. Existing Version mapping needs an approved source/fallback.

This does not decide whether titles may change. Snapshot timing/source, slug changes/redirects, locale and fallback for old rows are **PENDING VALIDATION**. No schema is approved.

## 7. Full Entity Relationship Validation

| Relationship | Cardinality, ownership and keys | Constraint/lifecycle assessment |
|---|---|---|
| CareerPath → Program | 1:N; Program carries Path | FK; Version/Program Path keys agree. Canonical Program table name BLOCKED. |
| Program → program_skills → skills/path_skills | Program selection join, unique per Program/skill | FKs; composite Path-skill FK prevents cross-Path skill. K-06 assessment remains all applicable Path skills, not narrowed to Program skills. |
| Program → CurriculumVersion | 1:N; version_no unique per Program | FK + UNIQUE(program_id,version_no); generated unique publication key limits one PUBLISHED Version per Program (K-32). Service preserves K-01 immutability. |
| CurriculumVersion ↔ Class | Draft 0..1; published must have one valid pair | UNIQUE(Class.curriculum_version_id), composite Version/Path FK. At-most-one is DB-enforceable; reciprocal existence/status requires publish transaction. |
| Version → Module | 1:N; Version owns Module (K-39) | Final Version/Path FK and non-null; transitional Class triple binds legacy compatibility. Position uniqueness requires active/archived semantics review. |
| Module → Lesson | 1:N; Lesson belongs to Module | FK RESTRICT, UNIQUE(module_id,position). Required/optional undecided. |
| Lesson → resource → file/asset | Lesson has many references; one physical file may have many references | FK to Lesson and shared asset; no binary duplication. Server checks enrollment, Version/resource visibility (K-10/K-30); playback never marks completion (K-12). Public route bypass risk NOT VERIFIED. |
| Enrollment → Class | N:1; remains Class-anchored | Existing FK RESTRICT and unique/history keys; derive Version through Class; never silently rebind. |
| Enrollment → module_progress → Module | Progress must match enrolled Class/Version and Module Version | Existing keys bind enrollment/Class and Module/Class. Replace with reviewed version-aware composite path as ownership changes; retain history. |
| Enrollment + Lesson → lesson_progress | Per learner and Lesson/version context | Composite ownership and unique scope required; exact future fields/keys NOT VERIFIED. Server owns completion/unlock (K-12/K-14). |
| Enrollment + Lesson → reflection | 0..1 current response per pair | UNIQUE(enrollment,lesson); owner/read-only/length rules per K-13; no pilot revision-history table. |
| Module → Quiz → questions → options | Quiz 0..1 per Module; questions/options 1:N | Existing UNIQUE(quizzes.module_id), composite ownership. K-17/K-31 scoring and answer disclosure unchanged. |
| Progress + Quiz → attempts → answers | Attempt ties progress and Quiz for same Module; answer ties attempt/question/option | Existing composite FKs 0005; preserve attempt/history, server scoring and K-31 secrecy. |
| Module → Project | Current 0..1 by UNIQUE(projects.module_id); target one Program Final Project on M05 | K-18/K-40. Briefs/count validation are service/publication policy; no Programs 02–10 invented. |
| ModuleProgress → project_progress → submissions | Progress binds Module; submission binds project/progress/rubric | Existing composite FKs preserve ownership; lifecycle K-20–K-23/K-35/K-38/K-42. |
| Project → versioned Rubric → criteria | Rubric versions belong to Project; criteria belong to Rubric | Preserve historical scoring. Existing criterion uses weight_percent; K-37 needs weight, mandatory and min_score semantics, likely forward schema review. |
| Submission → assignment/review/scores | Assignment, review and criterion scores retain submission/mentor/rubric ownership | Existing composite FKs protect IDs. Actor distinctness, active assignment, statuses and scoring require service (K-24/K-36/K-37). |
| Shared historical progress | All enrollment/progress/Quiz/Project/review history stays with original IDs and Class | RESTRICT, forward-only migration; no cascades/rebinding. K-06/07/09/10/33/42 preserved. |

### Shared media and content access

A single physical video1.mp4 may be referenced by multiple Lesson resource rows using one stable asset/file identity. Each reference remains owned by its Lesson. Server authorization must check the learner's enrollment, Version status (DRAFT never learner-visible), resource publication and sequential Lesson access. A direct public stream route could bypass these checks if reused; integration is NOT VERIFIED. Do not duplicate bytes or treat playback as completion.

### Project gates remain distinct

- K-35 Gate A checks enrollment/access, required Module 05 Lessons and required learning evaluations. It does not depend on project_progress, submissions or reviews.
- K-15 derives Module completion from required Lessons/evaluations; Project approval is a conditional M05 gate only if defined as required.
- K-40 Program completion separately requires required work across M01–M05 and Final Project APPROVED.
- Keep all three distinct. Required/optional Lesson classification and Project-as-M05-completion rule remain unresolved; no default is inferred.

### Additional decision invariants reviewed

| Decisions | Preserved rule relevant to this design |
|---|---|
| K-01–K-04 | Published Version is immutable; corrections use a new Version. Planning targets and linear positions are not publication counts/constraints. |
| K-05–K-10, K-33 | One global ACTIVE enrollment; re-enroll only after COMPLETED/ARCHIVED with assessment and locked attempt numbering; same-target idempotency vs other-Program 409; Path compatibility only under K-08; archive is final; old enrollment history remains readable and is never rebound on Version rollover. |
| K-11–K-17, K-41 | Skill Gap uses completion evidence without auto-mastering; Lesson completion is server-verified, sequential access is server-derived, reflections remain private/unscored, Module completion is server-derived, roadmap follows Module position for Program, Quiz stays Module-level, and required Lesson publication criteria are validated without inventing columns/classification. |
| K-18–K-19, K-20–K-26, K-35–K-38, K-40, K-42 | Project remains on Module 05. Submissions have no business attempt cap/deadline; one open submission and locked, non-reused attempt allocation; schema status names/transitions and review history remain; assigned reviewers are mentors, admins only reassign; initial 5-business-day SLA remains pending confirmation, counts Monday–Friday without holiday calendar, stops at IN_REVIEW, and uses Asia/Jakarta with explicit UTC storage/read semantics under K-25/K-26; K-35 Gate A is separate; K-36 score 75 and K-37 weighted mandatory criteria/immutable rubric history remain; K-38 requires at least one owned file or trimmed HTTP/HTTPS link, with project-specific stricter policy still possible; K-40 Project APPROVED is required for Program completion; K-42 counters are BIGINT UNSIGNED, never reset/reused, with rollback on overflow/failure. |
| K-27–K-30 | Mentor required for publication; author/reviewer/approver role and distinct-actor rules remain; existing single moderation row does not represent all stages; only published Lessons/resources in PUBLISHED/ARCHIVED Version are learner-visible, subject to enrollment and validated media access. |
| K-31 | Correct Quiz answers/keys and revealing explanations stay hidden until the best attempt passes; never serialize answer keys in Lesson responses. |
| K-32, K-34 | One PUBLISHED Version per Program; archive old before publish new under one Program-locked transaction; Class/Version publication is atomic and rolls back together. |
| K-39 | Module is Version-owned; Enrollment remains Class-owned; draft Version may exist without Class; Class/Version pair is required and valid before publication. |

## 8. Constraint Matrix

| Invariant | Candidate key/FK | Nullability/action | Enforcement/status |
|---|---|---|---|
| Program to Path | Program(id,career_path_id) candidate and Path FK | Required; RESTRICT | Proposed; table naming BLOCKED |
| Version ownership | Version(program_id,career_path_id) FK; UNIQUE(program_id,version_no) | Required; RESTRICT | Proposed; title snapshot pending |
| One published Version per Program | Generated unique published key | NULL except published | DB enforces max one; service handles rollover |
| Class to Version/Path | FK(version_id,path_id) → Version(id,path_id); UNIQUE(version_id), exact UNIQUE(id,version_id,path_id) | Class Version nullable during expand | Proposed; exact triple needed by Module FK |
| Module Version ownership | FK(version_id,path_id); UNIQUE(version_id,position) subject to active semantics | Version nullable only State A; final NOT NULL | Proposed; validate lifecycle uniqueness |
| Transitional owner presence | Logical CHECK predicate: class_id IS NOT NULL OR curriculum_version_id IS NOT NULL | Direct CHECK conflicts with FK referential actions; a presence trigger is the DB-enforcement candidate | A/B/C pass; D fails; service selects allowed state |
| Transitional Module/Class | FK(class_id,version_id,path_id) → Class triple; legacy Class/Path FK | Class NULL in State B; Version NULL only in State A | Triple validates C only; independent Version/Path FK validates B/C; service rejects unapproved partial tuple |
| Lesson/resource | Lesson(module_id,position); resource→Lesson/asset | Ownership required; RESTRICT | Proposed; exact content fields NOT VERIFIED |
| Enrollment/progress | Existing Enrollment(id,class_id), progress composite ownership | Class anchor mandatory | Current FKs; version-aware migration needed, preserve history |
| Lesson progress/reflection | Unique enrollment/Lesson; composite ownership through Version | Future columns unapproved | NOT VERIFIED; server rules K-12–K-14 |
| Quiz history | UNIQUE Quiz.module_id; composite attempt/answer FKs | Required IDs | Existing 0003/0005; preserve |
| Project/rubric/review | Existing composite keys; UNIQUE Project.module_id; rubric version | Preserve history; artifact pair per K-38 | Existing ownership; target K-37 requires review |
| Moderation | Class stage/actors | Nullable only for expressly skipped recommendation | Candidate; K-27–K-29 actor/status checks in service |
| Historical deletion | FK RESTRICT | No cascade | Preserve; verify target keys/unique rules later |

## 9. Transaction and Lifecycle Validation

| Lifecycle | Required rule | Enforcement |
|---|---|---|
| Draft Version/content | Draft may exist without Class and hold draft Modules/Lessons | Owner-presence trigger requires a Version when Class is NULL; Version/Path FK validates pair; no learner access |
| Publication | Pair passes moderation, Lesson/content checks; statuses change atomically | K-34: lock Program, archive old published Version first, publish new Version+Class; rollback all on failure |
| Published immutability | No in-place editing | K-01 service boundary; corrections use new Version |
| Enrollment/rollover | New enrollment uses current published pair; active same-Program returns existing | K-06/K-07/K-33 locks; never rebind existing enrollment |
| Archive/history | Archived Version readable only to linked enrollment; DRAFT hidden | K-10/K-30 authorization; independent of current Class status |
| Module completion | Server computes required Lessons/evaluations; conditional Project gate remains separate | K-12/K-15 transaction |
| Program completion | Required work and Project APPROVED plus agreed prerequisites | K-40 server rule; separate from K-15 and K-35 |

UNIQUE(curriculum_version_id) enforces at most one Class, not the reciprocal rule that every published Version has exactly one PUBLISHED Class. Publication transaction validates existence, pair and matching states; locking/rollback protects K-32/K-34. A database FK cannot validate another table's status or required reciprocal row.

## 10. Application/API Compatibility

Current contract and code are Class/Path based, including enrollment via careerPathId.

- Keep Enrollment Class-anchored; Program derives through Class → Version → Program.
- Preserve K-05 global single ACTIVE enrollment; K-06 assessment prerequisite at enrollment/re-enrollment and locked attempt allocation; K-07 same-Program idempotency vs different-Program 409.
- K-08 programId is canonical. Keep careerPathId only if Path has exactly one PUBLISHED Program/Class; otherwise 409 PROGRAM_SELECTION_REQUIRED. Remove old input only after clients migrate.
- Preserve K-10 historical reads and K-33 no automatic rollover of same-Program ACTIVE enrollment.
- Do not expose classless draft Modules to old readers. Upgrade/gate readers or isolate draft authoring before such writes.
- Inventory dashboard, roadmap, learning, Skill Gap, Quiz, Project, reports, jobs, exports and external clients. New columns do not prove consumers migrated.
- Preserve K-16 Program roadmap order from modules.position; legacy ordering remains unchanged.
- Preserve K-31 answer secrecy, project/submission history, and K-42 BIGINT attempt counter/no reset rules.

Exact API rollout and consumer inventory are NOT VERIFIED. Retain legacy FK/index until legacy rows and consumers are retired.

## 11. Migration Safety Assessment

No SQL/DDL is included. Proposed expand-to-contract gates:

1. Discover schema/data per environment; map Class, Module, enrollment/progress, Quiz, Project and reviews. Empty local development evidence does not cover other environments.
2. Expand with nullable mapping columns while old fields, keys and FKs remain. Add exact parent key before triple FK; match child index order. Do not make Module Version required or remove class_id before mapping. Relax legacy class_id only after compatible readers exist.
3. Backfill only unambiguous rows. Validate every tuple, Path/skill and downstream history link; stop on unresolved mapping. Do not infer historical title/content from current catalog.
4. Enable draft writes only when Version/Path are validated, class_id may be NULL, old readers are migrated/gated, and learner APIs reject draft access.
5. Publish through atomic validation/transaction of Version, Class, moderation, content and Lesson criteria. Lock Program consistently against enrollment. Keep published_path_key during expand: it still limits one PUBLISHED Class per Path and conflicts with K-02's multiple Programs per Path. Do not remove it in this sprint.
6. Deploy compatible dual-read/write consumers and observe legacy-column use; preserve current API behavior and K-08 response semantics.
7. Preserve Class and history IDs. Validate ACTIVE/COMPLETED/ARCHIVED reads, Quiz/Project history and progress on copies of target environments; no rebind or cascade.
8. Contract only after complete mapping, validation, consumer sign-off and recovery plan. Final Module Version/Path NOT NULL; retire Module.class_id only then. Never contract Enrollment.class_id.
9. Inventory external integrations/exports/jobs; rehearse backup restore; prepare forward repair and runbook. MySQL DDL can implicitly commit, so application rollback is not a DDL recovery plan.
10. Repeat discovery per target environment. 4H-A's development findings do not establish staging/production state.

Migrations 0001–0008 remain immutable. Schema contract/verifier updates are for a later reviewed implementation package. 4H-A's unique-key summary/detail discrepancy is outside this correction. No DB connection, SQL, DDL, migration, tests or verifier execution occurred.

## 12. Implementation Readiness Matrix

| Topic | Evidence | Status | Next action | Blocks schema? | Blocks migration execution? |
|---|---|---|---|---|---|
| Triple Class/Version/Path | 0003 keys; 4B/4C; MySQL 8.4 manual | READY FOR IMPLEMENTATION REVIEW | Approve exact ordered candidate key/types and contract design | Yes until approved | Yes |
| Draft Module compatibility | 0003 class_id NOT NULL; K-39; H-B gap | READY AFTER DOCUMENTATION CORRECTION | Approve consumer transition and nullable legacy class_id phase | Yes | Yes |
| Canonical Program table | Log §C vs K-39, 4A/4B | BLOCKED | Reconcile programs vs learning_programs | Yes | Yes |
| Title policy/snapshot | H-B, K-01, catalog | PENDING PRODUCT DECISION | Approve rename, snapshot source/timing, slug/locale, legacy fallback | Title schema yes | Yes where historical mapping needed |
| Lesson status/content/criteria | K-12/K-41, 4F/4G | PENDING PRODUCT DECISION | Approve required classification, criteria representation/validators and sourced content | Publish schema portions | Publication/data |
| Moderation persistence | K-27–K-29; existing single-stage table | PENDING TECHNICAL VALIDATION | Choose extension vs new stages; validate actor/status checks | Yes | Publication |
| Old published-path guard | 0003 published_path_key; K-02/K-39 | READY AFTER DOCUMENTATION CORRECTION | Plan later replacement after collision analysis; do not remove here | For final constraint | Multi-Program migration/publish |
| Progress ownership | 0004/0005 Class-bound keys; K-10/K-39 | PENDING TECHNICAL VALIDATION | Map all downstream composite FKs without history loss | Yes | Yes |
| Quiz/history | 0003/0005, K-17/K-31 | READY FOR IMPLEMENTATION REVIEW | Verify scoring, ownership, serializers and service | No domain blocker | Yes |
| Project/rubric | 0003/0005; K-35–K-40; current weight_percent | PENDING PRODUCT DECISION | Supply project briefs/rubrics; approve K-37 schema design | Yes for rubric | Yes |
| API/external consumers | API_CONTRACT and 4G routes | NOT VERIFIED | Complete code and external consumer inventory | Yes | Yes |
| Environment backfill | 4H-A covers stated development only | NOT VERIFIED | Inspect each target environment; backup and classify mapping | No conceptual ERD blocker | Yes |
| Publication/enrollment locks | K-32–K-34; no implementation | PENDING TECHNICAL VALIDATION | Specify lock order, failure/race handling and rehearsal | No conceptual blocker | Yes |
| Schema contract/verifier | Artifacts located; not executed | NOT VERIFIED | Review candidate metadata/fixtures and later verify approved DB | Yes | Yes |
| Shared resource authorization | 4G direct-route risk; no Lesson binding | NOT VERIFIED | Approve asset model and authenticated endpoint/access tests | Protected resource design | Protected publication |
| Backup/restore | No cross-environment rehearsal evidence | NOT VERIFIED | Inventory and rehearse restore/repair | No conceptual blocker | Yes |
| Enrollment/history anchor | K-06/09/10/33, current class_id | READY FOR IMPLEMENTATION REVIEW | Preserve anchor and validate staged history | No | Yes if rows touched |
| Migration mechanics/implicit commit | MySQL and repo forward-only policy | PENDING TECHNICAL VALIDATION | Prepare ordered forward phases/recovery strategy; no old edits | No | Yes |

No readiness label authorizes implementation. “Ready for review” means design review only.

## 13. Unresolved Decisions and Risks

1. **BLOCKED:** Decision Log §C says learning_programs while K-39 and Sprint 4A use programs. Do not create both or silently choose.
2. **PENDING VALIDATION:** title rename policy, snapshot source/timing and historical fallback.
3. **PENDING VALIDATION:** which Lessons are required; K-41 criteria representation/types/validators, source content and resource rights. Do not add unapproved Lesson status/criteria columns.
4. **PENDING VALIDATION:** whether M05 project approval is a Module completion condition under K-15. K-40 still requires APPROVED for Program completion; K-35 Gate A remains independent.
5. **PENDING VALIDATION:** Program-specific Final Project briefs/rubrics. K-37 rubric weight/mandatory/min_score differs from existing weight_percent.
6. **BLOCKED:** old published_path_key conflicts with multiple published Programs per Path. Do not remove before safe later contract.
7. **NOT VERIFIED:** staging/production data, external consumers, live FK state, operational concurrency, backup/restore and protected media integration.
8. Composite FK does not enforce Version status, Class publication, required reciprocal Class, moderation, or draft visibility. Those require service transactions and authorization.
9. K-31 must preserve correct-answer privacy; K-42 counters must be BIGINT UNSIGNED, locked, never reset/reused, and overflow must rollback.
10. Schema contract summary unique count differs from its detailed keys per 4H-A; not changed here.

## 14. Recommended Sprint 4I Scope

1. Resolve Program physical table name and title snapshot product policy.
2. Review the corrected logical ERD and exact ordered composite key/FK candidate; define State A–E and nullable class_id consumer gates.
3. Complete entity-by-entity downstream FK/key design for progress, Quiz, Project, rubric, submission and review; retain historical Class anchor.
4. Obtain Lesson classification/content/criteria and Project briefs/rubrics; keep K-15, K-35 and K-40 acceptance criteria distinct.
5. Inventory API, background, analytics and external readers/writers; define dual-read/write and deprecation signals.
6. Prepare per-environment data discovery, mapping/backfill validation, backup/restore rehearsal, DDL implicit-commit sequencing and forward repair plan.
7. Only after separate approval, prepare forward-only schema contract/verifier and migration implementation package. This document authorizes no implementation.

## 15. Scope Confirmation

Created only SPRINT_4H_C_DESIGN_CORRECTION_VALIDATION.md. No source code, database, SQL/DDL, migration, seed, dependency, package/configuration, Decision Log, Sprint 4H-B document, or other existing document was changed. No staging/commit, database connection, migration, seed, test, or verifier run occurred. Pre-existing working-tree modifications and untracked files were preserved.

### Validation checklist

- K references were checked against the actual Decision Log, including K-31 and K-35–K-42.
- H-B claims were checked against H-B and its embedded 4C reconciliation; the triple key is newly needed because this report adds an exact triple FK.
- Composite parent/child column order is stated identically; both types must match.
- MySQL 8.4.3 composite-FK NULL behavior is sourced to the official manual; no live DDL behavior was tested.
- The logical CHECK permits legacy, draft and mapped combinations but rejects class_id and Version both NULL; MySQL 8.4 FK referential-action restrictions make a direct CHECK incompatible with this FK set. A trigger can enforce the same rule; draft Modules still require the compatibility-safe nullable class_id transition.
- A mapped Module has all ownership columns non-null and cannot mismatch its Class/Version/Path tuple under the candidate FK.
- Final Module ownership uses mandatory Version/Path and removes Module.class_id only after consumer migration; no nullable FK enforces final ownership.
- Enrollment remains Class-anchored; K-15, K-35 and K-40 are separate.
- CHECK truth table reviewed: A/B/C pass, D fails; direct CHECK conflicts with MySQL 8.4 FK referential-action restrictions, so a trigger is the compatible DB-enforcement candidate; full FKs validate populated tuple relationships.
- No required/optional default or title-change policy was invented.
- Headings/tables and internal references reviewed; no executable SQL included.
- New untracked file inspected separately for trailing whitespace; git diff --check run for tracked changes.





