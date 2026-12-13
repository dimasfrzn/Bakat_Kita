# Phase 03 Historical Migration 0009 Draft Reconciliation

## Inventory and execution boundary

The historical draft inventory is in `docs/srs/phase-2-curriculum/migration-drafts/`; the located executable-text candidate is `0009_curriculum_program_domain.draft.sql`. Other Phase 2/3 design and review documents contain proposed 0009 fields and constraints but are not SQL files in the migration runner's executable directory. The migration runner reads only `bakatkita-db/db/migrations/*.sql`, requires contiguous `NNNN_name.sql` names, and stores checksums/status in `schema_migrations`. The historical draft remains untouched and cannot be discovered by the runner.

The sole authoritative executable migration is `bakatkita-db/db/migrations/0009_program_database_foundation.sql`.

## Reconciliation summary

| Topic | Historical draft / earlier proposals | Final migration 0009 |
|---|---|---|
| Coverage | The located 0009 draft is a partial K-06/K-09 fragment, not a complete Program domain migration. | Adds Program, payment evidence, curriculum version, and Program review tables plus required changes to existing learning tables. |
| Content | Early drafts do not carry the final approved Program 01 completeness and editorial safeguards. | Reuses actual curriculum JSON; keeps DRAFT; does not invent lesson bodies, resources, explanations, rubric, or price. |
| Legacy mapping | Prior proposals contain target concepts but do not establish current row ownership evidence. | No heuristic Program mapping; deterministically sets legacy attempt_no to 1 only after old uniqueness proves one row per user/Class. |
| Enrollment | Early draft constraints do not capture the final cross-Program active enrollment and Program/version/class tuple requirements in one final physical schema. | Preserves a legacy active key and adds a Program active key plus composite ownership FKs. |
| Certificate/review | Draft fragment does not close certificate identity across re-enrollment or review lock after issuance. | Adds FK-proven certificate source identity, Program-wide active certificate uniqueness, review unique/source keys, checks, and lock triggers. |
| Payment | No reusable payment domain was found in current schema. | Adds minimal provider-verified evidence storage and a composite enrollment FK; provider authentication and price comparison remain transactional service responsibilities. |

The migration runner's static discovery was verified by `listMigrations()` and by isolated execution: it applied versions 0001-0009 in order and did not scan the docs draft. There is exactly one SQL migration numbered 0009 in the executable directory.
