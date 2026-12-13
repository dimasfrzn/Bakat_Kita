# Sprint 4J — Architecture Decisions & Migration Readiness

**Project:** BakatKita
**Phase:** Phase 2 — Curriculum Architecture
**Sprint:** 4J
**Implementation authorization:** NOT AUTHORIZED
**Assessment date:** 2026-11-22

## 1. Executive Summary

Sprint 4J consolidates architecture decisions and migration preparation. The target domain remains CareerPath → Program → CurriculumVersion → Module → Lesson. CurriculumVersion owns Module; Enrollment remains Class-anchored. Draft Version may have no Class; a published Version must have exactly one valid published Class pair. Published Versions remain immutable, and history is not rebound.

**Overall status: READY FOR REVIEW for a gated migration-planning phase; BLOCKED for finalized migration schema, migration package authoring, and execution.** The logical relationships and Module ownership candidate are reviewable. Sprint 4I's MySQL 8.4.3 test established that the owner CHECK is compatible with the proposed RESTRICT/RESTRICT FK set, so CHECK remains the primary recommendation for that unchanged candidate. Sprint 4J does not rerun that test. The schema and rollout are not final because Program naming conflicts with Decision Log Section C; product/content approvals and per-environment data/consumer discovery remain open.

Technical recommendations in this document do not amend K-01–K-42. Product policy stays pending where the Decision Log or SME sources leave it open. Specifically, Program title snapshot remains a recommendation, not an approved rename policy; Lesson required status and criteria are not inferred; Project approval is not automatically made a Module 05 completion condition; and K-15, K-35, and K-40 remain separate.

**Evidence:** repository decision/design documents, migrations 0001–0008, schema contract/verifier, application scan, and Sprint 4I scratch test results. **Limit:** this sprint did not connect to an application database, inspect staging/production rows, inventory external consumers, or rehearse backup/restore.

## 2. Scope and Source Traceability

Only this new document is created. Existing modified and untracked files were present before this work and are preserved. No separate Sprint 4C correction file was found; Sprint 4C material is embedded in Sprint 4B. No source required by the prompt was missing.

| Actual source inspected | Scope used | Evidence limit |
|---|---|---|
| [Decision Log](DECISION_LOG.md), K-01–K-42, Sections B–H | Binding decisions, open values, Section C naming conflict, API and schema changes | Read as current decision source; this document does not amend it |
| [Program Domain Architecture Proposal](PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md) | Program/Version architecture and use of `programs` | Proposal is not live schema |
| [Sprint 4B](SPRINT_4B_TECHNICAL_DATABASE_DESIGN.md), including embedded 4C reconciliation | Existing schema baseline and early target design | No separate `SPRINT_4C_DESIGN_CORRECTION_VALIDATION.md` found |
| [Sprint 4D](SPRINT_4D_LESSON_CONTENT_SPECIFICATION.md), [Sprint 4E](SPRINT_4E_PROGRAM_01_LESSON_CONTENT_BLUEPRINT.md), [Sprint 4F](SPRINT_4F_PRODUCT_SME_DECISION_PACK.md) | Content, required/optional status, criteria, SME decision boundaries | Does not provide approval for undecided lesson rules |
| [Sprint 4G](SPRINT_4G_PROTOTYPE_READINESS_AUDIT.md) | Implemented prototype/API and compatibility findings | Repository scan cannot enumerate deployed/external consumers |
| [Sprint 4H-A](SPRINT_4H_DATABASE_DISCOVERY_REPORT.md), [Sprint 4H-B](SPRINT_4H_B_PROGRAM_DOMAIN_FOUNDATION_DESIGN.md), [Sprint 4H-C](SPRINT_4H_C_DESIGN_CORRECTION_VALIDATION.md) | Database discovery, target model, Module FK candidate, title snapshot recommendation | H-A describes its audited environment/time; no other environment inferred |
| [Sprint 4I](SPRINT_4I_TECHNICAL_DESIGN_CONSOLIDATION.md) | Consolidated architecture, downstream history, CHECK-vs-FK scratch results, readiness | MySQL test was synthetic; no production schema/data validation |
| `bakatkita-db/db/migrations/0001` through `0008` | Existing tables, keys, FKs, nullability, rubric and history shape | Read migration files; did not run them or connect to a DB |
| `bakatkita-db/db/contract/schema-contract.json` and `bakatkita-db/db/verify-schema.js` | Schema contract and verifier artifact | Inspected; verifier not run against a database |
| `API_CONTRACT.md`, `DATABASE_TECHNICAL_DESIGN.md`, `CURRICULUM_API_IMPACT.md`, related database/API design docs | Compatibility and historical assumptions | Actual code and Decision Log used to distinguish implemented from proposed behavior |
| Active `app/api`, selected pages/components/libraries | Enrollment, Dashboard, Roadmap, Skill Gap, static catalog and current Class/Path reads | External jobs, analytics, exports, direct SQL and deployed clients remain NOT VERIFIED |

The prior Sprint 4H-C typo `Logical Logical owner predicate` remains unmodified. It does not change the Sprint 4I technical conclusion. Sprint 4I's owner CHECK, A–E state analysis, and MySQL compatibility result are carried forward without reinterpretation.

## 3. Sprint 4I Blocker Review

| Sprint 4I blocker | Sprint 4J finding | Status / action |
|---|---|---|
| `programs` vs `learning_programs` | K-39 and architecture proposal use `programs`; Decision Log Section C lists `learning_programs`; APIs use `/api/learning-programs` as a resource path | BLOCKED pending canonical schema approval; technical comparison in §5 |
| Program title and Version snapshot | H-C/I recommend a Version snapshot for history; actual rename policy and snapshot timing not approved | PENDING PRODUCT APPROVAL; options in §6 |
| Lesson required/optional and content | 4E reports all 25 Program 01 entries as title/order only and NOT DECIDED for required status | BLOCKED for publication/content readiness; do not classify by position |
| K-41 completion criteria | Publication rule is decided, representation/validators and criteria values are not | PENDING TECHNICAL VALIDATION and SME content approval; options in §7 |
| K-15/K-35/K-40 separation | K-15 makes Project a Module condition only if explicitly decided; K-35 Gate A is pre-submission eligibility; K-40 requires Project APPROVED for Program completion | DECIDED boundaries; only K-15 Project condition remains PENDING PRODUCT APPROVAL |
| K-37 rubric | Current criteria use `weight_percent`; K-37 requires weight, mandatory flag, minimum score and immutable history | PENDING TECHNICAL VALIDATION/product-specific rubric approval; §9 |
| `published_path_key` | Migration 0003 allows only one published Class per CareerPath; target permits Programs each with their own published Class | BLOCKED until replacement invariant, collision checks and consumer rollout are planned; §10 |
| Environment mapping and external consumers | 4H-A records a particular discovery; 4I did not connect to any project DB; external consumer inventory is absent | NOT VERIFIED for staging/production, integrations and scheduled/direct consumers |
| Backup, restore and DDL repair | No rehearsal evidence found in reviewed sources | NOT VERIFIED; prepare runbook and rehearse before migration execution |
| Module CHECK and RESTRICT compatibility | 4I tested the unchanged candidate successfully on MySQL 8.4.3 scratch | READY FOR REVIEW; do not rerun unless keys, columns or referential actions change |

## 4. Architecture Decision Matrix

| Decision | Classification | Evidence and recommendation | Consequence if unresolved / approval |
|---|---|---|---|
| Program → Version → Module ownership | DECIDED | K-39: Version owns Module; Class is the published delivery pair | Do not design a Class-owned final Module model |
| Enrollment anchoring and history | DECIDED | K-05–K-10, K-33, K-39: retain `class_id`, no rebind, preserve lifecycle history | A proposed rollout that changes historical Enrollment ownership is rejected |
| Draft/published pairing | DECIDED | K-32/K-39: draft may lack Class; publish requires valid Version/Class pair; at most one published Version per Program | Reciprocal existence/status needs transaction/service enforcement |
| Program physical table name | PENDING PRODUCT/ARCHITECTURE APPROVAL | Technical recommendation: `programs` (see §5); Section C currently says `learning_programs` | BLOCKS canonical schema and migration authoring |
| Version title snapshot policy | TECHNICAL RECOMMENDATION; PENDING PRODUCT APPROVAL | Keep current Program catalog title; snapshot display title on each Version, following H-C/I recommendation | Without policy, historical display and backfill source are ambiguous |
| Lesson classification and content | PENDING PRODUCT APPROVAL | Keep every required/optional value unassigned until SME decision; §7 supplies decision format | K-15 completion set and K-41 publication set cannot be determined |
| K-41 criteria model | TECHNICAL RECOMMENDATION; PENDING TECHNICAL VALIDATION | Typed, versioned server-side criterion definitions/validators are preferable to opaque arbitrary data; no final fields approved | Required lesson publication remains blocked |
| Project approval as Module 05 completion | PENDING PRODUCT APPROVAL | K-15 explicitly conditional; K-35 and K-40 do not answer this question | Do not infer Module 05 behavior from Program completion gate |
| Rubric schema for K-37 | PENDING TECHNICAL VALIDATION | Preserve old rubric versions and scores; map only after semantic review | Existing score interpretation may otherwise change |
| Published Class uniqueness | TECHNICAL RECOMMENDATION; PENDING VALIDATION | Uniqueness scoped to Version, plus published Version uniqueness per Program; no global one-per-Path guard | `published_path_key` currently blocks target multi-Program publication |
| Data mapping and consumer coverage | NOT VERIFIED | Inspect each environment and all operational readers/writers | Blocks backfill and contract decisions |
| Migration readiness | BLOCKED for authoring/execution | Planning and review tasks can proceed; exit criteria in §§15–16 | No DDL or migration package authorized |

## 5. Canonical Program Naming Analysis

| Aspect | `programs` | `learning_programs` |
|---|---|---|
| Decision Log consistency | Used by K-39 target relationship text and the architecture proposal; conflicts with Section C | Explicitly listed in Decision Log Section C as a needed table |
| Architecture consistency | Short, domain-level entity name matching stable Program concept | Clearer within generic databases that have multiple kinds of programs; still means the same domain entity |
| Naming convention | Plural snake_case matches existing names such as `classes`, `modules`, `projects` | Also matches plural snake_case; adds domain qualifier |
| API/service compatibility | API route name need not equal physical table name; service mapping can remain explicit | Aligns more visibly with `/api/learning-programs`, but URL does not require same DB identifier |
| Migration complexity | Low if canonical name approved before migration; changing later requires FK, query, contract and verifier coordination | Low if approved before migration; equally costly to rename after adoption |
| Long-term maintenance | Concise canonical name and consistent with K-39; possible ambiguity if another Program domain appears later | More explicit in broad schema, but repeats “learning” throughout an already curriculum-specific domain |

**Technical recommendation: `programs`. Status: PENDING APPROVAL, not DECIDED.** It follows K-39 and the architecture proposal, and the Phase 2 curriculum database already has a bounded domain where `programs` is unambiguous. The API route `/api/learning-programs` can remain descriptive without forcing the table name. However, Section C is an explicit conflicting source and cannot be silently overwritten. Product/architecture owner must choose one canonical physical name and reconcile Section C through its own decision process before migration design is frozen. Do not create both tables or alias duplicate ownership.

## 6. Program Title Snapshot Policy

| Option | Historical enrollment | Rename, slug and URL | Backfill/localization | Query and consistency cost |
|---|---|---|---|---|
| A. Immutable Program title after first publication | Stable history without a Version snapshot | Rename becomes prohibited or requires a separate identity/presentation mechanism; slug can remain stable | Easy if title never changes, but localization still needs policy | Simple reads; operationally restrictive for corrections/renames |
| B. CurriculumVersion title snapshot | Class → Version gives historical display title; current catalog reads current Program title | Program title may change for catalog; stable slug/redirect policy remains a separate decision | Historical source must be recorded; never backfill an old snapshot from today's title as if historically verified. Localization needs a locale and snapshot rule | Simple historical lookup; catalog and history may intentionally show different titles |
| C. Controlled Program title history | Historical title resolved by effective-time/history record | Supports rename with explicit history and stable URL/redirect rules | Requires complete dated history; missing history cannot be reconstructed without evidence. Localization multiplies history rules | More joins and temporal edge cases; needs robust audit/version semantics |

**Recommendation: Option B, consistent with Sprint 4H-C and 4I. Status: PENDING PRODUCT APPROVAL.** Keep Program's current catalog title and stable slug as distinct concepts; capture the approved display title on CurriculumVersion at an explicitly chosen lifecycle point and make it immutable no later than publication. This preserves what an enrolled learner was assigned while allowing current catalog maintenance. The sources do not decide whether capture occurs at Version draft creation or publication, rename approval rules, locale storage, URL redirect behavior, or historical backfill source. Product owner/SME must approve those points; no title policy is changed here.

## 7. Lesson Classification and K-41 Criteria

Sprint 4E records 25 Program 01 Lesson titles/order, but no required/optional classification, approved objectives/content, or completion criteria. **All 25 remain NOT DECIDED for required status.** Position does not imply requirement. Do not assume all required or all optional. Program 02–10 content is not defined.

### 7.1 Per-Lesson SME decision record

| Field to decide | Current value/status |
|---|---|
| Lesson identity and title/source | Use only source-backed identity/title; no new ID assigned here |
| Module | Source order/module grouping only; verify with approved curriculum owner |
| Required or optional | NOT DECIDED; requires SME approval |
| Learning objective | NOT AVAILABLE unless separately approved |
| Completion criteria | NOT AVAILABLE; define only after criterion types and evidence are approved |
| Evidence and validation method | NOT AVAILABLE; specify server-verifiable evidence and failure behavior |
| Resource and rights | NOT AVAILABLE; approve resource, storage/URL handling and usage rights |
| SME approval status | NOT APPROVED until recorded by authorized owner |

### 7.2 K-41 criteria representation options

K-41 is DECIDED: every required Lesson must have structured, valid, server-verifiable criteria, and publication must fail while any required Lesson lacks valid criteria. K-12 is distinct: completion itself is validated per Lesson/content type; until criteria are approved, progress accepts START only. Representation is not decided.

| Option | Server validation and publication | Versioning/audit | Maintainability, extensibility and query cost | Assessment |
|---|---|---|---|---|
| Structured JSON/configuration | Validate against an explicit schema and criterion type; publication checks schema and supported validator | Must pin schema/validator version so later code cannot reinterpret published rules | Flexible and compact; arbitrary JSON is harder to query and easier to make inconsistent | Viable only with strict typed schema, versioning and deterministic validator registry; opaque free-form JSON is not recommended |
| Relational criteria records | FK/unique/checks can validate row-level shape; service aggregates all criteria during publication | Strong row-level auditability; changes still need immutable Version semantics | Queryable and extensible, but multiple rows, ordering and cross-row validation increase complexity | Suitable if criteria need rich querying/reporting or reusable components; exact entities/keys require requirements first |
| Typed completion rules | Server maps a controlled rule type to a typed payload and deterministic validator; publication checks supported type/payload | Explicit rule/validator version can be pinned to immutable curriculum content | Stronger domain guarantees and extensibility than arbitrary config; requires maintained validator registry and compatibility tests | **Technical recommendation:** use a typed, versioned rule contract backed by structured persisted values; decide whether those values are JSON or relational after query/audit requirements are known |

No schema field or final table is approved by this recommendation. SMEs must approve evidence and criteria for each required Lesson; technical reviewers must select storage only after representative criteria and query needs are documented.

**Boundary preservation:** playback does not complete a Lesson; START is not COMPLETED; Reflection is unscored and not automatically completion evidence; Quiz remains Module-level (K-17); Module completion is server-derived from required Lessons/evaluations (K-15); publication criteria gate applies only to required Lessons (K-41). Do not conflate any of these.

## 8. K-15/K-35/K-40 Decision Separation

| Rule | What is decided | Project approval effect | Remaining approval |
|---|---|---|---|
| K-15 — Module completion | Server derives Module completion after all required Lessons and required learning evaluations; Module 05 Project approval is a condition only if explicitly decided | CONDITIONAL. No Project condition can be inferred from K-15 alone | Product owner/SME must explicitly approve or reject Project as Module 05 condition |
| K-35 — Gate A | Before submission, checks enrollment/access, required Module 05 Lessons and required learning evaluations | Gate A does not inspect ProjectProgress, submissions or reviews; submission lifecycle validation is a separate check | No new product decision; preserve exact separation |
| K-40 — Program completion | All required Lessons/evaluations across Modules 01–05 plus Final Project APPROVED and other agreed prerequisites | Project approval is required for Program completion | K-40 rule is DECIDED; do not interpret it as K-15 Module completion |

The Module 05 Lesson titled “Final Project Submission” is not the Final Project workflow. Project review occurs after submission. Product approval is needed only to settle the additional K-15 condition; it cannot change Gate A's independence or remove K-40's Program gate.

## 9. K-37 Rubric Reconciliation

Migration 0003 has Rubric versioning/current selection and `rubric_criteria.weight_percent`; existing review/submission tables carry rubric references, and review scores reference rubric criteria. Sprint 4H-B/C note that current criterion structure lacks K-37's mandatory/minimum-score semantics. Do not assume a `weight_percent` value alone represents the complete K-37 contract or that old scores can be recomputed safely.

| K-37 target rule | Existing baseline / target reconciliation | Validation needed |
|---|---|---|
| Total weight exactly 100% per Rubric version | Existing `weight_percent` is row-level; total is aggregate and cannot be proved by a row CHECK alone | Validate every current and historical rubric total; publication/service validates aggregate |
| Each weight >0 and ≤100 | Existing field is `TINYINT` percentage in migration 0003; exact existing constraint/data semantics must be audited per environment | Check type, checks and data; no automatic conversion assumed |
| Mandatory flag and minimum score | K-37 requires `is_mandatory`; mandatory has `min_score` 1–100 and nonmandatory has NULL; current migration baseline lacks these semantics | Additive schema design only after approved target; service/check constraints reviewed |
| Mentor score 0–100 for every criterion | Existing `review_scores.score` and FK to rubric criterion; confirm required-score completeness and historical partial reviews | Audit scores and review finalization rules |
| Weighted calculation | Decimal weighted sum; ROUND_HALF_UP to two decimals before threshold | Service decimal arithmetic and boundary regression cases needed |
| APPROVED | Total ≥75.00 and every mandatory criterion meets minimum | Review transaction validates both aggregate threshold and hard gates |
| Immutable history | Existing Rubric version/current model is a basis; historical Submission/Review/Score references must remain bound to the rubric used | Verify all historical FKs and prohibit updates to used rubric versions |

**Recommendation: retain versioned Rubric identity, add only the minimum approved criterion semantics through a forward-only migration, and freeze any Rubric used by a Submission/Review.** Do not rename or reinterpret old fields until a row-by-row mapping proves equivalence. A score record must continue to resolve through its Review and Rubric/Criterion; no reparenting or destructive conversion. Product-specific criterion names, weights and minima for all 10 Programs remain undecided (K-37).

## 10. `published_path_key` Replacement Design

Migration 0003 defines `classes.published_path_key` from `career_path_id` when Class status is PUBLISHED and makes it unique. This enforces one published Class per Path. K-02/K-39 target multiple Programs within a Path, each capable of a published Class, so the old guard conflicts with the target.

| Design concern | Target invariant / migration preparation |
|---|---|
| Class publication uniqueness | At most one PUBLISHED Class for each CurriculumVersion; candidate uniqueness is scoped to Version, not Path |
| Version publication uniqueness | At most one PUBLISHED CurriculumVersion per Program, separate from Class-per-Version guard (K-32) |
| Reciprocal pair | A Version cannot be published without exactly one valid PUBLISHED Class; a Class cannot be published for a mismatched/nonpublished Version. Transaction/service validates reciprocal existence and statuses |
| Collision risk | Existing one-per-Path data may map without collisions, but new multi-Program data and any pre-existing drift must be checked before replacing the guard |
| Consumer compatibility | Existing resolver assumes published Class by Path. Enrollment API and static catalog must resolve Program, then current Version/Class; legacy `careerPathId` follows K-08 and returns 409 when selection is ambiguous |
| Expand/backfill | Add and validate Version/Program ownership and new uniqueness guard before any consumer depends on it; retain old Path guard during compatibility phase |
| Contract | Only after Program-aware consumers and data checks pass: remove old generated/unique guard through an approved forward migration. Never permit a window without a proven equivalent publication guard |

**Status: BLOCKED for migration finalization.** The intended invariant is technically coherent but exact candidate identifiers/keys and real collisions are NOT VERIFIED. No constraint is removed here. Publication transaction must lock Program consistently per K-32/K-34 and validate pair/status again after acquiring the lock.

## 11. Target Schema Consolidation

This is a conceptual inventory, not a final schema or instruction to add every concept as a new table. “EXISTING” means present in migration files; it does not prove the table exists in every deployed environment. Candidate composite key names and new column names are omitted unless already supported by sources.

| Entity/concept | Purpose and ownership | Existing relationship/key evidence or candidate relation | Status and open decision |
|---|---|---|---|
| CareerPath | Stable career category | Existing `career_paths`; referenced by Classes, PathSkills | EXISTING; preserve Path/Skill semantics |
| Program | Stable catalog offering under CareerPath | Target Path → Program; Program owns Versions and Skills | PROPOSED; physical name BLOCKED (`programs` vs `learning_programs`) |
| ProgramSkill | Program-specific skill association | Logical Program/Skill link; not a replacement for PathSkills | PROPOSED; exact cardinality/key and use remain subject to K-11/K-39 |
| CurriculumVersion | Immutable content/publish version belonging to Program | Candidate Program owner; unique version number and one-published guard | PROPOSED; title snapshot timing and exact schema pending |
| Class | Delivery/publication pair; retains mentor and lifecycle context | EXISTING `classes`, Path FK, `published_path_key`; candidate Version FK/unique pair | EXISTING plus PROPOSED extension; old published guard conflicts |
| Module | Learning unit owned by Version; retains Path Skill relation | EXISTING `modules` currently Class-owned, `class_id NOT NULL`, Path/Skill FK; proposed Version/Path and triple FK/CHECK | EXISTING plus PROPOSED transition; A–E from Sprint 4I |
| Lesson | Ordered content within Module and Version | No Lesson table in migrations 0001–0008 | PROPOSED logical entity; required status, content and criteria open |
| LessonResource | Lesson-owned published resource reference to a file/asset or external resource | Existing `materials` belongs to Module and may reference `files`; not proven equivalent | PROPOSED; storage, rights, publication and mapping pending |
| Enrollment | Learner history tied to Class | EXISTING `enrollments.class_id` FK; active and per-user/Class uniqueness | EXISTING; remain Class-anchored, no Version rollover rebinding |
| ModuleProgress | Enrollment progress for Module | EXISTING keys/FKs bind Enrollment/Class and Module/Class | EXISTING; transition must preserve relationship to original enrolled Version |
| LessonProgress | Server-derived progress per Enrollment/Lesson | No table in current migrations | PROPOSED; ownership, uniqueness and evidence model pending |
| LessonReflection | One private unscored reflection per Enrollment/Lesson (K-13) | No table in current migrations | PROPOSED; retention/privacy/length policy from K-13; no pilot history table |
| Quiz | Module-level scored assessment | EXISTING `quizzes`, unique Module FK | EXISTING; remains Module-level, answer secrecy K-31 |
| QuizQuestion | Question belonging to Quiz | EXISTING `quiz_questions`; Quiz FK | EXISTING; preserve histories/answer validation |
| QuizOption | Option belonging to question | EXISTING `quiz_question_options`; correctness/key uniqueness | EXISTING; do not expose correct answers before K-31 condition |
| QuizAttempt | Attempt for Module progress and Quiz | EXISTING `quiz_attempts` with composite same-Module constraints | EXISTING; preserve attempts and answers during Module ownership transition |
| QuizAnswer | Attempt answer for question/option | EXISTING `quiz_attempt_answers`; composite consistency FKs | EXISTING; validate attempt/question/option history |
| FinalProject | Program-specific project, logically at Module 05 | Existing `projects` is unique per Module; K-18/K-40 target | EXISTING table with target semantics; P02–P10 details not invented |
| ProjectProgress | Learner lifecycle and counters for Project | EXISTING FK ties ModuleProgress and Project to same Module; current attempt fields are narrower than K-42 target | EXISTING; forward-only review for nullable unlimited attempts and BIGINT UNSIGNED counters |
| Submission | Project artifact/attempt history | EXISTING `submissions`; project-progress, Project, Rubric and optional File relationships | EXISTING; preserve attempt/status history and K-20–K-23/K-38 |
| Rubric | Versioned Project scoring definition | EXISTING version/current model and Project relationship | EXISTING; immutable after use per K-37; historical mapping pending |
| RubricCriteria | Weighted criterion belonging to Rubric | EXISTING `rubric_criteria.weight_percent` and criterion identity | EXISTING; K-37 requires mandatory/minimum semantics; details in §9 |
| ReviewAssignment | Submission-to-mentor assignment | EXISTING `review_assignments`; mentor and submitter relationship; active assignment guard | EXISTING; preserve reassignment history and K-24 |
| Review | Reviewer decision over Submission/Rubric | EXISTING `reviews`, status/verdict separation, references assignment/submission | EXISTING; preserve draft/final/superseded history |
| ReviewScore | Score for RubricCriteria on a Review | EXISTING composite Review/Rubric and Rubric/Criterion FKs | EXISTING; validate complete criterion coverage and historical rubric identity |
| Moderation/Publication | Author, reviewer recommendation, approver and Version/Class publication history | Existing `class_moderations` is one-stage; K-28/K-29 require distinct stages/actors | EXISTING limited model; target workflow PROPOSED; exact structure unresolved |
| Certificates/reports | Preserve evidence generated from Enrollment and completion | Migration 0006 has certificates tied to Enrollment; reports/exports not fully inventoried | EXISTING certificates; report consumers NOT VERIFIED; retain historical Enrollment meaning |

The Module candidate owner invariant and FK actions remain those validated in Sprint 4I. No Cascade deletion is proposed. Keep Class-to-Enrollment and downstream history joins until a separate, evidence-based transition design proves every row remains traceable.

## 12. Downstream History and Data Integrity

| History chain | Integrity condition to preserve | Status / validation gap |
|---|---|---|
| Enrollment → Class → Version | Enrollment continues to identify the original Class and its paired Version; completed/archived historical reads follow K-10 | Class FK exists; Version pairing is target design; deployed mapping NOT VERIFIED |
| ModuleProgress → Enrollment/Module | Existing composite FKs require same Class; Version-owned Module transition must preserve the learner's original Version context | Existing history model assumes Module/Class; redesign and backfill NOT VERIFIED |
| LessonProgress/Reflection | Future rows must remain scoped to the Enrollment's Version and Lesson; reflection stays private and unscored | Tables absent; exact keys/behavior NOT VERIFIED |
| Quiz attempts/answers | Attempt ties ModuleProgress and Quiz to same Module; answer ties attempt/question/option | Existing composite relationships; historical data audit not performed |
| ProjectProgress/Submissions | Progress ties ModuleProgress and Project to same Module; submission ties progress/project/rubric | Existing relationships; keep every attempt and status; no rebind |
| Rubric/Review/Assignment/Scores | Review and score remain tied to the Rubric used; mentor assignment and reviewer identity remain historical | Existing composite relationships; rubric version/old score interpretation needs validation |
| Certificates and reports | Certificate ties to Enrollment; any report should resolve historical Enrollment/Class/Version, not latest Program state | Certificate FK exists; report/export consumer set NOT VERIFIED |
| Attempt counters | K-42: BIGINT UNSIGNED, allocated under row lock, monotonic, not reset or reused; failure/overflow rolls back | Current migration 0005 uses narrower `TINYINT UNSIGNED` project attempt fields; a forward-only redesign is required; actual environment values NOT VERIFIED |

No history rebinding, unapproved cascade, or enrollment transfer is allowed. K-33 rollover may return an existing same-Program ACTIVE Enrollment according to the Decision Log; a different active Program remains governed by K-07. Version rollout changes only which Version/Class new enrollment resolves, never the Version attached to an existing Enrollment. Data integrity validation must include ACTIVE, COMPLETED and ARCHIVED Enrollment plus every downstream progress, quiz, project, submission, rubric and review row.

## 13. Environment and Consumer Discovery

### 13.1 Known and unknown environment evidence

| Environment/source | What is known | What remains NOT VERIFIED |
|---|---|---|
| Development discovery documented in 4H-A | Report describes its audit-time schema/migration findings and says inspected e-learning target tables were empty; report notes metadata/count discrepancies | Current state may have changed; do not generalize to another DB or current checkout |
| Sprint 4I MySQL scratch | Synthetic MySQL 8.4.3 tables tested CHECK/FK behavior | Not a project DB; says nothing about project data or schema drift |
| Staging | No direct schema/data inspection in Sprint 4J | Migration state, rows, constraints, backups, app build and consumers |
| Production | No direct schema/data inspection in Sprint 4J | Migration state, rows, constraints, traffic, clients, retention and recovery |
| External/runtime consumers | Repository includes selected app routes and static catalog; no complete operational inventory | Jobs, BI/analytics, exports, direct SQL, mobile/partner clients, scheduled tasks, reporting and integrations |

### 13.2 Required discovery inventory

For Development, Staging and Production independently, collect approved read-only evidence: engine/version; schema and migration ledger; actual DDL/index/FK/CHECK definitions; row counts and null/duplicate/orphan profiles; Class publication collisions; Module-to-Class/Path/Skill mappings; Enrollment lifecycle and all downstream references; current `published_path_key` values; permission-safe backup status; and application release consuming each schema. Record query timestamp, source, environment owner, row count and reproducible validation method. A development table being empty is not evidence that staging or production is empty.

Inventory background and scheduled jobs, analytics, exports, direct SQL consumers, external integrations and UI/API clients. For each, identify owner, read/write tables/columns, deployment cadence, compatibility with nullable `modules.class_id`, Program resolution behavior and retirement evidence. Until then, dual-read/dual-write and legacy field deprecation cannot be approved.

**Status: NOT VERIFIED.** No environment connection or operational messaging was performed in Sprint 4J.

## 14. Backup and DDL Recovery Readiness

| Control | Required before execution | Current status |
|---|---|---|
| Backup strategy | Owner-approved consistent backup covering schema, rows, binary/file references, permissions and migration ledger; define retention and encryption | NOT VERIFIED; no backup taken |
| Restore rehearsal | Restore into isolated environment and prove application/schema/data checks; record duration, missing assets and recovery owner | NOT VERIFIED; no restore performed |
| Point-in-time recovery | Determine whether available and recovery point objective; prove logs/binlogs cover DDL and data interval | NOT VERIFIED |
| DDL implicit commit | Treat MySQL DDL as potentially implicitly committed; do not rely on wrapping the whole migration in a transaction | Technical requirement; migration-specific behavior still needs review |
| Forward repair | For each statement, document precondition, postcondition, partial-failure state, safe retry/repair and operator command | NOT PREPARED |
| Checkpoints | Record migration version/checkpoint, counts, checksums and validation outcomes between expand, backfill, switch and contract | NOT PREPARED |
| Data validation | Stop on failed FK, orphan, duplicate, unmapped or historical mismatch; preserve report and quarantined IDs | NOT PREPARED |
| Operational runbook | Include owner, maintenance window, monitoring, thresholds, pause/abort conditions, communications and escalation | NOT PREPARED |

No backup, restore, or DDL recovery action was performed or claimed. Operational owner must approve the runbook and rehearsal before any environment migration.

## 15. Migration Readiness Checklist

Status values: READY, READY FOR REVIEW, PENDING APPROVAL, PENDING VALIDATION, NOT VERIFIED, BLOCKED. READY here only means the specified review artifact/evidence exists; it does not mean executable authorization.

### A. Architecture

| Checklist item | Status | Exit evidence |
|---|---|---|
| Canonical Program naming | BLOCKED | One approved table name reconciled with Decision Log Section C and K-39 |
| Program/Version ownership | READY FOR REVIEW | Reviewed canonical ER and ownership keys; no unresolved table identifiers |
| Class/Version publication pairing | PENDING VALIDATION | Exact uniqueness candidates plus transaction rules reviewed against K-32/K-34 |
| Module ownership and A–E states | READY FOR REVIEW | Sprint 4I candidate unchanged; service gate and contract transition reviewed |
| Candidate keys and FKs | PENDING VALIDATION | Full target parent/child order, type/signedness, index and actions review |
| Owner CHECK compatibility | READY | Sprint 4I MySQL 8.4.3 scratch verification for RESTRICT/RESTRICT unchanged candidate |
| `published_path_key` replacement | BLOCKED | Collision evidence, scoped published uniqueness and compatible resolver plan approved |

### B. Product and Content

| Checklist item | Status | Exit evidence |
|---|---|---|
| Program title policy | PENDING APPROVAL | Approve snapshot timing, rename, slug/URL and localization rules |
| Required Lesson classification | BLOCKED | SME-approved required/optional value and rationale for every in-scope Lesson |
| K-41 criteria | PENDING APPROVAL | Approved structured criteria/evidence per required Lesson plus validator contract |
| Lesson content/resources | BLOCKED | Approved learning outcomes, content, resource rights/access and publication state |
| Program 01 Project brief/rubric | PENDING VALIDATION | Approved Responsive Website brief and Program-specific rubric |
| P02–P10 project/content | BLOCKED | No approved scope/brief/rubric is available; approve these before authoring those Programs |
| K-15 Module 05 Project condition | PENDING APPROVAL | Explicitly approve or reject independently of K-35/K-40 |
| K-37 Rubric contract | PENDING VALIDATION | Existing/historical rubric mapping and target validation rules reviewed |

### C. Data

| Checklist item | Status | Exit evidence |
|---|---|---|
| Per-environment schema inventory | NOT VERIFIED | Signed evidence for Development, Staging and Production separately |
| Data mapping | BLOCKED | Deterministic, approved Program/Version/Module/Class mappings; ambiguity quarantined |
| Orphan detection | NOT VERIFIED | Counts and row-level disposition for owner/FK orphans per environment |
| Duplicate detection | NOT VERIFIED | Counts against target Program/Version/Class/Module uniqueness |
| Historical relationship validation | NOT VERIFIED | Enrollment and all downstream chains match original Class/Version |
| Backfill determinism | BLOCKED | Repeatable keyed process, resumability, idempotent checkpoint and no guessed rows |

### D. Application

| Checklist item | Status | Exit evidence |
|---|---|---|
| API consumer inventory | NOT VERIFIED | All in-repo, deployed and external callers/owners listed |
| Service and frontend compatibility | PENDING VALIDATION | Program-aware resolver and legacy K-08 behavior reviewed |
| Background jobs, analytics, exports | NOT VERIFIED | Owners and all schema readers/writers mapped |
| External integrations/direct SQL | NOT VERIFIED | Consumer attestations or observed query/access evidence |
| Dual-read/dual-write | PENDING VALIDATION | No contradictory owner writes; rollback/switch semantics reviewed |
| Legacy consumer deprecation | BLOCKED | Evidence all consumers switched and old path no longer queried/written |

### E. Operations

| Checklist item | Status | Exit evidence |
|---|---|---|
| Backup | NOT VERIFIED | Approved backup with integrity evidence |
| Restore rehearsal | NOT VERIFIED | Successful isolated restore and measured validation |
| DDL implicit commit plan | PENDING VALIDATION | Statement-by-statement partial failure and retry analysis |
| Forward repair | NOT VERIFIED | Reviewed repair steps for each migration checkpoint |
| Monitoring and runbook | NOT VERIFIED | Approved alerting, pause thresholds, owners and escalation |
| Explicit approval | PENDING APPROVAL | Separate authorization for migration authoring, then environment execution |

## 16. Recommended Next Phase

| Stage | Work | Objective exit criteria |
|---|---|---|
| 1. Product decisions | Resolve canonical table name; title snapshot lifecycle; Lesson required status and criteria; K-15 Project condition; Project briefs/rubrics and K-37 product rubric inputs | Authorized decisions recorded in controlling product/architecture source; no inferred policy |
| 2. Technical design finalization | Specify target keys/FKs/indexes/nullability, Class/Version publication guards, CHECK, downstream history model, rubric mapping and `published_path_key` replacement | Reviewed logical/physical design with all cross-table invariants and version ownership; no unresolved schema naming |
| 3. Environment discovery | Read-only inventory in Development, Staging and Production; map jobs, integrations, direct SQL, data and deployment versions | Per-environment signed inventory and deterministic/ambiguous data classification; no assumption based on another environment |
| 4. Migration package preparation | Design forward-only expand/backfill/validate/contract sequence and checkpoints; specify idempotency, repair, monitoring and rollback limits | Reviewed migration plan and SQL design artifact; explicit approval to author migration package. No execution yet |
| 5. Migration rehearsal | Backup/restore rehearsal and migration rehearsal on isolated representative copy; validate history and timing | Successful restore/rehearsal; zero unexplained orphans/duplicates; repair plan tested; exit report approved |
| 6. Migration implementation | Author immutable new migration(s), verifier/contract updates and automated data checks under separate authorization | Code review and CI validation; migration package matches approved design and uses forward repair |
| 7. Application/API rollout | Expand-compatible APIs/services/UI; dual-read where needed; controlled writes; monitor and deprecate legacy consumers | All readers/writers pass compatibility evidence; K-05–K-10/K-16/K-31/K-33/K-39 behavior verified |
| 8. Post-migration validation | Validate target constraints, row counts, history, publication/enrollment behavior, dashboards/reports and recovery artifacts | Signed integrity report, zero unresolved critical mismatches, operational owner accepts before contract cleanup |

Sprint 4J is sufficient to begin **planning and review activities** for these stages. It is not sufficient to author a schema-final migration package because canonical naming, product/content inputs and environment mapping remain open. Migration execution is not authorized.

## 17. Open Decisions and Risks

| Item | Status | Owner/decision needed | Risk if unresolved |
|---|---|---|---|
| `programs` vs `learning_programs` | BLOCKED / PENDING APPROVAL | Product/architecture owner; reconcile Decision Log Section C | Competing schema/API assumptions and costly rename |
| Title snapshot timing, locale and slug policy | PENDING APPROVAL | Product owner/SME | Historical labels inconsistent or falsely backfilled |
| Lesson required/optional and criteria | BLOCKED | Curriculum SME and technical validator owner | Completion/publication denominator unknown |
| Project approval as Module 05 completion | PENDING APPROVAL | Product owner/SME | Module completion behavior conflated with Program gate |
| K-37 historical rubric semantics | PENDING VALIDATION | Assessment SME and database reviewer | Existing scores may change meaning |
| `published_path_key` replacement and collision profile | BLOCKED | Architecture/database owner after environment discovery | Multi-Program publication impossible or uniqueness gap |
| Environment data and schema drift | NOT VERIFIED | Database/environment owners | Backfill could orphan or misclassify production history |
| External consumers | NOT VERIFIED | Application/operations/data owners | Nullable expansion or contract can break unknown clients |
| Backup/restore/forward repair | NOT VERIFIED | Operations/DBA | Recovery time/data loss risk after implicit-commit DDL |
| Sprint 4H-C documentation typo | RECORDED, unchanged | Separate correction instruction | Documentation quality issue only; does not alter design conclusion |

P9 remains a simulated assumption where documented as such; it is not promoted to an approved product or operational policy. No decision in K-01–K-42 is changed by this report.

## 18. Scope Confirmation

- Created only `SPRINT_4J_ARCHITECTURE_DECISIONS_AND_MIGRATION_READINESS.md`.
- Did not modify source code, database, schema contract, migrations 0001–0008, seeds, package/dependencies, configuration, Decision Log, or any prior Sprint document.
- Did not connect to any BakatKita database, execute SQL/DDL, create a migration, or run a database verifier. Sprint 4I's existing CHECK/FK test result is carried forward because the candidate did not change.
- Did not stage, commit, reset, clean, checkout, or stash. All pre-existing modified and untracked files were preserved.
- Enrollment remains Class-anchored; final Module ownership remains Version-based; Draft Version may lack a Class; Published Version requires a valid Class pair; historical enrollment/progress/submission is not rebound.
- CHECK remains the primary database owner-presence guard for the tested RESTRICT/RESTRICT FK design. Trigger remains a fallback only if referential actions change and require revalidation.
- K-15, K-35 and K-40 remain separate. No product policy is inferred from the technical recommendations.
- Migration planning can proceed as gated review work; migration schema finalization, package authoring and execution remain blocked/not authorized pending the exits in §§15–16.
