# Sprint 5A — Module Ownership CHECK and Trigger Compatibility Test Report

| Field | Value |
|---|---|
| Project | BakatKita |
| Test date | 2026-11-22 |
| Server | MySQL Community Server 8.4.3 |
| Test target | Disposable local scratch schemas only |
| `bakatkita_dev` writes | None |
| Result | PASS for tested RESTRICT FK topology |

## 1. Scope and Isolation

The Project Owner explicitly authorized `CREATE`, `INSERT`, `UPDATE`, `ALTER`, trigger creation/removal, and cleanup only in isolated scratch schemas. The test asserted local host configuration and expected Development configuration before opening a connection. It created and dropped only:

- `bk_owner_check_scratch_20261122`
- `bk_owner_check_probe_20261122`

Both schemas were confirmed absent before creation and dropped in cleanup. No migration runner, migration file, seed, backup/restore, or operation against `bakatkita_dev`, Staging, or Production was run for these tests.

## 2. Direct CHECK Probe

Created a disposable `modules`-shaped table with the predicate:

```sql
CHECK (class_id IS NOT NULL OR curriculum_version_id IS NOT NULL)
```

The same table included all three candidate owner foreign keys, each with explicit `ON DELETE RESTRICT ON UPDATE RESTRICT`:

1. `(class_id, career_path_id)` → Class `(id, career_path_id)`.
2. `(curriculum_version_id, career_path_id)` → CurriculumVersion `(id, career_path_id)`.
3. `(class_id, curriculum_version_id, career_path_id)` → Class with the exact triple key.

The CHECK was present as `ENFORCED=YES` in `information_schema.TABLE_CONSTRAINTS`. The Class-less Draft owner row was accepted. A row with both `class_id` and `curriculum_version_id` NULL was rejected with `ER_CHECK_CONSTRAINT_VIOLATED`. This demonstrates compatibility for this exact MySQL 8.4.3 and RESTRICT topology. Re-test if a deployed server differs or any FK action changes.

The MySQL 8.4 reference manual contains a general limitation for CHECK columns used by FK referential actions. The empirical result here is specifically for RESTRICT/RESTRICT; it does not establish compatibility with CASCADE, SET NULL, another server release, or a different FK definition. The prior Sprint 4H-C incompatibility conclusion is superseded only for this tested configuration.

## 3. Trigger Probe and State Matrix

The transition trigger pair used `BEFORE INSERT` and `BEFORE UPDATE` and signaled an error when both ownership columns were NULL. It coexisted with the three composite RESTRICT FKs.

| Case | Operation | Result |
|---|---|---|
| A — Legacy Module | INSERT with Class populated and Version NULL | PASS; accepted |
| B — Mapped Module | INSERT with Class, Version, Path populated and matching all parents | PASS; accepted |
| C — Draft Version Module | INSERT with Class NULL and Version/Path populated | PASS; accepted |
| D — Published Version Module | Publish Class/Version and insert fully mapped Module | PASS for ownership; publication authorization remains service-owned |
| Invalid ownerless row | INSERT with Class and Version NULL | PASS; rejected by trigger (`ER_SIGNAL_EXCEPTION`) |
| Invalid ownerless update | UPDATE an existing row to both owners NULL | PASS; rejected by trigger (`ER_SIGNAL_EXCEPTION`) |
| Partial/mismatched tuple | INSERT with populated but inconsistent Class/Version | PASS; rejected by composite FK (`ER_NO_REFERENCED_ROW_2`) |
| A → mapped | Map parent Class to Version, then map Module to that Version | PASS; ordered transition accepted |
| C → mapped | Add matching Class to a Draft Module | PASS; transition accepted |

## 4. Trigger Replacement and Contract Phase

After all scratch Modules had matching Version ownership:

1. Dropped the transitional owner-presence INSERT/UPDATE trigger pair.
2. Created replacement INSERT/UPDATE triggers requiring `curriculum_version_id` to be populated; a legacy Class-only write was rejected.
3. Dropped the replacement triggers, legacy Class FKs/indexes, and `class_id` column.
4. Changed `curriculum_version_id` to NOT NULL.
5. Confirmed a final Version-owned Module write succeeded and NULL Version ownership failed with `ER_BAD_NULL_ERROR` after trigger retirement.
6. Confirmed deleting a referenced Version remained blocked by RESTRICT (`ER_ROW_IS_REFERENCED_2`).

This shows both a trigger replacement path and a trigger-free final contract when the Version column is NOT NULL. The selected design for the exact tested MySQL 8.4.3 RESTRICT topology is the direct transitional CHECK, which is simpler; the trigger path remains a validated fallback.

## 5. Harness Note and Limits

An early scratch-test harness queried `ENFORCED` from the wrong INFORMATION_SCHEMA table and stopped before asserting the direct CHECK. Scratch cleanup still ran. A corrected follow-up checked `TABLE_CONSTRAINTS.ENFORCED`, exercised the orphan insert, and passed. All trigger matrix cases then ran in a separate scratch schema and passed. No failed test or scratch schema remains.

These tests prove isolated row-level ownership behavior only. They do not validate application migration-state eligibility, publication/authorization rules, final migration ordering on production data, or live schema impact. Service validation remains required.
