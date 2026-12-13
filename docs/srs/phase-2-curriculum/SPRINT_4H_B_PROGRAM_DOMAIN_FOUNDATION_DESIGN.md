# Sprint 4H-B — Program Domain Foundation Design

Project: BakatKita  
Tanggal: 22 November 2026  
Status: PROPOSED DESIGN ONLY — bukan schema, API, migration, atau product approval.

> DECIDED merujuk Decision Log K-01–K-42. PROTOTYPE ASSUMPTION hanya untuk perencanaan. PROPOSED adalah usulan teknis. PENDING VALIDATION memerlukan klarifikasi owner, review schema, atau bukti implementasi. Tidak ada bagian ini yang mengubah Decision Log.

## 1. Executive Summary

Desain memisahkan identitas Career Path, Program, versi kurikulum, Class sebagai pasangan delivery/publication, Module, dan Lesson. Enrollment tetap memakai class_id, sehingga riwayat peserta terikat pada versi melalui Class.

Rekomendasi inti:

- DECIDED (K-39): Career Path 1:N Program; Program 1:N CurriculumVersion; Version 1:N Module 1:N Lesson; Class dipasangkan ke Version; Enrollment tetap ke Class.
- PROPOSED: satu entitas Program dan join program_skills; jangan membuat dua tabel Program. programs menjadi nama fisik sementara hanya untuk review, konsisten dengan K-39/proposal teknis, tetapi nama fisik tetap BLOCKED karena Decision Log §C menyebut learning_programs sedangkan K-39 menyebut programs.
- PROPOSED: detail deskriptif yang perlu terbaca peserta lama—description, topics, outcomes, benefits, audience, level, duration—disimpan sebagai snapshot CurriculumVersion. Stable identity (career_path_id, slug, title) di Program. Price/payment dan status katalog independen belum punya policy final.
- DECIDED (K-01/K-32/K-34): Version terbit immutable; satu Version PUBLISHED per Program; Version/Class diterbitkan atau diarsipkan atomik. PROPOSED: UNIQUE Class.curriculum_version_id untuk satu Class per Version; unique guard Version terpisah untuk satu Published Version per Program. Rule timbal-balik “setiap Version PUBLISHED punya Class PUBLISHED” tetap perlu validasi service.
- PENDING VALIDATION: nama tabel Program, required/optional Lesson, state publikasi penyimpanan, completion criteria schema/validator, versioning detail katalog, dan apakah persetujuan Final Project menjadi syarat Module 05.

Database development bakatkita_dev diverifikasi sebelumnya berisi 0 Class, Module, dan Enrollment. Ini bukan bukti environment lain kosong. Design review bisa berlanjut; migration/deployment menunggu pemeriksaan per environment dan keputusan terbuka.

## 2. Source and Decision Traceability

| Sumber | Pemakaian dan batas |
|---|---|
| DECISION_LOG.md K-01–K-42 | Sumber keputusan utama. K-39 relasi domain; K-32/K-34 publication; K-06–K-10 enrollment/history; K-12–K-17 lesson/quiz/progress; K-27–K-30 moderasi/access; K-35–K-40 Final Project; K-41 publication gate. |
| PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md | Model konseptual CareerPath→Program→Version→Class; Module dimiliki Version; enrollment melalui Class. Proposal, bukan schema. |
| SPRINT_4B_TECHNICAL_DATABASE_DESIGN.md, §4C | Candidate field/key dan expand-backfill-contract. Bukan DDL approved. Reconciliation menarik kembali generated Class key yang redundant terhadap UNIQUE version. |
| SPRINT_4F_PRODUCT_SME_DECISION_PACK.md | Konflik table name dan Project/M05; klasifikasi required/optional NOT DECIDED; criteria belum disetujui. |
| SPRINT_4G_PROTOTYPE_READINESS_AUDIT.md | Audit schema/kode legacy dan blockers; bukan bukti populated content. |
| SPRINT_4H_DATABASE_DISCOVERY_REPORT.md | Read-only local discovery: MySQL 8.4.3, 3 Career Path, learning tables kosong, contract unique count discrepancy. Tidak digeneralisasi ke environment lain. |
| Migrations 0001–0008 dan schema-contract.json | Bukti model legacy; migration immutable; belum ada Program/Version/Lesson. Contract count unique 48 vs 64 definisi detail adalah item pemeliharaan terpisah. |
| lib/elearning/course-catalog.js | Slug/title/pathSlug untuk provisional catalog mapping; bukan canonical approved Program data. |

### Konflik sumber

| Konflik | Bukti dan status |
|---|---|
| Nama fisik Program | Decision Log §C.1 dan DATABASE_DESIGN_PROPOSAL menyebut learning_programs; K-39, Sprint 4A, 4B/4C menyebut programs. 4F mencatat OPEN. BLOCKED untuk nama final. Dokumen ini memakai programs hanya sebagai nama kandidat untuk diskusi; jangan membuat kedua tabel. API /api/learning-programs tidak menentukan nama tabel. |
| Project approval di Module 05 | K-15 menyatakan approval hanya wajib jika diputuskan; 4F mencatat konflik. K-40 tetap mensyaratkan Project APPROVED untuk Program completion. PENDING PRODUCT DECISION; jangan gabungkan gate. |
| Required by default | Usulan Sprint 4B tidak disetujui. K-41 hanya berlaku pada Lesson yang diklasifikasikan required. Status NOT DECIDED. |

## 3. Prototype Domain Scope

Semua angka berikut PROTOTYPE ASSUMPTION kecuali relasi yang DECIDED: 3 Career Paths; 10 Programs terbagi 4/3/3; target 5 Module per Program, total 50 Modules/250 Lessons; satu Published Class per Program untuk demonstrasi; satu video1.mp4 fisik direferensikan banyak Lesson; Quiz khusus Module/Program; satu Final Project per Program pada Module 05; Program Detail mencakup deskripsi, topics, skills, benefits, audience, outcomes. Target bukan constraint jumlah row atau bukti konten tersedia.

Konten belum disetujui hanya boleh ditampilkan sebagai demo dengan label yang jelas jika asumsi PA-06 diterima. Jangan menciptakan benefit, harga, hasil kerja, sertifikasi, brief, atau materi.

## 4. Canonical Program Identity Proposal

10 katalog yang ada merupakan PROTOTYPE ASSUMPTION awal. Path associations cocok dengan slug Career Path aktif dari Sprint 4H-A; tidak berarti approval canonical atau readiness published.

| Candidate Program | Slug | Career Path slug |
|---|---|---|
| HTML & CSS Fundamentals | html-css-fundamentals | web-developer-frontend |
| JavaScript Programming | javascript-programming | web-developer-frontend |
| React.js Development | reactjs-development | web-developer-frontend |
| Backend & Web Development | backend-web-development | web-developer-frontend |
| UI/UX Design Fundamentals | ui-ux-design-fundamentals | ui-ux-designer |
| Figma & Prototyping | figma-prototyping | ui-ux-designer |
| Design System & Usability Testing | design-system-usability-testing | ui-ux-designer |
| Excel & Spreadsheet for Data Analysis | excel-spreadsheet-data-analysis | data-analyst |
| SQL for Data Analytics | sql-data-analytics | data-analyst |
| Data Visualization with Power BI | data-visualization-power-bi | data-analyst |

PROPOSED mapping: setelah approval, kanonisasi berdasarkan slug dan resolve pathSlug ke career_paths.id. Jangan menurunkan mapping dari pathName display label; jangan membuat records pada Sprint ini.

## 5. Program Entity Design

Program adalah identitas catalog stabil di bawah satu Career Path; bukan Class, Version, enrollment, atau status publikasi konten.

Candidate identity table (physical name pending conflict resolution):

| Column | Candidate type/nullability | Purpose and constraint |
|---|---|---|
| id | BIGINT UNSIGNED NOT NULL AUTO_INCREMENT | PK. |
| career_path_id | BIGINT UNSIGNED NOT NULL | FK career_paths(id), satu parent Path per Program. |
| slug | VARCHAR(100) NOT NULL | Stable catalog/URL key; UNIQUE global kandidat. |
| title | VARCHAR(160) NOT NULL | Nama identitas. Kebijakan perubahan title dan snapshot histori perlu review. |
| created_at, updated_at | DATETIME NOT NULL | Metadata; penulisan eksplisit UTC mengikuti K-26. |

Candidate keys: PK(id), UNIQUE(slug), UNIQUE(id,career_path_id) untuk composite FK. FK RESTRICT/RESTRICT sesuai pola schema existing. CHECK slug non-empty hanya bila review menganggapnya perlu. Semua tipe/nama masih PROPOSED.

Description, topics, outcomes, benefits, target audience, level dan duration lebih baik menjadi snapshot pada curriculum_versions supaya enrollment lama bisa membaca deskripsi versinya. Jika ada evergreen catalog copy yang mutable, field history vs live harus diputuskan sebelum implementasi.

Status/kebijakan: jangan menambah Program DRAFT/ACTIVE/ARCHIVED atau is_visible tanpa lifecycle decision. Availability dapat diturunkan dari pasangan Version/Class PUBLISHED. Program visibility independen masih PENDING. Harga/payment juga PENDING: copy “free/early access” di UI bukan kebijakan payment canonical; jangan menambah checkout atau harga berdasarkan asumsi.

### 5.1 Program skills

PROPOSED join program_skills merekam intended scope, bukan mengganti path_skills, mengubah level/weight, mempersempit K-06 assessment, atau menyatakan version coverage aktual.

| Column | Candidate type/nullability |
|---|---|
| program_id | BIGINT UNSIGNED NOT NULL |
| career_path_id | BIGINT UNSIGNED NOT NULL, repeated for composite path validation |
| skill_id | BIGINT UNSIGNED NOT NULL |
| created_at | DATETIME NOT NULL |

PK (program_id,skill_id); FK (program_id,career_path_id)→Program candidate key; FK (career_path_id,skill_id)→path_skills. Semua RESTRICT. Skill boleh muncul di banyak Program pada Path sama. Jangan menyalin target_level/weight. display order PENDING VALIDATION.

| Field diminta | Placement | Status |
|---|---|---|
| PK, Path FK, slug, title | Program | PROPOSED; relation DECIDED K-39 |
| Description/topics/outcomes/benefits/audience | Version snapshot | PROPOSED placement; copy perlu SME approval |
| Level/duration | Version snapshot | PROPOSED; nilai dan representasi pending |
| Price/access | Belum dimodelkan | PENDING product decision |
| Skills | program_skills intended scope; module primary skill adalah delivered evidence | PROPOSED; tidak mengubah K-06/K-11 |
| Publication state | Derived from Version/Class | DECIDED scope; independent Program status belum diputuskan |

## 6. CurriculumVersion Design

DECIDED K-01/K-32/K-39: published content immutable; correction membuat Version baru; maksimum satu PUBLISHED Version per Program; Draft boleh tanpa Class; Published harus punya tepat satu pasangan Class valid. Description/outcomes diletakkan di Version sebagai snapshot (PROPOSED).

| Column | Candidate type/nullability | Purpose/constraint |
|---|---|---|
| id | BIGINT UNSIGNED NOT NULL AUTO_INCREMENT | PK |
| program_id, career_path_id | BIGINT UNSIGNED NOT NULL | Owner + composite Path consistency |
| version_no | INT UNSIGNED NOT NULL | UNIQUE per Program; CHECK > 0 |
| status | ENUM('DRAFT','PUBLISHED','ARCHIVED') NOT NULL DEFAULT 'DRAFT' | Lifecycle sesuai K-01/K-32/K-39 |
| description, learning_topics, learning_outcomes, benefits, target_audience | TEXT NULL | Snapshot candidates; representations and content approval pending |
| level | VARCHAR(40) NULL | Candidate label; values pending source |
| estimated_duration_minutes | INT UNSIGNED NULL | Candidate unit; no values invented |
| published_at | DATETIME NULL | Publication metadata |
| published_by | BIGINT UNSIGNED NULL | Candidate FK users(id); actor semantics must align K-28/audit |
| created_at, updated_at | DATETIME NOT NULL | New timestamps use explicit UTC handling K-26 |
| published_program_key | BIGINT UNSIGNED generated stored nullable | Candidate value is program_id only while PUBLISHED; UNIQUE guard for one published Version per Program; exact expression needs verification |

Candidate keys: PK(id), UNIQUE(program_id,version_no), UNIQUE(id,career_path_id), UNIQUE(published_program_key), FK(program_id,career_path_id)→Program(id,career_path_id), CHECK version_no>0, RESTRICT. Index (program_id,status). These are candidate design, not live schema.

Draft is editable; publication validates content, required Lesson criteria, Class pair, Path consistency and moderation. Published content is immutable; replacement archives old Version and paired Class before publishing the new pair in one transaction. Archived content remains readable through associated enrollment under K-10/K-30. Keys can enforce version numbering uniqueness and at most one published Version; service must enforce immutability and paired published Class existence.

## 7. Class Relationship Design

Preserve Class id, career_path_id, owner_mentor_id, title/description, current lifecycle, and moderation context. Current published_path_key limits one Published Class per Path and conflicts with multiple Programs on a Path. Do not remove it in this design sprint.

K-27–K-29 require mentor owner, stored author, independent mentor recommendation, separate Admin approval, distinct actors, rejection reasons and auditable skipped recommendation when no reviewer is available. owner_mentor_id is not proof that author is separately stored; current class_moderations holds only one decision.

Candidate Class changes:

| Column/key | Candidate design | Status |
|---|---|---|
| curriculum_version_id | BIGINT UNSIGNED NULL during expand; NOT NULL only after deterministic mapping. Composite FK (curriculum_version_id,career_path_id)→Version(id,career_path_id). | Relationship DECIDED; rollout PROPOSED. |
| UNIQUE(curriculum_version_id) | At most one Class per Version in any status. Multiple NULL allowed in expansion. | PROPOSED and reconciled by 4C; confirm exact schema. |
| UNIQUE(id,curriculum_version_id) | Parent key for children that prove Class/Version pair. Add only if referenced. | PROPOSED. |
| existing UNIQUE(id,career_path_id) | Retain while legacy Module FK depends on it. | Transitional. |
| author_mentor_id | BIGINT UNSIGNED nullable during expand, FK mentor_profiles(user_id); require on new content after transition. | K-29 requires author attribution; exact field/backfill pending. |

Do not add a generated published-Class unique key if unconditional UNIQUE Version pairing is selected; it is redundant. Keep independent Version published-program guard.

PROPOSED moderation relation: class_moderation_stages, working name only, for per-class review rounds/stages instead of overloading one class_moderations decision. Candidate columns: id BIGINT UNSIGNED PK; class_id BIGINT UNSIGNED NOT NULL; round_no INT UNSIGNED NOT NULL; stage (candidate enum MENTOR_RECOMMENDATION/ADMIN_APPROVAL); decision/status values per K-28 after review; actor_user_id BIGINT UNSIGNED NULL for a recorded skipped recommendation; requested_at/decided_at DATETIME; notes and rejection_reason TEXT NULL; skipped BOOLEAN; optional created_at. Candidate UNIQUE(class_id,round_no,stage), FK class_id→classes, actor→users, RESTRICT. CHECKs must keep skip/actor/decision/rejection coherent. Exact statuses, retry model, skip representation, and whether a new table or extension of class_moderations is smaller remain PENDING VALIDATION. Service must enforce roles and distinct actors; FK cannot enforce it.

UNIQUE Class Version + FK prove one Class references a same-Path Version. Version unique guard proves one PUBLISHED Version per Program. They cannot prove every PUBLISHED Version has one paired PUBLISHED Class. K-34 service locks Program, validates pair/moderation, archives old pair, publishes new pair atomically; any failure rolls back.

## 8. Module and Lesson Design

### 8.1 Module

DECIDED K-39: Module belongs to Version, not Class. K-04/K-16 order is linear by position; Program roadmap position copies modules.position. Keep primary_skill_id consistent with Path path_skills; repeated skills across Modules are permitted.

PROPOSED expand: add modules.curriculum_version_id BIGINT UNSIGNED NULL; keep class_id and career_path_id during transition; only make version id NOT NULL after safe mapping/consumer change. Final candidate UNIQUE(curriculum_version_id,position) and UNIQUE(id,curriculum_version_id). Keep skill FK through Version Path. CHECK positive position. Existing fields id BIGINT UNSIGNED, title VARCHAR(160), summary TEXT NULL, is_active BOOLEAN and timestamps remain until lifecycle review. Retire active_skill_key only after readers switch; it conflicts with repeated skills and does not represent required position uniqueness.

Existing modules.class_id NOT NULL blocks creating Modules for a Draft Version with no Class. Decide whether writes wait for Class or legacy ownership is relaxed after readers switch. This compatibility issue is NOT VERIFIED for implementation.

### 8.2 Lesson

PROPOSED Lesson is ordered beneath one Module. Candidate fields:

| Column | Candidate type/nullability | Intent/status |
|---|---|---|
| id | BIGINT UNSIGNED NOT NULL AUTO_INCREMENT | PK |
| module_id | BIGINT UNSIGNED NOT NULL | FK modules(id) |
| position | SMALLINT UNSIGNED NOT NULL | Positive; UNIQUE(module_id,position) |
| title | VARCHAR(160) NOT NULL | Use only approved titles |
| summary | TEXT NULL | Approved copy only |
| is_required | BOOLEAN NULL while draft classification pending | No default; all Lesson classifications NOT DECIDED. Exact handling of NULL on publication requires decision. |
| publication_state | Candidate field/type | K-30 requires Published-only participant reads, but K-41 forbids inventing Lesson status values/columns; approve representation first. |
| completion_criteria | Candidate structured nullable field/reference | JSON was only a 4B candidate. Shape, criteria types and validators are unapproved. |
| created_at, updated_at | DATETIME NOT NULL | UTC handling per K-26 |

Candidate UNIQUE(module_id,position), UNIQUE(id,module_id) for resource/progress ownership; FK RESTRICT. No Lesson status/criteria schema may be treated as approved DDL. K-41 publication rejects a Version if any required Lesson lacks valid structured server-verifiable criteria. Never infer required from order or title.

### 8.3 Learner progress and reflection

New Lesson progress must be Enrollment-owned and prove via composite relation that the Class Version contains the Lesson Module. Candidate unique (enrollment_id,lesson_id); server controls status; client may START only until criteria are approved; unlock is sequential K-14. Exact fields/FKs await criteria/API design. material_progress is not Lesson progress.

Reflection is distinct, unscored K-13 data; one editable latest response per enrollment/lesson, owner-only, read-only after completion/archive, no pilot history table. It is not Quiz and does not complete Lesson unless an approved criterion requires it. Exact FK context and bounds follow K-13/configuration.

## 9. Shared Video Resource Design

PROTOTYPE ASSUMPTION: one physical video1.mp4 reused by every Lesson. 4G verified file at app/(public)/videos/video1.mp4 and a generic range stream route. Current route has no enrollment, Lesson, Version or resource authorization and must not be treated as a protected content route.

PROPOSED: one stored asset/file row, many lesson_resources rows pointing to the same file_id; use stable files.storage_key. No per-Lesson binary copies. If the current hardcoded path cannot map to files.storage_key, review an asset registry rather than deriving paths from request input.

Candidate lesson_resources fields: id BIGINT UNSIGNED PK; lesson_id BIGINT UNSIGNED NOT NULL; resource_type (approved enum pending); title VARCHAR(160) NOT NULL; content_text MEDIUMTEXT NULL; external_url VARCHAR(500) NULL; file_id BIGINT UNSIGNED NULL; position SMALLINT UNSIGNED NOT NULL; publication/visibility state pending K-30 storage approval; created_at DATETIME NOT NULL. Candidate UNIQUE(lesson_id,position); FK Lesson and files(id), RESTRICT. Resource cardinality/CHECK should wait for policy approval.

Server validates enrollment, Class/Version history, sequential access, Lesson/resource publication, file and external URL. Draft Version is never visible; Archived Version only through associated historical enrollment (K-10/K-30). A public hardcoded file URL can bypass these checks, so protected lesson access needs authorization. Video playback never completes Lesson; client cannot set completion (K-12).

## 10. Quiz Architecture

DECIDED K-17: Quiz stays Module-level; reflection stays unscored. Existing schema includes quizzes.module_id UNIQUE, questions, options, attempts and answers. No global shared bank or new Quiz table is proposed.

Separation is inherited through Program→Version→Module→Quiz→Questions. A Quiz belongs to its Module and thus only its owning Program Version. Keep current scoring, pass percentage, questions per attempt, history, open-attempt uniqueness, answer ownership and answer-key privacy until separate approved behavior review. Attempt FK/ownership must resolve through Module Progress and Class/Version chain. K-36 is Project passing score, not Quiz policy. No Quiz data existed in development at 4H-A; this is not permission to replace existing mechanics.

## 11. Final Project Architecture

Preserve existing projects, project_progress, rubrics, rubric_criteria, submissions, review_assignments, reviews and review_scores. projects.module_id UNIQUE permits one Project per Module; K-40 places each Program-specific Final Project on its Module 05. Do not invent Programs 02–10 briefs/rubrics.

K-35 Gate A checks enrollment/access, required M05 Lessons and required learning evaluations; it does not depend on project/submission/review state. Submission Lifecycle Validation remains separate. K-36 score 75/100, K-37 weighted criteria/hard gate and K-38 artifact rule remain. Current rubric_criteria has weight_percent but not is_mandatory/min_score; target needs forward-only review for fields/checks and immutable rubric history. Project APPROVED remains Program completion requirement under K-40.

PENDING: do not automatically require Project approval for Module 05 completion. K-15 is conditional and 4F marks interpretation open; keep M05 and Program completion gates distinct until resolved.

## 12. Enrollment and Historical Compatibility

Target: Participant→Program→latest PUBLISHED Version + paired PUBLISHED Class→Enrollment(class_id). Keep class_id as single delivery anchor; derive Version through Class, avoiding a second independently mutable Program identity. Any denormalized IDs require matching composite FK and separate review.

Preserve K-05 global single ACTIVE; K-06 assessment at enrollment and attempt_no re-enrollment; K-07 same-Program idempotency versus other-Program 409; K-08 programId positive integer and conditional legacy careerPathId support; K-09 archive final; K-10 historical reads; K-33 no silent version rollover. Discovery stays optional for browse/detail/choice. Assessment is only required when submitting enrollment, and remains all path_skills for the Career Path.

Current POST /api/enrollments accepts careerPathId and selects Published Class by Career Path. Do not remove abruptly. New clients send programId; legacy path request resolves only if the Path has exactly one Published Program/Class, otherwise 409 PROGRAM_SELECTION_REQUIRED (K-08). Never select ambiguously or rebind existing enrollment. Preserve Class/enrollment IDs, attempts, roadmaps, progress, Quiz/project/submission/review histories; archive does not delete learner data. Local dev had no enrollment rows; other environments unknown.

## 13. Constraint and Transaction Strategy

| Invariant | Database candidate | Service/transaction required |
|---|---|---|
| Program Path consistency | FK Path; candidate UNIQUE(id,career_path_id); composite FKs | Check visibility/roles |
| Version numbers | UNIQUE(program_id,version_no), CHECK positive | Allocate under Program lock |
| One published Version per Program | Unique generated published_program_key | Archive old first and publish replacement atomically |
| At most one Class per Version | UNIQUE(classes.curriculum_version_id) | Check correct pair and moderation |
| Every published Version has published Class | FK/UNIQUE cannot prove reciprocal state | Validate and publish both in K-34 transaction; rollback on any failure |
| Ordering | Unique positive Version/module positions | Sequential unlock and roadmap derivation |
| Lesson criteria | Only after approved schema | K-41 publication gate; K-12 server validation |
| Ownership/history | Composite FKs for Class/version/module/enrollment where feasible | Auth, enrollment ownership, lock/unlock, archived access, actor distinctness |
| Quiz/project | Preserve existing relational guards | Server scoring, lifecycle, Gate A/B, completion |

FK actions should remain RESTRICT/RESTRICT unless separately approved. Composite FK parent keys must match exactly and be UNIQUE in required column order for MySQL 8.4. Aggregate rubric total 100 requires service/publication validation; row CHECK cannot enforce across criteria.

## 14. Forward-only Migration Plan

Conceptual sequence only; not executable DDL. Migrations 0001–0008 stay immutable.

1. Expand after approval: verified backup and restore rehearsal; add nullable compatible columns/new Program/Version structures; preserve old columns, guards and readers. Resolve table name first.
2. Introduce Program identity/program_skills only after canonical catalog/skill mapping approval. No blind catalog seed.
3. Introduce CurriculumVersion, version number/state, publication metadata and Program-level unique guard; approve snapshot fields.
4. Introduce Class/Version nullable relation, Path FK and unique Version pair; review author/moderation representation. Retain published_path_key until transition is safe.
5. Introduce Module/Version nullable relation. Preserve class_id/old FKs during backfill and dual-read/write. Map only deterministically. Handle Draft Version without Class explicitly.
6. Introduce Lesson/resource/progress/reflection structures only after criteria schema/content policy approval. Keep one shared media asset.
7. Validate mappings, orphan/path/version/published-pair checks, FK keys, positions, app compatibility and historical reads in every environment. Roll out Program API only after tested lock protocol.
8. Contract old published_path_key, Module.class_id, active_skill_key and transitional keys only after all readers/writers/external consumers are proven migrated.

Operational constraints:
- MySQL DDL can implicitly commit; do not rely on transaction rollback. Back up, rehearse restore, use bounded additive steps and a forward repair plan.
- Add parent tables/candidate keys before child FKs. Avoid a cyclic Class/Version design that prevents writes.
- Dev emptiness is not evidence for other environments; audit and back up each target.
- Old published_path_key prevents multiple Published Classes on one Path, required for 4/3/3 Program scope. Plan its handover only after new guard/resolver is ready.
- Publication/enrollment must use compatible Program row lock order per K-34 to avoid half-published visibility.
- Inventory external consumers; repo search cannot prove their absence.

## 15. Application/API Impact Inventory

| Area | Existing dependency | Target transition |
|---|---|---|
| Catalog | lib/elearning/course-catalog.js static 10 entries | DB-backed Program only after identity/content approval; preserve slugs. |
| Career Path pages/API | /api/career-paths and app/(public)/career-paths | Keep Path browsing; expose Programs beneath it without Discovery gate. |
| Program detail | /program-belajar/[slug] static data and Path availability | Resolve Program, published Version/Class, approved snapshot details; no invented content. |
| Enrollment CTA/API | free-course-enrollment-action sends careerPathId; POST /api/enrollments Path-based | Add programId; conditional K-08 legacy resolution, explicit ambiguity 409. |
| Enrollment initialization | app/api/enrollments/route.js queries class_id/path/modules.class_id and creates roadmap/progress | Resolve Program→Version→Class; preserve anchor/history; Program roadmap follows modules.position. |
| Roadmap/dashboard/Skill Gap | /api/roadmap, /api/dashboard, /api/skill-gaps and learning UI use Class/Module/Path | Version-aware joins; preserve K-11 Skill Gap evidence and legacy Path roadmap. |
| Lesson API/UI | None found in 4G inventory | New services only after criteria/access approval; START-only until criteria approved. |
| Video | /api/videos/video1 fixed public file | Shared asset references plus protected resource authorization. |
| Quiz | Existing Module schema; full service/API not verified in 4G | Keep ownership/scoring/history; no shared global bank. |
| Projects/reviews | Existing schema; submission/dashboard surfaces | Preserve K-35–K-40; M05 rule pending. |
| Admin/Mentor | Placeholder pages in 4G audit | Content management must follow K-27–K-30; no new roles. |
| Schema tooling | schema-contract.json, verify-schema.js, immutable guard | Add approved contract only with migration; reconcile 48 vs 64 summary separately. |

## 16. Risk Register

| ID | Risk | Status | Gate |
|---|---|---|---|
| R1 | programs vs learning_programs | BLOCKED | Resolve authoritative Decision Log conflict; one table only. |
| R2 | Project approval also gates M05? | PENDING PRODUCT DECISION | Keep K-15 conditional, K-40 Program gate fixed. |
| R3 | Other environments may have legacy data | NOT VERIFIED | Read-only audit and backup per target. |
| R4 | Published-per-Path guard conflicts with multi-Program Path | VERIFIED structural conflict | Handover old key after new invariant and app resolver are ready. |
| R5 | FK cannot enforce published immutability/reciprocal pair | PROPOSED risk | Service guards, audit and concurrency checks after approval. |
| R6 | Lesson criteria/content unapproved | BLOCKED for publish | Approve SME content, criteria schema/validator; no default. |
| R7 | Video route is public | VERIFIED in 4G | Server validates enrollment/resource; playback never completes Lesson. |
| R8 | Class author/stages not represented | DECIDED gap K-27–K-29 | Review additive author/stage storage and actor separation. |
| R9 | Contract unique summary inaccurate | VERIFIED 4H-A | Separate maintenance, do not edit now. |
| R10 | Legacy class_id consumers | VERIFIED dependencies | Expand compatibility; inventory external clients before contract. |
| R11 | Detail snapshot/price/lifecycle fields | PENDING VALIDATION | Approve history and access/payment semantics. |

## 17. Open Decisions and Assumptions

DECIDED: K-01/K-32–K-34/K-39 version/model/publication; K-06–K-10/K-33 enrollment/history; K-12–K-17/K-41 lesson/order/quiz/publication gate; K-27–K-30 moderation/access; K-35–K-40 project rules.

PROTOTYPE ASSUMPTION: ten static catalog entries as provisional identity/path map; 3/10/50/250 targets; one Published Class per Program; shared single video file; distinct Module Quiz and Program Project; distinct Program detail; unapproved demo content only if labeled and approved under PA-06.

PROPOSED: one Program table (candidate name programs), program_skills; versioned detail snapshot; UNIQUE Class per Version plus independent published-Version guard; shared file referenced many times; Expand→map→validate→contract.

PENDING VALIDATION/BLOCKED:
- Physical table name conflict.
- Project approval and Module 05 completion relationship.
- Required/optional classification, Lesson publication state, criteria schema and validators.
- Program title/slug mutation policy, lifecycle/visibility, price/payment, level/duration.
- Class moderation stage/retry storage and skipped reviewer representation.
- Draft Module writes while legacy class_id is NOT NULL.
- Exact progress/reflection composite keys and API fields.
- Mappings outside dev; deployment/consumer inventory.
- Contract summary unique count 48 vs 64 detailed definitions.

## 18. Implementation Readiness

Ready for implementation review: conceptual relations, uniqueness scopes, transaction risks, compatibility plan, and local dev baseline from 4H-A.

Not ready for executable DDL or implementation: physical table naming, Lesson criteria/content, M05 project-gating ambiguity, non-dev mappings, moderation representation, exact snapshot fields, contract key review, concurrency and deployment sequencing.

This proposal is not evidence that any table/column exists.

## 19. Recommended Sprint 4I Scope

1. Resolve physical Program name in authoritative Decision Log; retain one table.
2. Resolve Module 05 project-approval condition without changing K-40 Program completion.
3. Review candidate schema/key set and contract delta, including unique-count metadata separately.
4. Approve versioned Program detail fields, visibility, and price/access policy.
5. Finalize Lesson classification process, publication-state representation, criteria schema/validator ownership and shared resource access without inventing content.
6. Prepare per-environment read-only discovery and mapping/backup checklist.
7. Inventory all readers/writers/external consumers of career_path_id, class_id, modules.class_id, progress, roadmaps, Quiz and Project.
8. After these approvals, prepare separate implementation/migration/test plan. This document is not implementation authorization.

## Scope Confirmation

Design/documentation only. No source code, database, migration, seed, dependency, configuration, schema-contract.json, or other existing document was changed. No DB connection, DDL, test, seeding, staging, or commit was performed for Sprint 4H-B. The only file created is SPRINT_4H_B_PROGRAM_DOMAIN_FOUNDATION_DESIGN.md.

