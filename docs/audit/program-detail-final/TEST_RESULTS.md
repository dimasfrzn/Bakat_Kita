# Test and Static Check Results

## Isolated unit tests

Command:

```text
node --test tests/program-detail-display-contract.test.js tests/program-enrollment-contract.test.js tests/certificate-claim-contract.test.js tests/program-review-contract.test.js tests/program-image-map.test.js
```

| Type | Result |
|---|---|
| Unit (isolated; no DB) | 19 passed |
| Failed | 0 |
| Skipped/cancelled | 0 |

Coverage includes reviewer-name privacy and rating distribution, route slug contract, restricted curriculum payload/static composition, no arrow glyph/icon policy, no standalone review form, enrollment response/price contracts, certificate claim input and PDF byte-stream contract, review input validation, and local image mapping.

| # | Test case | Result |
|---:|---|---|
| 1 | Certificate claim input trims but preserves a valid recipient and review | PASS |
| 2 | Claim input rejects unsupported, invalid, or whitespace-only values | PASS |
| 3 | Certificate generator emits a real PDF byte stream from trusted details | PASS |
| 4 | Public review labels hide surnames and deleted account names | PASS |
| 5 | Rating distribution uses only valid grouped database counts | PASS |
| 6 | Program detail uses restricted curriculum controls and has no standalone review form | PASS |
| 7 | Redesigned page composition, cards, and shared chrome contain no arrow glyphs or arrow icons | PASS |
| 8 | Public Program detail query does not select restricted material fields | PASS |
| 9 | Consolidated API id route deliberately accepts a public slug | PASS |
| 10 | Standalone review writes are disabled while retaining the established endpoint | PASS |
| 11 | Only duplicate key from the active Program enrollment constraint is idempotent eligible | PASS |
| 12 | Valid enrollment POST responses require identity and an actual active status when present | PASS |
| 13 | Enrollment status is sourced from the GET record and validated | PASS |
| 14 | Login redirect keeps internal destinations and rejects open redirects | PASS |
| 15 | Program price gates distinguish free, paid, and unknown prices | PASS |
| 16 | Every current curriculum Program has a distinct mapped section-04 image asset | PASS |
| 17 | Unknown Programs do not receive a fabricated image fallback | PASS |
| 18 | Program review input accepts a whole-number rating and trimmed comment | PASS |
| 19 | Program review input rejects invalid rating, short text, whitespace, and extra fields | PASS |

Node emitted `MODULE_TYPELESS_PACKAGE_JSON` warnings for test files using ES module syntax because the package does not declare `type: module`. The tests still passed after Node's ES module reparse.

## ESLint

Targeted ESLint command covered the Program detail page/catalog, auth and enrollment routes, curriculum/program/certificate APIs, Program and curriculum services, Program detail components, shared header/footer, and the five test files above.

**Result:** exit code 0; no lint diagnostics.

## Git whitespace check

```text
git diff --check
```

**Result:** exit code 0. Git printed existing LF-to-CRLF working-copy normalization warnings for unrelated and related dirty tracked files. No whitespace error was reported. This command checks tracked diffs only; untracked new files are not assessed by Git's diff checker.

## Not run

- No database-backed tests, live API requests, page requests, or integration tests.
- No Next.js build or browser/device test.
- No migration/preflight command.

These omissions are intentional under Master Prompt v2, which blocks database-touching verification and requires runtime verification to be reported as unavailable rather than inferred from static checks.

`tests/curriculum-contract.test.js` and `tests/elearning-mock-purchase.test.js` are copied as audit context but were not part of this 19-test command and are not represented as passing.
