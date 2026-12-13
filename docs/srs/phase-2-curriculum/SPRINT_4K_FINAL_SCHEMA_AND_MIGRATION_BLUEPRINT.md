# Sprint 4K — Final Schema & Migration Blueprint

**Project:** BakatKita
**Phase:** Phase 2 — Curriculum Architecture
**Sprint:** 4K
**Implementation authorization:** NOT AUTHORIZED
**Database execution authorization:** NOT AUTHORIZED
**Assessment date:** 2026-11-22

## 1. Executive Summary

This blueprint consolidates the target logical model and maps it against repository migrations and consumers. The domain remains CareerPath → Program → CurriculumVersion → Module → Lesson. CareerPath is a career category; Program is a learning offering beneath it. CurriculumVersion owns Modules. A Draft Version may have no Class; a PUBLISHED Version must have exactly one valid PUBLISHED Class pair. Enrollment remains Class-anchored, and historical Enrollment/progress/submission data is never rebound to a newer Version.

**Readiness: READY FOR REVIEW for target architecture and migration planning; BLOCKED for schema finalization, migration authoring and execution.** The Sprint 4I owner CHECK remains the primary recommendation for the unchanged candidate FK set using RESTRICT/RESTRICT, based on the existing isolated MySQL 8.4.3 scratch test. Sprint 4K did not rerun it because columns, keys and referential actions are unchanged. Program table naming remains pending approval; lesson classifications/content and K-41 rule payloads are not approved; K-15 project behavior is conditional; environment mappings, consumers, collision profile and recovery plan are unverified.

This is a blueprint, not executable DDL. Proposed identifiers and columns are labeled as concepts; no physical schema is approved here. Decision Log K-01–K-42 remains authoritative. The Sprint 4K work did not change source code, a database, migration files, the schema contract, or prior Sprint documents. Sprint 4L preparation is documented separately in [SPRINT_4L](SPRINT_4L_PRODUCT_DECISIONS_AND_ENVIRONMENT_DISCOVERY_PREPARATION.md).

**Evidence:** repository documents, migrations 0001–0008, schema contract, verifier artifact, selected application/query paths and Sprint 4I findings. **Limit:** no project database connection, SQL/DDL, migration, backup/restore or operational consumer discovery was performed.

## 2. Scope and Source Traceability

| Actual source inspected | Evidence used | Status / limit |
|---|---|---|
| [DECISION_LOG.md](DECISION_LOG.md), K-01–K-42, Sections B–H | Binding curriculum, publication, enrollment, rubric, project, access and counter rules | Primary decision source; unchanged |
| [PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md](PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md) | Program/Version architecture and use of programs | Proposal, not live schema |
| [SPRINT_4B_TECHNICAL_DATABASE_DESIGN.md](SPRINT_4B_TECHNICAL_DATABASE_DESIGN.md), including embedded 4C reconciliation | Existing schema and early design | Separate Sprint 4C file not found; correction material embedded in 4B |
| [SPRINT_4D](SPRINT_4D_LESSON_CONTENT_SPECIFICATION.md), [SPRINT_4E](SPRINT_4E_PROGRAM_01_LESSON_CONTENT_BLUEPRINT.md), [SPRINT_4F](SPRINT_4F_PRODUCT_SME_DECISION_PACK.md) | Lesson titles, content gaps, SME/product decision boundaries | No required/optional approval for 25 Program 01 Lessons |
| [SPRINT_4G_PROTOTYPE_READINESS_AUDIT.md](SPRINT_4G_PROTOTYPE_READINESS_AUDIT.md) | Current API/UI prototype and compatibility findings | Does not enumerate deployed/external consumers |
| [SPRINT_4H-A](SPRINT_4H_DATABASE_DISCOVERY_REPORT.md), [SPRINT_4H-B](SPRINT_4H_B_PROGRAM_DOMAIN_FOUNDATION_DESIGN.md), [SPRINT_4H-C](SPRINT_4H_C_DESIGN_CORRECTION_VALIDATION.md) | Discovery snapshot, candidate entities/keys, ownership states, title recommendation | H-A covers its audited environment/time only |
| [SPRINT_4I](SPRINT_4I_TECHNICAL_DESIGN_CONSOLIDATION.md) and [SPRINT_4J](SPRINT_4J_ARCHITECTURE_DECISIONS_AND_MIGRATION_READINESS.md) | CHECK test, downstream impact, blocker review | Scratch test synthetic; no environment row validation |
| [Migrations 0001–0008](../../../bakatkita-db/db/migrations/0001_domain_a_akun_sistem.sql) (files 0001–0008 in same directory) | Existing table definitions, PK/UK/FK/CHECK, nullability and actions | Inspected as files; not executed |
| [schema-contract.json](../../../bakatkita-db/db/contract/schema-contract.json) and [verify-schema.js](../../../bakatkita-db/db/verify-schema.js) | Contract and verifier artifact | Inspected; verifier not run against a DB |
| [API_CONTRACT.md](API_CONTRACT.md), [DATABASE_TECHNICAL_DESIGN.md](DATABASE_TECHNICAL_DESIGN.md), [CURRICULUM_API_IMPACT.md](CURRICULUM_API_IMPACT.md) and related designs | Earlier API/database concepts | Distinguished from implementation evidence |
| app/api, selected pages/components and lib/elearning/course-catalog.js | Enrollment, Dashboard, Roadmap, Skill Gap, catalog, Quiz/Project route inventory | External, scheduled and direct SQL consumers remain NOT VERIFIED |

No mandatory source was missing except the named separate Sprint 4C file; its material is embedded in Sprint 4B and Sprint 4H-C. The typo “Logical Logical owner predicate” in Sprint 4H-C remains unchanged.

## 3. Final Domain Architecture

```mermaid
flowchart TD
  CP[CareerPath] --> P[Program]
  P --> PS[ProgramSkills]
  PS --> PATHSK[PathSkills]
  P --> V[CurriculumVersion]
  V --> M[Module]
  M --> L[Lesson]
  L --> LR[LessonResource]
  V -. valid published pair .-> C[Class]
  C --> E[Enrollment]
  E --> MP[ModuleProgress]
  E --> LP[LessonProgress]
  L --> LP
  E --> REF[LessonReflection]
  L --> REF
  M --> Q[Quiz]
  Q --> QQ[QuizQuestion]
  QQ --> QO[QuizOption]
  MP --> QA[QuizAttempt]
  QA --> QANS[QuizAnswer]
  M --> FP[FinalProject]
  MP --> PP[ProjectProgress]
  PP --> SUB[Submission]
  SUB --> REV[Review]
  REV --> SCORE[ReviewScore]
  C --> MOD[Moderation / Publication]
```

CareerPath and Program are distinct. One CareerPath may own multiple Programs; each Program has its own Versions; each Version has its own Modules and Lessons. Program 01–10 remain the prototype planning target, while only Program 01 has documented title/order material and “Responsive Website” as its Final Project; no Program 02–10 content is invented. Discovery remains optional. Enrollment assessment prerequisites and Skill Gap continue to use CareerPath path_skills rules, not ProgramSkills (K-06/K-11).

| Relationship | Cardinality / ownership | Database and service boundary |
|---|---|---|
| CareerPath → Program | 1:N | Candidate Program owner FK; canonical physical name awaits approval |
| Program → ProgramSkills → PathSkills | Program may select applicable Path skills | Composite FKs can prove membership if link contains matching Path; exact link schema pending; does not replace enrollment assessment |
| Program → CurriculumVersion | 1:N | Candidate Program FK and unique version sequence; one-published-Version guard; status lifecycle needs transaction |
| CurriculumVersion ↔ Class | Draft 0..1; PUBLISHED exactly 1 valid Class | FK/UNIQUE limits cardinality; reciprocal required existence/status needs publication service |
| CurriculumVersion → Module → Lesson | Version owns Module; Module owns ordered Lesson | Candidate keys/FKs protect tuples; Lesson schema is proposed |
| Enrollment → Class | N:1 | Existing Class-anchored enrollment retained; Class resolves original Version |
| Enrollment + Lesson → LessonProgress | LessonProgress is scoped to an Enrollment and one Lesson; Module completion is derived from applicable Lesson/evaluation records | Proposed Enrollment/Lesson ownership; service verifies the Lesson belongs to enrolled Version; no LessonProgress-to-Reflection FK |
| Enrollment → LessonReflection ← Lesson | One private reflection per (enrollment_id, lesson_id), independently owned; no LessonProgress FK | K-13; separate Enrollment/Lesson FKs and UNIQUE(enrollment_id,lesson_id); owner/lifecycle checks remain service rules |
| Enrollment → Quiz/Project evidence | Quiz attempts and project submissions retain current composite ownership/history | Keep existing matching tuple FKs and service lifecycle rules |
| Module → Quiz/FinalProject | Quiz stays Module-level; Project is Program's Module 05 project | Existing tables remain baseline; semantics per K-15–K-18/K-35–K-40 |
| Class/Version → moderation/publication | Actor workflow controls publication | Existing class_moderations is one-stage; complete model unresolved |

## 4. Entity Inventory

There are **39 logical entities/concepts** below. EXISTING means present in migration files, not verified in every deployed environment. Existing identifiers are as declared by migrations. Proposed Program-domain identifiers use the H-B BIGINT UNSIGNED direction only; not approved DDL. “—” means no rule is established, not permission to invent one.

| Entity | Purpose | Ownership | Existing Status | Target Status | Primary Key | Foreign Keys | Unique Constraints | Check Constraints | Indexes | Open Decisions |
|---|---|---|---|---|---|---|---|---|---|---|
| users | Account identity | Account | Existing | Existing | id | Referenced by account/content | Email | — | PK/email | Auth policy |
| profiles | User profile | User | Existing | Existing | user_id | User; optional avatar File | — | — | PK/FK | Visibility |
| career_paths | Career category | Career domain | Existing | Existing | id | — | Slug, name | — | PK/slug/name | Multiple Programs |
| skills | Skill dictionary | Shared | Existing | Existing | id | — | Name | — | PK/name | Vocabulary |
| path_skills | Skills for a Path | Path + Skill | Existing | Existing | (career_path_id,skill_id) | Both parents | PK pair | — | PK/reverse FK support | K-06/K-11 retained |
| Program | Learning offering | CareerPath | Absent | Proposed | Candidate id | Candidate Path FK | Candidate slug | — | Candidate catalog lookup | programs vs learning_programs |
| ProgramSkills | Program skill association | Program + PathSkill | Absent | Proposed | NOT VERIFIED | Candidate Program/PathSkill | Candidate Program/Skill link | — | Candidate Program/Skill | Must not replace Path rules |
| curriculum_versions | Immutable curriculum | Program | Absent | Proposed | Candidate id | Candidate Program composite owner | Program/version; published guard | Candidate local status rules | Program/status/version | Snapshot and published guard |
| classes | Delivery/publication | Version; currently Path/mentor | Existing | Existing + proposed | id | Current Path/Mentor; candidate Version/Path | Existing (id,Path), published_path_key; candidate max-one-Version/triple key | Status enum | Existing Path guard | Replace published_path_key safely |
| modules | Learning unit | Final Version; transitional states A–D | Existing | Existing + transition | id | Current Class/Path and PathSkill; candidate Version/Path, Class triple, legacy pair | Existing (id,class_id), active skill key; proposed Version/order | Candidate owner CHECK | Existing Class/skill; proposed Version/order | Mapping and consumer gates |
| lessons | Ordered lesson content | Module → Version | Absent | Proposed | NOT VERIFIED | Candidate Module | Candidate position per Module | K-41 criteria service aggregate | Candidate Module/order | Required status/content/criteria |
| lesson_resources | Lesson asset/reference | Lesson; file may be shared | Absent; materials is Module-owned | Proposed | NOT VERIFIED | Candidate Lesson/File | Candidate Lesson/order if approved | Policy pending | Candidate Lesson/order | Rights/access/material mapping |
| enrollments | Learner participation/history | User + Class | Existing | Existing | id | User and Class | User/Class; active-user guard | Status enum | User/Class/status | K-06 rollover |
| roadmaps | Enrollment Class roadmap | Enrollment/Class | Existing | Retain/transition | id | Composite Enrollment/Class | Active per Enrollment | Status enum | Active lookup | Snapshot/order semantics |
| roadmap_items | Ordered roadmap Module | Roadmap/Class/Module | Existing | Retain/transition | id | Roadmap/Class; Module/Class | Roadmap/Module and position | Gap field | Roadmap/order | Version transition, K-16 |
| module_progress | Learner Module progress | Enrollment + Module; currently same Class | Existing | Existing + transition | id | Enrollment/Class; Module/Class | Enrollment/Module | Status enum | Existing composite keys | Preserve original Version trace |
| material_progress | Material completion evidence | ModuleProgress + Material | Existing | Retain history | (module_progress_id,material_id) | Progress/Module; Material/Module | PK pair | — | PK/FK prefixes | No assumed Lesson conversion |
| lesson_progress | Server-derived Lesson evidence | Enrollment + Lesson/Version | Absent | Proposed | NOT VERIFIED | Candidate Enrollment/Lesson | UNIQUE(enrollment_id,lesson_id) candidate | Semantics pending | Learner/Lesson | K-12/K-14 ownership; service checks Lesson belongs to enrolled Version |
| lesson_reflections | Private unscored response | Enrollment + Lesson, independently of LessonProgress | Absent | Proposed | NOT VERIFIED | Candidate Enrollment and Lesson | UNIQUE(enrollment_id,lesson_id) | Length/service rule | Owner lookup | K-13 privacy/retention; no LessonProgress FK; no pilot history |
| quizzes | Module quiz | Module | Existing | Existing | id | Module | One per Module | Existing pass field | Module unique | Preserve default 70 |
| quiz_questions | Quiz question | Quiz | Existing | Existing | id | Quiz | Candidate (quiz,id) | — | Quiz/order if needed | Editing/history |
| quiz_question_options | Answer option | Question | Existing | Existing | id | Question | Candidate (question,id); correct-key guard | Generated correctness guard | Question/options | K-31 secrecy |
| quiz_attempts | Quiz history | Progress + Quiz | Existing | Existing | id | Composite same-Module FKs | Existing open/attempt keys | Status enum | Learner/quiz/status | Preserve attempts |
| quiz_attempt_answers | Attempt response | Attempt/Question/Option | Existing | Existing | Existing composite | Composite attempt/question/option | Attempt/position | — | Composite FK prefixes | Preserve answers |
| projects (FinalProject concept) | Module 05 Project | Module; target one per Program | Existing | Existing + target semantics | id | Module | One per Module | — | Module unique | K-15, P02–10 |
| project_progress | Project lifecycle/counters | Progress + Project | Existing | Existing + forward change | id | Composite Progress/Project | One per ModuleProgress | Current attempt ≤ max | Existing | K-20/K-42 widening |
| submissions | Artifacts/attempt history | ProjectProgress + Project + Rubric | Existing | Existing | id | Composite Progress/Project, Rubric/Project, optional File | Attempt/open guard | K-38 target artifact rule | Open/attempt | Link/file semantics |
| rubrics | Versioned score definition | Project | Existing | Existing + semantics | id | Project, creator | Project/version/current | Current guard | Project/version/current | Freeze once used |
| rubric_criteria | Weighted criterion | Rubric | Existing | Existing + semantics | id | Rubric | Candidate (rubric,id) | K-37 conditional rule | Rubric/criterion | weight_percent mapping |
| review_assignments | Mentor assignment history | Submission + Mentor | Existing | Existing | id | Submission/Mentor/User | One active guard | Roles via service | Active submission/mentor | K-24 history |
| reviews | Review decision/history | Submission + Rubric + Assignment | Existing | Existing | id | Composite submission/rubric, assignment | Current review | Existing superseded check | Submission/current | Status vs verdict |
| review_scores | Criterion score | Review + Rubric criterion | Existing | Existing | (review_id,criterion_id) | Composite Review/Rubric and Rubric/Criterion | PK pair | Score 0–100 | Composite keys | Full score coverage |
| class_moderations | One-stage moderation | Class + reviewer | Existing | Retain or supersede | id | Class/User | One open moderation guard | Rejected requires notes | Open Class | K-28/K-29 workflow |
| Publication workflow | Version/Class publication stages | Program/Version/Class + actors | Absent complete workflow | Proposed | NOT VERIFIED | Candidate Version/Class/User | Candidate stage/round, exact model TBD | Service/status rules | Program/publication lookup | Extend vs new model |
| files | Uploaded asset metadata | Uploader | Existing | Existing/shared asset | id | Uploader/User | Storage key | Upload/business checks | PK/storage key | Shared asset lifecycle |
| certificates | Enrollment award/history | Enrollment | Existing | Existing | id | Enrollment and optional self/user refs | Code, enrollment/version, issued guard | Existing checks | Enrollment/code/version | Historical display title |
| notifications | User notification | User | Existing | Existing | id | User | None established | — | User/time candidate | Retention/query |
| audit_logs | Audit event | Actor + generic subject | Existing | Existing | id | Actor | No subject FK evidenced | — | Actor/time candidate | Generic retention |
| status_history | Status transition | Actor + generic subject | Existing | Existing | id | Actor | No subject FK evidenced | — | Entity/time candidate | Status source |

## 5. PK/FK Design

Existing identifiers are predominantly BIGINT UNSIGNED; exact migration declaration governs. FK child/parent types and signedness must match exactly. Parent columns need a valid unique candidate key in exact order; child columns need an appropriate index prefix. Existing actions are RESTRICT/RESTRICT. Candidate Program IDs follow H-B's unsigned BIGINT direction but are not approved. No CASCADE is proposed.

| Parent → child | Referenced → referencing columns | Type/nullability | Action/index | Integrity and status |
|---|---|---|---|---|
| users → profiles | id → user_id | Existing unsigned BIGINT; child PK/NOT NULL | RESTRICT; child PK | Existing one-to-one |
| career_paths/skills → path_skills | id → career_path_id; id → skill_id | Existing unsigned BIGINT NOT NULL | RESTRICT; composite PK | Existing Path membership |
| CareerPath → Program | Candidate id/path → candidate Path owner | Candidate unsigned BIGINT NOT NULL | RESTRICT; Path index | Proposed; physical name/key pending |
| Program → CurriculumVersion | Candidate Program key → candidate owner tuple | Candidate unsigned BIGINT NOT NULL | RESTRICT; Program/status index | Proposed; version sequence unresolved |
| CurriculumVersion → Class | (id,career_path_id) → (curriculum_version_id,career_path_id) | Version nullable during expand; Path NOT NULL | RESTRICT; unique parent and child support needed | Proposed pair consistency |
| Class → mapped Module | (id,version_id,path_id) → (class_id,version_id,path_id) | Transition nullability per A–D | RESTRICT; exact parent UNIQUE and child index | Proposed triple integrity |
| Version → Module | (id,path_id) → (version_id,path_id) | Version NULL only A; Path NOT NULL | RESTRICT; unique parent and child support | Proposed independent ownership |
| Class → legacy Module | (id,path_id) → (class_id,path_id) | Class NULL in C; Path NOT NULL | RESTRICT; existing pair key | Existing transition FK |
| PathSkills → Module | (path_id,skill_id) → (path_id,primary_skill_id) | Existing unsigned BIGINT NOT NULL | RESTRICT; parent PK | Existing skill-in-Path rule |
| Class → Enrollment | id → class_id | Existing unsigned BIGINT NOT NULL | RESTRICT; child FK index | Existing, retain |
| Enrollment/Class + Module/Class → ModuleProgress | (id,class) pairs | Existing unsigned BIGINT NOT NULL | RESTRICT; exact composite unique/index | Existing, transition carefully |
| Module → Lesson | Candidate Module key → Lesson Module ref | Type/nullability NOT VERIFIED | RESTRICT candidate; child index | Proposed |
| Module → Quiz/Project | id → module_id | Existing unsigned BIGINT NOT NULL | RESTRICT; unique Module FKs | Existing one-to-one |
| ModuleProgress/Quiz → QuizAttempt | Same-Module composite pairs | Existing types NOT NULL | RESTRICT; composite keys | Existing history integrity |
| Submission/Rubric/Review → Review/Score | Existing composite tuples | Existing migration types | RESTRICT; supporting unique keys | Existing historical consistency |
| Enrollment → Certificate | id → enrollment_id | Existing unsigned BIGINT NOT NULL | RESTRICT; child index | Existing certificate history |

### Existing composite relationships requiring preservation

All migration-defined identifiers in these relationships are BIGINT UNSIGNED. FK members are NOT NULL unless specifically marked NULL. Referenced parent unique keys are identified below. InnoDB requires a child supporting index; where the migration does not name a separate child index, its exact generated/index metadata must be confirmed in each environment. Actions are RESTRICT/RESTRICT.

| Child table | Referenced parent columns | Referencing child columns | Nullability / supporting key | Integrity purpose |
|---|---|---|---|---|
| modules | classes(id,career_path_id) | (class_id,career_path_id) | NOT NULL; Class unique pair; child FK index | Module Class and Path agree |
| modules | path_skills(career_path_id,skill_id) | (career_path_id,primary_skill_id) | NOT NULL; PathSkills PK; child FK index | Primary skill belongs to Module Path |
| module_progress | enrollments(id,class_id) | (enrollment_id,class_id) | NOT NULL; Enrollment unique pair | Progress belongs to Enrollment Class |
| module_progress | modules(id,class_id) | (module_id,class_id) | NOT NULL; Module unique pair | Module belongs to same Class |
| material_progress | module_progress(id,module_id) | (module_progress_id,module_id) | NOT NULL; parent unique pair | Progress and Module match |
| material_progress | materials(id,module_id) | (material_id,module_id) | NOT NULL; Material unique pair | Material is in same Module |
| project_progress | module_progress(id,module_id) | (module_progress_id,module_id) | NOT NULL; parent unique pair | ProjectProgress uses same learning Module |
| project_progress | projects(id,module_id) | (project_id,module_id) | NOT NULL; Project unique pair | Project is in same Module |
| quiz_attempts | module_progress(id,module_id) | (module_progress_id,module_id) | NOT NULL; parent unique pair | Attempt belongs to Module progress |
| quiz_attempts | quizzes(id,module_id) | (quiz_id,module_id) | NOT NULL; Quiz unique pair | Attempt Quiz belongs to same Module |
| quiz_attempt_answers | quiz_attempts(id,quiz_id) | (attempt_id,quiz_id) | NOT NULL; Attempt unique pair | Answer belongs to its Quiz attempt |
| quiz_attempt_answers | quiz_questions(quiz_id,id) | (quiz_id,quiz_question_id) | NOT NULL; Question unique pair | Question belongs to attempted Quiz |
| quiz_attempt_answers | quiz_question_options(quiz_question_id,id) | (quiz_question_id,selected_option_id) | selected_option_id NULL; Option unique pair | Selected option belongs to question; NULL allows unanswered |
| submissions | project_progress(id,project_id) | (project_progress_id,project_id) | NOT NULL; Progress unique pair | Submission Project matches progress |
| submissions | rubrics(id,project_id) | (rubric_id,project_id) | NOT NULL; Rubric unique pair | Rubric belongs to same Project |
| reviews | submissions(id,rubric_id) | (submission_id,rubric_id) | NOT NULL; Submission unique pair | Review preserves Submission Rubric |
| reviews | review_assignments(id,submission_id,mentor_id) | (assignment_id,submission_id,reviewer_id) | NOT NULL; Assignment triple unique | Reviewer is assigned Mentor |
| review_scores | reviews(id,rubric_id) | (review_id,rubric_id) | NOT NULL; Review unique pair | Score uses Review Rubric |
| review_scores | rubric_criteria(rubric_id,id) | (rubric_id,criterion_id) | NOT NULL; Criterion unique pair | Criterion belongs to Review Rubric |
| certificates | certificates(id,enrollment_id,version_no) | (replaced_by_id,enrollment_id,replaced_by_version) | Replacement tuple nullable under CHECK; parent unique triple | Replacement stays within Enrollment/version chain |

### Existing single-column FK inventory relevant to target entities

Unless marked NULL, FK child columns below are NOT NULL in their migration. Existing actions are RESTRICT/RESTRICT. All IDs use BIGINT UNSIGNED as declared in the relevant migration.

| Child → parent | Child column → parent column | Nullability / supporting index | Purpose |
|---|---|---|---|
| profiles → users | user_id → id | NOT NULL; profile PK | User profile owner |
| profiles → files | avatar_file_id → id | NULL; FK index | Optional avatar |
| mentor_profiles → users | user_id → id | NOT NULL; mentor profile PK | Mentor identity |
| mentor_profiles → users | verified_by → id | NULL; FK index | Verifier attribution |
| files → users | uploaded_by → id | NOT NULL; FK index | Upload owner |
| notifications → users | user_id → id | NOT NULL; index (user_id,read_at,created_at) | Recipient |
| status_history → users | actor_id → id | NULL; entity/time index is separate | Optional actor/system event |
| audit_logs → users | actor_id → id | NOT NULL; indexes on target/time | Audit actor |
| skill_questions → skills | skill_id → id | NOT NULL; FK support required | Question belongs to Skill |
| classes → career_paths | career_path_id → id | NOT NULL; existing Path FK support | Class Path |
| classes → mentor_profiles | owner_mentor_id → user_id | NOT NULL; FK support | Class owner Mentor |
| class_moderations → classes | class_id → id | NOT NULL; open-Class key | Moderation target |
| class_moderations → users | reviewed_by → id | NULL; FK support | Existing one-stage reviewer |
| materials → modules | module_id → id | NOT NULL; FK support | Material owner |
| materials → files | file_id → id | NULL; FK support | Optional asset |
| quizzes → modules | module_id → id | NOT NULL; unique Module key | Module-level Quiz |
| quiz_questions → quizzes | quiz_id → id | NOT NULL; unique (quiz,id) | Question owner |
| quiz_question_options → quiz_questions | quiz_question_id → id | NOT NULL; unique question/id | Option owner |
| projects → modules | module_id → id | NOT NULL; unique Module key | Project owner |
| rubrics → projects | project_id → id | NOT NULL; unique Project/version | Rubric owner |
| rubrics → users | created_by → id | NOT NULL; FK support | Rubric author |
| rubric_criteria → rubrics | rubric_id → id | NOT NULL; unique (rubric,id) | Criterion owner |
| enrollments → users | user_id → id | NOT NULL; user/Class unique | Learner owner |
| enrollments → classes | class_id → id | NOT NULL; id/Class candidate key | Class-bound Enrollment |
| roadmaps → skill_assessment_attempts | assessment_attempt_id → id | NULL; FK support | Optional assessment provenance |
| review_assignments → submissions | submission_id → id | NOT NULL; active key | Assignment target |
| review_assignments → mentor_profiles | mentor_id → user_id | NOT NULL; mentor/status index | Assigned reviewer |
| review_assignments → users | assigned_by → id | NULL; FK support | Assignment actor; NULL auto-owner case |
| reviews → users | superseded_by → id | NULL; current key | Supersession actor |
| certificates → enrollments | enrollment_id → id | NOT NULL; enrollment/version and issued key | Award history |
| certificates → users | revoked_by → id | NULL; FK support | Revocation actor |

For composite FKs, any NULL child component may bypass matching. The owner CHECK rejects a Module with neither Class nor Version; it does not establish phase eligibility or tuple equality. The tested CHECK/FK combination is unchanged. Any change in columns, candidate key, or referential action requires renewed review; action changes may require new isolated MySQL testing.

## 6. Class and CurriculumVersion Relationship

| Rule | Database candidate | Service invariant |
|---|---|---|
| Draft Version may lack Class | Nullable Class Version reference | Draft does not require Class |
| Max one Class per Version | UNIQUE on Class Version reference | Applies in every Class lifecycle state |
| Class Version/Path match | Composite FK Class(version,path) → Version(id,path) | Reject incompatible statuses |
| Max one PUBLISHED Version per Program | Unique published-value mechanism, exact form pending MySQL review | Archive prior and publish new in same transaction (K-32) |
| Published Version requires one valid Class | FK/UNIQUE cannot require reciprocal status-based row | Transaction validates pair, statuses, moderation and content |
| Published Version immutable | FK/UNIQUE cannot protect all lifecycle edits | Service rejects edits; correction creates new Version (K-01) |

UNIQUE(curriculum_version_id) on Class means **maximum one Class per Version in any status**, not merely one PUBLISHED Class. That constrains draft/rejected Class behavior too and must be checked against actual lifecycle expectations. A simple FK or unique key cannot require a reciprocal PUBLISHED Class row. Service publication transaction must lock and revalidate the pair and both statuses.

### Class lifecycle and transition-state matrix

During expand, `classes.curriculum_version_id` may be NULL only on pre-existing legacy Class rows awaiting an approved deterministic mapping. The nullable column permits old rows to survive expansion; it does not authorize new Class rows without a Version. Every newly created Class must name an existing CurriculumVersion and match its CareerPath. A Draft Version may exist without any Class.

| State | Class row / version_id | Version / Path relationship | Database enforcement | Application-service enforcement | Status |
|---|---|---|---|---|---|
| A — Existing legacy Class | Existing row; `curriculum_version_id IS NULL` during expand only | Existing `career_path_id` retained; no Version tuple to compare yet | Expand nullability and existing Class→CareerPath FK allow legacy row | Allow-list only previously existing unmapped rows; do not permit new NULL-Version Class inserts; map or block contract | Temporary legacy state only |
| B — New Draft Class | New row; `curriculum_version_id IS NOT NULL` | Composite `(curriculum_version_id,career_path_id)` FK must match Version `(id,career_path_id)`; Version may be DRAFT | During expand, nullable column means DB cannot distinguish new from legacy rows: FK/UNIQUE apply when populated; service rejects NULL. After contract, NOT NULL plus FK/UNIQUE | Require existing DRAFT Version; enforce moderation/edit rules; no learner publication | Allowed when draft workflow is ready |
| C — Mapped non-published Class | Existing or new row; Version populated | Same-Path composite FK; at most one Class per Version under proposed UNIQUE | FK and UNIQUE enforce tuple/cardinality | Enforce allowed Class/Version lifecycle pairing; no participant access unless published/authorized | Transitional/managed |
| D — Published Class pair | Version populated; Class and Version both PUBLISHED | Composite FK validates same Path; pair identity is same Version | FK/UNIQUE do not enforce cross-table status or reciprocal existence | K-32/K-34 publication transaction validates both statuses, moderation, content and criteria under Program lock; rollback pair on failure | Published only as valid pair |
| E — Draft Version without Class | No Class row references Version | Version retains its Program/Path ownership | Version parent FKs remain valid; absence of child is allowed | Keep DRAFT; publication cannot complete until valid Class pair exists | Allowed |

No newly created Class may enter State A. A version-aware Class composite FK rejects a populated but mismatched Version/Path tuple; UNIQUE limits Classes per Version. Neither proves status eligibility nor the reciprocal requirement that a Published Version has a Published Class. During expand, because a nullable column cannot distinguish old from new rows at the database level, application services must enforce the new-row rule and audit legacy exceptions. After deterministic mapping, validate zero NULL Class version references, then contract the column to NOT NULL. Preserve the old published-path guard until its approved replacement is active; Class/Version publication remains atomic under K-32/K-34. A NULL transition field must not become a permanent orphan-creation path.

## 7. Module Ownership and Transition States

Final ownership is Version → Module; Enrollment remains Class-anchored. Candidate Class triple key, Module triple FK, independent Version/Path FK, legacy Class/Path FK and predicate are unchanged from Sprint 4I. The owner-presence predicate is **class_id IS NOT NULL OR curriculum_version_id IS NOT NULL**. The owner CHECK remains preferred for the tested RESTRICT/RESTRICT set. Do not rerun the scratch test unless columns, keys or referential actions change.

| State | class_id | curriculum_version_id | career_path_id | DB validation | Service validation |
|---|---|---|---|---|---|
| A — Legacy Module | NOT NULL | NULL | NOT NULL | CHECK passes; Class/Path legacy FK applies; Version FKs bypass NULL | Approved existing unmapped rows only; no new A writes |
| B — Mapped Module | NOT NULL | NOT NULL | NOT NULL | CHECK and all populated triple, Version/Path and legacy FKs apply | All tuple values match; reject partial/mismatch |
| C — Draft Version Module | NULL | NOT NULL | NOT NULL | CHECK and independent Version/Path FK apply; Class FKs bypass NULL | Draft only after nullable expansion and consumer gates; no learner access |
| D — Published Version | NOT NULL | NOT NULL | NOT NULL | Same ownership combination as B; all populated FKs apply | Publication service requires valid PUBLISHED pair, moderation and K-41 criteria |
| E — Final Module | Class column retired | NOT NULL | NOT NULL | Remove/replace CHECK referencing retired Class; keep Version/Path FK; final owner columns NOT NULL | Version-owned final form after every dependent reader/history reference transitions |

State D is a publication lifecycle condition over mapped ownership, not a unique nullability combination. CHECK enforces presence only; FKs enforce populated tuple matching; service enforces migration eligibility, publication, moderation, immutability and access. Never accept no-Class/no-Version orphan state. Do not drop modules.class_id until all readers/writers and downstream history references are mapped. Keep enrollments.class_id.

## 8. published_path_key Replacement

Migration 0003 generates published_path_key from career_path_id when Class is PUBLISHED and makes it unique. This enforces one published Class per CareerPath; the target allows one current Class per Version and multiple Programs per Path.

| Target invariant | Candidate enforcement | Service boundary |
|---|---|---|
| Max one PUBLISHED Version per Program | Unique published-value guard on Version, implementation form to be validated | K-32 archive-old/publish-new atomically |
| Max one Class per Version, all statuses | Unique Version ref on Class | Does not imply Class is published |
| Published Version has valid Published Class | Composite FK proves tuple; unique limits count | Reciprocal existence/status and moderation in transaction |
| No publication without valid pair | Not fully database-enforceable | Lock Program; revalidate after lock; atomic K-32/K-34 transaction |

| Transition | Exit evidence | Risk/control |
|---|---|---|
| 1. Keep old guard | Existing invariant remains during expand | It blocks a second published Class on same Path; hold such publication |
| 2. Add target fields/keys | Approved Version/Path/Class ownership and target unique guard exist | Check exact type/order/index and NULL behavior |
| 3. Backfill and validate | Every mapped tuple and dependent history verified | Quarantine ambiguous rows |
| 4. Program-aware resolver | Catalog/enrollment resolve Program → current Version/Class | Preserve K-08 compatibility; 409 when Program selection required |
| 5. Consumer rollout | In-repo and external readers/writers upgraded/gated | Unknown consumers block contract |
| 6. Enforce target guard | Target uniqueness proven before old guard retirement | No uniqueness gap |
| 7. Retire old key | Collision profile and approvals complete | Old guard blocks second same-Path Program until retirement |
| 8. Verify | Multi-Program publishing and unique current pair confirmed | Validate each environment independently |

There is a deliberate hold phase when the old guard remains active: a second Program on that Path cannot publish yet. Do not drop the old key before the target guard and resolver work; do not leave a window without a proven uniqueness invariant. Collision profile is NOT VERIFIED.

## 9. Program Naming and Title Snapshot

### 9.1 Canonical table name

Use logical placeholder **Program**. Sprint 4J recommends programs because K-39 and the architecture proposal use it; Decision Log Section C lists learning_programs. Status remains PENDING APPROVAL. Do not create both.

| Impact | programs | learning_programs |
|---|---|---|
| FK/index/migration | Same logical relationships; concise physical reference | Same relationships; longer identifier; post-adoption rename affects constraints/repair |
| Contract/verifier | Must use approved canonical name | Must use approved canonical name |
| Service/API | Explicit mapping; URL need not equal table | Aligns visually to /api/learning-programs, but URL does not dictate DB name |
| Documentation | Aligns K-39/proposal; conflicts Section C | Aligns Section C; conflicts K-39/proposal |

Product/architecture owner must reconcile the conflict before schema freeze.

### 9.2 Title snapshot

Carry forward Sprint 4J Option B as recommendation only: current Program title for catalog, immutable Version title snapshot for history no later than publication, historical Enrollment resolved through its original Version. Snapshot timing, locale, rename policy, slug and redirect remain PENDING PRODUCT APPROVAL. Do not finalize a physical column name or backfill history from today's title without evidence.

## 10. Lesson and Resource Design

Program 01 planning target is five Modules/25 Lessons. Sprint 4E provides titles/order but marks all required/optional status NOT DECIDED; position is not evidence. Do not assume all required or optional. Program 02–10 Lesson/project content is not invented.

| Concept | Target/evidence | Status |
|---|---|---|
| Lesson ownership/order | Lesson belongs to Module and Version; order from approved curriculum | Proposed; no Lesson table in 0001–0008 |
| Required/optional | SME decision per Lesson | NOT DECIDED for all 25 |
| K-41 | Required Lesson must have structured valid server-verifiable criteria; otherwise publication rejected and Version stays DRAFT | Rule DECIDED; payload/model not approved |
| K-12 | Server validates completion; until criteria approved, progress accepts START only | DECIDED; service/API absent |
| Boundaries | Playback ≠ completion; START ≠ COMPLETED; Reflection not automatically completion; Quiz remains Module-level | DECIDED K-12–K-17 |

| Criteria model | Validation/versioning | Tradeoff | Assessment |
|---|---|---|---|
| Typed rule | Server maps type/version to deterministic validator; publication validates payload | Strong domain control; validator registry must remain compatible | Technical recommendation: typed contract with pinned rule version; PENDING VALIDATION |
| Structured JSON/config | Strict schema at write and publish | Flexible, but arbitrary data is opaque and drifts | Only with typed schema, never unvalidated arbitrary JSON |
| Relational criteria | Row FK/unique/check plus aggregate service check | Queryable/auditable; more joins and aggregate complexity | Consider if reporting/reuse needs it; exact model pending |

No criteria schema is finalized. SMEs approve evidence and failure behavior per required Lesson; technical reviewers select storage after representative criteria and query needs exist.

Existing materials is Module-owned and can reference a File; no LessonResource table exists. A single physical video/file can be referenced by multiple Lesson resource records; do not duplicate binary per Lesson. The app has app/(public)/videos/video1.mp4 and a fixed /api/videos/video1 route used by the learning component. 4G/H-C identify that this public route may bypass future Enrollment/Version authorization. This is an access risk, not a claim that protected Lesson access is implemented.

Before protected content, approve file ownership/rights, published visibility, shared asset lifecycle, URL validation, access control and Enrollment authorization. Do not map Materials to Lessons without deterministic approved evidence. No asset or route is changed.

## 11. Enrollment and History Integrity

| Chain | Existing integrity | Target preservation |
|---|---|---|
| Enrollment → Class → Version | Enrollment FK to Class; target Class points to Version | Retain Class FK; resolve original Version through original Class |
| ModuleProgress → Enrollment/Class and Module/Class | 0005 composite FKs require same Class | Add Version-aware integrity before retiring Module/Class relationship; preserve original ownership |
| MaterialProgress → Progress/Material/Module | Composite FKs require same Module | Retain historical evidence; no automatic LessonProgress conversion |
| LessonProgress | Absent from current migrations | Proposed Enrollment/Lesson ownership, with service validation that Lesson resolves through the Enrollment's Class/Version |
| LessonReflection | Absent from current migrations | Independently references Enrollment and Lesson; UNIQUE(enrollment_id,lesson_id); no dependency on LessonProgress |
| QuizAttempt/Answer | Composite FKs tie progress/Quiz/Question/Option | Keep attempts and answers; do not reparent |
| ProjectProgress/Submission/Rubric/Review | Composite FKs preserve Project/Module and submission/review/score tuples | Keep all attempt, verdict, rubric and reviewer history |
| Certificate | Certificate FK to Enrollment | Retain original Enrollment/Class/Version provenance |

K-10 historical access is read-only for COMPLETED/ARCHIVED Enrollment; archived content is readable according to enrollment/version policy. K-13 remains one private unscored reflection per Enrollment/Lesson without pilot revision history. K-14 unlocking is service-enforced. K-15 derives Module completion server-side; Project is a Module 05 condition only if explicitly approved. K-16 roadmap follows Module position. K-17 Quiz stays Module-level. K-33 governs rollover/idempotent same-Program Enrollment. K-39 preserves Version-owned Module and Class-bound Enrollment.

Do not rebind history or cascade-delete. Existing downstream Class-bound FKs, especially ModuleProgress and RoadmapItems, must transition before modules.class_id contract. K-42 requires BIGINT UNSIGNED monotonic locked counters, no reset/reuse/wraparound and atomic rollback on overflow/failure. Migration 0005 currently uses narrower TINYINT UNSIGNED project counter fields; actual environment values are NOT VERIFIED.

## 12. Quiz and Final Project Schema

### 12.1 Quiz

Quiz remains Module-level, not Lesson-level (K-17). Existing tables are quizzes → quiz_questions → quiz_question_options; quiz_attempts ties ModuleProgress and Quiz to the same Module; answers tie attempts, questions and options. Preserve composite FK history and K-31 answer-key secrecy. quizzes.pass_percent has default 70; do not change it without an explicit decision.

### 12.2 Final Project

Existing projects is unique per Module. Target: one Final Project per Program at Module 05. Program 01 uses Responsive Website; Program 02–10 specifications are unavailable.

| Rule | Schema/service consequence |
|---|---|
| K-35 Gate A | Checks Enrollment/access, required Module 05 Lessons and required learning evaluations; does not inspect ProjectProgress, submissions or reviews |
| Submission lifecycle | Separately validates state, open submission, attempts and transitions under K-20–K-23 |
| K-36 | Threshold 75/100; mandatory criteria remain hard gates |
| K-37 | Total weight 100%; each >0 and ≤100; mandatory min 1–100; nonmandatory min NULL; score 0–100; weighted total ROUND_HALF_UP to 2 decimals; APPROVED requires ≥75 and all mandatory minima |
| K-38 | File, HTTP/HTTPS link or both; server validates owner, completed upload, trim and scheme |
| K-40 | Project APPROVED required for Program completion with required learning work |
| K-15 | Project approval affects Module 05 completion only if separately approved; remains pending |
| K-42 | BIGINT UNSIGNED locked monotonic attempts, no reset/reuse/wraparound; unlimited attempts per K-20; overflow/failure rolls back |

Migration 0005 has project_progress current_attempt_no and max_attempts as TINYINT UNSIGNED. A forward-only redesign is required after range/semantics profiling; do not rewrite historical attempts or scores by assumption.

## 13. Rubric Versioning

Existing chain: projects → rubrics (version/current) → rubric_criteria; submissions reference Rubric; reviews reference Submission/Rubric/assignment; review_scores reference Review/Rubric/Criterion.

| K-37 need | Existing evidence | Gap/enforcement |
|---|---|---|
| Rubric version/current | 0003 has version, is_current, Project/version unique and current guard | Retain; verify no used Rubric is mutated |
| Criterion weight | Existing weight_percent | Do not assume total or scale is valid without profiling |
| Mandatory/minimum | K-37 requires mandatory and conditional min_score; existing structure lacks these semantics | Forward schema after approval; row CHECK can validate conditional shape |
| Scores | review_scores.score CHECK 0–100 | Preserve historical score and criterion identity |
| Aggregate | Total weight, ROUND_HALF_UP, all criteria scored | Service computes aggregate/hard gates; row CHECK cannot prove aggregate |
| Immutability | Submission/Rubric and Review/Score composite references | Freeze Rubric once used; corrections create new version |

Profile every existing Rubric and its criteria, weights, submissions, reviews and scores before mapping. Quarantine any row whose conversion could alter prior verdict meaning. Program 02–10 rubric content remains unavailable. No schema change is made.

## 14. Moderation and Publication

K-27 requires Mentor before publish. K-28 requires author Mentor, independent Mentor reviewer/recommender and Admin approver, distinct as specified; identities come from session. If no independent reviewer is available, record skipped stage and Admin performs full review. K-29 says existing class_moderations is one stage and Class has no author field.

| Stage | Existing/target state | Service rule |
|---|---|---|
| Draft | Class status DRAFT; target Version DRAFT | Editable, not learner visible |
| Moderation request | class_moderations has pending/open-Class guard | Store request/actor/time; validate Mentor owner |
| Mentor recommendation | No separate established stage | Independent Mentor, distinct author; record decision or skip |
| Admin approval | Existing reviewed_by is one-stage | Admin distinct from author/reviewer; server-derived role; rejection reason |
| Publication | Existing Class status, Version workflow proposed | Lock Program, validate pair/status/moderation/content/criteria; publish atomically |
| Immutable content | Not fully enforced by FK/UNIQUE | Service blocks changes; correction creates new Version |
| Archive/rollover | Existing status fields; K-32 | Archive prior and publish new in same transaction; preserve historical reads |

Constraints protect references and selected uniqueness, not actor roles, status workflow, skipped stage or content completeness. No new workflow is implemented.

## 15. Target Constraint Catalog

IDs below are descriptive labels, not final constraint names.

| Constraint ID | Table | Type | Columns/relationship | Purpose | Status | Enforcement |
|---|---|---|---|---|---|---|
| PK-EX | Existing entities | PRIMARY KEY | Migration-defined identifiers | Row identity | EXISTING | DB |
| FK-EX-CLASS | Classes | FK | Path; mentor | Valid owner refs | EXISTING | RESTRICT |
| UK-EX-CLASS | Classes | UNIQUE | (id,Path); published_path_key | Candidate parent key; one published Class/Path | EXISTING | DB; conflicts target |
| FK-EX-MODULE | Modules | Composite FK | (class_id,Path) → Class pair | Legacy consistency | EXISTING | RESTRICT |
| FK-EX-SKILL | Modules | Composite FK | (Path,primary_skill) → PathSkills | Skill belongs to Path | EXISTING | RESTRICT |
| CHK-OWNER | Modules | CHECK | Class present OR Version present | Reject no-owner transition | PROPOSED/4I-tested recommendation | DB presence only |
| UK-CLASS-TRIPLE | Classes | UNIQUE | (id,version,Path) | Exact triple parent key | PROPOSED | DB; preflight |
| FK-CLASS-VERSION | Classes | Composite FK | (version,Path) → Version (id,Path) | Pair Path consistency | PROPOSED | RESTRICT |
| FK-MODULE-TRIPLE | Modules | Composite FK | (Class,Version,Path) → Class triple | Mapped tuple | PROPOSED | RESTRICT; NULL bypass |
| FK-MODULE-VERSION | Modules | Composite FK | (Version,Path) → Version pair | Independent Draft/Mapped ownership | PROPOSED | RESTRICT |
| FK-MODULE-LEGACY | Modules | Composite FK | (Class,Path) → Class pair | Transition support | EXISTING/retain transition | RESTRICT |
| UK-CLASS-VERSION | Classes | UNIQUE | Version ref | Max one Class per Version, any status | PROPOSED | DB; lifecycle approval |
| UK-PUBLISHED-VERSION | CurriculumVersion | UNIQUE/published guard | Program + published status key | Max one PUBLISHED Version/Program | DECIDED invariant; mechanism pending | DB + service |
| FK-PROGRAM-PATH | Program | FK | Path owner | Program belongs to Path | PROPOSED | RESTRICT |
| FK-VERSION-PROGRAM | Version | FK | Program owner | Version belongs to Program | PROPOSED | RESTRICT |
| FK-LESSON-MODULE | Lesson | FK | Module owner | Lesson ownership | PROPOSED | RESTRICT |
| FK-LESSON-PROGRESS-ENROLLMENT | LessonProgress | FK | enrollment_id → enrollments.id | Enrollment ownership | PROPOSED | RESTRICT |
| FK-LESSON-PROGRESS-LESSON | LessonProgress | FK | lesson_id → lessons.id | Lesson ownership; service checks enrolled Version | PROPOSED | RESTRICT |
| UK-LESSON-PROGRESS | LessonProgress | UNIQUE | (enrollment_id,lesson_id) | Candidate one progress row per pair; details pending | PROPOSED | DB candidate |
| FK-LESSON-REFLECTION-ENROLLMENT | LessonReflection | FK | enrollment_id → enrollments.id | K-13 Enrollment ownership | PROPOSED | RESTRICT |
| FK-LESSON-REFLECTION-LESSON | LessonReflection | FK | lesson_id → lessons.id | K-13 Lesson ownership | PROPOSED | RESTRICT |
| UK-LESSON-REFLECTION | LessonReflection | UNIQUE | (enrollment_id,lesson_id) | K-13 one reflection per pair | PROPOSED constraint; DECIDED ownership | DB uniqueness |
| UK-ENROLLMENT | Enrollments | UNIQUE | Existing user/Class and active key | Enrollment uniqueness | EXISTING | DB + K-05/K-07 |
| FK-MODULE-PROGRESS | ModuleProgress | Composite FK | Enrollment/Class; Module/Class | Avoid cross-Class progress | EXISTING | RESTRICT |
| FK-HISTORY | Quiz/Project/Review | Composite FK | Migration-defined matching tuples | Preserve downstream association | EXISTING | RESTRICT |
| CHK-EX | Certificates/Reviews/ProjectProgress | CHECK | Existing local row rules | Row-level invariants | EXISTING | DB |
| CHK-SUBMISSION | Submissions | CHECK | file_id present OR link_url present | At least one K-38 artifact | DECIDED target rule; absent from current 0005 baseline | DB candidate + server URL/ownership validation |
| CHK-RUBRIC | RubricCriteria | CHECK | Conditional mandatory/minimum | K-37 row consistency | PROPOSED | DB; aggregate service |
| UK-PROGRAM-SKILL | ProgramSkills | UNIQUE | Program/PathSkill | Avoid duplicate link | PROPOSED | DB after link design |
| IX-CAND | Multiple | INDEX | See §16 | Query/FK support | PENDING VALIDATION | Query plans |
| SV-PUBLISH | Service | SERVICE INVARIANT | Reciprocal published pair/status | Valid publication | DECIDED rule | Transaction/lock |
| SV-CONTENT | Service | SERVICE INVARIANT | Criteria, moderation, immutable Version | Publication/access integrity | DECIDED rules | Server |
| SV-ENROLLMENT | Service | SERVICE INVARIANT | Selection, active state, history and counters | K-05–K-10/K-33/K-42 | DECIDED | Transaction/lock |

Every candidate FK needs exact type/signedness, valid unique parent key, child index, nullability and action review. No CASCADE is proposed. CHECK presence does not replace state eligibility or tuple validation.

## 16. Index Design

Existing index evidence comes from migrations. Candidates require query-plan and FK-prefix review; do not index a column merely because it is mentioned.

| Table | Candidate columns/key | Query purpose | Existing index | Proposal / redundancy risk | Validation |
|---|---|---|---|---|---|
| Program | Path, status, slug/order | Catalog | Absent | Candidate; physical name unresolved | Actual catalog predicates |
| CurriculumVersion | Program, status, version | Current Version | Absent | Published guard may cover part; avoid duplicate | Unique mechanism/query |
| Classes | Version, Path, status | Resolve pair | Existing Path/publication and (id,Path) | Candidate Version/triple | Handover/NULL behavior |
| Modules | Version, Path, position; legacy Class | Module order/current readers | Existing active-skill, (id,class) | Candidate Version/order; keep old during transition | Consumer/query review |
| Lessons | Module, position | Lesson sequence | Absent | Candidate unique/order | Future query profile |
| LessonResources | Lesson, position/publication | Resource lookup | Absent; Materials Module FK | Candidate | Access predicate |
| Enrollments | User/status/Class | Active and Class lookup | Existing user/Class, id/Class, active key | Likely sufficient for some queries | Query plan |
| ModuleProgress | Enrollment/Module/Class | Learner progress | Existing unique and composite FK keys | Transition may need Version access path | Query/FK review |
| QuizAttempts/Answers | Progress/Quiz/status/position | Attempt history | Existing composite FK/unique; quiz_attempts(module_progress_id,started_at) | Add only evidenced lookup | Service query review |
| ProjectProgress/Submissions | Progress/Project/attempt/open key | Project and submission lookup | Existing attempt/open keys; submissions(status,submitted_at) | Likely covers core access | Query profile/K-42 |
| ReviewAssignments/Reviews | Submission/active/reviewer | Active assignment/review | Existing active/composite keys; review_assignments(mentor_id,status) | Avoid duplicate Submission index | Query profile |
| Certificates | Enrollment/code/version | Learner/verification lookup | Existing code/enrollment/version | Likely sufficient | Route query review |
| Notifications/StatusHistory/AuditLogs | User/read/time; entity/time; target/time | Existing notification user/read/time, status entity/time, audit target/time and created-time indexes | Existing indexes | Keep; add only with observed query need | Query plan/retention review |

## 17. Existing-to-Target Schema Mapping

“Retained” means preserve until separately proven safe to retire. BLOCKED means no deterministic mapping is established from repository sources.

| Existing table/column | Existing purpose | Target entity/column | Transformation | Data risk | Status |
|---|---|---|---|---|---|
| career_paths | Career category | CareerPath | Retain; parent of multiple Programs | Path cannot be conflated with Program | Retain; multi-Program rows NOT VERIFIED |
| classes.id, career_path_id, status | Class identity/Path/lifecycle | Class paired to Version | Add approved Version owner, preserve IDs/status | Old guard limits one per Path | BLOCKED |
| classes.published_path_key | Published Class/Path unique | Scoped Version publication guards | Add/validate replacement then retire | Gap or collision | BLOCKED; collision NOT VERIFIED |
| modules.id, class_id, career_path_id | Class-owned Module | Version-owned Module plus transition fields | Nullable Version expansion, deterministic mapping, retain legacy Class | Ambiguous ownership/history | BLOCKED |
| modules.primary_skill_id | Path-specific Module skill | Retained PathSkills relation | Keep composite Path/Skill FK | Do not replace K-11 with ProgramSkills | Retain; validate |
| materials.module_id/file_id/content/URL/position | Module content/resource | Possible LessonResource | No conversion absent approved Lesson mapping | Rights/access/semantics | BLOCKED |
| enrollments.class_id | Learner's Class | Class-anchored Enrollment | Retain, resolve Version by original Class | Rebind loses cohort/history | Retain; environment audit needed |
| module_progress.class_id/module_id | Same-Class progress | Original Enrollment/Version progress | Transition constraints before Module Class FK retirement | Historical Class relation | BLOCKED |
| material_progress | Material completion | Retain historical; no assumed LessonProgress | Preserve; only convert with approved one-to-one evidence | Material != Lesson by assumption | Retain |
| quizzes.module_id | Module Quiz | Module-level Quiz | Retain; preserve attempts | Attempts depend on Module identity | Retain |
| quiz_questions.quiz_id | Quiz questions | QuizQuestion | Retain | Answer history | Retain |
| quiz_question_options.quiz_question_id | Options/correct answer | QuizOption | Retain; preserve K-31 | Answer-key exposure | Retain |
| quiz_attempts | Quiz attempt | QuizAttempt | Retain same-Module links | Ownership joins change | Retain; validate |
| quiz_attempt_answers | Quiz answers | QuizAnswer | Retain tuples | History/correctness | Retain; validate |
| projects.module_id | One Project per Module | FinalProject at Module 05 | Retain; link via target Version/Program | Do not invent P02–10 | Retain; Program mapping pending |
| project_progress counters | Lifecycle/attempts | ProjectProgress/K-20/K-42 | Forward type/nullability redesign after range profile | Overflow/default semantics | PENDING VALIDATION |
| submissions | Artifact/attempt history | Submission | Retain all attempts/status/Rubric | Loss of open/history rows | Retain; environment audit |
| rubrics.version/is_current | Versioned current Rubric | Rubric history | Retain; freeze when used | Score interpretation | Retain; validate |
| rubric_criteria.weight_percent | Criterion weight | K-37 criterion | Convert only if scale/total semantics proven | Past verdict changes | BLOCKED pending review |
| reviews | Verdict/status | Review | Retain status/verdict distinction | Final review mutation | Retain |
| review_assignments | Mentor assignment | Assignment history | Retain closed/reassigned rows | Reviewer provenance loss | Retain |
| review_scores | Criterion score | ReviewScore | Preserve Review/Rubric/Criterion tuple | Rubric conversion invalidates FK | Retain; validate |
| files | Uploaded asset metadata | Shared asset | Reuse reference with ownership/access validation | Ownership/completion | Retain; resource policy pending |
| certificates.enrollment_id, class_title | Enrollment certificate; class_title is an existing certificate display snapshot | Certificate history | Retain original Enrollment/Version trace and existing certificate snapshot | Latest title must not rewrite issued certificate; certificate title is not proof of Program/Version snapshot policy | Retain |
| class_moderations | One-stage decision | Moderation/publication | Preserve historical record; approved extension/model later | Actor/time loss | Retain; workflow gap |

Program, Version, Lesson, LessonResource, LessonProgress, LessonReflection and ProgramSkills are absent from migrations 0001–0008. Their target status is PROPOSED, not EXISTING IMPLEMENTATION.

## 18. Migration Blueprint

Migrations 0001–0008 remain immutable. This is a forward-only sequence plan; no SQL is included or executed.

### Phase A — Pre-Migration Discovery

| Step | Dependency | Preconditions | Action concept | Validation | Failure handling | Status |
|---|---|---|---|---|---|---|
| A1 | Authorized read-only access | Separate environment owners | Inventory schema, migration ledger, FK/index/CHECK, engine | Evidence separately for each environment | Stop on unexplained drift | NOT VERIFIED |
| A2 | A1 | Approved profile queries | Count duplicates/orphans, Class/Module mappings, history and collisions | Reproducible counts/row IDs | Quarantine ambiguity; never guess | BLOCKED |
| A3 | A1 | Consumer owners | Inventory APIs, services, UI, jobs, analytics, exports, SQL, integrations | Reader/writer/owner matrix | No contract plan while consumer unknown | NOT VERIFIED |
| A4 | Operations approval | Backup plan | Verify backup and isolated restore | Restore integrity and duration | No migration if restore fails | NOT VERIFIED |

### Phase B — Expand

| Step | Dependency | Preconditions | Action concept | Validation | Failure handling | Status |
|---|---|---|---|---|---|---|
| B1 | A1–A4 | Canonical name and schema approved | Add Program/Version ownership, parent keys, indexes | Compare metadata to approved blueprint | Forward repair for partial DDL | BLOCKED |
| B2 | B1 | Module mappings profiled | Nullable ownership expansion; retain legacy FK | State counts, no D, CHECK unchanged | Gate Class-less writes until consumers ready | BLOCKED |
| B3 | B1 | Publication design approved | Add target guard before retiring old guard | Prove no uniqueness gap | Keep old guard; hold second Program publish | BLOCKED |
| B4 | B1 | Product content/rubric decisions | Add only approved Lesson/criteria/resource/rubric changes | Contract/verifier review | Do not add speculative schema | PENDING APPROVAL |

### Phase C — Backfill

| Step | Dependency | Preconditions | Action concept | Validation | Failure handling | Status |
|---|---|---|---|---|---|---|
| C1 | Expand + consumer plan | Per-environment deterministic map | Map Class/Module to Program/Version only when unambiguous | All tuples match; no orphan state | Quarantine ambiguity; block contract | BLOCKED |
| C2 | C1 | Complete downstream inventory | Preserve Version/Class provenance through progress/project/review history | Active/Completed/Archived and all child rows resolve | Keep legacy refs; repair forward | BLOCKED |
| C3 | C1 | Rubric map approved | Map only semantically equivalent criteria/weights | Totals/minima/scores independently validated | Keep old Rubric immutable | BLOCKED |
| C4 | C1 | Checkpoint plan | Resumable idempotent batches | Rerun gives same coverage/counts | Resume from verified checkpoint | PENDING VALIDATION |

### Phase D — Validate

| Step | Dependency | Preconditions | Action concept | Validation | Failure handling | Status |
|---|---|---|---|---|---|---|
| D1 | C1–C4 | Read-only checks reviewed | PK/UK/FK/CHECK, tuple/nullability validation | Zero unexplained orphan/duplicate/state D | Stop and repair forward | BLOCKED |
| D2 | D1 | Full history snapshot | Validate Enrollment, progress, reflection, Quiz, Project, Submission, Rubric, Review, Certificate | Every row resolves to original Class/Version | Preserve old links until fixed | BLOCKED |
| D3 | D1 | Target guard active | Verify pair/status/one-published constraints | Concurrency rehearsal | Hold publication on mismatch | PENDING VALIDATION |
| D4 | D1 | Consumer builds available | API compatibility and resolver behavior | K-05–K-10/K-16/K-31/K-33/K-39 verified | Keep prior app path; no history rebind | NOT VERIFIED |

### Phase E — Application Transition

| Step | Dependency | Preconditions | Action concept | Validation | Failure handling | Status |
|---|---|---|---|---|---|---|
| E1 | D4 | Program identity approved | Program-aware catalog/enrollment resolver | K-08 ambiguity returns controlled 409 | Gate new writes; keep old reader | BLOCKED |
| E2 | E1 | All consumers inventoried | Dual-read/compatible writers where needed | Old/new ownership results agree | Stop write switch on mismatch | NOT VERIFIED |
| E3 | E2 | Deployment order approved | Cohort switch and monitoring | No legacy-only reader before contract | Pause rollout; remediate unknown consumer | NOT VERIFIED |

### Phase F — Contract

| Step | Dependency | Preconditions | Action concept | Validation | Failure handling | Status |
|---|---|---|---|---|---|---|
| F1 | E3 + validations | Signed no-legacy-reader/writer proof | Retire Module Class ownership; keep Version/Path FK; remove/replace CHECK before Class column | Version/Path NOT NULL, Enrollment still Class-bound | Forward repair; DDL may commit implicitly | BLOCKED |
| F2 | F1 | Replacement guard/resolver proven | Retire published_path_key | No duplicate current pair; multi-Program publish verified | Stop if target uniqueness uncertain | BLOCKED |
| F3 | F1–F2 | Contract approved | Update schema contract/verifier | Authorized target metadata/data pass | Forward fix; retain evidence | PENDING APPROVAL |

MySQL DDL can implicitly commit. Do not rely on one transaction to reverse multi-step DDL. Every statement needs pre/postconditions, partial-failure state, checkpoint, safe retry/forward repair and stop condition.

## 19. Migration Dependency Graph

```mermaid
flowchart TD
  PA[Product approvals: Program name, title, Lessons, K-15, rubric] --> SA[Canonical schema approval]
  LC[Lesson content and K-41 criteria] --> SA
  KR[K-37 rubric mapping] --> SA
  PP[published_path_key replacement design] --> SA
  EC[API and external consumer inventory] --> ED[Per-environment discovery]
  SA --> ED
  ED --> DM[Deterministic data mapping]
  DM --> CR[Target constraint and history review]
  CR --> BR[Backup and restore rehearsal]
  BR --> MA[Migration package authorization]
  MA --> MW[Migration authoring]
  MW --> MR[Migration rehearsal]
  MR --> EA[Execution authorization]
  EA --> EM[Environment migration]
  EM --> PV[Post-migration validation]
  PV --> CC[Contract cleanup]
  EC --> MW
  LC --> MR
  KR --> MR
  PP --> MR
```

Execution follows product/schema approval, mapping, consumer coverage, constraint review, backup/restore, package review and rehearsal. This graph is dependency documentation, not authorization.

## 20. Migration Readiness Scorecard

| Domain | Status | Reason / exit evidence |
|---|---|---|
| Architecture | READY FOR REVIEW | K-39 model consolidated; canonical schema review remains |
| Program identity | BLOCKED | programs vs learning_programs approval required |
| CurriculumVersion | PENDING APPROVAL | Title timing, published guard and exact model |
| Class publication | PENDING VALIDATION | Reciprocal pair/status and concurrency |
| Module ownership | READY FOR REVIEW | 4I candidate retained; mapping/consumer proof outstanding |
| Lesson content | BLOCKED | Required set/content/resources absent |
| Completion criteria | BLOCKED | K-41 rule decided, criterion payload/validators absent |
| Enrollment history | PENDING VALIDATION | Class anchoring decided; live downstream validation outstanding |
| Quiz | READY FOR REVIEW | Existing Module-level schema identified; transition history still needs validation |
| Final Project | PENDING APPROVAL | K rules consolidated; K-15 conditional, later content incomplete |
| Rubric | PENDING VALIDATION | weight_percent/history mapping to K-37 |
| Moderation | PENDING APPROVAL | One-stage table does not implement K-28/K-29 |
| Application/API | NOT VERIFIED | Existing consumers Class/Path-bound; external inventory absent |
| Data mapping | BLOCKED | No deterministic per-environment map |
| Environment discovery | NOT VERIFIED | Current Development/Staging/Production not separately verified |
| Backup and restore | NOT VERIFIED | No rehearsal |
| Migration recovery | NOT VERIFIED | No forward-repair/runbook rehearsal |

No unsupported percentage is assigned. No domain is READY for migration execution.

## 21. Remaining Decisions

| Decision | Owner | Status | Required evidence | Impact | Blocks schema finalization | Blocks authoring | Blocks execution |
|---|---|---|---|---|---|---|---|
| programs vs learning_programs | Product/architecture | PENDING APPROVAL | Reconcile Section C and K-39; choose one | Conflicting schema refs | Yes | Yes | Yes |
| Snapshot timing | Product owner/SME | PENDING APPROVAL | Draft/publication capture and immutability rule | Historical label ambiguity | Yes | Yes | Yes |
| Slug, locale, rename, redirect | Product/UX | PENDING APPROVAL | Stable URL/localization policy | Catalog/history inconsistency | Yes | Yes | Yes |
| Required/optional Lessons | Curriculum SME | NOT DECIDED | Approved value/rationale per Lesson | K-15 denominator/K-41 set unknown | Yes for content | Yes | Yes for publication |
| K-41 criteria/validators | SME + technical reviewers | PENDING VALIDATION | Evidence, types, version, failure behavior | Cannot publish required Lessons | Yes | Yes | Yes |
| Resource rights/access | Content/legal/product | NOT VERIFIED | Rights, visibility, asset and auth evidence | Unauthorized/inaccessible content | Yes for resource design | Yes | Yes |
| K-15 Project condition | Product owner/SME | PENDING APPROVAL | Explicit approve/reject separately from K-35/K-40 | Module completion ambiguity | Yes | Yes | Yes |
| K-37 historical/program rubrics | Assessment SME + DB reviewer | PENDING VALIDATION | Row profile and approved rubric semantics | Historical verdict may change | Yes | Yes | Yes |
| P02–P10 content/projects | Product/curriculum SME | NOT VERIFIED | Approved outlines/briefs/rubrics | Those Programs not publishable | No base ERD; yes per Program | Yes per Program | Yes per Program |
| published_path_key replacement | DB/architecture owner | BLOCKED | Per-env collisions, replacement guard and consumer proof | Multi-Program publication blocked or uniqueness gap | Yes | Yes | Yes |
| Environment schema/data | Environment owners | NOT VERIFIED | Independent evidence per env | Backfill may misclassify history | No logical ERD; yes migration | Yes | Yes |
| External consumers | App/ops/data owners | NOT VERIFIED | Jobs, BI, exports, SQL, integrations, clients | Contract breaks unknown consumers | No logical ERD; yes rollout | Yes | Yes |
| Backup/restore | Operations/DBA | NOT VERIFIED | Verified backup and isolated restore | Recovery failure | No logical ERD | Yes | Yes |
| Forward repair | DB/operations | NOT VERIFIED | Partial DDL checkpoints and rehearsed repair | Implicit commit leaves partial state | No logical ERD | Yes | Yes |
| Explicit authorization | Project owner | NOT AUTHORIZED | Separate Level 1/2/3 approvals | Scope exceeded | No | Yes | Yes |

P9 simulated assumptions are not promoted to approved policy. Decision Log is unchanged.

## 22. Exit Criteria and Next Sprint

| Authorization level | Required approval/evidence | Does not authorize |
|---|---|---|
| Level 1 — Schema Design Approval | Canonical name; ERD; PK/FK/unique/check/index catalog; ownership, pairing and history preservation | Migration authoring or execution |
| Level 2 — Migration Authoring Authorization | Approved schema; deterministic mapping; per-environment discovery; all consumers; dependency sequence; backup/restore and forward repair | Database execution |
| Level 3 — Migration Execution Authorization | Reviewed package; CI/isolated rehearsal; representative backup restored; environment preflight; ops owner approval; explicit execution approval | Unapproved application scope |

Level 1 does not imply Level 2 or 3. Sprint 4L is scoped to product decision preparation, read-only environment discovery preparation, consumer inventory and recovery planning; it does not begin executable migration work. Recommended order remains product approvals → schema approval → read-only environment/consumer discovery → migration-authoring authorization → package/rehearsal → execution authorization.

## 23. Scope Confirmation

- This document is the Sprint 4K blueprint; Sprint 4L preparation is a separate deliverable.
- Sprint 4K did not change source code, database, schema contract, migrations 0001–0008, seed, dependency/package/configuration, Decision Log or prior Sprint documents.
- Did not connect to Development, Staging or Production; run SQL/DDL or verifier; or create a migration.
- Did not stage, commit, reset, clean, checkout or stash. Existing modified/untracked work is preserved.
- Module remains Version-owned; Enrollment Class-anchored; Draft Version may lack Class; Published Version needs valid Class pair; historical records are not rebound.
- UNIQUE(curriculum_version_id) means max one Class per Version in every status and does not ensure a reciprocal published pair.
- Sprint 4I CHECK remains preferred for the unchanged RESTRICT/RESTRICT candidate; trigger is fallback only if actions change and CHECK compatibility no longer holds.
- K-15/K-35/K-40, Module-level Quiz, K-37 and K-42 are preserved. Product decisions, mapping, consumer inventory, recovery and execution authorization remain open.
- This blueprint is not a migration package; no implementation or execution is authorized.
