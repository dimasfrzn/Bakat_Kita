# Sprint 5B-G — Migration 0009 Draft Review

**Decision:** `DRAFT — NOT AUTHORIZED FOR EXECUTION`. The draft remains at `migration-drafts/0009_curriculum_program_domain.draft.sql`, outside `bakatkita-db/db/migrations/`. Sprint 5B-G makes no DDL change to it.

## Static review

The draft contains nullable K-06 `attempt_no INT UNSIGNED` plus positive CHECK, nullable K-09 archive metadata columns, and comments withholding K-06 final unique replacement and K-09 actor FK/index/conditional CHECK until preflight. It contains no Program Domain DDL. Migrations 0001–0008 remain immutable. The active read-only verifier continues to target the legacy contract only.

## Omitted DDL and reason

| Omitted structure | Blocking reason |
|---|---|
| `programs` and `program_skills` | Program descriptive/slug fields and physical policy are not fully approved; candidate key and exact types/indexes require closure. Program is canonical table name, but name choice alone is not sufficient DDL evidence. |
| `curriculum_versions` | Version status vocabulary/transitions, version-number allocation, title fields and exact key set are unresolved; K-32 implementation is designed but requires final field/key closure and isolated MySQL evidence. |
| Class/Module Version ownership columns and FKs | Nullable transition is known, but all exact parent candidate keys and allowed state/service handoff are not closed; composite-FK NULL bypass requires explicit presence condition plus service migration-state validation. Existing rows and consumers remain unmapped. |
| Module ownership CHECK/trigger | The allowed legacy/draft/mapped states and prior trigger evidence exist, but final transition and consumer behavior require complete schema contract and specific MySQL test. No trigger has been added to this draft. |
| `lessons`, `lesson_resources` | Field names, type/nullability, resource rights/type/access and Lesson lifecycle policy remain incomplete. K-41 blocks publication-dependent criteria. |
| `lesson_progress`, `lesson_reflections` | Exact identity, status/evidence fields, parent tuple keys and transition mapping are unresolved. K-13/K-14/K-15 semantics need service behavior; K-41 blocks completion representation. |
| K-06 final unique key/cutover | Requires deterministic Enrollment attempt preflight/backfill; final unique `(user_id,class_id,attempt_no)` must replace old pair unique at cutover, preserve active global guard and allocation transaction behavior. No data inspected. |
| K-09 archived_by FK/index and conditional CHECK | Requires evidence-based archive-row profiling, actor mapping and approved remediation; no data inspected. |
| K-32 generated unique and K-39 Class Version unique | Distinct invariants, but exact table fields/keys, duplicate preflight and MySQL behavior remain unverified. |
| Lesson/history FKs and indexes | Exact parent candidate keys and signedness/nullability closure are absent; legacy reader/writer handoff is not complete. |
| K-42 target deltas | K-42 is separate from K-06. Existing `project_progress.current_attempt_no`, `max_attempts` and `submissions.attempt_no` changes need exact DDL and review of nullable CHECK semantics; not supported by the current draft. |

## Current disposition

No draft edits are warranted because none of the additional structures above has a complete approved field/key specification and validated transition plan. No migration was moved, executed, or connected to a database. Before draft expansion, close the target field dictionary and FK/index catalog, prove consumer handoff, complete mapping/preflight rules, keep K-41 publication blocked, and obtain separately authorized isolated MySQL verification. Migration runner inclusion and execution require a separate explicit authorization.

## Independent readiness gates

| Gate | Classification | Evidence / remaining condition |
|---|---|---|
| Legacy consumer inventory | PENDING | Static source inventory confirms current legacy consumers and absent workflows; handoff/regression tests do not exist. |
| Seven new table fields | PENDING | Relationships are designed, but all seven physical field specifications remain partial. |
| FK/index design | DESIGNED | Ordered candidate tuples and legacy edges reviewed; candidate parent keys/types and transition nullability still need technical closure. |
| Deterministic mapping / retirement | PENDING | Static mapping plan exists; no source data inspected or mapping approved. |
| Pure verifier coverage | TESTED | Synthetic fixture tests pass; not evidence of a live schema. |
| Target contract completeness | NOT VERIFIED | `catalog_complete` intentionally remains false. |
| K-41 publication/lesson completion | BLOCKED | Requiredness, criteria/evidence and approved tested validator are unresolved. |
| MySQL 8.4.3 behavior / physical schema | NOT AUTHORIZED / NOT VERIFIED | Database access and SQL execution were prohibited in this sprint. |
| Migration 0009 | DRAFT — NOT AUTHORIZED | Remains outside active migration runner; no DDL change. |
| Initial schema freeze | **NOT READY FOR FREEZE** | Consumer, field, mapping, K-41, physical verification and recovery evidence remain open. |
