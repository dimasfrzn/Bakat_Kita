# Sprint 5B-H — FK, Index and Mapping Closure

**Status:** design inventory complete to the evidence available; physical MySQL closure NOT VERIFIED. This updates neither Migration 0001–0008 nor the Sprint 5B-G historical reports.

## FK status register

| Relationship / ordered tuple | Parent candidate key | Child support / nullability | Classification |
|---|---|---|---|
| `programs(career_path_id)` → `career_paths(id)` | Existing PK `(id)` | `(career_path_id)`; required | READY FOR TECHNICAL REVIEW; Program column type and other Program fields still pending. NOT VERIFIED AGAINST MYSQL. |
| `program_skills(program_id,career_path_id)` → `programs(id,career_path_id)` | Candidate UNIQUE `(id,career_path_id)` | Same tuple, both required | BLOCKED BY INCOMPLETE FIELD SPECIFICATION; parent Program candidate key is not installed. |
| `program_skills(career_path_id,skill_id)` → `path_skills(career_path_id,skill_id)` | Existing PathSkill PK | Same order, both required | READY FOR TECHNICAL REVIEW once association type/key selected; ProgramSkill field spec is incomplete. |
| `curriculum_versions(program_id,career_path_id)` → `programs(id,career_path_id)` | Candidate Program UNIQUE | Same tuple, both required | BLOCKED BY INCOMPLETE FIELD SPECIFICATION. |
| `curriculum_versions(career_path_id)` → `career_paths(id)` | Existing CareerPath PK | Explicit `(career_path_id)`; required | READY FOR TECHNICAL REVIEW; retain only if independent Version/Path relationship is kept in final contract. |
| `classes(curriculum_version_id,career_path_id)` → `curriculum_versions(id,career_path_id)` | Candidate Version UNIQUE | Same tuple; nullable only for legacy expansion | BLOCKED BY INCOMPLETE FIELD SPECIFICATION. NULL tuple bypass and Class migration eligibility need CHECK/service policy. |
| `modules(curriculum_version_id,career_path_id)` → `curriculum_versions(id,career_path_id)` | Candidate Version UNIQUE | Same tuple; Version nullable only for allowed legacy state | BLOCKED BY INCOMPLETE FIELD SPECIFICATION. Existing Class/Path tuple also remains. |
| `modules(class_id,curriculum_version_id,career_path_id)` → `classes(id,curriculum_version_id,career_path_id)` (if retained) | Candidate Class triple UNIQUE | Same tuple; transition nullability follows approved Module state | PENDING OWNER/TECHNICAL DESIGN; exact tuple adds redundant enforcement but supports Class/Version/Path matching. Do not include unless final design retains it. |
| `lessons(module_id)` → `modules(id)` | Existing Module PK | `(module_id)`; required | READY FOR TECHNICAL REVIEW once Lesson identity and order design approved. |
| `lesson_resources(lesson_id,module_id)` → `lessons(id,module_id)` | Candidate Lesson UNIQUE `(id,module_id)` | Same tuple, required for new rows | BLOCKED BY INCOMPLETE FIELD SPECIFICATION. |
| LessonProgress/Reflection `(enrollment_id,class_id)` → `enrollments(id,class_id)` | Existing Enrollment UNIQUE `uq_enrollments_2` | Same order; required new records | READY FOR TECHNICAL REVIEW; full child fields and indexes incomplete. |
| `(class_id,curriculum_version_id)` → `classes(id,curriculum_version_id)` | Candidate Class UNIQUE | Same order; required mapped history | BLOCKED BY INCOMPLETE FIELD SPECIFICATION. |
| `(module_id,curriculum_version_id)` → `modules(id,curriculum_version_id)` | Candidate Module UNIQUE | Same order; required mapped history | BLOCKED BY INCOMPLETE FIELD SPECIFICATION. |
| `(lesson_id,module_id)` → `lessons(id,module_id)` | Candidate Lesson UNIQUE | Same order; required | BLOCKED BY INCOMPLETE FIELD SPECIFICATION. |
| `enrollments(archived_by)` → `users(id)` | Existing User PK | `(archived_by)`; nullable when not ARCHIVED; RESTRICT/RESTRICT | Existing K-09 design; NOT VERIFIED AGAINST MYSQL or existing data. Actor FK must wait for archive-row preflight. |
| Existing Quiz/QuizAttempt, Project/ProjectProgress/Submission, Review, Certificate edges | Exact PK/UNIQUE tuples in migrations 0003–0006, cataloged in Sprint 5B-B1/G | Matching ordered tuple indexes; optional file/actor/replacement fields remain nullable per existing CHECKs | READY FOR TECHNICAL REVIEW as immutable legacy structure; target changes are NOT VERIFIED, and no consumer workflow retirement is approved. |

Every declared new FK is intended RESTRICT/RESTRICT. Types must equal the immutable parent column including signedness. No compatibility claim is made solely because both are called BIGINT. Parent-key candidates must be exact full ordered PRIMARY/UNIQUE keys; child support must be visible/full-column with ordered leading tuple. New composite tuples can be bypassed when any nullable child value is NULL; service eligibility and explicit ownership-presence constraints stay separate.

## Index closure

- Unique identity/association proposals: Program `(id,career_path_id)`; ProgramSkill `(program_id,skill_id)`; Version `(program_id,version_no)`, `(id,career_path_id)` and potentially `(id,program_id,career_path_id)` only where a retained FK requires it; Lesson `(module_id,position)` and `(id,module_id)`; LessonResource ordering uniqueness only after resource policy; Progress/Reflection `(enrollment_id,lesson_id)`.
- K-32 is generated STORED nullable `published_program_id = IF(status='PUBLISHED',program_id,NULL)` plus UNIQUE. K-39 is separate UNIQUE `classes(curriculum_version_id)` across every Class status. Neither replaces the other.
- Each history table needs four separate child tuple support indexes if all four FKs remain. The pair UNIQUE `(enrollment_id,lesson_id)` does not replace Class/Version, Module/Version or Lesson/Module indexes.
- K-06 final `UNIQUE(user_id,class_id,attempt_no)` replaces legacy `UNIQUE(user_id,class_id)` during coordinated contract cutover; preserve `active_user_key` generated uniqueness. Class FK still needs Class-leading support (existing independent Class index).
- K-09 actor FK requires `(archived_by)` child index. Do not add its FK/check before evidence-based archived-row remediation.
- Ordinary performance indexes remain unchanged. Existing source query inventory provides candidate workload patterns, but no EXPLAIN/cardinality evidence exists. No new ordinary index is justified by this sprint.

## Static deterministic mapping register

“Validation” below is the required procedure for a future authorized data preflight; none was executed against a database in H. No mapping selects the latest published Version automatically.

| Source identity → target identity | Deterministic rule and validation | Duplicate/orphan/ambiguous handling | History / owner / status |
|---|---|---|---|
| CareerPath `id` → Program `id` | Owner-approved mapping ledger with explicit source and target IDs; validate each target Program has one valid Path FK and each selected Path maps per approved cardinality | Reject duplicate source/target mapping; quarantine no Program, missing Path, multiple Programs for one source unless owner explicitly approves | Keep Path and Program separate; no ID equality assumption. OWNER APPROVAL REQUIRED; PENDING. |
| Program `id` → Version `id` | Explicit version rows and owner-approved `version_no`/status mapping; validate Program/Path tuple and `(program_id,version_no)` uniqueness | Quarantine missing Program, duplicate version numbers, conflicting published versions; do not resolve by timestamp | Version remains historical owner. OWNER APPROVAL REQUIRED; PENDING. |
| Version `id` → Class `id` | Explicit Version/Class pair mapping; validate Path agreement, K-39 uniqueness and allowed lifecycle | Quarantine orphan Class, missing Version, duplicate Class per Version; no automatic latest assignment | Keep original Class IDs and all Enrollment references. OWNER APPROVAL REQUIRED; PENDING. |
| Class+Module source IDs → Version+Module target ownership | Map each original Module to a Version through approved Class mapping and explicit Module ownership ledger; validate class/path/version tuple and position uniqueness | Quarantine NULL/mixed/orphan tuples, duplicate position, ambiguous Module ownership; no Class/Version inferred only from title | Preserve `modules.class_id`, Quiz and Project IDs until consumer handoff. OWNER APPROVAL REQUIRED; PENDING. |
| Module → Lesson | Create Lesson identity from approved authored content/source ID, not ModuleProgress completion; validate one Module parent and position uniqueness | Missing content/owner approval blocks row; duplicates require content owner adjudication | No fabricated Lessons or requiredness; K-41 BLOCKED. |
| Material/File → LessonResource | Owner-approved crosswalk from immutable Material/File IDs; resource policy establishes whether each maps, is excluded, or is replaced | Missing File, foreign owner, multiple candidate Lessons, unsafe/missing URL go to quarantine; no URL guessing | Keep legacy Materials serving current consumers until new API handoff; OWNER REQUIRED; PENDING. |
| Enrollment → K-06 attempt | After preflight, assign positive unique attempts per `(user_id,class_id)` under deterministic approved ordering; then transaction/service allocation locks User row for future insert | Reject duplicate source rows, range overflow, duplicate attempt, unresolved ordering. Never unlocked MAX+1. | Do not change `class_id`; keep active-global generated unique. Owner approval and data preflight required; PENDING. |
| Archived Enrollment → K-09 metadata | Populate actor/time/reason only from verified source evidence and approved UTC/reason mapping | If any value missing, contradictory, actor nonexistent or reason invalid, quarantine; never invent or synthesize reason | Preserve StatusHistory and progress; owner must approve exception/remediation. PENDING. |
| ModuleProgress → LessonProgress | Map only explicit Lesson-level evidence/provenance. Module COMPLETED is insufficient to claim every Lesson complete | Ambiguous historical Module mapping or missing Lesson evidence is not migrated to COMPLETED; preserve source ModuleProgress | Original Enrollment/Class/Version/Module tuple; K-41 blocks completion mapping. PENDING/BLOCKED. |
| Quiz/QuizAttempt/answers → existing quiz history | Retain immutable IDs and exact original Quiz/ModuleProgress/Question/Option tuples; no new Lesson conversion | Detect parent tuple mismatch, missing selected Option only when selected, duplicate attempt-answer identity | Quiz remains Module-level (K-17); PENDING consumer regression, no schema conversion. |
| Project/ProjectProgress/Submission/Review → existing history | Retain original IDs and composite Project/ModuleProgress/Rubric/Assignment/Criterion relations; K-42 sequence migration requires separate approved deterministic policy | Quarantine broken tuple or duplicate attempt; do not recompute scores against latest rubric | Preserve snapshots and review chain; K-42 remains BIGINT UNSIGNED. Consumer workflows absent; PENDING. |
| Certificate → existing Enrollment/certificate chain | Keep immutable Enrollment, holder, Class/mentor snapshot, version and replacement self-chain | Detect missing Enrollment, replacement cycle/mismatched Enrollment/version; owner adjudicates | No reassignment to latest Version; certificate workflow absent; PENDING. |

## Release criteria

Mapping gate is **PENDING** until the owner-approved mapping ledger is populated from source evidence, uniqueness/orphan/ambiguity preflight outputs exist, and consumer handoff/regression tests are complete. PO-H10 mapping governance is DECIDED; row-level mapping is not. Physical FK design is **READY FOR TECHNICAL REVIEW** only for already-existing parent structures; proposed Program Domain candidate keys are **BLOCKED BY INCOMPLETE FIELD SPECIFICATION**. All new and altered FK behavior is **NOT VERIFIED AGAINST MYSQL**.

## Owner ratification reconciliation — 2026-11-22

PO-H01–PO-H10 are DECIDED in [Decision Log §J](DECISION_LOG.md). This resolves the governance and semantic decisions but does not close candidate parent keys or authorize physical schema changes.

- Program slug is globally unique and normalized lowercase URL-safe; exact SQL key length/collation remains technical review.
- Version numbers are positive `INT UNSIGNED`, unique per Program, allocated under Program-row lock in a transaction, never reused; gaps are allowed. K-06 remains `INT UNSIGNED`; K-42 remains `BIGINT UNSIGNED`.
- Version/Class publication and prior Version archival are atomic; Class status remains independent and an old Class is not auto-archived. K-32 and K-39 remain separate uniqueness invariants.
- Lesson identity is stable `BIGINT UNSIGNED`, Module-owned, with positive unique per-Module position. Resource locator semantics are decided, but exact FK/check/index definitions remain open.
- LessonProgress preserves its Enrollment/Class/Version/Module/Lesson historical tuple; LessonReflection reaffirms K-13. Exact ordered candidate keys, support indexes, nullability, and FK definitions still require technical closure.
- PO-H10 approves an immutable source-ID mapping ledger and quarantine/no-guess policy. It does not mean a ledger is populated: row mappings and all source-data preflight results remain **PENDING**. No latest-Version assignment or legacy overwrite is allowed.

The opening mapping-gate sentence is superseded only as to whether owner policy is pending: policy is DECIDED, while mapping execution evidence is still PENDING. No mapping result is claimed, and all new FK behavior remains **NOT VERIFIED AGAINST MYSQL**. No migration/backfill authorization is implied.
