# Program Domain FK and Index Catalog

**Scope:** planned target catalog reconciled to immutable migrations 0001–0008, Decisions K-01–K-42, Sprint 5A, and Sprint 5B-B1/C. This catalog is design evidence only. New tables and constraints are not installed, and no live metadata was queried.

## Conventions and type status

All new ownership edges use `RESTRICT` / `RESTRICT` by the established migration convention. Existing migration edges below retain their exact actions. Legacy IDs are `BIGINT UNSIGNED`; existing tuple columns have matching signedness in their source migrations. Proposed new FK child IDs are **expected** to be `BIGINT UNSIGNED` to match parent IDs, but remain `PENDING_TECHNICAL_REVIEW` where the new field dictionary is not approved. Do not infer column definitions from this expectation.

For every composite FK, column order is material. InnoDB does not validate a composite FK if any child tuple field is NULL. Nullable transitional fields therefore represent an approved legacy state only; they are not proof of tuple matching. New history writes must carry a complete original Enrollment/Class/Version/Module/Lesson tuple.

## New Program and delivery ownership relationships

| FK name / status | Child ordered tuple | Parent ordered tuple / exact key | Child supporting index | Actions | Nullability and historical rule |
|---|---|---|---|---|---|
| `fk_programs_career_path` / DESIGNED | `programs(career_path_id)` | `career_paths(id)` PRIMARY | `(career_path_id)`; can be a prefix of a reviewed catalog index | RESTRICT / RESTRICT | Required on Program. Child type expected BIGINT UNSIGNED; final field dictionary pending. |
| `fk_program_skills_program_path` / DESIGNED | `program_skills(program_id,career_path_id)` | `programs(id,career_path_id)` UNIQUE | `(program_id,career_path_id)` | RESTRICT / RESTRICT | Both required; prevents ProgramSkill crossing Path. |
| `fk_program_skills_path_skill` / DESIGNED | `program_skills(career_path_id,skill_id)` | `path_skills(career_path_id,skill_id)` PRIMARY | `(career_path_id,skill_id)` | RESTRICT / RESTRICT | Both required; ProgramSkill remains separate from assessment prerequisites. |
| `fk_curriculum_versions_program_path` / DESIGNED | `curriculum_versions(program_id,career_path_id)` | `programs(id,career_path_id)` UNIQUE | `(program_id,career_path_id)` | RESTRICT / RESTRICT | Required on Version; Program is canonical physical table `programs`. |
| `fk_curriculum_versions_career_path` / DESIGNED | `curriculum_versions(career_path_id)` | `career_paths(id)` PRIMARY | Covered by leading column of `(program_id,career_path_id)`? **No**; this tuple starts with Program. Explicit `(career_path_id)` required if this independent FK remains. | RESTRICT / RESTRICT | Independent Path identity is retained by B1 design. Both Path FK and Program/Path FK must agree; service checks are still required. |
| `fk_classes_curriculum_version_path` / DESIGNED | `classes(curriculum_version_id,career_path_id)` | `curriculum_versions(id,career_path_id)` UNIQUE | `(curriculum_version_id,career_path_id)` | RESTRICT / RESTRICT | Version ID NULL only for approved legacy Class during EXPAND; new Class writes require a Version. K-39 separately requires UNIQUE `curriculum_version_id` across all statuses. |
| `fk_modules_curriculum_version_path` / DESIGNED | `modules(curriculum_version_id,career_path_id)` | `curriculum_versions(id,career_path_id)` UNIQUE | `(curriculum_version_id,career_path_id)` | RESTRICT / RESTRICT | Version NULL only for approved unmapped legacy rows. The owner-presence CHECK and service eligibility apply independently. |
| `fk_modules_class_version_path` / DESIGNED | `modules(class_id,curriculum_version_id,career_path_id)` | `classes(id,curriculum_version_id,career_path_id)` exact UNIQUE | `(class_id,curriculum_version_id,career_path_id)` | RESTRICT / RESTRICT | Applies to fully mapped Modules. Candidate Class triple key is additionally required; Class ID and Version ID must be populated. |
| Existing `fk_modules_1` | `modules(class_id,career_path_id)` | `classes(id,career_path_id)` UNIQUE | Existing `(class_id,career_path_id)` | RESTRICT / RESTRICT | Retain during legacy transition. Existing `class_id` remains nullable only after reviewed expand; legacy rows are not rebound. |
| Existing `fk_modules_2` | `modules(career_path_id,primary_skill_id)` | `path_skills(career_path_id,skill_id)` PRIMARY | Existing `(career_path_id,primary_skill_id)` | RESTRICT / RESTRICT | Required; multiple Modules may use the same primary skill per K-39. Remove the old active-skill uniqueness guard only after legacy writers stop. |
| `fk_lessons_module` / DESIGNED | `lessons(module_id)` | `modules(id)` PRIMARY | `lessons(module_id,position)` UNIQUE is a prefix if approved | RESTRICT / RESTRICT | Module ownership is supported; child type and full Lesson fields remain pending. |
| `fk_lessons_module_pair` / PENDING | `lessons(module_id,curriculum_version_id)` | No approved exact candidate parent key for Modules was approved in the current sources | Must be an exact ordered index | RESTRICT / RESTRICT | Do not author until Module's `(id,curriculum_version_id)` parent key and Lesson fields are reviewed. |
| `fk_lesson_resources_lesson` / DESIGNED | `lesson_resources(lesson_id,module_id)` | `lessons(id,module_id)` UNIQUE | `(lesson_id,module_id)` | RESTRICT / RESTRICT | Lesson+Module tuple preserves same-parent ownership. New field types pending. |
| `fk_lesson_resources_file` / PENDING | `lesson_resources(file_id)` | `files(id)` PRIMARY | `(file_id)` | RESTRICT / RESTRICT | `file_id` is nullable for non-file forms per B1, but resource kinds/rights/access policy and exact nullability remain unresolved. |

`program_skills` and `curriculum_versions` parent keys are candidate designs from Sprint 5A, not verified physical keys. Class K-39 UNIQUE Version and K-32 generated unique Program guard remain distinct. There is no direct Program FK on Class or Module: Program identity is derived through Version.

### Class and Module transition states

| State | Class `curriculum_version_id` | Module `(class_id,curriculum_version_id,career_path_id)` | Database-enforced rule | Service-enforced eligibility |
|---|---|---|---|---|
| Approved unmapped legacy Class/Module | Class NULL | `(NOT NULL,NULL,NOT NULL)` | Existing Module Class/Path FK applies; Version tuples bypass on NULL. Transitional Module owner CHECK passes because `class_id` is populated. | Accept only pre-existing allow-listed rows; prohibit new writes in this state. |
| Mapped non-published Class/Module | Class NOT NULL | `(NOT NULL,NOT NULL,NOT NULL)` | Class/Version/Path FK, independent Version/Path FK, legacy Class/Path FK and mapped triple FK validate populated tuples; K-39 limits Class per Version. | Version/Class statuses and moderation must be eligible; no learner publication/access from tuple validity alone. |
| Draft CurriculumVersion Module without Class | No Class row required | `(NULL,NOT NULL,NOT NULL)` | Independent Version/Path FK applies; Class-related composite FKs bypass NULL. `CHECK (class_id IS NOT NULL OR curriculum_version_id IS NOT NULL)` passes. | Only approved draft workflow; no learner access/publication. |
| Published Version/Class/Module pair | Class NOT NULL | `(NOT NULL,NOT NULL,NOT NULL)` | Populated composite tuples must match; K-32 and K-39 uniqueness are separate. | Transaction validates matching PUBLISHED statuses, moderation, K-41 criteria and atomic pair transition. |
| Final Version-owned Module | Class reference retired from Module | Version and Path NOT NULL | Final Version/Path FK and NOT NULL ownership; remove/replace transitional owner CHECK that mentions `class_id`. | Only after every dependent reader/writer/history relationship is moved. |
| Invalid ownerless Module | Class NULL | `(NULL,NULL,NOT NULL)` | Must fail transitional owner-presence CHECK; FKs alone bypass because composite child fields contain NULL. | Always reject. |

The owner-presence expression is `class_id IS NOT NULL OR curriculum_version_id IS NOT NULL`. The project’s isolated MySQL 8.4.3 report validates this CHECK with the tested RESTRICT owner-FK topology; that result is specific to the Module test and does not verify the separate K-06/K-09 constraints. The CHECK guarantees owner presence only; FKs guarantee matching populated tuples; services enforce allow-listed transition state, publication and access. The final contract removes or replaces the transitional CHECK after the Class column is retired and Version ownership is NOT NULL.

## Enrollment and historical ownership relationships

| FK name / source | Child ordered tuple | Parent ordered tuple / exact key | Child support index | Actions | Nullability / historical rule |
|---|---|---|---|---|---|
| `fk_enrollments_1` existing | `enrollments(user_id)` | `users(id)` PRIMARY | Existing UNIQUE `(user_id,class_id)` begins with user | RESTRICT / RESTRICT | NOT NULL; participant identity remains. |
| `fk_enrollments_2` existing | `enrollments(class_id)` | `classes(id)` PRIMARY | Explicit/engine child support `(class_id)` required; current legacy pair key begins with user, not Class | RESTRICT / RESTRICT | NOT NULL; Enrollment remains anchored to the original Class and never rebinds to latest Version. |
| `fk_enrollments_archived_by` candidate | `enrollments(archived_by)` | `users(id)` PRIMARY | `idx_enrollments_archived_by(archived_by)` | RESTRICT / RESTRICT | Nullable. Do not add until archived-row preflight/remediation; no inferred actors. |
| `fk_roadmaps_1` existing | `roadmaps(enrollment_id,class_id)` | `enrollments(id,class_id)` UNIQUE `uq_enrollments_2` | Existing `(enrollment_id,class_id)` | RESTRICT / RESTRICT | Both required; provenance stays on original Enrollment/Class. |
| `fk_roadmaps_2` existing | `roadmaps(assessment_attempt_id)` | `skill_assessment_attempts(id)` PRIMARY | Existing child FK index | RESTRICT / RESTRICT | Nullable when assessment is skipped; Discovery remains optional. |
| `fk_roadmap_items_1` existing | `(roadmap_id,class_id)` | `roadmaps(id,class_id)` UNIQUE `uq_roadmaps_1` | Existing `(roadmap_id,class_id)` | RESTRICT / RESTRICT | Both required. |
| `fk_roadmap_items_2` existing | `(module_id,class_id)` | `modules(id,class_id)` UNIQUE `uq_modules_1` | Existing `(module_id,class_id)` | RESTRICT / RESTRICT | Both required; retain for legacy Class history. |
| `fk_module_progress_1` existing | `(enrollment_id,class_id)` | `enrollments(id,class_id)` UNIQUE `uq_enrollments_2` | Existing tuple index | RESTRICT / RESTRICT | Both required; original Enrollment/Class history retained. |
| `fk_module_progress_2` existing | `(module_id,class_id)` | `modules(id,class_id)` UNIQUE `uq_modules_1` | Existing tuple index | RESTRICT / RESTRICT | Keep through compatibility phase. |
| `fk_module_progress_class_version` proposed | `(class_id,curriculum_version_id)` | `classes(id,curriculum_version_id)` exact UNIQUE | Same ordered child tuple | RESTRICT / RESTRICT | Nullable during legacy transition only; never infer Version from latest publication. |
| `fk_module_progress_module_version` proposed | `(module_id,curriculum_version_id)` | `modules(id,curriculum_version_id)` exact UNIQUE | Same ordered child tuple | RESTRICT / RESTRICT | Nullable only for approved old rows; both parent tuples need exact UNIQUE candidate keys. |
| `fk_lesson_progress_enrollment_class` proposed | `(enrollment_id,class_id)` | `enrollments(id,class_id)` UNIQUE `uq_enrollments_2` | Same tuple | RESTRICT / RESTRICT | New rows fully populated; points to original Enrollment/Class. |
| `fk_lesson_progress_class_version` proposed | `(class_id,curriculum_version_id)` | `classes(id,curriculum_version_id)` exact UNIQUE | Same tuple | RESTRICT / RESTRICT | Both required for new LessonProgress. |
| `fk_lesson_progress_module_version` proposed | `(module_id,curriculum_version_id)` | `modules(id,curriculum_version_id)` exact UNIQUE | Same tuple | RESTRICT / RESTRICT | Both required; module belongs to enrolled Version. |
| `fk_lesson_progress_lesson_module` proposed | `(lesson_id,module_id)` | `lessons(id,module_id)` UNIQUE | Same tuple | RESTRICT / RESTRICT | Both required; Lesson must belong to same Module. |
| `lesson_reflections` corresponding four edges | Same ordered tuples as LessonProgress above | Same exact parent keys | One ordered supporting index per FK | RESTRICT / RESTRICT | Reflection retains historical Enrollment/Class/Version/Module/Lesson; independent of a progress row. Exact constraint names must be assigned at authoring after field review. |

### Existing Quiz, Project, Review, and Completion edges

The following existing migration relationships are retained unchanged. All listed legacy IDs match signedness with their parent definitions in migrations 0001–0008. Unless noted nullable, FK fields are NOT NULL. Existing child support indexes are the exact tuples shown or their leading prefix in the declared UNIQUE key.

| Existing FK(s) | Child → parent ordered tuple | Exact parent key | Actions and history rule |
|---|---|---|---|
| `fk_quizzes_1` | `quizzes(module_id)` → `modules(id)` | Module PRIMARY | RESTRICT / RESTRICT; Quiz stays Module-level. |
| `fk_quiz_questions_1` | `quiz_questions(quiz_id)` → `quizzes(id)` | Quiz PRIMARY | RESTRICT / RESTRICT. |
| `fk_quiz_question_options_1` | `quiz_question_options(quiz_question_id)` → `quiz_questions(id)` | Question PRIMARY | RESTRICT / RESTRICT. |
| `fk_quiz_attempts_1` | `(module_progress_id,module_id)` → `module_progress(id,module_id)` | UNIQUE `uq_module_progress_2` | RESTRICT / RESTRICT; attempt stays on historical progress. |
| `fk_quiz_attempts_2` | `(quiz_id,module_id)` → `quizzes(id,module_id)` | UNIQUE `uq_quizzes_2` | RESTRICT / RESTRICT. |
| `fk_quiz_attempt_answers_1` | `(attempt_id,quiz_id)` → `quiz_attempts(id,quiz_id)` | UNIQUE `uq_quiz_attempts_1` | RESTRICT / RESTRICT. |
| `fk_quiz_attempt_answers_2` | `(quiz_id,quiz_question_id)` → `quiz_questions(quiz_id,id)` | UNIQUE `uq_quiz_questions_1` | RESTRICT / RESTRICT. |
| `fk_quiz_attempt_answers_3` | `(quiz_question_id,selected_option_id)` → `quiz_question_options(quiz_question_id,id)` | UNIQUE `uq_quiz_question_options_1` | RESTRICT / RESTRICT; selected_option_id NULL means unanswered and bypasses this tuple only. |
| `fk_projects_1` | `projects(module_id)` → `modules(id)` | Module PRIMARY | RESTRICT / RESTRICT; project remains attached to its original Module. |
| `fk_project_progress_1` | `(module_progress_id,module_id)` → `module_progress(id,module_id)` | Existing UNIQUE | RESTRICT / RESTRICT. |
| `fk_project_progress_2` | `(project_id,module_id)` → `projects(id,module_id)` | Existing UNIQUE `uq_projects_2` | RESTRICT / RESTRICT. |
| `fk_submissions_1` | `(project_progress_id,project_id)` → `project_progress(id,project_id)` | Existing UNIQUE `uq_project_progress_2` | RESTRICT / RESTRICT; retain historical attempt. |
| `fk_submissions_2` | `(rubric_id,project_id)` → `rubrics(id,project_id)` | Existing exact UNIQUE | RESTRICT / RESTRICT; preserve rubric snapshot. |
| `fk_submissions_3` | `submissions(file_id)` → `files(id)` | File PRIMARY | RESTRICT / RESTRICT; nullable for link-only artifact per K-38. |
| `fk_review_assignments_1/2/3` | Submission, MentorProfile, optional assigned_by User | Corresponding PRIMARY keys | RESTRICT / RESTRICT; assigned_by nullable for automatic assignment. |
| `fk_reviews_1/2/3` | Submission/Rubric; assignment/submission/reviewer; optional superseded_by actor | Exact existing composite UNIQUE keys and User PRIMARY | RESTRICT / RESTRICT; reviewer remains assigned mentor; actor nullable where lifecycle permits. |
| `fk_review_scores_1/2` | Review/Rubric and Rubric/Criterion tuples | Exact existing composite UNIQUE keys | RESTRICT / RESTRICT; score remains within rubric snapshot. |
| `fk_rubrics_1/2`, `fk_rubric_criteria_1` | Project, creator User, parent Rubric | Corresponding PRIMARY keys | RESTRICT / RESTRICT. |
| `fk_certificates_1/2/3` | Enrollment; optional revoker; `(replaced_by_id,enrollment_id,replaced_by_version)` self-reference | Enrollment/User PRIMARY; certificate UNIQUE `(id,enrollment_id,version_no)` | RESTRICT / RESTRICT; retain certificate chain/history. |
| `fk_satisfaction_surveys_1` | `satisfaction_surveys(enrollment_id)` → `enrollments(id)` | Enrollment PRIMARY | RESTRICT / RESTRICT; remains attached to original Enrollment. |

Exact source names, ordered FK tuples, parent candidate keys, and table definitions are in migrations 0003–0006; all FKs in the named domains were inspected. Do not redirect historical rows to the latest Version.

## Enrollment physical constraints

| Invariant | Target definition | Supporting key | Nullable transition and cutover |
|---|---|---|---|
| K-06 attempt | `attempt_no INT UNSIGNED`, target final NOT NULL, no default; CHECK `attempt_no > 0` (`chk_enrollments_attempt_positive`) | UNIQUE `(user_id,class_id,attempt_no)` (`uq_enrollments_user_class_attempt`) | EXPAND column stays NULL. MySQL 8.4 permits CHECK result UNKNOWN for NULL ([manual](https://dev.mysql.com/doc/refman/8.4/en/create-table-check-constraints.html)); exact DDL test is still required. Triple UNIQUE replaces old pair UNIQUE only in a coordinated contract cutover; keeping both yields an old-pair restriction and blocks re-enrollment. Do not backfill without approved deterministic plan. |
| K-05 active-global guard | Preserve generated `active_user_key` and UNIQUE `uqg_enrollments_1` | Existing generated unique | Separate from K-06 attempt key; remains active throughout. |
| K-09 archive actor | `archived_by BIGINT UNSIGNED NULL` → `users(id)`; FK `fk_enrollments_archived_by`, RESTRICT / RESTRICT | `idx_enrollments_archived_by(archived_by)` | Keep nullable. Withhold FK until archived-row/profile review and remediation; newly added nullable column is not evidence that legacy data is complete. |
| K-09 metadata | `archived_at DATETIME NULL`, no default; `archive_reason VARCHAR(500) NULL`, no default; conditional CHECK `chk_enrollments_archive_metadata` | No standalone archive_reason index | Withhold CHECK until ARCHIVED rows and non-ARCHIVED metadata are profiled and remediated. Service must trim and enforce 1–500 chars, actor authorization, identity, lifecycle, UTC write and atomic update. |

## Ordinary index catalog (not FK-supporting or UNIQUE keys)

Only actual repository queries are used as evidence. Names below are candidate designs, not assertions about installed index inventory. Cardinality/selectivity has not been measured, and query-plan tests against authorized disposable data remain a blocker.

| Table | Candidate name and ordered columns | Purpose / consumer evidence | Overlap check | Status |
|---|---|---|---|---|
| `classes` | `idx_classes_path_status(career_path_id,status)` | Path and publication filtering in `app/api/enrollments/route.js:42`, `app/api/dashboard/route.js:70`, and `app/(public)/program-belajar/[slug]/page.js:40`. | Not an exact duplicate of the FK-only `(career_path_id)` prefix; this composite may also support the Path FK. Inspect live auto-index before adding. | DESIGNED / PENDING cardinality and EXPLAIN evidence. |
| `modules` | `idx_modules_class_active_position(class_id,is_active,position)` | Enrollment module list uses class, active filter and ordered position/id in `app/api/enrollments/route.js:78`; dashboard aggregates by module/class in `app/api/dashboard/route.js:71`. InnoDB's implicit primary-key suffix may cover the `id` tie-break without explicitly repeating it. | Existing tuple FK index `(class_id,career_path_id)` does not cover the filter/order tuple. Verify actual index layout and query plan before adding. | CANDIDATE / PENDING. |
| `roadmaps` | No new ordinary index proposed | Existing active roadmap lookup filters `(enrollment_id,status)` in enrollment and roadmap APIs. Inspect existing `uqg_roadmaps_1` generated active enrollment guard and migration indexes first; no duplicate ordinary index is justified from source alone. | Existing generated unique key is a distinct guard; its query usability must be confirmed against actual metadata. | PENDING query-plan evidence. |
| `roadmap_items` | No new ordinary index proposed | Query filters by `roadmap_id` and orders `position` in `app/api/roadmap/route.js:42`; existing `UNIQUE(roadmap_id,position)` already covers this prefix/order. | No duplicate proposed. | Existing key appears sufficient by ordered prefix; live plan NOT VERIFIED. |
| `materials` | No new ordinary index proposed | Query filters `module_id` and orders `(position,id)` in `app/api/roadmap/route.js:45`; review existing indexes before adding. | Existing FK index may be only module_id, so composite benefit is plausible but not proven. | PENDING query-plan evidence. |
| `enrollments`, progress/history, quiz/project/review/certificate tables | No ordinary additions catalogued | Existing APIs use these entities, but the present audit did not establish all list/filter/order access patterns or live duplicate indexes. | Preserve current migration indexes and add only from traced query/EXPLAIN evidence. | PENDING_CONSUMER_EVIDENCE / NOT VERIFIED. |

FK child-support indexes and candidate parent UNIQUE keys are documented in the matrices above, not counted as ordinary indexes. Do not add an index solely because a column exists.

## K-32 / K-39 separate uniqueness

| Decision | Independent guard | Scope | Status |
|---|---|---|---|
| K-32 | STORED nullable `curriculum_versions.published_program_id = IF(status='PUBLISHED',program_id,NULL)` plus UNIQUE | At most one PUBLISHED Version per Program | DESIGNED; generated type/name, exact DDL and MySQL behavior NOT VERIFIED. |
| K-39 | UNIQUE `classes.curriculum_version_id` | At most one Class per Version in every status | DECIDED/DESIGNED; duplicate preflight and MySQL behavior NOT VERIFIED. |

Neither key substitutes for the other. No second generated “published Class per Version” key is needed. Keep legacy `published_path_key` until replacement guards, duplicate preflights and consumer handoff are verified.

## Schema verifier contract

The read-only verifier must compare ordered FK child/parent tuples, exact full parent PRIMARY/UNIQUE key, ordered visible child index with no prefixes, RESTRICT/RESTRICT, exact signedness/type, required nullability, generated expression/storage, enforced CHECK expression, trigger inventory, expected migration ledger and duplicate physical index definitions (including index method and ASC/DESC direction). `compareTargetSnapshot` compares only caller-supplied fixtures or explicit metadata snapshots and must never present a fixture as a live installed schema. See the Sprint 5B-F report for test coverage and limitations.

## Sprint 5B-G reconciliation

See [SPRINT_5B_G_FK_INDEX_AND_MAPPING_REVIEW.md](SPRINT_5B_G_FK_INDEX_AND_MAPPING_REVIEW.md) for the cross-domain relationship audit, NULL-bypass caveat, exact parent-key gaps, signedness closure, consumer handoff and static mapping plan. The supplemental audit confirms that all Program Domain candidate parent keys remain design proposals, not installed keys; mappings remain PENDING, and ordinary performance indexes remain unproven without EXPLAIN/cardinality evidence. The companion [SPRINT_5B_G_PROGRAM_DOMAIN_FIELD_CLOSURE.md](SPRINT_5B_G_PROGRAM_DOMAIN_FIELD_CLOSURE.md) records which column-level decisions remain incomplete. K-32 and K-39 remain separate invariants.

Sprint 5B-H adds a decision-gated status register and expanded future mapping validation procedures in [SPRINT_5B_H_FK_INDEX_MAPPING_CLOSURE.md](SPRINT_5B_H_FK_INDEX_MAPPING_CLOSURE.md). No proposed parent key is represented as installed, and no mapping result is claimed.

## Sprint 5B-I owner ratification — 2026-11-22

PO-H01–PO-H10 are DECIDED in [Decision Log §J](DECISION_LOG.md). They close domain policy but do not install or fully specify physical keys. Consequently, the FK/index matrices above remain design candidates pending exact ordered parent keys, child support indexes, nullability, signedness and MySQL validation.

- Program slug uniqueness is global and lowercase URL-safe by policy; exact SQL collation, length and unique index remain technical review.
- Version number is positive `INT UNSIGNED`, unique per Program, and allocated under a Program-row lock. This is independent from K-06 `INT UNSIGNED` attempts and K-42 `BIGINT UNSIGNED` project attempts.
- Version/Class publication is atomic; prior Version archival occurs in the same transaction. Class status remains independent and old Classes are not automatically archived. K-32 and K-39 remain distinct guards.
- Lesson ID is stable `BIGINT UNSIGNED`; Lesson is Module-owned with positive unique position. Progress preserves Enrollment/Class/Version/Module/Lesson provenance. Reflection reaffirms K-13; exact physical tuples and candidate keys still need closure.
- Resource policy chooses one File or HTTP/HTTPS locator, but only File has an FK; URLs have no relational parent. Checks and exact File FK/index require physical design.
- PO-H10 mapping governance is DECIDED; no source rows were mapped or inspected. Row-level mapping and preflight remain PENDING, and migration remains NOT AUTHORIZED.

The target contract remains partial and MySQL behavior NOT VERIFIED. This ratification does not make any candidate key installed or any index redundant/required beyond the ordered FK support rules already catalogued.
