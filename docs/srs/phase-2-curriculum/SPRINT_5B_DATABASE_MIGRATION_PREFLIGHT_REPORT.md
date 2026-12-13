# Sprint 5B — Database Migration Preflight Report

| Field | Value |
|---|---|
| Project | BakatKita |
| Sprint | 5B — Database Migration and Local Database Creation |
| Assessment date | 2026-11-22 |
| Result | BLOCKED before migration authoring or execution |
| Scope performed | Local target identity and schema/data inspection, read-only |

## 1. Result

The local Development target was identified and verified with read-only queries. No schema or data was changed. The Project Owner has resolved the canonical Program table name to `programs` (Decision Log §J), and direct CHECK/trigger owner-presence behavior has been validated on disposable schemas. Migration authoring and execution have not started because the populated local database has no verified backup/restore evidence and final DDL/index review remains.

This stop is due to schema and recovery gates, not unapproved lesson content. No migration file, seed, backup, application source, schema contract, or existing migration was modified.

## 2. Environment Evidence

| Check | Result |
|---|---|
| Repository DB configuration | `DB_HOST=127.0.0.1`, port `3306`, database `bakatkita_dev`; credentials were not displayed |
| Application DB configuration | `lib/db/connection.js` uses the same `DB_HOST`, `DB_PORT`, and `DB_NAME` variables; root `.env.local` resolves to `127.0.0.1:3306/bakatkita_dev`; credentials were not displayed |
| Connected server identity | Local configured endpoint; MySQL Community Server 8.4.3 |
| Current database | `bakatkita_dev` |
| Base tables | 54, comprising 53 domain tables plus `schema_migrations` |
| Migration history | 0001–0008 all recorded `APPLIED`, in order |
| Schema contract verification | PASS: 53 tables, 90 FKs, 34 composite FKs, 64 unique indexes including generated unique keys, 16 generated columns, 12 CHECK constraints, 42 application guards, zero nonstandard parent-key FKs |
| Staging/Production | Not connected or inspected |

The schema verifier was run read-only using the existing `db:verify` script. The PowerShell `npm` shim was blocked by local execution policy; invoking `npm.cmd run db:verify` succeeded. No tests or migration runner commands were run.

## 3. Existing Data Snapshot

Counts were queried directly from the configured local Development database. No row values or personal data were retrieved.

| Table group | Observed rows | Migration implication |
|---|---:|---|
| `career_paths` / `skills` / `path_skills` | 3 / 16 / 16 | Existing reference data must be reused; no duplicate seed rows |
| `users` | 2 | Database is not empty; preserve all accounts |
| `discovery_attempts` / `discovery_answers` / `discovery_recommendations` | 6 / 216 / 15 | Existing participant history requires preservation |
| Skill assessment attempts / answers / results | 14 / 112 / 14 | Existing assessment history requires preservation |
| Assessment question / option snapshots | 112 / 448 | Snapshot history must remain intact |
| `classes`, `modules`, `enrollments`, roadmaps, progress, submissions, reviews | 0 in each listed table | No e-learning data currently needs mapping in this local snapshot; this is not proof about another environment or future changes |
| `schema_migrations` | 8 | Exactly migrations 0001–0008 are applied |

Counts are a point-in-time local snapshot, not a guarantee of emptiness or matching state later. Re-run the complete preflight immediately before any future migration.

## 4. Required Gates Before Retry

1. Complete physical FK/unique/index review and approve the 5A design. The canonical Program table `programs` is recorded in Decision Log §J.
2. Verify the actual migration target and all row counts again immediately before any write.
3. Produce a backup of `bakatkita_dev`, then restore it to an isolated local target and verify the restore before migration.
4. Approve the deterministic mapping and forward-recovery plan. Never rewrite migrations 0001–0008.
5. Only then author a migration after 0008 and update the contract, verifier, fixtures, and tests as one reviewed change.

## 5. Actions Not Performed

- No migration runner, `CREATE DATABASE`, DDL, SQL write, migration, seed, or reset.
- No database backup or restore; no data change was attempted.
- No staging or production access.
- No application, dependency, configuration, seed, or existing migration changes.

**Sprint 5B status: BLOCKED before migration.** The safe read-only local preflight is complete; physical schema approval and recovery evidence are prerequisites to any write.
