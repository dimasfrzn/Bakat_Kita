# Phase 03 — Legacy Mapping Ledger

**Inspection mode:** read-only; database `bakatkita_dev`, MySQL 8.4.3. No legacy row was rewritten or deleted.

## Row-level mapping policy

| Source table / primary key | Target | Rule and evidence | Validation / disposition |
|---|---|---|---|
| `classes.id` | None in Program domain | Preserve as legacy Class. Career Path association does not identify a Program/version. Do not guess from title. | Current row count 0. Any future row stays legacy with Program/version `NULL` unless an immutable owner-approved mapping is supplied. |
| `modules.id` | None in Program domain | Preserve with current Class and Career Path. Do not map Skill or Program from title. | Current row count 0. No automatic module-to-Program or primary-Skill mapping. |
| `materials.id` | None in Program domain | Preserve current Module, `file_id`, external URL and progress meaning. Do not infer a File mapping from `video_file` names. | Current row count 0. Existing Material content is not overwritten. |
| `enrollments.id` | Same row, legacy scope | Retain Class link and all status/progress history; set K-06 `attempt_no=1` deterministically under existing `(user_id,class_id)` uniqueness. Leave Program/version/payment null. | Current row count 0. Migration guard stops if archived rows exist because K-09 metadata cannot be fabricated. |
| `module_progress` / `material_progress` composite keys | Same rows | Preserve Class/Module/Material ownership. Existing Material completion rows remain `COMPLETED`; no new `lesson_progress` table or new Curriculum Version assignment. | Current row counts 0. Future rows are retained in legacy context and are not reinterpreted as Program history. |
| `quiz_attempts.id`, `quiz_attempt_answers` composite keys | Same rows | Preserve attempts, scores and answers under their current Module. Program seed uses existing quiz tables only for new content. | Current counts 0. No attempts are remapped or reset. |
| `projects.id`, `submissions.id`, `reviews.id` | Same rows | Preserve project, submission, rubric and reviewer history. No Program Project association is inferred from a Module title. | Current counts 0. Program 01 Project is new draft structure only. |
| `certificates.id` | Same row, identity backfill only | Derive `user_id` and nullable `program_id` from FK-owned `enrollment_id`; preserve certificate code, status, version, replacement, snapshots and timestamps. | Current count 0. FK-owned deterministic source; no code or holder snapshot regeneration. |
| `satisfaction_surveys.enrollment_id` | Same row | Preserve as satisfaction survey; it is not converted to a Program review. | Current count 0. Program reviews use a separate table. |
| `files.id` | Same row | Preserve storage metadata. No mapping from static `video1.mp4` to a managed File row is inferred. | Current count 0. Static file is present in the repository, but no `files` row, approved storage key, uploader, or absolute HTTP(S) locator exists. |

## Current database counts

| Table group | Rows |
|---|---:|
| `classes`, `modules`, `materials` | 0 / 0 / 0 |
| `enrollments`, `module_progress`, `material_progress` | 0 / 0 / 0 |
| `quizzes`, `quiz_attempts` | 0 / 0 |
| `projects`, `project_progress`, `submissions`, project `reviews` | 0 / 0 / 0 / 0 |
| `certificates`, `satisfaction_surveys`, `files` | 0 / 0 / 0 |
| `users`, `profiles`, `mentor_profiles` | 8 / 6 / 0 |
| `career_paths` | 3 |

The migration does not contain a heuristic legacy backfill. Existing classes and their child records remain valid and unchanged, but are not eligible for Program enrollment until an explicit mapping is reviewed.

## Mapping ledger format for future candidates

`db/preflight-program-01.js` emits a read-only structured ledger. It reports source table/key, current status and preservation rule. If a future row lacks verified ownership/version/asset evidence, classify it as `QUARANTINED_UNMAPPED`, retain the source row and require owner evidence before a separate reviewed mapping step. Do not place an inferred Program ID into a legacy row during migration 0009.
