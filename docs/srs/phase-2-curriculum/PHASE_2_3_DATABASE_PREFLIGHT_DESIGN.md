# Phase 2.3 Database Preflight Design

> **Status:** historical Phase 2.3 read-only schema impact and query design. SQL examples contain SELECT-only statements and were not executed in that review. No migration, seed or database write occurred. Migrations 0001-0008 remain immutable. The 16-module baseline and proposed constraints here are not active; use `DECISION_LOG.md` K-01–K-42 and `DATABASE_DESIGN_PROPOSAL.md` for current decisions. K-41/K-42 are target design decisions and do not describe the current schema.

## 1. Sources inspected and current constraints

Sources: `db/contract/schema-contract.json`, migrations 0001-0008, `db/migrate.js`, migration guard, and Phase 2.3 contracts.

- MySQL target is 8.4. Migration runner is ordered/forward-only and verifies SHA-256 of applied files. It records RUNNING/APPLIED/FAILED and obtains GET_LOCK. MySQL DDL is not transactionally rolled back. A partially failed migration stops the runner pending conscious recovery.
- `modules.active_skill_key = IF(is_active=1,primary_skill_id,NULL)` and `uqg_modules_1(class_id,active_skill_key)` prevent repeated active primary skills in a class. That conflicts with 16 modules using 5/6 skills.
- `uq_modules_1(id,class_id)` is a separate referenced parent unique key for child composite FKs. Retain it. `fk_modules_1` checks class/path; `fk_modules_2` checks path/primary skill.
- `modules.position` is SMALLINT UNSIGNED NOT NULL but not unique in 0003. `roadmap_items` separately enforces unique roadmap/module and roadmap/position. `skill_prerequisites` in 0002 is a career-path skill-to-skill relation with composite path FKs and no-self-edge CHECK; cycle prevention is an application guard (T20), not a database graph constraint.
- No module code, curriculum version or milestone attribute/table exists. Project is one per module; project progress/submission constraints retain project/module, rubric/project, sequence and review references, but no milestone relation exists.
- `skill_assessment_attempts` is user/path scoped, one open per user/path, and has no `skill_id`; snapshots/results identify the selected skill. `roadmaps.assessment_attempt_id` is a nullable single FK, although approved Phase 2.3 flow is 5/6 sequential skill attempts.
- 0008 `skill_assessment_option_snapshots` has unique `(attempt_id,skill_question_id,source_option_id)` named `uq_saos_source_option`. Answers FK to live source option and question snapshot, but no FK proves selected option is included in that attempt's option snapshot.
- Certificate table allows one ISSUED certificate/enrollment through generated `issued_enrollment_key`; it does not enforce completion eligibility. Event order is OD-17.

## 2. Schema impact recommendations

### 2.1 `uqg_modules_1` and active-position uniqueness

**PROPOSED:** after handler/publish validation is updated, replace active-skill uniqueness with generated nullable `active_position_key = IF(is_active=1,position,NULL)` and unique `(class_id,active_position_key)`. Keep `primary_skill_id NOT NULL`, existing path/class FKs and `uq_modules_1(id,class_id)`. Retain history rows by leaving generated key NULL for inactive modules.

Replacement allows primary skills to repeat and prevents duplicate active positions within a class. It does not ensure 16 modules, contiguous 1..16, identity codes, milestone count or published content validity; service/moderation checks must enforce those. Do not drop or reinterpret `skill_prerequisites`: PRD FR-SA-002 separately requires acyclic skill prerequisites. The linear roadmap decision means skill edges do not sort or gate modules, not that the existing skill graph/table is deleted. Decide generated column versus functional unique index after verifying MySQL and verifier support; generated-key matches existing conventions but is still PENDING_APPROVAL. Update schema contract/guards with migration.

### 2.2 Identity and milestone metadata

No source exists today. **PROPOSED:** persistent versioned curriculum registry is backend runtime authority. Stable identity code and milestone sequence are data under that version. Identity table alone cannot express milestone semantics. Version/class/path links should use composite FKs and RESTRICT; a transaction/publish guard checks exactly four approved milestones in sequence 1..4 and same active class/path. SQL row constraints cannot ensure exactly four child records.

Curator/admin approval, mentor author permissions, immutable PUBLISHED version, audit fields and new-version correction workflow are PENDING_APPROVAL. Do not backfill milestone flags from pending suggested codes. Once rows are referenced by enrollments/submissions, do not delete or reassign identity. Schema names are conceptual, not migration instructions.

### 2.3 Composite FK for assessment selected option

**PROPOSED candidate:** `skill_assessment_answers(attempt_id,skill_question_id,selected_option_id)` references `skill_assessment_option_snapshots(attempt_id,skill_question_id,source_option_id)`, backed by existing unique `uq_saos_source_option`. Columns are BIGINT UNSIGNED in migrations; nullable `selected_option_id` permits unanswered rows (MySQL does not check a composite FK if a child column is NULL). Keep existing source option FK and question snapshot FK unless separately justified.

This would ensure a selected source option belongs to the attempt snapshot, not merely to the live source question. It does not replace authorization or key secrecy. Before migration, ensure no orphan rows, all legacy attempts have snapshots, unique key column order/type matches, foreign_key_checks stays enabled and index/lock impact is acceptable.

### 2.4 Additional gap: roadmap-to-assessment traceability

Single `roadmaps.assessment_attempt_id` cannot represent approved serial results (6 Web attempts, 5 for other paths). Do not store one arbitrary attempt as though aggregate. **PROPOSED:** decide a roadmap-to-skill-result relation `(roadmap_id,skill_id,attempt_id)` with FK to result `(attempt_id,skill_id)` plus path/ownership validation, or explicitly retire field semantics after a traceability replacement is approved. This may require a separate migration and is a blocker to final migration scope.

## 3. SELECT-only preflight SQL (not run)

These are read-only examples for a later approved development/staging preflight. Empty duplicate/orphan results are generally expected. They are not run in this task.

### Current active skill duplicate check

```sql
SELECT class_id, primary_skill_id, COUNT(*) AS active_count
FROM modules
WHERE is_active = 1
GROUP BY class_id, primary_skill_id
HAVING COUNT(*) > 1;
```

### Duplicate active positions under proposed replacement

```sql
SELECT class_id, position, COUNT(*) AS active_count
FROM modules
WHERE is_active = 1
GROUP BY class_id, position
HAVING COUNT(*) > 1;
```

### Published curriculum shape (check count, distinct positions and range)

```sql
SELECT c.id AS class_id, c.career_path_id,
       COUNT(m.id) AS active_modules,
       COUNT(DISTINCT m.position) AS distinct_positions,
       MIN(m.position) AS first_position,
       MAX(m.position) AS last_position
FROM classes AS c
LEFT JOIN modules AS m
  ON m.class_id = c.id AND m.is_active = 1
WHERE c.status = 'PUBLISHED'
GROUP BY c.id, c.career_path_id
HAVING COUNT(m.id) <> 16
    OR COUNT(DISTINCT m.position) <> 16
    OR MIN(m.position) <> 1
    OR MAX(m.position) <> 16;
```

Pair with duplicate query to expose gaps. A published class without content is a readiness issue, not a safe reason to alter schema blindly.

### FK consumers referencing modules

```sql
SELECT TABLE_NAME, CONSTRAINT_NAME, COLUMN_NAME,
       REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME, ORDINAL_POSITION
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
WHERE REFERENCED_TABLE_SCHEMA = DATABASE()
  AND REFERENCED_TABLE_NAME = 'modules'
ORDER BY TABLE_NAME, CONSTRAINT_NAME, ORDINAL_POSITION;
```

Review that parent unique key `(id,class_id)` remains. Never drop `uq_modules_1` when replacing `uqg_modules_1`.

### Answer missing question snapshot (should return zero)

```sql
SELECT a.attempt_id, a.skill_question_id
FROM skill_assessment_answers AS a
LEFT JOIN skill_assessment_question_snapshots AS qs
  ON qs.attempt_id = a.attempt_id
 AND qs.skill_question_id = a.skill_question_id
WHERE qs.attempt_id IS NULL;
```

### Selected source option missing from that attempt's option snapshot (should return zero)

```sql
SELECT a.attempt_id, a.skill_question_id, a.selected_option_id
FROM skill_assessment_answers AS a
LEFT JOIN skill_assessment_option_snapshots AS os
  ON os.attempt_id = a.attempt_id
 AND os.skill_question_id = a.skill_question_id
 AND os.source_option_id = a.selected_option_id
WHERE a.selected_option_id IS NOT NULL
  AND os.source_option_id IS NULL;
```

### Snapshot counts per attempt (inspection under 8-question/4-option contract)

```sql
SELECT qs.attempt_id, qs.skill_id,
       COUNT(DISTINCT qs.skill_question_id) AS question_count,
       COUNT(os.source_option_id) AS option_snapshot_count
FROM skill_assessment_question_snapshots AS qs
LEFT JOIN skill_assessment_option_snapshots AS os
  ON os.attempt_id = qs.attempt_id
 AND os.skill_question_id = qs.skill_question_id
GROUP BY qs.attempt_id, qs.skill_id
HAVING COUNT(DISTINCT qs.skill_question_id) <> 8
    OR COUNT(os.source_option_id) <> 32;
```

If older rows belong to a different approved content policy, inspect by policy/version and preserve them; do not rewrite historical snapshots.

### Identity/milestone integrity (post-migration template only)

These proposed tables do not exist, so this query is not runnable before approval/schema deployment.

```sql
SELECT v.id AS curriculum_version_id, v.career_path_id,
       COUNT(DISTINCT mm.module_id) AS milestone_modules,
       COUNT(DISTINCT mm.milestone_no) AS milestone_positions
FROM curriculum_versions AS v
LEFT JOIN curriculum_milestones AS mm
  ON mm.curriculum_version_id = v.id
WHERE v.status = 'PUBLISHED'
GROUP BY v.id, v.career_path_id
HAVING COUNT(DISTINCT mm.module_id) <> 4
    OR COUNT(DISTINCT mm.milestone_no) <> 4;
```

Add a SELECT anti-join after final table design to verify milestone modules are active and belong to the same version class/path. Do not run this template now.

## 4. Migration risks and recovery

- Next migration number is provisionally 0009 only after checking the actual migration ledger. Do not infer deployed state from filenames.
- Runner is forward-only and checksum guards applied files. DDL is nontransactional; a failed multi-statement file can leave partial schema and runner status FAILED. Stop and inspect each statement/catalog state; never blindly rerun, edit failed/applied files, or mark applied by hand.
- Order drop/add index and FK operations to avoid invalid intermediate assumptions. Keep `uq_modules_1` and all child FKs. Do not disable `FOREIGN_KEY_CHECKS`.
- Unique/generated index creation may scan/lock module rows. Review target table size, metadata lock and DDL algorithm, backup/restore and maintenance window.
- Active-position uniqueness does not ensure contiguous 1..16 or correct curriculum. Update app guards, schema contract, verifier and moderation tests.
- Identity conflicts must fail closed; do not reassign codes or alter rows used by enrollments/submissions. Milestone positions require owner approval first.
- Composite FK fails if option-snapshot anti-join finds rows. Reconciliation needs explicit approval; never bypass FK to make migration pass.
- Roadmap assessment association may add another table/contract. Do not expand migration until PRD/API design is approved.

## 5. Fresh install, upgrade and rollback

| Scenario | Design requirement |
|---|---|
| Fresh install | Apply immutable 0001-0008 then approved 0009+ in order. Contract/guards represent new generated column/index/FKs/identity. Do not edit old migrations. |
| Existing upgrade | Verify ledger/checksums 0001-0008 and actual schema; run SELECT preflight; apply each forward migration once; preserve all module/attempt/review/progress/certificate rows. |
| Interrupted/FAILED DDL | Stop. Compare actual catalog to statements completed. Review recovery before any further migration; DDL is not transactional. |
| Rollback | No destructive down promise. Before seed, use tested backup restore or reviewed compensating forward migration. After metadata references exist, keep rows and switch new enrollments to a prior immutable version; old enrollments retain old version. |
| Contract/test parity | Update schema-contract, verifier counts/guards, migration immutability guard, fresh-install/upgrade tests, duplicate-position and FK orphan tests, and recovery runbook together. |

## 6. Current readiness

Read-only analysis of contract and migrations is complete. SQL was prepared but **not run against a live database**. A/B/C design/review/preflight artifacts are ready; live preflight is not executed. Owner decisions on registry, module/evidence semantics, pending levels/milestones/content and PRD alignment remain open. Migration and seed execution are **BLOCKED**.
