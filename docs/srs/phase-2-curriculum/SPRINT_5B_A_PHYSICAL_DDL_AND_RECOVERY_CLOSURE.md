# Sprint 5B-A — Physical DDL Closure and Recovery Preparation

| Field | Value |
|---|---|
| Project | BakatKita |
| Review date | 2026-11-22 (Asia/Bangkok) |
| Target discussed | `bakatkita_dev`; not connected to during this review |
| Target engine | MySQL 8.4.3, as reported by prior Sprint 5A/5B read-only evidence |
| Scope | Source review, migration/contract/verifier review, local backup-tool availability |
| DDL, migration, database write, backup, or restore | Not performed |
| Decision | **NOT READY to freeze or author the first migration** |

## 1. Executive Summary

The Sprint 5A design gives a sound logical ownership direction and identifies most parent tuples. Every proposed FK must use a complete PRIMARY/UNIQUE parent key in the exact referenced column order under the MySQL 8.4 default `restrict_fk_on_non_standard_key=ON`; every child FK needs an index whose leading columns follow the FK order. The listed Program, PathSkill, Version, Class, and transitional Module tuples can be represented that way. The design is not yet executable or fully closed: exact columns, types, constraint names, ordered indexes, Lesson/history tuples, and some K-06/K-09 constraints are incomplete or absent from the catalogs.

The current schema verifier is insufficient to certify the proposed physical schema. It checks table names/counts and engine/collation, ordered FK tuples/actions, exact unique indexes, stored generated expressions, and CHECK existence/enforcement. It does not compare column definitions, primary keys, ordinary indexes or FK child-index support, CHECK expressions, trigger inventory/behavior, or data/history invariants. The schema contract contains a `pk` field, but the verifier does not consume it. A migration cannot be declared verifier-compatible until the contract and verifier are extended and the generated schema is checked against them.

Generic Program/version/ownership and Lesson structures can be prepared as an **expand-only, non-publishing** schema scope after the key/index contract and verifier are closed. Completion criteria and requiredness remain unresolved. K-41 therefore requires publication to remain unavailable until each required Lesson has approved, structured, server-verifiable criteria and the validator exists. No decision about requiredness or criteria representation is inferred here.

`mysqldump.exe` and `mysql.exe` are available in the local Laragon MySQL 8.4.3 bin directory. No repository backup/restore script was found. The backup destination, free space, protected credential-file location, and isolated restore schema are not confirmed. The report provides command templates and a checklist only. Project Owner approval is still required before any backup or restore operation.

## 2. Sources and Review Limits

Reviewed the Decision Log (including K-01–K-42 and Section J), the Sprint 5A design and reports, the Sprint 5B preflight, migrations `0001`–`0008`, `db/contract/schema-contract.json`, `db/verify-schema.js`, the migration runner, and the migration immutability checker. Migrations `0001`–`0008` are treated as immutable inputs.

No live database endpoint, current migration ledger, live schema, row counts, or server variables were queried in this pass. Previous Sprint 5A/5B reports record MySQL 8.4.3 and prior read-only `bakatkita_dev` evidence; that evidence is not a fresh preflight. No credentials or row-level sensitive values were read or printed. The local PowerShell drive query did not provide a usable free-space value, so free space is **unverified**, not zero.

MySQL 8.4 requires FK parent indexes and, with the default restriction enabled, rejects references to non-unique or partial parent keys. MySQL also requires child FK indexes, creating one automatically when no suitable index exists; the final DDL should define and audit intended indexes explicitly to avoid hidden/redundant indexes. CHECK/FK column compatibility is described broadly in the manual; the Sprint 5A isolated probe passed only for the exact tested MySQL 8.4.3/RESTRICT design. Revalidate the final DDL on the target version and actions. MySQL 8.4 supports atomicity per supported DDL statement, but DDL implicitly commits and a sequence of DDL statements is not one rollbackable transaction.

References: [MySQL 8.4 FK constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html), [MySQL 8.4 CHECK constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-check-constraints.html), [MySQL 8.4 atomic DDL](https://dev.mysql.com/doc/refman/8.4/en/atomic-ddl.html), and [statements that cause an implicit commit](https://dev.mysql.com/doc/refman/8.4/en/implicit-commit.html).

## 3. Final FK and Index Matrix

The matrix identifies the exact ordered tuples necessary for the candidate relationships. “Candidate” means structurally implementable, not approved executable DDL. The final migration must specify types, nullability, names, actions, and indexes and must compare them with the live contract and data before deployment.

| Relationship | Child tuple → parent tuple | Required parent key | Required child index / uniqueness | Review |
|---|---|---|---|---|
| Program → CareerPath | `programs(career_path_id)` → `career_paths(id)` | Existing CareerPath PK | Leading `(career_path_id)`; no extra index if a retained key already supplies the prefix | Valid candidate; `programs` is the sole physical Program table by owner decision §J |
| ProgramSkill → Program | `(program_id,career_path_id)` → `programs(id,career_path_id)` | UNIQUE `(id,career_path_id)` | Leading `(program_id,career_path_id)` | Valid candidate; UNIQUE `(program_id,skill_id)` does not support this FK order |
| ProgramSkill → PathSkill | `(career_path_id,skill_id)` → `path_skills(career_path_id,skill_id)` | Existing PathSkill PK | Leading `(career_path_id,skill_id)` | Valid candidate; do not assume ProgramSkill's other unique key covers it |
| CurriculumVersion → Program | `(program_id,career_path_id)` → `programs(id,career_path_id)` | UNIQUE `(id,career_path_id)` | Leading `(program_id,career_path_id)` | Valid candidate |
| CurriculumVersion → CareerPath | `(career_path_id)` → `career_paths(id)` | Existing CareerPath PK | Leading `(career_path_id)` unless another required index supplies it | Implementable, but redundant for referential existence once Program ownership is enforced. Keep only if a separate approved invariant/query need justifies it; otherwise omit to avoid duplicate enforcement/indexing |
| Class → CurriculumVersion | `(curriculum_version_id,career_path_id)` → `curriculum_versions(id,career_path_id)` | UNIQUE `(id,career_path_id)` | Leading `(curriculum_version_id,career_path_id)` | Valid candidate; also UNIQUE `classes(curriculum_version_id)` for K-39 |
| Module → legacy Class | `(class_id,career_path_id)` → `classes(id,career_path_id)` | UNIQUE `(id,career_path_id)` | Leading `(class_id,career_path_id)` | Existing FK/key; retain through expand/backfill/compatibility |
| Module → CurriculumVersion | `(curriculum_version_id,career_path_id)` → `curriculum_versions(id,career_path_id)` | UNIQUE `(id,career_path_id)` | Leading `(curriculum_version_id,career_path_id)` | Valid candidate; NULL child columns bypass this FK in transitional rows |
| Mapped Module → Class triple | `(class_id,curriculum_version_id,career_path_id)` → `classes(id,curriculum_version_id,career_path_id)` | UNIQUE exact ordered triple | Leading same triple | Valid candidate; Class must have this explicit parent key if the composite FK is retained |
| Module owner presence | CHECK `class_id IS NOT NULL OR curriculum_version_id IS NOT NULL` | N/A | N/A | Passed isolated MySQL 8.4.3 probe with the three candidate FKs using RESTRICT. It rejects ownerless rows only; service eligibility remains required. Retest final DDL and do not generalize to other actions/versions |
| Module sequence | UNIQUE `(curriculum_version_id,position)` | N/A | Unique index in that order | Candidate; legacy NULL Version rows do not collide under MySQL nullable-UNIQUE semantics. Preserve old active-skill guard until its replacement is active and verified |
| Version publication | Generated nullable key based on `Program id` only for PUBLISHED Versions; UNIQUE generated key | N/A | UNIQUE generated column | Candidate for K-32. Exact expression/type/name and duplicate preflight remain to be fixed. It is distinct from Class-per-Version |
| Class-per-Version | UNIQUE `classes(curriculum_version_id)` | N/A | Unique index | K-39 applies to every Class status. NULL draft assignments may repeat; each populated Version can have at most one Class |
| Lesson → Module | `lesson(module_id)` → `modules(id)`; optionally a composite Module/Version tuple | Module PK; composite form requires an exact UNIQUE Module parent tuple | Leading FK columns in exact order | Single-column ownership is implementable. Version-scoped history requires the additional parent key and exact columns to be finalized |
| LessonResource → Lesson/File | Lesson and optional shared `files` references | Lesson PK; File PK | Leading child FK columns | Generic ownership is implementable; resource types, rights, visibility, and any same-Module composite tuple remain open |
| Enrollment/history → Class/Version/Module/Lesson | Existing `enrollments(id,class_id)` plus approved Class/Version, Module/Version, Lesson/Module parent tuples | Exact UNIQUE keys for every composite parent | One leading child index for each FK tuple; retain existing indexes while old readers/constraints exist | Design intent is sound; exact physical child columns/keys are not fully specified, so cross-Version history integrity is not closed |
| Existing Quiz/Project/Submission/Review/Certificate history | Preserve migration-defined FKs/unique/index/generated keys | Existing PK/UNIQUE tuples in `0001`–`0008` | Preserve each current supporting index until independently proven redundant | No reparenting or ID rewrite; validate target changes against all old tuples and readers |

### Constraint-specific findings

- **K-39 and K-32 remain independent.** `UNIQUE classes(curriculum_version_id)` limits all Classes per Version. A separate generated nullable unique Version key enforces one PUBLISHED Version per Program. Do not substitute one for the other.
- **`published_path_key` handoff:** retain the existing generated unique key while creating and validating the K-39 Class/Version uniqueness and K-32 Version/Program publication guard. Only then, with duplicate and status preflight clean and the replacement keys active, drop `published_path_key`. No gap in the publication guard is acceptable. K-39's unique Version key already limits a Class per Version; a second generated “published class per Version” key would be redundant.
- **Module transition:** direct CHECK is a tested candidate for the tested MySQL 8.4.3 RESTRICT topology. FKs match populated tuples; the CHECK only asserts at least one owner column is present. Service logic must still allow A only for approved unmapped legacy rows, permit B only when tuple values match, allow C only in an eligible Draft workflow, and enforce publication/access policy. Remove the `class_id`-dependent CHECK only when Class ownership is retired and Version ownership is `NOT NULL`.
- **K-06 enrollment re-enrollment:** add `attempt_no` and replace UNIQUE `(user_id,class_id)` with UNIQUE `(user_id,class_id,attempt_no)`; preserve `UNIQUE(id,class_id)`, Class FK, user FK, and the active-user generated unique key. Number allocation remains serialized by the user-row lock and server transaction.
- **K-09 archive:** catalog the `archived_at`, `archived_by` FK to Users, and `archive_reason` columns; add a named CHECK that requires all three for ARCHIVED and requires all three NULL for every other status. Keep status/metadata changes atomic in service and preserve StatusHistory provenance. `archive_reason` type/length and index need an explicit design decision.
- **K-42 attempt counters:** change `project_progress.current_attempt_no` and `submissions.attempt_no` to `BIGINT UNSIGNED`; make `project_progress.max_attempts` nullable without default 4; preserve `(project_progress_id,attempt_no)` and the open-submission guard. The existing comparison CHECK evaluates UNKNOWN when the maximum is NULL, which MySQL CHECK accepts; that matches “no business limit” but should be made explicit in the final expression if desired. Service logic must enforce finite limits, monotonic allocation, and overflow rollback. Do not alter `0005`.
- **Constraint names:** final FK/CHECK/index names must satisfy MySQL identifier limits and schema-level name uniqueness rules. The current 5A catalog uses descriptive aliases but is not a complete executable name register.

## 4. Constraint and Migration Compatibility

| Item | Result | Required closure |
|---|---|---|
| MySQL 8.4 strict parent-key rule | Candidate parent tuples above use full PK/UNIQUE tuples in exact order | Verify every final parent index is full, unique, non-prefix, non-null where appropriate; keep `restrict_fk_on_non_standard_key=ON` |
| FK child indexes | MySQL requires indexed child tuples and may auto-create an index | Define intentional child indexes explicitly; compare actual prefixes to avoid both implicit and redundant indexes |
| CHECK/generated nullable unique semantics | Supported in this server family; owner CHECK/three RESTRICT FKs specifically probed in 8.4.3 | Re-run compatibility probe against exact final DDL; verify generated expression, type, null behavior, and enforced status |
| FK actions | Existing migrations use RESTRICT/RESTRICT | Keep RESTRICT/RESTRICT for ownership/history absent a separately reviewed need; CHECK compatibility probe does not cover CASCADE/SET NULL |
| Atomic DDL/recovery | Each supported DDL statement may be atomic, but statements implicitly commit and a whole migration file is not transactional | Treat the runner's RUNNING/FAILED state as a stop signal; inspect actual partial structure and repair forward or restore under separate approval; no automatic rollback promise |
| Migration immutability | Runner checks SHA-256 for applied files; immutable checker rejects staged changes/deletions/renames to existing migrations | Add only the next forward-only migration after approval; keep `0001`–`0008` byte-for-byte unchanged |

## 5. Schema Verifier Compatibility

`bakatkita-db/db/verify-schema.js` reads metadata from `information_schema`; it does not execute DDL. Its current coverage is:

| Schema element | Current verifier coverage |
|---|---|
| Table names/count, InnoDB engine, utf8mb4 collation | Yes |
| FK constraint names, ordered child/reference columns, referenced table, RESTRICT actions, aggregate counts | Yes |
| Referenced parent PK/UNIQUE ordered tuple under current index metadata | Yes, by exact unique-index comparison |
| Declared UNIQUE indexes and generated STORED expression | Yes, including order and normalized expression |
| CHECK name and enforced flag/count | Presence/enforcement only; CHECK expression is not compared |
| Column names/types/signedness/nullability/default/enum | No |
| Primary-key definition despite `pk` arrays in JSON | No; contract field is currently not read by verifier |
| Non-unique indexes and required child-index prefixes | No |
| Trigger definitions/order/behavior | No |
| Row-level mapping, ownership-state/service eligibility, publication/access, history completeness | No; requires data probes and service tests |

Therefore the existing verifier **cannot certify** the proposed schema alone. Before calling the first migration verifier-compatible, extend the contract/verifier to cover the missing structural fields and invariant tests, or document separate authoritative validation with equivalent failure gates. Update expected counts and add fixture/verification cases for all new FKs, unique/generated keys, CHECKs, and any trigger selected. Preserve service guards as a separate layer. No verifier was run in this review.

## 6. K-41 Boundary and Safe Initial Scope

K-41 requires every required Lesson to have structured, server-verifiable completion criteria before its CurriculumVersion can be published. Requiredness, criteria types, evidence payloads, and schemas remain unresolved. This review defines none of them.

**Potential generic expand scope after physical keys/verifier are closed:** canonical `programs`, `program_skills`, `curriculum_versions`, nullable Class/Module Version ownership fields and transition constraints, generic Lesson identity/order/content-neutral fields, and LessonResource ownership references. These may support draft storage and later mapping. Any field that implies requiredness, criteria encoding, validation evidence, rights/access, or an approved Program curriculum must wait for a separate decision.

**Must wait:** criteria storage/validation schema, required/optional classification, authored Program 01 lesson data and Program 02–10 curriculum, resource type/rights policy, and any completion criteria used to unlock lessons or Modules. Existing `materials` must not be inferred to equal LessonResources.

**Publication remains disabled:** no CurriculumVersion may be published and no learner-facing enrollment/lesson/progress behavior may rely on these new structures until required Lessons and criteria are defined, the server validator rejects absent/invalid criteria, atomic K-32/K-34 publication is implemented, and K-41 tests pass. Existing behavior is not changed by this report.

## 7. Safe Initial Migration Scope and Deferred Scope

No migration is authored here. A future first migration may be scoped as expand-only and forward-only: add the new Program/version/association and generic lesson structures; add nullable Class/Module Version ownership; add exact PK/UNIQUE/FKs/indexes and the tested Module owner CHECK; preserve `published_path_key`, all old columns/keys/readers, existing IDs, and all history. Do not backfill ambiguous rows or seed curriculum under this scope. New publication remains disabled.

Defer publication/criteria fields, any destructive contract step, removal of `published_path_key`, retirement of Module `class_id`, nullability tightening, old-index removal, and historical content conversion until decisions, deterministic mapping, compatibility deployment, consumer inventory, duplicate/orphan checks, and recovery evidence are complete. The initial physical DDL cannot be frozen until the matrix and verifier gaps above are resolved.

## 8. Backup and Restore Procedure — Approval Required

Local source inspection found `mysqldump.exe` and `mysql.exe` under `C:\laragon\bin\mysql\mysql-8.4.3-winx64\bin`; `mysqlsh.exe` was not found in PATH. No repository backup/restore automation was found. No database endpoint, credential, backup destination, or restore target was accessed or verified during this review. Free disk space was not reliably reported. Do not place a dump in the repository or print row contents/credentials.

The following Windows `cmd.exe` command forms are prepared but **not executable until** the Project Owner approves the operation, DBA confirms the endpoint and protected option file, an external backup directory is selected and has sufficient free space, and a fresh preflight confirms the source is exactly the intended local Development database. The option file must be ACL-restricted and contain connection options without embedding credentials in the command line or report.

```bat
set "MYSQL_BIN=C:\laragon\bin\mysql\mysql-8.4.3-winx64\bin"
set "MYSQL_DEFAULTS=<APPROVED_PROTECTED_OPTION_FILE>"
set "RESTORE_DEFAULTS=<APPROVED_PROTECTED_RESTORE_OPTION_FILE>"
set "BACKUP_FILE=<APPROVED_EXTERNAL_BACKUP_DIR>\bakatkita_dev_<UTC_TIMESTAMP>.sql"
set "RESTORE_DB=bakatkita_restore_<UTC_TIMESTAMP>"

REM Read-only identity check; run again immediately before an approved backup:
"%MYSQL_BIN%\mysql.exe" --defaults-extra-file="%MYSQL_DEFAULTS%" --database=bakatkita_dev --batch --skip-column-names --execute="SELECT @@hostname, @@port, @@version, DATABASE()"

REM After separate explicit approval, identity check, destination/space check,
REM and a DDL freeze only. Positional database name avoids CREATE DATABASE/USE
REM statements in the dump:
"%MYSQL_BIN%\mysqldump.exe" --defaults-extra-file="%MYSQL_DEFAULTS%" --single-transaction --quick --routines --events --triggers --hex-blob --result-file="%BACKUP_FILE%" bakatkita_dev

REM After separate explicit approval, create RESTORE_DB on the isolated restore
REM server only (never on bakatkita_dev), verify the dump has no CREATE DATABASE
REM or USE bakatkita_dev directive, then:
"%MYSQL_BIN%\mysql.exe" --defaults-extra-file="%RESTORE_DEFAULTS%" --execute="CREATE DATABASE %RESTORE_DB% CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci"
"%MYSQL_BIN%\mysql.exe" --defaults-extra-file="%RESTORE_DEFAULTS%" --database="%RESTORE_DB%" < "%BACKUP_FILE%"
```

The commands contain placeholders and are not authorized to run. Restore must use an isolated instance/schema verified independently of the source; inspect only dump directives/metadata before restore, not row data. If dump-tool behavior or options differ from the listed version, stop and update the reviewed commands. Confirm target isolation again immediately before restore.

### Required approval and verification checklist

- [ ] Project Owner explicitly approves a named backup and restore operation.
- [ ] Re-verify hostname/port, server version, schema name, migration ledger, and Development identity using read-only checks; stop on any mismatch. Never access Staging or Production.
- [ ] Confirm a protected option file is used; do not put passwords in shell history, process listings, or report output.
- [ ] Select an external, access-controlled backup destination; verify available disk space and retention/encryption requirements.
- [ ] Confirm the timestamped output path does not already exist and cannot overwrite another backup.
- [ ] Freeze schema DDL for the dump interval; `--single-transaction` does not protect against concurrent DDL.
- [ ] Freeze schema DDL for the dump interval; `--single-transaction` does not protect against concurrent DDL.
- [ ] Create a checksum and record UTC time, dump-tool version, source identity, and file size without printing row contents.
- [ ] Restore to a separate disposable server/schema; prove the restore target cannot resolve to `bakatkita_dev` and inspect dump database-selection directives before executing.
- [ ] Verify ledger/checksums, object counts, FK/UNIQUE/CHECK inventory, and aggregate row counts; run the schema verifier only against the isolated restore after its limitations are addressed.
- [ ] Record restore duration and integrity evidence; retain the source database untouched. Do not drop the restore target until its disposal is separately authorized.

Backup/restore is **procedure-prepared only**; no backup or successful restore evidence exists from this review.

## 9. Forward Recovery Playbook

MySQL DDL is not one transaction across a migration file. Do not promise automatic DDL rollback or blind rerun. The repository runner writes `RUNNING` before applying a file and records `FAILED` and stops when a statement fails; its documented behavior is a manual-recovery gate.

| Failure | Required response |
|---|---|
| Partial DDL execution / `RUNNING` or `FAILED` ledger row | Stop writers/cutover as appropriate; preserve logs; obtain approved read-only inventory of actual objects and completed statement boundary. DBA chooses a reviewed forward repair or approved isolated restore. Do not edit/re-run the migration file or mark it APPLIED by hand. |
| Duplicate UNIQUE/generated-key failure | Keep old guards and data; report duplicate keys without exposing sensitive row values; determine approved mapping/merge policy; clean only through separately approved forward repair; rerun duplicate preflight before adding the unique guard. |
| FK parent/child/index failure | Preserve source rows and existing constraints; inspect exact ordered key tuples, types/signedness/collation and child index prefixes. Correct design/mapping with a new forward-only migration after review; never disable checks or switch to nonstandard parent keys to force success. |
| Invalid or ambiguous legacy mapping | Quarantine/report unresolved identities and counts; do not infer from title/position, delete, or rebind historical IDs. Stop contract changes until deterministic mapping is approved. |
| Schema verifier failure | Stop rollout/contract. Distinguish schema defect from contract/verifier defect; inspect live schema read-only, correct forward, update contract/verifier and fixtures in same reviewed package, then verify against isolated rehearsal. |
| Interrupted application compatibility rollout | Keep expand schema and old columns/guards; stop deployment/cutover; route to a compatible application version or roll application forward under the approved runbook. Do not contract/drop legacy fields while any reader/writer may use them. |
| Failed compatibility deployment or trigger/check mismatch | Stop writes to affected new paths; preserve both old/new columns and guards; capture sanitized errors; choose tested forward repair or restore under explicit approval. Replace/drop triggers only after backfill and final constraints are verified. |
| Restore/backup verification failure | Migration remains blocked. Do not use an unverified backup for recovery; Operations/DBA must establish a successful isolated restore and documented recovery objectives. |

Every recovery action must identify owner, target, data-loss window, write freeze/replay plan, and approval. Existing migrations `0001`–`0008` remain immutable throughout.

## 10. Migration Readiness Checklist

- [ ] Approve/finalize exact physical table/column/key/index/constraint names and definitions.
- [ ] Close all exact ordered FK and child-index tuples, including LessonResource and historical Enrollment/Class/Version/Module/Lesson paths.
- [ ] Add explicit K-06 enrollment attempt unique key and K-09 archive columns/FK/CHECK to the physical catalog.
- [ ] Finalize K-32 generated unique key and prove its interaction with K-39 Class-per-Version; keep `published_path_key` until replacement guards are active.
- [ ] Re-run CHECK/FK compatibility on exact MySQL 8.4.3 final DDL; keep RESTRICT actions unless separately tested and approved.
- [ ] Extend schema contract/verifier for column definitions, PKs, ordinary child indexes, CHECK expression, and triggers if used; add invariant fixtures/tests without changing existing migration files.
- [ ] Decide K-41 criteria model and requiredness before enabling publication; until then publication stays disabled.
- [ ] Re-run fresh environment/schema/data/consumer preflight and confirm `bakatkita_dev` identity.
- [ ] Obtain backup/restore operation approval, destination/space confirmation, and successful isolated restore evidence.
- [ ] Review failure/recovery runbook and application expand/compatibility/contract ordering.
- [ ] Obtain explicit approval to author the first forward-only migration after `0008`; do not stage or execute it under this report.

## 11. Exact Remaining Blockers

1. The Sprint 5A schema remains a logical target, not complete executable DDL; several index/constraint definitions are candidates and two existing-decision areas (K-06/K-09) are missing explicit physical catalog entries.
2. The exact LessonResource and full Enrollment/Version/Module/Lesson history key/index sets are unspecified.
3. The verifier/contract cannot currently certify all physical columns, PKs, child indexes, CHECK expressions, or triggers in the proposed design.
4. K-41 requiredness and completion-criteria representation/validator are unresolved; no publication-ready release may proceed until settled.
5. Backup destination, available free space, protected option file, isolated restore server/schema, and explicit operation approval are absent; no backup/restore verification evidence exists.
6. Fresh local endpoint/schema/ledger/data preflight and complete consumer/mapping inventory are absent in this review.
7. No migration authoring or execution approval has been provided by this report; migrations `0001`–`0008` must remain immutable.

## 12. Recommended Next Sprint

**Sprint 5B-B — Physical Contract Closure and Migration Package Review.** Resolve the exact schema/constraint/index register (including K-06/K-09 and history tuples), extend the contract/verifier and its invariant coverage, decide or explicitly defer K-41 publication capability, and review a no-execution migration package plus recovery script. Keep backup/restore as a separately approved Operations task. Only after those closures should a first forward-only migration be authored; execution requires its own explicit approval and successful isolated restore evidence.

## 13. Exit Criteria Results

| Exit question | Result |
|---|---|
| Is physical FK/index design ready? | **NO.** Logical tuples are mostly feasible, but exact DDL, full history keys, and index closure remain incomplete. |
| Can the current schema verifier validate the proposed schema? | **NO, not completely.** It can compare some FK/UNIQUE/generated/CHECK metadata but omits critical structural fields and child indexes. |
| Can the initial migration scope be frozen? | **NO.** Generic expand scope is identified, but the physical contract/verifier, K-06/K-09 entries, and exact key matrix are not closed. |
| Is backup/restore prepared? | **Procedure template only.** Tools are available; destination/space/isolated target/approval and successful restore evidence are missing. |
| Can migration authoring begin? | **NO.** Resolve blockers, get explicit authoring approval, and preserve `0001`–`0008`. |

## Validation and Worktree

This review did not connect to any database; run SQL/DDL; create or execute migrations; modify source/configuration/contract; seed; back up or restore; or access Staging/Production. Existing tracked and untracked worktree changes were present before this report and have been preserved. The report is the only file created for Sprint 5B-A; no file was staged or committed.

`git diff --check` is applicable to tracked changes only; this new report is untracked, so its trailing whitespace and Markdown structure must also be checked directly before treating it as complete. The worktree remains broadly modified/untracked as pre-existing; do not interpret it as a clean tree.
