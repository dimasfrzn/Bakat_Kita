# Sprint 5A — Physical Schema Readiness Report

| Field | Value |
|---|---|
| Project | BakatKita |
| Assessment date | 2026-11-22 |
| Canonical Program table | `programs`, explicitly selected by the Project Owner and recorded in Decision Log §J |
| Result | CONDITIONAL — physical naming and relationship design reconciled; operational and final review gates remain |
| Database writes | None |

## 1. Decision Trace

The Project Owner selected `programs` as the canonical physical table name. Decision Log Section C now uses `programs`; a dated owner-decision record in Section J explains the source, scope, and effect. K-01–K-42 meanings are unchanged. `/api/learning-programs` remains an API route namespace and is not a database table alias.

Sprint 5A now uses `programs` consistently in its physical data dictionary, constraint and index catalogs, FK analysis, schema contract design, and migration plan. The design does not create both `programs` and an alias table. See [SPRINT_5A_FINAL_DATABASE_DESIGN.md](SPRINT_5A_FINAL_DATABASE_DESIGN.md).

## 2. Foreign-Key and Unique-Key Audit

| Relationship | Parent key | Child key/index | Finding |
|---|---|---|---|
| `programs.career_path_id` → `career_paths.id` | Existing CareerPath PK | Index beginning `programs(career_path_id)` | Canonical owner edge; valid candidate |
| `program_skills(program_id,career_path_id)` → `programs(id,career_path_id)` | Proposed UNIQUE `(id,career_path_id)` | Child index `(program_id,career_path_id)` | Valid candidate; UNIQUE `(program_id,skill_id)` alone is not a matching composite child index |
| `program_skills(career_path_id,skill_id)` → `path_skills(career_path_id,skill_id)` | Existing composite PK | Child index `(career_path_id,skill_id)` | Valid candidate |
| `curriculum_versions(program_id,career_path_id)` → `programs(id,career_path_id)` | Proposed UNIQUE `(id,career_path_id)` | Child index `(program_id,career_path_id)` | Valid candidate; Version-number UNIQUE has a different second column |
| `classes(curriculum_version_id,career_path_id)` → Version `(id,career_path_id)` | Proposed exact composite UNIQUE | Child index in the same order | Valid candidate |
| `modules(curriculum_version_id,career_path_id)` → Version `(id,career_path_id)` | Proposed exact composite UNIQUE | Child index in the same order | Valid candidate |
| Mapped Module `(class_id,curriculum_version_id,career_path_id)` → Class same triple | Proposed exact Class triple UNIQUE | Child index in the same order | Valid candidate; NULL child parts bypass matching, so owner presence plus service eligibility are still required |
| `classes.curriculum_version_id` uniqueness | K-39 | UNIQUE on Class Version reference | Approved cardinality: at most one Class per Version in all statuses |
| Published Version per Program | K-32 | Separate unique published Program key | Approved invariant; separate from K-39 |

`programs` is the sole physical Program parent. `curriculum_versions` and `program_skills` carry `program_id`; Classes and Modules derive Program ownership through CurriculumVersion to avoid multiple owner sources. Enrollments remain linked through `class_id`. Existing User, File, Quiz, Project, Submission, Review, Certificate, Notification, AuditLog, StatusHistory, and Moderation tables are reused; no duplicate table is introduced.

Exact index names, redundant-index removal, generated-key expression, and parent-key enforcement must be checked against the final MySQL 8.4.3 DDL and repository contract before migration authoring.

## 3. Current Local Schema Evidence

Read-only inspection of the configured local `bakatkita_dev` found MySQL Community Server 8.4.3, 53 contract tables plus `schema_migrations`, and migrations 0001–0008 applied. The schema verifier passed with 90 FKs, 34 composite FKs, 64 unique indexes, 16 generated columns, and 12 enforced CHECK constraints. The current database has no `programs`, `program_skills`, `curriculum_versions`, Lessons, or Lesson Progress tables because no new migration has been applied.

The current local database is populated with CareerPath/Skill/assessment/discovery and user records. Its e-learning Class, Module, Enrollment, and related progress/review tables currently have zero rows. This point-in-time result cannot replace a fresh preflight before a future write.

## 4. Remaining Physical Readiness Gates

1. **Complete.** The direct CHECK and trigger pair were validated on disposable MySQL 8.4.3 schemas, including A–E states, orphan rejection, FK tuple enforcement, trigger replacement, and trigger removal at contract. See [SPRINT_5A_TRIGGER_COMPATIBILITY_TEST_REPORT.md](SPRINT_5A_TRIGGER_COMPATIBILITY_TEST_REPORT.md).
2. Review final ordered FK parent keys and child indexes against the executable migration design and repository schema verifier contract. Keep K-39 Class-per-Version and K-32 one-published-Version-per-Program distinct.
3. Resolve the completion-criteria physical representation without weakening K-41 or inventing payload types. This blocks publication-ready criteria schema, not the canonical Program table name.
4. Before any local migration, re-run environment/data checks and create/restore-verify a backup of the populated `bakatkita_dev`. No backup or restore was performed in this readiness pass.
5. Approve deterministic mappings, compatibility rollout, recovery steps, and forward-only migration plan. Keep migrations 0001–0008 immutable.

## 5. Readiness Decision

### Sprint 5B-B2 owner-decision update

The Project Owner selected K-06 Enrollment `attempt_no INT UNSIGNED NOT NULL` with a positive-value guard and approved K-09 `archive_reason VARCHAR(500)`, trimmed and limited to 1–500 characters for both Admin and participant self-archive. The maximum length was open in the earlier B2 snapshot and is now closed by the Sprint 5B-C owner decision. K-42 Submission attempt columns remain `BIGINT UNSIGNED`. These decisions are recorded in [DECISION_LOG.md](DECISION_LOG.md), Section J. They are `DECIDED`; the physical design is only partially `DESIGNED`, not implemented or tested in the application schema. This update does not change the Sprint 5A local-schema observations above or make the target schema migration-ready.

**Physical Program naming and ownership integrity mechanism: VALIDATED FOR THE TESTED DESIGN.**
**Full physical schema: CONDITIONAL.** Owner naming is closed and the direct owner CHECK is enforced with the candidate RESTRICT FKs on MySQL 8.4.3. Exact final DDL/index review, criteria representation, and migration/recovery gates remain. No migration is authorized or performed by this report.
