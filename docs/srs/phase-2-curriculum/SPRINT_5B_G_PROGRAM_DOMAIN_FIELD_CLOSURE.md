# Sprint 5B-G — Program Domain Field Closure

**Purpose:** consolidate only approved decisions and explicit prior design candidates for the seven new tables. It is a field-level closure audit, not an executable DDL contract. `PROGRAM_DOMAIN_PHYSICAL_DATA_DICTIONARY.md` remains the column-level legacy inventory; its existing 0001–0008 entries are not rewritten here.

## Status meanings

`DECIDED` means a Decision Log rule fixes the semantic value. `APPROVED DESIGN` means the physical shape was explicitly selected in Sprint 5A/B design but is still not installed. `CANDIDATE` means an exact proposed shape exists but needs final technical closure. `PENDING OWNER DECISION` means product semantics are open. `PENDING TECHNICAL REVIEW` means type/key/constraint details are open. `BLOCKED BY K-41` means publication/lesson-completion-dependent fields cannot be finalized.

Unless stated otherwise, unsignedness, defaults, SQL collation, timestamp policy, and physical key names are pending where no source fixes them. No missing field is inferred from an entity name.

## Field-by-field closure

### `programs`

| Column | Purpose / type / nullability / default / generated | Key / index / FK | Status and source |
|---|---|---|---|
| `id` | Program identity; candidate `BIGINT UNSIGNED`, NOT NULL, no default, not generated | Candidate PK | CANDIDATE — Sprint 5A final design § physical entities. Exact target definition awaits DDL review. |
| `career_path_id` | Required CareerPath owner; candidate `BIGINT UNSIGNED NOT NULL`, no default | FK to `career_paths(id)`; candidate UNIQUE `(id,career_path_id)` as composite parent key | APPROVED DESIGN — K-39 ownership separation and Sprint 5A/B1. Type equality and exact constraint are not MySQL verified. |
| `slug` | Stable catalog identifier proposed; exact type, collation, normalization, nullability/default are not fixed | UNIQUE slug proposed; index name/order pending | PENDING OWNER DECISION / PENDING TECHNICAL REVIEW — Sprint 5A says slug is required but exact physical policy is open. |
| `title` / description / status / timestamps | No complete approved physical field list or type/default set | None final | PENDING OWNER DECISION. Title snapshot Option B remains recommendation only. |

### `program_skills`

| Column | Purpose / type / nullability / default / generated | Key / index / FK | Status and source |
|---|---|---|---|
| `program_id` | Program association; candidate `BIGINT UNSIGNED NOT NULL`, no default | Candidate PK/UNIQUE `(program_id,skill_id)`; FK first tuple element to Program composite key | CANDIDATE — Sprint 5A/B1. |
| `career_path_id` | Path scope shared with Program and PathSkill; candidate `BIGINT UNSIGNED NOT NULL` | FK tuple `(program_id,career_path_id)` to `programs(id,career_path_id)`; another FK prefix/order `(career_path_id,skill_id)` to `path_skills` | APPROVED DESIGN for separation/meaning; physical type and tuple need verification. |
| `skill_id` | Skill association; candidate `BIGINT UNSIGNED NOT NULL` | Candidate UNIQUE `(program_id,skill_id)` and PathSkill FK | CANDIDATE. ProgramSkill does not replace PathSkill assessment prerequisites. |
| association timestamps or extra attributes | No approved fields | None | PENDING TECHNICAL REVIEW; do not add by convention. |

### `curriculum_versions`

| Column | Purpose / type / nullability / default / generated | Key / index / FK | Status and source |
|---|---|---|---|
| `id` | Version identity; candidate `BIGINT UNSIGNED NOT NULL`, no default | PK | CANDIDATE — Sprint 5A/B1. |
| `program_id`, `career_path_id` | Required owner tuple; candidate `BIGINT UNSIGNED NOT NULL` each | UNIQUE `(id,career_path_id)` and candidate `(id,program_id,career_path_id)` if a retained child FK needs it; FK `(program_id,career_path_id)` to Program; independent Path FK to `career_paths(id)` | APPROVED DESIGN ownership relationship; exact parent candidate keys and redundant independent FK policy remain technical review. |
| `version_no` | Version ordinal; type, range and sequence allocation not fixed | UNIQUE `(program_id,version_no)` proposed | PENDING TECHNICAL REVIEW. |
| `status` | Publication lifecycle; exact enum/vocabulary/transitions not fully closed | K-32 generated guard depends on exact PUBLISHED value | PENDING OWNER DECISION / TECHNICAL REVIEW; publication additionally BLOCKED BY K-41. |
| `published_program_id` | K-32 guard candidate: nullable generated `BIGINT UNSIGNED`, STORED, `IF(status='PUBLISHED',program_id,NULL)` | UNIQUE on generated column | DECIDED invariant / CANDIDATE exact physical implementation; Sprint 5A and target contract. MySQL implementation remains unverified. |
| title/name snapshot, description, timestamps, actor fields | Product title snapshot Option B is recommendation only; physical names/types/defaults are unresolved | None final | PENDING OWNER DECISION; do not change recommendation into schema. |

### `lessons`

| Column | Purpose / type / nullability / default / generated | Key / index / FK | Status and source |
|---|---|---|---|
| `id` | Lesson identity; candidate `BIGINT UNSIGNED NOT NULL`, no default | PK | CANDIDATE — Sprint 5A/B1. |
| `module_id` | Owning Module; candidate `BIGINT UNSIGNED NOT NULL` | FK to Module; UNIQUE `(id,module_id)` proposed for historical composite edges | APPROVED DESIGN relationship; final physical type/key pending review. |
| `position` | Ordering inside Module; candidate unsigned ordinal, NOT NULL, no default | UNIQUE `(module_id,position)` proposed; supports leading Module FK index | CANDIDATE — Program order follows modules.position under K-16; exact Lesson position width/range pending. |
| title/content/body/status/requiredness/criteria/evidence fields | Not defined as a complete physical set | No final constraints | Requiredness, criteria vocabulary, evidence and validator are **BLOCKED BY K-41**. Content and lifecycle details remain PENDING OWNER DECISION. Do not add `is_required`, a criteria JSON field, or a status column by inference. |

### `lesson_resources`

| Column | Purpose / type / nullability / default / generated | Key / index / FK | Status and source |
|---|---|---|---|
| resource identity (`id` or composite key) | Identity strategy is not approved | No final PK | PENDING TECHNICAL REVIEW. |
| `lesson_id`, `module_id` | Candidate ownership tuple; candidate unsigned BIGINT values and required for new rows | FK `(lesson_id,module_id)` to `lessons(id,module_id)`; child support index exact order | APPROVED DESIGN relationship in Sprint 5A/B1; field identity/types/nullability require closure. |
| file/link/type/rights/access/position metadata | File vs URL relationship, resource kind, visibility, access and rights are open | No final keys/checks | PENDING OWNER DECISION / PENDING TECHNICAL REVIEW. K-38 submission file/link rules do not authorize reuse as LessonResource policy. |

### `lesson_progress`

| Column | Purpose / type / nullability / default / generated | Key / index / FK | Status and source |
|---|---|---|---|
| progress identity (`id` or composite key) | Identity strategy is not approved | No final PK | PENDING TECHNICAL REVIEW. |
| `enrollment_id`, `class_id`, `curriculum_version_id`, `module_id`, `lesson_id` | Preserve original learner ownership chain; candidate unsigned BIGINT tuple columns, required for new mapped rows | UNIQUE `(enrollment_id,lesson_id)` proposed; four composite edges to Enrollment/Class, Class/Version, Module/Version, Lesson/Module | APPROVED DESIGN historical tuple intent — K-39, K-14 and Sprint 5A/B1. Exact redundant candidate parent keys, types, and nullable legacy expansion remain technical review. |
| status/timestamps/evidence fields | Status vocabulary, completed timestamp and any validator evidence depend on K-41 | No final CHECK | Status and evidence are **BLOCKED BY K-41**; no persistent `is_locked` field under K-14. |

### `lesson_reflections`

| Column | Purpose / type / nullability / default / generated | Key / index / FK | Status and source |
|---|---|---|---|
| reflection identity (`id` or composite key) | Identity strategy is not approved | No final PK | PENDING TECHNICAL REVIEW. |
| `enrollment_id`, `class_id`, `curriculum_version_id`, `module_id`, `lesson_id` | Preserve original Enrollment/Class/Version/Module/Lesson provenance; candidate unsigned BIGINT, required for new rows | UNIQUE `(enrollment_id,lesson_id)`; same four composite ownership edges as LessonProgress; no FK to progress | APPROVED DESIGN relationship — K-13 and Sprint 5A/B1. Exact key/type/nullability needs review. |
| body | Plain-text response, trimmed 20–2,000 characters using configuration, no score | No score/index requirement approved | DECIDED semantics K-13; column name, SQL type, charset, nullability/default and physical length enforcement remain PENDING TECHNICAL REVIEW. Do not use HTML semantics. |
| `created_at`, `updated_at` | K-13 permits timestamps and no revision table | No other history table | DECIDED conceptual history limitation; exact SQL types/default/on-update behavior pending. |
| edit state / required flag | Editable only while Enrollment ACTIVE; read-only after COMPLETED/ARCHIVED; not every Lesson requires reflection | Service lifecycle check | DECIDED semantics K-13; service-enforced, not fully represented as a physical constraint. |

## Cross-cutting decisions that constrain fields

- K-14: do not persist `is_locked`; server computes unlock state from prior Lesson completion. Locked START yields 409 and locked content/resources stay concealed. Completed Lessons may reopen while Enrollment remains ACTIVE.
- K-15: Module completion is server-derived from all required Lessons and mandatory evaluations, with a single server decision function; no client completion endpoint.
- K-16: Program roadmap order is `modules.position`, independent of Skill Gap ordering. Legacy Path roadmap behavior remains unchanged.
- K-17: a Lesson knowledge check is an unscored reflection; scored Quiz stays Module-level.
- K-32 (one published Version per Program) and K-39 (one Class per Version across all statuses) are separate guards.
- K-41: publication stays disabled pending Lesson requiredness, criteria/evidence specification and approved, tested server validator. No criteria or completion field is authorized here.
- K-42's Final Project attempt counters remain `BIGINT UNSIGNED`; they are not K-06 Enrollment attempt numbers.

## Closure result

No one of the seven tables has a complete approved physical field specification. Identity/ownership tuples and several invariants are designed; names, types, nullability, defaults, policy fields, and exact key sets remain partly unresolved. Accordingly `target-schema-contract.json` must remain `catalog_complete: false`; Sprint 5B-G does not add speculative table DDL or promote candidates to approved schema.
