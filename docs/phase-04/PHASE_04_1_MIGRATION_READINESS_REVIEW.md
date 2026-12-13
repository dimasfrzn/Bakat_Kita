# Phase 04.1 — Focused Migration Readiness Review

**Assessment date:** 1 December 2026

**Scope:** Read-only review at branch `main`, HEAD `c9eb3e806402e8893b72211f298042e749ce5aaf`.

**Decision status:** **RESOLVED — OPTION B APPROVED** by PO-PS-07 on 2026-12-01. Remaining physical schema details require technical specification; Migration Plan drafting and migration execution are not authorized.

**Authorization:** No Migration Plan, SQL, migration, database operation, data movement, implementation, publication, or learner-completion behavior is authorized.

## 1. Executive finding

Alternative C remains the approved architecture: new Program learning entities coexist with the existing model. PO-PS-01 through PO-PS-06, PO-H06 through PO-H10, K-41 principles and allowlist, the 2026-11-30 K-42 reaffirmation, STD-URL/STD-LABEL/STD-REFCFG/STD-ARCH/STD-FILE, Phase 03 FINAL APPROVED, and migration immutability remain intact.

PO-PS-07 expressly approves Option B as an additive physical identity decision. `curriculum_version_id` is stored explicitly in both LessonProgress and Reflection, alongside their other approved identity fields. This resolves the prior Option A/Option B decision blocker; it does not select exact composite FKs, parent UQs, child indexes, CHECKs, or other unapproved physical details. The Technical Blueprint §8 remains useful as historical design analysis: it recommended B but did not itself approve it. The new PO decision does not amend or supersede PO-PS-01–06 or PO-H06–H10.

PO-PS-01 approves exact parent candidate keys `enrollments(id,class_id,curriculum_version_id)` and `classes(id,curriculum_version_id)`. Both are absent from the 0001–0010 baseline; existing wider keys with interposed `program_id` are not substitutes. Adding them is technically coherent with MySQL 8.4.3 composite-FK design, but requires a separately authorized forward-only migration and live preflight before execution.

**Gate:** the identity-storage decision is closed as **RESOLVED — OPTION B APPROVED**. Exact composite relationships, candidate keys, child indexes, CHECKs, unapproved physical representations, MySQL 8.4.3 compatibility, ordering, live-data verification, and recovery analysis remain. These are technical specification and verification dependencies, not grounds to reopen the PO's Option B choice. K-41 validators, Program 01 editorial criteria, and File readiness remain blockers to publication, resource delivery, or learner completion in their respective scopes. This review is not a Migration Plan and does not authorize drafting or execution.

## 2. Authority and conflict handling

Authority is applied by decision scope, not document recency alone.

| Scope | Controlling evidence | Active conclusion |
|---|---|---|
| Architecture / coexistence | Technical Blueprint §§1, 4, 9; PO Decision Record §9 | Alternative C; retain legacy entities/relations. No automatic mapping, history movement, overwrite, deletion, or reassignment. A new Enrollment receives its own progress chain. |
| Physical decisions | PO Decision Record §§4–10 | PO-PS-01–06 approved within stated scope. PO-PS-01 approves exact parent keys, not implementation. PO-PS-02–04 approve stated Lesson, Resource, Reflection invariants; unstated details remain open. |
| PO-H06–H10 | `DECISION_LOG.md` §J; PO Decision Record §§10–11 and §20 | Continue unchanged except that additive PO-PS-07 resolves physical storage: LessonProgress stores Enrollment/Class/Version/Module/Lesson; Reflection stores Enrollment/Class/Version/Lesson. |
| K-41 | Decision Log K-41; Consolidated Closure §§4.2–4.5; K-41 Audit §§4–11 | Publication gate, per-Lesson structured criterion, server authority, and exact four categories approved. Validator gaps are expected; criterion/evidence schema and completion behavior are not approved. |
| K-42 | Decision Log K-42; PO Decision Record §13 | REAFFIRMED — 2026-11-30. Design settled; migration, conversion, and implementation remain separately authorized gates. `max_attempts` physical type remains unspecified. |
| Standards | PO Decision Record §§12A, 19; K-41 Audit §7 | STD-URL, STD-LABEL, STD-REFCFG, STD-ARCH, STD-FILE approved. URLSAFE is an implementation security requirement within STD-URL. No repeat approval requested. |
| Baseline | Phase 03 Validation Report; contract; migrations | Phase 03 FINAL APPROVED; migrations 0001–0010 immutable. Contract is an isolated MySQL 8.4.3 snapshot, not live database proof. |

The older Physical Schema Decision Review marks several items RECOMMENDED/OPEN because it predates the PO Decision Record. The PO Decision Record promotes only items within the exact PO-PS and STD scopes. Its additive PO-PS-07 now approves Option B; this does not convert other recommendations into approvals. The Consolidated Closure records the same decision but does not approve unrelated recommendations.

## 3. Evidence inventory and verification limits

| Source / location | Verified fact | Evidence class | Limit |
|---|---|---|---|
| `PHASE_04_1_TECH_DESIGN.md` §§2–5, 12 | Phase 03 entities, Program Enrollment boundary, Class/Version binding and transaction design | HISTORICAL DECISION / design | Not Phase 04 authorization |
| `PHASE_04_1_TECHNICAL_BLUEPRINT.md` §§6–8 | Proposed entities and tuple FK design; Option B explicitly only a recommendation | RECOMMENDATION / static design | Candidate schema is not all approved |
| `PHASE_04_1_PHYSICAL_SCHEMA_DECISION_REVIEW.md` §§8–17 | Parent key absence, relationship options, lifecycle and historical open items | HISTORICAL DECISION / RECOMMENDATION | Apply later PO decisions only within scope |
| `PHASE_04_1_PHYSICAL_SCHEMA_PO_DECISION_RECORD.md` §§4–9, 12A/13/14/19–20 | PO-PS approvals including additive PO-PS-07, standards, K-42 reaffirmation, authorization boundaries | APPROVED DECISION | No migration or implementation authorization |
| `PHASE_04_1_CONSOLIDATED_TECHNICAL_DECISION_CLOSURE.md` §§2–5 | Consolidated K-41/K-42 and open dependencies | APPROVED where it records PO direction; otherwise OPEN/RECOMMENDATION | Prepared for PO review; Decision Record controls PO authority |
| `PHASE_04_1_K41_VALIDATOR_READINESS_AUDIT.md` §§3–11 | No production Lesson validator; reusable foundations and category-specific gaps | VERIFIED IMPLEMENTATION / OPEN | Static source inspection only |
| `DECISION_LOG.md` §J, PO-H06–10 and K-41/K-42 | H09 full logical tuple, server-owned progress; names/status/timestamps/keys open | HISTORICAL DECISION | Refined only by later directly applicable decisions |
| `PHASE_03_VALIDATION_REPORT.md` closure, §§B–K | FINAL APPROVED; 57 tables, 107 FKs, 45 composite FKs, 91 UQs, 31 CHECKs, 22 generated columns, 8 triggers; report records 125 tests and checksums | HISTORICAL DECISION / static schema evidence | No test rerun; no live DB verification now |
| `bakatkita-db/db/contract/schema-contract.json` | Scope says current migrations 0001–0010; exact PO-PS-01 parent keys absent; `uq_modules_1(id,class_id)` exists | STATIC SCHEMA EVIDENCE | Isolated snapshot, not current target state |
| `bakatkita-db/db/migrations/0001–0010` | DDL for baseline parent/child keys, current project attempt types, constraints | STATIC SCHEMA EVIDENCE | Files read only; none run or changed |
| `lib/programs/program-service.js` | Program Enrollment transaction, locks, inserts Enrollment and ModuleProgress, commit/rollback | VERIFIED IMPLEMENTATION (source) | Reusable pattern, not LessonProgress provisioning |
| `app/api/enrollments/route.js` | Legacy Career Path flow provisions ModuleProgress | VERIFIED IMPLEMENTATION (source) | Not a Program Lesson sequence or mapping contract |
| `lib/auth/session.js`, `lib/auth/require-user.js` | Authenticated principal foundation described by K-41 audit | VERIFIED IMPLEMENTATION (source) | Authentication is not Enrollment ownership or entitlement |
| `app/api/curriculum/quiz/route.js`, `lib/elearning/curriculum-service.js` | JSON-backed scoring returns score/pass; inspected path does not insert QuizAttempt | VERIFIED IMPLEMENTATION (source) | Not production `MODULE_QUIZ_PASS` validator |
| Lesson/Reflection/File service search in `app` and `lib` | No production LessonProgress/Reflection validator or File readiness/delivery mechanism was evidenced in inspected files | UNKNOWN / NOT FOUND in inspected source set | Not a claim of absence throughout system or deployment |

No live database, `bakatkita_dev`, or application runtime was accessed. No test, migration, SQL, database operation, or application process was run for this review.

## 4. Entity readiness and schema completeness matrix

`NOT SPECIFIED` means no controlling decision fixes the physical value. Candidate rows below are design discussion, not approved DDL. Types are stated only when supported by the decision or migration source.

### 4.1 Parent identity foundation

| Entity / column | Data Type | Nullability | Default | PK/UQ | FK | CHECK | Index | Authority | Readiness |
|---|---|---|---|---|---|---|---|---|---|
| `enrollments.id` | Existing BIGINT UNSIGNED | NOT NULL | Existing | PK(id) | Existing relations | Existing | PK | STATIC SCHEMA EVIDENCE | READY baseline fact |
| `enrollments.class_id` | Existing BIGINT UNSIGNED | NOT NULL | Existing | Existing UQ(id,class_id) | Existing Class/Program/Version FK | Existing | `uq_enrollments_2` | STATIC SCHEMA EVIDENCE | READY baseline fact |
| `enrollments.curriculum_version_id` | Existing BIGINT UNSIGNED | Nullable for legacy | NULL for legacy | Existing wider UQ contains interposed `program_id` | Existing 3-column Class/Program/Version FK | Existing Program/version pair | Wider UQ only | STATIC SCHEMA EVIDENCE | Not exact PO-PS-01 key |
| New Enrollment UQ `(id,class_id,curriculum_version_id)` | Existing columns/types | Parent version nullable for legacy | — | Exact candidate key approved | For Option B child FK | Child tuple must be non-NULL | New UQ required | APPROVED PO-PS-01; absent baseline | READY as design, not implemented |
| `classes.id`, `classes.curriculum_version_id` | Existing BIGINT UNSIGNED | id NOT NULL; version nullable for legacy | Existing | Current wider UQ has interposed Program; single-column version UQ also exists | Existing Version/Program FK | Program/version pair check | Existing indexes not exact pair | STATIC SCHEMA EVIDENCE | Baseline facts only |
| New Class UQ `(id,curriculum_version_id)` | Existing columns/types | Version nullable for legacy | — | Exact candidate key approved | Option B child FK | — | New UQ required | APPROVED PO-PS-01; absent baseline | READY as design, not implemented |
| `modules(id,class_id)` | Existing BIGINT UNSIGNED | NOT NULL | Existing | Existing UQ `(id,class_id)` | Existing Module/Class relations | Existing | `uq_modules_1` | STATIC SCHEMA EVIDENCE | READY parent tuple |

The exact Enrollment and Class keys are logically redundant to the primary key but are expressly approved for standard composite-FK references. Existing wider keys are not substitutes because `program_id` interrupts the ordered tuple. The parent Version columns are nullable to preserve legacy rows; new Program child identity values must be non-NULL. No live metadata, row, index, or conversion preflight was run.

### 4.2 New entities and expansions

| Entity | Column | Data Type | Nullability | Default | PK/UQ | FK | CHECK | Index | Authority | Readiness |
|---|---|---|---|---|---|---|---|---|---|---|
| Lesson | `id` | BIGINT UNSIGNED | Required identity | NOT SPECIFIED | PK direction | — | — | — | APPROVED PO-PS-02 | Bounded physical detail |
| Lesson | `module_id`, `class_id` | Match Module BIGINT UNSIGNED IDs | Required ownership | NOT SPECIFIED | Candidate UQ `(id,module_id,class_id)` | `(module_id,class_id)` → Module | — | Supporting child/parent indexes | Ownership approved; exact key layout open | Bounded |
| Lesson | `position` | NOT SPECIFIED; SMALLINT UNSIGNED only proposed | Required by ordering | None approved | Unique per Module | — | Positive | Unique index supports order | APPROVED invariant; type open | Bounded |
| Lesson | `is_required` | BOOLEAN | NOT NULL | **No default** | — | — | — | — | APPROVED PO-PS-02 | READY invariant |
| Lesson | title/content/body | NOT SPECIFIED | NOT SPECIFIED | NOT SPECIFIED | — | — | — | — | OPEN under PO-PS-02 | OPEN; do not invent |
| Lesson | lifecycle | No independent Lesson publication lifecycle | — | — | — | Inherits CurriculumVersion lifecycle | — | — | APPROVED PO-PS-02 / STD-ARCH | READY invariant; service later |
| LessonResource | `id` | NOT SPECIFIED | NOT SPECIFIED | NOT SPECIFIED | Identity not fully approved | — | — | — | OPEN physical detail | OPEN |
| LessonResource | Lesson/Module/Class identity | Match parent IDs | Required logical ownership; exact layout open | NOT SPECIFIED | Candidate composite tuple | Composite Lesson FK | — | Child FK support required | PO-PS-03 invariant; tuple proposal | Bounded in plan |
| LessonResource | File locator | Match existing `files.id` BIGINT UNSIGNED | Nullable individually; exactly-one overall | NULL when URL selected | — | FK to `files(id)` | Exactly one locator | FK index required | APPROVED PO-PS-03 / STD-FILE | FK proves identity only |
| LessonResource | HTTP/HTTPS URL | Physical type/column name NOT SPECIFIED; max 2048 approved | Nullable individually; exactly-one overall | NULL when File selected | — | — | Exactly one; parsed scheme validation required | — | APPROVED PO-PS-03 / STD-URL | Bound approved; representation open |
| LessonResource | `position` | NOT SPECIFIED; unsigned small int only proposed | Required by ordering | NOT SPECIFIED | Unique per Lesson | — | Positive invariant | Composite UQ | APPROVED PO-PS-03 | Bounded |
| LessonResource | label | Physical type NOT SPECIFIED; max 255 Unicode characters approved | NOT SPECIFIED | NOT SPECIFIED | — | — | Max length validation | — | APPROVED STD-LABEL | Bounded |
| LessonResource | duplicate `type` | — | — | — | Do not add | — | — | — | APPROVED PO-PS-03 | READY |
| Reflection | `id` | NOT SPECIFIED; stable ID only proposed | NOT SPECIFIED | NOT SPECIFIED | PK detail open | — | — | — | OPEN | OPEN bounded detail |
| Reflection | `enrollment_id`, `class_id`, `curriculum_version_id`, `lesson_id` | NOT SPECIFIED by PO-PS-07; must be technically compatible with referenced parent columns | Required logical identity; exact SQL nullability open | NOT SPECIFIED | One row per Enrollment/Lesson approved | Exact composite FKs remain to be specified | — | Child FK support required | APPROVED PO-PS-07 Option B; PO-PS-04 / PO-H09 preserved | Identity choice resolved; constraint details open |
| Reflection | `body` | TEXT | A submitted answer has content; exact SQL nullability not explicit | No default approved | — | — | Trimmed 20–2000 absolute; configured cap 20–2000 | — | APPROVED PO-PS-04 / STD-REFCFG | Bounded; DB/service split open |
| Reflection | created/updated timestamps | NOT SPECIFIED | NOT SPECIFIED | NOT SPECIFIED | — | — | — | — | OPEN | OPEN; no revision history |
| LessonProgress | `id` | BIGINT UNSIGNED | Required identity | NOT SPECIFIED | Stable ID approved | — | — | — | APPROVED PO-H09 | Type/direction ready; DDL open |
| LessonProgress | `enrollment_id`, `class_id`, `curriculum_version_id`, `module_id`, `lesson_id` | NOT SPECIFIED by PO-PS-07; must be technically compatible with referenced parent columns | Required logical identity; exact SQL nullability open | NOT SPECIFIED | One row per Enrollment/Lesson; exact UQ definition remains to be specified | Exact Enrollment/Class/Version, Module/Class, and Lesson tuple FKs remain to be specified | — | Child supporting indexes remain to be designed | APPROVED PO-PS-07 Option B; PO-H09 / PO-PS-02 preserved | **RESOLVED — OPTION B APPROVED; constraint details open** |
| LessonProgress | status and timestamps | Type, names, vocabulary, default NOT SPECIFIED | NOT SPECIFIED | NOT SPECIFIED | — | — | Completion checks not approved | — | OPEN; K-41-dependent | OPEN; no ENUM/state invented |
| LessonProgress | criterion/evidence | NOT SPECIFIED; generic JSON not approved | NOT SPECIFIED | NOT SPECIFIED | Version binding open | Relations open | Publication gate principle only | — | K-41 principle approved, representation OPEN | OPEN; completion blocked |

Do not infer an ENUM, URL column/length type, timestamp default, content field, evidence JSON, or `max_attempts` type. Approved behavioral limits do not by themselves determine all physical columns.

### 4.3 LessonProgress relational proof — approved Option B

| Proof | Option A: Version inferred (historical alternative, not selected) | Option B: Version stored (approved) | Evidence / status |
|---|---|---|---|
| Enrollment key | Existing exact `(id,class_id)` UQ | Exact `(id,class_id,curriculum_version_id)` required | Option A key exists; Option B parent key approved by PO-PS-01 but absent in baseline |
| Class key | Class/Version follows Enrollment’s existing Class/Program/Version relation | Exact `(id,curriculum_version_id)` required | Option B parent key approved by PO-PS-01 but absent in baseline |
| Module key | Existing `(id,class_id)` | Same | `uq_modules_1` exists |
| Lesson key | Candidate `(id,module_id,class_id)` needed | Same | Lesson absent; PO-PS-02 approves ownership, not exact key layout |
| Child FK set | Enrollment/Class; Module/Class; Lesson/Module/Class | Enrollment/Class/Version; Class/Version; Module/Class; Lesson/Module/Class | Exact child FKs/indexes absent |
| Direct/transitive proof | Version is **transitive** through Enrollment and its Class relationship; no direct Version column on child | Version is stored and can be directly checked against Enrollment and Class through future composite FKs | PO-PS-07 selects Option B; exact FK definitions remain open |
| Types/signedness | Existing parent IDs are BIGINT UNSIGNED; child declarations must be compatible | Existing parent Version is BIGINT UNSIGNED; PO-PS-07 does not specify the child Version declaration, which must be technically compatible | Static migration types support compatibility; child physical declarations remain open |
| Supporting indexes | Each child FK needs ordered supporting index; `(enrollment_id,lesson_id)` may cover only some | More composite indexes, overlap must be evaluated | Exact catalog open |
| Redundancy | Avoids repeated Version, but reads/audits join through parent | Stores Version explicitly; repeated value needs complete composite FK consistency | Storage choice approved by PO-PS-07; exact relational constraints remain open |
| Cross-Enrollment | Enrollment/Class FK plus UQ `(enrollment_id,lesson_id)` | Same | FK prevents tuple mixing; user ownership still service responsibility |
| Cross-Class | Enrollment/Class and Module/Class/Lesson tuple must agree | Same plus direct Enrollment/Class/Version alignment | Both need exact FKs |
| Cross-Version | Inferred through chained Enrollment→Class→Version links | Allows direct consistency validation against Enrollment and Class | Version consistency constraints remain open |
| Cross-Module/Lesson | Module/Class and Lesson/Module/Class tuples | Same | Lesson candidate key and child FK needed |
| Authorization/lifecycle | Service checks required | Service checks required | FK never proves user ownership, ACTIVE write status, sequence, or entitlement |

Option A remains documented only as the historical alternative considered in the blueprint; it is not the selected design. PO-PS-07 approves Option B, explicitly storing `curriculum_version_id` in LessonProgress and Reflection. This resolves the physical storage choice. Option B's repeated Version value must be constrained by the future composite relational design. Exact candidate keys, FK column order, child indexes, nullability/default details not already approved, and MySQL compatibility still require technical analysis; this review does not invent them.

## 5. Composite FK and relational integrity matrix

Future references must use exact parent UNIQUE/PK keys in exact column order, matching types/signedness and indexed child columns. Child identity columns participating in FKs must be non-NULL; nullable FK tuples can bypass enforcement. Use RESTRICT actions consistent with Phase 03.

| Relationship | Parent key | Child columns | Evidence/index | Coverage | Readiness / gap |
|---|---|---|---|---|---|
| Enrollment→Class/Version | Existing `classes(id,program_id,version)` | Enrollment `(class_id,program_id,version)` | Existing FK/index, RESTRICT | Full current tuple | READY baseline; not short PO-PS-01 key |
| Enrollment, Option A (not selected) | Existing `enrollments(id,class_id)` | Hypothetical progress/Reflection `(enrollment_id,class_id)` | `uq_enrollments_2`; child FK absent | Attempt and Class agree; Version remains transitive | Historical alternative only; not approved by PO-PS-07 |
| Enrollment, Option B (approved) | PO-PS-01-approved `(id,class_id,curriculum_version_id)` | Progress/Reflection `(enrollment_id,class_id,curriculum_version_id)` | Approved parent key absent in baseline contract; child FK/index absent | Direct Enrollment/Class/Version proof | Storage decision approved; exact key implementation not authorized |
| Class, Option B (approved) | PO-PS-01-approved `(id,curriculum_version_id)` | Progress/Reflection `(class_id,curriculum_version_id)` | Approved parent key absent in baseline contract; child FK/index absent | Direct Class/Version proof | Storage decision approved; exact key implementation not authorized |
| Module ownership | Existing `modules(id,class_id)` | Lesson `(module_id,class_id)` | `uq_modules_1`; future child index | Prevents wrong Class ownership | Invariant approved; table absent |
| Lesson→Resource | Candidate Lesson `(id,module_id,class_id)` | Resource tuple | Parent UQ/child index absent | Resource belongs to exact Lesson/Module/Class | Bounded design detail |
| Lesson→Progress/Reflection | Lesson identity and ownership keys must be defined | LessonProgress and Reflection must reference the correct Lesson while preserving their PO-approved identity fields | Parent candidate key and child FK/index absent | Prevent mismatch with Lesson/Class/Version; LessonProgress also preserves Module identity | Exact candidate keys and child FK column sets remain open; no FK layout is approved here |
| Resource→File | Existing `files(id)` PK | Resource locator | Parent ready; child index absent | File row identity only | Readiness/entitlement not proven |
| ModuleProgress→Enrollment | Existing `(id,class_id)` | `(enrollment_id,class_id)` | Contract FK/index, RESTRICT | Enrollment/Class consistency | Reusable legacy foundation |
| ModuleProgress→Module | Existing `(id,class_id)` | `(module_id,class_id)` | Contract FK/index, RESTRICT | Module/Class consistency | Reusable legacy foundation only |
| MaterialProgress→ModuleProgress/Material | Existing `(id,module_id)` keys | Two FKs share Module | Contract FK/index, RESTRICT | Both records share Module | Preserve; do not repurpose |
| QuizAttempt→ModuleProgress/Quiz | Existing `(id,module_id)` keys | Two composite FKs | Contract FK/index, RESTRICT | Attempt and Quiz same Module | Module-level; no Lesson mapping |
| ProjectProgress→ModuleProgress/Project | Existing `(id,module_id)` keys | Two composite FKs | Contract FK/index, RESTRICT | Project progress in matching Module | Module-level; K-42 separate |
| Submission→ProjectProgress/Rubric/File | Existing `(id,project_id)` and File PK | Existing child tuples | Contract FK/index, RESTRICT | Project/Rubric consistency; optional File identity | Not File readiness or Lesson mapping |

Existing `uq_enrollments_class_program_version(id,class_id,program_id,version)` and `uq_classes_program_version_tuple(id,program_id,version)` do not equal the approved shorter tuples. `uq_classes_curriculum_version(version)` is not the approved pair. MySQL child-index support must not be used to evade exact parent keys. The eventual child unique `(enrollment_id,lesson_id)` may not cover every composite FK; audit index prefixes and remove only proven redundant indexes. No new trigger is recommended where FK/UNIQUE/CHECK/service transaction suffices (PO-PS-05). Existing 0010 Enrollment/Module triggers stay intact and do not validate new child rows, sequence, evidence, entitlement, or File readiness.

## 6. Entity readiness summary

| Entity | Status | Basis |
|---|---|---|
| Parent candidate keys | **READY as approved design; not implemented** | PO-PS-01 exact UQs; absent in baseline; Module tuple already exists. |
| Lesson | **READY WITH BOUNDED OPEN ITEMS** | Identity/order/requiredness/inherited lifecycle approved. Content fields, position type, names/index layout open. |
| LessonResource | **READY WITH BOUNDED OPEN ITEMS** | Exactly-one locator, position, no duplicate type, no proxy/fetch, URL/label limits and File purpose approved. Physical representation and File service readiness remain. |
| Reflection | **READY WITH BOUNDED OPEN ITEMS** | PO-PS-07 resolves explicit Enrollment/Class/Version/Lesson identity storage. Exact composite constraints/indexes and DB CHECK/service details remain open. |
| LessonProgress | **READY WITH BOUNDED OPEN ITEMS** | PO-PS-07 resolves explicit Enrollment/Class/Version/Module/Lesson identity storage. Exact child keys/FKs/indexes and status/timestamps remain open; completion portions remain K-41 gated. |
| K-41 criterion/evidence | **OPEN for schema; implementation BLOCKED** | Allowlist/principles approved; no production validator in inspected baseline; criterion/storage/retry/aggregation design open. |
| Legacy entities/relations | **READY — preserve** | PO-PS-06; no mapping/backfill. New progress per Enrollment. |
| K-42 | **DESIGN REAFFIRMED; migration/implementation NOT AUTHORIZED** | Existing types differ; actual conversion feasibility unknown; target `max_attempts` type unspecified. |

## 7. Conceptual dependency graph and ordering

This graph is conceptual, not DDL or a Migration Plan. An arrow means a key/object must exist before its dependent FK.

```text
Immutable baseline 0001–0010
  ├─ classes ── approved UQ (id, curriculum_version_id) [future]
  ├─ enrollments ── approved UQ (id, class_id, curriculum_version_id) [future]
  ├─ modules ── existing UQ (id, class_id)
  ├─ files ── existing PK(id)
  └─ legacy tables/relations [preserve]

parent candidate keys
  └─ lessons
       ├─ Lesson tuple UQ
       │    ├─ lesson_resources → Lesson; File locator → files
       │    └─ lesson_progress [stores enrollment_id, class_id,
       │                         curriculum_version_id, module_id, lesson_id]
       │          └─ reflections [stores enrollment_id, class_id,
       │                          curriculum_version_id, lesson_id]
       └─ criterion/evidence structures [contract not approved]
```

For either progress option, parent keys and Lesson identity keys precede child FKs. If constraints are attached after table creation, referenced keys must exist first. No approved circular FK exists or is needed. Do not place an unapproved criterion/evidence table in this graph. MySQL 8.4.3 CHECK compatibility is supported by the Phase 03 baseline, but exact locator XOR and Reflection trimmed-character expressions need reviewed semantics. CHECKs cannot establish external URL safety/availability, File authorization, Enrollment ownership, sequence, runtime config, or evidence validity. Those require services. New FKs should use RESTRICT.

## 8. Migration failure, compatibility, and data conversion

| Topic | Static assessment | Status / boundary |
|---|---|---|
| Ledger/baseline | Phase 03 report records 0001–0010 checksums and applied scratch ledger; contract reflects post-0010 | Historical/static only; no current target ledger query |
| Parent keys | New exact keys approved; parent Version columns nullable for legacy | Plausible additive design; live index/row preflight required |
| Backward compatibility | Additive entities can coexist; migrations 0001–0010 immutable | Runtime consumer compatibility still needs authorized audit |
| Backfill | No Lesson entities exist in contract; PO-PS-06 forbids automatic Material/progress mapping | No backfill assumed; PO-PS-07 resolves identity storage only. Any conversion needs PO-H10 ledger/quarantine and separate authorization |
| Provisioning | Program service locks/creates Enrollment and ModuleProgress transactionally | Reusable pattern only; exact Lesson creation timing/idempotency and later-added Lesson behavior open |
| DDL failure | Multi-object DDL must not be assumed one atomic rollback | Migration Plan must state stop points, pre/post checks, forward-only recovery; none proven here |
| Index/online cost | Approved parent UQs logically redundant to PK; child indexes may overlap | Size, locks, online behavior unknown until environment is examined |
| Live data | No live DB accessed | Row counts, NULL/duplicate/orphan distributions, actual deployment and conversion feasibility **UNKNOWN** |

Static schema feasibility is not actual data-conversion feasibility. `schema-contract.json` does not prove the state of `bakatkita_dev` or any current target.

## 9. K-41 readiness gates

| Gate | Status | Evidence / blocker |
|---|---|---|
| Publication gate | **APPROVED principle** | Required Lessons need valid structured server-verifiable criteria; reject publication and leave Version DRAFT. Implementation/actual criteria not evidenced. |
| Physical schema support | **READY WITH BOUNDED OPEN ITEMS** | PO-PS-07 closes explicit Version storage in both entities. Exact relational constraints/indexes and criterion/evidence representation remain open; validators can follow supporting schema design. |
| Per-Lesson editorial criteria | **BLOCKED for Program 01 publication** | Actual classifications, outcomes, content, evidence criteria, SME approval unavailable. |
| Evidence storage | **OPEN** | No approved payload/table, criterion-version binding, retention/privacy, or correction history contract. Generic JSON not approved. |
| Category validators | **NOT YET IMPLEMENTED — EXPECTED BASELINE GAP** | K-41 audit; no production Lesson validator in inspected source. JSON quiz scorer does not persist QuizAttempt. |
| Learner completion | **BLOCKED** | Criteria, validators, relationships, state/transitions, timestamps, retry/correction, failure and aggregation must be ready and verified. |

| Category | PO approval | Existing source evidence | Required relationship proof | Validator status | Blocker |
|---|---|---|---|---|---|
| `EXPLICIT_ACKNOWLEDGEMENT` | Approved; sufficient only if Lesson criterion explicitly says so | Trusted session foundation only | User, active Enrollment, Version, Lesson criterion and server-recorded action | NOT IMPLEMENTED | Criterion, storage, audit/idempotency, authorization |
| `REFLECTION_SUBMITTED` | Approved; globally optional/unscored | Reflection design only; no service/entity found | Same Enrollment/Class/Version/Lesson and criterion must require it | NOT IMPLEMENTED | Storage/config/lifecycle and validator |
| `MODULE_QUIZ_PASS` | Approved; Quiz stays Module-level | Module schema exists; prototype scorer is JSON-backed | PO-approved mapping and exact Enrollment/Module/Quiz/Lesson/Version; authoritative passing attempt | NOT IMPLEMENTED | Mapping approval and persisted validator |
| `MODULE_PROJECT_APPROVED` | Approved; Project stays Module-level | Project schema exists; no authoritative Program approval validator established | PO-approved mapping and exact Enrollment/Module/Project/Lesson/Version; approved status | NOT IMPLEMENTED | Mapping approval and validator |

The allowlist is not a readiness certification. No fifth category. Page views, clicks, file access and client interactions are not completion evidence by default. Completion is server-authoritative and fail-closed.

## 10. K-42 readiness gates

| Area | Approved design | Existing schema | Gap | Readiness | Authorization |
|---|---|---|---|---|---|
| Counter target | `current_attempt_no BIGINT UNSIGNED` | Migration 0005: TINYINT UNSIGNED NOT NULL DEFAULT 0 | Value-range conversion unverified | REAFFIRMED; conversion UNKNOWN | Separate forward-only migration/preflight |
| Submission attempt target | `attempt_no BIGINT UNSIGNED` | Migration 0005: TINYINT UNSIGNED NOT NULL | Value-range conversion unverified | REAFFIRMED; conversion UNKNOWN | Same |
| `max_attempts` | Nullable, no default; NULL means no business limit; numeric values server-validated | Migration 0005: TINYINT UNSIGNED NOT NULL DEFAULT 4 and CHECK current ≤ max | Target physical type not decided; NULL/default transition effects unknown | Physical type OPEN | Resolve technically; do not infer |
| Unique attempt guard | Preserve `(project_progress_id,attempt_no)` | `uq_submissions_1` exists | Verify survives conversion | Invariant ready; execution unverified | Plan/verifier |
| One-open guard | Preserve one-open protection | Generated key UQ exists | Verify survives conversion | Invariant ready; execution unverified | Plan/verifier |
| Atomic allocation | Lock progress, increment and insert in one transaction | No K-42 Program service path verified | Implementation and concurrency checks absent | NOT IMPLEMENTED | Separate implementation authorization |
| Overflow/failure | Roll back whole transaction, no wrap/partial state | No K-42 runtime verified | Boundary/error handling absent | NOT IMPLEMENTED | Separate implementation authorization |
| Data feasibility | Never reset/decrease/reuse | Live rows not inspected | Max values/null distribution unknown | UNKNOWN | Authorized preflight |
| Migration / implementation authority | Forward-only and explicit authorization | No K-42 migration exists | Separate authorization required | NOT AUTHORIZED | Owner approval |

K-42 does not block a Lesson-only schema review unless Project attempt storage is included. Reaffirmation does not authorize that work or determine `max_attempts` type.

## 11. File, editorial, and legacy dependencies

### File and URL

The existing `files` table establishes a File row, purpose, uploader, storage key, metadata, and creation timestamp. Inspected schema/source did not establish upload completion, durable object, scanning/moderation, deletion/takedown, or delivery-entitlement lifecycle. These are **UNKNOWN / external storage dependencies**, not claimed absent across the entire system. STD-FILE requires service checks for authorized owner/system actor, `MATERIAL` purpose, upload completion, durable availability, safety/readiness, entitlement at delivery, and takedown restrictions. A File FK proves identity only.

STD-URL/URLSAFE requires parsed HTTP/HTTPS only, max 2048 at API/storage, rejection of malformed/unsupported inputs and unsafe credentials/control characters, safe external link handling, preservation of path/query semantics, and no server fetch/proxy. URL validity does not prove destination safety or availability.

### Program 01 and coexistence

Program 01 remains DRAFT at Rp0. Phase 03 report records publication blocked by editorial/resource gaps. Requiredness, outcomes, approved Lesson bodies, resource rights/readiness, per-Lesson criteria, SME approvals, and final Project brief/rubric remain dependencies. Any Quiz/Project-to-Lesson mapping requires explicit PO approval. These block publication or affected runtime behavior, not a schema-only technical plan after separate authorization; PO-PS-07 has resolved the identity-storage choice.

Keep `materials`, `material_progress`, `module_progress`, `quizzes`, `quiz_attempts`, `projects`, `project_progress`, `submissions`, and all existing relations. Do not reuse ModuleProgress as LessonProgress or move progress between Enrollments. Any future mapping follows PO-H10 immutable source-ID ledger, ambiguity/orphan quarantine and separate authorization. No backfill is assumed; target data state is unknown.

## 12. Risk register

Likelihood/impact labels are qualitative assessments, not measured probabilities.

| ID | Risk | Evidence | Likelihood / impact | Control | Required mitigation | Dependency | Status |
|---|---|---|---|---|---|---|---|
| R-01 | Parent composite keys absent | Contract, PO-PS-01 | Certain baseline gap / high relational impact | Exact keys approved | Add only via separately authorized forward-only migration and preflight | Migration authorization | OPEN, design approved |
| R-02 | LessonProgress/Reflection Version storage ambiguity | PO-PS-07 dated 2026-12-01 | Resolved design choice / residual schema impact remains | Explicit Version storage in both entities is approved | Specify complete parent and child relational constraints | Technical plan | **RESOLVED — OPTION B APPROVED**; FK details OPEN |
| R-03 | Redundant identity could drift | Option B explicitly stores Version | Possible unless future tuple constraints are complete / high integrity impact | Approved storage direction; no FK implementation exists | Define and verify non-NULL tuple FKs and indexes without inventing them here | Technical schema specification | OPEN |
| R-04 | Missing child candidate keys/indexes | No Lesson tables in contract | Certain gap / high FK impact | Parent keys approved; child design absent | Exact parent/child keys and left-prefix indexes | PO-PS-01/02/07; technical plan | OPEN |
| R-05 | Unsupported live conversion assumptions | No live DB inspected | Unknown / potentially high | No assumptions made | Authorized read-only preflight for target, rows and indexes | Execution authorization | UNKNOWN |
| R-06 | K-41 validator gaps | K-41 audit and source review | Expected gap / high completion impact | Publication gate/allowlist | Implement and verify after criteria/schema/mappings close | Editorial and implementation auth | BLOCKED completion |
| R-07 | Module Quiz/Project misapplied to Lesson | Existing domain is Module-level | Possible without mapping / false completion | Explicit PO mapping requirement | No default mapping; exact validator proof | Separate PO approval | BLOCKED |
| R-08 | File row not ready/entitled | Files schema and STD-FILE | Unknown / high access impact | FK only proves relation | Establish storage readiness and entitlement contract | Storage/Product | UNKNOWN |
| R-09 | Unsafe/malformed URL handling | STD-URL/URLSAFE | Possible without parser / security impact | No fetch/proxy | Specify parser/rendering and storage semantics | Plan/implementation | Bounded open |
| R-10 | Reflection CHECK/config mismatch | PO-PS-04, STD-REFCFG | Possible / invalid-data impact | Absolute bounds and validated config | Align DB hard bound/service cap and character-count semantics | Plan/implementation | Bounded open |
| R-11 | Legacy history mapped/overwritten | PO-PS-06/PO-H10 | Possible if scope expands / high history impact | No automatic mapping | Preserve; ledger/quarantine if ever authorized | Any data conversion | Controlled |
| R-12 | Partial DDL failure leaves mixed schema | No Phase 04 rehearsal | Possible / high availability impact | Forward-only policy | Plan stop points, postflight and recovery; do not assume atomic rollback | Plan/ops review | UNKNOWN |
| R-13 | K-42 inferred as implementation permission | PO reaffirmation, migration 0005 | Possible / high integrity impact | Explicit authorization boundary | No changes until authorized; preflight values/types | Owner approval | NOT AUTHORIZED |
| R-14 | Program 01 published without editorial readiness | Phase 03 report/K-41 | Current blocker / high product impact | DRAFT state and gate | Complete content, criteria, resources and approvals | Product/SME | BLOCKED publication |
| R-15 | Existing consumer regression | Shared baseline and legacy routes | Unknown / compatibility impact | Additive Alternative C | Consumer compatibility review before execution | Plan/implementation | UNKNOWN |

## 13. Action register and phase boundaries

| ID | Action | Reason / evidence | Dependency | Priority | Owner / approval | Verifiable exit criteria | Stage / status |
|---|---|---|---|---|---|---|---|
| A-01 | Record and apply approved Option B identity storage | PO-PS-07 explicitly resolves the previous choice | PO-PS-07, 2026-12-01 | P0 — decision closed | No further PO decision required for this choice | Both entities explicitly include `curriculum_version_id`; LessonProgress and Reflection identity lists match PO-PS-07 | **RESOLVED — OPTION B APPROVED** |
| A-02 | Specify exact candidate keys, child FK/index catalog and RESTRICT actions | Need implementable ordered relational contract for the approved identity | A-01 resolved; PO-PS-01/02/07 | P1 | Technical design; no new PO approval for approved invariants | Every FK has exact parent UQ/PK, compatible type/order, child support index; overlaps audited | Technical specification / Migration Plan task only after separate authorization — OPEN |
| A-03 | Specify Resource column/check and URLSAFE implementation semantics | Limits approved, physical form open | A-02 | P2 | Technical/design implementation | Locator XOR enforced; URL/label bounds and parser conform to approvals | Plan/implementation — OPEN |
| A-04 | Specify Reflection DB absolute bound and configured service cap | Avoid DB/service semantic mismatch | A-02 | P2 | Technical design | Absolute trimmed 20–2000 storage rule; effective validated config; no silent fallback | Plan/implementation — OPEN |
| A-05 | Design K-41 criterion/evidence and version binding | Publication/completion need auditable evidence | Lesson schema; editorial inputs | P1 for completion, not base schema | Product/SME/technical; PO only for mapping/category changes | Every required Lesson criterion is structured, allowlisted and verifiable; evidence relationship/retry/state policy closed | Before completion/publication — OPEN |
| A-06 | Complete Program 01 editorial/resource package | Program is DRAFT | Product/SME/storage | P1 for publication | PO/SME | Approved content, requiredness, outcomes, criteria, rights and final brief/rubric | Before publication — BLOCKED |
| A-07 | Establish File readiness/delivery contract | File FK insufficient | Storage service/provider | P1 for File delivery | Storage/Product owner; `MATERIAL` purpose already approved | Checks exist for actor, purpose, upload, durability, safety, entitlement, takedown | Before resource delivery — UNKNOWN |
| A-08 | Implement and verify applicable category validators after contracts close | None production-ready in inspected source | A-05, A-06, mapping approvals | P1 for completion | Separate implementation authorization | Server-only, fail-closed relationship proof; negative cross-Enrollment/Version/Lesson cases rejected | Before completion — NOT IMPLEMENTED |
| A-09 | If K-42 is included, prepare forward-only conversion plan and preflight | Current TINYINT differs from target | Explicit K-42 implementation scope | P1 only if included | Explicit owner authorization | Conversion preserves monotonic values/guards; max_attempts type decided; failure rollback verified | Before K-42 execution — NOT AUTHORIZED |
| A-10 | Add live pre/postflight and forward-only recovery to a future Migration Plan | Static snapshot cannot establish target; DDL can partially apply | Separate authorization for future live reads | P0 before execution | DB owner/operations authorization | Target/ledger/rows/indexes verified; stop conditions and each partial recovery state reviewed | Before execution — UNKNOWN |
| A-11 | Specify separate Enrollment-scoped LessonProgress provisioning | Preserve PO-PS-06 and new chain per Enrollment | A-01 resolved; A-02 technical schema | P1 | Implementation authorization | Fresh chain, atomic/idempotent creation, no legacy reuse or cross-attempt leakage | Before implementation — OPEN |
| A-12 | Specify forward-only migration and schema verifier | Exact keys/checks/indexes must be asserted without rewriting 0001–0010 | A-02 technical schema | P1 | Separate migration authorization before executable artifacts | Verifier asserts exact types, nullability, key order, FKs, checks, indexes, RESTRICT and legacy preservation | Future plan after separate authorization; execution later — NOT AUTHORIZED |

**Stage separation:** (1) Option A/B storage is resolved by PO-PS-07. (2) Exact implementation-specific names, types/lengths/checks, child index catalog, constraint order, verifier and static recovery remain technical specification; Migration Plan drafting needs a separate explicit authorization. (3) Before execution: separate execution authorization plus live read-only target/data/ledger/index preflight and reviewed forward-only recovery. (4) Before publication: editorial/SME/resource readiness and criterion validation. (5) Before learner completion: applicable implemented/verified validators and full evidence/lifecycle contract. (6) Before K-42 changes: separate authorization; never infer `max_attempts` type.

## 14. Repository preservation record

### Before

- Branch `main`; HEAD `c9eb3e806402e8893b72211f298042e749ce5aaf`.
- Working tree already had many modified/untracked application, curriculum, artifact, and database repository files. `docs/phase-04/` and the active K-41 audit were pre-existing untracked material. No file was overwritten.
- All three authorized target documents already existed as untracked files under `docs/phase-04/`; the Migration Readiness Review was present before this task.
- Captured Git status showed no staged entries; working tree was not clean. Nested `bakatkita-db` already had changes.
- Contract scope was migrations 0001–0010; Phase 03 report carries historical checksums for 0009/0010.

### After

Only the three authorized governance documents were edited to record PO-PS-07. No other file, source, migration, schema contract, application data, database, staging area, or commit was changed. No tests or database commands were run. `git diff --check` was used as a documentation-only check. Git cannot prove live database or external storage state; no such claim is made. Existing local changes remain preserved.

## 15. Final conclusion

The approved direction is materially specified for Lesson identity/order/requiredness, resource locator semantics, Reflection behavior, legacy coexistence, parent candidate keys, and K-41/K-42 authority boundaries. Composite FKs can provide direct or chained proof once the child layout is chosen; service authorization remains necessary either way. Exact child keys/indexes are not implemented or live-verified.

**The Option A/Option B decision blocker is RESOLVED — OPTION B APPROVED.** PO-PS-07 requires explicit `curriculum_version_id` storage in LessonProgress (Enrollment/Class/Version/Module/Lesson) and Reflection (Enrollment/Class/Version/Lesson). The prior Option A reference is historical comparison only; it is not the selected design. The rest of the schema is not thereby complete: exact parent and child keys, composite FKs, supporting indexes, CHECKs, unapproved physical representations, MySQL 8.4.3 compatibility, migration ordering, live-data feasibility, deployment, and recovery remain to be analyzed or verified. Migration Plan drafting needs separate explicit authorization; migration execution remains unauthorized and requires its own preflight/approval.

K-41 validator absence is an expected baseline gap; it does not itself prevent planning supporting schema, but it blocks learner completion. Missing Program 01 criteria/editorial readiness blocks publication. K-42 is REAFFIRMED but migration/implementation are not authorized. Program 01 remains DRAFT at Rp0. No Migration Plan, SQL, migration, backfill, schema change, or implementation was created or authorized.
