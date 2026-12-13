# Sprint 5B-D — Migration 0009 Draft Design

| Field | Value |
|---|---|
| Status | **DRAFT — NOT AUTHORIZED FOR EXECUTION** |
| SQL file | `migration-drafts/0009_curriculum_program_domain.draft.sql` |
| Migration-runner directory | `bakatkita-db/db/migrations/` — draft is outside it |
| MySQL 8.4.3 test | **BLOCKED / NOT VERIFIED** |
| Backfill, app changes, database access | None |

## 1. Audit basis

The source baseline is `bakatkita-db/db/migrations/0001`–`0008`, `db/contract/schema-contract.json` (`legacy_current`), `db/contract/target-schema-contract.json` (`planned_target`), the Sprint 5A/B1/B2/B2-C design reports, and `DECISION_LOG.md` K-01–K-42. Existing FK actions are RESTRICT/RESTRICT. Existing tables use InnoDB and `utf8mb4_0900_ai_ci`. Existing timestamp columns use `DATETIME`; K-26 requires explicit UTC writes for new target fields.

The migration runner's `listMigrations()` reads only `MIGRATIONS_DIR` (default `bakatkita-db/db/migrations/`), filters `.sql`, requires `NNNN_lowercase_name.sql` and contiguous numbering, and hashes the contents. The runner also creates/checks `schema_migrations`, writes RUNNING/APPLIED/FAILED states, uses a named lock, and refuses checksum changes or failed prior entries. Therefore this file is kept under `docs/.../migration-drafts/` and is not a runner migration. The `db:status`, `db:migrate`, `db:reset:local`, and migration integration tests can connect, create/drop schemas, or execute DDL; none was run.

## 2. Draft contents and section status

| Draft section | Content | Status | Why it stops here |
|---|---|---|---|
| K-06 expand | Add `attempt_no INT UNSIGNED NULL` | `READY_FOR_MYSQL_TEST` | Nullable is the compatible expand form; final NOT NULL/positive guard waits on deterministic backfill and approved constraint naming. |
| K-09 expand | Add `archived_at DATETIME NULL`, `archived_by BIGINT UNSIGNED NULL`, `archive_reason VARCHAR(500) NULL` | `READY_FOR_MYSQL_TEST` | All legacy rows remain NULL. FK/CHECK wait for archived-row profile, named FK decision, final schema test. |
| Program / ProgramSkill / CurriculumVersion | No executable DDL | `NOT_SAFE_TO_AUTHOR` | New-table column catalog and exact FK names/types/defaults are incomplete. |
| Class / Module ownership transition | No executable DDL | `PENDING_CONSUMER_REVIEW` / `PENDING_DATA_MAPPING` | Parent keys, exact FK names, child signedness, safe nullable-state policy and consumer handoff are not closed. |
| Lesson / LessonResource / progress / reflection | No executable DDL | `PENDING_DECISION` / `PENDING_K41` | Full fields, resource rights/type model, history tuple names and K-41-dependent criteria are unresolved. |
| K-06 final unique/CHECK, K-09 FK/CHECK | No executable DDL | `PENDING_DATA_MAPPING` | Existing rows need proof and final constraint naming. K-09 CHECK must not reject legacy ARCHIVED rows without sourced metadata. |
| K-32 / K-39 | No executable DDL | `PENDING_CONSUMER_REVIEW` / `PENDING_DATA_MAPPING` | Keep separate; replacement index/key and conflict preflight plus publication pair service validation remain unproven. |
| Drop `published_path_key`, old ownership FKs, legacy columns | Explicitly omitted | `PENDING_CONSUMER_REVIEW` | No replacement guard, collision preflight, resolver or consumer handoff evidence. |
| Triggers | None | `NOT_SAFE_TO_AUTHOR` | No target trigger is currently selected as required; existing isolated Module trigger results do not prove these constraints need triggers. |

Only two additive `ALTER TABLE` statements are included. These are review/test candidates, not permission to run. The DDL is not a complete target schema or a migration `0009` ready for the active runner.

## 3. Dependency order

The target dependency graph is:

```text
career_paths / skills / path_skills (existing parents)
  └─ programs
      ├─ program_skills ── path_skills
      └─ curriculum_versions
          ├─ classes (legacy class_id/path retained during expand)
          └─ modules (legacy class_id/path retained during expand)
              └─ lessons
                  ├─ lesson_resources ── files (existing)
                  ├─ lesson_progress ── enrollments/classes/modules
                  └─ lesson_reflections ── enrollments/classes/modules

enrollments (existing class anchor)
  ├─ K-06 attempt expansion and later unique allocation guard
  ├─ K-09 archive metadata expansion and later FK/CHECK
  └─ existing roadmaps/progress/quiz/project/review/certificate/survey history
```

The final order must be revised against a completed parent-key and exact constraint-name catalog. Program identity does not replace CareerPath identity: many Programs may be associated with one Path. Enrollment and all existing learner history remain Class-anchored. Do not infer a latest Version for a historical row.

K-32 is the unique nullable generated `published_program_id` guard on CurriculumVersion. K-39 is the independent unique `classes.curriculum_version_id` rule across all Class statuses. Neither substitutes for the other's service checks. Keep `published_path_key` until the replacement and consumers are proven ready.

## 4. Expand / backfill / validate / contract

1. **Preflight (not run):** prove exact environment identity and MySQL 8.4.3; inspect ledger, legacy contract, duplicate/conflict profile, backup and restore evidence. Stop on any mismatch.
2. **Expand (draft only):** add nullable attempt and archive fields. Existing application code can omit them while legacy behavior remains. Verify each statement's postcondition before any next DDL.
3. **Backfill (not authored):** requires authoritative identity mappings and archived actor/reason evidence. Never fill archive fields with guessed actor/reason values. Existing `(user_id,class_id)` uniqueness may permit an attempt mapping of 1 only after the live key and all rows are profiled; no backfill is included.
4. **Validate (not authored):** check duplicate attempts, zero attempts, K-09 metadata by status, actor FK, Program/Version/Path tuples, Class-per-Version collisions, published Version-per-Program collisions, and every historical composite tuple.
5. **Contract (not authored):** only after service/consumer handoff; tighten K-06 to NOT NULL and positive, replace the old pair uniqueness without a gap, install approved K-09 FK/CHECK, add final ownership constraints, then retire old guards only after replacement and consumer evidence.

Publication remains disabled under K-41. Do not activate learner enrollment, Lesson unlock/completion, or Final Project eligibility in this schema-only draft.

## 5. DDL checkpoints and recovery

MySQL DDL causes implicit commit; do not wrap the sequence in a transaction or claim whole-file rollback. The draft has two independent `ALTER TABLE` statements:

| Checkpoint | Statement | Expected postcondition | Recovery if process stops |
|---|---|---|---|
| D0 | Read-only prerequisite review (not performed) | Legacy schema and ledger match the approved source; target identity is isolated | Stop; no DDL. |
| D1 | Add nullable `attempt_no` | Column exists once as `INT UNSIGNED`, nullable, no default, not generated | Inspect exact metadata. If absent, no change; if present and exact, record D1 complete and do not rerun; if different, stop and prepare a separately reviewed forward repair. |
| D2 | Add three nullable K-09 fields in one ALTER | All three exist with specified types/nullability/defaults | Verify all three. If all absent, statement did not persist; if all exact, record D2 complete; if partial or different, stop for forward repair. Do not blindly rerun. |

InnoDB atomic DDL behavior for these exact statements still needs a MySQL 8.4.3 scratch test. No `IF NOT EXISTS` is used as a substitute for metadata validation. The runner marks a migration RUNNING before DDL and FAILED after error; it will stop on a FAILED ledger row. Because this is outside its directory, the runner has not recorded or applied this draft. A partial future application must be reconciled using read-only metadata inspection and a separately approved forward correction; do not drop columns automatically or edit an already applied migration.

## 6. Exact pending authoring blockers

- Full new/modified entity field dictionary and exact signedness/defaults/nullability.
- Exact named candidate keys, all new FK names, child indexes and parent keys.
- K-06 backfill/profile, final positive CHECK name, transition from old `(user_id,class_id)` unique to attempt tuple.
- Existing ARCHIVED row actor/reason source and safe K-09 CHECK/FK installation order.
- Complete legacy Class/Module ownership transition, composite tuple policy and deterministic mappings.
- K-32/K-39 duplicate preflight and replacement handoff for `published_path_key`.
- Consumer review and K-41 policy/validator before learner-facing activation.
- Verified disposable MySQL 8.4.3 target and recovery test.
- Environment, backup, and isolated restore evidence.

**Overall status: `DRAFT — NOT AUTHORIZED FOR EXECUTION`.** The included additive columns are ready only for a future explicitly approved disposable MySQL compatibility test. No migration runner, SQL execution, database, backup, or environment operation was performed.
