# Sprint 5B-H — Schema Freeze Readiness

**Decision (reconciled 2026-11-22):** **NOT READY FOR FREEZE REVIEW.** PO-H01–PO-H10 are DECIDED and recorded in Decision Log §J. The seven-table contract remains incomplete, target physical behavior is NOT VERIFIED in MySQL, and consumer/mapping handoff is unfinished. Owner ratification does not authorize implementation or migration.

## Gate classification

| Gate | Status | Evidence / exit condition |
|---|---|---|
| PO-H01–PO-H10 owner decisions | DECIDED | Project Owner ratification dated 2026-11-22 is recorded in Decision Log §J; physical details and implementation are not thereby approved. |
| Approved decisions K-01–K-42 | DECIDED / PRESERVED | K-01–K-42 semantics unchanged; `programs` remains canonical; K-32/K-39 and K-06/K-42 remain distinct. |
| Seven Program Domain field specifications | PENDING | The schema closure specifies supported fields and candidates; every table still has fields/keys/types/nullability requiring owner or technical closure. |
| K-41 criteria and publication validator | BLOCKED | PO-H06 decides all pilot Lessons are required with explicit requiredness. Criteria vocabulary, evidence, invalid-evidence behavior, validator and K-14/K-15 integration remain unresolved. Publication stays disabled. |
| FK and index catalog | DESIGNED; READY FOR TECHNICAL REVIEW only in part | Existing legacy keys can be reviewed against immutable migrations. New Program Domain parent candidate keys are not yet installed/fully specified. MySQL compatibility NOT VERIFIED. |
| Deterministic legacy mapping | PENDING | PO-H10 mapping governance is DECIDED; no row-level mapping or source-data preflight exists. Ambiguous/orphan/unproven rows must be quarantined. |
| Consumer handoff | PENDING / NOT STARTED | Enrollment, Dashboard, Roadmap/Learning, Skill Gap remain Path/Class consumers; Admin/Mentor/Submission/Review/Certificate remain absent workflows. |
| Target contract completeness | NOT VERIFIED | catalog_complete remains false; no unsupported table field/key assumptions were added. |
| Pure verifier | TESTED (synthetic metadata only) | Sprint 5B-G suite had 18 passing pure tests. It does not prove installed schema or MySQL behavior. No new H verifier code was justified without a closed target contract. |
| MySQL 8.4.3 and data compatibility | NOT AUTHORIZED / NOT VERIFIED | No DB or SQL access is allowed in this sprint. |
| Recovery/backup readiness | PENDING / NOT AUTHORIZED | No backup/restore operations or destination validation performed in H; recovery authorization remains a later gate. |
| Migration 0009 | DRAFT — NOT AUTHORIZED | Remains in migration-drafts outside active runner; not modified or executed. |

## Approval dependency matrix

| Approval | Depends on | Unlocks |
|---|---|---|
| PO-H01/H02 Program catalog and slug | DECIDED 2026-11-22 | Physical fields/unique key review and public catalog handoff |
| PO-H03/H04/H05 Version allocation/lifecycle/snapshot | DECIDED 2026-11-22; K-32 and K-39 retained | Physical fields, transaction validation and evidence-backed historical title mapping |
| PO-H06 Lesson semantics | DECIDED 2026-11-22; K-14/K-15/K-16/K-17 preserved | Content schema and K-41 criteria/evidence/validator decisions remain open |
| K41-D1–D9 package | PO-H06 requiredness plus criteria/evidence/validator decisions | Publication and Lesson completion design; must still pass technical implementation/tests |
| PO-H07 resources | Semantics DECIDED; File ownership/readiness checks and technical design remain | LessonResource physical columns/checks/API serialization and legacy mapping |
| PO-H09 progress | Semantics DECIDED; K-41 and parent-key closure remain | Physical status/timestamp/key design and completion API |
| PO-H08 reflection | K-13 semantics reaffirmed; physical shape remains PENDING TECHNICAL REVIEW | Reflection columns/FKs/API contract |
| PO-H10 mapping governance | Process DECIDED; source-data preflight PENDING | Row-level crosswalk and exception dispositions; no migration authorization |
| Consumer owner sign-off | Approved target API/Version identities | Cutover and legacy field retirement planning |
| Isolated MySQL approval | Exact reviewed DDL, scratch target and test plan | Physical behavior validation only; not production migration approval |
| Recovery/operations approval | Backup destination, disk and restore collision preflight | Separately authorized recovery preparation |

## Remaining blockers

1. Physical Program metadata fields, slug length/collation/unique key, and exact version fields/keys/status constraint.
2. Version transition graph implementation, atomic Version/Class publication and evidence-backed historical snapshot values.
3. Lesson content representation; explicit pilot requiredness is DECIDED, but K-41 completion policy is not.
4. K-41 criteria vocabulary, evidence source, validator contract and invalid/incomplete behavior.
5. LessonResource physical identity/locator constraints and evidenced legacy mapping.
6. LessonProgress and LessonReflection physical IDs, columns, defaults, nullability, timestamps and FK/key catalog.
7. Parent candidate keys and child index closure, including types/signedness against exact parent migration definitions and composite NULL eligibility.
8. Explicit source-to-target mapping ledger and owner resolution of orphan/duplicate/ambiguous source rows.
9. Tested consumer handoff for active legacy readers/writers; implementation of currently absent workflows before claiming compatibility.
10. Archive metadata preflight for K-09 and deterministic K-06 attempt backfill before contract cutover.
11. Exact target migration DDL, isolated MySQL 8.4.3 checks, schema verifier completeness and migration-ledger expectations.
12. Recovery plan and separate owner/operations authorization before any backup, restore or migration stage.

## Contract and migration disposition

- db/contract/target-schema-contract.json remains catalog_complete: false and mysql_behavior_status: NOT_VERIFIED.
- db/verify-schema.js remains the existing read-only legacy verifier; target fixtures are not live schema evidence.
- Decision Log Section J records PO-H01–PO-H10 ratification; K-01–K-42 interpretations remain unchanged.
- Migration 0009 remains a draft outside db/migrations/; no SQL, DDL, DML, backup or restore operation was performed.
- No existing Sprint report is rewritten to imply completion of a gate that remains open.

## Validation record

Executed from the database submodule: `node --test tests/unit/schema-verifier.test.js` — 18 passed, 0 failed; JSON parsing of `schema-contract.json` and `target-schema-contract.json` — passed, with target `catalog_complete` asserted false; `node scripts/check-migrations-immutable.js` — passed, zero staged migration additions; static check confirms no tracked or untracked files changed under `db/migrations` and Migration 0009 draft remains outside that directory. Markdown punctuation/trailing whitespace scan — passed. Root and submodule `git diff --check` — exit 0; root emits existing LF-to-CRLF working-copy warnings for unrelated files. No JavaScript source changed in Sprint 5B-H, so no JS syntax command was required. MySQL compatibility, source-data mappings and runtime consumer workflows remain NOT VERIFIED.
