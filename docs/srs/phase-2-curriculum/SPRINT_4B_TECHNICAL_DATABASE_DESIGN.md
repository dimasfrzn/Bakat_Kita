# Sprint 4B — Technical Database Design & Migration Readiness

**Status:** technical proposal only. No migration, DDL, schema, application, API, seed, configuration, or data was changed.
**Review basis:** approved concept in `PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md`; product decisions K-01–K-42 in `DECISION_LOG.md` remain authoritative.
**Readiness:** **BLOCKED** for migration. The relational direction is sufficiently specified for review, but historical target-environment mappings and lesson completion-criteria representation/content are not yet proven or approved.

## 1. Scope and evidence

This document translates the Program domain proposal into a MySQL 8.4 design and migration-readiness assessment. SQL fragments are non-executable design examples. This file does not authorize schema or application implementation.

Sources inspected:

- `DECISION_LOG.md` (K-01–K-42; especially K-01–K-17, K-32–K-34, K-39 and K-41).
- `PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md`.
- `DATABASE_DESIGN_PROPOSAL.md`, `API_DESIGN_PROPOSAL.md`, and `AUDIT_TAHAP_5_REPORT.md`.
- `bakatkita-db/db/contract/schema-contract.json`.
- Historical migrations `0001`–`0008` (read only).
- Current application references in `app/api/enrollments/route.js`, `app/api/roadmap/route.js`, `app/api/dashboard/route.js`, `app/api/skill-gaps/route.js`, `app/(public)/program-belajar/[slug]/page.js`, and `lib/elearning/course-catalog.js`.

Current read-only verification on 22 November 2026:

- `node bakatkita-db/db/verify-schema.js` against `bakatkita_dev` returned MySQL **8.4.3**, **53** domain tables, **90** foreign keys (**34** composite), **64** unique keys, **16** generated columns, **12** enforced checks, and **0** non-standard FK targets; result: **schema sesuai contract**.
- Read-only `information_schema` inspection confirmed the types and metadata summarized below. Exact counts on the inspected learning content and transaction tables were all zero: `classes`, `class_moderations`, `modules`, `materials`, `projects`, `rubrics`, `rubric_criteria`, `enrollments`, `roadmaps`, `roadmap_items`, `module_progress`, `material_progress`, `quizzes`, `quiz_attempts`, `quiz_attempt_answers`, `project_progress`, `submissions`, `review_assignments`, `reviews`, and `review_scores`.
- The zero-row finding applies only to the local `bakatkita_dev` environment inspected now. It is not evidence that staging or production is empty.
- The verifier validates table counts, FK definitions/rules, unique keys, generated expressions, and checks. It is not a complete column-definition verifier; live column metadata was read separately. No credentials or secret values are included here.

## 2. Existing schema and application dependencies

All existing identifiers used in this domain are `BIGINT UNSIGNED AUTO_INCREMENT` (or matching unsigned FK columns), unless noted. Existing FKs inspected use `ON DELETE RESTRICT ON UPDATE RESTRICT`.

| Existing table | Current shape relevant to this design | Current candidate keys / constraints | Migration and application consequence |
|---|---|---|---|
| `career_paths` | `id BIGINT UNSIGNED`; `slug VARCHAR(80)`; `name VARCHAR(120)`; description; active flag; timestamps. | PK `id`; unique slug and name. | Remains the Career Path identity. |
| `skills`, `path_skills` | Skill PK `id`; `path_skills` PK `(career_path_id,skill_id)`; `target_level TINYINT UNSIGNED`; `weight DECIMAL(4,2)`. | `path_skills` FKs to `career_paths` and `skills`. | Program coverage must point into `path_skills`; do not copy its target or weight. |
| `classes` | `id`; `status ENUM(DRAFT,PENDING_MODERATION,PUBLISHED,REJECTED,ARCHIVED)`; `career_path_id`; required `owner_mentor_id`; title/description; `published_at`; generated `published_path_key`. | PK `id`; candidate `(id,career_path_id)`; unique generated published-Path key; FKs to Path and `mentor_profiles`. | Existing published-per-Path guard conflicts with multiple Programs on one Path and must transition only after replacement integrity is in place. Owner/moderation fields remain. |
| `class_moderations` | Class reference, pending/approved/rejected decision, optional `reviewed_by`, notes and times; generated open-Class key. | One open moderation per Class; FKs to Class and User. | Preserve moderation history and references; do not reshape as part of the curriculum ownership migration. |
| `modules` | `class_id`, `career_path_id`, `primary_skill_id`, title/summary, `position SMALLINT UNSIGNED`, `is_active`; generated `active_skill_key`. | Candidate `(id,class_id)`; FK `(class_id,career_path_id)` to Class and `(career_path_id,primary_skill_id)` to `path_skills`; unique `(class_id,active_skill_key)`. | Target ownership moves to `curriculum_version_id`. Existing uniqueness currently prevents repeated active primary skills in a Class; K-39 allows repeats, so replace only after consumers and data are checked. |
| `materials` | `module_id`, optional `file_id`, `material_type ENUM(TEXT,VIDEO_LINK,FILE)`, title, optional text/URL, `position`. | Candidate `(id,module_id)`; FKs to Module and File. | Retain existing materials and IDs; map to Lessons only when a reviewed deterministic mapping exists. |
| `projects`, `rubrics`, `rubric_criteria` | One Project per Module; versioned rubric/current generated key; criteria with name/description/weight/position. | Composite candidates `(id,module_id)`, `(id,project_id)`, `(rubric_id,id)`. | Keep project/review lineage attached to the same Module IDs. No project or rubric content is created by this design. |
| `enrollments` | `id`, status, `user_id`, `class_id`, timestamps, generated active-user key. | Unique `(user_id,class_id)`, candidate `(id,class_id)`, one active enrollment per user. | `class_id` remains the enrollment anchor. K-06 later requires its specified attempt change; that is a separate migration concern and must not be silently bundled. |
| `roadmaps`, `roadmap_items` | Roadmap carries enrollment and Class; item carries Class and Module plus position/gap/priority/mastered. | Composite FKs bind roadmap to enrollment/Class and item to roadmap/Class and Module/Class. | Replace Module/Class ownership proof with explicit Class/Version and Module/Version proof while preserving old roadmap rows and positions. |
| `module_progress`, `material_progress` | Module progress has enrollment, class, module, state and timestamps; material progress has module-progress/material/module. | Composite FKs enforce same enrollment/Class and Module/Class; material progress enforces same Module. | Add Version context to new Program progress rows; preserve existing IDs/state. Lesson progress is not present. |
| `quizzes`, `quiz_attempts`, `quiz_attempt_answers` | One quiz per Module; attempts bind module progress, module and quiz; answers bind attempt, quiz, question and option. | Composite FKs enforce existing module relationship; generated unique open-attempt key; ordered answer uniqueness. | Preserve quiz history and keep K-17 semantics. No attempt table is proposed. |
| `project_progress`, `submissions`, `review_assignments`, `reviews`, `review_scores` | Existing module-progress/project/submission/review graph; attempt number currently `TINYINT UNSIGNED`; generated keys protect open submission, active assignment, and current review. | Composite FKs preserve project/module, submission/rubric, assignment/reviewer and review-score/rubric consistency; all FKs RESTRICT. | Preserve the graph and IDs. K-42 attempt representation changes remain a separate coordinated forward migration; they are not required to model Program ownership itself. |

### 2.1 Existing application coupling

The enrollment route selects a published Class by `career_path_id`, queries active Modules with `modules.class_id`, creates roadmap items and module progress with Class IDs, and initializes progress in a transaction. Roadmap, Dashboard and Skill Gap queries join Modules through `class_id`; Program detail currently resolves a published Class from a local catalog entry and Career Path. These are direct dependencies to update in a coordinated rollout.

Repository search did not find a module-quiz or submission service/API implementation in the existing application paths examined for the earlier Stage 5 audit. Their records exist in the database design, but database presence is not proof of application behavior. This migration design does not add or change API behavior.

## 3. Target relationships and key strategy

```text
career_paths 1 ── N programs 1 ── N curriculum_versions 1 ── N modules 1 ── N lessons
                                                    │ 1
                                                    │
                                                    0..1 classes 1 ── N enrollments
```

`Class` is the publication/delivery pair, not the parent of Modules. A draft version may exist without a Class. A published version requires exactly one valid Class and both records must be `PUBLISHED`; enrollment remains anchored to `class_id` and thereby pins the participant to a version. Career Discovery stays optional; Skill Assessment continues using the Path’s complete `path_skills` set as the K-06 enrollment prerequisite.

### 3.1 Naming conflict to resolve in the docs

The newer Sprint 4A architecture and this Sprint 4B design use **`programs`**. The older `DATABASE_DESIGN_PROPOSAL.md` and the schema-change outline in `DECISION_LOG.md` §C use **`learning_programs`**, while K-39 in that same Decision Log names **`programs`**. This is an internal conflict in an authoritative source, not solely a historical-document difference. Do not create both tables. The provisional technical recommendation is `programs` to match K-39 and Sprint 4A, but the physical table name remains **BLOCKED** until the Product Owner reconciles the Decision Log. API paths such as `/api/learning-programs` are route names and do not determine the table name.

### 3.2 Composite key rationale

MySQL 8.4 requires referenced composite FK columns to be backed by a matching primary or unique candidate key. Retain/create these candidate keys deliberately:

- `programs(id, career_path_id)` for version ownership.
- `curriculum_versions(id, career_path_id)` for Class and Module path consistency.
- `classes(id, career_path_id)` during legacy compatibility and `classes(id, curriculum_version_id)` for proposed learner-journey checks. The three-column `(id,curriculum_version_id,career_path_id)` candidate proposed in Sprint 4B is not referenced by the current FK set; omit it unless a later reviewed FK uses that exact key.
- `modules(id, curriculum_version_id)` for roadmap/progress/project/quiz consistency.
- `lessons(id, module_id)` for lesson progress and resources.
- Existing `(enrollment_id,class_id)`, `(roadmap_id,class_id)`, and `(module_progress_id,module_id)` candidate keys remain as needed.

All FK component types must match exactly, including `UNSIGNED`, order and integer width. For the new IDs/context columns use `BIGINT UNSIGNED`; use `INT UNSIGNED` for version numbers, `SMALLINT UNSIGNED` for positions, `VARCHAR`/`TEXT` consistent with existing content fields, `DATETIME` with existing default conventions, `ENUM` only for approved finite lifecycle states, and `JSON` only where structured criteria are approved. Existing FK actions stay RESTRICT; no cascade is proposed.

## 4. Proposed table designs

The fields and constraints below are a recommended review target, not deployed facts. Timestamps follow the existing convention: `created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP`, `updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`.

### 4.1 `programs`

| Column | Type | Null/default | Constraint or purpose |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | NOT NULL, auto-increment | PK. |
| `career_path_id` | `BIGINT UNSIGNED` | NOT NULL | FK to `career_paths(id)`; one Program has exactly one Path. |
| `slug` | `VARCHAR(100)` | NOT NULL | Stable URL identity; unique. Rename policy remains a product/operations decision. |
| `title` | `VARCHAR(160)` | NOT NULL | Catalog title. |
| `summary` | `TEXT` | NULL | Optional summary; no fabricated content. |
| `status` | `ENUM('DRAFT','ACTIVE','ARCHIVED')` | NOT NULL DEFAULT `DRAFT` | Program lifecycle, separate from version publication. |
| `is_visible` | `BOOLEAN` | NOT NULL DEFAULT `0` | Explicit catalog visibility; service requires an allowed lifecycle state too. |
| `created_at`, `updated_at` | `DATETIME` | standard timestamps | Audit timestamps. |

Keys: PK `(id)`; UNIQUE `(slug)`; candidate UNIQUE `(id,career_path_id)`; index `(career_path_id,status,is_visible)`; CHECK `CHAR_LENGTH(slug)>0`. FK `career_path_id → career_paths.id`, delete/update RESTRICT. A Program’s one-Path ownership follows required FK. Counts such as 10 Programs remain planning targets, not constraints.

### 4.2 `program_skills`

| Column | Type | Null/default | Constraint or purpose |
|---|---|---|---|
| `program_id` | `BIGINT UNSIGNED` | NOT NULL | Program association. |
| `career_path_id` | `BIGINT UNSIGNED` | NOT NULL | Repeated context column required for cross-Path composite FKs. |
| `skill_id` | `BIGINT UNSIGNED` | NOT NULL | Skill in the Program’s Path. |
| `created_at` | `DATETIME` | NOT NULL DEFAULT CURRENT_TIMESTAMP | Audit timestamp. |

PK `(program_id,skill_id)`; explicit child indexes `(program_id,career_path_id)` and `(career_path_id,skill_id)`; FK `(program_id,career_path_id) → programs(id,career_path_id)` and FK `(career_path_id,skill_id) → path_skills(career_path_id,skill_id)`, both RESTRICT. This lets a Path skill be linked to many Programs on that Path. It deliberately does not duplicate `target_level` or `weight`, and does not narrow Assessment or Skill Gap to Program skills.

### 4.3 `curriculum_versions`

| Column | Type | Null/default | Constraint or purpose |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | NOT NULL, auto-increment | PK. |
| `program_id`, `career_path_id` | `BIGINT UNSIGNED` | NOT NULL | Composite ownership context. |
| `version_no` | `INT UNSIGNED` | NOT NULL | Positive sequence within Program. |
| `status` | `ENUM('DRAFT','PUBLISHED','ARCHIVED')` | NOT NULL DEFAULT `DRAFT` | Lifecycle from K-01/K-32. |
| `published_program_key` | `BIGINT UNSIGNED` | generated nullable | Conditional uniqueness guard. |
| `created_at`, `updated_at` | `DATETIME` | standard timestamps | Audit timestamps. |

PK `(id)`; UNIQUE `(program_id,version_no)`; candidate UNIQUE `(id,career_path_id)`; unique generated `(published_program_key)`; indexes `(program_id,status)` and `(program_id,career_path_id)`; CHECK `version_no>0`. Composite FK `(program_id,career_path_id) → programs(id,career_path_id)`, RESTRICT. The second index explicitly supports the composite child FK.

### 4.4 `classes`

Retain the current Class PK, Career Path, owner/mentor, title, moderation fields, lifecycle, and history. In the final target, `curriculum_version_id BIGINT UNSIGNED NOT NULL`; `career_path_id BIGINT UNSIGNED NOT NULL` remains. Add candidate key `(id,curriculum_version_id)` for composite child FKs, plus UNIQUE `(curriculum_version_id)`; add child-supporting index `(curriculum_version_id,career_path_id)` for the composite FK to Version. The unconditional unique pair enforces at most one Class for a Version in every Class status and therefore also guarantees at most one PUBLISHED Class for that Version. Do not add a second generated `published_version_key`: it would enforce a subset already guaranteed by the unconditional unique key. This does not replace `curriculum_versions.published_program_key`, which independently guards one PUBLISHED Version per Program. FK `(curriculum_version_id,career_path_id) → curriculum_versions(id,career_path_id)`; retain existing FK to Career Path and owner mentor. Keep `uq_classes_1(id,career_path_id)` if legacy/enrollment readers still need it. All FKs RESTRICT.

During expand/backfill, the new Class version column is nullable to represent unmapped legacy Classes; the unique key allows multiple NULLs. It becomes NOT NULL only after every target Class has an approved mapping and validation passes. The existing generated `published_path_key` guard is removed only after the application and replacement Program/version/Class publication rules have rolled out. K-32’s one-PUBLISHED-Class-per-Version invariant remains covered by the stronger `UNIQUE(curriculum_version_id)`; `curriculum_versions.published_program_key` separately enforces at most one PUBLISHED Version per Program.

### 4.5 `modules`

Target ownership is by `curriculum_version_id`, not Class. Keep PK `id BIGINT UNSIGNED`, `career_path_id BIGINT UNSIGNED`, `primary_skill_id BIGINT UNSIGNED`, title `VARCHAR(160)`, nullable summary `TEXT`, `position SMALLINT UNSIGNED`, `is_active BOOLEAN`, and existing timestamps. During expand/backfill add `curriculum_version_id BIGINT UNSIGNED NULL`; the final target is NOT NULL only after all Modules have a reviewed mapping and validations pass. Keys: PK `id`; UNIQUE `(id,curriculum_version_id)`; UNIQUE `(curriculum_version_id,position)`; indexes `(curriculum_version_id,career_path_id)` and `(career_path_id,primary_skill_id)`; CHECK `position>0`. FKs `(curriculum_version_id,career_path_id) → curriculum_versions(id,career_path_id)` and `(career_path_id,primary_skill_id) → path_skills(career_path_id,skill_id)`, RESTRICT; add/validate the Version FK before contract when data is mapped.

The old `class_id` and `uqg_modules_1(class_id,active_skill_key)` stay during compatibility rollout. Once all mappings, consumers, and equivalent integrity are verified, remove the old Class FK/column and generated active-skill guard. Repeated primary skills within a version are valid; unique position enforces deterministic linear order. `is_active` is retained for compatibility and is not reinterpreted as a new curriculum status.

### 4.6 `lessons` and `lesson_resources`

Recommended minimum `lessons`: `id BIGINT UNSIGNED` PK; `module_id BIGINT UNSIGNED NOT NULL`; `title VARCHAR(160) NOT NULL`; `summary TEXT NULL`; `position SMALLINT UNSIGNED NOT NULL`; standard timestamps; UNIQUE `(id,module_id)` and `(module_id,position)`; CHECK `position>0`; FK `module_id → modules.id`, RESTRICT. Lesson rows are required by default for publication validation unless an approved content specification explicitly distinguishes optional lessons. No completion state is stored on the shared content row.

`lesson_resources`: `id BIGINT UNSIGNED` PK; `lesson_id BIGINT UNSIGNED NOT NULL`; `resource_type ENUM('TEXT','VIDEO_LINK','FILE') NOT NULL`; `title VARCHAR(160) NOT NULL`; `content_text MEDIUMTEXT NULL`; `external_url VARCHAR(500) NULL`; `file_id BIGINT UNSIGNED NULL`; `position SMALLINT UNSIGNED NOT NULL`; `created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP`; UNIQUE `(lesson_id,position)`; index `(file_id)`; CHECK `position>0`; FK to Lesson and optional File, RESTRICT. No composite candidate `(id,lesson_id)` is proposed because no target FK references it. A content validation rule must require a valid source compatible with `resource_type`; the exact allowed source combinations require content/product review.

K-12/K-41 require structured, server-verifiable criteria for each required Lesson and a publication gate, but K-41 says not to add an unapproved status or database column. A `completion_criteria JSON NOT NULL` column is a candidate storage shape only, **not approved DDL**. Its schema, permitted criteria by lesson type, versioning, validation, and Program 01 content require an explicit content/schema review. Until those are settled, lesson publication is **BLOCKED**. Do not invent criteria or infer them from titles.

### 4.7 Learning Journey tables and version proof

Keep `enrollments.class_id`; retain its user ownership, active-user guard, and `(id,class_id)` candidate key. Do not add a second independently mutable Program identity to Enrollment. For Program-aware rows, retain `class_id` and add `curriculum_version_id` as needed so a complete relational path can be enforced:

| Table | Version-consistency target | Preserve existing behavior |
|---|---|---|
| `roadmaps` | Candidate `(id,class_id,curriculum_version_id)`; FK `(enrollment_id,class_id) → enrollments(id,class_id)`; FK `(class_id,curriculum_version_id) → classes(id,curriculum_version_id)`. | One active roadmap and enrollment ownership; historical roadmap rows/IDs untouched. |
| `roadmap_items` | Carry Class/version context; FK to roadmap `(roadmap_id,class_id,curriculum_version_id)` and to Module `(module_id,curriculum_version_id)`. | Unique module and position per roadmap. For Program enrollments, position equals `modules.position` (K-16); legacy roadmap ordering is not rewritten. |
| `module_progress` | Carry Class/version context; FK `(enrollment_id,class_id) → enrollments`; `(class_id,curriculum_version_id) → classes`; `(module_id,curriculum_version_id) → modules`. | Unique `(enrollment_id,module_id)`, statuses and history preserved; only server computes COMPLETED (K-15). |
| `material_progress` | Existing same-Module pair remains; Module must resolve through version-bound `module_progress`. | Preserve material IDs and completed timestamps. |
| `lesson_progress` (new) | Enrollment progress references Module progress and `lessons(id,module_id)`; unique `(enrollment_id,lesson_id)`; use composite keys to prove the same Module/version. | Server checks lesson unlock order and completion criteria (K-12/K-14); no client status authority. |
| `lesson_reflections` (new) | Unique `(enrollment_id,lesson_id)` and composite FK to owned lesson progress; bind through enrollment’s Class/version. | K-13 one editable plain-text reflection; read-only after enrollment completion/archive; no history table for pilot. |
| `projects`, `project_progress`, quizzes/attempts, submissions/reviews | Existing project/quiz rows remain Module-owned; progress composite FK ties Module progress and project/quiz to the same `module_id`; module progress ties that Module to enrollment Class/version. | Keep IDs, K-17 attempt history and K-20–K-42 integrity. Do not introduce new quiz or submission tables in this migration. |

The precise Lesson-progress/reflection column set depends on approved criteria and current API contract. No new table is authorized for implementation here. All child constraints use exact `BIGINT UNSIGNED` components and unique parent candidate keys; all deletes/updates RESTRICT. Service checks remain required for ownership, sequential access, immutability, and the reciprocal published-pair condition that an FK cannot express.

## 5. Non-executable DDL review examples

These excerpts illustrate the chosen key pattern. They are **not executable migrations** and omit deployment-specific migration ordering and rollback handling.

```sql
CREATE TABLE programs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  career_path_id BIGINT UNSIGNED NOT NULL,
  slug VARCHAR(100) NOT NULL,
  title VARCHAR(160) NOT NULL,
  summary TEXT NULL,
  status ENUM('DRAFT','ACTIVE','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  is_visible BOOLEAN NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_programs_slug (slug),
  UNIQUE KEY uq_programs_id_path (id, career_path_id),
  KEY idx_programs_path_status_visibility (career_path_id, status, is_visible),
  CONSTRAINT chk_programs_slug CHECK (CHAR_LENGTH(slug) > 0),
  CONSTRAINT fk_programs_path FOREIGN KEY (career_path_id)
    REFERENCES career_paths(id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE program_skills (
  program_id BIGINT UNSIGNED NOT NULL,
  career_path_id BIGINT UNSIGNED NOT NULL,
  skill_id BIGINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (program_id, skill_id),
  KEY idx_program_skills_program_path (program_id, career_path_id),
  KEY idx_program_skills_path_skill (career_path_id, skill_id),
  CONSTRAINT fk_program_skills_program_path FOREIGN KEY (program_id, career_path_id)
    REFERENCES programs(id, career_path_id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_program_skills_path_skill FOREIGN KEY (career_path_id, skill_id)
    REFERENCES path_skills(career_path_id, skill_id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE curriculum_versions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  program_id BIGINT UNSIGNED NOT NULL,
  career_path_id BIGINT UNSIGNED NOT NULL,
  version_no INT UNSIGNED NOT NULL,
  status ENUM('DRAFT','PUBLISHED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  published_program_key BIGINT UNSIGNED GENERATED ALWAYS AS
    (CASE WHEN status = 'PUBLISHED' THEN program_id ELSE NULL END) STORED,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_curriculum_versions_program_version (program_id, version_no),
  UNIQUE KEY uq_curriculum_versions_id_path (id, career_path_id),
  UNIQUE KEY uqg_curriculum_versions_published_program (published_program_key),
  KEY idx_curriculum_versions_program_status (program_id, status),
  KEY idx_curriculum_versions_program_path (program_id, career_path_id),
  CONSTRAINT chk_curriculum_versions_version CHECK (version_no > 0),
  CONSTRAINT fk_curriculum_versions_program_path FOREIGN KEY (program_id, career_path_id)
    REFERENCES programs(id, career_path_id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

The following Lesson/resource excerpt is a **structure-only review aid**. The criteria column is annotated as pending approval and must not be implemented from this proposal alone. The final Lesson table cannot satisfy K-41 until the criteria shape and validator are approved.

```sql
CREATE TABLE lessons (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  module_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(160) NOT NULL,
  summary TEXT NULL,
  position SMALLINT UNSIGNED NOT NULL,
  /* Candidate K-12/K-41 field; schema and allowed JSON shape require approval. */
  completion_criteria JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_lessons_id_module (id, module_id),
  UNIQUE KEY uq_lessons_module_position (module_id, position),
  CONSTRAINT chk_lessons_position CHECK (position > 0),
  CONSTRAINT fk_lessons_module FOREIGN KEY (module_id)
    REFERENCES modules(id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE lesson_resources (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  lesson_id BIGINT UNSIGNED NOT NULL,
  resource_type ENUM('TEXT','VIDEO_LINK','FILE') NOT NULL,
  title VARCHAR(160) NOT NULL,
  content_text MEDIUMTEXT NULL,
  external_url VARCHAR(500) NULL,
  file_id BIGINT UNSIGNED NULL,
  position SMALLINT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_lesson_resources_lesson_position (lesson_id, position),
  KEY idx_lesson_resources_file (file_id),
  CONSTRAINT chk_lesson_resources_position CHECK (position > 0),
  CONSTRAINT fk_lesson_resources_lesson FOREIGN KEY (lesson_id)
    REFERENCES lessons(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_lesson_resources_file FOREIGN KEY (file_id)
    REFERENCES files(id) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
```

Class target constraints (existing Class fields are retained; not a complete `CREATE TABLE`):

```sql
-- Final target after every legacy row has a reviewed deterministic mapping. This is not expand DDL.
ALTER TABLE classes
  ADD COLUMN curriculum_version_id BIGINT UNSIGNED NOT NULL,
  ADD UNIQUE KEY uq_classes_curriculum_version (curriculum_version_id),
  ADD UNIQUE KEY uq_classes_id_version (id, curriculum_version_id),
  ADD KEY idx_classes_version_path (curriculum_version_id, career_path_id),
  ADD CONSTRAINT fk_classes_version_path FOREIGN KEY (curriculum_version_id, career_path_id)
    REFERENCES curriculum_versions(id, career_path_id) ON DELETE RESTRICT ON UPDATE RESTRICT;
```

The real migration adds the Class column nullable, populates and validates it, then enforces NOT NULL only in the contract phase. The unconditional unique key permits multiple NULLs during expansion. It must not run the final fragment above against an unmapped environment.

```sql
-- Expand-phase sketch: add nullable; retain class_id and old keys until compatibility proof.
ALTER TABLE modules
  ADD COLUMN curriculum_version_id BIGINT UNSIGNED NULL,
  ADD UNIQUE KEY uq_modules_id_version (id, curriculum_version_id),
  ADD UNIQUE KEY uq_modules_version_position (curriculum_version_id, position),
  ADD KEY idx_modules_version_path (curriculum_version_id, career_path_id),
  ADD CONSTRAINT chk_modules_position CHECK (position > 0),
  ADD CONSTRAINT fk_modules_version_path FOREIGN KEY (curriculum_version_id, career_path_id)
    REFERENCES curriculum_versions(id, career_path_id) ON DELETE RESTRICT ON UPDATE RESTRICT;
```

Before writing executable DDL, reconcile MySQL’s exact FK/index requirements against the live contract and run negative/concurrency checks in an isolated test database after implementation approval.

After backfill and validation, a separate contract step may apply `MODIFY curriculum_version_id BIGINT UNSIGNED NOT NULL` to both Classes and Modules. Do not execute that form before the null/orphan/path/child-reference checks in §4C.4 pass.

## 6. MySQL 8.4 validation findings

| Topic | Finding | Status |
|---|---|---|
| Engine/version | Live DB is MySQL 8.4.3, InnoDB, and matches the checked-in contract. | **READY** for this fact. |
| Unsigned composite FKs | Existing live composite relationships use `BIGINT UNSIGNED` matching candidate keys; the proposed column types follow that pattern. Contract verifier reports 0 non-standard FK targets. | **READY** as a pattern; target FKs still need post-approval validation. |
| Generated conditional unique guards | MySQL 8.4 supports indexed stored generated columns. Existing contract/live schema already verifies multiple `STORED` generated unique guards with nullable expressions, and UNIQUE permits multiple NULL values. The proposed CASE expressions are deterministic row-local expressions. | **NOT VERIFIED** as exact new expressions; they have not been applied or tested. |
| FK composite parent keys | Every composite reference target in this proposal must have an explicit matching UNIQUE candidate key in identical column order; do not depend on a non-unique prefix or implicit index. | **READY** as a design rule; each final contract addition still requires verifier coverage. |
| CHECK constraints | Live contract checks are enforced. Proposed positive-position/version checks are supported by MySQL 8.4. | **NOT VERIFIED** in the target schema because the new checks do not exist. |
| Cyclic publication requirement | FK + UNIQUE can prove a Class references an existing Version and at most one Class pairs with a Version. They cannot prove every PUBLISHED Version has a Class or that the referenced Version is PUBLISHED. | **BLOCKED** on service publication validation and atomic transaction K-32/K-34; never claim FK alone proves the reciprocal condition. |
| Published content immutability | MySQL FK/UNIQUE/CHECK do not make a published content tree immutable. | **BLOCKED** on authorized service-level mutation guard and operational enforcement design. |

Recommended publication transaction: lock the Program row; validate the candidate Version is DRAFT, its one Class pair is valid, moderation requirements are satisfied, every required Lesson has approved content and criteria, and the new Class is not already published; archive the prior published Version first, archive its paired Class, publish the new Version, then publish the new Class. Commit only if every step succeeds; otherwise roll back the complete transaction. The old Version and Class must transition consistently, with no half-published state. Enrollment uses a compatible Program-row lock protocol and consistent lock ordering. Unique keys remain race guards, not substitutes for service checks. K-32/K-34 define atomic Version/Class publication; archiving the old Class in the same transition preserves that pair lifecycle and uses the existing `ARCHIVED` Class state.

## 7. Historical migration and query audit

Migrations `0001`–`0008` are historical and remain immutable. All new database work, if approved later, must be forward-only. The local dev learning tables are empty, but target-environment occupancy remains unknown.

| Existing relation/reference | Migration source | Change required later |
|---|---|---|
| `classes.id`, `classes.career_path_id`, `published_path_key` | 0003 | Preserve IDs/owner/moderation; map each Class to Version and replace Path publication guard after version guards are active. |
| `modules.id`, `modules.class_id`, `career_path_id`, primary skill | 0003 | Preserve IDs; deterministic map to Version; keep Path-skill FK; defer removing Class owner and active-skill uniqueness until readers and references are switched. |
| `materials.module_id` | 0003 | Preserve; map materials to lessons only from approved explicit mapping. |
| Project, quiz, rubric/module references | 0003 and 0005 | Preserve every referenced Module ID and candidate key. Validate quiz/project and rubric lineage after ownership shift. |
| `enrollments.class_id`, `roadmaps`, `roadmap_items` | 0004 | Keep enrollment on Class; add version context to new roadmap structures; never rewrite saved roadmap ordering or silently rebind an enrollment. |
| `module_progress`, `material_progress` | 0005 | Preserve status/timestamps and Module IDs; attach validated Class/version proof; do not manufacture lesson completions. |
| Attempts, submissions, assignments, reviews, scores | 0005 | Preserve IDs/history and RESTRICT relationships; check composite candidate keys and K-17/K-20–K-42 behavior. |
| `career_paths` and `path_skills` | 0002 | Preserve Path/skill identities, targets, weights and assessment semantics. |

Repository query search found direct `modules.class_id` dependencies in enrollment initialization, roadmap, dashboard, Skill Gap and Program detail resolution. Search also confirmed references through `class_id`, `module_id`, roadmaps, module/material progress, projects, quizzes, submissions and review records in the migration and contract. Every reader/writer must be included in a compatibility inventory before the legacy column is removed. Do not assume search output is exhaustive for external jobs, reports or deployed clients.

## 8. Forward-only migration plan

1. **Pre-migration audit:** for each target environment separately, record MySQL version, applied migration checksums, contract match, table/column/index/FK definitions, row counts, orphan checks, and all external consumers. Inventory all Class, Module, Material, Enrollment, Roadmap, Progress, Quiz, Project, Submission, Review and File references. Do not print secrets.
2. **Backup and verification:** take a recoverable environment-specific backup under the normal operations process; verify restore before any change. Capture key counts and relationship checksums for comparison. The development zero-row result does not waive this step.
3. **Additive schema:** add `programs`, `program_skills`, `curriculum_versions`, `lessons`, `lesson_resources`, and nullable Class/Module version columns plus required candidate keys and non-conflicting indexes. Keep legacy columns and guards. Add only schema fields approved for K-12/K-41 criteria.
4. **Data mapping and backfill:** prepare a reviewed mapping from each existing Path/Class to Program/Version and each Module to Version. Preserve IDs. Map legacy materials/children only where evidence is deterministic. Do not infer solely from names, slugs, Path or ordering. Stop if any live row is ambiguous or unmapped.
5. **Validation:** validate no missing/duplicate pairs, Path consistency, skill membership, position uniqueness/order, child references, roadmap/enrollment binding and counts. For every row prove Class→Version→Program→Path and Module→Version→Path; prove all existing quiz/project/submission/review/progress records still resolve to the same Module and participant. Compare before/after counts and sample owner-scoped reads.
6. **Constraint transition:** add final composite FKs, unique candidate keys, publication guards and checks only after validation. Switch off `published_path_key` and `(class_id,active_skill_key)` only after target constraints and application paths provide equivalent approved semantics. Keep rollback/forward-repair plans for DDL operations that may implicitly commit.
7. **Application compatibility rollout:** only after separate approval, deploy code that can read both legacy and target ownership during transition, uses Program selection for new enrollments, retains `class_id`, and uses coordinated publication/enrollment locks. Switch writes before reads are removed; monitor conflict/error rates. No API behavior is changed in this proposal.
8. **Remove legacy ownership only after proof:** after all environments are mapped, all readers/writers/external consumers use Version ownership, integrity checks pass, and rollback/repair is reviewed, remove `modules.class_id` and obsolete keys in a later forward migration. Do not drop a historical migration or historical learner state.

DDL can implicitly commit in MySQL; a multi-statement migration is not assumed transactionally reversible. The operational rollout must use expand/backfill/validate/contract with backups and a tested recovery strategy.

## 9. API coexistence and compatibility (design only)

Current application `POST /api/enrollments` accepts `careerPathId` and resolves a published Class by Path. The target K-08 contract accepts `programId`. This Sprint changes neither route nor request schema.

Recommended later compatibility sequence:

1. Keep current `careerPathId` consumers working while Program catalog/detail and Program-aware enrollment are separately approved and deployed.
2. Accept `programId` for explicit selection. The server resolves only an ACTIVE/visible Program and its latest published Version/Class pair, checks exact Program/Class/Version/Path consistency, preserves authentication and K-06 assessment checks, and creates the enrollment in a transaction.
3. Continue legacy `careerPathId` only if that Path resolves to exactly one eligible published Program/Class. If zero or multiple candidates exist, return `409 PROGRAM_SELECTION_REQUIRED`; never choose arbitrarily.
4. Preserve K-05 one-global-ACTIVE enrollment. Under K-07, an ACTIVE enrollment for the requested Program is idempotently returned; an ACTIVE enrollment for another Program returns `409 ACTIVE_ENROLLMENT_EXISTS`. Use the user/program locking and unique guards required by K-06/K-07; a blind `MAX+1` is insufficient for attempt numbers.
5. Switch frontend requests to `programId`, monitor legacy traffic, then remove `careerPathId` only after clients are migrated and owner-approved.

Career Discovery remains optional for catalog, detail and Program selection. Skill Assessment is not needed to select a Program, but the existing assessment over all `path_skills` for its Career Path remains the enrollment prerequisite under K-06. A Program’s `program_skills` does not narrow that assessment or current Path-based Skill Gap calculation.

## 10. Blockers, open design points, and readiness

| Item | Status | Why it blocks or limits readiness |
|---|---|---|
| Program table naming | **BLOCKED** for decision consistency | `DATABASE_DESIGN_PROPOSAL.md` and `DECISION_LOG.md` §C say `learning_programs`; K-39 and Sprint 4A say `programs`. Reconcile the authoritative Decision Log before executable contract/migration work. |
| Program lifecycle metadata | **NOT VERIFIED** | `DRAFT/ACTIVE/ARCHIVED`, `is_visible`, and visibility/default rules are proposed fields, not lifecycle policy established in K-01–K-42. Confirm field semantics before executable DDL. |
| Lesson criteria column and allowed schema | **BLOCKED** | K-41 requires structured criteria and publication validation but forbids unapproved columns; exact criteria/content schema and validators are not approved. |
| Program 01 lesson content | **BLOCKED** | 5 Modules/25 Lessons is pilot scope, not proof of approved lesson body/resources/completion criteria. No content is invented here. |
| Target-environment mappings | **NOT VERIFIED** | Local dev has zero inspected learning rows. Staging/production counts, legacy rows, external consumers and deterministic Class/Module mappings have not been audited. |
| Generated guard expressions and final FKs | **NOT VERIFIED** | Patterns are supported by MySQL 8.4 and existing schema, but the proposed exact expressions and candidate-key set have not been applied or tested. |
| Publication, re-enrollment and concurrency behavior | **NOT VERIFIED** | No Program implementation exists; K-32/K-34 locking, rollback and race scenarios need authorized integration tests. |
| API compatibility rollout | **BLOCKED** for implementation | Current code remains Path/Class-based; K-08 Program contract and transition need coordinated frontend/backend release approval. |
| Deployed client/external query inventory | **NOT VERIFIED** | Repository search cannot prove no external reports, jobs or clients query old ownership columns. |
| Existing schema and migration immutability | **READY** | Live schema matches contract; historical 0001–0008 inspected and remain unchanged in this task. |

**Overall migration readiness: BLOCKED.** The conceptual relationship and proposed key model are reviewable; do not create or run a migration until blockers above are resolved, mappings are proven per target environment, content/criteria are approved, and owner authorizes implementation.

## 11. Scope confirmation

This Sprint 4B output was documentation only. No migration was created or run; no DDL, schema, database data, API, application code, dependency, configuration, or seed was changed. Sprint 4C below reconciles the technical recommendation while retaining the Sprint 4B audit trail. Existing working-tree changes were preserved.

## Sprint 4C — Technical Design Reconciliation

**Scope:** documentation-only reconciliation against original sources. This section supersedes conflicting Sprint 4B recommendations identified below; it does not change K-01–K-42 or authorize implementation.

### 4C.1 Findings and decision boundary

| Finding | Reconciliation | Status |
|---|---|---|
| Physical Program table name | Sprint 4A and Sprint 4B use `programs`; `DATABASE_DESIGN_PROPOSAL.md` uses `learning_programs`; critically, `DECISION_LOG.md` §C also names `learning_programs`, while its K-39 target relation names `programs`. The Decision Log was not changed. Recommend `programs` provisionally to match K-39 and Sprint 4A; do not create both tables. | **BLOCKED** pending owner reconciliation of the authoritative Decision Log’s internal naming conflict. It is not accurate to call every `learning_programs` reference merely historical. |
| API naming | `/api/learning-programs` in the API proposal is a route name, not a physical table name. Keep it unchanged absent a separate API decision. | **READY** as a distinction; no API changes. |
| Class/version unique guards | `UNIQUE(classes.curriculum_version_id)` enforces at most one Class for a Version across all Class statuses. A generated unique key for only PUBLISHED Classes enforces a subset of that rule and is redundant. | **READY**: retain the unconditional UNIQUE; omit the redundant generated Class key. Keep the separate generated `curriculum_versions.published_program_key`. |
| Composite candidate keys | Exact referenced pairs are retained; the three-column `classes(id,curriculum_version_id,career_path_id)` key is not referenced by the current Sprint 4B FK design. | **READY**: omit that unused key unless a later reviewed FK actually references the exact triple. Keep `classes(id,curriculum_version_id)` for child FKs and current `(id,career_path_id)` only while legacy Module FK consumers require it. |
| Expand/backfill nullability | Sprint 4B clearly staged Class nullable, but its Module paragraph and SQL fragment could be read as adding Module `curriculum_version_id NOT NULL` immediately. | **READY**: both new ownership columns are nullable during expand/backfill; both become NOT NULL only in contract after verified mapping. |
| Draft Module writes during compatibility | Existing `modules.class_id` is NOT NULL, while a draft Version may have no Class. | **NOT VERIFIED**: rollout must either defer writing Version-owned Modules until a Class exists or relax/retire the legacy ownership requirement after reader compatibility is proven. Do not assume either behavior silently. |
| Publication pair lifecycle | K-32/K-34 require atomic Version/Class publication and lock-compatible enrollment. Class already has `ARCHIVED`; the requested old-pair transition adds no new state. | **READY** as a transaction recommendation; exact service behavior remains unimplemented and unverified. |
| Lesson criteria storage | A JSON column appeared as a candidate in Sprint 4B, not as an approved schema decision. K-41 expressly prohibits inventing criteria or adding unapproved columns. | **BLOCKED**: retain as an unapproved storage option only; no criteria examples or content policy are introduced. |

The historical `DATABASE_TECHNICAL_DESIGN.md` and `API_CONTRACT.md` identify themselves as Phase 2.3 proposals superseded for current design by the Decision Log and active proposals. Their older technical content is not used to override current K decisions. `API_DESIGN_PROPOSAL.md` remains a design proposal, not evidence that its routes are implemented. The live schema contract and migrations `0001`–`0008` describe the existing Class-owned Module model, not the proposed Program schema.

### 4C.2 Publication lifecycle — target behavior

The required relationship remains:

- One Program can own many CurriculumVersions.
- At most one Version per Program is `PUBLISHED` (K-32).
- A Version may have no Class while it is DRAFT; a Version that is PUBLISHED must have exactly one valid paired Class, and that Class must also be `PUBLISHED` (K-39).
- One Version has at most one Class across all Class statuses (`UNIQUE(curriculum_version_id)`). Every paired Class references one Version and the same CareerPath; composite FK `(curriculum_version_id,career_path_id)` proves path agreement.
- Enrollment remains bound to `class_id`; the Class/Version pair pins the historical curriculum.
- Published Version content is immutable. Corrections require a new Version (K-01).

Recommended single transaction for a replacement publication, using only existing lifecycle states:

1. Lock the Program row. Enrollment and publication use a compatible lock order on that same Program row.
2. Validate that the candidate Version is `DRAFT` and belongs to the locked Program and correct CareerPath.
3. Validate that exactly one Class is paired to the candidate Version, the Class has passed required moderation, its path matches the Version, and it is not already `PUBLISHED`.
4. Validate all required Lessons have approved content and completion criteria accepted under the separately approved K-12/K-41 specification. If unavailable or invalid, abort and leave the candidate DRAFT.
5. If an older PUBLISHED Version exists, change it to `ARCHIVED` first so the Program-level unique guard is free.
6. If there was an older PUBLISHED Version, change its paired Class from `PUBLISHED` to existing status `ARCHIVED` in the same transaction.
7. Change the candidate Version from `DRAFT` to `PUBLISHED`.
8. Change the candidate paired Class to `PUBLISHED`.
9. Commit only after all steps succeed; on any validation, constraint, or write failure, roll back the whole transaction so the old published pair remains intact and the new pair is not partially published.

Readers must never observe a half-published pair. The same Program lock protocol prevents an enrollment resolver from selecting a transient publication state. `UNIQUE(curriculum_version_id)` protects the one-Class-per-Version relationship; `curriculum_versions.published_program_key` protects the independent one-PUBLISHED-Version-per-Program rule. These guards address different relationship scopes. An FK and UNIQUE cannot prove the reciprocal rule “every PUBLISHED Version has a PUBLISHED Class”; the publication service must validate it in the transaction. Archiving a Class does not remove historical participant access (K-10); access is determined by enrollment and Version rules.

### 4C.3 Classes constraint evaluation

| Constraint | Function | Diperlukan? | Alasan |
|---|---|---|---|
| `UNIQUE(curriculum_version_id)` | At most one Class is paired with a Version, regardless of Class status; therefore at most one paired PUBLISHED Class as well. Nullable during expansion permits multiple not-yet-mapped legacy Classes in MySQL. | **Yes** | Directly enforces K-39 and subsumes the generated published-Class guard. Becomes effective for every row once version mapping is complete and the column is NOT NULL. |
| Generated unique `published_version_key` | At most one PUBLISHED Class per Version, allowing multiple non-PUBLISHED Class rows for a Version. | **No; redundant** | The unconditional unique key already prohibits a second Class of any status for that Version. Retaining both adds a generated column/index without strengthening the selected one-Class-per-Version design. K-32’s Class-per-Version publication bound remains enforced by the stronger unique key. |
| `UNIQUE(id,curriculum_version_id)` | Candidate key for child FKs that reference `(class_id,curriculum_version_id)`, such as roadmap/module progress binding. | **Yes if those composite FKs are retained** | `id` alone does not prove the paired Version value carried by the child. MySQL 8.4 requires an exact referenced candidate key under the project’s strict FK policy. |
| `UNIQUE(id,curriculum_version_id,career_path_id)` | Candidate key for a child FK referencing exactly Class, Version and Path. | **No in the current proposed FK set** | No Sprint 4B child FK uses this triple. Do not keep a redundant unique index preemptively; add it only if a reviewed FK later references that exact triple. |
| Existing `UNIQUE(id,career_path_id)` | Candidate key for the current legacy Module FK `(class_id,career_path_id)`. | **Transitional only** | Retain while that legacy FK exists; remove only after the old Module ownership relationship is safely contracted and no reader/FK depends on it. |
| `curriculum_versions.published_program_key` UNIQUE | At most one PUBLISHED Version per Program. | **Yes** | Independent K-32 rule; not replaced by any Class key. |

The generated Class publication key proposed in the original Sprint 4B draft is withdrawn by this reconciliation. The `curriculum_versions` generated publication guard remains. The exact generated expression has not been applied or concurrency-tested.

### 4C.4 Expand, backfill, and contract nullability

| Phase | `classes.curriculum_version_id` | `modules.curriculum_version_id` | Required condition |
|---|---|---|---|
| Expand | Add `BIGINT UNSIGNED NULL`; keep `published_path_key`, current Class fields and old constraints. Add compatible candidate keys/FKs only when their referenced target exists. | Add `BIGINT UNSIGNED NULL`; keep `class_id`, existing FK, `active_skill_key` and existing readers/writers. Add target Module keys/FK in a compatibility-safe order. | No old row is rewritten or deleted. Multiple NULLs are allowed by MySQL UNIQUE semantics while awaiting mapping. Existing `modules.class_id NOT NULL` also constrains when an unpaired draft Version can receive Module writes; explicitly resolve this compatibility constraint. |
| Backfill | Populate only from an owner-reviewed deterministic Class→Version→Program mapping. | Populate from the same approved Version mapping as the owning Class; preserve Module IDs and all child IDs. | Do not map from title, slug, ordinal position, or CareerPath alone. Unmapped/ambiguous rows stop migration readiness. |
| Validate | Prove no unresolved NULL/orphan, Class/Version CareerPath agreement, one Class per Version, valid publication pairs, and all current enrollment references. | Prove no unresolved NULL/orphan, Version/Path/primary-skill consistency, unique positions, and all child/project/quiz/roadmap/progress references still resolve to the same Module. | Also prove every enrolled Class and every historical learner-state reference remains attached to its original content version. |
| Contract | Change to `NOT NULL` only after every row is valid; retain the unique Class/version key and add final exact candidate keys/FKs. | Change to `NOT NULL` only after every row is valid; switch readers/writers before removing legacy `class_id`. | All readers/writers support target ownership; no application query, background job, report, or external consumer still depends on removed fields. |

Therefore the Sprint 4B final-state `NOT NULL` design remains the target, but neither Class nor Module migration may add the column `NOT NULL` before mapping/backfill. The Sprint 4B Module DDL fragment is a final-shape sketch, not safe expand DDL. Contracting/removing `modules.class_id` is a later forward-only step after compatibility proof.

### 4C.5 Composite key and FK reconciliation

| Relationship | Required exact parent candidate key | Validation result from source review |
|---|---|---|
| Program → CareerPath | Existing `career_paths(id)` PK; `programs(id,career_path_id)` UNIQUE for composite Version ownership. | Proposed target; no live Program table. |
| Version → Program/Path | `programs(id,career_path_id)` UNIQUE; `curriculum_versions(id,career_path_id)` UNIQUE for Class/Module composite FKs. | Column order and `BIGINT UNSIGNED` types are specified in Sprint 4B; physical name remains blocked. |
| Class → Version/Path | `curriculum_versions(id,career_path_id)` UNIQUE; Class child candidate `(id,curriculum_version_id)` UNIQUE for child FKs. | Proposed; must be added to schema contract and verifier after approval. |
| Module → Version/Path and skill | `curriculum_versions(id,career_path_id)` and existing `path_skills(career_path_id,skill_id)` PK; Module `(id,curriculum_version_id)` UNIQUE for downstream child references. | Skill FK is retained; repeated primary skill across Modules remains allowed (K-39). |
| Lesson → Module | `modules(id)` PK for Lesson ownership; `lessons(id,module_id)` UNIQUE for progress/resource consistency. | Proposed; not in live schema. |
| Enrollment → Class | Existing `enrollments(id,class_id)` UNIQUE and `classes(id)` PK. | Live migration 0004 verified; keep `class_id`. |
| Roadmap/roadmap item → Enrollment/Class/Module | Existing enrollment/roadmap candidate pairs plus proposed `roadmaps(id,class_id,curriculum_version_id)`, `classes(id,curriculum_version_id)`, and `modules(id,curriculum_version_id)`. | Parent key sets must be exact and explicitly UNIQUE. Roadmap item carries version context. |
| Module progress / lesson progress | Existing `module_progress(id,module_id)` UNIQUE; composite paths through enrollment Class/version, Module/version, and `lessons(id,module_id)`. | Target lesson tables/FKs not implemented; exact complete child column set remains NOT VERIFIED until detailed schema contract review. |
| Project/Quiz/Submission/Review | Existing Module, Module Progress, Project, Quiz, rubric and review composite keys/FKs in migrations 0003–0005. | Existing IDs and history remain. After Module ownership changes, replace only FKs that currently require `(module_id,class_id)` with equivalent version-aware constraints; re-verify every downstream path. |

All new FK columns are proposed as `BIGINT UNSIGNED` to match existing IDs; position columns remain `SMALLINT UNSIGNED`; version number is `INT UNSIGNED`. FK/referenced key column order must be identical. All delete/update actions remain RESTRICT. Live verifier confirmed current schema has 34 composite FKs and no non-standard referenced FK keys; it did **not** verify these proposed keys because they are not deployed. No evidence is claimed that new FKs, generated guards, race behavior, or concurrency tests have passed.

### 4C.6 Product rule consistency check

| Product rule | Reconciled design |
|---|---|
| Discovery and Program choice | Career Discovery is optional. Browse, detail, and selection need neither Discovery results nor Skill Assessment results. |
| Enrollment prerequisite | At enrollment only, K-06 still requires completed assessment across all `path_skills` for the selected CareerPath. `program_skills` declares Program scope only; it does not replace `path_skills` or narrow assessment. |
| Skill Gap | Remains CareerPath-based under existing rules; no Program-specific change. |
| Enrollment identity | Enrollment continues to use `class_id`; K-05 one-global-ACTIVE rule and K-07 same-Program idempotency / other-Program 409 remain unchanged. |
| Version rollover | Existing active enrollment remains pinned to its old Class/Version; archive is not an enrollment rebind. Re-enrollment uses the latest published Version/Class only after prior enrollment is completed or archived and the assessment prerequisite is met. |
| Roadmap | Program roadmap order is `modules.position` (K-16); legacy Path roadmap/order is not rewritten. |
| Lesson/module completion | Client cannot claim COMPLETED. Server validates approved lesson criteria and lesson order; module completion remains server-derived from all required lessons/evaluations (K-12–K-15). |
| Quiz, project, review, SLA and other decisions | K-17 and K-20–K-42 are unchanged. This reconciliation changes no attempt, review, submission, scoring, milestone, SLA, timezone, or assessment policy. |

### 4C.7 Lesson criteria and pilot-content gate

**Settled by K-12/K-41:** required Lessons need structured, server-verifiable completion criteria; the publication service validates every required Lesson; invalid or absent criteria reject publication and leave the Version DRAFT; client status is not authoritative.

**Still pending owner/content approval:** JSON versus another storage representation; allowed criteria types; validator for each type; resource-to-criteria linkage; criteria versioning and immutability; the complete publication validation contract; approved Program 01 content/resources and criteria. `completion_criteria JSON NOT NULL` remains only a candidate storage shape, not an approved column or policy. No criteria example is specified here. Program 01’s 5 Module/25 Lesson target (K-03) is planning scope only and does not establish that lesson content is available or approved.

**Status: BLOCKED** for publishing any curriculum until content and criteria are approved and validated.

### 4C.8 Final readiness and verification status

| Status | Findings |
|---|---|
| **READY** | Existing MySQL 8.4.3 database matched the checked-in contract at the last read-only verification; inspected learning tables were empty in local `bakatkita_dev`; current FK actions are RESTRICT; K-39 Class/Version/module ownership and `class_id` enrollment anchor remain represented; `UNIQUE(curriculum_version_id)` is the minimal Class pairing guard for the one-Class-per-Version design. |
| **NOT VERIFIED** | Any non-local target environment’s schema/data/mappings; external consumers; proposed exact DDL/index expressions; generated-key concurrency; reciprocal publication service behavior; full lesson-progress composite FK design; draft-Module write compatibility; Program lifecycle metadata; application rollout and regression behavior. Repository search is not proof of external-consumer absence. |
| **BLOCKED** | Decision Log table-name conflict; approved Lesson criteria storage/schema and real Program 01 content; deterministic mappings in each target environment; compatibility rollout and concurrency evidence. |

**Overall migration readiness remains BLOCKED.** Review completion does not make a migration ready. Before migration, reconcile `programs` vs `learning_programs` in the authoritative Decision Log; approve Lesson criteria storage and Program 01 content; audit/backup each target environment and prove deterministic mappings; finalize exact candidate keys/FKs in the schema contract/verifier; and separately approve/test publication locking, rollback, enrollment compatibility, and all application consumers.

### 4C.9 Scope confirmation

Only this technical design document was updated for Sprint 4C. No other existing files were edited by this task. No migration was created or run, no DDL was executed, and no database/schema/data/API/application code/dependency/configuration/seed was changed. Historical migrations `0001`–`0008` and K-01–K-42 remain unchanged.

