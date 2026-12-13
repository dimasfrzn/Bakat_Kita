# Sprint 5B-H — Owner Decision Proposals

**Ratification status (2026-11-22):** Project Owner approved PO-H01–PO-H10. The approved outcomes are recorded in [Decision Log §J](DECISION_LOG.md) and supersede any conflicting recommendation or approval prompt below. The option analysis and trade-offs are retained as historical rationale. Physical design recommendations remain proposals unless explicitly stated as approved semantics. This document does not authorize implementation. K-41 remains BLOCKED.

### Ratified outcomes — authoritative summary

| ID | DECIDED outcome | Still open |
|---|---|---|
| PO-H01 | Program slug is globally unique, lowercase and URL-safe; editable while Program is DRAFT; immutable after publication. | Alias/redirect policy and exact SQL length/collation. |
| PO-H02 | `title` required, `description` optional; no separate Program publication status; public availability derives from a qualifying PUBLISHED CurriculumVersion. | Physical types, lengths and collation. No category, thumbnail or extra status. |
| PO-H03 | Positive `INT UNSIGNED`, unique per Program; allocate while locking the Program row in a transaction; never reuse; gaps allowed. | Exact implementation and overflow handling. K-06 and K-42 types remain distinct. |
| PO-H04 | Version states are DRAFT/PUBLISHED/ARCHIVED; Version and paired Class publish atomically; prior PUBLISHED Version archives in that transaction; Class status stays separate and old Class is not auto-archived. | Remaining transition graph and technical transaction validation. Publication is blocked by K-41. |
| PO-H05 | Version title snapshot is fixed at publication; Program title remains current catalog title; historical Enrollment uses its Version snapshot. | Physical field and evidence-backed historical values. Never infer from the latest Program title. |
| PO-H06 | Stable `BIGINT UNSIGNED` Lesson ID, Module ownership, positive unique per-Module position; every pilot Lesson is required with explicit requiredness; lifecycle follows Version; K-14 ordering applies; published changes require a new Version. | Content schema and all K-41 criteria/evidence/validator decisions. |
| PO-H07 | LessonResource supports exactly one system-managed File or valid HTTP/HTTPS URL; external links only, no server preview/proxy/fetch; Lesson access rules apply; locked resources are not disclosed; validate File ownership/readiness. | Physical columns/indexes and legacy mappings. |
| PO-H08 | Reaffirm K-13: one unscored plain-text Reflection per Enrollment/Lesson, trimmed configurable 20–2,000 characters, editable after start while ACTIVE, read-only after COMPLETED/ARCHIVED, latest answer active, no revision table, not required for every Lesson. | Physical key, field, type, null/default and timestamp choices. |
| PO-H09 | Stable `BIGINT UNSIGNED` LessonProgress ID, one per Enrollment/Lesson, preserve Enrollment/Class/Version/Module/Lesson ownership; server owns status/timestamps; no `is_locked`, client completion claim, or evidence before K-41; completed remains completed on reopen; reopen only while ACTIVE. | Exact status vocabulary and physical timestamp fields; evidence remains blocked by K-41. |
| PO-H10 | Owner-approved immutable source-ID mapping ledger; quarantine ambiguous/orphan/unproven rows; no heuristic/latest-Version mapping; preserve legacy data; only validated constraint-valid rows may be considered for a separately authorized migration. | Actual source-data preflight and row dispositions; no migration authorization. |

Statements labeled “Exact approval statement” below are historical approval prompts, not pending requests. Decision Log §J is authoritative for current status.

## C1. Program

### PO-H01 — Slug policy

- **Problem / constraints:** Current public learning catalog uses a static slug mapped to CareerPath; `programs` is the canonical physical table. No Program API or Program slug policy exists. Slugs are externally visible identifiers and must not be conflated with Path IDs.
- **Options:** globally unique immutable slug; mutable slug with redirects; slug unique only within a Path.
- **Recommendation:** globally unique lowercase URL slug, normalized on write, immutable once published. A later rename requires explicit alias/redirect policy rather than silently changing identity. Exact SQL collation/key expression requires technical review.
- **Trade-offs:** stable links and global lookup at cost of slug reuse/rename flexibility.
- **Migration:** add a UNIQUE slug only after uniqueness/normalization preflight; map existing static catalog slug explicitly; do not infer IDs.
- **API:** catalog/detail routes resolve Program slug and return stable Program ID plus current published Version; enrollment still takes approved Class identity.
- **Regression:** case/Unicode/punctuation normalization, duplicate slug rejection, slug stability across Version publication, no collision with CareerPath slug.
- **Exact approval statement:** “I approve PO-H01: Program slugs are globally unique, normalized to lowercase URL-safe values, and immutable after publication; any later rename requires an explicit alias/redirect policy.”

### PO-H02 — Program descriptive fields and status

- **Problem / constraints:** Program needs a catalog display contract, but no complete approved field list exists. Version publication controls curriculum availability; a second ambiguous status can conflict with it.
- **Options:** title + description + independent lifecycle enum; title + description + boolean active; derive availability solely from Version; add category/thumbnail/summary now.
- **Recommendation:** minimal `title` required and `description` nullable; do not add an independent Program lifecycle unless the owner needs Program archival distinct from Version archival. Public availability derives from an eligible PUBLISHED Version and publication policy. Image/category fields are out of scope pending product use cases.
- **Trade-offs:** minimal schema avoids two publication truths; it cannot represent a catalog-visible Program with no available Version unless an explicit preview policy is added.
- **Migration:** descriptive names/types, length and nullability must be set only after approval; no `is_active` or lifecycle column added by convention.
- **API:** Program detail can distinguish catalog identity from Version content snapshot.
- **Regression:** draft Program hidden from public catalog, published Program with eligible Version visible, archived Version and replacement behavior.
- **Exact approval statement:** “I approve PO-H02: Program has a required title and optional description; it has no separate active/publication status, and public availability is derived from the approved published-Version policy.”

## C2. CurriculumVersion

### PO-H03 — Version numbering/allocation

- **Problem / constraints:** Candidate key `(program_id,version_no)` exists, but range, gap, concurrency, deletion and reuse behavior are unsettled. This is unrelated to K-06 or K-42 attempt numbering.
- **Options:** sequential increasing integer with gaps; gap reuse; opaque UUID/version label.
- **Recommendation:** positive `INT UNSIGNED` sequence allocated by locking the Program row in the version-creation transaction; never reuse a number and tolerate gaps. Keep a unique `(program_id,version_no)` guard. If an integer width is unsuitable, request technical review before approval.
- **Trade-offs:** simple ordering and auditability; concurrent creation must serialize on Program; deleted/abandoned draft numbers leave gaps.
- **Migration:** existing Version mapping must assign numbers using an owner-approved mapping ledger, not creation timestamps alone.
- **API:** expose immutable version number; create action handles concurrent duplicate/allocation conflict.
- **Regression:** concurrent allocation creates distinct monotonic numbers; rollback doesn't reuse an already committed number; duplicate insert rejected.
- **Exact approval statement:** “I approve PO-H03: Version numbers are positive per-Program integers allocated under a Program-row lock, gaps are allowed, and a used number is never reused.”

### PO-H04 — Version lifecycle and publication

- **Problem / constraints:** K-32 limits one PUBLISHED Version per Program. K-39 limits one Class per Version across every Class status. K-41 blocks publication until criteria and validator are approved/tested. Version and Class status cannot be updated independently into a partially published pair.
- **Options:** DRAFT/PUBLISHED/ARCHIVED; add moderation states; separate Version publication from Class publication.
- **Recommendation:** `DRAFT`, `PUBLISHED`, `ARCHIVED`; explicit service transition graph; publication of Version and its Class is one transaction, with prior published Version archived before new publish if policy permits, while honoring K-32 and K-39. No publish endpoint is enabled before K-41 clearance. Moderation state remains Class-specific if already required; do not duplicate it in Version status without a decision.
- **Trade-offs:** small lifecycle, atomic publication; requires carefully serialized transaction and rollback.
- **Migration:** status enum/check and generated K-32 guard must be tested; legacy Class ownership cannot be guessed; preserve `published_path_key` until handoff.
- **API:** publication service locks Program, verifies pair/moderation/criteria, and commits both state changes atomically.
- **Regression:** valid Draft→Published; invalid transition; one published Version per Program; one Class per Version all statuses; failed publication leaves prior state intact.
- **Exact approval statement:** “I approve PO-H04: CurriculumVersion states are DRAFT, PUBLISHED, and ARCHIVED; publication is an atomic Version/Class transition and remains disabled until K-41 is approved and validated.”

### PO-H05 — Version title snapshot

- **Problem / constraints:** Current approved artifacts say Option B is a recommendation only; historical displays need stable titles but no snapshot column is approved.
- **Options:** current Program title only; immutable title snapshot at publication; both live title and publication snapshot.
- **Recommendation:** preserve the existing Option B recommendation: store an immutable title snapshot on each CurriculumVersion at publication while keeping Program title as the current catalog title. This remains a proposal until approval and does not alter the prior recommendation.
- **Trade-offs:** historical curriculum names remain stable; renaming Program does not rename past curriculum; duplicate display fields require clear API semantics.
- **Migration:** snapshot is populated only from owner-approved source evidence; ambiguous historical titles are not auto-filled from latest Program name.
- **API:** catalog uses current Program title; enrollment and historical views use Version snapshot.
- **Regression:** Program rename does not mutate older Version snapshot; new Version captures approved title; historical Enrollment displays original Version title.
- **Exact approval statement:** “I approve PO-H05: CurriculumVersion stores an immutable title snapshot fixed at publication; Program title remains the current catalog title. Option B remains the recommendation until this approval.”

## C3. Lesson

### PO-H06 — Lesson identity, ordering, content and lifecycle

- **Problem / constraints:** Module owns Lessons (K-39); K-16 orders Modules by `modules.position`; K-14 computes lock state; K-15 derives Module completion. K-41 says required Lessons need structured server-verifiable criteria and blocks publication until their spec/validator is approved. No Lesson content schema is approved.
- **Options:** stable BIGINT ID + unique position; composite `(module_id,position)` identity; store body as text/HTML/JSON; lifecycle Draft/Published/Archived vs inherit Version lifecycle.
- **Recommendation:** stable `BIGINT UNSIGNED` Lesson ID, required Module ID, positive `SMALLINT UNSIGNED` position with UNIQUE `(module_id,position)`; content representation uses typed content blocks only after content authoring decision; Lesson lifecycle is DRAFT/PUBLISHED/ARCHIVED if independent moderation is required, otherwise publication inherits owning Version. Required/optional is per-Lesson owner policy; no default invented. Do not add status or criteria fields yet.
- **Trade-offs:** stable IDs preserve Lesson progress across ordering changes; position changes require reorder transaction; typed content requires renderer/API contract.
- **Migration:** no Lesson rows created from assumed content or current Module completion; future mapping keyed to explicit Lesson source identity.
- **API:** Lesson detail and resource access require authorized Enrollment and server-computed unlock state; locked response discloses permitted title/state only.
- **Regression:** unique order per Module, reordering doesn't change identity/history, locked content/resources not returned, completed Lesson reopens only while Enrollment ACTIVE.
- **Exact approval statement:** “I approve PO-H06: Lessons use stable IDs and positive per-Module positions; each Lesson's requiredness, content type, and lifecycle follow the documented policy I approve here: [owner supplies policy]. K-41 criteria remain a separate approval.”

## C4. LessonResource

### PO-H07 — Resource identity and access policy

- **Problem / constraints:** Legacy Materials use Module ownership and optional File reference. K-38 governs project submissions, not learning resources. No access/rights policy or Program Domain resource contract exists.
- **Options:** File-only; URL-only; File or URL; both; embedded content; public vs enrolled-only access.
- **Recommendation:** stable surrogate ID, Lesson/Module composite owner tuple, positive position unique within Lesson, one explicit resource kind and exactly one valid locator (owned File or normalized HTTP/S URL). Resource visibility is inherited from Lesson/Enrollment unlock; do not expose resources for locked Lessons. File ownership/ready state and rights require server checks. Final kind and rights taxonomy awaits Owner.
- **Trade-offs:** one locator reduces ambiguous rendering; signed URL/access service and licensing metadata require operational design.
- **Migration:** Material/File mapping only by explicit owner-approved source identity; never make missing File references into guessed URLs.
- **API:** return resource records only after Lesson access validation; do not serialize private storage paths.
- **Regression:** reject invalid locator combinations, foreign/unready File, unsafe URL, locked Lesson disclosure; preserve ordering.
- **Exact approval statement:** “I approve PO-H07: LessonResources are ordered typed resources with one locator, inherit Lesson access, and require an owned/ready File or approved HTTP/S URL. The supported resource kinds and rights policy are: [owner supplies list and policy].”

## C5. LessonProgress

### PO-H09 — Progress identity, state and evidence

- **Problem / constraints:** Historical owner tuple is Enrollment/Class/Version/Module/Lesson. K-14 lock is derived; K-15 completion is server-derived; K-41 evidence requirements are unresolved. ModuleProgress COMPLETED cannot be expanded into completed Lessons.
- **Options:** composite PK `(enrollment_id,lesson_id)`; separate surrogate ID plus UNIQUE pair; minimal state/timestamps; structured evidence child table; JSON evidence.
- **Recommendation:** stable surrogate `BIGINT UNSIGNED` ID, UNIQUE `(enrollment_id,lesson_id)`, explicit historical owner tuple and exact composite FKs; state stores only server-derived NOT_STARTED/IN_PROGRESS/COMPLETED if Owner approves these values; timestamps for start/completion; no persisted `is_locked`. Do not store evidence until K-41 identifies a durable audit requirement.
- **Trade-offs:** surrogate simplifies external references; redundant ownership tuple costs indexes but prevents history rebinding. Minimal progress cannot explain criterion-level evidence until a later approved extension.
- **Migration:** create no historical LessonProgress from ModuleProgress alone. Only evidence-backed Lesson-level mapping is acceptable.
- **API:** no client-controlled completion endpoint; server validator owns transition.
- **Regression:** owner and tuple consistency, no latest-Version rebinding, invalid evidence cannot complete, completion service idempotency and K-14 reopen semantics.
- **Exact approval statement:** “I approve PO-H09: LessonProgress uses a stable ID, one row per Enrollment/Lesson, preserves original Class/Version/Module/Lesson ownership, stores server-derived status and timestamps, and does not persist lock state. Evidence fields remain deferred until K-41 specifies them.”

## C6. LessonReflection

### PO-H08 — Reflection storage and physical identity

- **Problem / constraints:** K-13 already fixes one reflection per Enrollment/Lesson, no score, plain text, trimmed 20–2,000 configurable characters, editable only while Enrollment ACTIVE, read-only after COMPLETED/ARCHIVED, no revision-history table, and reflection is not required for every Lesson.
- **Options:** `TEXT` vs `VARCHAR(2000)`; surrogate ID vs composite PK; application-only length vs DB CHECK; retain five owner columns vs reference to LessonProgress.
- **Recommendation:** separate `BIGINT UNSIGNED` ID; required Enrollment/Class/Version/Module/Lesson tuple; UNIQUE `(enrollment_id,lesson_id)` and four exact history FKs; plain text `TEXT` with service trim/count configuration; retain `created_at`,`updated_at`; no revision table and no FK to progress. Database CHECK may enforce broad nonempty/length if compatible, but configured character count is service-enforced and must match K-13.
- **Trade-offs:** TEXT avoids byte-length truncation confusion and supports configured range; app is responsible for enforcing character count and status-based edit restrictions.
- **Migration:** no existing reflection backfill assumed; no reflection default row per Lesson.
- **API:** only Enrollment owner may read/edit; enforce status and body limits in one service.
- **Regression:** 19/20/2,000/2,001 trimmed character boundaries, whitespace-only, unauthorized user, completed/archive read-only, repeated edit updates same row, Module completion does not regress on edits.
- **Exact approval statement:** “I approve PO-H08: LessonReflection uses a surrogate ID, required historical ownership tuple, UNIQUE Enrollment/Lesson pair, plain-text TEXT body with K-13 configured trimmed character validation, and created/updated timestamps; no revision table or progress FK.”

## Approval process

Each statement is independent. An owner response must identify accepted IDs and any changes. An approval cannot close K-41 implicitly unless it explicitly includes the dedicated package's criteria, evidence and validator decisions. After approval, update the Decision Log traceably, then perform technical review and contract completion. No approval is assumed by this document.
