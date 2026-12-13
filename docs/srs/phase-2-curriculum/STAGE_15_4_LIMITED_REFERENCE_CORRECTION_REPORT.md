# Stage 15.4 — Limited Source-Reference Correction Report

**Date:** 22 November 2026  
**Scope:** Correct source references on existing Stage 15.4 PRD annotations only. No Stage 15.5 work.

## 1. Purpose and sources checked

This pass checked the existing PRD annotations for findings #18, #19 and #20, the KPI-05 annotation in finding #11, and the corresponding evidence in the Decision Log, original Stage 15.4 report, pre-Stage15.4 snapshot, Stage 5 audit, and Database Design Proposal.

All required sources were present and readable:

- `PRD.md` and `docs/srs/phase-2-curriculum/PRD_PRE_STAGE_15_4_SNAPSHOT.md`
- `docs/srs/phase-2-curriculum/DECISION_LOG.md`
- `docs/srs/phase-2-curriculum/STAGE_15_4_PRD_RECONCILIATION_REPORT.md`
- `docs/srs/phase-2-curriculum/AUDIT_TAHAP_5_REPORT.md`
- `docs/srs/phase-2-curriculum/DATABASE_DESIGN_PROPOSAL.md`

Evidence used:

- Stage 5 Audit §1 reports read-only MySQL 8.4.3 schema verification with 53 domain tables, 90 foreign keys, 64 unique constraints, 12 checks, and zero rows in the inspected e-learning tables. It states the verifier found the schema matched the contract. Its conclusion says functional tests were not run; it therefore does not prove transaction behavior or full test-suite results.
- Stage 5 Audit §9 clarifies the count of 54 `information_schema` tables includes `schema_migrations`; its comparable domain-table count is 53.
- Database Design Proposal §1 inventories migrations `0001`–`0008`. Its §6 and §11–12 describe implementation/service evidence and future K-42 attempt design; its closing sections preserve migrations `0001`–`0008` as immutable and require a forward-only migration for any later approved schema change.
- PRD §1.4 itself records the Next.js app, repository routes and other application artifacts. Stage 5 Audit also cites inspected application/API paths. Neither source proves every feature is implemented or passes its acceptance criteria.
- Decision Log K-42 governs attempt-number representation, transaction allocation, overflow rollback and migration immutability. It does not establish database inventory counts, application availability or MySQL test outcomes.
- Decision Log K-25 and K-26 define SLA calculation and timezone/timestamp handling. Neither defines KPI-05’s purpose, formula, measurement population or target interpretation.

## 2. Annotations checked and corrected

| PRD location / finding | Before | After | Evidence and correction |
|---|---|---|---|
| §1.2 S6, #18 — migration inventory | `Ref: K-42` | `Source: Database Design Proposal` | Migration inventory is a technical fact; the proposal lists `0001`–`0008`. K-42 is not evidence for the inventory. The underlying PRD text/number was not changed. |
| §9.7 FR-MEN-003/009, §11.1 and §14 AC-MEN-003.1/009.1, #5 — submission attempts | `Ref: K-20` | `Ref: K-20, K-42` | Retains K-42 where the existing cap/default and attempt-number rules are directly relevant; Decision Log K-42 and K-20 cover unlimited business attempts and attempt representation. No attempt rule was changed. |
| §1.4 Database row, #18 — migration inventory and immutability | `Ref: K-42` applied to the entire annotation | `Source: Database Design Proposal (migration inventory); Ref: K-42 (immutability only)` | Separates the proposal’s migration inventory evidence from K-42’s decision that migrations remain immutable. |
| §2 and §12.1 table, FK and UNIQUE counts; MA-03, #18 | `Ref: K-42` | `Source: Stage 5 Audit` | Stage 5 Audit §1 directly reports 53/90/64/12 and schema-contract agreement. Existing PRD figures remain unchanged; the discrepancy is reported as stale. MA-03’s claim that all database tests passed remains unsupported: Stage 5 says tests were not run. |
| §12.1 MySQL 8.4.3, C-10 and OD-21, #20 | `Ref: K-42 — belum ditutup` | `Source: Stage 5 Audit; schema verification only, test suite not run` | Stage 5 Audit §1 supports version and verifier/schema agreement only. Zero transaction rows and no functional test run mean runtime behavior and T01–T31 results remain unverified; C-10 and OD-21 remain open. |
| §16 R-01 and C-13, #19 | `Ref: K-42` | `Source: PRD §1.4; Stage 5 Audit inspected app/API files, not feature completion` | The stale “no application code” claim conflicts with PRD §1.4 and the Stage 5 Audit’s repository/API inspection. These sources establish code evidence, not feature completion. |
| §3 KPI-05, #11 | `Ref: K-26` | `Ref: K-25, K-26; KPI-05 definition remains undecided` | K-25/K-26 supply SLA/timezone rules only. KPI-05 definition, formula, source population and purpose remain an owner decision; no definition or target was invented. |

No other Stage 15.4 annotations were changed. K-42 remains referenced only by the migration-immutability annotation in this correction area; the valid K-42 references elsewhere concerning submission attempt rules remain unchanged.

## 3. References pending verification or decision

No cited audit/proposal source was missing. The following limits remain explicit:

- Stage 5 Audit does not prove e-learning transaction behavior against real rows; the inspected e-learning tables contain zero rows, and functional tests were not run.
- The available evidence does not prove every route/service/component is complete. “Code inspected” is not “feature passed.”
- KPI-05 remains undefined by the allowed decisions. P9 in the existing reconciliation report remains open.
- Schema verification on MySQL 8.4.3 is supported; complete test-suite success on 8.4.3 is not verified.

## 4. Validation

- PRD hash before this limited correction: `1BE68A144D5DE6040587461079D9C4394F61EAF248081A6EFCA8874548BA49F6`.
- PRD hash after correction: `55ACC0FBA32B2E85801DA1CF2FA7C5CB2C87B6800D60CBA3B62ED4DB91E012A5`.
- Snapshot SHA-256 before and after: `A8ECA3AA2639DF8CDDB62F6ABA78F256517103D925D79BE5CFFAF3DF02B37FA7` (unchanged).
- Stripping all Stage 15.4 annotations and the single §19.3 Stage 15.4 reference row from PRD restores the snapshot exactly; no requirement text or line endings changed.
- Requirement ID prefix groups and occurrence counts were compared to the snapshot after stripping annotations; all unique-ID and occurrence counts match. No requirement ID was added, removed or changed.
- The K-42 annotation scan confirms it is no longer used to support database counts, application availability or MySQL test results. K-42 remains alongside K-20 on #5 annotations about capped submission attempts, and is separately cited in #18 only for migration immutability.
- `git diff --check`: completed without whitespace errors. Git reports existing working-tree line-ending normalization warnings.
- `git status --short` and `git diff --stat` were checked. The repository already contained unrelated dirty files before this pass; they were left untouched. This pass changes only `PRD.md` annotations and creates this requested report. Snapshot and all implementation files remain untouched.
- No source code, API, schema, migration, seed, configuration, tests or database were changed or executed.

## 5. Completion

Limited source-reference correction is complete. PRD content and open decisions remain unchanged. Stop here; do not begin Stage 15.5.