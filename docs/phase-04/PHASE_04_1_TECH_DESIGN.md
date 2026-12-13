# Phase 04.1 — Program Catalog & Enrollment

**Status:** FINAL APPROVED — Product Owner approval granted; implementation may proceed under this specification.
**Scope:** Read-only repository and schema design review.
**Database verification:** No live database was queried. This document relies on Phase 03 migration files and the schema contract present in the current worktree.

## 1. Decision summary

Use the Phase 03 `programs`, `classes`, `curriculum_versions`, `enrollments`, and `program_payments` tables as the authoritative source for published Program identity, price, eligibility, version, enrollment, and payment evidence. Keep the existing static course catalog and localStorage checkout as prototype-only; neither can authorize a real enrollment. Preserve the existing Career Path enrollment behavior and add a clearly discriminated Program flow.

The database already provides both critical protections: `fk_enrollments_class_program_version` enforces the Class/Program/Curriculum Version tuple, and generated active keys plus `uqg_enrollments_program_active` enforce at most one ACTIVE enrollment per user and Program. Use a single InnoDB transaction and the same connection for all reads that affect the insert and for the insert itself. Handle a duplicate-key race as an idempotent existing-enrollment result only after verifying that an ACTIVE row for the authenticated user and Program now exists.

Do not publish Program 01 or any other DRAFT Program. Program 01 remains DRAFT at Rp0 under the Phase 03 project baseline. A zero price only enables free enrollment after the Program, its Career Path, Class, and Curriculum Version are all eligible for publication. A `NULL` price is unknown and blocks enrollment.

### 1.1 Settled Product Owner decisions

- **Inactive Career Path:** `inactive_block`. A Program tied to a Career Path with `is_active=0` is excluded from the public catalog and rejected by server-side enrollment validation, including a fresh check inside the enrollment transaction. No schema change is required.
- **Re-enrollment:** `allow_reset`. A user may create a new Enrollment attempt for the same Program after the previous Enrollment is no longer `ACTIVE`. Under the current schema enum, the permitted non-ACTIVE statuses are `COMPLETED` and `ARCHIVED`. Preserve the previous Enrollment and all progress as history; do not reuse progress IDs or copy, overwrite, move, or delete historical progress. The new attempt starts with a wholly new progress chain. Do not create or alter certificates during enrollment; retain existing certificates and reviews without duplication, reissuance, or reassignment, and preserve review immutability after certificate issuance.
- **Completed access:** `retain`. An Enrollment in COMPLETED status remains entitled to Program materials. Apply the same entitlement policy to lessons, quizzes, video, and files. Refund, chargeback, and payment reversal behavior remains a separate open gap.
- **Participant navigation:** show exactly Dashboard, Learning Roadmap, Learning Module, Project, and Achievements in that order in the dashboard sidebar. Career Discovery, Career Path, Skill Assessment, and Skill Gap are not sidebar entries; their routes, APIs, tables, and business logic remain available.
- **Career Discovery entry:** provide a visible CTA on the public landing page. Authentication is required before starting or processing an attempt; after login the user can continue to `/career-discovery` through a safe same-origin return path.

#### Owner Decision Amendment — active-module progress provisioning

- For every new Program Enrollment, create exactly one `module_progress` row for each module in the selected Class where `modules.is_active = 1`; create none for inactive modules.
- Create these rows in the Enrollment transaction and root them in that new Enrollment. A re-enrollment receives fresh rows only for active modules; all previous Enrollment and progress history remains unchanged.
- Omit the `status` column when inserting `module_progress` so its Phase 03 schema default `LOCKED` applies. Do not add unlock logic or change progress status during Enrollment creation.

## 2. Repository findings and boundaries

### 2.1 Current catalog and UI

- `lib/elearning/course-catalog.js` defines ten static courses, category labels, slugs, path labels, images, and prototype detail fields. Its comments identify the descriptive content as prototype material; prices are mapped from `data/curriculum/learning_roadmap.json` by slug.
- `app/(public)/program-belajar/page.js` passes this static catalog to the catalog browser. `app/(public)/program-belajar/[slug]/page.js` resolves a static course by slug. `components/elearning/program-catalog-browser.js` and `components/elearning/program-detail.js` render the current presentation.
- The current static fields do not map one-to-one to Phase 03 tables. In particular, database fields do not include category, card image, rating, audience, outcomes, or all of the current course detail fields. Do not silently treat prototype values or the curriculum JSON as approved Program facts.
- `lib/elearning/curriculum-service.js` reads a JSON file and validates its contract. This is a curriculum prototype source, not the Program catalog database service.
- `lib/db/connection.js` creates a shared `mysql2/promise` pool. `lib/db/query.js` provides a simple query helper. There is no general Program repository layer in the inspected source. A small server-only `lib/programs/` service module is compatible with the current structure; a broad repository refactor is unnecessary.

### 2.2 Enrollment and identity

- `app/api/enrollments/route.js` currently implements **Career Path enrollment**. Its request uses `careerPathId`; it validates completed skill assessment, selects a published legacy Class, and creates an Enrollment, Roadmap, Roadmap Items, and Module Progress in a transaction. Keep this behavior backward-compatible.
- That route already obtains a connection from the MySQL pool and uses one transaction for writes. It locks the authenticated user row and translates `ER_DUP_ENTRY` to HTTP 409. The Program flow should follow the transaction discipline but must not reuse Career Path assessment or Roadmap rules as Program eligibility rules.
- `lib/auth/require-user.js` and `lib/auth/session.js` provide server-side JWT cookie authentication. The session cookie is HTTP-only and same-site lax. The enrollment handler must derive `user_id` from this verified session, require role `USER`, and recheck that the database user remains ACTIVE and not deleted.
- The current Career Path handler accepts participant accounts only. Continue to reject unauthenticated callers with 401 and non-participant roles with 403.

### 2.3 Participant navigation and Career Discovery

- `components/dashboard/participant-shell.js` currently defines nine sidebar links: Dashboard, Career Discovery, Career Path, Skill Assessment, Skill Gap, Learning Roadmap, Learning Module, Project, and Achievements. The new five-item order is a navigation-only change; direct routes and backend features remain intact.
- `app/page.jsx` currently mentions Career Discovery in descriptive copy but has no dedicated CTA to `/career-discovery`.
- `app/(public)/career-discovery/page.js` is a client page. Its in-flow handler sends a 401 response to `/login?next=%2Fcareer-discovery`, and `app/(public)/login/page.js` supports a same-origin `next` destination after successful login. Preserve this continuation behavior; use a safe same-origin allowlist for the return path. This redirect is navigation only and does not replace server authorization.
- The Career Discovery attempt, answer, and completion endpoints use `requireUser()`. However, `app/api/career-discovery/questions/route.js` currently has no authentication check and returns the question set, and the page itself is not server-gated. The approved requirement is to deny unauthenticated direct route/API access that starts or exposes the assessment process. Gate the page and every process endpoint server-side, including the question endpoint; client redirects are only navigation UX, not authorization.
- Registration currently has its own working route/page, but `components/auth/register-form.js` redirects to `/login?registered=1` without preserving a `next` destination. When the landing CTA offers registration, carry a safe same-origin `/career-discovery` return path through registration to login, then resume the discovery page after login. Do not use localStorage to decide whether a user is authenticated.

### 2.4 Payment and content access

- The only inspected checkout/purchase implementation is `lib/elearning/mock-purchase-service.js` and related UI. It stores simulated checkout and `SUCCESS` purchase records in browser `localStorage`; `components/elearning/checkout-experience.js` uses mock payment options. This is not server-verifiable PAID evidence and must never activate a database Enrollment.
- Phase 03 includes `program_payments` as a server-side payment-evidence table, but no provider integration, payment creation endpoint, settlement callback/webhook, or reconciliation service was found. Do not invent a provider or mark a payment PAID from browser input.
- `app/api/curriculum/lesson/route.js`, `app/api/curriculum/quiz/route.js`, and `app/api/curriculum/program/[slug]/route.js` require a signed-in participant but do not check a Program Enrollment. The lesson route explicitly says localStorage cannot provide production authorization. Before real Program material is exposed, these routes and any media/file routes must also verify a current ACTIVE/COMPLETED entitlement according to the eventual access policy. Quiz scoring also needs this gate even though it currently does not persist a result.
- `app/api/db-check/route.js` has no authentication or authorization check and returns counts from selected database tables, including `users`. Its table names are fixed, so this code is not currently using request input as SQL identifiers; the concern is unnecessary database metadata/count exposure. Remove/disable it outside a controlled development environment or require an ADMIN session and keep responses minimal.

## 3. Phase 03 data model

| Table | Relevant fields and role | Design use |
|---|---|---|
| `programs` | `id`, `career_path_id`, unique `slug`, `name`, nullable `description`, nullable `price_idr`, `currency`, `status` (`DRAFT`, `PUBLISHED`, `ARCHIVED`) | Canonical catalog identity, price and publication status. `chk_programs_price_nonnegative` permits NULL, so NULL is not equivalent to zero. `fk_programs_career_path` links its Career Path. |
| `career_paths` | `id`, `slug`, `name`, nullable `description`, `is_active` | Career Path name/description associated with a Program. |
| `curriculum_versions` | `id`, `program_id`, `version_no`, `status`, `title`, `published_at`; generated `published_program_id` | Canonical curriculum version. Unique generated published key permits one published version per Program. Published status requires `published_at`. |
| `classes` | `id`, `career_path_id`, nullable `program_id` and `curriculum_version_id`, `status`, `title`, nullable `description`, `published_at` | A Program Class binds Program, Career Path and the selected Curriculum Version. Unique generated Program publication key permits one published Program Class per Program. |
| `program_payments` | `id`, `user_id`, `program_id`, `provider`, `provider_payment_id`, `status`, `amount_idr`, nullable `verified_paid_at` | Server-recorded payment reference. Unique `(provider, provider_payment_id)` and check `chk_program_payments_verification`; provider, callback and settlement behavior remain unimplemented. |
| `enrollments` | `id`, `user_id`, `class_id`, nullable `program_id`, `curriculum_version_id`, required `attempt_no`, `status`, nullable payment reference pair, archive metadata and timestamps | Shared enrollment table. Legacy Career Path rows leave `program_id` and `curriculum_version_id` NULL; Program rows populate both. |
| `modules`, `materials` | Class-bound curriculum data; `materials.content_status` is `DRAFT` or `APPROVED` | Potential detail/material data only when its publication and content approval rules are met. Do not expose draft material as approved course content. |

### 3.1 Exact composite integrity contract

Migration `0009_program_database_foundation.sql` and the Phase 03 schema contract identify:

```text
Constraint: fk_enrollments_class_program_version
Child columns, in order: (class_id, program_id, curriculum_version_id)
Parent: classes(id, program_id, curriculum_version_id)
Actions: ON DELETE RESTRICT, ON UPDATE RESTRICT
```

`classes` provides the referenced unique tuple `uq_classes_program_version_tuple (id, program_id, curriculum_version_id)`. `chk_enrollments_program_version_pair` requires Program and version to be both NULL or both present. Migration `0010` also validates that an Enrollment's Program and version match the chosen Class. Program enrollment inserts therefore must use all three IDs selected together from the same eligible Class row. Never accept a client-supplied Class/version tuple as authoritative, and do not add a parallel Enrollment relation.

For paid Programs, `fk_enrollments_paid_payment` links `(payment_id, user_id, program_id, payment_verified_at)` to the corresponding payment identity; `chk_enrollments_payment_pair` requires the payment ID and verification timestamp to be paired. For free Programs, both payment columns must remain NULL. The `0010` enrollment triggers additionally require a non-NULL price, no payment evidence for price zero, and PAID evidence matching the Enrollment user, Program, and verification timestamp for a positive price. The inspected trigger does not compare `program_payments.amount_idr` to `programs.price_idr`; the server-side payment verification service must enforce that amount match.

### 3.2 One ACTIVE Enrollment per Program

Migration `0009` defines generated stored columns:

- `active_program_user_id = user_id` only when `status='ACTIVE'` and `program_id IS NOT NULL`; otherwise NULL.
- `active_program_id = program_id` under the same condition; otherwise NULL.
- Unique key `uqg_enrollments_program_active (active_program_user_id, active_program_id)`.

This unique key enforces one ACTIVE enrollment per `(user_id, program_id)` while allowing a user to enroll in multiple different Programs and retaining non-ACTIVE history. It is the database concurrency backstop; do not invent another uniqueness constraint. `uq_enrollments_user_class_attempt (user_id,class_id,attempt_no)` requires a positive, allocated attempt number for each user/Class pair. The legacy active key `uqg_enrollments_legacy_active` remains separate and applies to rows where `program_id IS NULL`.

### 3.3 Progress, certificates, and reviews across attempts

The schema contract provides an Enrollment-rooted progress chain:

- `module_progress` has `enrollment_id` and `class_id`, an FK to `(enrollments.id, enrollments.class_id)`, and unique `(enrollment_id, module_id)`.
- `material_progress` has composite primary key `(module_progress_id, material_id)` and both FKs include `module_id`, tying material progress to one specific module-progress row.
- `project_progress` references `(module_progress_id, module_id)` and is unique per `module_progress_id`. Quiz attempts and submissions also descend from module/project progress rows.

Every new Program Enrollment must receive its own progress chain rooted in that Enrollment. After creating the Enrollment, create exactly one new `module_progress` row for each active (`modules.is_active = 1`) module in the selected Class and curriculum version; create no row for an inactive module. Omit `module_progress.status` from the insert so the Phase 03 default `LOCKED` applies. Enrollment creation does not unlock modules or change progress status. Create `material_progress`, `project_progress`, quiz attempts, and submissions as the workflow requires, always attaching them through the new attempt's progress rows. Never reuse progress IDs from an earlier Enrollment. Never delete, move, copy, or overwrite historical progress; keep every historical row attached to its original Enrollment. Do not automatically copy the Career Path Roadmap or Module Progress implementation: Program progress provisioning has these explicit, separate rules. A Program Roadmap is not created automatically; it requires an explicitly approved design and need. The schema does not provide a unique constraint for a monotonically increasing attempt number across every Class/version of the same Program: `uq_enrollments_user_class_attempt` is scoped to Class. The service must allocate `MAX(attempt_no) + 1` across the authenticated user's prior enrollments for that Program while holding the user lock. This is an application invariant; no Phase 03 schema alteration is authorized or proposed.

Certificates identify their source `(enrollment_id,user_id,program_id)`. Generated keys and `uqg_certificates_program_active (issued_program_user_key, issued_program_key)` enforce at most one certificate with `status='ISSUED'` for a user and Program. Enrollment creation must not issue, replace, revoke, or edit certificates; certificate issuance must recheck this invariant. `program_reviews` is unique on `(user_id,program_id)`, and migration `0009` triggers prevent review update/delete after an ISSUED certificate exists for that user and Program. Re-enrollment must retain the review and must not move it to another Enrollment or create a duplicate.

## 4. Catalog and detail design

### 4.1 Catalog eligibility and query shape

The public catalog must be built from database records and return only rows meeting all of these conditions:

1. `programs.status = 'PUBLISHED'`.
2. Its associated Program Class is `classes.status = 'PUBLISHED'` and matches both `program_id` and `career_path_id`.
3. The Class's `curriculum_version_id` points to a `curriculum_versions` row for the same Program with `status = 'PUBLISHED'` and non-NULL `published_at`.
4. Apply the final Product Owner `inactive_block` policy: a Program linked to a Career Path with `is_active=0` is ineligible for the public catalog. The server must reject enrollment and recheck Career Path activity inside the enrollment transaction.

The publication query should join `programs` → `career_paths` → `classes` → `curriculum_versions`, constrain the complete identifiers, and select only needed public fields. Do not expose DRAFT/ARCHIVED records even if their slugs are known. The database permits independently published states; requiring all three statuses in the query avoids displaying a Program with no publishable Class or curriculum. A `NULL` price can still be displayed as “Harga belum ditentukan” if product owners want a public preview, but it must not offer enrollment. Never render NULL as Rp0.

For initial implementation, keep the current catalog layout, search, and empty/loading/error states. Replace the static dataset at the server data boundary. Category/image/rating fields have no canonical Phase 03 columns; omit their filters or use explicitly approved UI-only metadata that does not masquerade as verified facts. Avoid merging static rows into database records by slug.

### 4.2 Program detail fields

Use only authoritative joined data:

- Program: slug, name, description, `price_idr`, currency, status.
- Career Path: slug, name, description, active state.
- Class: title, description, publication state/time.
- Curriculum Version: version number, title, publication state/time.
- Curriculum outline: published Class modules and only materials that meet their published/approved content policy.

The schema does not provide Program category, card image, rating/review aggregate, audience, outcomes, pricing promotion, or a general per-Program learning objective field. `program_reviews` is not sufficient grounds to assert a rating unless a defined public aggregation and moderation policy is implemented. Keep these fields absent or clearly marked as editorial metadata not yet approved. Do not use localStorage purchase state to display authoritative enrollment or payment status.

## 5. Enrollment service design

Implement a small server-only Program service alongside existing helpers (for example `lib/programs/program-service.js`) and call it from the existing enrollment route through a discriminator. Do not claim or introduce a large repository layer. Keep Career Path handling intact.

### 5.1 Request validation and eligibility

For Program enrollment, validate JSON shape and positive integer IDs without coercing arbitrary objects. Accept only the Program identifier and, for paid enrollment, an optional `paymentId` used solely to locate existing server-side evidence. Do not accept `userId`, `status`, `price`, `classId`, `curriculumVersionId`, payment status, provider, or verification timestamp from the client. Derive the user from `requireUser()`.

Within one transaction and one connection:

1. Lock the authenticated `users` row with `FOR UPDATE`; confirm `status='ACTIVE'` and `deleted_at IS NULL`.
2. Lock the requested Program row. Read/lock its linked Career Path as part of Program eligibility and require `is_active=1`.
3. Lock the eligible Program Class row for that Program, then lock its Curriculum Version row. Recheck `Program.status='PUBLISHED'`, Career Path `is_active=1`, `Class.status='PUBLISHED'`, `CurriculumVersion.status='PUBLISHED'`, matching Program/Career Path/version IDs, publication timestamps where required, price, and currency inside the transaction. Do not use a stale catalog DTO as authorization.
4. If an ACTIVE enrollment for this authenticated user and Program already exists, commit/close the read transaction and return the same enrollment as an idempotent success. This check precedes a new payment requirement so retries do not fail merely because the original payment ID was not resubmitted.
5. Refuse a DRAFT/ARCHIVED/unavailable Program, inactive Career Path, or missing published Class/version. Refuse a NULL price as `PRICE_UNDECIDED`; never reinterpret it as free.
6. If `price_idr = 0`, use no payment reference and do not lock a payment row. If `price_idr > 0`, lock the relevant payment row last and require its ID, user, Program, `status='PAID'`, non-NULL `verified_paid_at`, and `amount_idr` to match the server-side Program price. An ID supplied by the browser is only a selector, not proof of payment.
7. When no ACTIVE Enrollment exists for this user and Program, a new attempt may follow a previous Enrollment that is no longer `ACTIVE`; under the current enum, those statuses are `COMPLETED` or `ARCHIVED`. Compute `attempt_no = COALESCE(MAX(attempt_no), 0) + 1` across the authenticated user's Enrollment history for the Program, not only the current Class. The user lock serializes this allocation. Insert the Program Enrollment with the selected Class/Program/version tuple and valid payment pair (or both NULL for a free Program). Then, in this same transaction, create exactly one fresh `module_progress` row for every selected-Class module where `is_active = 1`, and no row for inactive modules. Omit `status` so the schema default `LOCKED` applies; do not unlock or otherwise change progress status here. Create new `material_progress`, `project_progress`, quiz attempts, and submissions through that chain as required by the workflow. Do not reuse old progress IDs or delete, move, copy, or overwrite historical progress. Do not touch certificates/reviews. Let FK, CHECK, and trigger constraints validate the final row too.
8. Commit only after all required Enrollment writes succeed. On any failure, rollback the entire transaction and release the same connection in `finally`.

### 5.1.1 Lock order

All Program Enrollment transactions use one ordered locking discipline on one InnoDB connection:

1. Authenticated User row.
2. Program row, then its linked Career Path eligibility row (`is_active`) as part of this Program authorization step.
3. The selected Program Class row.
4. The selected Curriculum Version row.
5. Payment row only for a positive-price Program with a candidate `paymentId`.

Lock only the requested user, Program, its linked Career Path, its selected published Class/version, and the selected payment. Do not lock all Classes, all payments, or all enrollments. Acquire these with separate point locking reads in sequence; avoid one multi-table `FOR UPDATE` query whose physical lock acquisition order may depend on the query plan. All service code paths that create/retry Program enrollment must use this order and revalidate status and tuple relationships after acquiring locks. The `0010` Enrollment triggers also validate the Class/Program/payment relationship and perform locking reads; the service should pre-lock those same relevant rows in the order above so the trigger's checks reuse transaction-owned locks. Keep duplicate-key, deadlock, and lock-timeout handling below.

Program progress provisioning is separate from Career Path enrollment behavior and must follow the Enrollment-rooted active-module rules in Section 3.3 and step 7 above; the progress inserts occur after Enrollment insertion and before commit on the same connection. Omit `module_progress.status` to retain the schema default `LOCKED`; do not implement unlocking or status transitions here. Do not copy the Career Path Roadmap or Module Progress implementation automatically. A Program Roadmap must not be created by default. Create one only after its design and need are explicitly approved.

### 5.2 Race protection and duplicate handling

The user-row `FOR UPDATE` lock serializes enrollment creation and attempt-number allocation for concurrent requests from the same user, including requests on separate application processes. This allows sequential enrollments into different Programs and makes the existing-active lookup deterministic. `uqg_enrollments_program_active` remains the final database-enforced guard if a future code path omits the lock or a race crosses service boundaries. Since there is no Program-wide attempt-number unique key, every writer must take the same User lock before allocating an attempt number.

If MySQL returns `ER_DUP_ENTRY` / errno `1062`, rollback first. Then perform a fresh read for ACTIVE `(session user_id, requested program_id)`. If that row exists, return the same stable success response as the normal idempotent path; otherwise return a conflict response and do not claim success. Never treat every duplicate key as an existing enrollment because another unique key (for example the attempt number or payment provider identity) may have failed. Log internal constraint details without exposing SQL or schema internals to the client.

Also handle deadlock `1213` and lock wait timeout `1205` with bounded retry only when the entire operation is safe to replay; otherwise return a retryable 503. Map FK/check/trigger failures to stable 409/422 responses. No partial Roadmap or Enrollment data may survive rollback. All transaction queries must use the same `conn`; do not call the pool-level `query()` helper mid-transaction.

## 6. Payment rules

- `program_payments` is evidence storage, not a payment provider implementation. Only trusted server-side settlement/reconciliation code may write a row to `PAID` and set `verified_paid_at` after verifying the provider response.
- The enrollment route must not set PAID, `verified_paid_at`, or `amount_idr`; it only checks existing server-verified evidence. The composite payment FK and `0010` triggers then bind evidence to the same user and Program. The enrollment service must compare `amount_idr` with the Program price because the inspected database trigger does not enforce that comparison.
- Positive price with no verified PAID evidence: do not create an Enrollment; return a stable `PAYMENT_REQUIRED` state. A PENDING/FAILED/REFUNDED payment is not valid evidence.
- Price zero: free enrollment is permitted only after publication and identity eligibility checks; store NULL for both `payment_id` and `payment_verified_at`.
- Price NULL: block enrollment as unknown price. Do not show it as free and do not create a payment row using an inferred amount.
- Do not use `localStorage`, mock checkout success, a redirect to a success page, or a client-supplied amount/status as payment authority. The current mock checkout may remain a clearly labelled prototype UI, but it must not call the production Enrollment path as if paid.
- No provider, webhook signature scheme, settlement delay, refund policy, or reconciliation schedule is specified by the repository. Those are separate decisions before paid enrollment can be enabled.

## 7. API contract proposal

Use public Program endpoints for published catalog data, and preserve `/api/enrollments` as the shared Enrollment resource. The existing `/api/curriculum/program/[slug]` reads JSON curriculum and requires login, so it is not a safe substitute for the database-backed Program detail API.

### 7.1 `GET /api/programs`

- **Auth:** Public; return only published/eligible rows.
- **Query:** Optional bounded `q`, `careerPath`, and pagination parameters only if implemented with allowlisted columns and limits. No client-provided SQL fragments.
- **Success:** `200 { success: true, data: [{ id, slug, name, description, priceIdr, currency, careerPath: { slug, name }, curriculum: { versionNo, title } }], pagination? }`.
- **States:** Empty catalog is `200` with `data: []`. Exclude DRAFT/ARCHIVED/incomplete publication tuples. Public response may use short cache policy; stale catalog data must not authorize enrollment.
- **Errors:** `500` generic response; details only in server logs.

### 7.2 `GET /api/programs/[slug]`

- **Auth:** Public.
- **Path:** Validate slug length and allowed format; use parameterized SQL.
- **Success:** `200 { success: true, data: { program, careerPath, class, curriculumVersion, modules? } }`, containing only fields approved for public publication.
- **Not found:** `404` both for unknown slugs and non-published/ineligible Programs, avoiding draft-state disclosure.
- **Errors:** `500` generic response. Avoid returning internal row/constraint details.

### 7.3 `POST /api/enrollments` — Program branch

- **Auth:** Required signed-in `USER`; user identity comes only from the session. Keep the existing `{ careerPathId }` Career Path request working unchanged.
- **Program request:** JSON integer IDs, for example:

  ```json
  { "type": "PROGRAM", "programId": 123, "paymentId": 456 }
  ```

  `paymentId` is omitted for a free Program and only identifies a row to verify; it does not assert payment. Validate both IDs as positive safe integers (`Number.isSafeInteger`) before binding them as decimal SQL parameters. Do not accept quoted numeric strings for this new Program branch.
- **Success:** Program response IDs are JSON numbers, for example `201 { "success": true, "existing": false, "data": { "enrollmentId": 789, "programId": 123, "classId": 321, "curriculumVersionId": 654, "status": "ACTIVE", "enrolledAt": "2026-11-30T12:00:00Z" } }`; an already ACTIVE matching Enrollment is idempotent `200` with the same numeric IDs and `existing: true`. The legacy Career Path response contract remains unchanged.
- **Errors:** `400` malformed request; `401` missing/invalid session or inactive account; `403` role disallowed; `404` Program not found/published; `409` active/eligibility conflict or `PAYMENT_REQUIRED`; `422` unknown price or invalid payment evidence; `503` bounded retry exhausted; `500` generic unexpected failure.
- **Authorization:** Never allow a body `userId`; check payment ownership; do not return another user's enrollment; set `Cache-Control: private, no-store`.

### 7.4 `GET /api/enrollments?type=PROGRAM`

- **Auth:** Required signed-in `USER`; ignore any user identifier in query parameters.
- **Success:** `200 { "success": true, "data": [{ "enrollmentId": 789, "program": { "id": 123, "slug": "program-slug", "name": "Program name" }, "classId": 321, "curriculumVersionId": 654, "status": "ACTIVE", "enrolledAt": "2026-11-30T12:00:00Z", "completedAt": null }] }` for the session user only. Program API IDs are JSON numbers validated/serialized as safe integers. Include only fields needed for the account UI; do not include payment/provider identifiers.
- **Errors:** `400` unsupported type/filter; `401` unauthenticated; `403` role disallowed; `500` generic failure. Use private no-store caching.
- **Compatibility:** Adding a GET method and discriminated Program POST branch is preferred only if route complexity remains clear and legacy behavior is covered. If it would entangle Career Path business rules, split into a dedicated Program Enrollment route after review; do not silently alter the existing Career Path contract.

## 8. UI integration

- Preserve current catalog layout, responsive cards, search, and category controls where meaningful. Replace static Program objects with the database DTO. Remove or omit category filtering if no approved canonical category exists. Hide Program cards whose linked Career Path has `is_active=0`; the API applies the same filter.
- Program detail should show name, description, Career Path, published curriculum version, authoritative price/currency, and approved curriculum outline. Do not display static prototype outcomes, audience, ratings, or images as verified facts without editorial approval.
- Enrollment action calls the server API. Display unauthenticated login, existing enrollment, free-enrollment progress, paid-payment-required, unknown-price, unpublished, loading, empty, and retryable error states distinctly.
- “Program Saya” and dashboard status must come from `GET /api/enrollments?type=PROGRAM`, not the localStorage purchase list. Mock purchase UI must be labelled as simulation and kept separate from database ownership.
- A successful payment redirect is not enrollment proof. Refresh server enrollment state after API completion.
- **Participant sidebar:** render only these five menu items, in this exact order: Dashboard (`/dashboard`), Learning Roadmap (`/roadmap`), Learning Module (`/learning`), Project (`/submissions`), Achievements (`/achievements`). Remove Career Discovery, Career Path, Skill Assessment, and Skill Gap from the sidebar data in both desktop and mobile navigation. This is navigation-only: keep the route pages, APIs, tables, and backend business logic available. Internal links and workflows may still reach these features.
- **Career Discovery landing entry:** add a visible public landing-page CTA linking to `/career-discovery`. A signed-in participant may proceed. An unauthenticated visitor is sent to login (or the available registration flow) with a safe same-origin return to `/career-discovery`, then continues there after authentication. Keep server-side checks on the page/process APIs; the CTA and client redirect are not authorization.
- Preserve Career Discovery, Career Path, Skill Assessment, and Skill Gap behavior and the existing Career Path enrollment workflow. Do not make those assessments prerequisites for Program enrollment.

## 9. Security review and controls

| Risk | Required control |
|---|---|
| Authentication / role | Verify the signed session on every private request; require an ACTIVE non-deleted database user and `USER` role for participant enrollment/access. Career Discovery page and every process endpoint, including question retrieval, must reject unauthenticated direct access. |
| IDOR / ownership | Derive user ID from session; scope all enrollment/payment queries by it. Never trust user, enrollment, payment, Class or version IDs as authorization. Return no other user's records. |
| Career Path eligibility | Exclude Programs linked to `career_paths.is_active=0` in the public query and reject enrollment server-side after checking the current status in the transaction. |
| Payment spoofing | Verify an existing server-side `program_payments` row with PAID status, matching user/Program/amount and verification timestamp. Ignore localStorage and client status/amount. |
| Race / duplicate enrollment | Lock the user row in one transaction and rely on `uqg_enrollments_program_active`; handle only verified duplicate-active rows idempotently. |
| SQL injection | Use `mysql2` prepared parameters. Allowlist any ordering/filter options; never interpolate user-provided identifiers or SQL fragments. |
| Error disclosure | Return stable public error codes/messages; log internal errors server-side without returning SQL, table names, stack traces, or credentials. |
| Endpoint exposure | Gate lesson, quiz, curriculum detail, video and file delivery with an ACTIVE or COMPLETED entitlement check before returning protected content. Gate Career Discovery direct route and all process endpoints. Audit `/api/db-check`; it currently has no auth gate and exposes table counts. |
| Completed entitlement | Keep COMPLETED enrollments entitled. Do not revoke material access solely because `status='COMPLETED'`; model refund/chargeback reversal separately when decided. |
| CSRF / browser requests | Keep same-site cookie policy; for mutating browser endpoints validate request origin and expected JSON content type, and do not enable permissive credentialed CORS. |
| Stale publication state | Recheck Program/Class/version eligibility inside the enrollment transaction. A cached public catalog response never authorizes an insert. |

## 10. Acceptance criteria

1. The public catalog contains only Programs with PUBLISHED Program, Class, and Curriculum Version records that match the schema relationships; DRAFT Program 01 is absent.
2. Program detail comes from the database-backed published DTO. Unknown editorial fields are omitted or clearly identified as not yet approved.
3. Enrollment requires a valid authenticated ACTIVE participant; user identity is never accepted from the request body.
4. Every Program Enrollment uses the selected Class row's exact `class_id`, `program_id`, and `curriculum_version_id`, preserving `fk_enrollments_class_program_version`.
5. One ACTIVE enrollment per user/Program is guaranteed by the existing generated-key unique constraint, including concurrent requests; a user may enroll in multiple different Programs.
6. Concurrent duplicate requests return the same existing Enrollment or a stable conflict; no duplicate ACTIVE row is created.
7. `ER_DUP_ENTRY`/1062 is treated as idempotent success only after a fresh, owner-scoped read confirms the ACTIVE row; other unique failures remain errors.
8. Any failure before commit rolls back all Enrollment writes; no partial Program enrollment or child rows remain.
9. A paid Program activates only when a server-verified PAID payment row matches the session user, Program, price, and verification timestamp.
10. A zero-priced eligible Program can enroll without payment evidence; a NULL price is unknown and cannot enroll.
11. localStorage checkout/purchase records and success redirects never authorize access.
12. Program lesson, quiz, video, and file routes reject authenticated users without a valid Program entitlement.
13. `/api/db-check` no longer exposes database counts publicly.
14. Existing Career Discovery, Skill Assessment, and Career Path enrollment behavior remains intact.
15. Program 01 remains DRAFT and Rp0; no DRAFT Program is made public by API or UI fallback.
16. A Program linked to `career_paths.is_active=0` is absent from public catalog responses and is rejected by server-side transactional enrollment validation.
17. Dashboard participant sidebar contains exactly five entries, in order: Dashboard, Learning Roadmap, Learning Module, Project, Achievements. The four removed menu items are not sidebar entries; their routes, APIs, and business logic remain available.
18. Public landing page exposes a Career Discovery CTA. Unauthenticated users are sent to login or registration with a safe continuation to `/career-discovery`; registration preserves the destination through its subsequent login, and the user continues the flow after authentication.
19. Direct unauthenticated requests to the Career Discovery page and every process endpoint, including question retrieval, are denied server-side.
20. After the previous Enrollment for a Program is no longer `ACTIVE`, a new attempt may be created; under the current schema enum, the allowed non-ACTIVE statuses are `COMPLETED` and `ARCHIVED`. The new attempt has a new Enrollment and the next Program-wide attempt number, preserves earlier Enrollment history, and starts a wholly new, Enrollment-rooted progress chain.
21. Re-enrollment never overwrites/deletes prior progress, issues/changes a certificate, or duplicates an ISSUED certificate for the same user and Program.
22. A new attempt creates exactly one fresh `module_progress` row for every active (`is_active = 1`) module in the selected Class/version, rooted at the new Enrollment, and creates no row for inactive modules. New rows omit `status` so the schema default `LOCKED` applies; Enrollment creation does not unlock modules. New `material_progress`, `project_progress`, quiz attempts, and submissions required by workflow reference only the new progress chain; no ID from an earlier attempt is reused.
23. Program review remains associated with its original Enrollment; it is not duplicated/rebound through re-enrollment and remains immutable after certificate issuance.
24. COMPLETED Program enrollments continue to authorize material, lesson, quiz, video, and file access under the same entitlement policy as ACTIVE enrollments.
25. Program enrollment API examples and validation use JSON number IDs (`programId`, `paymentId`) consistently; malformed, unsafe, or quoted string IDs are rejected by the Program branch.
26. Historical progress is never deleted, moved, copied, or overwritten during re-enrollment and remains attached to its original Enrollment.
27. Program progress provisioning follows explicit Program rules and does not inherit the Career Path Roadmap or Module Progress implementation. A Program Roadmap is not created unless its design and need are explicitly approved.

## 11. Testing and database isolation plan

No test suite or database script was run for this design. Before later implementation tests:

- Unit-test request validation, price interpretation (`0` versus `NULL`), DTO projection, and duplicate-error classification without a database.
- API-test public publication filtering, draft/unknown slug indistinguishability, auth/role behavior, owner scoping, response contracts, and sanitized errors.
- Integration-test schema-backed FK and payment-trigger behavior only on a newly created, explicitly named scratch database with a `_test` suffix. Require a preflight that prints and validates the exact target before any reset-capable helper runs; abort for `bakatkita_dev` or any non-scratch name.
- Concurrency-test two simultaneous Program enrollment requests for the same user/Program and assert exactly one ACTIVE row and one stable enrollment identity. Also test concurrent enrollments for different Programs by the same user, concurrent allocation of the next Program-wide attempt across Class/version changes, rejection of a new attempt while an ACTIVE Enrollment exists, and re-enrollment after `COMPLETED` or `ARCHIVED` (the current enum's non-ACTIVE statuses).
- Re-enrollment tests must assert that exactly one fresh `module_progress` row is created for each active module in the selected Class/version, no row is created for inactive modules, and every new row is rooted at the new Enrollment with schema-default status `LOCKED`. As workflow rows are created, assert that new `material_progress`, `project_progress`, quiz attempts/answers, and submissions reference only this new progress chain and reuse no progress ID from the prior attempt. Assert that old rows remain attached to the old Enrollment and are not deleted, moved, copied, or overwritten; issued certificates and immutable reviews are not modified or duplicated.
- Test that Program progress provisioning does not invoke Career Path Roadmap or Module Progress provisioning, and that no Program Roadmap is created without an explicitly approved design and need.
- Test transaction rollback by forcing a child/write failure after the Enrollment insert and confirming no partial committed rows, using only the isolated scratch DB.
- Test payment cases: missing, PENDING, FAILED, REFUNDED, wrong owner, wrong Program, amount mismatch, stale/missing verification timestamp, valid PAID, zero-price no-payment, and NULL price refusal.
- Security-test IDOR, request-supplied user IDs, SQL metacharacters in slugs/search, CSRF/origin policy, and lesson/quiz/video/file access without entitlement.
- Do not run the subrepository database constraint suite until its reset helper's target preflight and exact scratch DB isolation have been independently reviewed. Never use `bakatkita_dev` for tests.

## 12. Settled decisions, open decisions, and implementation blockers

### Settled by Product Owner

The following are final for Phase 04.1 and are not pending decisions: inactive Career Path uses `inactive_block`; re-enrollment uses `allow_reset` after a prior Enrollment is no longer `ACTIVE` (currently `COMPLETED` or `ARCHIVED` in the schema enum), with historical rows preserved and fresh progress; COMPLETED enrollment uses `retain` entitlement; and participant sidebar/Career Discovery entry follow Sections 1.1 and 8. Do not reopen these in implementation without a new owner decision.

### Remaining open decisions

1. **Paid checkout:** select and approve a real payment provider and define trusted settlement/webhook verification, idempotency, reconciliation, refund, chargeback, and reversal behavior. Until then, paid enrollment must remain blocked. Refund/reversal policy is specifically undecided and may affect entitlement revocation.
2. **Editorial catalog fields:** approve category, images, learning outcomes, audience, ratings, and other fields absent from the canonical schema before presenting them as facts.
3. **Content readiness:** identify which materials are approved and define publication completeness for the detail page. COMPLETED access remains retained; it is not an open question.
4. **Schema baseline source:** this design reviewed Phase 03 migration files and the schema contract in the current worktree only. It does not establish that a live database has that exact schema or data.

### Verified schema support and remaining implementation risks

- **Progress isolation:** the current contract supports per-Enrollment progress through `module_progress.enrollment_id` and unique `(enrollment_id,module_id)`, with material/project/quiz/submission progress linked through those rows. No schema blocker to separate progress per attempt was found, provided implementation creates fresh descendants and never reuses old progress rows. Confirm every Program progress writer follows this ownership chain before release.
- **Attempt sequence:** the schema unique key is per `(user_id,class_id,attempt_no)`, not per `(user_id,program_id,attempt_no)`. Program-wide next-attempt allocation is therefore an application invariant protected by the ordered User lock. It is not a database-enforced sequence across Class/version changes; concurrent writers that skip the User lock would violate the owner requirement.
- **Certificates/reviews:** the contract has `uqg_certificates_program_active` for one ISSUED certificate per user/Program, and `program_reviews` is unique by user/Program. Migration 0009 has triggers preventing review update/delete after an ISSUED certificate for that user/Program. Enrollment code must leave these records untouched; certificate issuance still needs its own safe idempotent service.
- **Career Discovery auth:** current question retrieval is unauthenticated and the page is client-rendered. This is a known implementation blocker against the approved direct-access requirement; gate the page and question API before considering that criterion complete. Attempt/answer/completion endpoints already call `requireUser()`.

## 13. Files reviewed

- `lib/elearning/course-catalog.js`
- `app/(public)/program-belajar/page.js` and `app/(public)/program-belajar/[slug]/page.js`
- `components/elearning/program-catalog-browser.js` and `components/elearning/program-detail.js`
- `app/api/enrollments/route.js`
- `components/dashboard/participant-shell.js`
- `app/page.jsx`, `app/(public)/career-discovery/page.js`, `app/api/career-discovery/questions/route.js`, `app/api/career-discovery/attempts/route.js`, and the Career Discovery answer/completion routes
- `app/(public)/login/page.js`, `app/(public)/register/page.js`, `lib/auth/login-redirect.js`
- `lib/auth/require-user.js`, `lib/auth/session.js`, `lib/auth/user.js`
- `lib/db/connection.js`, `lib/db/query.js`
- `lib/elearning/mock-purchase-service.js`, `lib/elearning/curriculum-service.js`
- `app/api/curriculum/program/[slug]/route.js`, `app/api/curriculum/lesson/route.js`, `app/api/curriculum/quiz/route.js`, `app/api/db-check/route.js`
- `bakatkita-db/db/migrations/0009_program_database_foundation.sql`
- `bakatkita-db/db/migrations/0010_program_integrity_hardening.sql`
- `bakatkita-db/db/contract/schema-contract.json`
- Progress, certificate, and review definitions/triggers in the same Phase 03 contract and migrations

**Conclusion:** FINAL APPROVED for implementation under this specification. This document records the approved design and does not claim that implementation is complete.
