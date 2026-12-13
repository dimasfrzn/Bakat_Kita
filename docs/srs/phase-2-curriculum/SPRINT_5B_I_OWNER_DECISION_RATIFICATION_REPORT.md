# Sprint 5B-I — Owner Decision Ratification Report

**Date:** 2026-11-22
**Outcome:** PO-H01–PO-H10 **DECIDED**; K-41 **BLOCKED**; schema freeze **NOT READY**; Migration 0009 **NOT AUTHORIZED**.

## 1. Authority and decision summary

The Project Owner explicitly approved PO-H01–PO-H10 in the Sprint 5B-I instructions dated 2026-11-22. The official record is [Decision Log §J](DECISION_LOG.md). This ratification records product semantics only; it does not authorize application implementation, DDL, migration, backfill, or schema freeze. No K-43 was created and K-01–K-42 interpretations remain unchanged.

| Decision | Ratified result | Remaining boundary |
|---|---|---|
| PO-H01 | Program slug globally unique, lowercase and URL-safe; editable while DRAFT, immutable after publication. | Alias/redirect policy and physical length/collation remain open. |
| PO-H02 | Required title, optional description; no separate Program publication status; public availability derives from qualifying PUBLISHED Version. | No category/thumbnail/status additions; exact physical definitions remain open. |
| PO-H03 | Positive `INT UNSIGNED`, unique per Program; allocate under Program-row lock in a transaction; never reuse; gaps allowed. | Constraint, overflow handling and transaction implementation need technical review. K-06 and K-42 remain distinct. |
| PO-H04 | DRAFT/PUBLISHED/ARCHIVED; Version and paired Class publish atomically; archive prior PUBLISHED Version in that transaction; Class status independent; old Class not auto-archived. | Publication disabled while K-41 is BLOCKED; service transitions need technical validation. K-32/K-39 remain separate. |
| PO-H05 | Immutable Version title snapshot fixed at publication; Program title is current catalog title; historical Enrollment uses its Version snapshot. | Historical values need source evidence; no guessing from latest Program title. |
| PO-H06 | Stable `BIGINT UNSIGNED` Lesson ID, Module-owned, positive unique per-Module position; all pilot Lessons required with explicit requiredness; lifecycle follows Version; K-14 order; published changes require new Version. | Content schema unspecified. Requiredness does not close K-41. |
| PO-H07 | Exactly one system-managed File or valid HTTP/HTTPS locator; external links only, no server preview/proxy/fetch; Lesson authorization applies; hide locked resources; validate File ownership/readiness. | Physical fields/indexes and legacy mapping remain open. |
| PO-H08 | Reaffirm K-13: one unscored plain-text Reflection per Enrollment/Lesson, trimmed configurable 20–2,000 characters; K-13 access/edit behavior; latest answer active; no revision table; not required for every Lesson. | No physical PK, column name/type, null/default, charset or timestamp DDL ratified. |
| PO-H09 | Stable `BIGINT UNSIGNED` ID, one LessonProgress per Enrollment/Lesson, preserve Enrollment/Class/Version/Module/Lesson tuple; server-owned status/timestamps; no lock field, client completion claim, or evidence before K-41; completed stays completed on reopen; reopen only while ACTIVE. | Exact status vocabulary and physical timestamp/key definitions remain open. |
| PO-H10 | Immutable owner-approved source-ID mapping ledger; quarantine ambiguous/orphan/unproven rows; no heuristics/latest-Version selection; preserve legacy data; only validated constraint-valid rows may be considered. | Policy is DECIDED; actual row mapping/preflight is PENDING. Migration authorization is separate. |

## 2. Documents updated

- `DECISION_LOG.md` — official dated Project Owner ratification with per-decision boundaries and traceability.
- `SPRINT_5B_H_UNRESOLVED_DECISION_REGISTER.md` — PO-H statuses and residual physical/mapping dependencies; K-41 remains blocked.
- `SPRINT_5B_H_OWNER_DECISION_PROPOSALS.md` — ratified outcome summary placed ahead of retained proposal options/trade-offs; historical approval prompts are labeled as such.
- `SPRINT_5B_H_K41_DECISION_PACKAGE.md` — PO-H06 pilot requiredness recorded; K41-D1–D9 remain open as appropriate; K-41 stays BLOCKED.
- `SPRINT_5B_H_PROGRAM_DOMAIN_SCHEMA_CLOSURE.md` — semantic implications reconciled without inventing missing DDL.
- `SPRINT_5B_H_FK_INDEX_MAPPING_CLOSURE.md` — FK/mapping implications reconciled; owner ledger policy decided but row mappings remain pending.
- `SPRINT_5B_H_CONSUMER_HANDOFF_MATRIX.md` — consumer effects recorded; no handoff or cutover is claimed.
- `SPRINT_5B_H_SCHEMA_FREEZE_READINESS.md` — owner gate marked DECIDED; freeze remains not ready.
- `PROGRAM_DOMAIN_PHYSICAL_DATA_DICTIONARY.md` and `PROGRAM_DOMAIN_FK_AND_INDEX_CATALOG.md` — ratification supplements distinguish semantics from physical candidates.
- `bakatkita-db/db/contract/target-schema-contract.json` — additive PO-H decision metadata and report references. `tables` remains empty, `catalog_complete` remains `false`, implementation remains pending, and MySQL remains NOT VERIFIED.

## 3. Conflict and consistency review

Earlier Sprint 5B-H proposal text said no approval had been received and showed owner prompts. Those statements were accurate historical status before this ratification; the new decision record and the front-matter/addenda in the affected reports supersede them. Historical options and trade-offs are retained.

PO-H06 decides pilot requiredness but does not supply criteria vocabulary, evidence types, validator schema/implementation, failure reasons, aggregation or publication validation. K-41 D1–D9 therefore remain open/blocked; publication remains disabled. PO-H08 reaffirms K-13 semantics without ratifying physical shape. PO-H10 approves mapping governance, not actual data mappings or migration. PO-H04 preserves the independent Class lifecycle and does not collapse K-32 and K-39. K-06 attempt allocation and K-42 project attempts remain separate.

## 4. Verification record

Checks actually run:

- Root and submodule `git diff --check`: **passed**. Root emitted existing LF-to-CRLF working-copy warnings on unrelated pre-existing changes.
- JSON parse of `schema-contract.json` and `target-schema-contract.json`: **passed**; assertion confirmed `catalog_complete: false` and K-41 `BLOCKED`.
- `node --test tests/unit/schema-verifier.test.js`: **18 passed, 0 failed**. These tests use synthetic/pure fixtures and did not connect to a database.
- `node scripts/check-migrations-immutable.js`: **passed**, zero new migrations and no old migration changes.
- Touched-document scan: **passed**, no trailing whitespace and balanced fenced blocks.
- Root and submodule status were checked after editing; pre-existing changes remain, with no staged paths. The only new Sprint 5B-I files are this report; other Sprint I edits are the documented Decision Log, H documents, catalogs/dictionary and target contract.

MySQL behavior, installed schema, source-data mapping and consumer runtime behavior are **NOT VERIFIED**. No database was accessed and no SQL was executed.

## 5. Readiness and blockers

- **K-41:** BLOCKED. Requiredness alone does not close its criteria/evidence/validator decisions or implementation tests.
- **Physical schema:** PENDING technical closure. Exact columns, ordered parent keys, support indexes, checks, nullability, and MySQL behavior remain incomplete.
- **Mapping:** PENDING source-data preflight and row-level immutable mapping ledger; ambiguous/orphan/unproven rows require quarantine.
- **Consumer handoff:** PENDING. Existing Path/Class consumers and absent authoring/mentor/review workflows need their own contracts and regression evidence.
- **Recovery:** PENDING/NOT AUTHORIZED under prior readiness gates; no backup/restore activity occurred.
- **Schema freeze:** NOT READY. Owner decisions alone do not satisfy physical schema, verifier, mapping, consumer or recovery gates.
- **Migration 0009:** DRAFT and NOT AUTHORIZED; not changed or executed.
- **Application implementation:** NOT PERFORMED.

## 6. Git status and safety

Before editing, root and `bakatkita-db` both had pre-existing unstaged modifications and untracked files; neither had staged paths. The root included unrelated application, package, artifact and documentation changes. The submodule already contained changes to the legacy/target contracts, verifier, fixtures and unit tests. This sprint preserved those existing paths and added only the documentation/target-contract changes listed above.

After editing, root and submodule status is to be captured again and compared with the baseline. No stage, commit, push, stash, reset, checkout or clean operation is permitted or was performed. Migrations 0001–0008 remain unchanged; no SQL, database, backup, restore, seed, or migration operation was performed.

## 7. Next sprint recommendation

**Sprint 5B-J — Physical Contract and Mapping Preflight Design Closure.** Close exact physical fields, candidate keys, ordered FK/index definitions and verifier expectations against the approved semantics; produce a source-evidence mapping/preflight plan and consumer dependency checklist. Keep database inspection, MySQL tests, migration authoring, backfill, and application changes behind their separate authorization gates. Do not pursue schema freeze until K-41 and physical/recovery evidence meet their stated exit conditions.
