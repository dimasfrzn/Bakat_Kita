# Program Domain Physical Data Dictionary

**Status:** field-level catalogue for legacy columns is derived from immutable migrations 0001-0008. New-domain columns without an approved field list remain explicitly pending; this document does not turn a candidate into executable schema.

`Type` and `Signedness` repeat the migration definition exactly. `Default` distinguishes no default from SQL NULL. Generated expressions and storage, keys and nullability are copied from the migration source. `Source` identifies the authoritative migration; Decision Log K-01-K-42 supplies cross-table rules.

## Approved legacy physical columns

| Table | Column | Type | Signedness | Nullability | Default | Generated | Key | Source | Status |
|---|---|---|---|---|---|---|---|---|---|
| classes | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_classes_1 (id, career_path_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| classes | status | ENUM('DRAFT','PENDING_MODERATION','PUBLISHED','REJECTED','ARCHIVED') | NOT APPLICABLE | NOT NULL | 'DRAFT' | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| classes | career_path_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_classes_1 (id, career_path_id)<br>FK fk_classes_1 (career_path_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| classes | owner_mentor_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_classes_2 (owner_mentor_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| classes | title | VARCHAR(160) | NOT APPLICABLE | NOT NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| classes | description | TEXT | NOT APPLICABLE | NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| classes | published_at | DATETIME | NOT APPLICABLE | NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| classes | created_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| classes | updated_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| classes | published_path_key | BIGINT UNSIGNED | UNSIGNED | NULL | none | IF(status = 'PUBLISHED', career_path_id, NULL) (STORED) | UNIQUE uqg_classes_1 (published_path_key) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| modules | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_modules_1 (id, class_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| modules | is_active | BOOLEAN | SIGNED | NOT NULL | 1 | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| modules | class_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_modules_1 (id, class_id)<br>UNIQUE uqg_modules_1 (class_id, active_skill_key)<br>FK fk_modules_1 (class_id, career_path_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| modules | career_path_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_modules_1 (class_id, career_path_id)<br>FK fk_modules_2 (career_path_id, primary_skill_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| modules | primary_skill_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_modules_2 (career_path_id, primary_skill_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| modules | title | VARCHAR(160) | NOT APPLICABLE | NOT NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| modules | summary | TEXT | NOT APPLICABLE | NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| modules | position | SMALLINT UNSIGNED | UNSIGNED | NOT NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| modules | created_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| modules | updated_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| modules | active_skill_key | BIGINT UNSIGNED | UNSIGNED | NULL | none | IF(is_active = 1, primary_skill_id, NULL) (STORED) | UNIQUE uqg_modules_1 (class_id, active_skill_key) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quizzes | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_quizzes_2 (id, module_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quizzes | module_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_quizzes_1 (module_id)<br>UNIQUE uq_quizzes_2 (id, module_id)<br>FK fk_quizzes_1 (module_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quizzes | pass_percent | TINYINT UNSIGNED | UNSIGNED | NOT NULL | 70 | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quizzes | questions_per_attempt | TINYINT UNSIGNED | UNSIGNED | NOT NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quizzes | time_limit_minutes | SMALLINT UNSIGNED | UNSIGNED | NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quizzes | created_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quizzes | updated_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quiz_questions | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_quiz_questions_1 (quiz_id, id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quiz_questions | quiz_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_quiz_questions_1 (quiz_id, id)<br>FK fk_quiz_questions_1 (quiz_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quiz_questions | question_text | TEXT | NOT APPLICABLE | NOT NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quiz_questions | is_active | BOOLEAN | SIGNED | NOT NULL | 1 | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quiz_questions | created_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quiz_questions | updated_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quiz_question_options | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_quiz_question_options_1 (quiz_question_id, id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quiz_question_options | is_correct | BOOLEAN | SIGNED | NOT NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quiz_question_options | quiz_question_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_quiz_question_options_1 (quiz_question_id, id)<br>FK fk_quiz_question_options_1 (quiz_question_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quiz_question_options | option_text | VARCHAR(500) | NOT APPLICABLE | NOT NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quiz_question_options | position | TINYINT UNSIGNED | UNSIGNED | NOT NULL | 1 | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| quiz_question_options | correct_key | BIGINT UNSIGNED | UNSIGNED | NULL | none | IF(is_correct = 1, quiz_question_id, NULL) (STORED) | UNIQUE uqg_quiz_question_options_1 (correct_key) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| projects | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_projects_2 (id, module_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| projects | module_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_projects_1 (module_id)<br>UNIQUE uq_projects_2 (id, module_id)<br>FK fk_projects_1 (module_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| projects | title | VARCHAR(160) | NOT APPLICABLE | NOT NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| projects | brief | TEXT | NOT APPLICABLE | NOT NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| projects | submission_rules | VARCHAR(500) | NOT APPLICABLE | NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| projects | created_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| projects | updated_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| rubrics | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_rubrics_2 (id, project_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| rubrics | version | INT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_rubrics_1 (project_id, version) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| rubrics | is_current | BOOLEAN | SIGNED | NOT NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| rubrics | project_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_rubrics_1 (project_id, version)<br>UNIQUE uq_rubrics_2 (id, project_id)<br>FK fk_rubrics_1 (project_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| rubrics | created_by | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_rubrics_2 (created_by) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| rubrics | created_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| rubrics | current_key | BIGINT UNSIGNED | UNSIGNED | NULL | none | IF(is_current = 1, project_id, NULL) (STORED) | UNIQUE uqg_rubrics_1 (current_key) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| rubric_criteria | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_rubric_criteria_1 (rubric_id, id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| rubric_criteria | rubric_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_rubric_criteria_1 (rubric_id, id)<br>FK fk_rubric_criteria_1 (rubric_id) | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| rubric_criteria | name | VARCHAR(120) | NOT APPLICABLE | NOT NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| rubric_criteria | description | VARCHAR(500) | NOT APPLICABLE | NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| rubric_criteria | weight_percent | TINYINT UNSIGNED | UNSIGNED | NOT NULL | none | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| rubric_criteria | position | TINYINT UNSIGNED | UNSIGNED | NOT NULL | 1 | none | none | 0003 0003_domain_d_kelas_konten.sql | EXISTING |
| enrollments | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_enrollments_2 (id, class_id) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| enrollments | status | ENUM('ACTIVE','COMPLETED','ARCHIVED') | NOT APPLICABLE | NOT NULL | 'ACTIVE' | none | none | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| enrollments | user_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_enrollments_1 (user_id, class_id)<br>FK fk_enrollments_1 (user_id) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| enrollments | class_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_enrollments_1 (user_id, class_id)<br>UNIQUE uq_enrollments_2 (id, class_id)<br>FK fk_enrollments_2 (class_id) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| enrollments | enrolled_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| enrollments | completed_at | DATETIME | NOT APPLICABLE | NULL | none | none | none | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| enrollments | updated_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| enrollments | active_user_key | BIGINT UNSIGNED | UNSIGNED | NULL | none | IF(status = 'ACTIVE', user_id, NULL) (STORED) | UNIQUE uqg_enrollments_1 (active_user_key) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmaps | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_roadmaps_1 (id, class_id) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmaps | status | ENUM('ACTIVE','ARCHIVED') | NOT APPLICABLE | NOT NULL | 'ACTIVE' | none | none | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmaps | enrollment_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_roadmaps_1 (enrollment_id, class_id) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmaps | class_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_roadmaps_1 (id, class_id)<br>FK fk_roadmaps_1 (enrollment_id, class_id) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmaps | assessment_attempt_id | BIGINT UNSIGNED | UNSIGNED | NULL | none | none | FK fk_roadmaps_2 (assessment_attempt_id) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmaps | created_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmaps | active_enrollment_key | BIGINT UNSIGNED | UNSIGNED | NULL | none | IF(status = 'ACTIVE', enrollment_id, NULL) (STORED) | UNIQUE uqg_roadmaps_1 (active_enrollment_key) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmap_items | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmap_items | position | SMALLINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_roadmap_items_2 (roadmap_id, position) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmap_items | roadmap_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_roadmap_items_1 (roadmap_id, module_id)<br>UNIQUE uq_roadmap_items_2 (roadmap_id, position)<br>FK fk_roadmap_items_1 (roadmap_id, class_id) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmap_items | class_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_roadmap_items_1 (roadmap_id, class_id)<br>FK fk_roadmap_items_2 (module_id, class_id) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmap_items | module_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_roadmap_items_1 (roadmap_id, module_id)<br>FK fk_roadmap_items_2 (module_id, class_id) | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmap_items | gap | TINYINT UNSIGNED | UNSIGNED | NOT NULL | 0 | none | none | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmap_items | priority | DECIMAL(6,2) | SIGNED | NOT NULL | 0 | none | none | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| roadmap_items | mastered | BOOLEAN | SIGNED | NOT NULL | 0 | none | none | 0004 0004_domain_c_journey_peserta.sql | EXISTING |
| module_progress | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_module_progress_2 (id, module_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| module_progress | status | ENUM('LOCKED','AVAILABLE','IN_PROGRESS','COMPLETED') | NOT APPLICABLE | NOT NULL | 'LOCKED' | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| module_progress | enrollment_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_module_progress_1 (enrollment_id, module_id)<br>FK fk_module_progress_1 (enrollment_id, class_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| module_progress | class_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_module_progress_1 (enrollment_id, class_id)<br>FK fk_module_progress_2 (module_id, class_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| module_progress | module_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_module_progress_1 (enrollment_id, module_id)<br>UNIQUE uq_module_progress_2 (id, module_id)<br>FK fk_module_progress_2 (module_id, class_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| module_progress | is_mastered | BOOLEAN | SIGNED | NOT NULL | 0 | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| module_progress | started_at | DATETIME | NOT APPLICABLE | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| module_progress | completed_at | DATETIME | NOT APPLICABLE | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| module_progress | updated_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| material_progress | module_progress_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (module_progress_id, material_id)<br>FK fk_material_progress_1 (module_progress_id, module_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| material_progress | material_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (module_progress_id, material_id)<br>FK fk_material_progress_2 (material_id, module_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| material_progress | module_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_material_progress_1 (module_progress_id, module_id)<br>FK fk_material_progress_2 (material_id, module_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| material_progress | completed_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| project_progress | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_project_progress_2 (id, project_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| project_progress | status | ENUM('LOCKED','AVAILABLE','SUBMITTED','IN_REVIEW','REVISION_REQUESTED','APPROVED','REVISION_LIMIT') | NOT APPLICABLE | NOT NULL | 'LOCKED' | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| project_progress | current_attempt_no | TINYINT UNSIGNED | UNSIGNED | NOT NULL | 0 | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| project_progress | max_attempts | TINYINT UNSIGNED | UNSIGNED | NOT NULL | 4 | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| project_progress | module_progress_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_project_progress_1 (module_progress_id)<br>FK fk_project_progress_1 (module_progress_id, module_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| project_progress | module_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_project_progress_1 (module_progress_id, module_id)<br>FK fk_project_progress_2 (project_id, module_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| project_progress | project_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_project_progress_2 (id, project_id)<br>FK fk_project_progress_2 (project_id, module_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| project_progress | updated_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempts | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_quiz_attempts_1 (id, quiz_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempts | status | ENUM('IN_PROGRESS','PASSED','FAILED') | NOT APPLICABLE | NOT NULL | 'IN_PROGRESS' | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempts | module_progress_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | INDEX idx_quiz_attempts_daily (module_progress_id, started_at)<br>FK fk_quiz_attempts_1 (module_progress_id, module_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempts | module_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_quiz_attempts_1 (module_progress_id, module_id)<br>FK fk_quiz_attempts_2 (quiz_id, module_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempts | quiz_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_quiz_attempts_1 (id, quiz_id)<br>FK fk_quiz_attempts_2 (quiz_id, module_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempts | pass_percent | TINYINT UNSIGNED | UNSIGNED | NOT NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempts | questions_per_attempt | TINYINT UNSIGNED | UNSIGNED | NOT NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempts | started_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | INDEX idx_quiz_attempts_daily (module_progress_id, started_at) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempts | deadline_at | DATETIME | NOT APPLICABLE | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempts | finished_at | DATETIME | NOT APPLICABLE | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempts | score_percent | DECIMAL(5,2) | SIGNED | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempts | timed_out | BOOLEAN | SIGNED | NOT NULL | 0 | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempts | open_key | BIGINT UNSIGNED | UNSIGNED | NULL | none | IF(status = 'IN_PROGRESS', module_progress_id, NULL) (STORED) | UNIQUE uqg_quiz_attempts_1 (open_key) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempt_answers | attempt_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (attempt_id, quiz_question_id)<br>UNIQUE uq_quiz_attempt_answers_1 (attempt_id, position)<br>FK fk_quiz_attempt_answers_1 (attempt_id, quiz_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempt_answers | quiz_question_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (attempt_id, quiz_question_id)<br>FK fk_quiz_attempt_answers_2 (quiz_id, quiz_question_id)<br>FK fk_quiz_attempt_answers_3 (quiz_question_id, selected_option_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempt_answers | position | SMALLINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_quiz_attempt_answers_1 (attempt_id, position) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempt_answers | quiz_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_quiz_attempt_answers_1 (attempt_id, quiz_id)<br>FK fk_quiz_attempt_answers_2 (quiz_id, quiz_question_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempt_answers | selected_option_id | BIGINT UNSIGNED | UNSIGNED | NULL | none | none | FK fk_quiz_attempt_answers_3 (quiz_question_id, selected_option_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempt_answers | is_correct | BOOLEAN | SIGNED | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| quiz_attempt_answers | answered_at | DATETIME | NOT APPLICABLE | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| submissions | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_submissions_2 (id, rubric_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| submissions | attempt_no | TINYINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_submissions_1 (project_progress_id, attempt_no) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| submissions | status | ENUM('SUBMITTED','IN_REVIEW','REVIEWED') | NOT APPLICABLE | NOT NULL | 'SUBMITTED' | none | INDEX idx_submissions_sla (status, submitted_at) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| submissions | project_progress_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_submissions_1 (project_progress_id, attempt_no)<br>FK fk_submissions_1 (project_progress_id, project_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| submissions | project_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_submissions_1 (project_progress_id, project_id)<br>FK fk_submissions_2 (rubric_id, project_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| submissions | rubric_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_submissions_2 (id, rubric_id)<br>FK fk_submissions_2 (rubric_id, project_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| submissions | file_id | BIGINT UNSIGNED | UNSIGNED | NULL | none | none | FK fk_submissions_3 (file_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| submissions | link_url | VARCHAR(500) | NOT APPLICABLE | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| submissions | note | TEXT | NOT APPLICABLE | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| submissions | submitted_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | INDEX idx_submissions_sla (status, submitted_at) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| submissions | open_progress_key | BIGINT UNSIGNED | UNSIGNED | NULL | none | IF(status <> 'REVIEWED', project_progress_id, NULL) (STORED) | UNIQUE uqg_submissions_1 (open_progress_key) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_assignments | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_review_assignments_1 (id, submission_id, mentor_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_assignments | status | ENUM('ACTIVE','COMPLETED','REASSIGNED') | NOT APPLICABLE | NOT NULL | 'ACTIVE' | none | INDEX idx_review_assignments_mentor (mentor_id, status) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_assignments | submission_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_review_assignments_1 (id, submission_id, mentor_id)<br>FK fk_review_assignments_1 (submission_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_assignments | mentor_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_review_assignments_1 (id, submission_id, mentor_id)<br>INDEX idx_review_assignments_mentor (mentor_id, status)<br>FK fk_review_assignments_2 (mentor_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_assignments | assigned_by | BIGINT UNSIGNED | UNSIGNED | NULL | none | none | FK fk_review_assignments_3 (assigned_by) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_assignments | assigned_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_assignments | due_at | DATETIME | NOT APPLICABLE | NOT NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_assignments | completed_at | DATETIME | NOT APPLICABLE | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_assignments | active_submission_key | BIGINT UNSIGNED | UNSIGNED | NULL | none | IF(status = 'ACTIVE', submission_id, NULL) (STORED) | UNIQUE uqg_review_assignments_1 (active_submission_key) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_reviews_1 (id, rubric_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | status | ENUM('DRAFT','FINAL','SUPERSEDED') | NOT APPLICABLE | NOT NULL | 'DRAFT' | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | submission_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_reviews_1 (submission_id, rubric_id)<br>FK fk_reviews_2 (assignment_id, submission_id, reviewer_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | rubric_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_reviews_1 (id, rubric_id)<br>FK fk_reviews_1 (submission_id, rubric_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | assignment_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_reviews_2 (assignment_id, submission_id, reviewer_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | reviewer_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_reviews_2 (assignment_id, submission_id, reviewer_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | superseded_by | BIGINT UNSIGNED | UNSIGNED | NULL | none | none | FK fk_reviews_3 (superseded_by) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | total_score | DECIMAL(5,2) | SIGNED | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | verdict | ENUM('APPROVED','REVISION') | NOT APPLICABLE | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | approve_threshold | TINYINT UNSIGNED | UNSIGNED | NOT NULL | 75 | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | feedback | TEXT | NOT APPLICABLE | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | reviewed_at | DATETIME | NOT APPLICABLE | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | superseded_at | DATETIME | NOT APPLICABLE | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | created_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| reviews | current_key | BIGINT UNSIGNED | UNSIGNED | NULL | none | IF(status <> 'SUPERSEDED', submission_id, NULL) (STORED) | UNIQUE uqg_reviews_1 (current_key) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_scores | review_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (review_id, criterion_id)<br>FK fk_review_scores_1 (review_id, rubric_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_scores | criterion_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (review_id, criterion_id)<br>FK fk_review_scores_2 (rubric_id, criterion_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_scores | score | TINYINT UNSIGNED | UNSIGNED | NOT NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_scores | rubric_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | FK fk_review_scores_1 (review_id, rubric_id)<br>FK fk_review_scores_2 (rubric_id, criterion_id) | 0005 0005_domain_e_progres_review.sql | EXISTING |
| review_scores | comment | VARCHAR(500) | NOT APPLICABLE | NULL | none | none | none | 0005 0005_domain_e_progres_review.sql | EXISTING |
| certificates | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id)<br>UNIQUE uq_certificates_4 (id, enrollment_id, version_no) | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | certificate_code | VARCHAR(20) | NOT APPLICABLE | NOT NULL | none | none | UNIQUE uq_certificates_1 (certificate_code) | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | status | ENUM('ISSUED','REVOKED') | NOT APPLICABLE | NOT NULL | 'ISSUED' | none | none | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | version_no | TINYINT UNSIGNED | UNSIGNED | NOT NULL | 1 | none | UNIQUE uq_certificates_3 (enrollment_id, version_no)<br>UNIQUE uq_certificates_4 (id, enrollment_id, version_no) | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | replaced_by_version | TINYINT UNSIGNED | UNSIGNED | NULL | none | none | FK fk_certificates_3 (replaced_by_id, enrollment_id, replaced_by_version) | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | revoke_reason | ENUM('PLAGIARISM','POLICY_VIOLATION','ISSUED_IN_ERROR','DATA_CORRECTION','OWNER_REQUEST') | NOT APPLICABLE | NULL | none | none | none | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | enrollment_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_certificates_3 (enrollment_id, version_no)<br>UNIQUE uq_certificates_4 (id, enrollment_id, version_no)<br>FK fk_certificates_1 (enrollment_id)<br>FK fk_certificates_3 (replaced_by_id, enrollment_id, replaced_by_version) | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | revoked_by | BIGINT UNSIGNED | UNSIGNED | NULL | none | none | FK fk_certificates_2 (revoked_by) | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | replaced_by_id | BIGINT UNSIGNED | UNSIGNED | NULL | none | none | UNIQUE uq_certificates_2 (replaced_by_id)<br>FK fk_certificates_3 (replaced_by_id, enrollment_id, replaced_by_version) | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | issued_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | revoked_at | DATETIME | NOT APPLICABLE | NULL | none | none | none | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | revoke_note | VARCHAR(500) | NOT APPLICABLE | NULL | none | none | none | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | holder_name | VARCHAR(120) | NOT APPLICABLE | NOT NULL | none | none | none | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | class_title | VARCHAR(160) | NOT APPLICABLE | NOT NULL | none | none | none | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | mentor_name | VARCHAR(120) | NOT APPLICABLE | NOT NULL | none | none | none | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | completed_at | DATETIME | NOT APPLICABLE | NOT NULL | none | none | none | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| certificates | issued_enrollment_key | BIGINT UNSIGNED | UNSIGNED | NULL | none | IF(status = 'ISSUED', enrollment_id, NULL) (STORED) | UNIQUE uqg_certificates_1 (issued_enrollment_key) | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| satisfaction_surveys | id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | PK PRIMARY (id) | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| satisfaction_surveys | rating | TINYINT UNSIGNED | UNSIGNED | NOT NULL | none | none | none | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| satisfaction_surveys | enrollment_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL | none | none | UNIQUE uq_satisfaction_surveys_1 (enrollment_id)<br>FK fk_satisfaction_surveys_1 (enrollment_id) | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| satisfaction_surveys | comment | VARCHAR(1000) | NOT APPLICABLE | NULL | none | none | none | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |
| satisfaction_surveys | created_at | DATETIME | NOT APPLICABLE | NOT NULL | CURRENT_TIMESTAMP | none | none | 0006 0006_domain_f_pencapaian_sertifikat.sql | EXISTING |

## New Program Domain tables without approved field dictionaries

Sprint 5A and Decision Log K-39 establish entity boundaries and selected ownership tuples. They do not provide a complete approved column definition for each new table. No fields are fabricated here. Each table requires review of column names, types, signedness, nullability, defaults, generated expressions, and keys before DDL.

| Table | Fields | Supported key/FK design | Status |
|---|---|---|---|
| programs | Descriptive/catalog fields, slug normalization and mutable title policy | PK id; UNIQUE slug and UNIQUE (id,career_path_id) proposed; FK career_path_id -> career_paths(id). Exact field-level types/nullability partly pending. | PENDING_OWNER_DECISION / PENDING_TECHNICAL_REVIEW |
| program_skills | All fields beyond the proposed ownership tuple | UNIQUE (program_id,skill_id); composite FKs to programs(id,career_path_id) and path_skills(career_path_id,skill_id). | PENDING_TECHNICAL_REVIEW |
| curriculum_versions | Status vocabulary/transition fields, version number, title snapshot fields and timestamps | K-32 generated published_program_id uniqueness guard; UNIQUE (program_id,version_no), UNIQUE (id,career_path_id), ownership tuple to programs. Snapshot Option B remains recommendation only. | PENDING_OWNER_DECISION / PENDING_TECHNICAL_REVIEW |
| lessons | Requiredness, criteria/evidence representation and other content fields | K-39 says Lesson belongs to Module; ordered position proposed in 5A. K-41 criteria schema unresolved. | PENDING_OWNER_DECISION / BLOCKED by K-41 |
| lesson_resources | Resource type, locator/file relation, access/rights metadata and lifecycle fields | Lesson ownership supported; resource policy/fields are not. | PENDING_OWNER_DECISION / PENDING_TECHNICAL_REVIEW |
| lesson_progress | Status, timestamps, evidence fields and exact historical owner tuple | UNIQUE (enrollment_id,lesson_id) proposed; composite ownership must preserve original Class/Version and align with Module/Lesson. | PENDING_TECHNICAL_REVIEW |
| lesson_reflections | Body/content limits, edit history and timestamp fields | UNIQUE (enrollment_id,lesson_id) proposed under K-13; exact fields pending. | PENDING_OWNER_DECISION / PENDING_TECHNICAL_REVIEW |

## Approved target deltas and transition columns

| Table | Column | Type | Signedness | Nullability | Default | Generated | Key | Source | Status |
|---|---|---|---|---|---|---|---|---|---|
| enrollments | attempt_no | INT UNSIGNED | UNSIGNED | NULL during EXPAND; NOT NULL final | none | none | CHECK `attempt_no > 0`; final UNIQUE `(user_id,class_id,attempt_no)` replaces legacy pair key | Decision Log K-06; Sprint 5B-F | DECIDED / DESIGNED; MySQL NOT VERIFIED |
| enrollments | archived_at | DATETIME | NOT APPLICABLE | NULL | none | none | Conditional K-09 CHECK member | Decision Log K-09/K-26 | DECIDED / DESIGNED; preflight required |
| enrollments | archived_by | BIGINT UNSIGNED | UNSIGNED | NULL | none | none | FK `fk_enrollments_archived_by` to `users(id)`; supporting `idx_enrollments_archived_by` | Decision Log K-09; Sprint 5B-F | DECIDED / DESIGNED; preflight required |
| enrollments | archive_reason | VARCHAR(500) | NOT APPLICABLE | NULL | none | none | Conditional K-09 CHECK member | Decision Log K-09; Sprint 5B-C owner decision | DECIDED / DESIGNED; preflight required |
| classes | curriculum_version_id | BIGINT UNSIGNED (candidate) | UNSIGNED (candidate) | NULL only for approved legacy Class during EXPAND; target final NOT NULL after mapping | none | none | UNIQUE `(curriculum_version_id)` under K-39; composite FK `(curriculum_version_id,career_path_id)` | Decision Log K-39; Sprint 5A/B1 | DESIGNED; type/nullability cutover NOT VERIFIED |
| modules | curriculum_version_id | BIGINT UNSIGNED (candidate) | UNSIGNED (candidate) | NULL only for approved unmapped legacy Module during EXPAND; target final NOT NULL after mapping | none | none | UNIQUE `(curriculum_version_id,position)` candidate; Version/Path and mapped Class triple FKs | Decision Log K-39; Sprint 5A/B1 | DESIGNED; type/nullability cutover NOT VERIFIED |
| modules | class_id | BIGINT UNSIGNED | UNSIGNED | NOT NULL in 0003; nullable transition candidate; retire only after ownership/history/consumer handoff | none | none | Existing Class/Path FK and tuple keys retained during transition | Migration 0003; Sprint 5A/B1 | EXISTING with transition delta DESIGNED; not changed in 0001-0008 |
| project_progress | current_attempt_no | BIGINT UNSIGNED (target) | UNSIGNED | NOT NULL (preserved from source) | 0 (preserved from source) | none | Existing tuple/attempt guards remain; target counter design per K-42 | Decision Log K-42; Migration 0005 source | DECIDED target type; migration delta NOT VERIFIED |
| project_progress | max_attempts | TINYINT UNSIGNED (source; target type pending confirmation) | UNSIGNED | NULL target | none target (removes source default 4) | none | Existing bound CHECK requires review for NULL semantics | Decision Log K-42; Migration 0005 source | DECIDED nullability/default behavior; target type PENDING_TECHNICAL_REVIEW |
| submissions | attempt_no | BIGINT UNSIGNED (target) | UNSIGNED | NOT NULL (preserved from source) | none | none | Existing UNIQUE `(project_progress_id,attempt_no)` history key remains | Decision Log K-42; Migration 0005 source | DECIDED target type; migration delta NOT VERIFIED |

## Sprint 5B-G field closure supplement

The field-by-field audit is in [SPRINT_5B_G_PROGRAM_DOMAIN_FIELD_CLOSURE.md](SPRINT_5B_G_PROGRAM_DOMAIN_FIELD_CLOSURE.md). It adds no schema fields and does not promote a candidate to an approved physical definition. The closure result is **partial for all seven tables**:

| Table | Supported field/relationship evidence | Still open |
|---|---|---|
| `programs` | Candidate `id`, required `career_path_id`; `programs` is canonical | Slug/title policy, descriptive fields, types, defaults, full keys |
| `program_skills` | Candidate required `(program_id,career_path_id,skill_id)` ownership tuple | Full attributes, exact types and association keys/indexes |
| `curriculum_versions` | Program/Path ownership; K-32 generated published Program guard candidate | Version lifecycle/ordinal, snapshot fields, exact keys and status transitions |
| `lessons` | Module owner; ordered position candidate | K-41 criteria, requiredness, evidence, content/lifecycle fields |
| `lesson_resources` | Lesson/Module ownership candidate | Identity strategy, resource type, locator, rights, visibility and lifecycle |
| `lesson_progress` | Historical Enrollment/Class/Version/Module/Lesson tuple candidate | Identity, state/evidence columns, exact candidate parents and K-41-dependent completion |
| `lesson_reflections` | K-13 one-per Enrollment/Lesson; plain-text semantics and history limits | Identity, body SQL definition, exact parent keys and nullability |

K-14/K-15/K-16/K-17 constrain service behavior; they do not authorize extra physical fields. K-41 publication criteria remain blocked. Therefore target `catalog_complete` remains false and the target is not ready to freeze.

Sprint 5B-H reconciles detailed status and owner-decision dependencies in [SPRINT_5B_H_PROGRAM_DOMAIN_SCHEMA_CLOSURE.md](SPRINT_5B_H_PROGRAM_DOMAIN_SCHEMA_CLOSURE.md). The 2026-11-22 PO-H01–PO-H10 ratification is recorded in [Decision Log §J](DECISION_LOG.md) and summarized in the Sprint 5B-I report. It approves business semantics but does not convert incomplete candidates to DDL.

## Sprint 5B-I owner decision supplement — 2026-11-22

The following semantic decisions are approved. This supplement does not supply missing physical field names or types; all such details remain pending technical review unless explicitly listed as an approved semantic type.

| Entity / property | DECIDED semantics | Remaining physical or data status |
|---|---|---|
| `programs.slug` | Globally unique lowercase URL-safe value; editable while DRAFT; immutable after publication. | Length, collation, SQL type, unique-key definition and alias policy remain open. |
| `programs.title`, `description` | Title required, description optional; no Program publication status; public availability derives from qualifying PUBLISHED Version. | Column types, lengths, collation/defaults remain open. |
| `curriculum_versions.version_no` | Positive `INT UNSIGNED`, unique per Program, transactional Program-row-lock allocation, no reuse, gaps allowed. | Constraint naming, overflow handling and verified allocator remain open. |
| Version lifecycle/title | DRAFT/PUBLISHED/ARCHIVED; atomic Version/Class publication; archive prior Version in same transaction; Class status separate and old Class not auto-archived; immutable publication title snapshot; current Program title for catalog. | Exact field/key/check/transition definitions and historical snapshot evidence remain open. Preserve K-32/K-39 separately. |
| `lessons` | Stable `BIGINT UNSIGNED` ID, Module-owned, positive unique per-Module position; every pilot Lesson required and explicit requiredness; lifecycle follows Version; K-14 order; published edits require a new Version. | Content shape unspecified; K-41 criteria/evidence/validator remains BLOCKED. |
| `lesson_resources` | Exactly one system-managed File or valid HTTP/HTTPS locator; external link only; no server fetch/proxy/preview; enforce Lesson authorization and hide locked resources; validate File ownership/readiness. | Physical locator/key/check definitions and legacy mapping remain open. |
| `lesson_progress` | Stable `BIGINT UNSIGNED` ID, unique Enrollment/Lesson record, full historical ownership tuple; server-only status/timestamps; no lock field/client completion/evidence before K-41; completed stays complete when reopened; reopen only while ACTIVE. | Exact columns, status vocabulary, timestamps and FK/index definitions remain open. |
| `lesson_reflections` | K-13 reaffirmed: one unscored plain-text response per Enrollment/Lesson, trimmed configurable 20–2,000 characters, K-13 lifecycle, latest answer active, no revision table, not required for every Lesson. | Physical key/body type/column names/nullability/timestamps remain open; no particular PK or SQL text type was approved. |
| Legacy mappings | Immutable owner-approved source-ID ledger; quarantine ambiguous/orphan/unproven rows; no heuristic/latest-Version mapping; preserve legacy rows. | Policy DECIDED; row-level mappings and source-data preflight PENDING. Migration NOT AUTHORIZED. |

The target dictionary remains partial and `catalog_complete` remains false. MySQL behavior is NOT VERIFIED; this semantic supplement is not a schema freeze approval.

## Scope and interpretation

- `module_progress`, `material_progress`, and listed quiz/project/review/certificate tables above are included column-by-column from existing migrations; future widening such as K-42 remains a target change and is called out in the Sprint 5B-F report.
- Existing migration columns are not a proposal to rename or delete them. Migrations 0001-0008 remain immutable.
- K-06 changes `enrollments.attempt_no` only in the separate forward-only draft. K-42 `project_progress.current_attempt_no` and `submissions.attempt_no` remain `BIGINT UNSIGNED` in target design; immutable source is preserved until a later forward-only change.
- `published_path_key`, `modules.class_id`, and legacy progress tuples remain during expand/contract compatibility until data mapping and consumer handoff are verified.
