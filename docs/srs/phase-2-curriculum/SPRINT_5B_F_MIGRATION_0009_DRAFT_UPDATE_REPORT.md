# Sprint 5B-F — Migration 0009 Draft Update Report

**Status:** DRAFT — NOT AUTHORIZED FOR EXECUTION
**Location:** `docs/srs/phase-2-curriculum/migration-drafts/0009_curriculum_program_domain.draft.sql`
**Active runner discovery:** excluded; remains outside `bakatkita-db/db/migrations/`.

## Changes in this sprint

The draft retains the existing nullable EXPAND columns:

- `enrollments.attempt_no INT UNSIGNED NULL`
- `archived_at DATETIME NULL`
- `archived_by BIGINT UNSIGNED NULL`
- `archive_reason VARCHAR(500) NULL`

One additive K-06 constraint was added:

```sql
CHECK (attempt_no > 0)
```

Candidate name: `chk_enrollments_attempt_positive`. With `attempt_no` NULL in EXPAND, the CHECK is intended to permit legacy rows while rejecting zero and other non-positive values. This is **READY FOR MYSQL TEST**, not tested or authorized. The final owner decision still requires NOT NULL after deterministic backfill and preflight.

## Deliberately withheld DDL

- K-06 triple UNIQUE replacement remains withheld. It must replace the old `UNIQUE(user_id,class_id)` at contract cutover; retaining both would preserve the no-re-enrollment rule and an overlapping unique index. Preserve `active_user_key` and `uqg_enrollments_1`.
- K-09 `archived_by` FK and child index, and the conditional archive CHECK, remain withheld until legacy status/metadata rows are profiled and remediation is approved.
- No Program/Version/Class/Module/Lesson DDL, K-32/K-39 guards or history FKs were added because complete fields, types, parent keys and consumer compatibility remain pending.

## Static safety review

The draft remains in the documentation draft directory and is not discoverable by the active runner's `db/migrations` directory scan. No migration runner, database connection, SQL execution, backup, restore, seed, or data access occurred. Migrations 0001–0008 were not edited. The CHECK name was searched across migration source and does not collide with an existing migration constraint. MySQL 8.4.3 behavior, existing data compatibility and target DDL remain NOT VERIFIED.

## Next gates

1. Run exact K-06 CHECK and replacement-key behavior only in a separately authorized disposable MySQL 8.4.3 target.
2. Profile and approve deterministic Enrollment attempt mapping before NOT NULL.
3. Profile archive metadata and actor references; obtain approved remediation before K-09 FK/CHECK.
4. Close pending field/FK/index catalogs and K-41/consumer gates before adding further target DDL.
5. Obtain separate explicit authorization before moving any draft into the active migration directory or executing it.
