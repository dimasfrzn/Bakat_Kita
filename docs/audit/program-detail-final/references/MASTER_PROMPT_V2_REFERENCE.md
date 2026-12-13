# BAKATKITA: PUBLIC PROGRAM DETAIL, ENROLLMENT, PAYMENT, LEARNING ACCESS, REVIEW & CERTIFICATE (v2, schema-aligned)

Repository: `C:\laragon\www\bakatkita`
Stack: Next.js, React, JavaScript, Tailwind CSS, Next.js API Routes, Node.js, MySQL 8.4.3 (Laragon).

This is a DIRECT IMPLEMENTATION TASK on the existing application. Do not deliver only a plan, mockup, prototype, Figma, screenshot, recommendation list, or documentation. Inspect the repository, then implement. Do not stop after inspection or planning.

---

## 0. HOW TO READ THIS PROMPT

- Work in the phases of Section 12, in order. If a phase is blocked by infrastructure, finish all independent work in the other phases and report the blocker. Never fake a result to unblock yourself.
- The attached image is a **visual reference only**: section order, column composition, card style, color, spacing. All text, numbers, names, ratings, counts, durations and "Gratis" tags in it are placeholders.
- **If the image conflicts with a written rule, the written rule wins.** Do not copy image elements that have no real function or no data source in the schema.
- Reference image path: `docs/design/program-detail-reference.png`. If missing, report it and proceed from the written rules.
- User-facing text is in Indonesian. Code and comments follow existing repository conventions.
- **Section 3 (Schema Contract) is derived from the migration files `0001` to `0012` in `db/migrations`. Re-verify it against those files and the existing repository code. If the repository contradicts Section 3, trust the repository, and report the discrepancy.**

---

## 1. GLOBAL RULES (apply to every phase)

### 1.1 Trusted server state
The frontend is never the authority for: user identity, enrollment ownership, payment status or amount, material access, learning progress, review eligibility, certificate eligibility or ownership. All are decided server-side from trusted session context. Never accept a user ID, price, progress value, or success flag from the client. Prevent IDOR through modified route parameters.

### 1.2 No fabrication
Never generate fake reviews, ratings, participant counts, statistics, payments, enrollments, progress, certificates, or success states. Never hardcode production data or use fallback data to hide missing tables or columns. If data does not exist, hide the element or show an honest empty state.

### 1.3 Preservation
- Preserve existing architecture, conventions, folder layout, API patterns, authentication, design tokens, and unrelated dirty-worktree changes.
- Reuse existing components, services, endpoints, tables, business rules, payment infrastructure and image mappings. No duplicate tables, APIs, services or components.
- Canonical structure: Career Path → Program → Curriculum Version → Class → Module → Material. Enrollment is associated with Class. Do not create duplicate curriculum relationships.
- Preserve legacy entities and flows (legacy classes with `program_id IS NULL`, Material, MaterialProgress, ModuleProgress, Quiz, Project, Submission, `reviews`, `satisfaction_surveys`). Never merge or reassign legacy progress into the Program architecture.
- Preserve completed-enrollment history and approved re-enrollment rules.
- Participant dashboard sidebar stays exactly: Dashboard, Learning Roadmap, Learning Module, Project, Achievements. Do not add Career Path, Skill Assessment, or Skill Gap. Do not redesign unrelated pages.
- Do not delete unrelated assets. Do not create `_UPDATED` files. Do not commit or push.

### 1.3.1 Routes
- Public page route stays `/program-belajar/[slug]`.
- `/api/programs/[id]` may interpret its parameter as a Program slug. Inspect and preserve the actual semantics. Do not introduce conflicting dynamic segment names (`[id]` vs `[slug]`) at the same URL position.
- Preserve nested routes (`/api/programs/[id]/progress`, `/certificate`, `/claim-certificate`, and others). Do not change working URL contracts without a verified technical reason.

### 1.4 Engineering
Thin route handlers; business logic in server services; reuse repositories; validate all input server-side; DB constraints for uniqueness where compatible; atomic transactions for multi-step operations; idempotent external callbacks; no unnecessary dependencies. Never rely on disabled buttons or loading states as protection.

### 1.5 Errors
Clear Indonesian messages. Never expose raw SQL errors, trigger messages (SQLSTATE 45000 texts), credentials, internal paths, or server details. Map known constraint/trigger failures to friendly messages. Log sanitized diagnostics server-side.

### 1.6 Unknown rules
These terms are defined in the repository, not in this prompt: LessonProgress, K-14 sequencing, K-41 completion evidence, approved enrollment lifecycle and re-enrollment rules, completion validators. Search code, tests, and `docs/database/` (including `PHASE_03_RECOVERY_RUNBOOK.md`). If a rule cannot be found, do not invent it: keep the dependent feature safely disabled, continue other work, and report the exact missing rule.

---

## 2. DATABASE AND ENVIRONMENT SAFETY (strict)

The read-only preflight for `bakatkita_dev` is BLOCKED (no read-only credentials). This task does NOT authorize bypassing that.

PROHIBITED:
- Connecting to `bakatkita_dev` or using root credentials.
- Running any migration (0001 to 0012 or others), migration preflight, or touching the migration ledger.
- Any schema change, insert, update, delete, seeder, or repair on a real database.
- Running routes, scripts, tests, or builds that connect to a real database.
- Calling a real payment provider, deploying, committing, or pushing.

Do not assume migrations 0009 to 0012 are applied. **Migration 0012 is known to be unapplied.** Code that depends on 0012 (`certificates.recipient_name`, `certificates.public_verification_token`, `program_reviews.updated_at`, `program_content`) must be written against the 0012 schema, and must fail safely with a clear message (feature disabled) when those columns/tables are absent. Never assume the target DB has the schema the new code needs.

PERMITTED:
- Static inspection of source, migrations, and schema contracts.
- Frontend and backend code changes.
- Unit and component tests with mocks and isolated fixtures. Fixtures live only in test directories, never in production code paths.
- ESLint and other static checks.
- `next build` ONLY if you first verify statically (no build-time data fetching that opens a DB connection). If unsure, do not build, and say so.
- Development server: check whether port 3000 already runs the intended server. Do not start duplicate Next.js processes. Do not assume port 3001. Do not request pages whose rendering triggers DB access.

Migrations:
- Do not modify migrations 0001 to 0012. Do not execute any migration.
- If a new constraint, column, or table is genuinely required (see Section 3.4 for the expected candidates), write a **draft** SQL file under `docs/proposed-migrations/` (NOT in `db/migrations`, so no runner picks it up). Mark it "NOT EXECUTED, requires approval". Draft style must match existing migrations (RESTRICT FKs, generated-column unique keys, InnoDB, utf8mb4_0900_ai_ci). Code must degrade safely when a drafted object is absent.
- If the DB is unavailable for visual verification, verify through component tests with fixtures and static checks, and report runtime verification as not performed.

---

## 3. SCHEMA CONTRACT (authoritative summary of migrations 0001 to 0012)

### 3.1 Facts that drive implementation

**Programs and curriculum**
- `programs`: `id, career_path_id, slug (unique), name, description (TEXT), price_idr (NULL = price undecided, 0 = free), currency (default 'IDR'), status DRAFT|PUBLISHED|ARCHIVED`. There are NO columns for short description, difficulty, duration, target participant, category, or image.
- Category = `career_paths.name` (via `programs.career_path_id`).
- `program_content` (0012, unapplied): `practical_activities`, `benefits`, `requirements` (nullable JSON, one row per Program). This is the only structured source for "Akan Didapatkan" highlights beyond counts.
- `curriculum_versions`: DRAFT|PUBLISHED|ARCHIVED; at most one PUBLISHED per Program.
- `classes`: `program_id`, `curriculum_version_id` (unique, so one Class per curriculum version); at most one PUBLISHED Class per Program. Legacy classes have `program_id IS NULL`.
- Therefore the **public curriculum = the PUBLISHED Class of a PUBLISHED Program whose curriculum version is PUBLISHED.** The multi-Class ambiguity does not exist for Programs. Never mix in legacy classes.
- `modules`: `class_id, program_id, is_active, position` (unique per class), `title`, `summary`. **There is no separate topic/stage entity: the UI group ("Topik") is the Module, items are Materials. Two levels, not three.**
- `materials`: `module_id, class_id, material_type TEXT|VIDEO_LINK|FILE, title, summary, position, is_required (NULL = legacy), content_status DRAFT|APPROVED, completion_criteria_type, completion_criteria (JSON), content_text, external_url, file_id`. **No duration column. No preview/access-policy column.** Show only `content_status = 'APPROVED'` materials of `is_active` modules.
- `quizzes` and `projects`: 1:1 with a module (`is_required` on quizzes; `program_id` on projects).

**Enrollment**
- `enrollments.status` is `ACTIVE | COMPLETED | ARCHIVED`. **There is NO `PENDING_PAYMENT` enrollment status.**
- Program columns: `program_id, curriculum_version_id, attempt_no, payment_id, payment_verified_at, completed_at, archived_*`.
- Constraints: unique `(user_id, class_id, attempt_no)`; at most one ACTIVE Program enrollment per `(user_id, program_id)` (generated-column unique key); an ACTIVE enrollment in one Program never blocks another Program. Re-enrollment is represented by `attempt_no + 1`. No unique key on `payment_id`.
- Triggers (0010) on enrollment INSERT/UPDATE: Class must exist; `program_id` and `curriculum_version_id` must equal the Class's; **Program `price_idr IS NULL` rejects enrollment**; free Program (`price_idr = 0`) must NOT reference a payment; paid Program **requires** `payment_id` + `payment_verified_at` pointing to a `program_payments` row that is `PAID`, with matching user, Program and `verified_paid_at`. The triggers take `FOR UPDATE` locks on class, program and payment rows.
- Consequence: **a paid Program enrollment can only be created AFTER the payment is verified PAID.** The "pending" state lives in `program_payments`, not in `enrollments`.

**Payments**
- `program_payments`: `user_id, program_id, provider, provider_payment_id (NOT NULL), status PENDING|PAID|FAILED|REFUNDED, amount_idr, verified_paid_at`. Unique `(provider, provider_payment_id)`. CHECK: PAID/REFUNDED require `verified_paid_at`; PENDING/FAILED require NULL.
- There is NO `SUCCESS` or `EXPIRED` status (use `PAID`, and `FAILED` for expired/failed). There are NO columns for payment method, payment URL, expiry time, or currency (currency comes from `programs.currency`). There is NO webhook-event table. There is NO unique key preventing multiple PENDING payments for one user+Program.

**Reviews**
- The Program review table is **`program_reviews`**: `user_id, program_id, enrollment_id, rating (CHECK 1..5), review_text (CHECK CHAR_LENGTH(TRIM(...)) >= 10), created_at, updated_at (0012)`. Unique `(user_id, program_id)`.
- Triggers: once an ISSUED certificate exists for that user+Program, the review **cannot be updated or deleted**.
- Do NOT confuse with `reviews` (mentor project review of submissions) or `satisfaction_surveys` (legacy per-enrollment survey). Do not use those for Program reviews.
- Rating aggregates are NOT persisted anywhere. Average and counts are computed from `program_reviews` (index `idx_program_reviews_rating`).

**Certificates**
- `certificates`: `certificate_code VARCHAR(20) unique, status ISSUED|REVOKED, version_no, enrollment_id, user_id, program_id, holder_name (NOT NULL), class_title (NOT NULL, max 160), mentor_name (NOT NULL, max 120), completed_at (NOT NULL), issued_at`.
- 0012 (unapplied) adds `recipient_name VARCHAR(120) NOT NULL` and `public_verification_token CHAR(64) NOT NULL UNIQUE`. `holder_name` stays NOT NULL, so inserts must set both (`holder_name = recipient_name`).
- Uniqueness: one ISSUED certificate per enrollment AND one ISSUED certificate per `(user_id, program_id)`. Triggers require `user_id`/`program_id` to match the source enrollment.
- Published Program Classes always have an owner mentor (constraint `chk_classes_unassigned_draft`), so `mentor_name` comes from the owner mentor's `profiles.full_name`.

**Users**
- `users` has NO `name` column (only email, role, status, etc.). The display name is `profiles.full_name` (NOT NULL, max 120). Reviewer display names and the certificate name prefill come from `profiles.full_name`.

**Progress**
- `material_progress.status STARTED|COMPLETED` with `started_at`, `completed_at`, `completion_evidence` (JSON). `module_progress.status LOCKED|AVAILABLE|IN_PROGRESS|COMPLETED`. `project_progress.status` includes APPROVED. `enrollments.last_accessed_material_id` exists.
- Opening a material may at most produce `STARTED`. Only `COMPLETED` rows backed by approved evidence count.

**Other**
- `status_history` (entity types include ENROLLMENT and CERTIFICATE) records status transitions; follow the existing service convention for writing it.
- Migrations live in `db/migrations`; the real ledger is `schema_migrations`.

### 3.2 Derived decisions (already made; do not re-ask)
1. Pending payment = a `program_payments` row with `PENDING`. No pending enrollment.
2. Free Program = `price_idr = 0` → create enrollment directly (no payment). `price_idr IS NULL` → show "Harga belum ditentukan", disable enrollment CTA, never create payment or enrollment.
3. Only Programs with status PUBLISHED, a PUBLISHED curriculum version, and a PUBLISHED Class are public and enrollable.
4. Recipient/reviewer name source is `profiles.full_name`, never `users.name`.
5. Program review is created or updated ONLY inside the certificate-claim transaction, strictly BEFORE the certificate insert (the review trigger locks the review after issuance).
6. Aggregates are computed, not stored.
7. Unique participant count = `COUNT(DISTINCT user_id)` of enrollments for the Program with status ACTIVE or COMPLETED (use `idx_enrollments_program_participants`), unless the existing Catalog service already defines it.
8. UI "Topik" = Module. Durations, difficulty, target participant, and preview/"Gratis" material tags have no schema source: **do not display them** (unless a repository mapping or `program_content` JSON provides them).

### 3.3 Lock order
To avoid deadlocks with the 0010 triggers, take locks in a consistent order: program → class → payment → enrollment → certificate. Retry a bounded number of times on deadlock/lock-wait errors.

### 3.4 Expected draft-migration candidates (`docs/proposed-migrations/`, never executed)
Write drafts only if you confirm the gap against the repository and existing payment code:
1. `program_payments`: generated-column unique key allowing at most one PENDING payment per `(user_id, program_id)`.
2. `enrollments`: `UNIQUE (payment_id)` so one PAID payment cannot back two enrollment attempts (NULLs remain allowed for free and legacy enrollments).
3. `program_payments`: columns for `payment_method`, `payment_url`, `expires_at` only if the existing provider integration cannot re-fetch them from the provider by `provider_payment_id`.
4. A webhook event table for idempotent event processing only if the existing implementation has none and `(provider, provider_payment_id)` plus status guards are not sufficient.
Until such a draft is approved and applied, enforce the same rules in the service layer under locks.

---

## 4. INSPECTION (do first, then proceed directly to implementation)

Inspect: Program Detail page, Catalog page, Program Card, Navbar, Footer, hero/curriculum/progress/review/certificate components, enrollment buttons and dialogs, design tokens; Catalog and Detail services, repositories, enrollment, auth/authorization, payment services and gateway integration, webhook handlers, progress calculation and LessonProgress, review and certificate services, PDF utilities, transaction helpers; `db/migrations`, schema contracts, `docs/database/`; `public/images/section-04-elearning/`, logo, navbar, footer, icons.

Record for the final report: payment provider, payment-method source, how pending payments are resumed, existing image mapping, existing re-enrollment rule, completion validators, and any discrepancy with Section 3.

---

## 5. PHASE 1: PUBLIC PROGRAM DETAIL UI (route `/program-belajar/[slug]`)

Page order: Navbar, Hero (left) + Kurikulum Program (right), Progress & Sertifikat, Ulasan Peserta, Rekomendasi Program Lainnya, Footer. Implement directly on the existing route.

### 5.1 Visual identity and icon rule
Keep BakatKita's identity: existing blue as primary action color, white and light-blue backgrounds, consistent typography, existing logo, rounded cards, subtle borders, restrained shadows. Avoid excess decoration, unnecessary gradients, inconsistent cards or button sizes, fake statistics, and decorative controls that do nothing.

**Arrow prohibition (whole redesigned page):** no arrow or chevron icons or glyphs (left, right, up, down) anywhere, including navbar, CTAs, accordion, cards, section links. Replacements: CTAs and links use text only; accordion uses a plus/minus icon with `aria-expanded`; recommendation cards are fully clickable with optional text "Lihat Program". Allowed icons: lock, book, file, play, graduation cap, certificate, star, check, plus/minus. Verify with a test or static scan. If shared navbar/footer arrows cannot be removed without affecting other pages, report it instead.

### 5.2 Navbar and footer (reuse; no duplicates)
- Navbar: Beranda, Program, Tentang Kami, Masuk, Daftar. Preserve routes, auth behavior, active indication, working mobile navigation.
- Footer: preserve logo, description, Jelajahi, Bidang Pembelajaran, Bantuan, social links, copyright. **Show a link only if its destination exists.** If FAQ, Syarat dan Ketentuan, Kebijakan Privasi, or a category page is not implemented, hide that link and list it in the report. Social links use real configured URLs with `target="_blank"` and `rel="noopener noreferrer"`.

### 5.3 Hero (two columns on desktop; stacked on mobile)
Display from actual data only; hide any field with no data:
- Program image, price or Gratis badge (`price_idr = 0` → Gratis; `NULL` → "Harga belum ditentukan"; otherwise formatted IDR), name, category (`career_paths.name`), description (`programs.description`; clamp visually with CSS, never silently truncate stored text).
- "Akan Didapatkan": total modules (as "Topik"), total approved materials, items from `program_content.practical_activities` / `benefits` when present, project (only if the Program really has a Project), completion certificate (only if the certificate feature is enabled and not disabled by missing validators). Do not claim benefits the Program does not provide.
- Daftar Sekarang button following Phase 2.
- Do not hardcode descriptions, prices, or statistics.

Image: use the existing local mapping in `public/images/section-04-elearning/`. Match image content to Programs (mapping is code-side; there is no image column). Catalog, Detail and recommendation cards share one mapping. Correct aspect ratio, `object-fit`, meaningful alt text, validated paths. No stock downloads, generated images, unrelated fallbacks, or duplicated/renamed assets. If a Program has no suitable image, report it.

### 5.4 Curriculum panel (right of hero on desktop; below on smaller screens)
- Data: Modules (active, ordered by `position`) with their APPROVED Materials (ordered by `position`) from the Program's PUBLISHED Class. Two levels: Module (group, labeled "Topik") and Material. Never double-count; module count and material count are distinct numbers; never count legacy content.
- Each material shows: title, material type icon, locked indicator. No durations (no data source).
- Public payload must NEVER include `content_text`, `external_url`, `file_id`, completion criteria, or quiz/project internals.
- Accordion: every group expands/collapses; keyboard accessible; `aria-expanded`, `aria-controls`; accessible labels; no overflow; responsive; no arrow icons.
- States: loading, empty curriculum, restricted, access denied.

### 5.5 Preview and restricted materials
**The schema has no preview/access-policy column, so no material is publicly previewable.** Every material is restricted: public visitors see title, type, and a lock indicator only. Selecting one shows an explanation and the enrollment CTA. Do not invent preview rules. Report "preview configuration missing" as a dependency. The lock icon is not security; content access is enforced server-side (Phase 3).

### 5.6 Progress & Sertifikat (public page, not the dashboard)
States are determined server-side:
- **Visitor not logged in / logged in without enrollment**: heading "Progress & Sertifikat", status "Belum terdaftar", 0% shown as an unenrolled state (not progress), explanation, disabled Klaim Sertifikat, enrollment CTA. Visiting never creates anything.
- **PENDING payment exists**: status "Menunggu pembayaran" and a "Lanjutkan Pembayaran" action.
- **ACTIVE enrollment**: server-calculated overall progress, completed vs total required items, enrollment status, "Lanjut Belajar" action.
- **COMPLETED and completion verified**: 100% and the certificate action (Phase 4).
- Never show a claim action unless completion is verified. Never expose another user's progress.

### 5.7 Ulasan Peserta (display only)
- Source: `program_reviews` joined to `profiles.full_name`. Show computed average (one decimal, Indonesian comma format), total count, star distribution, reviewer display name, stars, date, comment. Layout: summary and distribution left, review cards right; responsive.
- Display name privacy: first name plus initial of last name (e.g., "Rizky P."); reviews from users with status DELETED show "Peserta BakatKita".
- Handle empty state, long comments, loading, error.
- **No standalone "Tulis Ulasan" button, no standalone review form, no "..." menu on review cards.** Reviews are written only in the certificate claim modal.

### 5.8 Rekomendasi Program Lainnya
- Mandatory; after Ulasan Peserta, before the footer; on every eligible Program Detail page.
- Reuse the existing Catalog service and Program Card design. No new card style, no duplicate recommendation API, minimal queries.
- Card shows: image (existing mapping), category, name, description (clamped), actual average rating, actual review count, actual unique participant count (Section 3.2 #7), price or Gratis, link to that Program's own detail URL (its real slug). Difficulty is not shown (no data source).
- Eligible = Program PUBLISHED with PUBLISHED curriculum version and PUBLISHED Class. Exclude the current Program and all draft, archived, or otherwise non-public Programs.
- Priority: (1) same `career_path_id`; (2) Programs whose Career Path shares skills with the current one via `path_skills` (more shared skills first); (3) any other eligible Program. Maximum 4 cards; fewer if fewer exist; hide the section when none exist.
- Layout: 4 per row on wide desktop, responsive on tablet, stacked or horizontally scrollable on mobile.
- "Lihat Semua Program": text link to the actual Catalog route, no arrow. Every card links to its own Program.

---

## 6. PHASE 2: ENROLLMENT AND PAYMENT

### 6.1 Daftar Sekarang / Mulai Belajar decision flow (server decides)
1. **Not authenticated**: redirect to the existing login/register page, preserving the intended Program destination; return to the enrollment flow after login.
2. **Authenticated** (user status must satisfy the existing rule for enrolling, normally ACTIVE): resolve the Program by slug; reject non-public Programs; identify the user from trusted server context; look up existing state for this user and Program before creating anything.
3. By state:
   - **ACTIVE enrollment**: "sudah terdaftar", no duplicate, offer continue-learning to the correct entry point.
   - **COMPLETED enrollment**: "program sudah diselesaikan", no payment, link to the completed Program view and certificate area. No automatic new attempt; a new `attempt_no` only if an existing approved re-enrollment rule explicitly allows it (note that a second ISSUED certificate for the same user+Program is impossible while the first is ISSUED).
   - **ARCHIVED only**: not a current enrollment; follow the existing approved rule on whether re-enrollment is allowed; if none exists, do not allow it and report.
   - **PENDING `program_payments` row (no enrollment)**: if still valid per the provider, resume it (redirect to its payment URL/instructions). If the provider reports it expired or failed, mark it `FAILED` (never leave a stale PENDING) and allow a **new** payment row for the same user+Program. Never create duplicate pending payments.
   - **PAID payment with no enrollment (reconciliation)**: run the idempotent "activate from verified payment" service (6.4) instead of asking for payment again.
   - **Nothing exists, paid Program** (`price_idr > 0`): go to payment method selection (6.3).
   - **Nothing exists, free Program** (`price_idr = 0`): create the enrollment directly (ACTIVE, `attempt_no` next value, `payment_id` and `payment_verified_at` NULL) using the existing approved free-enrollment flow.
   - **`price_idr IS NULL`**: no enrollment, no payment; disabled CTA with explanation.
4. Free vs paid is decided from server-side Program data only.

### 6.2 Duplicate and concurrency protection
Protect at frontend, API route, service layer, and DB. Use transactions with locks (Section 3.3) and the existing unique keys (one ACTIVE per user+Program; `(user_id, class_id, attempt_no)`). Because no DB key prevents duplicate PENDING payments, serialize creation under a lock on the Program row and re-check for an existing PENDING row inside the transaction. Checks are scoped to user + Program: enrolling in one Program never blocks another.

### 6.3 Payment (reuse existing architecture; no second provider, no invented credentials)
- Inspect and reuse the existing provider integration. Record method source, payment creation, webhook, and expiry handling.
- Show only payment methods the configured provider actually supports. Create a `program_payments` row with `status = PENDING`, `amount_idr = programs.price_idr` read server-side, `user_id` from session, `program_id` resolved server-side. Because `provider_payment_id` is NOT NULL and unique, use the provider's transaction ID, or a server-generated unique order reference if the provider accepts a merchant order ID. Avoid holding a DB transaction open during the provider network call, and avoid orphan provider transactions (idempotency key if supported).
- Show trusted payment instructions or URL, the actual payable amount and currency (`programs.currency`). Initial status is PENDING. Never fabricate a success.
- If instructions/URL/expiry cannot be re-fetched from the provider, draft the migration in Section 3.4 #3 and keep resume disabled until approved.

### 6.4 Payment verification and activation (webhook, idempotent)
- Verify: signature, transaction identifier, `provider_payment_id` match, expected amount (against the stored `amount_idr`), currency, user and Program association, and the provider's trusted status.
- In ONE transaction (lock order per Section 3.3): lock the payment row `FOR UPDATE`; if already `PAID`, return success without changes; otherwise set `PAID` and `verified_paid_at`, then create the enrollment (`status ACTIVE`, `program_id`, `curriculum_version_id` and `class_id` from the PUBLISHED Class, next `attempt_no`, `payment_id`, `payment_verified_at` equal to the payment's) and initialize learning-progress rows via the existing activation service (inspect; do not invent). Record `status_history` per convention.
- If the payment is verified but the enrollment cannot be created (for example the Program was archived meanwhile, or an ACTIVE enrollment already exists), persist the `PAID` evidence anyway, log a sanitized reconciliation alert, show "Pembayaran diterima, aktivasi sedang diproses", and make activation retryable idempotently (on webhook retry and on next page load).
- Never activate from a success URL, redirect, query parameter, frontend flag, or user claim.
- Failure: set `FAILED` (never activate). Expiry: verify final state with the provider, then `FAILED`; retry = new payment row. A confirmed `PAID` is never downgraded by an old, duplicate, or out-of-order webhook. Allowed transitions: PENDING to PAID or FAILED; PAID to REFUNDED. For `REFUNDED`, change nothing about enrollment access unless an approved rule exists; report it.
- Handle delayed, duplicate and out-of-order webhooks. Unknown or mismatched events are rejected with sanitized logs.
- Payment states in UI: pending, paid, failed, expired (displayed from FAILED after provider-confirmed expiry), retry, invalid transaction, delayed webhook.
- If provider credentials or schema are unavailable: implement and unit-test with mocks, keep runtime disabled, report BLOCKED BY INFRASTRUCTURE.

---

## 7. PHASE 3: MATERIAL ACCESS AND PROGRESS

### 7.1 Material access (server-side on every request)
Verify: authenticated user; an ACTIVE or COMPLETED enrollment owned by the user; correct Program and Class (`materials.class_id` equals the enrollment's `class_id`); material is APPROVED and its module is active; approved sequencing (K-14) and any `module_progress` gate. A user with only a PENDING payment, no enrollment, a different Program's enrollment, or an ARCHIVED enrollment gets no access. Since there is no preview configuration, there is no public access path. Direct API calls and modified URLs must not bypass this. Opening the Program Detail page grants nothing.

### 7.2 Progress and completion
- Progress is calculated server-side from approved evidence (LessonProgress, K-14, K-41), using `material_progress.status`, `completion_evidence`, `is_required`, required quizzes, and approved projects as the existing rules define.
- Not completion: opening a page, viewing or loading a lesson, clicking a lesson, accessing a module (at most `STARTED`). No auto-complete shortcuts.
- An enrollment becomes COMPLETED (with `completed_at`) only when all approved completion conditions are satisfied.
- If an approved validator is unavailable, report the exact dependency and keep certificate issuance disabled.

---

## 8. PHASE 4: REVIEW AND CERTIFICATE

### 8.1 Rule (decided)
A participant writes a review and rating only as part of claiming a certificate. After finishing the Program, wanting the certificate, they must first give a rating and review in the claim modal. There is no other submission path.

### 8.2 Eligibility (all required)
Authenticated user; owns the enrollment; correct Program; enrollment COMPLETED; server-calculated progress 100%; all approved completion evidence satisfied. Client-supplied progress is never accepted. If validators are unavailable, disable claiming and report the dependency. If 0012 columns are absent at runtime, disable claiming with a clear message.

### 8.3 Klaim Sertifikat modal (one integrated modal; accessible, responsive)
- **Nama penerima**: prefill from `profiles.full_name`; editable; trimmed; required; max 120 characters (matches `recipient_name`/`holder_name`); never silently truncated (validation error instead). Stored permanently; later profile edits never change an issued certificate.
- **Rating**: interactive 1 to 5 stars; integer only; required.
- **Ulasan**: required; at least 10 characters after trimming (matches the DB CHECK; reject whitespace-only, including tabs and newlines, in the application layer); max 1000 characters; store the trimmed text; never silently truncate.
- Inline Indonesian validation errors; prevent double submission in UI and on the server.
- If a review for this user+Program already exists and no ISSUED certificate exists, prefill it and update it. If an ISSUED certificate exists, do not touch the review (it is immutable); return the existing certificate.

### 8.4 Atomic issuance (existing transaction infrastructure; no new triggers)
One transaction (lock order per Section 3.3):
1. Lock and validate the enrollment (owner, Program, COMPLETED, `completed_at` set).
2. Check for an existing certificate for this enrollment or user+Program: if ISSUED, return it (idempotent) and stop; if REVOKED, do not issue another, show an explanatory message and stop.
3. Re-verify completion server-side.
4. Validate recipient name, rating, review text.
5. Insert or update `program_reviews` (`enrollment_id` = this enrollment; updating sets `updated_at`). This must happen BEFORE step 7.
6. Generate a unique `certificate_code` (max 20 chars, ASCII, per existing convention) and a `public_verification_token` (64 hex characters, cryptographically random, uppercase to match 0012's backfill format).
7. Insert the certificate: `enrollment_id, user_id, program_id, recipient_name, holder_name (= recipient_name), class_title` (Program name, max 160, unless an existing convention differs), `mentor_name` (owner mentor's `profiles.full_name`), `completed_at` (from the enrollment), `public_verification_token`, `status ISSUED`, `version_no 1`. Record `status_history` per convention.
8. Commit.

On any failure: roll back; no orphan review, no partial certificate. Concurrent or repeated claims rely on the unique keys (one ISSUED per enrollment and per user+Program) and return the existing certificate for its authorized owner. No aggregate recalculation is needed (aggregates are computed on read).

### 8.5 After issuance
- Preview: recipient name, Program name, certificate number, issue date.
- Replace Klaim Sertifikat with "Lihat / Unduh Sertifikat"; persists after reload; refresh never issues another.
- **PDF**: real PDF generated server-side from trusted data (never HTML renamed to `.pdf`), readable typography, print-suitable layout, correct filename, re-downloadable, ownership verified before download. Use an existing PDF utility; if none exists, one lightweight dependency may be added (report it).
- **Public verification**: implement a public verification page keyed by `public_verification_token` (never internal IDs). Show only recipient name, Program name, certificate code, issue date, and status (clearly show REVOKED). Never expose user ID, enrollment ID, email, or review text. Unknown tokens return a generic not-found.
- **LinkedIn**: "Bagikan ke LinkedIn" using a supported LinkedIn share/add-to-profile URL pointing to the public verification URL. Do not claim automatic publishing. No private data in the URL.

---

## 9. STATES TO IMPLEMENT (Indonesian messages)

- Program Detail: loading, not found, unpublished, load failure, empty optional content, price undecided.
- Enrollment: login required, processing, already enrolled, completed, failure, success.
- Payment: pending (resume), paid, failed, expired, retry, invalid transaction, delayed webhook, activation processing.
- Curriculum: loading, empty, restricted, access denied.
- Progress: not enrolled, waiting for payment, active, incomplete, completed, validation unavailable.
- Reviews: loading, empty, error.
- Certificate: not eligible, claiming, issued, already issued, revoked, downloading, unauthorized, validation unavailable, schema (0012) unavailable, submission failure.
- Recommendations: loading, available, limited, empty (hidden).

---

## 10. TESTS

Use existing test conventions, mocks and isolated fixtures. Never connect to `bakatkita_dev`. Do not weaken existing tests. Label every result by type: unit (mocked), component, integration, static check, runtime. Concurrency, rollback, deadlock-retry and webhook-ordering tests run against mocked repository/transaction layers and are reported as **unit (mocked)**, never as integration. Never claim integration or runtime verification that did not happen.

Cover at least:
- **UI**: correct data, image, price (free, paid, NULL), module vs material counts, public payload contains no content fields, restricted state for all materials, responsive layout, accordion (keyboard too), navbar/footer links, no arrow icons (scan), recommendations before footer, no "Tulis Ulasan" button or review "..." menu.
- **Enrollment**: visitor redirect with preserved destination; free Program creates ACTIVE enrollment without payment; paid Program creates PENDING payment only (no enrollment); ACTIVE/COMPLETED/ARCHIVED handling; PENDING payment resume; expired payment becomes FAILED and a new payment is allowed; duplicate and concurrent requests produce one PENDING payment and one ACTIVE enrollment; different Program unaffected; `price_idr` NULL blocked; non-public Program rejected.
- **Payment**: methods listed from provider; payment tied to the right user and Program; starts PENDING; bad signature, wrong reference, wrong amount rejected; duplicate, delayed and out-of-order webhooks; verified PAID creates the correct ACTIVE enrollment in the same transaction; enrollment failure after PAID leaves PAID evidence and is retryable; FAILED never activates; frontend redirect cannot bypass verification; PAID never downgraded; no second payment after success.
- **Material access**: no public access; no login; logged in without enrollment; PENDING payment only; ACTIVE; ARCHIVED; other Program's enrollment; modified route parameters; DRAFT material hidden.
- **Progress**: unenrolled state; opening a material is not completion; approved evidence only; K-14; K-41; client progress ignored; wrong enrollment; cannot reach COMPLETED early; validator failure handled safely.
- **Review and certificate**: unauthenticated, wrong Program, wrong owner, incomplete progress rejected; missing name; name over 120; rating below 1, above 5, fractional; empty, whitespace-only (incl. tabs/newlines), under-10-character, over-1000-character comment; existing review updated (no ISSUED cert) vs untouched (ISSUED cert exists); review written before certificate in the transaction; rollback leaves no orphan review; concurrent claims issue one certificate; repeated claim returns the existing one; REVOKED certificate blocks new issuance; unauthorized PDF download rejected; authorized download returns a valid PDF (`%PDF` header and parse); recipient name unchanged after profile edit; verification page exposes only approved fields; LinkedIn URL uses the verification URL.
- **Recommendations**: current excluded; same Career Path first; shared-skill tier; non-public Programs excluded; fallback to other eligible; max 4; empty hidden; each card links to its own slug; real data; image mapping respected; "Lihat Semua Program" goes to the Catalog.

---

## 11. FINAL ACCEPTANCE FLOW

Visitor opens Catalog, selects a Program, views Detail, explores the curriculum, sees public reviews and related Programs, clicks Daftar Sekarang, authenticates if needed, the server checks existing state, then for a paid Program creates or resumes a PENDING payment, the user selects a payment method, pays, the payment is verified server-side as PAID, the ACTIVE enrollment is created, the participant reaches the learning dashboard, progress is computed from approved evidence, completion is verified, the participant opens Klaim Sertifikat, fills recipient name, rating and review, the certificate is issued atomically, previewed, downloaded as PDF, and shared via LinkedIn using the public verification URL. For a free Program the enrollment is created directly with no payment.

The public page stays separate from the participant dashboard and never exposes private progress or restricted content.

---

## 12. EXECUTION PHASES AND FINAL REPORT

Order: **Phase 0** inspection (Section 4), **Phase 1** public UI (Section 5), **Phase 2** enrollment and payment (Section 6), **Phase 3** access and progress (Section 7), **Phase 4** review and certificate (Section 8), **Phase 5** tests, lint, safe checks, report.

### Final report (concise; tables)
1. Status table, one row per feature, each exactly one of: IMPLEMENTED AND VERIFIED / IMPLEMENTED BUT NOT FULLY VERIFIED / PARTIALLY IMPLEMENTED / BLOCKED BY INFRASTRUCTURE / NOT IMPLEMENTED. Features: Detail route redesign, navbar/footer reuse, hero, curriculum panel and accordion, restricted materials, Progress & Sertifikat, auth flow, enrollment and duplicate protection, free vs paid, payment creation and resume, webhook verification and idempotency, material access, progress calculation, review display, review via claim modal, certificate issuance, PDF, public verification, LinkedIn, recommendations, image mapping, responsive design.
2. Discovered facts: payment provider, method source, discrepancies with Section 3, missing internal rules (K-14, K-41, re-enrollment), the missing preview configuration, and fields hidden due to missing schema (difficulty, duration, target participant, short description).
3. Files created and modified; dependencies added; draft migrations in `docs/proposed-migrations/`.
4. Test results by type with pass/fail counts; ESLint result; build result if safe.
5. Footer links hidden for missing pages; Programs without a suitable image.
6. Remaining blockers and exact dependencies (including: migrations 0009 to 0012 must be applied by an authorized operator before runtime works; 0012 specifically unapplied).
7. Safety confirmation with every attempt reported transparently: was `bakatkita_dev` accessed; was any DB query executed; was any DB data modified; was any migration created (drafts count) or executed; was any payment provider contacted; was any deployment, commit, or push performed.

Do not overstate completion. Do not claim "no database access" if any attempted build, test, or request triggered a connection.

Proceed directly with implementation. Do not stop after planning. Do not fabricate data or success states. Do not execute migrations. Do not access `bakatkita_dev`. Implement all safe, independent work and report every remaining blocker accurately.