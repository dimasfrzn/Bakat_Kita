# Sprint 5B-H — Program Domain Schema Closure

**Classification:** DESIGNED WITH OPEN ITEMS; not an executable contract. This report consolidates approved semantics and candidates from Sprint 5A–G. Existing source types/constraints come from `bakatkita-db/db/migrations/0001–0008`; no new type is called approved without an explicit decision.

## Physical conventions supported by evidence

- Existing parent identity columns referenced by the new domain are `BIGINT UNSIGNED` (CareerPath, PathSkill, Class, Module, Enrollment, Skill, File). New child FK components must match those exact types and signedness. New table PK widths are not globally approved; the proposals recommend matching referenced parents.
- Legacy migration timestamp convention is `DATETIME`; several mutable tables use `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`, while event rows use `CURRENT_TIMESTAMP`. This does not automatically authorize the same behavior for immutable Version/Reflection events. Store timestamps under approved UTC service policy; do not infer defaults.
- Existing FK actions use RESTRICT/RESTRICT. The target design proposes the same for new ownership FKs.
- No generated column is approved for new tables except the K-32 design candidate `curriculum_versions.published_program_id`. K-32 invariant is decided; exact DDL/storage/type remains not MySQL-verified.
- Composite-FK child NULL can bypass tuple validation. For transitional Class/Module ownership, CHECKs cover presence; service checks state eligibility and publication. These are separate enforcement layers.

## Status terms

`DECIDED` = semantic rule fixed by Decision Log; `APPROVED DESIGN` = target relationship explicitly approved in prior architecture but not installed; `CANDIDATE` = proposal only; `PENDING OWNER DECISION` = product policy unresolved; `PENDING TECHNICAL REVIEW` = physical details unresolved; `BLOCKED BY K-41` = publication/completion criteria dependent.

## Seven-table field specifications

### 1. `programs`

| Column | Type / signedness | Null/default/generated | Keys / relationship | Status |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` candidate | NOT NULL; no default; ordinary | PK candidate | CANDIDATE; exact ID strategy needs review. |
| `career_path_id` | Must match legacy `career_paths.id BIGINT UNSIGNED` | NOT NULL; no default | FK `(career_path_id)` → `career_paths(id)`; candidate UNIQUE `(id,career_path_id)` parent key; child `(career_path_id)` support | APPROVED DESIGN relationship; exact named key/type catalog pending technical review. CareerPath and Program remain different entities. |
| `slug` | Type/collation/length not settled | Requiredness and default not settled | Global unique candidate; no generated expression approved | PENDING OWNER DECISION; public catalog currently uses separate static/path slug mapping. |
| `title`, `description` | No approved types | Null/default unresolved | None approved | PENDING OWNER DECISION; no title snapshot change made. |
| independent lifecycle/status | No approved type/vocabulary | N/A | No check/generated key approved | PENDING OWNER DECISION; public availability may derive from Version. |
| timestamps | No approved column names/types/defaults | N/A | No index proposed | PENDING TECHNICAL REVIEW. |

### 2. `program_skills`

| Column | Type / signedness | Null/default/generated | Keys / relationship | Status |
|---|---|---|---|---|
| `program_id` | Match Program ID candidate (`BIGINT UNSIGNED`) | NOT NULL candidate; no default | Association PK/unique candidate tuple with `skill_id`; FK pair with Path | CANDIDATE. |
| `career_path_id` | Must match CareerPath ID (`BIGINT UNSIGNED`) | NOT NULL candidate; no default | `(program_id,career_path_id)` → `programs(id,career_path_id)`; `(career_path_id,skill_id)` → `path_skills(career_path_id,skill_id)` | APPROVED DESIGN association intent; exact keys pending. |
| `skill_id` | Must match `skills.id` (`BIGINT UNSIGNED`) | NOT NULL candidate; no default | PathSkill parent tuple | CANDIDATE. |
| association PK | N/A | N/A | Proposed PK `(program_id,skill_id)`; this also supplies an index prefix for Program-only access, not the ordered PathSkill tuple | CANDIDATE; verify no duplicate/alternate index is needed after both FK tuples close. |
| extra fields/timestamps | Not specified | Not specified | None | PENDING; ProgramSkill does not replace PathSkill assessment prerequisites. |

### 3. `curriculum_versions`

| Column | Type / signedness | Null/default/generated | Keys / relationship | Status |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` candidate | NOT NULL; no default | PK candidate | CANDIDATE. |
| `program_id`, `career_path_id` | Match Program/CareerPath IDs (`BIGINT UNSIGNED`) | Both NOT NULL candidate; no default | FK `(program_id,career_path_id)` → Program candidate UNIQUE `(id,career_path_id)`; independent `career_path_id` → CareerPath PK | APPROVED DESIGN relationship; parent keys and whether to retain independent Path edge need technical closure. |
| `version_no` | Candidate positive `INT UNSIGNED` per PO proposal | NOT NULL proposed; no default | UNIQUE `(program_id,version_no)` candidate | PENDING OWNER DECISION; allocation serialization and no-reuse behavior open. |
| `status` | Candidate ENUM only after owner selects vocabulary | NOT NULL candidate; DRAFT default not approved | CHECK/transition service not finalized | PENDING OWNER DECISION; K-32 depends on exact `PUBLISHED` value. |
| `published_program_id` | Candidate `BIGINT UNSIGNED` | Nullable STORED generated; no default | `IF(status='PUBLISHED',program_id,NULL)`; UNIQUE generated key | K-32 invariant DECIDED; exact physical design CANDIDATE; generated type, expression, named key and MySQL behavior need validation. |
| title snapshot / description / lifecycle actor fields | Types and semantics not approved | N/A | None | PENDING OWNER DECISION. Option B remains a recommendation only. |
| timestamps | No per-entity convention approved | N/A | None | PENDING TECHNICAL REVIEW; distinguish draft edit time from immutable publication time. |

### 4. `lessons`

| Column | Type / signedness | Null/default/generated | Keys / relationship | Status |
|---|---|---|---|---|
| `id` | `BIGINT UNSIGNED` candidate | NOT NULL; no default | PK candidate | CANDIDATE. |
| `module_id` | Match `modules.id BIGINT UNSIGNED` | NOT NULL; no default candidate | FK to Module PK; candidate UNIQUE `(id,module_id)` parent key | APPROVED DESIGN relationship; exact key name/index pending. |
| `position` | Candidate `SMALLINT UNSIGNED` following existing Module position, but range has no approval | NOT NULL proposed; no default | UNIQUE `(module_id,position)` supports Module FK prefix and order | CANDIDATE; validate maximum count and reorder behavior before adopting width. |
| title/content/content representation | Types, body encoding and lengths not fixed | Null/default unresolved | None | PENDING OWNER DECISION; do not infer HTML/JSON/text representation from source content examples. |
| requiredness | Boolean-like field proposed by K-41 discussion; no approved default | Must be explicit to publication gate if approved | CHECK may require explicit value; service eligibility | BLOCKED BY K-41 / PENDING OWNER DECISION. |
| criteria/evidence/status | No approved vocabulary or schema | No generated/check rule approved | No criteria FK/child table approved | BLOCKED BY K-41. Do not invent columns or criteria. |
| timestamps | No exact timestamp policy | N/A | None | PENDING TECHNICAL REVIEW. |

### 5. `lesson_resources`

| Column | Type / signedness | Null/default/generated | Keys / relationship | Status |
|---|---|---|---|---|
| `id` | Candidate `BIGINT UNSIGNED` | NOT NULL proposed | PK candidate | PENDING OWNER DECISION on identity, then technical review. |
| `lesson_id`, `module_id` | Match Lesson/Module BIGINT UNSIGNED | Both NOT NULL for new rows proposed | `(lesson_id,module_id)` → Lesson `(id,module_id)`; ordered child support | APPROVED DESIGN relationship; exact fields/key closure pending. |
| `position` | Candidate positive `SMALLINT UNSIGNED` | NOT NULL proposed | UNIQUE `(lesson_id,position)` candidate; ownership FK order `(lesson_id,module_id)` needs its own index unless one key has that leading order | PENDING OWNER/TECHNICAL DECISION; avoid duplicate indexes after exact key order selected. |
| resource kind/`file_id`/URL/visibility/rights | `file_id` if chosen must match File PK; locator SQL types unresolved | Nullable combination depends on approved kind rule | Optional File FK RESTRICT; checks enforce selected one-of-locator rule only after policy approval | PENDING OWNER DECISION. K-38 applies to submissions, not automatically to resources. |
| timestamps | Not approved | N/A | None | PENDING TECHNICAL REVIEW. |

### 6. `lesson_progress`

| Column | Type / signedness | Null/default/generated | Keys / relationship | Status |
|---|---|---|---|---|
| `id` | Candidate `BIGINT UNSIGNED` | NOT NULL proposed | PK candidate | PENDING TECHNICAL REVIEW; identity strategy not decided. |
| `enrollment_id`, `class_id`, `curriculum_version_id`, `module_id`, `lesson_id` | Match each legacy/new parent ID, expected BIGINT UNSIGNED | All required for new mapped rows; any legacy expand nullability needs explicit transition | Four ordered FKs: `(enrollment_id,class_id)`→Enrollment `(id,class_id)`; `(class_id,curriculum_version_id)`→Class `(id,curriculum_version_id)`; `(module_id,curriculum_version_id)`→Module `(id,curriculum_version_id)`; `(lesson_id,module_id)`→Lesson `(id,module_id)` | APPROVED DESIGN historical tuple intent; three new parent composite UNIQUE keys must be closed. Each child tuple needs exact ordered support index. |
| unique enrollment/lesson guard | N/A | N/A | UNIQUE `(enrollment_id,lesson_id)` proposed | CANDIDATE; separate from tuple FKs. |
| `status` | Candidate state vocabulary not approved | NOT NULL/default unresolved | CHECK/transition service not finalized | BLOCKED BY K-41 for completion semantics; service owns transitions. |
| started/completed timestamps | Candidate DATETIME | Nullability/default unresolved | None | PENDING TECHNICAL REVIEW; UTC service writer policy. |
| evidence / lock columns | No evidence schema approved; `is_locked` expressly not persisted | No evidence null/default | None | Evidence BLOCKED BY K-41; K-14 lock is DECIDED computed server-side. |

### 7. `lesson_reflections`

| Column | Type / signedness | Null/default/generated | Keys / relationship | Status |
|---|---|---|---|---|
| `id` | Candidate `BIGINT UNSIGNED` | NOT NULL proposed | PK candidate | PENDING OWNER/TECHNICAL DECISION. |
| `enrollment_id`, `class_id`, `curriculum_version_id`, `module_id`, `lesson_id` | Match corresponding BIGINT UNSIGNED parent IDs | Required for new reflection rows proposed | Same four ordered history FKs as LessonProgress; separate ordered support index for each | K-13 semantics and historical owner intent DECIDED/APPROVED DESIGN; exact parent keys and physical definitions pending. No FK to progress. |
| `body` | K-13 says plain text; candidate `TEXT` | Requiredness/default not expressly physical-approved | UNIQUE Enrollment/Lesson ensures one current answer | K-13 DECIDED semantics; column name/type/charset/collation pending technical review. Service trims/config-validates 20–2,000 characters; do not assume SQL byte length equals character policy. |
| `created_at`, `updated_at` | Candidate DATETIME per legacy convention | Defaults/on-update semantics not fixed | None | K-13 allows timestamps and forbids revision-history table for pilot; physical timestamp policy pending. |
| score/revision/required flag | No score and no revision table; reflection not required for every Lesson | Not applicable | None | K-13 DECIDED; do not add. |

## Closure gaps and release boundary

- **READY FOR TECHNICAL REVIEW after owner approval:** confirm types against actual parent migration definitions, exact candidate keys/indexes, timestamp behavior, CHECK expressions and naming.
- **PENDING OWNER DECISION:** Program catalog semantics; Version lifecycle/numbering/snapshot; Lesson requiredness/content/lifecycle; LessonResource taxonomy/rights; exact progress/reflection physical identity and policies.
- **BLOCKED BY K-41:** criteria/evidence columns, publication validator and completion rules. Keep publication disabled.
- **NOT VERIFIED:** MySQL 8.4.3 parser/enforcement, generated-column uniqueness behavior, lock/concurrency behavior, actual indexes and existing row compatibility. H did not access a database.

The target contract remains `catalog_complete: false`. No field is promoted, no migration is authored or run, and the canonical `programs` table decision, K-32/K-39 separation, K-06/K-09 rules and K-42 BIGINT attempt rules are preserved.

## Owner ratification reconciliation — 2026-11-22

PO-H01–PO-H10 are DECIDED in [Decision Log §J](DECISION_LOG.md). The semantic consequences below supersede older `PENDING OWNER DECISION` labels in this historical closure; they do not fill in unstated DDL. Physical types, field names, nullability/defaults, candidate keys, checks, and indexes stay PENDING TECHNICAL REVIEW unless expressly identified as a semantic type decision.

| Area | Ratified semantics | Physical / operational status |
|---|---|---|
| Program | Global lowercase URL-safe slug, editable only while DRAFT and immutable after publication; required title, optional description; no Program status; catalog availability derives from qualifying PUBLISHED Version. | Slug length/collation/key definition and title/description types remain open. No category, thumbnail, alias or status is added. |
| CurriculumVersion | Positive `INT UNSIGNED` number unique per Program; Program-row lock in allocation transaction; no reuse, gaps allowed. DRAFT/PUBLISHED/ARCHIVED; Version/Class publish atomically; previous Version archived in same transaction; Class status separate and old Class not auto-archived. Publication title snapshot is immutable; current Program title remains catalog title. | Exact fields, status constraint, transition graph and transactional implementation remain for technical review. Historical snapshots require source evidence. K-32 and K-39 remain separate. |
| Lesson | Stable `BIGINT UNSIGNED` ID, Module-owned, positive unique position per Module; all pilot Lessons required and requiredness explicit; lifecycle follows Version; K-14 sequence applies; published edits require a new Version. | Content representation remains unspecified. K-41 criteria/evidence/validator remain BLOCKED; no Lesson content or criteria are invented. |
| LessonResource | Exactly one system-managed File or valid HTTP/HTTPS locator; external link only, no server preview/proxy/fetch; authorization follows Lesson and locked resources are hidden; File ownership/readiness checked. | Exact resource ID/position/locator fields, keys and checks remain for technical review; historical mappings require evidence. |
| LessonProgress | Stable `BIGINT UNSIGNED` ID; one per Enrollment/Lesson; preserve full Enrollment/Class/Version/Module/Lesson tuple; server owns status/timestamps; no persisted lock or client completion claim; no evidence until K-41; completed remains completed on reopen; reopen only while ACTIVE. | Exact status vocabulary, timestamps, indexes and FKs need technical closure; completion implementation is K-41 BLOCKED. |
| LessonReflection | K-13 reaffirmed: one unscored plain-text response per Enrollment/Lesson, configurable trimmed 20–2,000 characters, K-13 access/edit rules, latest answer active, no revision table, not required for each Lesson. | Physical ID/body type/column names/nullability/timestamps and FK details remain open; no surrogate ID or TEXT type is owner-approved. |
| Legacy mapping | Immutable owner-approved source-ID ledger, quarantine ambiguous/orphan/unproven rows, no heuristic/latest-Version choice, preserve legacy data. | Policy DECIDED; row-level mapping and source-data preflight PENDING. No backfill or migration is authorized. |

PO-H06 requiredness does not close K-41. The target contract remains `catalog_complete: false`, implementation is PENDING, and MySQL behavior is NOT VERIFIED.
