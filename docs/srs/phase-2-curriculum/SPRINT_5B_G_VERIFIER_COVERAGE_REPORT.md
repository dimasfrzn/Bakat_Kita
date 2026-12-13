# Sprint 5B-G — Schema Verifier Coverage Report

## Scope distinction

1. **Pure metadata fixture comparison:** exercised here with synthetic JavaScript objects. It checks comparison logic only.
2. **Caller-supplied metadata snapshot comparison:** `compareTargetSnapshot(..., {source:'future_snapshot'})` can compare an explicitly supplied snapshot but has no provenance proof by itself. It is not used in this sprint.
3. **Actual live database verification:** not performed and **NOT AUTHORIZED**. The existing `db/verify-schema.js` remains legacy-only; no database connection or metadata query was invoked.

## Inspected implementation and gap assessment

`db/schema-verifier-core.js` already compares exact ordered FK child/parent tuples, RESTRICT actions, exact ordered full parent candidate keys, child leading support indexes, column type strings (including unsignedness), nullability/defaults, generated expression/storage, enforced CHECK expressions, unexpected triggers, migration ledger rows, and duplicate physical index signatures. The prior fixture set covered generic examples, not the full K-06/K-09/K-32/K-39 target catalog. The target contract remains explicitly partial and the legacy live verifier does not opt into it.

| Requirement | Existing comparator behavior | Sprint 5B-G evidence / remaining limit |
|---|---|---|
| Ordered FK columns | Compares ordered arrays for child and parent tuples | Existing negative order fixture; new combined fixture verifies an FK mismatch is reported. |
| Exact parent candidate key | Requires exact ordered full unique index | Existing negative missing-parent-key fixture. Does not report which named contract parent key unless the expected FK tuple identifies it. |
| Child supporting index | Requires visible full-column leading prefix in exact order | Existing prefix/order helper test; new K-09 actor FK fixture includes child index. |
| Signedness and nullability | Compares `column_type` text and nullable flag for every contracted field; FK compatibility compares type strings | New negative fixture changes `INT UNSIGNED` to `INT` and changes `archived_by` nullability. This proves string-based metadata mismatch logic, not server compatibility. |
| K-06 positive CHECK and final attempt UNIQUE | Generic CHECK/UNIQUE comparator; prior logical tests model positive value/sequence semantics | New target fixture includes enforced `attempt_no > 0` and `(user_id,class_id,attempt_no)` UNIQUE; mutation fixture detects wrong type. Transaction/lock/allocation remains service behavior and is not structurally proven by these metadata fixtures. |
| K-06 active-global guard | Generic STORED generated + unique association checks | New fixture preserves active generated unique key. Does not test concurrent inserts. |
| K-09 conditional CHECK | Exact normalized expression and enforcement | New fixture includes all-or-none archive expression and reports unenforced check. Character trimming and actor existence remain service/FK semantics respectively. |
| K-09 archived actor FK/index | FK action/type, parent key and support index comparison | New fixture includes `archived_by -> users(id)` and `idx_enrollments_archived_by`; negative wrong child tuple is detected. |
| K-32 generated guard | Expression/storage and generated UNIQUE association are compared | New fixture models STORED nullable `published_program_id` and detects altered generation expression. |
| K-39 Version/Class UNIQUE | Named exact UNIQUE is compared | New fixture includes unique `classes(curriculum_version_id)` and detects its removal. Kept distinct from K-32. |
| Duplicate physical indexes | Detects duplicate definitions by table/order/direction/prefix/unique/visibility/type | Existing positive/negative fixtures. |
| Unexpected triggers | Contract inventory and extra trigger detection | Existing tests; new target fixture specifies empty inventory. Trigger body canonicalization and runtime execution are not tested. |
| Migration ledger integrity | Compares manifest version/name/checksum/status and rejects extra rows | Existing generic negative checksum fixture. Target fixture has empty ledger only; immutable legacy manifest checks remain in existing test. |
| Historical owner tuples | Comparator checks FK tuple structure when explicitly declared | New field contract is not complete; it cannot assert all intended historical tuples until target fields and keys close. Generic fixture is not proof the Program Domain tuple set is complete. |
| CHECK enforcement | Requires metadata `enforced === 'YES'` | Existing and new fixtures test enforcement flag; no MySQL CHECK behavior was tested. |
| Target vs legacy separation | `compareTargetSnapshot` rejects legacy mode and partial target catalog | Existing tests prove partial target returns NOT_VERIFIED and legacy mode is BLOCKED. |

## New tests

Added a single comprehensive synthetic metadata fixture in `tests/unit/schema-verifier.test.js` that supplies K-06 attempt/active guards, K-09 fields/check/FK/index, K-32 generated guard, and K-39 Version uniqueness; the positive fixture must produce no findings. Its negative copy mutates signedness, nullability, K-39 key presence, FK child tuple, CHECK enforcement and K-32 expression and asserts the relevant mismatch findings.

The fixture is deliberately local to the unit test. It does **not** modify `target-schema-contract.json` into a falsely complete contract, and does not establish actual DDL syntax, MySQL enforcement, trigger compatibility, transaction concurrency, or installed database state.

## Remaining verifier gaps

- Exact new-table columns, all FK definitions and named parent keys remain incomplete; contract coverage therefore stays `catalog_complete: false` and comparator returns NOT_VERIFIED for the target contract.
- Metadata `column_type` string comparison is strict-normalized text, not a full MySQL type compatibility engine; collation/charset compatibility for textual keys would need explicit contract coverage.
- Logical K-06 attempt allocation transaction (`SELECT ... FOR UPDATE`), K-09 atomic status/metadata transition, K-13 access/edit rules, K-14 lock response content, K-15 completion derivation, K-41 validation and consumer authorization are not metadata-checkable and need service tests.
- Existing target data uniqueness/orphan preflight, migration row preservation and generated-expression behavior require a separately authorized isolated MySQL stage; prohibited here.
- K-42 project attempt widths/nullable max-attempt logic and existing CHECK interaction require additional exact physical contract and later technical review; not conflated with K-06.

## Test outcome

Executed `node --test tests/unit/schema-verifier.test.js` from `bakatkita-db`: **18 passed, 0 failed**. This includes the new combined target metadata positive/negative fixture and existing pure metadata tests. No test has been run against MySQL. The source verifier remains legacy-only and read-only.
