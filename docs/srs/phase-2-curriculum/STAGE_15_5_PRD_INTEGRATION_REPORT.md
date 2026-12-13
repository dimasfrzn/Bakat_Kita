# Stage 15.5 - PRD Integration Report

**Project:** BakatKita

**Date:** 22 November 2026

**Status:** Stage 15.5 complete; owner decisions P1-P10 remain open by design.

**PRD status retained:** `0.2.2-draft`; not approved.

## 1. Scope and files

This stage integrated settled decisions from `DECISION_LOG.md` (K-01 through K-42), the Stage 5 schema audit, and the Stage 15.4 reconciliation into the PRD. It did not implement application, API, schema, migration, seed, or test changes.

Files changed in this stage:

- `PRD.md`
- `docs/srs/phase-2-curriculum/STAGE_15_5_PRD_INTEGRATION_REPORT.md` (this report)

The working tree contained pre-existing changes before this task. Those files were not edited by Stage 15.5. The Stage 15.4 PRD snapshot, Decision Log, Stage 5 Audit, proposal documents, and Stage 15.4 reports were read as sources and were not modified.

## 2. Decision integration coverage

| Decision range | PRD integration |
|---|---|
| K-01 to K-10 | Immutable published version; Program enrollment and legacy `careerPathId` resolution; one global ACTIVE enrollment; idempotency/409; re-enrollment creates a new row; ARCHIVED is final; historical read-only access; assessment prerequisite scope remains narrow. |
| K-11 to K-18 | Skill mastery uses completed-module evidence without auto-setting `is_mastered`; server-side Lesson progress and sequential unlock; Module completion and transaction; Program ordering; quiz resume/unlimited retakes; reflection; one Final Project in Module 05. |
| K-19 to K-26 | Rubric values remain per-program pending; submission is unlimited with no deadline; attempt numbers are server allocated with transaction/unique constraint target; existing status names retained; revisions preserve progress; reassignment rules; dynamic five-working-day provisional SLA in WIB and UTC timestamps. |
| K-27 to K-34 | Mentor ownership and independent review/approval roles; moderation limitations are recorded; one published version per Program and one published class per version; publication transaction and lock; existing enrollments do not roll over. |
| K-35 to K-42 | Gate A is separate from submission lifecycle; Final Project threshold 75/100; rubric sum 100 and rounding rule; artifact requirement; CareerPath -> Program -> CurriculumVersion -> Module -> Lesson; one Final Project per Program; completion-criteria publication gate; `BIGINT UNSIGNED` monotonic attempt target. |

Requirement text and acceptance criteria now distinguish settled rules from open owner choices. Existing requirement/acceptance IDs are retained. The only new requirement IDs are `FR-LRN-017` (Lesson reflection, K-13) and `FR-CLS-010` (K-41 publication gate). Eight new sequential AC IDs were added: `AC-LRN-008.3`, `AC-LRN-008.4`, `AC-LRN-017.1` through `.3`, `AC-CLS-005.3`, and `AC-CLS-010.1` through `.2`. Existing requirement and AC IDs from the Stage 15.4 snapshot remain present.

## 3. Schema and evidence facts

Stage 5 Audit verified the schema against the contract on MySQL 8.4.3. Its inventory is **53 domain tables, 90 foreign keys, 64 UNIQUE constraints, and 12 CHECK constraints**. The migration ledger is counted separately from domain tables. E-learning tables checked by the audit contained zero rows. The audit did **not** run a database test suite; passing tests are not claimed.

The PRD now separates that actual inventory from the planning target: **3 Career Paths, 10 Programs, 50 Modules, 250 Lessons, and 10 Final Projects**. The 15-module and 16-module figures in earlier sources and 48-module figure in Phase 2 are documented as historical discrepancies superseded for planning by K-02. The target distribution is 20/15/15 Modules across the three Career Paths and five Modules per Program; it is not actual content, a database constraint, or a rollout decision.

The current schema-to-target section records that the existing `classes` association is Career Path scoped, module progress does not represent Lesson progress, and the current schema does not include the target Program/Version/Lesson/reflection structures. This is a design gap statement only; it does not define or apply a migration.

## 4. Owner decisions that remain open

The PRD preserves P1-P10 without selecting an outcome:

- **P1:** whether Final Project approval is required for Module 05 completion or only Program completion.
- **P2:** whether Modules 01-04 have additional projects.
- **P3:** whether Admin may reopen APPROVED work or replace a FINAL review under special conditions.
- **P4:** participant access behavior for project states LOCKED and AVAILABLE.
- **P5:** relationship between Program completion, enrollment COMPLETED, and certificate eligibility.
- **P6:** use and precedence of legacy system settings for limits, SLA, revisions, and caps.
- **P7:** reminder/escalation scope and delivery mechanism. Dynamic overdue calculation itself does not require a scheduler.
- **P8:** rollout scope of all 10 Programs versus Program 01 pilot.
- **P9:** KPI-05 definition, formula, source, period, and target.
- **P10:** effect of mastery on required Lessons, evaluations, and Final Project.

The Stage 15.4 #15 question about assessment prerequisite scope for first enrollment remains open. K-06 is not broadened beyond re-enrollment.

Provisional values remain labeled: initial SLA N=5 working days; reflection length 20-2,000 characters; quiz questions-per-attempt and passing score; per-Program rubric details; program-specific artifact requirements; Programs 02-10 names and content; K-41 criteria format; and BIGINT JSON/API representation. Final Project score 75/100 and total rubric weight 100% remain settled K-36/K-37 values.

## 5. Validation results

- PRD version/status remains `0.2.2-draft` / draft for owner review.
- Existing requirement and acceptance-criteria IDs were checked for preservation. Two new FR IDs and eight new AC IDs were added; three of those ACs extend existing requirements (Lesson history/completion gating and moderation actor separation).
- The PRD keeps unresolved P1-P10 and the assessment-prerequisite question explicit.
- Stage 5 facts are stated as schema verification only; no test-suite success claim remains in MA-03.
- Historical Stage 15.4 inline annotations were removed after integration; the Stage 15.4 changelog entry remains as history.
- Stage 15.4 snapshot and source documents were not edited.
- `git diff --check`: PASS (exit code 0; Git reported LF-to-CRLF normalization warnings for working-tree files).
- Markdown table columns: PASS; all 40 table blocks have consistent column counts.
- ID checks: PASS; 114 unique FR rows, 249 unique AC rows, no duplicate IDs, and no AC links to absent FR IDs. Every FR and AC ID in the Stage 15.4 snapshot is still present.
- Stage 15.4 snapshot SHA-256 unchanged: `a8eca3aa2639df8cddb62f6aba78f256517103d925d79be5cffaf3df02b37fa7`.

## 6. Final status

Stage 15.5 documentation integration is complete. No implementation work is authorized or performed. The PRD remains a draft pending owner review of P1-P10 and the other explicitly listed open questions. Stop here; no later stage has started.
