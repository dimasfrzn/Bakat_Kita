# Sprint 4L — Product Decisions & Environment Discovery Preparation

**Project:** BakatKita
**Phase:** Phase 2 — Curriculum Architecture
**Sprint:** 4L
**Assessment date:** 2026-11-22
**Scope:** Decision preparation and read-only environment discovery planning only
**Implementation authorization:** NOT AUTHORIZED
**Database access or execution in this sprint:** NOT PERFORMED

## 1. Purpose and Readiness

Sprint 4L converts the open questions carried by Sprint 4K into approval records, environment evidence checklists, consumer inventories, and recovery preparation. It does not approve a product choice, claim current database state, or authorize migration work.

**Readiness:** Documentation preparation is complete for review. Product approvals remain pending or not decided; current Development, Staging, and Production states are NOT VERIFIED; migration authoring remains BLOCKED; migration execution is NOT AUTHORIZED.

No database connection, SQL, DDL, migration, backup, restore, runtime test, or application change was performed for this document. Repository searches and file reads are source inspection only.

## 2. Source and Status Method

| Source | Use | Evidence status / boundary |
|---|---|---|
| [DECISION_LOG.md](DECISION_LOG.md), K-01–K-42, Sections A–H | Binding policy, architecture, lifecycle, project, rubric, and unresolved naming | Authoritative decision source; not changed |
| [SPRINT_4K_FINAL_SCHEMA_AND_MIGRATION_BLUEPRINT.md](SPRINT_4K_FINAL_SCHEMA_AND_MIGRATION_BLUEPRINT.md) | Consolidated target schema, transition, migration and recovery blockers | Design document; not executable DDL |
| [SPRINT_4J_ARCHITECTURE_DECISIONS_AND_MIGRATION_READINESS.md](SPRINT_4J_ARCHITECTURE_DECISIONS_AND_MIGRATION_READINESS.md) | Name conflict, Option B title recommendation, approval roles, lesson and project distinctions | Recommendations remain recommendations |
| [SPRINT_4I_TECHNICAL_DESIGN_CONSOLIDATION.md](SPRINT_4I_TECHNICAL_DESIGN_CONSOLIDATION.md) | Module ownership and CHECK test evidence | Scratch MySQL test is not production/environment evidence |
| [SPRINT_4E_PROGRAM_01_LESSON_CONTENT_BLUEPRINT.md](SPRINT_4E_PROGRAM_01_LESSON_CONTENT_BLUEPRINT.md) | Exact Program 01 title/order and content readiness | Titles/order available; classification/criteria/content not approved |
| [SPRINT_4F_PRODUCT_SME_DECISION_PACK.md](SPRINT_4F_PRODUCT_SME_DECISION_PACK.md) | SME decision gaps | No approval inferred |
| [SPRINT_4H_DATABASE_DISCOVERY_REPORT.md](SPRINT_4H_DATABASE_DISCOVERY_REPORT.md) | Historical read-only development snapshot | Applies only to the audited bakatkita_dev snapshot and audit time; not current environment verification |
| Migrations 0001–0008 and repository application source | Existing schema declarations and in-repository code references | Source-file evidence only; no live database verification |

Use the labels as follows:

- **DECIDED:** explicitly established by the Decision Log; do not expand beyond its stated scope.
- **APPROVED:** an authorized decision record has approved the specific proposal. No new approval is recorded here.
- **PROPOSED:** a technical or product recommendation awaiting authority approval.
- **PENDING APPROVAL:** a choice is identified and requires its stated approver.
- **NOT DECIDED:** no authoritative choice or per-item value exists.
- **VERIFIED:** direct evidence was inspected for the precise claim and environment/time stated.
- **NOT VERIFIED:** evidence is missing, stale for the question, or outside this documentation-only work.
- **BLOCKED:** dependent work cannot proceed until named evidence or approval exists.
- **REQUIRES RUNTIME TEST / REQUIRES EXTERNAL CONFIRMATION:** source inspection cannot establish runtime behavior or non-repository consumers.

## 3. Decision Register — Canonical Program Name

| Decision | Current source evidence | Status | Approving authority | Dependency / question | Effect if unresolved |
|---|---|---|---|---|---|
| Physical Program table: programs or learning_programs | K-39 and the architecture proposal use programs; Decision Log §C names learning_programs; Sprint 4J records the conflict | PENDING APPROVAL; schema naming BLOCKED | Product/architecture owner, as identified in Sprint 4J | Choose exactly one physical identifier and reconcile the conflicting Decision Log references through the project’s decision process | Blocks canonical schema freeze, contract/verifier design, and migration authoring |
| Logical entity | CareerPath and Program are separate; CareerPath 1:N Program under K-39 | DECIDED — K-39 | Already decided; no new approver | Do not conflate Program and CareerPath or create duplicate Program tables | Must hold through all designs |
| API naming | Existing route naming or proposed /api/learning-programs does not determine the database table name | Decision boundary in Sprint 4J; no table-name resolution | Product/architecture owner still decides the physical name | Keep service/API-to-table mapping explicit | Route strings cannot be used as approval evidence |

**Recommendation only:** programs follows K-39 and the architecture proposal, but remains **PROPOSED / PENDING APPROVAL**. Do not represent it as selected or approved. Do not create both names or an alias table.

## 4. Decision Register — Program Title Snapshot (Option B)

| Item | Option B recommendation | Status | Approving authority | Questions/dependencies |
|---|---|---|---|---|
| Current catalog identity | Program retains the current catalog title and stable slug; catalog title may represent the current offering | PROPOSED; PENDING PRODUCT APPROVAL | Product Owner/SME | Rename policy; slug stability, redirects, locale and catalog history |
| Historical assigned title | Copy the approved display title into the CurriculumVersion; make the snapshot immutable no later than publication; historical Enrollment resolves Class → original Version | PROPOSED; PENDING PRODUCT APPROVAL | Product Owner/SME | Decide capture at Version draft creation or publication; title locale/length; approved source for historical backfill |
| Existing records | Do not populate historical snapshots from today’s mutable title as if it were proven historical fact | Design guard in Sprint 4H-C/4J; source-specific mapping still NOT VERIFIED | Product Owner/SME for fallback policy; DB reviewer for mapping | Need per-environment source evidence and an approved fallback for unmappable history |

Option B remains unchanged from Sprint 4H-C/4I/4J. This document does not change the recommendation, choose its capture time, or approve a rename policy. No final physical column name or locale model is selected.

## 5. Program 01 Lesson Classification and SME Validation

Sprint 4E §4 and §14 list these 25 exact titles and positions. **Required/optional is NOT DECIDED for every row.** Position, title, and Module grouping do not establish requiredness. Program 02–10 Lesson content is not supplied here.

For each Lesson, the curriculum SME must validate the title, order, intended outcome/content, and content fit. The Product Owner/authorized curriculum approver must approve required/optional status. For each Lesson that becomes required, the SME must supply evidence and completion behavior sufficient for K-41; technical reviewers must define a deterministic server-verifiable representation and validator after examples exist. No content, evidence, criteria, or validator is invented below.

| Module / position | Existing Lesson title (exact) | Required / optional | SME validation required | K-41 information still needed if required | Approval responsibility |
|---|---|---|---|---|---|
| M01.1 | Introduction to Web Development | NOT DECIDED | Confirm title/order, outcome, scope and content fit | Approved criterion meaning; acceptable evidence; structured representation; deterministic server validation; invalid/failure behavior | Curriculum SME proposes content/evidence; Product Owner approves requiredness; technical reviewers approve validator design |
| M01.2 | How the Web Works | NOT DECIDED | Same validation record; do not infer from sequence | Same K-41 information; only applicable if required | Same authorities |
| M01.3 | Development Environment Setup | NOT DECIDED | Same validation record; no assumed environment or completion proof | Same K-41 information; only applicable if required | Same authorities |
| M01.4 | Introduction to HTML & CSS | NOT DECIDED | Same validation record; confirm scope and prerequisites | Same K-41 information; only applicable if required | Same authorities |
| M01.5 | Web Standards, Validation & Accessibility | NOT DECIDED | Same validation record; confirm scope and observable outcome | Same K-41 information; only applicable if required | Same authorities |
| M02.1 | HTML Document Structure | NOT DECIDED | Confirm title/order, outcome, scope and content fit | Approved criterion meaning; acceptable evidence; structured representation; deterministic server validation; invalid/failure behavior | Curriculum SME proposes content/evidence; Product Owner approves requiredness; technical reviewers approve validator design |
| M02.2 | HTML Text & Formatting | NOT DECIDED | Same validation record; do not infer from sequence | Same K-41 information; only applicable if required | Same authorities |
| M02.3 | Links, Images & Lists | NOT DECIDED | Same validation record; confirm scope and asset/source needs without inventing them | Same K-41 information; only applicable if required | Same authorities |
| M02.4 | Tables & Forms | NOT DECIDED | Same validation record; confirm scope and observable outcome | Same K-41 information; only applicable if required | Same authorities |
| M02.5 | Semantic HTML | NOT DECIDED | Same validation record; confirm title and pedagogical fit | Same K-41 information; only applicable if required | Same authorities |
| M03.1 | Introduction to CSS | NOT DECIDED | Confirm title/order, outcome, scope and content fit | Approved criterion meaning; acceptable evidence; structured representation; deterministic server validation; invalid/failure behavior | Curriculum SME proposes content/evidence; Product Owner approves requiredness; technical reviewers approve validator design |
| M03.2 | Selectors & Specificity | NOT DECIDED | Same validation record; do not infer from sequence | Same K-41 information; only applicable if required | Same authorities |
| M03.3 | Colors & Typography | NOT DECIDED | Same validation record; confirm scope and observable outcome | Same K-41 information; only applicable if required | Same authorities |
| M03.4 | CSS Box Model | NOT DECIDED | Same validation record; confirm title/order and content fit | Same K-41 information; only applicable if required | Same authorities |
| M03.5 | Backgrounds & Borders | NOT DECIDED | Same validation record; do not infer from sequence | Same K-41 information; only applicable if required | Same authorities |
| M04.1 | CSS Display & Positioning | NOT DECIDED | Confirm title/order, outcome, scope and content fit | Approved criterion meaning; acceptable evidence; structured representation; deterministic server validation; invalid/failure behavior | Curriculum SME proposes content/evidence; Product Owner approves requiredness; technical reviewers approve validator design |
| M04.2 | CSS Flexbox | NOT DECIDED | Same validation record; do not infer from sequence | Same K-41 information; only applicable if required | Same authorities |
| M04.3 | CSS Grid | NOT DECIDED | Same validation record; confirm scope and expected content | Same K-41 information; only applicable if required | Same authorities |
| M04.4 | Responsive Web Design | NOT DECIDED | Same validation record; confirm title/order and learning scope | Same K-41 information; only applicable if required | Same authorities |
| M04.5 | Website Layout Optimization | NOT DECIDED | Same validation record; confirm scope and observable outcome | Same K-41 information; only applicable if required | Same authorities |
| M05.1 | Project Brief & Planning | NOT DECIDED | Confirm title/order and relationship to the separately defined Final Project | Same K-41 information; only applicable if required | Curriculum SME proposes content/evidence; Product Owner approves requiredness; technical reviewers approve validator design |
| M05.2 | Website Structure Implementation | NOT DECIDED | Same validation record; confirm Lesson output without inventing project gate | Same K-41 information; only applicable if required | Same authorities |
| M05.3 | Styling & Responsive Implementation | NOT DECIDED | Same validation record; confirm content and assessment boundary | Same K-41 information; only applicable if required | Same authorities |
| M05.4 | Testing & Quality Review | NOT DECIDED | Same validation record; confirm relation to the Final Project rubric | Same K-41 information; only applicable if required | Same authorities |
| M05.5 | Final Project Submission | NOT DECIDED | Confirm Lesson’s learning purpose and distinguish it from project submission/review | Same K-41 information; only applicable if required | Same authorities |

### 5.1 K-41 decision boundary

K-41 is **DECIDED and active**: every required Lesson must have structured, server-verifiable completion criteria; publication rejects missing or invalid criteria and leaves the CurriculumVersion in DRAFT. K-41 does not decide which Lessons are required, criterion vocabulary/schema, evidence structure, validator implementation, lesson content, or final database schema. K-12 separately requires server-verified completion and START-only progress until criteria are approved. A resource or playback percentage is not assumed to be completion evidence.

## 6. Final Project and Rubric Decision Boundaries

Program 01’s existing Final Project name is **Responsive Website** (Sprint 4E §17). This is separate from the Lesson title “Final Project Submission.” Do not invent Program 02–10 Final Project requirements.

| Decision | What is DECIDED | Status and implementation boundary | Open approval / validation |
|---|---|---|---|
| K-15 — Module 05 completion | Module completion is server-derived from required Lessons and required learning evaluations; Project approval is a Module 05 condition only if explicitly decided | DECIDED rule; Project condition NOT DECIDED / PENDING PRODUCT APPROVAL | Product Owner/SME must explicitly approve or reject Project approval as a Module 05 completion condition |
| K-35 — Final Project Gate A | Submission eligibility checks enrollment/access, all required M05 Lessons and required learning evaluations; Gate A does not inspect project_progress, submissions or reviews | DECIDED; service-enforced | Exact approved M05 required set and evaluations depend on Lesson decisions; submission lifecycle remains separate |
| K-36 — Passing score | Final Project threshold 75/100; mandatory criteria are separate hard gates | DECIDED | No change to K-36; specific project rubric remains to be approved |
| K-37 — Rubric | Weights total 100%; each weight >0 and ≤100; mandatory criterion has min_score 1–100; nonmandatory criterion has NULL min_score; score 0–100; weighted total uses ROUND_HALF_UP to two decimals; approval needs ≥75 and all mandatory minima | DECIDED calculation; rubric content and schema mapping PENDING APPROVAL/VALIDATION | Approve Program 01 criterion names, weights, minima, mandatory flags and immutable version; validate mapping from existing weight_percent and historical scores |
| K-38 — Submission artifact | At least one user-owned file or trimmed HTTP/HTTPS link; server validates ownership, upload completion and URL scheme | DECIDED baseline; any stricter project-specific requirement is NOT DECIDED | Approve Responsive Website brief, deliverable instructions, accepted file/link formats and whether project-specific rules require both |
| K-40 — Program completion | Required learning work across M01–M05 plus Final Project APPROVED; replaces historical 12 Milestones | DECIDED; distinct from K-15 and K-35 | Required lesson set remains NOT DECIDED; no milestone schema/content should be inferred |
| Responsive Website brief and rubric | Existing name is recorded; full brief and specific rubric details are not supplied in source | NOT DECIDED / NOT VERIFIED | Product Owner/SME approve brief; Assessment SME approves rubric; technical reviewers validate K-37 representation |
| Programs 02–10 | No project specification is created by this sprint | NOT VERIFIED; do not invent | Wait for approved Program outlines and project briefs/rubrics |

## 7. Environment Discovery Preparation — Read Only

No environment was connected to or queried in this task. Evidence from Sprint 4H-A is a historical local development snapshot only: it reported MySQL 8.4.3, InnoDB, eight applied migrations, 53 application tables plus schema_migrations, 90 FKs, 34 composite FKs, and zero rows in selected e-learning tables at that audit time. Those figures are **not current verification** and do not apply to Staging or Production. Do not infer that bakatkita_dev represents either environment.

For each environment, an authorized operator should collect evidence using approved read-only access and record timestamp, host/environment identity, collector, query/tool version, and artifact hash. Do not record credentials or secrets. Stop if the environment identity is ambiguous.

| Evidence item | Development | Staging | Production | Method / acceptance |
|---|---|---|---|---|
| Environment identity, owner, access approval | NOT VERIFIED currently; historical local bakatkita_dev snapshot exists | NOT VERIFIED | NOT VERIFIED | Owner confirms target and grants read-only approval before inspection |
| MySQL version and storage engine | NOT VERIFIED currently; 4H-A historical MySQL 8.4.3 / InnoDB | NOT VERIFIED | NOT VERIFIED | Read server version and table engine metadata; compare with approved compatibility requirements |
| Applied migrations and checksums | NOT VERIFIED currently; 4H-A historical eight migrations/checksums matched its snapshot | NOT VERIFIED | NOT VERIFIED | Read migration ledger and compare every recorded checksum with immutable migration files 0001–0008 |
| Tables, columns, types, nullability, defaults, generated columns | NOT VERIFIED currently; 4H-A historical contract comparison only | NOT VERIFIED | NOT VERIFIED | Read metadata; compare to approved contract and migration state; record drift |
| PK, UNIQUE, FK, CHECK, indexes and FK actions | NOT VERIFIED currently; 4H-A historical 90 FKs / 34 composite FKs / 12 checks | NOT VERIFIED | NOT VERIFIED | Capture exact definitions, order, nullability and actions; verify every environment independently |
| Class, Module, Material and published_path_key records/collisions | NOT VERIFIED currently | NOT VERIFIED | NOT VERIFIED | Approved read-only counts, grouped status/collision profile and anonymized IDs; no writes |
| Enrollment, roadmap, Module/Material progress history | NOT VERIFIED currently | NOT VERIFIED | NOT VERIFIED | Count/status and FK-resolution profile; preserve historical Class identity |
| Quiz, question/option, attempt/answer records | NOT VERIFIED currently; 4H-A snapshot reported zero | NOT VERIFIED | NOT VERIFIED | Read-only counts and ownership consistency; do not treat old zero as current |
| Project, ProjectProgress, Rubric/Criterion, Submission, Review, assignment/score data | NOT VERIFIED currently; 4H-A snapshot reported zero | NOT VERIFIED | NOT VERIFIED | Read-only status, attempt, rubric-version and FK integrity profile |
| Legacy records requiring Program/Version mapping | NOT VERIFIED currently | NOT VERIFIED | NOT VERIFIED | Only deterministic source evidence can map; ambiguous rows must be quarantined for owner resolution |
| Integrity anomalies | NOT VERIFIED currently | NOT VERIFIED | NOT VERIFIED | Profile orphans, duplicates, invalid statuses, mismatched Path/Module/Class tuples and counter ranges |
| Backup availability and scope | NOT VERIFIED | NOT VERIFIED | NOT VERIFIED | Operations/DBA provides timestamped backup metadata, retention, encryption and point-in-time coverage |
| Restore-test evidence | NOT VERIFIED | NOT VERIFIED | NOT VERIFIED | Operations/DBA restores to isolated environment, verifies schema/data, duration and recovery objectives; no restore performed here |
| Operational restrictions | NOT VERIFIED | NOT VERIFIED | NOT VERIFIED | Confirm maintenance windows, replication/HA, lock impact, change controls, monitoring, escalation and rollback/forward-repair approvers |

**Acceptance:** each environment has its own dated evidence packet and owner sign-off. Any unavailable access, ambiguous target, schema drift, unexplained data anomaly, or failed restore keeps migration planning BLOCKED. No cross-environment equality assumption is permitted.

## 8. Consumer and Dependency Inventory

Classification refers to the evidence described, not a claim of end-to-end behavior. VERIFIED IN SOURCE means a repository file contains the reference or schema declaration. No consumer is **VERIFIED IN DATABASE** in this sprint because no environment was queried. Repository scans do not establish that a route/service is unused.

| Dependency / item | Source evidence inspected | Classification | Risk / required next check |
|---|---|---|---|
| classes.career_path_id | Enrollment, dashboard, roadmap, Skill Gap and CareerPath SQL paths join or filter through Class CareerPath; e.g. app/api/enrollments/route.js, app/api/dashboard/route.js, app/api/roadmap/route.js, app/api/skill-gaps/route.js | VERIFIED IN SOURCE | Map all readers/writers before changing/contracting; require database row counts and runtime compatibility tests |
| classes.published_path_key | Migration 0003 defines the generated/unique published-Path guard; 4H-A historical metadata inspected that local snapshot | VERIFIED IN SOURCE; current DB state NOT VERIFIED | Inventory exact constraint/generated expression and collisions separately per environment; code search does not prove no direct SQL, ORM, report or external dependency |
| modules.class_id | Enrollment and dashboard/roadmap queries join Modules by Class; existing Module/Class composite relationships are in migrations | VERIFIED IN SOURCE | Preserve until all readers, writers, progress/history FKs and external consumers transition; test dual-read/write compatibility |
| modules.career_path_id | Enrollment and Skill Gap queries filter Module/Path; migration defines Path ownership | VERIFIED IN SOURCE | Keep Path consistency and all path_skills prerequisites; assess every consumer during rollout |
| modules.primary_skill_id | Enrollment prerequisite ordering and Skill Gap aggregate use Module primary skill; source also joins path_skills | VERIFIED IN SOURCE | Retain PathSkills consistency; do not substitute program_skills; regression/runtime tests required after any change |
| enrollments.class_id | Enrollment API creates Class-bound enrollment; dashboard, roadmap and related routes resolve Path through Class | VERIFIED IN SOURCE | K-39 keeps Enrollment Class-anchored; preserve original Class/Version history and test rollover behavior |
| CareerPath-based enrollment API/client | app/api/enrollments/route.js, components/learning/free-course-enrollment-action.js, and legacy CareerPath learning UI send careerPathId | VERIFIED IN SOURCE | K-08 compatibility: only one published Program/Class per Path permits legacy input; otherwise controlled 409; verify runtime and eventual client migration |
| Skill Assessment prerequisites | Enrollment source reads all applicable path_skills; assessment routes and components use CareerPath/skill identifiers | VERIFIED IN SOURCE | K-06 remains enrollment prerequisite for all applicable PathSkills; runtime tests needed; Discovery stays optional for browse/select |
| Skill Gap behavior | app/api/skill-gaps/route.js aggregates completed Module progress by primary_skill_id and PathSkills | VERIFIED IN SOURCE | K-11 behavior must survive ownership transition; runtime regression required; DB values not verified |
| Dashboard/Roadmap Module reads | app/api/dashboard/route.js, app/api/roadmap/route.js and UI use current Class/Module progress structures | VERIFIED IN SOURCE | Include in consumer migration map and runtime tests; do not infer from route inventory that other consumers are absent |
| Quiz tables and proposed Quiz endpoints | Migrations define Module Quiz/question/option/attempt/answer schema; no implementation of the future curriculum Quiz flow is established by this document’s source review | VERIFIED IN SOURCE for schema; NOT VERIFIED for runtime consumer coverage | Preserve attempts and answer secrecy; inspect complete app/routes, jobs and clients with owners; test existing Skill Assessment separately from Module Quiz |
| Project/Submission/Review tables and UI | Migrations define projects, progress, submissions, rubrics, assignments, reviews and scores; /submissions page currently renders an unavailable-feature view in source | VERIFIED IN SOURCE for schema/UI; runtime behavior REQUIRES RUNTIME TEST | No claim of unused schema or absent external writers; inventory operators/administrative tools and validate K-20–K-42 compatibility |
| Progress functionality | Existing Module/Material progress and roadmap routes are visible in source; proposed LessonProgress is not live-schema evidence | VERIFIED IN SOURCE for current structures; future Lesson progress NOT VERIFIED | Map all historical progress before Class/Module constraint changes; test server-authoritative K-12/K-14/K-15 behavior when implemented |
| Public video/resource access | components/learning/learning-view.js requests /api/videos/video1; app/api/videos/video1/route.js serves public/videos/video1.mp4 | VERIFIED IN SOURCE | Access control and deployed behavior REQUIRES RUNTIME TEST; confirm public/external caching/CDN/browser consumers and protect resource access under K-30 before curriculum release |
| Direct SQL, scheduled jobs, analytics, exports, BI, integrations, mobile/third-party clients | No complete owner inventory is present in reviewed repository sources | NOT VERIFIED; REQUIRES EXTERNAL CONFIRMATION | Operations/data/product owners must list readers/writers, credentials, schedules and contracts; lack of repository match is not proof of non-use |
| Live table population and deployed constraints in each environment | No DB access this sprint; 4H-A is historical development-only evidence | NOT VERIFIED | Obtain separately authorized environment metadata/data evidence in §7 |

## 9. Read-Only Consumer Discovery Checklist

- [ ] Identify each consumer owner and environment; include application API/UI, worker/job, admin tools, direct SQL, data pipeline, exports, BI, external client and operational script.
- [ ] Record read/write operations and exact columns/constraints used, deployment version, cadence, criticality and rollback contact.
- [ ] Search repository code and migration history; then have owners confirm consumers outside the repository.
- [ ] Map each Class/Module/Path dependency to its replacement and compatibility window; include published_path_key collision/guard coverage.
- [ ] Verify K-08 client behavior for Program selection and controlled legacy fallback response.
- [ ] Define monitoring and runtime tests for enrollment, Skill Assessment, Skill Gap, Dashboard, Roadmap, progress, video/resource authorization, Quiz, Project and review.
- [ ] Obtain written sign-off that no dependent reader/writer is cut over before its replacement is deployed and observed.

## 10. Migration Recovery and Operational Readiness

This checklist prepares a later separately authorized migration. It is not a migration script or operating authorization.

### 10.1 Before any future migration package

- [ ] Product owner approves canonical Program name, Option B details, Lesson requiredness/content/criteria, Project decisions, and any schema-impacting policy.
- [ ] DB/architecture owners approve exact target keys, constraints, indexes, lifecycle states, and per-environment compatibility.
- [ ] Environment owners provide independent schema/data evidence and deterministic mapping rules; unresolved rows are quarantined and counted.
- [ ] DBA/Operations verifies backup coverage, encryption, retention, point-in-time recovery where applicable, backup consistency and storage access.
- [ ] Restore the chosen backup into an isolated environment; verify migration ledger/checksums, schema, representative rows, FK integrity, application compatibility, elapsed restore time and recovery objectives. Record evidence and sign-off; a backup listing alone is not restore verification.
- [ ] Define maintenance/online-DDL strategy, lock/replication impact, resource limits, observability, alert thresholds, escalation contacts and stop criteria.
- [ ] Freeze and review an immutable migration artifact with preconditions, each DDL operation, expected partial states, validation queries, checkpoints and forward-repair steps.

### 10.2 Expand → backfill → validate → contract

| Phase | Preparation and gate | Recovery evidence / stop point |
|---|---|---|
| Discover | Identify environment, engine/version, exact applied migration ledger/checksums, constraints, consumers, data anomalies and backup/restore status | Stop for unknown environment, drift, unapproved write path, unresolved mapping or unverified restore |
| Expand | Add only approved nullable/compatible structures and target keys; keep legacy columns/guards; deploy compatible application read/write behavior | MySQL DDL can implicitly commit. Record each statement’s start/end state. If interrupted, inspect actual metadata before any retry; do not assume transaction rollback or rerun blindly |
| Backfill | Deterministic, resumable batches with fixed mapping rules, row-level checkpoints and idempotent/restart-safe logic | Reconcile source/target counts, IDs, status and ownership. Quarantine ambiguity; stop on duplicate, orphan, mismatch or counter range issue |
| Validate | Compare row counts, checksums or agreed key samples, status distributions, FK/unique/CHECK integrity, Module/Class/Version tuples, enrollment/history and rubric interpretation | Do not proceed with unexplained delta or failed invariant. Preserve reports and source snapshots for owner resolution |
| Application cutover | Deploy compatible consumers, observe old/new result parity, verify jobs and external owners; switch only after explicit gate | Stop or pause traffic/write switch on divergence; retain legacy readers/columns until recovery plan authorizes transition |
| Contract | Remove old columns/constraints only after no-legacy-reader/writer evidence and successful validation | Contract DDL may implicitly commit and is not safely reversed by a transaction. Prefer approved forward repair or restore-based recovery; keep old guard until replacement is proven |
| Post-migration | Validate schema contract, migration ledger, all ownership/history invariants, service behavior, metrics and backup | Record completion evidence, residual issues, recovery window and separate approval before later cleanup |

### 10.3 Interruption and recovery decisions

| Interruption/anomaly | Immediate decision | Recovery route / required authority |
|---|---|---|
| DDL failed before expected structure appears | Stop and inspect schema/ledger using approved read-only process | DBA determines whether to retry, apply forward repair, or restore; no blind rerun |
| DDL appears partially applied or ledger differs | Freeze dependent deployment/write changes; capture exact metadata and logs | DB owner creates reviewed forward-repair plan; reconcile migration ledger only under approved procedure |
| Backfill worker stops | Stop affected batch and preserve checkpoint/row identifiers | Verify idempotence and partial batch state; resume only from validated checkpoint |
| Duplicate, orphan, mismatched Path/Version/Class or ambiguous mapping | Halt backfill/contract for affected population | Quarantine; product/data owner resolves mapping; DBA validates repair; never choose by guess |
| Counts or integrity reports diverge | Stop cutover/contract; retain both source and target | Reconcile row-level delta and correct forward; restore only under approved impact decision |
| Application/runtime regression | Stop rollout or route to compatible version if available | Incident lead/owner chooses rollback of app versus forward fix; data writes and mixed-version behavior must be understood |
| Backup/restore verification fails | Do not begin migration | Operations/DBA must establish a valid backup and successful isolated restore |
| Contract step completed and rollback is requested | Do not assume DDL can be transactionally undone | Assess tested forward repair versus restore, data loss window and service interruption; explicit DB/operations/project owner decision required |

**Rollback limitation:** MySQL DDL may implicitly commit, and dropped/rewritten data may not be restored by reverting application code. Define recovery per statement. A safe recovery may require forward repair or restoring a verified backup and replaying approved writes; the choice depends on the actual change and recovery objectives. No rollback path is claimed tested here.

## 11. Integrity and Reconciliation Evidence Required

Before migration authoring or execution, require per-environment evidence for:

- Migration ledger and checksums exactly reconciled with 0001–0008; never edit those historical files.
- Class/Module mappings, duplicates, NULL transition rows, published_path_key collisions, same-Path multiple Programs, and valid target ownership tuples.
- Every Enrollment’s original Class, every ModuleProgress/RoadmapItem’s Class/Module, and all Material, Quiz, Project, Submission, Rubric, Review, Score and Certificate references.
- Every parent/child FK count and composite tuple; zero unexplained orphan or mismatch rows; exact generated/unique/CHECK definitions and action behavior.
- primary_skill_id remains valid for its CareerPath path_skills; all applicable PathSkills enrollment prerequisite logic remains unchanged.
- Project attempt counter ranges and semantics before K-42 forward type change; preserve monotonic counters, history and overflow behavior.
- Rubric weights, historical approvals, criterion minima and score interpretation before any K-37 mapping; quarantine any conversion that could alter old verdict meaning.
- Data reconciliation report with source/target counts, per-table deltas, row identifiers for exceptions, approver, timestamp and artifact hash.

## 12. Approval and Responsibility Matrix

| Work | Responsible evidence owner | Decision/approval authority | Blocks |
|---|---|---|---|
| Canonical Program name | Product/architecture owner | Product/architecture owner records one canonical name and reconciles Decision Log conflict | Canonical schema and migration authoring |
| Option B capture/rename/locale/backfill policy | Product Owner/SME; data owner for history source | Product Owner/SME | Historical title schema/mapping |
| Lesson order, scope, requiredness, outcomes, content | Curriculum SME | Product Owner/authorized curriculum approver | Completion denominator and K-41 publication set |
| K-41 evidence and criteria examples | Curriculum SME | SME approves criteria/evidence; technical reviewers approve deterministic representation/validator | Required Lesson publication and progress implementation |
| Responsive Website brief and rubric | Product Owner/Curriculum SME and Assessment SME | Product Owner/SME; technical reviewer for implementation representation | Project readiness and K-37 mapping |
| Environment evidence | Environment owner/DBA/Operations | Respective environment owner and DB/Operations approver | Data mapping, rehearsal and execution readiness |
| Consumer inventory | Application, operations, data and external system owners | Each owner confirms their consumers; architecture/change owner accepts coverage | Nullable expansion, application cutover and contract |
| Backup/restore/recovery plan | DBA/Operations | Operations/DBA and project owner | Migration authoring/rehearsal/execution |
| Migration artifact and execution | DB/architecture implementers | Separate explicit approvals per 4K authorization levels | No authorization is granted by 4L |

## 13. Dependencies and Open Questions

| Item | Status | Dependency to unblock | Current effect |
|---|---|---|---|
| programs vs learning_programs | PENDING APPROVAL / BLOCKED | Product/architecture owner decision and Decision Log reconciliation | No canonical physical schema |
| Option B timing/rename/locale/fallback | PENDING APPROVAL | Product Owner/SME decision and historical source evidence | No title snapshot final schema or backfill |
| 25 Lesson required/optional values | NOT DECIDED | Per-Lesson SME validation and authorized Product approval | K-15 denominator and K-41 gate set unknown |
| K-41 rule types/evidence/validators | NOT DECIDED / PENDING TECHNICAL VALIDATION | Requiredness and representative SME-approved criteria; technical design review | No implementation/schema finalization; publication stays blocked if required criteria invalid/missing |
| Responsive Website brief and rubric details | NOT DECIDED | Product/curriculum and assessment approvals | No Program 01 project content/rubric package |
| K-15 Project as Module 05 condition | PENDING APPROVAL | Explicit approve/reject by Product Owner/SME | Must not be inferred from K-35 or K-40 |
| Development current state | NOT VERIFIED | Authorized read-only reinspection with environment identity | Historical 4H-A snapshot alone cannot support current migration plan |
| Staging/Production state | NOT VERIFIED | Independent access approval and environment-specific evidence | No claim about schema/data equality or emptiness |
| Legacy mapping/collisions | NOT VERIFIED | Per-environment data profile and approved deterministic map | Backfill and contract blocked |
| In-repository/external consumers | PARTLY VERIFIED IN SOURCE; overall NOT VERIFIED | Code/runtime review and external owner confirmations | Contract and deployment order blocked |
| Backup/restore/recovery | NOT VERIFIED | Approved backup and successful isolated restore/rehearsal | Migration authoring/execution blocked |
| Explicit implementation/execution authorization | NOT AUTHORIZED | Separate authorization after readiness gates | No migration, DDL or DB write may proceed from this document |

## 14. Decision Status Summary

### DECIDED

- K-01–K-42 remain authoritative and unchanged; no interpretation is amended here.
- CareerPath and Program remain separate; CurriculumVersion owns Modules; Enrollment remains Class-anchored (K-39).
- Discovery is optional; browsing/selecting a Program does not require Discovery or Skill Assessment; enrollment still requires all applicable CareerPath path_skills assessments under K-06.
- Published CurriculumVersion immutability, publication/access, server-computed completion, K-13 reflection ownership, K-14 unlocking, K-15 server-derived Module completion, K-16 order, K-17 Module Quiz, and K-41 publication gate remain in force.
- K-35, K-36, K-37, K-38 and K-40 remain distinct; K-42 remains BIGINT UNSIGNED, locked, monotonic and not reset/reused.

### PROPOSED

- Use physical programs as a candidate because K-39/architecture proposal use it; not approved.
- Option B: current catalog title plus immutable CurriculumVersion title snapshot; no capture-time/rename/locale approval.
- Typed, deterministic, server-side criteria/validator representation is a technical direction only; exact model not selected.

### PENDING APPROVAL

- Canonical Program physical table name.
- Option B snapshot timing, locale, rename/slug/redirect behavior and historical fallback.
- Project approval as a Module 05 completion condition under K-15.
- Responsive Website brief, submission specifics and project-specific rubric/content.
- Any stricter K-38 artifact rule beyond the decided baseline.

### NOT DECIDED

- Required/optional status for each of all 25 Program 01 Lessons.
- K-41 criterion vocabulary, payload/schema, evidence structure, validator implementation and detailed per-Lesson criteria.
- Program 02–10 outlines, Lesson content, projects and rubrics.
- Current per-environment mapping and collision findings.

### BLOCKED

- Canonical physical schema finalization and migration authoring until naming/product/schema decisions are approved, environment-specific mapping and complete consumer coverage exist, and backup/restore/recovery are verified.
- Migration execution remains NOT AUTHORIZED regardless of documentation completion.

## 15. Readiness Assessment

| Readiness dimension | Status | Evidence / exit criteria |
|---|---|---|
| Documentation readiness | READY FOR REVIEW | Sprint 4K corrections and Sprint 4L planning/checklists documented; human/product review still needed |
| Product decision readiness | BLOCKED / PENDING APPROVAL | Table name, snapshot policy, Lesson classification/criteria and Project details are unresolved |
| Environment discovery readiness | PREPARED; NOT VERIFIED | Separate read-only evidence plan exists; no Development/Staging/Production was queried in this sprint |
| Migration authoring readiness | BLOCKED | Needs approved schema, per-environment data mapping, complete consumers, verified backup/restore, and recovery plan |
| Migration execution readiness | NOT AUTHORIZED | Requires separately reviewed package, isolated rehearsal, preflight, ops approval and explicit execution authorization |

## 16. Change Boundary and Validation Record

- Sprint 4L is a planning/read-only-preparation document. No database, environment, SQL, DDL, migration, backup/restore, runtime test, seed, dependency, configuration, package or application source was accessed or changed.
- Decision Log K-01–K-42 was treated as authoritative and not modified. Recommendations and pending decisions remain labeled.
- The 25 Program 01 titles/order were copied from Sprint 4E; no title, lesson content, status or criteria was invented.
- Environment status distinguishes historical 4H-A development evidence from current verification; Staging and Production are NOT VERIFIED.
- Consumer evidence is source inspection only; no consumer is claimed VERIFIED IN DATABASE, and no route/service is claimed unused from a search result.
- No migration, database write, staging, commit, reset, clean, checkout or stash was performed.

## 17. Next Actions and Gates

1. Product/architecture owner records the canonical Program table name and reconciles Decision Log references.
2. Product Owner/SME decides Option B lifecycle timing and rename/locale/fallback policy.
3. Curriculum SME validates all 25 Lessons; Product Owner approves requiredness; SMEs and technical reviewers define K-41 criteria/evidence/validators without expanding the decision beyond its scope.
4. Product/Assessment SMEs approve the Responsive Website brief/rubric and explicitly resolve K-15 Project as Module 05 condition.
5. Each environment owner authorizes and supplies independent read-only Development, Staging and Production evidence; no data equality assumption.
6. Application/operations/data/external owners complete consumer inventory and runtime test plan.
7. DBA/Operations verifies backup and isolated restore; DB/architecture owners approve a forward-repair/recovery package.
8. Reassess migration-authoring readiness only after all preceding evidence is reviewed; request separate authorization before authoring or execution.

---

**Sprint 4L conclusion:** this preparation makes decisions and evidence gaps reviewable. It does not mean the schema is final, environments are ready, or a migration is authorized.

