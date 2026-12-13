# Phase 03 Migrations 0009-0010 Recovery Runbook

## Scope and safety

Migrations 0009 and 0010 are forward-only. MySQL implicitly commits DDL, so a failed migration can leave a partially changed schema while the ledger records the current version as `RUNNING` or `FAILED`. Migration 0010 adds six ownership/payment triggers; migration 0009 remains immutable. Do not drop tables, reset a persistent database, or delete historical learning records as a routine rollback. Phase 03 validation applied migrations only to disposable `_test` scratch databases and did not execute DDL/DML against `bakatkita_dev`.

## Before execution

1. Confirm the exact target host, port, database, MySQL version, operator, and maintenance window with the change record. Refuse to continue if the target is not unambiguously the approved database.
2. Stop application writes and background jobs that can create or update classes, modules, materials, enrollments, progress, quizzes, projects, reviews, certificates, files, or payment evidence.
3. Take a consistent full database backup using the approved platform method. Include schema, data, triggers, routines, grants/required metadata, and the migration ledger.
4. Record backup identifier, start/end time, database size, row counts, schema fingerprint, and operator. Restore the backup into an isolated instance and verify the restore completes and sampled records/checksums match.
5. For scratch validation, print and verify the actual host, port, and `_test` database before connecting. Never use the migration runner or seeder with `bakatkita_dev`.
6. Run `db:preflight:program-01` read-only and archive the JSON output. It distinguishes migrations 0001-0008 with Program objects absent, 0001-0009 with the two review triggers, and the fully hardened 0001-0010 state with all eight expected triggers. Require contiguous migration names, APPLIED statuses and exact file checksums; inspect required columns, duplicate active Program keys, and archived enrollment state.
7. Run the read-only schema verifier and capture baseline counts and checksums for migrations 0001-0010. Do not proceed on any partial or unexpected state.

## Checkpoints and execution

Run from the database package in a controlled deployment environment. Keep application writes stopped.

1. **C0 - scratch target verified:** target is explicitly `_test`/`_sandbox`; its host, port, and database name are recorded.
2. **C1 - migration started:** runner has inserted the current version's RUNNING ledger row. If the process exits unexpectedly, stop. Do not rerun blindly.
3. **C2 - migration DDL complete:** verify the 0009 foundation and 0010 triggers against the generated contract. Compare exact preexisting legacy row counts before/after; 0010 is additive and must not change records.
4. **C3 - ledger APPLIED:** runner recorded APPLIED and current checksum for each version; verify all 0001-0010 rows against current migration files.
5. **C4 - scratch seed/validation:** run the Program 01 structural seed twice, validate exact zero price and DRAFT status, run the integrity validator, verify rollback counts, and re-run the schema contract verifier. Keep the publication readiness BLOCKED.

## Failure detection and safe retry

- Capture the full runner error, current ledger row, MySQL version, current database name, and information_schema inventory. Never include credentials in logs.
- Keep application writes stopped. Take a forensic snapshot/backup of the partially changed database before any repair.
- Do not edit a migration file after it has been applied or its checksum recorded. A corrected migration must use a new forward version after the partial state has been reconciled.
- Never retry an applied or partially applied migration by editing its SQL or rewriting its checksum row. A clean disposable validation run must use a newly named scratch database ending `_test` or `_sandbox`.
- If persistent DDL ran, do not rerun it. Compare each expected object, column, index, FK, check, trigger, and backfilled value with the migration checkpoints. Prepare a reviewed forward repair migration for the observed partial state; do not touch `bakatkita_dev` as part of this Phase 03 revision.

## Reconciliation and recovery choices

1. **Forward repair:** preferred when the partial state is understood, legacy rows remain intact, and a reviewed additive/alter-only repair can restore the target contract. Validate repair against a cloned snapshot first. Record exact affected object/row counts and rerun all contract and integrity checks.
2. **Restore from backup:** use when schema/data integrity cannot be established, partial DDL damaged or ambiguously transformed existing records, the ledger/checksum is inconsistent, or a forward repair cannot be proven safe. Restore the whole consistent backup into the approved target using the platform recovery procedure, then verify it before allowing application writes.
3. **No blind rollback:** do not automatically drop new tables/columns or remove data. Never delete historical enrollments, quiz attempts, submissions, reviews, certificates, or their audit evidence as a routine recovery step.

After a scratch rerun, verify ledger continuity/checksums, table and row counts, FKs, unique keys, CHECK constraints, trigger definitions, legacy row counts, seed idempotency, exact pilot price, and transaction rollback. The verified scratch run found 57 tables, 107 FKs (45 composite), 91 unique keys, 31 checks, 22 generated columns, and eight triggers. Program 01 remains DRAFT and publication-blocked. No operation in this runbook authorizes a shared/live migration or Phase 04 implementation.
