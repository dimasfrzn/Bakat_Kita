# Sprint 5B-B1 — Physical Schema Completion and Verifier Enhancement

| Field | Value |
|---|---|
| Project | BakatKita |
| Review date | 2026-11-22 (Asia/Bangkok) |
| Scope | Documentation and read-only source/filesystem inspection |
| Live database connection / SQL / DDL | None |
| Migration / backup / restore | None authored or executed |
| Decision | **NOT READY to freeze the initial migration** |

## 1. Physical FK Matrix

All candidate and retained relationships below use `ON DELETE RESTRICT ON UPDATE RESTRICT`, consistent with migrations `0001`–`0008`. MySQL InnoDB composite foreign keys use NULL-bypass behavior: if any child column is NULL, that FK does not prove the tuple. Ownership/history tuples that must be enforced therefore need all participating child columns populated at the point the row is considered mapped. Transitional NULLs require explicit service eligibility and backfill gates.

`PK(x)` and `UK(x,...)` identify the exact full parent key required. New relationships are **candidates**, not executable DDL. Child indexes are specified in the separate index matrix. Existing FKs and keys must remain until replacement constraints and consumers are verified.

| Child ordered columns | Parent ordered columns / exact key | FK nullability and meaning | Historical / transition requirement |
|---|---|---|---|
| `programs(career_path_id)` | `career_paths(id)` / CareerPath PK | NOT NULL | Canonical physical Program parent is `programs` (owner decision, Decision Log §J); no duplicate Program table |
| `program_skills(program_id,career_path_id)` | `programs(id,career_path_id)` / UK `(id,career_path_id)` | Both NOT NULL | Keeps Program attached to its selected Path |
| `program_skills(career_path_id,skill_id)` | `path_skills(career_path_id,skill_id)` / existing PathSkill PK | Both NOT NULL | A Program cannot associate a Skill outside its Path |
| `curriculum_versions(program_id,career_path_id)` | `programs(id,career_path_id)` / UK `(id,career_path_id)` | Both NOT NULL | Version owns Program and inherits the same Path |
| `curriculum_versions(career_path_id)` | `career_paths(id)` / CareerPath PK | NOT NULL | Preserve the independent Version/Path FK specified in 5A; it is logically redundant with valid Program ownership, but remains a separate defense unless the physical design is formally revised |
| `classes(career_path_id)` (existing) | `career_paths(id)` / CareerPath PK | NOT NULL | Preserve legacy Class Path identity |
| `classes(owner_mentor_id)` (existing) | `mentor_profiles(user_id)` / MentorProfile PK or UK `user_id` | NOT NULL | Preserve owner identity and moderation history |
| `classes(curriculum_version_id,career_path_id)` | `curriculum_versions(id,career_path_id)` / UK `(id,career_path_id)` | Version column nullable during expand; Path NOT NULL. A NULL Version bypasses this FK for an unmapped legacy Class | Existing Class/Enrollment identity is retained; only approved draft/mapping states may have NULL Version |
| `modules(class_id,career_path_id)` (existing) | `classes(id,career_path_id)` / existing UK `uq_classes_1(id,career_path_id)` | Both NOT NULL in transitional schema | Legacy Class ownership remains until every dependent reader/history path is moved |
| `modules(career_path_id,primary_skill_id)` (existing) | `path_skills(career_path_id,skill_id)` / existing PathSkill PK | Both NOT NULL | Keep Skill attached to the Module's Path; do not replace with a Program-only relation |
| `modules(curriculum_version_id,career_path_id)` | `curriculum_versions(id,career_path_id)` / UK `(id,career_path_id)` | Version nullable in legacy State A; Path NOT NULL. NULL Version bypasses this FK | State A is accepted only as approved unmapped legacy; State C Draft has Version and Path populated |
| `modules(class_id,curriculum_version_id,career_path_id)` | `classes(id,curriculum_version_id,career_path_id)` / new exact UK triple | Class nullable for Draft State C; when Class is populated the whole triple must match | State B/D are fully mapped; the parent Class must have the exact triple UK. Independent owner CHECK rejects both Class and Version NULL |
| `lessons(module_id)` | `modules(id)` / Module PK | NOT NULL | Module owns Lessons; existing Module IDs remain stable |
| `lesson_resources(lesson_id,module_id)` | `lessons(id,module_id)` / new Lesson UK `(id,module_id)` | Both NOT NULL | Prevents resource being linked under a different Module; exact columns are a candidate pending approval |
| `lesson_resources(file_id)` | `files(id)` / File PK | Nullable for non-file resource forms; NULL intentionally bypasses the File FK | Reuse Files; resource kinds, rights, visibility, and URL rules are not decided |
| `enrollments(user_id)` (existing) | `users(id)` / User PK | NOT NULL | Preserve participant identity |
| `enrollments(class_id)` (existing) | `classes(id)` / Class PK | NOT NULL | Enrollment stays anchored to its original Class; never rebind to latest Version |
| `roadmaps(enrollment_id,class_id)` (existing) | `enrollments(id,class_id)` / existing UK `uq_enrollments_2` | Both NOT NULL | Roadmap provenance follows the Enrollment's original Class |
| `roadmaps(assessment_attempt_id)` (existing) | `skill_assessment_attempts(id)` / PK | Nullable when assessment is skipped | Preserve existing assessment provenance |
| `roadmap_items(roadmap_id,class_id)` (existing) | `roadmaps(id,class_id)` / existing UK `uq_roadmaps_1` | Both NOT NULL | Keep roadmap item on its Enrollment Class |
| `roadmap_items(module_id,class_id)` (existing) | `modules(id,class_id)` / existing Module UK `uq_modules_1` | Both NOT NULL | Existing Class history remains valid during Module transition |
| `module_progress(enrollment_id,class_id)` (existing) | `enrollments(id,class_id)` / existing UK `uq_enrollments_2` | Both NOT NULL | Progress remains bound to the Enrollment's Class |
| `module_progress(module_id,class_id)` (existing) | `modules(id,class_id)` / existing UK `uq_modules_1` | Both NOT NULL | Retain until Class ownership is formally retired |
| `module_progress(class_id,curriculum_version_id)` | `classes(id,curriculum_version_id)` / new UK `(id,curriculum_version_id)` | Version may be NULL only for approved legacy history during expansion | Adds an explicit historical Class/Version binding; do not populate by current/latest Version inference |
| `module_progress(module_id,curriculum_version_id)` | `modules(id,curriculum_version_id)` / new Module UK `(id,curriculum_version_id)` | Version may be NULL only for approved legacy history during expansion | Links old progress to the Module's mapped Version without changing history |
| `lesson_progress(enrollment_id,class_id)` | `enrollments(id,class_id)` / existing UK `uq_enrollments_2` | Both NOT NULL for new LessonProgress | Keeps learner history on original Enrollment/Class |
| `lesson_progress(class_id,curriculum_version_id)` | `classes(id,curriculum_version_id)` / new UK | Both NOT NULL for new LessonProgress | Prevents cross-Version history |
| `lesson_progress(module_id,curriculum_version_id)` | `modules(id,curriculum_version_id)` / new UK | Both NOT NULL for new LessonProgress | Ensures Module belongs to the Enrollment's Version |
| `lesson_progress(lesson_id,module_id)` | `lessons(id,module_id)` / new Lesson UK `(id,module_id)` | Both NOT NULL | Ensures progress references a Lesson in the same Module |
| `lesson_reflections(enrollment_id,class_id)` | `enrollments(id,class_id)` / existing UK | Both NOT NULL | Reflection retains its original Enrollment/Class scope |
| `lesson_reflections(class_id,curriculum_version_id)` | `classes(id,curriculum_version_id)` / new UK | Both NOT NULL for new reflections | Prevents a reflection from moving with the latest Version |
| `lesson_reflections(module_id,curriculum_version_id)` | `modules(id,curriculum_version_id)` / new UK | Both NOT NULL for new reflections | Enforces Module/Version provenance |
| `lesson_reflections(lesson_id,module_id)` | `lessons(id,module_id)` / new Lesson UK | Both NOT NULL | Enforces Lesson/Module provenance; reflection remains independent of a progress row unless policy says otherwise |
| `materials(module_id)` (existing) | `modules(id)` / Module PK | NOT NULL | Preserve legacy material history; never assume Material equals LessonResource |
| `materials(file_id)` (existing) | `files(id)` / File PK | Nullable | Preserve original File link and ownership |
| `quizzes(module_id)` (existing) | `modules(id)` / Module PK | NOT NULL; existing UNIQUE Module key makes Quiz 1:0..1 | Quiz remains Module-level (K-17) |
| `quiz_questions(quiz_id)` (existing) | `quizzes(id)` / Quiz PK | NOT NULL | Preserve existing question and attempt provenance |
| `quiz_question_options(quiz_question_id)` (existing) | `quiz_questions(id)` / Question PK | NOT NULL | Preserve option ownership and answer history |
| `quiz_attempts(module_progress_id,module_id)` (existing) | `module_progress(id,module_id)` / existing UK `uq_module_progress_2` | Both NOT NULL | Attempt remains attached to its historical ModuleProgress |
| `quiz_attempts(quiz_id,module_id)` (existing) | `quizzes(id,module_id)` / existing UK `uq_quizzes_2` | Both NOT NULL | Ensures attempted Quiz is the one in that Module |
| `quiz_attempt_answers(attempt_id,quiz_id)` (existing) | `quiz_attempts(id,quiz_id)` / existing UK `uq_quiz_attempts_1` | Both NOT NULL | Keeps answer tied to the exact Quiz attempt |
| `quiz_attempt_answers(quiz_id,quiz_question_id)` (existing) | `quiz_questions(quiz_id,id)` / existing UK `uq_quiz_questions_1` | Both NOT NULL | Question must belong to the attempted Quiz |
| `quiz_attempt_answers(quiz_question_id,selected_option_id)` (existing) | `quiz_question_options(quiz_question_id,id)` / existing UK `uq_quiz_question_options_1` | `selected_option_id` nullable; NULL means unanswered and bypasses this tuple FK | Separate Quiz/Question FK still validates the question even when no option is selected |
| `projects(module_id)` (existing) | `modules(id)` / Module PK | NOT NULL; existing UNIQUE Module means one Project per Module | Final Project remains attached to its original Module (K-18/K-40) |
| `project_progress(module_progress_id,module_id)` (existing) | `module_progress(id,module_id)` / existing UK `uq_module_progress_2` | Both NOT NULL | Preserve ProjectProgress's ModuleProgress identity |
| `project_progress(project_id,module_id)` (existing) | `projects(id,module_id)` / existing UK `uq_projects_2` | Both NOT NULL | Prevents a Project from being paired with another Module's progress |
| `submissions(project_progress_id,project_id)` (existing) | `project_progress(id,project_id)` / existing UK `uq_project_progress_2` | Both NOT NULL | Submission remains in the original ProjectProgress |
| `submissions(rubric_id,project_id)` (existing) | `rubrics(id,project_id)` / exact existing composite UK | Both NOT NULL | Preserves the rubric snapshot/project pairing |
| `submissions(file_id)` (existing) | `files(id)` / File PK | Nullable when link-only submission is used (K-38) | Preserve submitted artifact reference; service verifies uploader/ready state |
| `review_assignments(submission_id)` (existing) | `submissions(id)` / Submission PK | NOT NULL | Preserve reviewer assignment history |
| `review_assignments(mentor_id)` (existing) | `mentor_profiles(user_id)` / MentorProfile PK or UK | NOT NULL | Reviewer identity remains a mentor |
| `review_assignments(assigned_by)` (existing) | `users(id)` / User PK | Nullable for automatic Class-owner assignment | Preserve optional administrative actor |
| `reviews(submission_id,rubric_id)` (existing) | `submissions(id,rubric_id)` / existing UK `uq_submissions_2` | Both NOT NULL | Review uses the same rubric snapshot as its Submission |
| `reviews(assignment_id,submission_id,reviewer_id)` (existing) | `review_assignments(id,submission_id,mentor_id)` / existing UK `uq_review_assignments_1` | All NOT NULL | Reviewer must match the assigned mentor and Submission |
| `reviews(superseded_by)` (existing) | `users(id)` / User PK | Nullable except when the K-24/Superseded policy requires an actor | Preserve audit actor; other review lifecycle conditions remain service-owned |
| `review_scores(review_id,rubric_id)` (existing) | `reviews(id,rubric_id)` / existing UK `uq_reviews_1` | Both NOT NULL | Score belongs to the review's rubric snapshot |
| `review_scores(rubric_id,criterion_id)` (existing) | `rubric_criteria(rubric_id,id)` / existing UK | Both NOT NULL | Criterion belongs to the same rubric |
| `certificates(enrollment_id)` (existing) | `enrollments(id)` / Enrollment PK | NOT NULL | Certificate retains the historical Enrollment; snapshot holder/Class/mentor values remain immutable |
| `certificates(revoked_by)` (existing) | `users(id)` / User PK | Nullable until revoked | Preserve the revoking actor; no new certificate history may be rebound |
| `certificates(replaced_by_id,enrollment_id,replaced_by_version)` (existing) | `certificates(id,enrollment_id,version_no)` / existing UK `uq_certificates_4` | Replacement columns nullable together under existing CHECKs | Replacement must remain same Enrollment and correct version; preserve the chain |
| `satisfaction_surveys(enrollment_id)` (existing) | `enrollments(id)` / Enrollment PK | NOT NULL; existing UNIQUE enrollment key | Survey remains tied to the original Enrollment |

**Composite NULL rule:** for every row above with nullable tuple columns, InnoDB does not validate that FK when any child component is NULL. The design must not treat that as proof of matching history. New LessonProgress/Reflection rows use fully populated ownership tuples. Legacy nullable rows remain read-only and are backfilled only from deterministic mapping evidence.

## 2. Parent and Child Index Matrix

These are the exact ordered index requirements. Do not create a second index if an existing index has the same ordered prefix and uniqueness semantics. InnoDB can create a child index implicitly when needed; final migration DDL should name/declare intended indexes and the verifier should reject absent, wrongly ordered, prefix-only, or redundant unregistered indexes. The live auto-index names have not been queried in this review.

MySQL 8.4 references for full parent keys, child-index requirements/automatic indexes, and composite NULL behavior are in the [FOREIGN KEY constraints manual](https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html). CHECK expressions and their interaction with FK actions are documented in [CHECK constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-check-constraints.html). MySQL 8.4 atomic DDL remains per statement; DDL also implicitly commits, as described in [atomic DDL](https://dev.mysql.com/doc/refman/8.4/en/atomic-ddl.html) and [implicit commits](https://dev.mysql.com/doc/refman/8.4/en/implicit-commit.html).

| FK / invariant | Exact parent key | Child supporting key | Decision / nullability |
|---|---|---|---|
| Program → CareerPath | `career_paths.PRIMARY(id)` | `programs(career_path_id)` | Required; Path NOT NULL |
| ProgramSkill → Program | `programs.UK(id,career_path_id)` | `program_skills(program_id,career_path_id)` | Required; both NOT NULL |
| ProgramSkill → PathSkill | `path_skills.PRIMARY(career_path_id,skill_id)` | `program_skills(career_path_id,skill_id)` | Required; both NOT NULL |
| CurriculumVersion → Program | `programs.UK(id,career_path_id)` | `curriculum_versions(program_id,career_path_id)` | Required; both NOT NULL |
| CurriculumVersion → CareerPath | `career_paths.PRIMARY(id)` | `curriculum_versions(career_path_id)` | Required only while standalone FK is retained; avoids relying on a non-leading composite prefix |
| Class existing Path/mentor FKs | `career_paths.PRIMARY(id)`; `mentor_profiles.PRIMARY/UK(user_id)` | `classes(career_path_id)`; `classes(owner_mentor_id)` | Preserve current support indexes; merge only if query/FK order and uniqueness are equivalent |
| Class → Version | `curriculum_versions.UK(id,career_path_id)` | `classes(curriculum_version_id,career_path_id)` | Required; UNIQUE `classes(curriculum_version_id)` alone is not enough for this pair |
| K-39 Class per Version | N/A | `classes` UNIQUE `(curriculum_version_id)` | Separate from the Class/Version composite FK; multiple NULLs can exist while draft/legacy mapping is nullable |
| Class triple parent for Module | `classes` UNIQUE `(id,curriculum_version_id,career_path_id)` | N/A | Exact candidate parent key required if Module triple FK is retained |
| Module legacy Class/Path | `classes.UK(id,career_path_id)` | `modules(class_id,career_path_id)` | Required until legacy Class ownership is retired |
| Module Version/Path | `curriculum_versions.UK(id,career_path_id)` | `modules(curriculum_version_id,career_path_id)` | Required; not covered by `(curriculum_version_id,position)` |
| Module mapped Class/Version/Path | `classes.UK(id,curriculum_version_id,career_path_id)` | `modules(class_id,curriculum_version_id,career_path_id)` | Required when the populated triple FK is retained |
| Module primary skill | `path_skills.PRIMARY(career_path_id,skill_id)` | `modules(career_path_id,primary_skill_id)` | Preserve/add only if no exact existing index |
| Module order | N/A | UNIQUE `modules(curriculum_version_id,position)` | Replaces legacy active-skill uniqueness semantics. Retain the old guard only while legacy writes exist; stop those writes, activate the Version/position key, and remove the old same-skill restriction before allowing K-39-approved repeated primary skills |
| Lesson → Module | `modules.PRIMARY(id)` | UNIQUE `lessons(module_id,position)` begins with `module_id` | Lesson order key also supports single-column Module FK |
| Lesson parent for history/resources | N/A | UNIQUE `lessons(id,module_id)` | Required exact parent key for `(lesson_id,module_id)` tuples |
| LessonResource → Lesson/File | `lessons.UK(id,module_id)`; `files.PRIMARY(id)` | `lesson_resources(lesson_id,module_id)`; `lesson_resources(file_id)` | File index needed only when an exact equivalent does not exist; `file_id` nullable |
| Enrollment → User/Class | `users.PRIMARY(id)`; `classes.PRIMARY(id)` | UNIQUE `enrollments(user_id,class_id,attempt_no)` supports User prefix; `enrollments(class_id)` supports Class FK | Keep Class key nonredundant; `UNIQUE(id,class_id)` is a parent key, not a child Class index |
| K-06 enrollment attempt | N/A | UNIQUE `enrollments(user_id,class_id,attempt_no)` | Replaces old `(user_id,class_id)` unique key; existing rows can be assigned attempt 1 only after live preflight confirms old uniqueness and identifies every row |
| K-05 active global enrollment | N/A | UNIQUE generated `active_user_key` | Preserve; does not substitute for K-06 attempt key |
| Roadmap → Enrollment/Assessment | `enrollments.UK(id,class_id)`; `skill_assessment_attempts.PRIMARY(id)` | `roadmaps(enrollment_id,class_id)`; `roadmaps(assessment_attempt_id)` | Preserve/declare both; assessment FK nullable |
| RoadmapItem → Roadmap/Module | `roadmaps.UK(id,class_id)`; `modules.UK(id,class_id)` | `roadmap_items(roadmap_id,class_id)`; `roadmap_items(module_id,class_id)` | Neither existing `(roadmap_id,module_id)` nor position key covers both FK orders |
| ModuleProgress → Enrollment/Module | `enrollments.UK(id,class_id)`; `modules.UK(id,class_id)` | `module_progress(enrollment_id,class_id)`; `module_progress(module_id,class_id)` | Retain exact composite child indexes; existing `(enrollment_id,module_id)` is not interchangeable |
| ModuleProgress Version history | `classes.UK(id,curriculum_version_id)`; `modules.UK(id,curriculum_version_id)` | `module_progress(class_id,curriculum_version_id)`; `module_progress(module_id,curriculum_version_id)` | Required only for the proposed added Version tuple; nullable legacy rows bypass until backfill |
| MaterialProgress history | `module_progress.UK(id,module_id)`; `materials.UK(id,module_id)` | `material_progress(module_progress_id,module_id)`; `material_progress(material_id,module_id)` | Explicitly preserve/create exact indexes; PK `(module_progress_id,material_id)` is not equivalent |
| LessonProgress / Reflection history | `enrollments.UK(id,class_id)`; `classes.UK(id,curriculum_version_id)`; `modules.UK(id,curriculum_version_id)`; `lessons.UK(id,module_id)` | Each child has ordered indexes `(enrollment_id,class_id)`, `(class_id,curriculum_version_id)`, `(module_id,curriculum_version_id)`, `(lesson_id,module_id)` | All required for each table; add one ordered composite index per FK; unique `(enrollment_id,lesson_id)` is a separate invariant |
| Quiz → Module and Question/Option | `modules.PRIMARY(id)`; `quizzes.PRIMARY(id)`; `quiz_questions.PRIMARY(id)` | `quizzes.UK(module_id)`; `quiz_questions.UK(quiz_id,id)`; `quiz_question_options.UK(quiz_question_id,id)` | Existing unique indexes already provide the child prefix for these single-column FKs |
| QuizAttempt → Progress/Quiz | `module_progress.UK(id,module_id)`; `quizzes.UK(id,module_id)` | `quiz_attempts(module_progress_id,module_id)`; `quiz_attempts(quiz_id,module_id)` | Exact composite keys; existing daily/open unique indexes do not replace either tuple |
| QuizAnswer → Attempt/Question/Option | `quiz_attempts.UK(id,quiz_id)`; `quiz_questions.UK(quiz_id,id)`; `quiz_question_options.UK(quiz_question_id,id)` | `quiz_attempt_answers(attempt_id,quiz_id)`; `(quiz_id,quiz_question_id)`; `(quiz_question_id,selected_option_id)` | Add/retain each exact FK index. Selected option is nullable; question/Quiz tuple is still required |
| Project / ProjectProgress | `modules.PRIMARY(id)`; `module_progress.UK(id,module_id)`; `projects.UK(id,module_id)` | `projects.UK(module_id)` already supports Module FK; `project_progress(module_progress_id,module_id)`; `(project_id,module_id)` | Two ProjectProgress composite indexes are needed; existing one-column unique is insufficient for a two-column FK |
| Submission → Progress/Rubric/File | `project_progress.UK(id,project_id)`; `rubrics.UK(id,project_id)`; `files.PRIMARY(id)` | `submissions(project_progress_id,project_id)`; `(rubric_id,project_id)`; `submissions(file_id)` | Existing attempt/open keys do not cover all three FKs; file ID is nullable |
| ReviewAssignment → Submission/Mentor/Actor | `submissions.PRIMARY(id)`; `mentor_profiles.PRIMARY/UK(user_id)`; `users.PRIMARY(id)` | `review_assignments(submission_id)`; existing `(mentor_id,status)` supports Mentor prefix; `review_assignments(assigned_by)` | Active generated key does not cover all Submission rows; actor nullable |
| Review → Submission/Assignment/Actor | `submissions.UK(id,rubric_id)`; `review_assignments.UK(id,submission_id,mentor_id)`; `users.PRIMARY(id)` | `reviews(submission_id,rubric_id)`; `(assignment_id,submission_id,reviewer_id)`; `(superseded_by)` | Existing current-key unique is not a substitute for the two full tuples; actor nullable |
| ReviewScore → Review/Criterion | `reviews.UK(id,rubric_id)`; `rubric_criteria.UK(rubric_id,id)` | `review_scores(review_id,rubric_id)`; `(rubric_id,criterion_id)` | Exact composite FK indexes; PK `(review_id,criterion_id)` is not a substitute for either |
| Certificate / Survey history | `enrollments.PRIMARY(id)`; `users.PRIMARY(id)`; `certificates.UK(id,enrollment_id,version_no)` | `certificates(enrollment_id,version_no)` supports Enrollment prefix; `certificates(revoked_by)`; `(replaced_by_id,enrollment_id,replaced_by_version)`; `satisfaction_surveys.UNIQUE(enrollment_id)` supports its FK | Optional revoke/replacement columns remain NULL when unused; preserve snapshots and historical chain |

The child-index orders above are required tuples, not a prescription to duplicate current engine-created indexes. Before final DDL, compare `information_schema.statistics` from an approved read-only preflight and name exactly one usable index per FK. Do not drop an index solely because a different unique key has the same first column; composite FK support requires the full ordered child tuple.

## 3. K-06 Physical Constraint Design

| Element | Candidate physical design | Guarantee boundary |
|---|---|---|
| `attempt_no` | Owner-decided `INT UNSIGNED NOT NULL`, existing rows deterministically backfilled to 1 only after preflight; CHECK `attempt_no > 0` | Column/CHECK reject NULL/zero, but do not allocate sequence |
| Re-enrollment key | Replace UNIQUE `(user_id,class_id)` with UNIQUE `(user_id,class_id,attempt_no)` | Database prevents duplicate attempt numbers for the same participant and Class |
| Historical parent keys | Preserve `UNIQUE enrollments(id,class_id)`, `user_id → users.id`, `class_id → classes.id`, and existing history FKs | Database ensures Enrollment belongs to valid User/Class and child records retain exact old Class |
| Active-global guard | Preserve STORED generated `active_user_key = IF(status='ACTIVE',user_id,NULL)` and its UNIQUE key | Database enforces at most one ACTIVE Enrollment globally per User; this is distinct from same-Class attempt numbering |
| Allocation transaction | Lock the `users` row with `SELECT ... FOR UPDATE`; calculate next `attempt_no` for `(user_id,class_id)` while holding the lock; insert Enrollment in the same transaction | Service/transaction serializes parallel enrollments; unique key is final concurrency guard. Do not use unlocked `MAX+1` |
| Eligibility/idempotency | Require prior same-Program enrollment COMPLETED/ARCHIVED before re-enroll; preserve K-07/K-08 responses and latest published pair rules | Service must check current active Enrollment, assessment prerequisite, Program selection, and statuses; FK/UNIQUE do not enforce policy |
| Overflow/insert conflict | Reject overflow or retry only under a reviewed transaction policy; rollback all work and return controlled conflict | Service owns error mapping and atomicity |

K-06 now selects `INT UNSIGNED`; K-42 remains `BIGINT UNSIGNED` for Submission attempts. The upper bound response must be a controlled transaction failure with rollback and no wraparound. Before dropping the old `(user_id,class_id)` key, prove the replacement triple key is active; preserve `UNIQUE(id,class_id)` and the active-global generated unique key. Do not alter `0004`.

## 4. K-09 Physical Constraint Design

| Element | Candidate physical design | Guarantee boundary |
|---|---|---|
| `archived_at` | Nullable timestamp using the approved UTC convention | CHECK ties presence to ARCHIVED status; service sets it in the archive transaction |
| `archived_by` | Nullable `BIGINT UNSIGNED`; FK to `users(id)` with RESTRICT/RESTRICT; supporting `archived_by` index | FK guarantees actor exists; application derives actor from authenticated user and authorizes self/Admin paths |
| `archive_reason` | `VARCHAR(500) NULL`; trim before storage; 1–500 characters after trimming | CHECK requires non-NULL on ARCHIVED; service validates length and rejects blank input for Admin and self-archive |
| K-09 CHECK | `((status='ARCHIVED' AND archived_at IS NOT NULL AND archived_by IS NOT NULL AND archive_reason IS NOT NULL) OR (status<>'ARCHIVED' AND archived_at IS NULL AND archived_by IS NULL AND archive_reason IS NULL))` | Database enforces all-or-none fields by status; `status` remains NOT NULL. CHECK/FK compatibility for `archived_by` must be confirmed on exact final MySQL DDL |
| Archive transaction | Update `status`, `archived_at`, `archived_by`, and `archive_reason` together; add StatusHistory in the same business transaction if used | Service owns authorization, confirmation, immutable final ARCHIVED state, and atomic history write; database CHECK is not lifecycle authorization |

K-09 does not allow reactivation or deletion of progress. Archive of a Class or Version does not itself archive Enrollments. Existing ARCHIVED rows need deterministic values/backfill before CHECK enforcement; do not invent actor/reason values. Both Admin and participant self-archive require a trimmed, nonblank reason of at most 500 characters. The prior open length decision was closed by the Project Owner in Sprint 5B-C. Do not add an index on `archive_reason` without demonstrated query need. The Module owner CHECK/FK probe does not prove this separate archive CHECK/FK shape; verify exact K-09 DDL in an approved isolated test phase. Do not alter `0004`.

## 5. K-32 / K-39 Uniqueness Verification

| Decision | Target key | Effect | Preflight and separate tests |
|---|---|---|---|
| K-32 | CurriculumVersion generated STORED nullable key `published_program_id = IF(status='PUBLISHED',program_id,NULL)`; UNIQUE on that key | At most one PUBLISHED Version per Program. Non-PUBLISHED rows produce NULL and do not collide | Check duplicates by Program before adding; test one Published Version per Program rejected, different Programs accepted, and archive-old/publish-new ordering in one service transaction |
| K-39 | UNIQUE `classes(curriculum_version_id)` | At most one Class per Version across all statuses, not merely Published; multiple NULLs are allowed while an unpaired draft/legacy Class has no Version | Check duplicate populated Version IDs before adding; test duplicate DRAFT/ARCHIVED/PUBLISHED pairings all reject; test separate Versions and multiple NULL draft Classes as policy permits |

These constraints do not substitute for one another. A unique Class Version key already allows no more than one Class per Version, so a second generated “published Class per Version” key would be redundant. Keep existing `classes.published_path_key` until both replacement guards are active, duplicate/status preflights pass, and the service handoff is ready; only then remove the old path-wide restriction. The exact K-32 generated expression, unsigned type, name, CHECK semantics, and statement ordering still require final DDL review. The existing migration CHECK counter and verifier do not currently validate this proposed expression.

## 6. Schema Verifier Coverage Matrix

Inspection of `bakatkita-db/db/verify-schema.js` shows the following current behavior. This is source analysis only; the verifier and tests were not run.

| Required structure | Current verifier | Required enhancement |
|---|---|---|
| Table inventory, count, InnoDB, utf8mb4 collation | Covered | Preserve; reject unlisted tables |
| Ordered FK child and referenced columns, parent table, FK actions | Covered | Compare expected FK names and expected actions exactly |
| Exact parent candidate PK/UNIQUE key | It scans live unique indexes for an exact ordered key, but contract does not bind each FK to an explicit expected key name/tuple | Add expected parent key name, order, full-column/no-prefix requirement, uniqueness and non-null suitability per FK |
| Supporting child index | Not covered | Contract must name an expected usable child index for each FK; compare exact leading ordered columns and prefix lengths; reject missing/redundant unregistered child keys |
| CHECK name/enforcement | Name and enforced flag/count only | Compare normalized `CHECK_CLAUSE` expression and verify `ENFORCED=YES`; add expression semantics to contract |
| UNIQUE index name/order | Declared UNIQUE indexes compared; aggregate count compared | Ensure PK is modeled separately; compare index visibility/type/prefix and all expected unique constraints |
| Generated unique expressions | STORED generated expression checked using current normalizer | Compare exact generated type/nullability/expression, then verify the expected generated column is covered by the named UNIQUE index |
| PK definitions | No; JSON has `pk`, verifier does not read it | Query ordered `statistics`/`key_column_usage`; compare exact ordered PK columns and nullability |
| Column inventory/type/signedness/nullability/default/enum | Not covered | Add exact `columns` contract and compare `COLUMN_TYPE`, signedness, `IS_NULLABLE`, default, generation, and enum domain; reject unlisted/missing columns |
| Ordinary indexes and order | Not covered | Add exact index catalog including type, ordered columns, uniqueness, prefix lengths, visibility; model one index supporting several FK prefixes to avoid duplicates |
| Trigger inventory and behavior | Not covered | Add expected trigger set (including expected absence), timing/event/order and canonical action body/hash; selected Module CHECK topology should not leave stale owner triggers |
| K-06/K-09 columns and guards | Not covered in current contract | Add attempt/archive columns, nullability, types, positive/conditional CHECKs, active generated unique, User/Class/archived_by FK and supporting indexes |
| K-32/K-39 distinct unique guards | Existing schema only; proposed Program/version keys are absent | Add one-published-Version-per-Program generated UNIQUE and all-status Class-per-Version UNIQUE as separate named entries and counts |
| Historical ownership tuples | Existing FK tuples checked, but no new Version-aware tuples or data probes defined | Add module/progress/lesson/reflection Version tuples and expected nullability/state phase; test that history never binds to latest Version |
| Expected migration ledger | Not checked by `verify-schema.js` | Add expected migration versions/order/status/checksums to a ledger check; require contiguous APPLIED rows and exact file checksums for target state. Do not call current `migrate.js status` read-only: it first issues `CREATE DATABASE IF NOT EXISTS` and creates `schema_migrations` if absent |
| CHECK row behavior and application eligibility | No row/service behavior in verifier | Negative/positive DB fixtures plus separate service tests; do not claim row-transition eligibility from metadata checks |

The schema contract currently declares 53 tables, 90 FKs, 34 composite FKs, 48 non-generated unique keys, 16 generated unique keys, and 12 CHECKs. The contract tests sum to 64 unique entries (48 + 16), so the counts reconcile when categories are stated explicitly. `verify-schema.js` does not inspect the fixture register or migration ledger. It should continue using INFORMATION_SCHEMA only; tests should use a disposable `_test` target and must not be treated as proof until they have run on the exact migration and version.

## 7. Negative Fixture Plan

Existing DB tests use `tests/db/violations.data.js` (81 cases), contract tests, and migration-guard tests. `tests/db/helpers.js` calls `reset-local.js` for its `_test` database and tests execute writes. **No tests were run** under this documentation/read-only task. Add the following cases to the planned test package only after implementation is separately approved; include positive controls and assert the intended named constraint, not merely any error.

| Fixture group | Invalid structures/rows that must fail | Positive controls / boundary |
|---|---|---|
| Program/Version keys | Wrong FK column order; parent non-unique/prefix key; missing child index; ProgramSkill/Version Path mismatch | Exact full ordered parent key and both correctly ordered association indexes pass |
| Class/Module transition | Duplicate Class for one Version in DRAFT, ARCHIVED, or PUBLISHED; mismatched Class/Version/Path triple; Module with both `class_id` and Version NULL; duplicate Module position per Version | Legacy A only in allow-listed legacy path; mapped B passes; Draft C passes without Class; invalid unmapped legacy writes are service rejection cases |
| K-32/K-39 separation | Two PUBLISHED Versions for one Program fails; two Classes for one Version fails regardless of status | Different Programs may each have a PUBLISHED Version; multiple versions may be published in different lifecycle intervals; one Class per Version remains independent |
| K-06 | Duplicate `(user_id,class_id,attempt_no)` fails; `attempt_no=0` fails if positive CHECK selected | Sequential attempts pass; different Classes/Users pass; active global guard still rejects a second ACTIVE enrollment for the same User |
| K-09 | ARCHIVED with each of timestamp/actor/reason missing fails; non-ARCHIVED with any archive field populated fails; nonexistent `archived_by` fails | ARCHIVED with all three valid fields and existing User passes; ACTIVE/COMPLETED with all archive values NULL passes |
| Lesson/Resource | Lesson references missing Module; resource crosses Module when composite tuple selected; missing File rejected only when file_id populated | Content-neutral draft Lessons and valid non-file Resources pass within the approved generic schema |
| ModuleProgress/LessonProgress/Reflection | Cross-Class enrollment; Module Version differs from Class Version; Lesson belongs to another Module; new progress/reflection with NULL tuple columns | Existing mapped historical tuple remains unchanged; each valid enrollment/class/version/module/lesson chain passes |
| Quiz history | Attempt uses Quiz from another Module; answer uses another Quiz's Question; option belongs to a different Question | Empty/unanswered option NULL passes while Quiz/Question tuple still matches; existing attempt and answer history remains readable |
| Project/review history | ProjectProgress points to other Module; Submission uses another Project/Rubric; Review uses another assignment/mentor; score uses another Rubric criterion | Valid ProjectProgress→Project→Submission→Review chain passes with original Module and rubric snapshot |
| Verifier metadata mutants | Remove/alter PK, signedness, nullability, FK order/action/parent key, child index order, CHECK expression/enforcement, generated expression/unique, trigger timing/body, or migration ledger row/checksum | Unmodified isolated target matches contract exactly; every mutant reports a specific field/key/constraint |

Service-only rules—K-06 locking/sequence, K-09 authorization/finality, transition allow-list, publication/access, publication transaction, and K-41 validation—need application tests and must not be misrepresented as database negative fixtures.

## 8. K-41 Migration Boundary

**Generic structures safe for an initial expand-only migration after physical/verifier closure:** `programs`, `program_skills`, `curriculum_versions`, nullable transitional Class/Module Version ownership columns and validated tuple keys, generic Lesson identity/order fields, and LessonResource ownership references without assumed resource policy. K-06 can be included with deterministic `attempt_no=1` backfill after fresh data validation and active/global key preservation. K-09 fields/CHECK can be included only after archive-reason semantics for self-archive and deterministic treatment of any existing ARCHIVED rows are resolved. Preserve all existing IDs, Class-anchored Enrollment rows, Module/Quiz/Project links, and learner history.

**Deferred until explicit policy/content design:** Lesson requiredness, criteria storage/schema/types, evidence payloads, criteria validator rules, Program 01 criteria/content, Program 02–10 content, resource type/rights/visibility, completion-state representation, and data migration that assumes any of those meanings.

**Publication gate:** keep new CurriculumVersion publication, learner enrollment into the new domain, lesson unlock/completion, and criteria-dependent project gates disabled until requiredness is approved, every required Lesson has defined criteria, a server-verifiable validator exists and is tested, and K-32/K-34 publication is atomic. No criteria or curriculum is invented in this report.

## 9. Backup and Restore Preparation

Read-only filesystem inspection found `mysqldump.exe` and `mysql.exe` in Laragon MySQL 8.4.3's `bin`; `mysqlsh.exe` was not in PATH. No repository-managed database backup/restore utility or convention was found. `C:\laragon\backup` exists outside the repository and contains four `.sql` files (about 6.1 MB total); file names and contents were not opened. The directory inherits ACLs, is on the same C: volume as the repository, and is owned by the local Asus account. Existing `.codex-backup-*` files in the worktree are source-file artifacts, not verified database backups.

At inspection, .NET DriveInfo reported C: as 475.39 GB total with about 258.73 GB available. `Get-Volume` was denied; this does not change the DriveInfo result. No other mounted destination suitable for an external backup was confirmed. Free space alone cannot prove capacity because current database dump size was not measured. The existing `C:\laragon\backup` path is not approved as the sole recovery copy: same-volume failure risk, inherited ACL, encryption/retention unknown, and the four SQL files are unverified. Prefer an Owner/Operations-approved encrypted destination on a separate volume or backup system.

No database was contacted; therefore neither endpoint identity nor whether `bakatkita_restore_20261122` (or any other restore name) already exists was queried. Use a unique UTC-suffixed name only after a read-only collision check on the explicitly isolated restore target. Do not direct a restore connection at `bakatkita_dev`.

Prepared command template only; placeholders and owner confirmation are required. These commands were not executed:

```bat
set "MYSQL_BIN=C:\laragon\bin\mysql\mysql-8.4.3-winx64\bin"
set "SOURCE_DEFAULTS=<OWNER_APPROVED_PROTECTED_SOURCE_OPTION_FILE>"
set "RESTORE_DEFAULTS=<OWNER_APPROVED_PROTECTED_ISOLATED_RESTORE_OPTION_FILE>"
set "BACKUP_FILE=<APPROVED_ENCRYPTED_EXTERNAL_DESTINATION>\bakatkita_dev_<UTC_TIMESTAMP>.sql"
set "RESTORE_DB=bakatkita_restore_<UTC_TIMESTAMP>"

REM Read-only source identity check immediately before approved backup:
"%MYSQL_BIN%\mysql.exe" --defaults-extra-file="%SOURCE_DEFAULTS%" --database=bakatkita_dev --batch --skip-column-names --execute="SELECT @@hostname, @@port, @@version, DATABASE()"

REM Only after explicit backup approval, disk/path checks, and DDL freeze:
"%MYSQL_BIN%\mysqldump.exe" --defaults-extra-file="%SOURCE_DEFAULTS%" --single-transaction --quick --routines --events --triggers --hex-blob --result-file="%BACKUP_FILE%" bakatkita_dev

REM Only on the separately verified disposable restore instance, after collision
REM check and inspection proving the dump has no source CREATE DATABASE/USE:
"%MYSQL_BIN%\mysql.exe" --defaults-extra-file="%RESTORE_DEFAULTS%" --batch --skip-column-names --execute="SELECT @@hostname, @@port, @@version; SELECT COUNT(*) FROM information_schema.schemata WHERE schema_name='%RESTORE_DB%'"
"%MYSQL_BIN%\mysql.exe" --defaults-extra-file="%RESTORE_DEFAULTS%" --execute="CREATE DATABASE %RESTORE_DB% CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci"
"%MYSQL_BIN%\mysql.exe" --defaults-extra-file="%RESTORE_DEFAULTS%" --database="%RESTORE_DB%" < "%BACKUP_FILE%"
```

Required Owner/Operations confirmations: approve a named backup and isolated restore; identify exact source hostname/port/schema as Development; approve protected option files and restore server; approve external encrypted destination, retention/access, and free space; confirm no existing output path/schema collision; freeze DDL during dump; confirm sanitized metadata inspection and restore validation steps. Use the positional `bakatkita_dev` dump form (not `--databases`) so the dump does not select/create the source schema. The restore's only permitted target is the separately verified restore schema. No backup/restore is ready for execution yet.

## 10. Exact Remaining Blockers

1. Complete named exact DDL and parent/child indexes for new Program/Version/Class/Module/lesson/history keys; inspect live metadata for auto-created equivalent indexes before declaring index names. Define the handoff from legacy active-skill uniqueness to Version/position uniqueness without temporarily contradicting K-39's repeated-primary-skill rule.
2. Catalog the independent CurriculumVersion/Path FK and exact K-32 generated key; profile archived legacy rows and define deterministic treatment; perform final CHECK/FK compatibility on exact DDL in an approved isolated test phase. K-06 width and K-09 reason requirement/500-character maximum are owner-decided; their physical behavior remains unimplemented and untested.
3. Extend the schema contract/verifier for columns, PKs, candidate parent keys, child indexes, CHECK expressions, trigger inventory, historical tuple requirements, and expected migration ledger; reconcile current UNIQUE count definitions.
4. Add the planned positive/negative database and service fixtures, with an explicitly isolated `_test` DB, then run them only after separate approval; this report claims no new verifier coverage.
5. Resolve K-41 requiredness/criteria and build/test its server validator before enabling publication or learner-facing behavior.
6. Approve and prove a separate encrypted backup destination and isolated restore; current C: space is observed but the existing same-volume folder is not a verified recovery destination, and live database dump size/source identity were not checked.
7. Freshly verify Development endpoint, migration ledger, schema/data/mapping and application consumers before authoring or executing migration 0009.

## 11. Initial Migration Freeze Recommendation

**Do not freeze the initial physical schema yet.** Logical relationships are substantially mapped, and a generic expand-only boundary is available, but exact K-09 reason length, exact Lesson/history keys, full verifier coverage, fixture evidence, K-41 publication gate, source/destination recovery verification, and explicit migration authorization are incomplete. K-06 type and K-09 reason-required behavior were later decided by the Project Owner; see the Sprint 5B-B2 update. Preserve migrations `0001`–`0008` unchanged. Migration authoring follows only after contract/verifier closure, owner approval, and recovery evidence.

## Validation and Working Tree

This report was prepared without connecting to a database, executing tests, running SQL/DDL, creating migrations, seeding, backing up/restoring, or accessing Staging/Production. Existing tracked and untracked worktree changes were present before this task and have been preserved. This report is the only file created for Sprint 5B-B1; nothing was staged or committed. Direct inspection found no trailing whitespace, doubled apostrophes, replacement characters, or inconsistent Markdown table widths. `git diff --check` reported no whitespace errors; Git emitted line-ending conversion notices for pre-existing modified files. The report is untracked, so its formatting was checked directly.
