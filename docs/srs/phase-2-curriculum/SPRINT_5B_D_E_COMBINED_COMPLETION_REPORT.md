# Sprint 5B-D/E — Combined Draft & Readiness Completion Report

| Field | Value |
|---|---|
| Project | BakatKita |
| Date | 2026-11-22 |
| Draft status | **DRAFT — NOT AUTHORIZED FOR EXECUTION** |
| MySQL compatibility | **BLOCKED / NOT VERIFIED** |
| Data mapping | **PENDING** |
| Consumer inventory | **PARTIAL / READY FOR REVIEW** |
| Environment | **NOT VERIFIED / NOT AUTHORIZED** |
| Backup/restore | **NOT VERIFIED / NOT AUTHORIZED** |
| K-41 | **PENDING / PUBLICATION GATE** |
| Migration 0009 execution | **NOT AUTHORIZED** |

## 1. Summary

Prepared an out-of-runner draft with only the concrete additive Enrollment columns approved to date: nullable K-06 `attempt_no INT UNSIGNED`, and nullable K-09 `archived_at DATETIME`, `archived_by BIGINT UNSIGNED`, and `archive_reason VARCHAR(500)`. Nullability is the compatibility expand phase; it does not satisfy the final K-06 NOT NULL/positive rule or install the K-09 FK/CHECK. No speculative table definitions, FK names, indexes, triggers, or K-41 criteria were added.

The MySQL test target is not currently established as disposable. The earlier Sprint 5A trigger probe tested only the exact Module ownership topology in two temporary schemas, which were dropped; it does not provide a current target or prove this draft. No database, endpoint, migration runner, backup, restore, or seed operation was performed.

**Exit status:** draft authoring and static readiness artifacts are reviewable; migration 0009 is **not a complete target schema**, not MySQL-tested, and not authorized to execute.

## 2. Files created

1. `migration-drafts/0009_curriculum_program_domain.draft.sql`
2. `SPRINT_5B_D_MIGRATION_0009_DRAFT_DESIGN.md`
3. `SPRINT_5B_D_MYSQL_VERIFICATION_REPORT.md`
4. `SPRINT_5B_E_DATA_ENVIRONMENT_READINESS_REPORT.md`
5. This combined report.

No application, API, frontend, test helper, package/dependency, active migration, legacy contract, or database file was changed in Sprint 5B-D/E.

## 3. Migration draft coverage

| Area | Draft coverage | Status |
|---|---|---|
| K-06 | Nullable expand column only; final positive CHECK, unique attempt key, transactional service allocation and deterministic backfill not authored. | Column DDL `READY_FOR_MYSQL_TEST`; rest `PENDING_DATA_MAPPING` / constraint-name review. |
| K-09 | Nullable archive columns only; no default. Conditional CHECK and actor FK omitted pending archive data profile and named FK decision. | Column DDL `READY_FOR_MYSQL_TEST`; enforcement `PENDING_DATA_MAPPING`. |
| Program/Version/Class/Module/Lesson/resources/history | No speculative executable DDL. | `NOT_SAFE_TO_AUTHOR` until fields, exact key/FK names, signedness, indexes and transition mapping close. |
| K-32 / K-39 | No DDL; two invariants remain distinct. | `PENDING_DATA_MAPPING` and `PENDING_CONSUMER_REVIEW`. |
| Legacy guards | No drops or destructive changes; `published_path_key`, Class/Module identifiers, legacy columns and history stay untouched. | Contract phase deferred until replacement and handoff evidence. |
| K-41 | No criteria/content schema created. | `PENDING_K41`; publication and dependent learner flows disabled. |

The two included ALTERs are independent DDL checkpoints. They are not wrapped in a transaction and no full-file rollback is claimed. Recovery checks each exact postcondition, stops on partial/unexpected state, and uses a separately reviewed forward repair rather than blind rerun or automatic column deletion. See the migration design for details.

## 4. Dependency graph and blockers

Program → ProgramSkill/CurriculumVersion → Class/Module → Lesson/Resource and LessonProgress/Reflection depends on complete new-table columns and parent/child keys. Existing Enrollment remains Class-anchored; all progress, quiz, project, review, certificate, and survey history remains linked to its original identities. Backfill cannot infer latest Version. Composite FK NULL bypass remains an explicit transition risk.

Blocking items are exact field dictionaries, final FK/check/index names and signedness, attempt and archive-row profiling, nullable historical tuple policy, K-32/K-39 collision preflight, `published_path_key` replacement and consumer handoff, K-41, and MySQL/recovery evidence.

## 5. MySQL test results and unrun work

- MySQL 8.4.3 execution: **NOT RUN — BLOCKED** (no currently verified disposable target; prior scratch schemas were already cleaned up and tested only for Module ownership).
- Non-database contract/verifier tests: results are reported in the MySQL verification report; they do not count as MySQL evidence.
- SQL parser/server validation, positive/negative DDL behavior, FK/CHECK/UNIQUE enforcement, lock/concurrency, transaction rollback, and interrupted-DDL recovery: **NOT RUN**.
- Draft static check, JSON/syntax checks, documentation consistency, `git diff --check`, and migration immutability check: performed without database access; exact command results are included in final completion notes.

No claim of MySQL compatibility, environment schema alignment, transaction atomicity for the migration file, or restore proof is made.

## 6. Consumer and data readiness

Static consumer inventory found legacy CareerPath/Class/Module dependence in enrollment, dashboard, roadmap, skill-gap, assessment/discovery, public catalog, and course-start flows. `published_path_key` was found in the migration/schema contract, not a direct current app/lib/component reference; external/dynamic consumers remain unknown. Admin/Mentor UI pages exist but need a fuller backend workflow trace. No source was changed.

Data mapping plan records source/target keys, expected cardinality, handling for missing/duplicate/NULL/conflict rows, future read-only validation, and recovery for CareerPath→Program, Program→Version, Version→Class, Class/Version→Module, Module→Lesson, Material/File→LessonResource, Enrollment/attempt, K-09 archive metadata, history tuples, K-32 and K-39. No mapping rows or validation queries were run. K-09 archived actor/reason cannot be fabricated; unresolved rows block CHECK enforcement.

## 7. Environment and backup readiness

Development, Staging and Production endpoints, MySQL version, ledgers, schema drift, and row profiles are **NOT VERIFIED** and endpoint contact is **NOT AUTHORIZED** in this sprint. Checklist work is `READY_TO_INSPECT` after separate authorization.

No approved encrypted external backup destination, retention, restore target, collision proof, recovery owner, or source dump size was established. No backup/restore was run. A placeholder logical-dump command shape is documented for future review; it is not executable until endpoint, credentials mechanism, encryption recipient and destination are approved.

## 8. Safety and preservation

Root and submodule started on branch `main`; existing tracked/untracked changes were preserved. No staging, commit, push, reset, clean, checkout, or stash was performed. Migrations `0001`–`0008` are unchanged. The draft stays under `docs/srs/phase-2-curriculum/migration-drafts/`, outside `MIGRATIONS_DIR`; the runner requires `.sql` files directly in that directory with sequential four-digit names. Database endpoints and `.env` secrets were not read.

## 9. Recommended next action

Close the field/key/FK-name catalog and historical mapping evidence first. Then obtain separate owner authorization for a specifically identified disposable MySQL 8.4.3 target, verify that identity before any connection, and run the draft plus expanded constraint/recovery tests only there. Complete the external consumer and backup/restore approvals. Keep K-41 publication gates closed. Migration execution remains **NOT AUTHORIZED**.
