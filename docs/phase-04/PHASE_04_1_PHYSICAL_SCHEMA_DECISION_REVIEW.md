# Phase 04.1 — Physical Schema Decision Review

**Review status:** Design-only; Product Owner approval required for recommended physical choices
**Database target:** MySQL 8.4.3 / InnoDB
**Evidence basis:** Static review of migrations 0001–0010, `bakatkita-db/db/contract/schema-contract.json`, and the Phase 03 FINAL APPROVED validation report. No database command was run for this review.

Decision labels below are intentionally distinct:

- **APPROVED** — explicitly approved by Product Owner in a governing decision.
- **RECOMMENDED** — technical recommendation; not PO-approved.
- **OPEN DECISION** — requires a Product Owner decision.
- **BLOCKED** — must not proceed before a dependency closes.
- **UNKNOWN** — cannot be proven from the static artifacts reviewed.

## 1. Executive Summary

**APPROVED:** Alternative C is the architecture direction: dedicated `lessons`, `lesson_resources`, `lesson_progress`, and `reflections` coexist with legacy `materials` and `material_progress`. Quiz and Project remain Module-level. Each Program Enrollment attempt has its own progress chain; history is not overwritten, moved, or deleted. No automatic Material-to-Lesson mapping is authorized.

The static review confirms that Phase 03 already supplies an exact unique parent key for `modules(id,class_id)`, but it does **not** supply the two exact parent keys needed by the proposed LessonProgress/Reflection tuple:

- `enrollments(id,class_id,curriculum_version_id)` — **absent**. Existing `uq_enrollments_class_program_version` is `(id,class_id,program_id,curriculum_version_id)`; the requested three-column tuple is not a prefix because `program_id` is interposed.
- `classes(id,curriculum_version_id)` — **absent**. Existing `uq_classes_program_version_tuple` is `(id,program_id,curriculum_version_id)`; again, the requested tuple is not a prefix.

Because the target is MySQL 8.4.3, the design must use explicit PK/UNIQUE referenced keys and must not depend on non-unique or partial referenced keys. The recommendation is to add exact redundant unique indexes in a separately approved forward-only Phase 04 schema change. The `id` primary key means duplicate tuples are not expected if existing integrity is sound, but preflight verification is still required before index creation.

LessonProgress can be designed with a complete explicit identity tuple and composite FKs, but its lifecycle/status/completion behavior is **OPEN DECISION** and completion implementation is **BLOCKED** by K-41. Attempt capacity remains unresolved under K-42. No migration plan, code, schema, database, or data was changed.

## 2. Scope and Approval Boundary

This is a physical schema decision review of `docs/phase-04/PHASE_04_1_TECHNICAL_BLUEPRINT.md`. It documents what the current baseline proves and recommends candidate physical constraints for later approval.

This review does not create a migration plan or authorize implementation. It does not revise the Technical Blueprint, the Phase 03 baseline, migrations 0001–0010, schema contract, migration runner/guard, application source, or legacy data. The only file added for this task is this review document.

All proposed entity definitions and names below are **RECOMMENDED** unless explicitly marked **APPROVED** or **OPEN DECISION**. K-41 remains **BLOCKED**; K-42 remains unresolved. Program 01 remains DRAFT at Rp0, with editorial readiness blockers active. No Phase 04 implementation is started.

## 3. References and Baseline

### 3.1 Authoritative project evidence

- `docs/phase-04/PHASE_04_1_TECHNICAL_BLUEPRINT.md` — architecture direction and proposed entity model.
- `docs/phase-04/PHASE_04_1_TECH_DESIGN.md` — approved Stage 1 behavior and retained Program enrollment/progress rules.
- `docs/srs/phase-2-curriculum/DECISION_LOG.md` — PO-H06 through PO-H10, K-41, and K-42.
- `docs/database/PHASE_03_VALIDATION_REPORT.md` — Phase 03 owner closure, migration immutability, baseline counts, test/validator evidence, and trigger audit summary.
- `bakatkita-db/db/migrations/0001`–`0010` — immutable DDL/trigger definitions used as static evidence.
- `bakatkita-db/db/contract/schema-contract.json` — contract snapshot whose declared scope is `current_migrations_0001_0010`, refreshed from isolated MySQL 8.4.3 `INFORMATION_SCHEMA` after migrations 0001–0010.

### 3.2 Locked baseline

**APPROVED:** Phase 03 baseline is 57 tables, 107 foreign keys, 45 composite foreign keys; every FK uses `ON UPDATE RESTRICT` and `ON DELETE RESTRICT`. Migrations 0001–0010, including 0009 and 0010, are immutable. This review does not alter baseline counts or claim current live-database equality.

The contract snapshot and validation report are evidence of the audited scratch baseline. Because no live database inspection was permitted or performed, any claim about current trigger/schema drift outside those artifacts is **UNKNOWN**.

## 4. Physical Schema Decision — Lessons

### 4.1 Recommended physical shape

| Column | Type | Null/default | Decision and rationale |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | NOT NULL; generated identity; no explicit value default | **RECOMMENDED.** Stable identity consistent with PO-H06 and current domain IDs. PK. |
| `module_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **RECOMMENDED.** Lesson belongs to exactly one Module. |
| `class_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **RECOMMENDED.** Store explicitly so Lesson can expose an exact `(id,module_id,class_id)` referenced key and enforce Module/Class identity directly. |
| `position` | `SMALLINT UNSIGNED` | NOT NULL; no default | **APPROVED concept / RECOMMENDED physical form.** Positive, unique order within its Module. |
| `is_required` | `BOOLEAN` (`TINYINT(1)`) | NOT NULL; **no default** | **APPROVED.** Pilot requiredness must be explicit; never infer it from a default. |
| `created_at` | `DATETIME` | NOT NULL; `CURRENT_TIMESTAMP` | **RECOMMENDED.** Consistent with existing table conventions. |
| `updated_at` | `DATETIME` | NOT NULL; `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | **RECOMMENDED.** Exact audit semantics remain subject to implementation review. |
| Content fields | — | — | **OPEN DECISION.** Do not define body/media columns without editorial/content approval. |

### 4.2 Keys and constraints

- **RECOMMENDED PK:** `PRIMARY KEY (id)`.
- **RECOMMENDED unique key:** `UNIQUE (id,module_id,class_id)`; proposed name `uq_lessons_id_module_class`. The `id` PK already makes this tuple logically unique, but the explicit candidate key is needed for a standard composite FK from LessonResource, LessonProgress, and Reflection.
- **RECOMMENDED position key:** `UNIQUE (module_id,position)`; proposed name `uq_lessons_module_position`.
- **RECOMMENDED FK:** `(module_id,class_id) → modules(id,class_id)`; proposed name `fk_lessons_module_class`.
- **RECOMMENDED CHECK:** `position > 0`; proposed name `chk_lessons_position_positive`. Current `SMALLINT UNSIGNED` prevents negative values but still permits zero, so unsignedness alone does not meet the positive-position rule.
- **FK actions:** `ON DELETE RESTRICT ON UPDATE RESTRICT`, aligned with Phase 03.
- **Indexing:** unique keys above support lookup by Module/position and exact FK parent matching. No extra standalone `module_id` index is recommended absent query-plan evidence; the unique `(module_id,position)` begins with `module_id` and can serve that prefix lookup.

### 4.3 Lifecycle and risks

**APPROVED:** Lesson has no separate publication lifecycle; its availability follows the owning CurriculumVersion lifecycle. **OPEN DECISION:** whether Lesson has a draft/review marker for authoring that is not a publication lifecycle, and what content fields it carries. A Lesson FK keeps its Module/Class parent from being deleted or re-keyed; all lifecycle changes that would strand a Lesson must be handled through the parent release workflow, not cascading deletes.

## 5. Physical Schema Decision — Lesson Resources

### 5.1 Recommended physical shape

| Column | Type | Null/default | Decision and rationale |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | NOT NULL; generated identity | **RECOMMENDED.** Stable resource identity. |
| `lesson_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **RECOMMENDED.** Lesson owner. |
| `module_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **RECOMMENDED.** Redundant parent identity to make the composite FK explicit. |
| `class_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **RECOMMENDED.** Redundant parent identity to keep the full Module/Class chain provable. |
| `file_id` | `BIGINT UNSIGNED` | NULL; no default | **RECOMMENDED.** File locator; nullable to allow URL resources. |
| `external_url` | `VARCHAR(2048)` candidate | NULL; no default | **OPEN DECISION** for exact maximum length. One possible physical candidate is 2048 characters, but URL-length policy is not approved; the service must validate length and HTTP/S syntax. |
| `position` | `SMALLINT UNSIGNED` | NOT NULL; no default | **RECOMMENDED.** Positive display order within Lesson. |
| `label` | `VARCHAR(?)` | NULL; no default | **OPEN DECISION.** User-facing label and maximum length need editorial/accessibility decision. |
| `type` | — | — | **RECOMMENDED:** do not persist a separate type until a domain taxonomy is approved. File-vs-URL can be derived from the exclusive locator. If product needs a semantic resource category, it becomes an **OPEN DECISION** and must not duplicate locator state inconsistently. |

The `external_url` candidate length is not a PO decision. No URL is fetched, previewed, or proxied by the server.

### 5.2 Keys and constraints

- **RECOMMENDED PK:** `(id)`.
- **RECOMMENDED referenced key:** `UNIQUE (id,lesson_id,module_id,class_id)` (name `uq_lesson_resources_identity`) only if another entity later needs to reference this complete identity; otherwise do not add it preemptively. A simpler `UNIQUE(id)` PK is sufficient for current relationships.
- **RECOMMENDED ordering key:** `UNIQUE (lesson_id,position)`; name `uq_lesson_resources_lesson_position`.
- **RECOMMENDED Lesson FK:** `(lesson_id,module_id,class_id) → lessons(id,module_id,class_id)`; name `fk_lesson_resources_lesson_identity`.
- **RECOMMENDED File FK:** `file_id → files(id)`; name `fk_lesson_resources_file`; null allowed for URL resources. `files.id` is `BIGINT UNSIGNED` PK.
- **RECOMMENDED locator CHECK:** exactly one locator is present: `(file_id IS NULL) <> (external_url IS NULL)`; name `chk_lesson_resources_one_locator`.
- **RECOMMENDED position CHECK:** `position > 0`; name `chk_lesson_resources_position_positive`.
- **RECOMMENDED URL CHECK:** when `external_url` is non-NULL, require a lowercase-normalized `http://` or `https://` prefix if the stored form is canonicalized. Do not treat this as full URL validation. Exact case normalization and URL parsing are application decisions.
- **FK actions:** RESTRICT / RESTRICT. No cascades.

### 5.3 Ownership, readiness, and entitlement

**Existing-schema fact:** `files` identifies a file, storage key, purpose (including `MATERIAL` and `SUBMISSION`), uploader, original metadata, and size. It does not provide a complete learner-visible readiness/access state that proves a file has passed storage, malware, publication, and entitlement checks.

**OPEN DECISION:** whether new Program resources may reference existing File purpose `MATERIAL` or need a new purpose value. Database FK proves only that the File row exists; it cannot prove that the file is uploaded, safe, correctly owned, or authorized for a learner. The application must enforce the eventual File ownership/readiness contract on every access. The server must not return locked resource URLs/metadata to an unentitled learner. Direct external URLs require server-side scheme/length validation and client-safe rendering, but no server-side fetch/proxy.

## 6. Physical Schema Decision — Lesson Progress

### 6.1 Recommended columns

| Column | Type | Null/default | Decision and rationale |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | NOT NULL; generated identity | **APPROVED concept / RECOMMENDED physical form.** Stable LessonProgress identity. PK. |
| `enrollment_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **APPROVED.** Identifies exactly one Enrollment attempt. |
| `class_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **APPROVED.** Explicit Class identity. |
| `curriculum_version_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **APPROVED.** Explicit CurriculumVersion identity. |
| `module_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **APPROVED.** Identifies the parent Module. |
| `lesson_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **APPROVED.** Identifies the Lesson. |
| `status` | Candidate `VARCHAR`/`ENUM` | NOT NULL; **no default until vocabulary approved** | **OPEN DECISION.** Do not copy `module_progress.status` or `material_progress.status` without PO approval. |
| `started_at` | `DATETIME` | NULL initially; no default | **RECOMMENDED.** Server-written when the approved start transition occurs. |
| `completed_at` | `DATETIME` | NULL initially; no default | **OPEN DECISION** pending K-41 and status semantics. Server-owned if approved. |
| `created_at` | `DATETIME` | NOT NULL; `CURRENT_TIMESTAMP` | **RECOMMENDED.** Row creation audit timestamp, not a completion assertion. |
| `updated_at` | `DATETIME` | NOT NULL; `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | **RECOMMENDED.** Server-managed update audit. |
| Evidence fields | — | — | **BLOCKED** by K-41. Do not add generic evidence JSON or infer criteria. |

No `is_locked` column is proposed. Lock/unlock is derived by the server. No client-supplied status, timestamps, evidence validity, or completion assertion is authoritative.

### 6.2 Keys and constraints

- **RECOMMENDED PK:** `(id)`.
- **APPROVED cardinality:** one progress row per `(enrollment_id,lesson_id)`; implement as `UNIQUE(enrollment_id,lesson_id)`, proposed name `uq_lesson_progress_enrollment_lesson`.
- **RECOMMENDED supporting candidate key:** `UNIQUE(id,enrollment_id,lesson_id)` only if a future child FK needs it; not currently needed.
- **RECOMMENDED composite FKs:** see Sections 8–9. Every identity column is NOT NULL so the MySQL composite-FK NULL escape cannot bypass identity matching.
- **RECOMMENDED timestamp CHECK, after status approval:** constrain completion timestamp consistency with the chosen status. Exact expression is **OPEN DECISION**; do not encode an invented state vocabulary.
- **FK actions:** RESTRICT / RESTRICT, including Enrollment parent. This prevents deletion or identity re-keying from silently deleting historical attempt progress.
- **Indexes:** the unique `(enrollment_id,lesson_id)` supports per-attempt lookup. Composite child FK indexes should be explicit and named if MySQL does not create or reuse an index with the needed leftmost order; avoid redundant indexes after checking the final key list.

### 6.3 State, repeat, and terminal behavior

**APPROVED:** Enrollment defines the attempt boundary; a new Enrollment gets a new progress chain and never reuses old IDs. Historical progress is preserved. **APPROVED by PO-H09:** no client lock assertion; status/timestamps are server-owned; one row per Enrollment/Lesson.

**OPEN DECISION:** status vocabulary, transitions, start/reopen behavior, whether a lesson can be repeated inside one Enrollment, exact timestamp policy, and LessonProgress behavior on COMPLETED/ARCHIVED Enrollment. A destructive reset is inconsistent with the approved history-preservation rule and is not recommended. The approved Stage 1 rule says a completed Lesson remains completed when reopened and re-open is only possible for an ACTIVE Enrollment; the precise LessonProgress mapping to that behavior still needs an approved status model.

**BLOCKED:** no completion transition or completion CHECK may be finalized until K-41 defines evidence and the server validator. Reflection and progress history must not be erased to simulate retry; a distinct Enrollment is the attempt boundary.

## 7. Physical Schema Decision — Reflections

### 7.1 Recommended columns

| Column | Type | Null/default | Decision and rationale |
|---|---|---|---|
| `id` | `BIGINT UNSIGNED` | NOT NULL; generated identity | **RECOMMENDED.** Stable row identity. PK. |
| `enrollment_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **APPROVED.** Enrollment attempt owner. |
| `class_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **RECOMMENDED.** Explicit identity tuple. |
| `curriculum_version_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **RECOMMENDED.** Explicit identity tuple. |
| `module_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **RECOMMENDED.** Lesson's parent Module. |
| `lesson_id` | `BIGINT UNSIGNED` | NOT NULL; no default | **APPROVED.** One Reflection per Enrollment/Lesson. |
| `body` | `TEXT` | NOT NULL; no default | **RECOMMENDED.** Plain text and 2,000 character ceiling fit; reject blank/too-short values. Do not store rendered HTML. |
| `created_at` | `DATETIME` | NOT NULL; `CURRENT_TIMESTAMP` | **RECOMMENDED.** Server timestamp. |
| `updated_at` | `DATETIME` | NOT NULL; `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | **RECOMMENDED.** Server timestamp. |

### 7.2 Keys, validation, and lifecycle

- **RECOMMENDED PK:** `(id)`.
- **APPROVED cardinality/current answer:** `UNIQUE(enrollment_id,lesson_id)`; proposed name `uq_reflections_enrollment_lesson`. Updating this row replaces the current answer. No revision-history table.
- **RECOMMENDED composite FKs:** same identity links as LessonProgress, with RESTRICT/RESTRICT actions.
- **APPROVED policy:** optional, unscored plain text; after Lesson starts, writable while Enrollment is ACTIVE; read-only after Enrollment COMPLETED or ARCHIVED; trimmed minimum 20 and maximum 2,000 configurable characters.
- **RECOMMENDED enforcement split:** a database hard CHECK `CHAR_LENGTH(TRIM(body)) BETWEEN 20 AND 2000` prevents values outside the PO absolute range. The service validates against the active configured cap (between 20 and 2,000) and enforces Lesson-start and Enrollment-state rules. The database cannot read an application configuration value, so a smaller configured maximum cannot be expressed in a static CHECK without a separate database-owned configuration design.
- **OPEN DECISION:** configuration source/owner, whether a configured minimum may vary, and whether a lower hard database ceiling is desirable. The PO-approved absolute bounds remain 20–2,000.
- `TEXT` has a greater storage ceiling than needed; service validation is required to prevent accepting oversized bodies. UTF-8 character count must use character semantics, not bytes.

## 8. Composite Foreign Key Verification

For rows marked **RECOMMENDED**, parent keys must be present as actual PK/UNIQUE indexes before creating a child FK. The proposed Lesson entities do not yet exist, so their keys are design candidates, not verified current keys.

| Entitas | Referenced Entity | Candidate Referenced Key | Candidate FK | Status | Catatan |
|---|---|---|---|---|---|
| Enrollment | Class | Existing `classes(id,program_id,curriculum_version_id)`; `uq_classes_program_version_tuple` | `(class_id,program_id,curriculum_version_id)` | **APPROVED baseline fact** | `fk_enrollments_class_program_version` from 0009. All four columns are `BIGINT UNSIGNED`; child `program_id/curriculum_version_id` are nullable for legacy rows, so this FK does not establish identity for NULL legacy rows. |
| Enrollment | CurriculumVersion | Existing `curriculum_versions(id,program_id)`; `uq_curriculum_versions_id_program` | Existing indirect chain: Enrollment `(class_id,program_id,cv)` → Class `(id,program_id,cv)` → Class `(cv,program_id)` → Version `(id,program_id)` | **APPROVED baseline fact** | No direct Enrollment→Version FK. The existing chain proves the Program Enrollment version where non-NULL. A new direct Enrollment→Version FK is not required for LessonProgress design. |
| Lesson | Module | Existing `modules(id,class_id)`; `uq_modules_1` | Proposed `(module_id,class_id)` | **RECOMMENDED** | Existing parent key is exact, ordered, and both columns are `BIGINT UNSIGNED NOT NULL`. |
| LessonResource | Lesson | Proposed `lessons(id,module_id,class_id)` | `(lesson_id,module_id,class_id)` | **RECOMMENDED / OPEN until Lesson schema approved** | Add exact unique key on Lesson. All child fields NOT NULL. |
| LessonProgress | Enrollment | **Missing** `enrollments(id,class_id,curriculum_version_id)` | `(enrollment_id,class_id,curriculum_version_id)` | **RECOMMENDED forward-only key / OPEN** | Current four-column UQ includes `program_id` between `class_id` and `curriculum_version_id`; it is not an exact or leftmost-prefix match for this three-column FK. |
| LessonProgress | Class | **Missing** `classes(id,curriculum_version_id)` | `(class_id,curriculum_version_id)` | **RECOMMENDED forward-only key / OPEN** | Existing `(id,program_id,curriculum_version_id)` has an intervening column; `UNIQUE(curriculum_version_id)` has only one column and cannot be referenced by this two-column FK. |
| LessonProgress | Module | Existing `modules(id,class_id)`; `uq_modules_1` | `(module_id,class_id)` | **RECOMMENDED** | Exact existing parent UQ. |
| LessonProgress | Lesson | Proposed `lessons(id,module_id,class_id)` | `(lesson_id,module_id,class_id)` | **RECOMMENDED / OPEN until Lesson schema approved** | Exact candidate key required. |
| Reflection | Enrollment | **Missing** `enrollments(id,class_id,curriculum_version_id)` | `(enrollment_id,class_id,curriculum_version_id)` | **RECOMMENDED forward-only key / OPEN** | Same exact-key gap as LessonProgress. |
| Reflection | Class | **Missing** `classes(id,curriculum_version_id)` | `(class_id,curriculum_version_id)` | **RECOMMENDED forward-only key / OPEN** | Same exact-key gap as LessonProgress. |
| Reflection | Module | Existing `modules(id,class_id)`; `uq_modules_1` | `(module_id,class_id)` | **RECOMMENDED** | Exact existing parent UQ. |
| Reflection | Lesson | Proposed `lessons(id,module_id,class_id)` | `(lesson_id,module_id,class_id)` | **RECOMMENDED / OPEN until Lesson schema approved** | Exact candidate key required. |

All proposed FKs should use `ON DELETE RESTRICT ON UPDATE RESTRICT`. Do not add `CASCADE` to progress, Reflection, or resource relationships.

## 9. Parent Candidate Key Verification — Enrollments & Classes

### 9.1 `enrollments(id,class_id,curriculum_version_id)`

**Finding: absent from baseline.** Evidence from migration 0009:

- `uq_enrollments_2 (id,class_id)` originated in migration 0004 and remains in the schema contract.
- `uq_enrollments_class_program_version (id,class_id,program_id,curriculum_version_id)` is created in migration 0009.
- No migration 0001–0010 creates `UNIQUE(id,class_id,curriculum_version_id)`.
- The contract records the same names and ordered columns.

All three proposed child-referenced columns are `BIGINT UNSIGNED`; `enrollments.id` and `class_id` are NOT NULL, while `curriculum_version_id` is nullable to preserve legacy rows. A new non-null LessonProgress/Reflection FK child value can only reference a Program Enrollment with a non-NULL version.

The exact requested 3-column key cannot use `uq_enrollments_class_program_version`: its four-column key has `program_id` in the middle, so `(id,class_id,curriculum_version_id)` is neither the entire referenced key nor its ordered leading prefix. `uq_enrollments_2` only has two columns. Primary key `id` does not itself provide a three-column referenced key.

**RECOMMENDED:** a future forward-only Phase 04 migration adds exact `UNIQUE(id,class_id,curriculum_version_id)` (candidate name `uq_enrollments_id_class_version`) if the approved FK remains three columns. This is logically redundant with `id` PK but physically necessary for a standard exact composite reference in MySQL 8.4.3; do not rely on deprecated/nonstandard references. Because `id` is unique, duplicate tuple values are structurally impossible under the current valid schema, but run a read-only duplicate/null preflight and verify `INFORMATION_SCHEMA` before attempting index creation. Index storage and write overhead are real costs even when duplicate risk is absent.

### 9.2 `classes(id,curriculum_version_id)`

**Finding: absent from baseline.** Evidence from migration 0009:

- `uq_classes_program_version_tuple (id,program_id,curriculum_version_id)`.
- `uq_classes_id_program (id,program_id)`.
- `uq_classes_curriculum_version (curriculum_version_id)`.
- No migration 0001–0010 creates `UNIQUE(id,curriculum_version_id)`.
- The schema contract lists the same unique keys and ordered columns.

Both `classes.id` and `curriculum_version_id` are `BIGINT UNSIGNED`; `id` is NOT NULL and version is NULL for legacy Classes. The proposed exact key is absent. `uq_classes_program_version_tuple` has `program_id` interposed; the single-column unique on `curriculum_version_id` cannot be the two-column referenced key. `id` as PK does not replace the required pair.

**RECOMMENDED:** a future forward-only Phase 04 migration adds exact `UNIQUE(id,curriculum_version_id)` (candidate name `uq_classes_id_curriculum_version`) if the approved FK remains two columns. The index is logically redundant because `id` is a PK but needed for the exact standard composite FK. Since `id` is unique, duplicate tuple values are structurally impossible; nonetheless perform a read-only `GROUP BY id,curriculum_version_id`/NULL and index-state preflight, and account for added index storage/write cost.

### 9.3 Contract, runner, and validation impact

No runner change is proposed. If these candidate keys are approved and later implemented, the then-authorized schema contract would need to record two new UNIQUE indexes and the schema-verification suite must assert exact names, column order, and types. Integrity validation must exercise each new LessonProgress/Reflection FK with positive and negative fixtures. Historical migration checksums remain immutable. This review itself makes none of those changes.

## 10. Trigger Audit — Enrollments & Modules

### 10.1 Migration-defined trigger evidence

Static search of all migrations 0001–0010 finds no trigger definitions in 0001–0008. Migration 0009 defines two triggers, both for `program_reviews`, not for Enrollment or Module. Migration 0010 defines the following relevant triggers:

| Trigger | Table | Timing/event | Migration | Purpose and affected values |
|---|---|---|---|---|
| `trg_enrollments_validate_bi` | `enrollments` | BEFORE INSERT | 0010 | Confirms Class exists; reads/locks Class; enforces legacy NULL identity vs Program Class Program/version match; validates Program price and free/paid payment evidence. Rejects with SQLSTATE `45000` on mismatch. |
| `trg_enrollments_validate_bu` | `enrollments` | BEFORE UPDATE | 0010 | Revalidates Class/Program/version identity; validates price/payment when authorization columns change; unrelated historical update does not reauthorize refunded payment. Reads/locks Class and, when relevant, Program/payment rows. |
| `trg_modules_validate_program_bi` | `modules` | BEFORE INSERT | 0010 | Confirms Class exists and requires `NEW.program_id` NULL-safe-equal to parent Class Program. Reads/locks Class. |
| `trg_modules_validate_program_bu` | `modules` | BEFORE UPDATE | 0010 | Revalidates Module/Class Program ownership. Reads/locks Class. |

The schema contract contains these expected trigger names, tables, timing, events, and statements. `PHASE_03_VALIDATION_REPORT.md` states that the read-only schema verifier matched the complete trigger contract on the audited scratch baseline. This is strong baseline evidence, but is not a fresh `SHOW TRIGGERS` inspection of any current live database.

### 10.2 Effect on new LessonProgress and Reflection writes

- An `INSERT` into `lesson_progress` or `reflections` does **not** invoke a trigger on `enrollments` or `modules`; MySQL triggers are table/event-specific. The new child inserts instead execute FK and CHECK validation.
- Enrollment's BEFORE INSERT trigger runs when the Enrollment is created, before the Stage 1 transaction inserts its progress chain. It does not inspect or create LessonProgress/Reflection rows.
- A later Enrollment UPDATE will invoke its BEFORE UPDATE trigger. New RESTRICT child FKs also prevent deletion or changes that would break their referenced tuple. These are complementary: trigger rules validate Program/payment authority; FKs preserve dependent identity.
- Module BEFORE INSERT/UPDATE triggers validate Class/Program consistency only. Lesson writes do not fire them. A Module update that changes referenced identity is constrained by FK RESTRICT once Lesson exists.
- Neither trigger pair validates Lesson sequence, learner entitlement, progress status, Reflection body, completion evidence, or resource readiness. Those belong to FKs/UNIQUE/CHECK where possible and service authorization/lifecycle validation otherwise.

### 10.3 Trigger recommendation

**RECOMMENDED:** no new triggers for Lesson, LessonResource, LessonProgress, or Reflection in the current design. The required tuple consistency is directly expressible through exact composite unique keys and FKs; simple domain checks belong in CHECK; user/Enrollment authorization, sequence, Reflection editability, and file readiness belong in transactional service logic. A trigger duplicating those rules would add hidden write behavior, lock paths, and test burden without filling a gap that a declarative constraint cannot cover.

**OPEN DECISION:** reconsider a trigger only if an approved invariant cannot be enforced by FK/UNIQUE/CHECK or an atomic service transaction. Any such proposal must name the uncovered invariant and analyze lock order, deadlocks, recursion/side effects, and interaction with the 0010 trigger reads. No trigger is created or changed here.

## 11. Lifecycle and Status Matrix

| Entity | Product/lifecycle status | Existing schema state | Physical decision status |
|---|---|---|---|
| Lesson | **APPROVED:** follows CurriculumVersion lifecycle; no separate publication lifecycle. | Not present in migrations 0001–0010 or contract. | **OPEN DECISION:** authoring fields and any non-publication review metadata. Do not add its own published/archived enum by analogy. |
| LessonResource | **APPROVED:** entitlement-gated; exactly one File or HTTP/S URL; no server proxy/fetch. | Not present. Existing `files` rows have identity/purpose but no complete readiness lifecycle. | **OPEN DECISION:** resource metadata/type and File readiness state. Locator integrity is RECOMMENDED via CHECK. |
| LessonProgress | **APPROVED:** one per Enrollment/Lesson; stable ID; server-owned state/timestamps; full identity tuple; no client lock state. | Not present. | **OPEN DECISION:** vocabulary/transitions/reset/repeat and terminal behavior. **BLOCKED:** completion evidence by K-41. |
| Reflection | **APPROVED:** optional; unscored; writable after start while ACTIVE; read-only after COMPLETED/ARCHIVED; latest answer only. | Not present. | **RECOMMENDED:** plain `TEXT`, one row per Enrollment/Lesson, validated length. Config source is OPEN. |
| Enrollment | **APPROVED product boundary:** each Enrollment is a separate attempt; preserve prior history. | `status ENUM('ACTIVE','COMPLETED','ARCHIVED') NOT NULL DEFAULT 'ACTIVE'`; Program/Class/Version/payment/attempt fields after 0009; 0010 triggers validate Program/payment identity. | Existing baseline fact; no modification proposed. |
| Class | Program Class belongs to a Program and CurriculumVersion; PO requires Lesson to follow version lifecycle. | `status ENUM('DRAFT','PENDING_MODERATION','PUBLISHED','REJECTED','ARCHIVED')`; `program_id` and `curriculum_version_id` nullable for legacy, paired by CHECK. | Existing baseline fact; Class/version unique-key gap documented in Section 9. |
| CurriculumVersion | **APPROVED:** lifecycle parent for Lesson availability. | `status ENUM('DRAFT','PUBLISHED','ARCHIVED') NOT NULL DEFAULT 'DRAFT'`; publish timestamp CHECK; one published version per Program via generated unique key. | Existing baseline fact; no change proposed. |

Lifecycle status and learner progress status are different domains. In particular, Lesson publication is inherited from parent lifecycle; it must not be conflated with LessonProgress state. Enrollment COMPLETED/ARCHIVED handling for LessonProgress reads is **OPEN DECISION**; Reflection's terminal write restriction is already **APPROVED**.

## 12. Legacy Coexistence

**APPROVED:** keep the existing legacy domain and add dedicated Program Lesson entities separately. No automatic mapping or conversion.

| Existing entity | Baseline relationship / consequence |
|---|---|
| `materials` | Module-owned; has `class_id`, nullable `file_id`, `external_url`, ordered `position`; `uq_materials_id_class` and `fk_materials_module_class` bind it to Module/Class. Migration 0009's locator CHECK only rejects both locators being non-NULL; it permits both NULL and is not sufficient for the new exactly-one rule. |
| `material_progress` | PK `(module_progress_id,material_id)` and `module_id` joins ModuleProgress to Material through two composite FKs. Status/evidence changes in 0009 preserve old completed-row meaning. Do not rewrite or reinterpret as LessonProgress. |
| `enrollments.last_accessed_material_id` | Composite FK `(last_accessed_material_id,class_id) → materials(id,class_id)` from migration 0009. This inbound Material dependency must remain intact. |
| `module_progress` | Enrollment/Module progress chain keyed by its own ID and tuple FKs; unique `(enrollment_id,module_id)`. Program Stage 1 provisions fresh rows per new Enrollment. LessonProgress is an additional per-Lesson record, not a replacement. |
| `quizzes` / `quiz_attempts` | Quiz remains Module-level; attempts attach to ModuleProgress with shared Module identity. No Lesson ownership is introduced. |
| `projects` / `project_progress` | Project remains Module-level and tied into ModuleProgress. K-42 attempt-number mismatch remains a separate dependency. |

Material and Lesson may coexist for the same Module during transition. This creates two distinct content/progress sources, so UI/reporting must identify which domain supplied a record. A `material_progress` row must not grant Lesson completion or vice versa. Existing FKs, rows, and Enrollment last-accessed pointer are not removed or changed.

If mapping is separately authorized later, PO-H10 requires an immutable source-ID mapping ledger, quarantine for ambiguous/orphaned rows, and no heuristic matching, auto-selection of newest version, deletion, or overwrite. No backfill is authorized by this review.

## 13. MySQL Compatibility

### 13.1 Referenced keys and composite columns

MySQL 8.4 InnoDB requires indexes for FK checks. The standard design should reference a PRIMARY KEY or UNIQUE key in the same column order and should not rely on non-unique/partial referenced keys. MySQL 8.4 deprecates nonstandard parent keys; the system-variable compatibility mode can allow them with a warning, but the project must not depend on that. MySQL 8.4 release notes say such references are rejected when `restrict_fk_on_non_standard_key` is enabled (the default 8.4 behavior) and are expected to be removed. See [MySQL 8.4 Foreign Key Constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html), [system variable documentation](https://dev.mysql.com/doc/refman/8.4/en/server-system-variables.html), and [MySQL 8.4.0 release notes](https://dev.mysql.com/doc/relnotes/mysql/8.4/en/news-8-4-0.html).

Consequences:

- `uq_modules_1(id,class_id)` is an exact UNIQUE referenced key and is suitable for the proposed Module/Class FKs.
- Existing `uq_enrollments_class_program_version(id,class_id,program_id,curriculum_version_id)` and `uq_classes_program_version_tuple(id,program_id,curriculum_version_id)` do **not** satisfy the proposed smaller keys because the child key omits an interposed column.
- A PK on `id` does not make an arbitrary multi-column FK reference valid; exact UQ candidate keys must be declared.
- New entity parent keys must be UNIQUE and ordered exactly as the FK references them. Supporting indexes on child FK columns must have compatible order.

### 13.2 Types, signedness, checks, and NULL

- Existing referenced IDs and the proposed ID columns are `BIGINT UNSIGNED`; composite columns must match size and signedness exactly. Proposed `position` matches existing Module/Material convention `SMALLINT UNSIGNED` but needs an explicit `> 0` CHECK.
- MySQL 8.4 supports enforced CHECK constraints. A CHECK passes if it evaluates TRUE or UNKNOWN; therefore all locator columns/required operands should be handled with explicit NULL logic. See [MySQL 8.4 CHECK Constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-check-constraints.html).
- UNIQUE indexes permit multiple NULL values. A unique key containing nullable Program identity columns is not a substitute for a required non-NULL child identity rule. New progress/reflection identity columns should all be NOT NULL. See [MySQL 8.4 CREATE INDEX](https://dev.mysql.com/doc/refman/8.4/en/create-index.html).
- A nullable referenced column in an added unique key does not invalidate tuple uniqueness here because the tuple also contains the NOT NULL primary identifier; child identity columns remain NOT NULL and cannot use NULL to skip matching. Still, validate actual constraints on the target server in a future authorized scratch migration exercise.

### 13.3 Redundancy, cascades, names, and dependency graph

- The exact enrollment/class UQs are logically redundant because the first column `id` is already PK, but physically required to avoid nonstandard FK references. They add index storage and write cost. The `uq_modules_1` exact `(id,class_id)` already exists, so adding a duplicate Module key would be redundant.
- No cascade is needed. RESTRICT preserves attempt history and avoids unintended multi-path deletes.
- Keep FK/index/check names explicit and under MySQL's 64-character identifier limits. Candidate names in this document are descriptive and below that limit; names still require final migration collision check.
- Proposed dependency graph is acyclic: `lessons → modules`; `lesson_resources → lessons/files`; `lesson_progress/reflections → enrollments/classes/modules/lessons`. There is no parent back-reference from Module/Enrollment to the new entities. Thus no new FK cycle or multiple cascading path is introduced; all actions are RESTRICT.
- Unique constraint with nullable values is not being used for row cardinality on LessonProgress/Reflection; their per-attempt unique identity columns are non-NULL.

### 13.4 Evidence limitations

Schema contract says MySQL 8.4.3 and states it was refreshed from isolated-schema `INFORMATION_SCHEMA`; Phase 03 report says the full contract verifier matched that audited scratch schema. No DDL compatibility probe or current-database metadata query was run, by design. Exact server configuration (including compatibility system variable value) and any drift from the recorded scratch contract are **UNKNOWN** until a separately authorized read-only preflight. The design does not rely on nonstandard key mode regardless of server setting.

## 14. K-41 and K-42

### K-41 — Completion evidence (**BLOCKED**)

The Decision Log leaves completion evidence/criteria, validator, retry semantics, and aggregation unresolved. Do not define completion states/checks, evidence columns, or success transitions in a migration proposal until PO closes K-41. The schema can reserve server-owned status/timestamps conceptually, but their constraints must wait.

### K-42 — Attempt-number capacity (**OPEN DECISION / implementation dependency**)

Current `project_progress.current_attempt_no`, `project_progress.max_attempts`, and `submissions.attempt_no` use TINYINT family types in the current schema, while K-42 records a BIGINT target and unresolved `max_attempts` NULL/default behavior. This review does not change them. Any use that depends on larger attempt capacity remains blocked on PO closure and an independently approved forward-only schema proposal.

## 15. Open Decisions

| Decision | Status | Required closure |
|---|---|---|
| Add exact Enrollment key `(id,class_id,curriculum_version_id)` | **OPEN DECISION** (RECOMMENDED by this review) | Approve exact unique key to enable standard composite FK. |
| Add exact Class key `(id,curriculum_version_id)` | **OPEN DECISION** (RECOMMENDED by this review) | Approve exact unique key to enable standard composite FK. |
| Lesson content/body fields | **OPEN DECISION** | Editorial and authoring schema. |
| LessonProgress status vocabulary, transitions, reset/repeat, terminal behavior | **OPEN DECISION** | Product lifecycle/state model. |
| Completion evidence, validation, retries, aggregates | **BLOCKED: K-41** | PO decision and server-verifiable contract. |
| LessonResource URL length/normalization and semantic type | **OPEN DECISION** | Resource/editorial policy. |
| File purpose/readiness/ownership contract | **OPEN DECISION** | Storage and learner access lifecycle. |
| Reflection configurable limit owner/source | **OPEN DECISION** | Define config source and effective cap behavior within 20–2000. |
| Reflection body exact database CHECK policy | **RECOMMENDED** | Approve DB hard ceiling plus dynamic application cap. |
| Archived Enrollment content read entitlement | **OPEN DECISION** if not fixed in controlling approved design | Clarify content/resource read access; Reflection remains read-only. |
| K-42 attempt storage and max-attempt policy | **OPEN DECISION** | Resolve BIGINT target, NULL/default semantics, and compatibility. |
| Any legacy Material mapping | **BLOCKED** absent separate authorization | PO-H10 ledger and quarantine design; no heuristics. |
| Status of live DB vs audited scratch contract | **UNKNOWN** | Only a separately authorized read-only preflight can prove current metadata. |

## 16. Risk Register

| Risk | Impact | Mitigation | Status |
|---|---|---|---|
| Missing exact parent UQs | Composite FKs fail or depend on deprecated behavior | Approve exact forward-only UQs; never weaken to nonstandard reference | **OPEN DECISION** |
| Enrollment legacy rows have NULL Program/version fields | New Program progress could be attached to legacy identity if service is careless | NOT NULL child tuple + composite Enrollment/Class FKs; service accepts only authorized Program Enrollment | **RECOMMENDED** |
| LessonProgress lifecycle is invented before K-41 | Incorrect completion or history corruption | Block completion schema semantics until K-41 closes | **BLOCKED** |
| Resource File row exists but file is not ready/owned/authorized | Broken or exposed content | Separate service readiness/ownership check; explicit storage contract | **OPEN DECISION** |
| Existing and new content models coexist | Conflicting progress/reporting semantics | Keep IDs, services, and reports distinct; no auto mapping | **APPROVED guardrail** |
| Index redundancy increases storage/write cost | Additional maintenance overhead | Keep only exact keys required for child FKs; quantify in migration review | **RECOMMENDED** |
| Trigger intent differs from actual live DB | Unobserved behavior | Contract/report support audited scratch only; future approved read-only preflight if needed | **UNKNOWN** |
| Editorial completion inferred from physical schema | Premature Program 01 publication | Keep DRAFT/Rp0 and editorial blockers active | **APPROVED guardrail** |
| Attempt number overflow under current TINYINT fields | Project/submission workflow failure | Resolve K-42 before dependent use | **OPEN DECISION / dependency** |

## 17. Recommended Final Schema Decisions

The following is the recommended package to submit for PO review; **none of the RECOMMENDED items become approved through this document**.

1. **RECOMMENDED:** create Lesson with stable BIGINT UNSIGNED ID, explicit Module and Class, positive per-Module position, and explicit NOT NULL requiredness without a default. Lesson follows CurriculumVersion lifecycle.
2. **RECOMMENDED:** create LessonResource with explicit Lesson/Module/Class tuple, optional File or URL columns constrained to exactly one locator, unique positive position per Lesson, and no persisted semantic `type` until needed. File readiness and URL validation remain service responsibilities.
3. **RECOMMENDED:** create LessonProgress with stable BIGINT UNSIGNED ID and explicit Enrollment/Class/CurriculumVersion/Module/Lesson identity; all identity columns NOT NULL; unique `(enrollment_id,lesson_id)`; no client lock field. Status/timestamps remain open and completion semantics blocked by K-41.
4. **RECOMMENDED:** create Reflection with stable BIGINT UNSIGNED ID, same identity tuple, `body TEXT NOT NULL`, unique `(enrollment_id,lesson_id)`, database absolute 20–2000 trimmed-character check, plus configured application cap.
5. **RECOMMENDED:** add exact unique parent keys `(id,class_id,curriculum_version_id)` on `enrollments` and `(id,curriculum_version_id)` on `classes` in a later, separately approved forward-only migration; do not modify migrations 0001–0010.
6. **RECOMMENDED:** reference exact UQs for Lesson/Module/Class tuples, and use RESTRICT/RESTRICT for every new FK. Keep FK checks declarative; do not add triggers absent a demonstrated invariant that FK/UNIQUE/CHECK and transactional services cannot enforce.
7. **APPROVED guardrails:** retain Material/MaterialProgress, Enrollment last-accessed Material FK, ModuleProgress, Quiz and Project; no automatic mapping; fresh progress chain per Enrollment; preserve all historical rows.

## 18. Approval Checklist

- [ ] Approve or reject exact Enrollment and Class candidate UQs.
- [ ] Approve the Lesson physical columns and any authoring-only metadata.
- [ ] Approve LessonResource URL length/normalization and File readiness/purpose policy.
- [ ] Approve LessonProgress status, timestamps, repeat/reopen, and terminal behavior.
- [ ] Close K-41 before defining completion constraints or evidence fields.
- [ ] Close K-42 before relying on attempt number capacity.
- [ ] Approve Reflection configuration source and physical length/CHECK policy.
- [ ] Confirm archived Enrollment content/resource read entitlement.
- [ ] Confirm no trigger is needed unless a specific constraint gap is demonstrated.
- [ ] Preserve Phase 03 baseline and immutable migrations 0001–0010.
- [ ] Keep Program 01 DRAFT at Rp0 until editorial blockers are resolved.
- [ ] Authorize any future migration and implementation in a separate scope.

## 19. Conclusion

**APPROVED architecture direction:** dedicated Program learning entities coexist with the legacy Material model; Quiz and Project remain Module-level; Enrollment remains the attempt boundary and history remains immutable.

**Key physical finding:** baseline migrations/schema contract do not contain the exact `enrollments(id,class_id,curriculum_version_id)` or `classes(id,curriculum_version_id)` unique keys required by the proposed three- and two-column composite FKs. Adding those exact keys is a **RECOMMENDED**, separately approved forward-only Phase 04 schema change. Existing `modules(id,class_id)` is already suitable. Proposed Lesson/Resource/Progress/Reflection keys remain candidates until their tables are designed and approved.

Migration 0010's Enrollment and Module BEFORE INSERT/UPDATE triggers validate parent ownership/payment rules. They do not fire on LessonProgress/Reflection inserts and do not replace the proposed composite FKs or application lifecycle checks. No new trigger is recommended at this stage.

K-41 remains **BLOCKED**; K-42 remains unresolved. No migration plan is created. No source code, migration, schema contract, database, data, or existing document was changed. Product Owner review is required before any physical schema implementation.
