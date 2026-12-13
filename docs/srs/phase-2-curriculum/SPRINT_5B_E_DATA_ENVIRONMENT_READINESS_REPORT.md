# Sprint 5B-E — Data & Environment Readiness Report

| Field | Value |
|---|---|
| Inspection type | Static repository/code/document review only |
| Database endpoints contacted | None |
| Source changes | None |
| Data mapping/backfill | Not performed |
| Overall status | Consumer inventory **PARTIAL**; mapping **PENDING**; environments **NOT VERIFIED** |

## 1. Consumer inventory

The inventory below was collected with static source search for `career_path_id`, `careerPathId`, `class_id`, Module/Class joins, `published_path_key`, and the static course catalog. No application source was changed. The target dependency is a review inference from the approved Program → CurriculumVersion → Class and Version → Module → Lesson design. Compatibility strategies are proposed only; no cutover has been implemented or tested.

| File/consumer | Current behavior / legacy dependency | Target dependency / migration impact | Compatibility strategy | Test required | Status |
|---|---|---|---|---|---|
| `app/api/enrollments/route.js` | Input is `careerPathId`; selects active `career_paths`, published `classes`, and `modules(class_id,career_path_id)`; inserts Enrollment without attempt number and creates roadmap/progress. | Program selection and latest published Version/Class; K-06 transactional attempt allocation; preserve the historical Class anchor. | Keep endpoint legacy-compatible until explicit API transition; expand columns nullable; dual-read only after approved mapping. | Enrollment eligibility, idempotency, lock race, K-06 sequence/rollback, old-Class history. | High impact; review/implementation pending. |
| `app/api/dashboard/route.js`, `components/dashboard/dashboard-view.js` | Aggregates CareerPath assessment, Class, Module, Enrollment and progress by `career_path_id`/`class_id`. | Catalog views may need Program aggregation; learner state continues through original Class/Version. | Maintain stable response shape while mapping Program presentation; do not derive historical ownership from latest Version. | Dashboard counts across multi-Program Path and archived Version history. | High impact; query inventory pending. |
| `app/api/roadmap/route.js`, `components/roadmap/roadmap-view.js` | Resolves Enrollment → Class → CareerPath and roadmap Module via `(module_id,class_id)`. | Program/Version labels through the Enrollment's original Class; roadmap items retain historical Module IDs. | Add version-aware joins only after backfill and consumer compatibility; preserve old tuple reads during expand. | Archived Version read access; no cross-Version roadmap; old rows with nullable tuple. | High impact; pending. |
| `app/api/skill-gaps/route.js`, `components/skill-gaps/skill-gap-view.js` | Skill evidence joins completed `module_progress`, Module, Class and `path_skills` using path/class ownership. | Skill aggregation must preserve CareerPath skill domain while module evidence resolves through the original Version/Class. | Keep Path identity independent from Program; use approved Version mapping, never replace `career_path_id` globally. | Evidence across re-enrolls, multiple Programs per Path, historical Module mapping. | High impact; pending. |
| CareerPath discovery / assessment: `app/api/career-discovery/attempts/[attemptId]/complete/route.js`, `app/api/skill-assessment/**`, `app/(dashboard)/skill-assessment/page.js`, `components/skill-assessment/skill-assessment-preview.js` | Requests/results expose `careerPathId`; attempts/answers/results attach directly to `career_paths` and `path_skills`. | These remain Path-based unless a separate approved product decision changes them; Program enrollment consumes assessment prerequisites. | Keep Assessment and Program identities separate; do not rename Path IDs to Program IDs. | Assessment prerequisite selection for Program; cross-Program path eligibility. | Consumer identified; product/API mapping pending. |
| Public catalog: `app/(public)/career-paths/page.js`, `app/(public)/career-paths/[slug]/page.js`, `app/(public)/program-belajar/[slug]/page.js`, `app/page.jsx`, `lib/elearning/course-catalog.js` | Public routes use CareerPath and/or static course catalog; detail route also queries published Classes by `career_path_id`. | Public listing should resolve Program and its published Version/Class; static catalog may diverge from physical Program mapping. | Keep static catalog only as presentation source until an approved catalog/API handoff; do not equate slug/name with identity. | Listing/detail consistency, multiple Programs under one Path, published-pair eligibility. | High impact; pending. |
| Enrollment actions: `components/career-paths/start-learning-demo.js`, `components/learning/free-course-enrollment-action.js` | POST legacy `careerPathId` to Enrollment endpoint. | Program selection input and version/class resolution will be needed for the new domain. | Keep old route contract during a separately approved compatibility release; don't activate new enrollment now. | User selection, wrong-Program active enrollment, assessment gate, migration transition. | High impact; pending. |
| Learning UI: `app/(dashboard)/learning/page.js`, `components/learning/learning-view.js` | Consumes existing module/material/progress API and identifiers. | Lesson and LessonProgress access through Enrollment's immutable Version. | Do not expose Lesson unlock/completion until K-41 approval and validator tests. | Ownership, access, sequential unlock, archive/history behavior. | Blocked by K-41. |
| Admin and Mentor pages: `app/admin/page.js`, `app/mentor/page.js` | Pages exist; static search did not establish direct `published_path_key` or full target ownership queries. | Moderation, authoring, reviewer and publication workflows may depend on Class/Version lifecycle. | Review page/server-action/API dependencies before contract; maintain moderation and author/reviewer separation. | RBAC, publish pair atomicity, class owner and reviewer workflows. | Partial; manual workflow inventory required. |
| Submission / certificate pages: `app/(dashboard)/submissions/page.js`, `app/(dashboard)/certificates/page.js` | UI surfaces existing transaction/history state; static matches do not prove complete backend consumers. | Preserve original Enrollment/Class/Module/Project and certificate snapshots; K-42 attempts stay BIGINT. | Keep all history tables and IDs; no rebind or delete. | Attempt/review/certificate history across rollover and archive. | Partial; backend consumer trace pending. |
| `published_path_key` | Static search found the live generated column only in migration `0003` and the legacy schema contract; no current app/lib/component source reference was found by the search. | Replacement by K-32/K-39 pair has service/resolver/consumer dependencies beyond direct column references. | Retain until full SQL/external consumer inventory, conflict preflight and replacement guard evidence. | Legacy writer/resolver and publication contention tests. | Direct app references not found; removal still blocked. |

Static search is not a complete external-consumer inventory. It cannot reveal scheduled jobs outside the repository, manual SQL, integrations, deployment scripts not present here, or runtime dynamic SQL. Admin/Mentor backend paths need a separate trace. No route/query test was run.

## 2. Data mapping plan

No data was read and no mapping rows were created. Any join below is a future validation design, not an approved match rule. Names, titles, slugs, or positions alone are not identity proof.

| Mapping | Source key → target key | Join/cardinality expectation | Missing / duplicate / NULL / conflict handling | Future validation (read-only after approval) | Rollback/recovery |
|---|---|---|---|---|---|
| CareerPath → Program | `career_paths.id` → explicit `programs.id` mapping | K-02 has multiple Programs per Path; target is 1 Path : N Programs. No identity mapping table/manifest found. | Missing explicit mapping is quarantined; multiple target Programs per Path are valid; duplicate Program identity or Path mismatch blocks. No ID reuse by assumption. | Compare mapping manifest counts by Path; ensure each target Program has one valid Path FK and no duplicate business identity under approved key. | Do not delete Path rows; remove only an unapplied draft mapping. For applied references use reviewed forward repair, not ID reassignment. |
| Program → CurriculumVersion | `programs.id` → `(curriculum_versions.program_id,version_no)` | One Program : many immutable Versions; version number unique within Program. New IDs require an explicit version seed plan. | Missing Program blocks Version; duplicate `(program_id,version_no)` blocks; no title-based matching. | Verify every Version has one Program/Path tuple, unique sequence, and at most one PUBLISHED row per Program (K-32). | Preserve immutable Versions and references; forward-fix only after publish/history review. |
| CurriculumVersion → Class | Legacy `classes.id` plus approved mapping manifest → `classes.curriculum_version_id` | At most one Class per Version in every status (K-39); Draft Version may have zero Class; Published pair requires exactly one valid Published Class. | Unmapped Class remains legacy; duplicate Version mapping blocks; mismatched Path blocks; NULL Version accepted only as approved legacy state. | Count duplicate non-NULL `curriculum_version_id`; verify paired Path and publication status in a single snapshot. | Retain `class_id`, Path FKs and `published_path_key`; do not reassign a Class after learner history is attached. |
| Class/Version → Module | Legacy `modules(class_id,career_path_id)` → `modules(curriculum_version_id,career_path_id)` | A Class has many Modules; each mapped Module has one Version/Path. Transitional State A (legacy class only) needs approved unmapped status. | Missing parent or tuple mismatch blocks mapping; NULL Version is not proof of a match; repeated primary skill is allowed after old active-skill uniqueness handoff. | Join Module to its original Class then to explicit Class-Version mapping; detect missing, duplicate, cross-Path and orphan rows. | Keep Class ownership until every reader/history consumer is migrated; forward map only. |
| Module → Lesson | Existing `modules.id` → new `lessons.module_id` plus approved content key | Module 1:N Lessons; no authoritative lesson row mapping was found in current physical schema. | Missing content specification remains pending; no position/title inference; K-41 requiredness/criteria are deferred. | Compare approved content manifest against Module and Lesson counts/order; validate ownership FK. | Keep Modules unchanged; no deletion of legacy content. |
| Materials/File → LessonResource | `materials.id`,`file_id` → explicit `lesson_resources` reference | No automatic Material=LessonResource identity; relationship depends on approved resource type/rights/access mapping. | Missing rights or source File blocks; duplicate links reviewed; external URLs and protected files need policy. | Validate every resource against approved source manifest and File parent; validate no unauthorized or orphan references. | Retain Materials and Files; don't move or delete source assets. |
| Enrollment / attempts | `enrollments.id`, `(user_id,class_id)` → same historical row plus `attempt_no` | Keep Enrollment and Class IDs. Existing unique pair means one existing row per pair if actual schema matches contract; attempt 1 is only a candidate after live preflight proves this. | Rows with duplicate pair, missing User/Class, or unsupported state block; zero invalid; NULL is expand-only. | Profile duplicate pair, missing parents, status, then validate positive unique attempts and one global active per User. | Preserve old active guard and pair key until replacement is deployed; rollback app release/forward-fix, never rebind history. |
| K-09 archive metadata | Existing `ARCHIVED` Enrollment → `archived_at/by/reason` | Existing target columns are absent from `0001`–`0008`; no source actor/reason provenance established. | Do not invent values. If authoritative audit source is absent, keep constraint installation blocked pending owner remediation policy. Non-ARCHIVED rows remain all NULL. | Profile statuses and source archive/audit records; validate source actor exists and reason meets 1–500 after trim. | No synthetic actor/reason; preserve history; apply only a reviewed remediation or leave rollout blocked. |
| Progress, quiz, project, review, certificate, survey | Existing PKs and composite owner tuples → unchanged historical row plus new explicit Version tuple where approved | Keep original Enrollment/Class/Module chain; child cardinalities remain governed by existing keys. | Any nullable composite component means FK bypass; do not infer Version from current/latest publication. Conflicting tuple quarantined. | Compare tuple joins against explicit Class/Module maps and verify zero unexpected orphan/mismatch rows. | Keep source identifiers and all rows; repair forward after mapping evidence. |
| K-32 / K-39 conflicts | Program-Version and Version-Class maps | At most one published Version/Program (K-32); at most one Class/Version across statuses (K-39). | Duplicate candidates stop rollout; do not delete or merge Classes/Versions. | Group approved maps by Program/status and Version; list every conflict for owner disposition. | Keep legacy `published_path_key`; no contract phase before uniqueness replacement is proved. |

Future validation should be a read-only snapshot using explicit IDs/mapping manifest, with separate counts for missing parent, duplicate target, NULL owner tuple, cross-Path mismatch, and history mismatch. Query text must be reviewed against the actual schema before use. It was not generated or run against any database in this sprint.

## 3. Environment readiness

Only repository/static sources were checked. The contract requires MySQL 8.4.3; that is not evidence of a current environment version. The current local database settings are read from process/environment by the connector; no endpoint values or secrets were inspected.

| Environment | Endpoint identity/version/ledger | Data/schema profile | Access status | Next action |
|---|---|---|---|---|
| Development | **NOT VERIFIED**; no host/port/schema proof collected in this task | **NOT VERIFIED**; prior Sprint 5A/B reports are point-in-time snapshots, not current state | `NOT_AUTHORIZED` for endpoint contact under this sprint | Obtain separate owner authorization and safe read-only endpoint identity procedure. |
| Staging | **NOT VERIFIED** | **NOT VERIFIED** | `NOT_AUTHORIZED` | Separate explicit authorization required. |
| Production | **NOT VERIFIED** | **NOT VERIFIED** | `NOT_AUTHORIZED` | Separate explicit authorization and approved maintenance/recovery plan required. |

Static preparation is `READY_TO_INSPECT`: checklist, schema-drift categories, migration-ledger identity, mapping conflict queries, and consumer list are specified. Environment inspection itself was not done. No database verifier, migration status, or test helper was run.

## 4. Backup and restore readiness

Repository review found the documented need for backup/restore and migration recovery, but no approved external encrypted destination, retention policy, recovery owner, isolated restore target, collision proof, or current backup size/source evidence. The existing `tests/db/helpers.js` calls `db/reset-local.js`; that script drops and recreates a database ending `_dev` or `_test`, and is destructive. Migration integration tests create/reset `bakatkita_guard_test` and execute DDL. None was run.

| Requirement | Status | Evidence / next requirement |
|---|---|---|
| Backup method | `READY_TO_PLAN`; exact tool/flags not approved | Candidate logical InnoDB dump with a consistent snapshot; include required routines/triggers/events only after inventory. Confirm all database objects and restore semantics before choosing tool. |
| Encrypted destination | `NOT VERIFIED` | Project Owner/Security must approve external location, encryption/key custody, access controls, retention and deletion policy. No path selected. |
| Restore target | `NOT VERIFIED` | Obtain a separately named isolated target; confirm no collision and destructive permission; never use application/dev/stage/prod targets. |
| Capacity | `NOT VERIFIED` | Need approved source size/profile and destination free capacity plus dump, encryption, temporary and restore headroom. No dump size was collected. |
| Restore validation | `NOT AUTHORIZED` | Require checksum, schema/ledger comparison, row-count/sample validation, data handling controls, and cleanup evidence. No restore performed. |
| Recovery owner/approval | `NOT VERIFIED` | Name responsible owner and approver before any backup/restore operation. |

Command shape for later review only (placeholders deliberately unresolved; **not run**):

```text
mysqldump --defaults-extra-file=<protected-client-config> --host=<approved-host> --port=<approved-port> --single-transaction --routines --triggers --events --hex-blob --databases <approved-database> | <approved-encryption-tool-and-recipient> > <approved-external-encrypted-destination>
```

Do not copy credentials into shell history or repository. Restore command must target the separately approved isolated schema and decrypt through the approved key process. The exact command must be reviewed for object grants, DEFINERs, routines/events, encryption, and restore collision controls. No backup/restore was executed.

## 5. K-41 and feature boundary

No Lesson requiredness, criteria vocabulary, evidence payload, validator, Program 01 completion criteria, or Program 02–10 content was inferred. Publication, new-domain learner enrollment, Lesson unlock/completion and dependent Final Project eligibility stay disabled pending owner approval and tested server validation. K-15 module completion, K-35 submission Gate A, and K-40 Program completion remain distinct.

## 6. Status

- Consumer inventory: **PARTIAL / READY FOR REVIEW**; static direct references found, external/dynamic/admin/mentor traces remain.
- Data mapping: **PENDING**; mapping manifest, data profile, and owner dispositions absent.
- Development/Staging/Production: **NOT VERIFIED / NOT AUTHORIZED** for endpoint access.
- Backup/restore: **NOT VERIFIED / NOT AUTHORIZED**.
- Database and source data: **NOT ACCESSED**.
