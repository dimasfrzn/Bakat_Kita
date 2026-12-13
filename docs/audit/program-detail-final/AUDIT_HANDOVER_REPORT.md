# Public Program Detail — Final Source-Code Audit Handover

**Repository:** `C:\laragon\www\bakatkita`  
**Audit basis:** Master Prompt v2 and the current workspace snapshot  
**Package scope:** source and documentation directly relevant to Public Program Detail, its enrollment/access/review/certificate dependencies, tests, referenced local artwork, schema migrations 0001–0012, and the unexecuted 0013 draft.

## Handover summary

The package contains current copies of the relevant source files, selected business/schema documents, the Master Prompt v2 reference, a source patch, and the prior static/unit verification results. The feature is **not runtime verified**: the prompt explicitly blocks `bakatkita_dev`, migration execution, and any route/test/build that could contact a real database. Migration 0012 is known to be unapplied, and the repository has no Program payment-provider or webhook integration.

## Implementation summary

- Public detail keeps `/program-belajar/[slug]`. The detail page queries the Catalog service by slug. `/api/programs/[id]` also preserves the established behavior of interpreting its segment as a slug.
- Detail composition includes the shared public header/footer, Program hero, mapped local artwork, curriculum accordion, status panel, reviews, and recommendations. The accordion uses plus/minus controls and does not deliver material content.
- Public catalog/recommendation queries use published Program/Class/CurriculumVersion records. Review aggregates and displayed reviews are restricted to reviews joined to an `ISSUED` certificate. Reviewer names are privacy reduced.
- Free enrollment is routed through the Program service. Paid enrollment is deliberately disabled because there is no provider authority to verify payment. Progress/material APIs do not grant access until entitlement and approved validator paths are available.
- Certificate PDF and verification code paths are included for audit, but runtime availability depends on schema 0012. Claims remain disabled without the approved completion validators.
- `0013_program_payment_uniqueness.draft.sql` is included as a proposal only; it has not been run.

## Verification captured

- ESLint: exit code 0 for the listed Program Detail and directly related routes, services, components, and tests.
- Unit tests (isolated): 19 passed, 0 failed, 0 skipped across five test files. No database connection was used.
- `git diff --check`: exit code 0. Git emitted line-ending normalization warnings for existing dirty tracked files; these were not whitespace errors.
- No Next.js build, browser session, live page request, database-backed integration test, or runtime API request was performed for this package.

See [TEST_RESULTS.md](TEST_RESULTS.md) and [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) for details.

## Known blockers and audit findings

1. **Database deployment state:** migrations 0009–0012 are not assumed applied. Migration 0012 is known to be unapplied. Program detail and its API need the Program schema; certificate recipient/token and structured content paths need 0012. No target database was queried to establish actual state.
2. **Payment integration:** no Program payment API, configured provider, payment-method source, resume URL, expiry verifier, or webhook handler was found. The legacy mock-purchase flow is included separately and must not be treated as Program payment integration.
3. **Learning validators:** K-14 sequencing is an approved business decision, but its server enforcement and LessonProgress contract are not available in this feature path. K-41 has an approved four-category policy, while its applicable completion validators/evidence implementation remain blocked. Protected learning endpoints therefore fail closed.
4. **Re-enrollment discrepancy:** `docs/srs/phase-2-curriculum/DECISION_LOG.md` K-32 permits a new enrollment attempt against the latest published version. The current Program enrollment service rejects re-enrollment after COMPLETED and ARCHIVED. Product/technical reconciliation is required before enabling retries.
5. **Review issuance path:** the public read path filters reviews to those joined to an ISSUED certificate. The standalone POST is disabled, and there is no active atomic claim transaction that writes the review before certificate issuance. The review-through-claim feature is therefore incomplete.
6. **Certificate behavior:** claim service intentionally refuses issuance without completion evidence validators. Verify/PDF paths require the post-0012 certificate fields. No live PDF route or public verification response was exercised.
7. **UI/runtime coverage:** responsive styling and route mapping received static/unit checks only. No browser rendering was performed. Empty, SQL failure, and runtime schema-unavailable states remain unverified against a live database.
8. **Git baseline limits:** the worktree already contains many unrelated tracked modifications and untracked directories. New Program files have no Git baseline in the current repository index. `SOURCE_DIFF.patch` represents relevant tracked edits and presents relevant untracked text files as additions from `/dev/null`; it cannot reconstruct pre-existing untracked contents or attribute when they were created. Tracked files shared with unrelated work are shown as whole-file diffs.

The Master Prompt specifies no schema for image, difficulty, duration, target participant, short description, material preview, payment method, payment URL, or expiry. The UI hides those fields and all materials remain locked. Ten current Program slugs have local image mappings; unknown slugs receive no fabricated image. Footer destinations without implemented routes are omitted from the footer.

The prompt's repository reference path `docs/design/program-detail-reference.png` is absent from the workspace, so that image is not copied into the archive. The screenshot attached in the conversation was not available as a repository file during package collection. The current home source contains the `top`, `solusi`, and `faq` anchors used by the shared footer; it is included as a context snapshot only.

## Safety and collection scope

During this audit-package preparation: no database was accessed, no SQL was run, no migration was executed, no payment provider was contacted, and no source code, database state, `.env`, or secret configuration was edited. The only workspace writes are the requested audit package and ZIP. No commit or push was made.

Historical context: an earlier debug turn was previously disclosed as having triggered three read-only SELECTs against `bakatkita_dev`; that predates this collection task. There were no such attempts in this package-preparation turn.

The archive omits `.git`, `node_modules`, `.next`, environment files, database dumps, logs containing live database output, and unrelated dirty-worktree files. See `CHANGE_MANIFEST.md` for the exact included paths and `WORKTREE_STATUS.txt` for the status snapshot.
