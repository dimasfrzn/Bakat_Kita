# Sprint 4D — Lesson Content & Completion Criteria Specification

**Project:** BakatKita — Program & Curriculum Architecture
**Document status:** Technical/content specification for review; not an implementation authorization.
**Scope:** Lesson content, resources, completion criteria, learner progress/access, and Program 01 readiness.
**Source baseline:** Working-tree versions of the Decision Log, Sprint 4A architecture, Sprint 4B database design with Sprint 4C reconciliation, curriculum documents, schema contract, migrations `0001`–`0008`, and relevant current application routes.

> This document records the sources actually found. A title or outline is not lesson content. No lesson text, resource, completion criterion, approval, status, role, database column, or new business rule is invented here.

## 1. Purpose and scope

This specification translates existing Lesson decisions into a reviewable conceptual design. It documents which facts are decided, which storage and validation details remain proposals, and what is missing before Program 01 can be published. It does not modify the Decision Log or settle any open product decision.

The target pilot remains Program 01 — HTML & CSS Fundamentals, with five Modules and 25 Lessons (K-03). The available Program 01 document contains titles and order only. This is not proof that five complete Modules, 25 approved lesson contents, resources, or completion criteria are ready.

## 2. Sources inspected and evidence limits

| Source | Status | Evidence and limits |
|---|---|---|
| `DECISION_LOG.md` | FOUND | Read the working-tree file, including Sections B, C, D, F, the complete K-01–K-42 decision set, and lesson, quiz, project, publication, and version decisions. This is the decision authority for this specification. |
| `PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md` | FOUND | Confirms separate Program and CareerPath entities; Version-owned Modules; Class/version pairing; enrollment through `class_id`; immutable published versions. It remains a proposal for architecture, not deployed schema. |
| `SPRINT_4B_TECHNICAL_DATABASE_DESIGN.md` with Sprint 4C section | FOUND | Used the latest working-tree version. Lesson schema and criteria JSON are explicitly candidate design only; no migration is authorized. |
| `CURRICULUM_MAPPING_SUMMARY.md` | FOUND | Historical/editorial curriculum mapping. It does not provide the approved detailed content of the 25 Program 01 Lessons. |
| `CURRICULUM_SPECIFICATION.md` | FOUND | Historical Phase 2.3 specification, explicitly superseded as an active 48-Module baseline by K-02. Its outcomes/outline are not treated as approved Program 01 lesson content. |
| `WEB_DEVELOPER_CURRICULUM.md` | FOUND | Historical 16-Module outline. It is not the 25-Lesson Program 01 content source. |
| `UI_UX_DESIGNER_CURRICULUM.md` | FOUND | Historical 16-Module outline; not applicable as Program 01 lesson content. |
| `DATA_ANALYST_CURRICULUM.md` | FOUND | Historical 16-Module outline; not applicable as Program 01 lesson content. |
| `PROGRAM_01_HTML_CSS_CURRICULUM.md` | FOUND | Contains five Module headings and all 25 Lesson titles/order, plus a “Responsive Website” Final Project name. It explicitly says details and criteria need sources/approval. |
| Program 01 approved lesson-content package | NOT AVAILABLE | No approved, detailed lesson text, instructional activity, expected output, approved resource list, or per-Lesson criterion package was found in the checked repository sources. |
| Program 01 Final Project brief and detailed rubric | PARTIALLY AVAILABLE | “Responsive Website” is named. K-36 sets passing score 75/100 and K-37 sets the rubric mechanics. Project-specific brief, criterion names, weights, minima, and submission details are not available. |
| `bakatkita-db/db/contract/schema-contract.json` | FOUND | Current contract includes Module-level `materials` and `material_progress`; it has no `lessons`, `lesson_resources`, `lesson_progress`, or `lesson_reflections` table. |
| Migrations `0001`–`0008` | FOUND | Historical migrations define the current Class-owned Module and Module-level Material/progress model. They remain unchanged and are not a target for editing. |
| Current Enrollment/Roadmap implementation | FOUND | `app/api/enrollments/route.js` creates class-bound enrollment, roadmap, and Module progress; `app/api/roadmap/route.js` returns Modules and Module materials. This is legacy Path/Class behavior, not a Lesson implementation. |
| Lesson progress/reflection API or service | NOT FOUND | Repository search found no Lesson detail/progress/reflection API, Lesson completion service, or Lesson progress table. This is an implementation gap, not an invitation to add it in this sprint. |
| Quiz/project/submission/review implementation | PARTIALLY AVAILABLE | Schema contract and migrations include the existing Module quiz, project, submission, and review graph. No corresponding participant API/service routes were found in the current `app/api` inventory. K-17 and K-35–K-42 remain the product rules. |
| General Lesson resource/file delivery authorization | NOT VERIFIED | `files.uploaded_by` references a User and existing Materials can reference a File. Current API inventory only includes a fixed `/api/videos/video1` route; no general Lesson-resource authorization/delivery route was found. This does not prove there is no external storage or deployment behavior. |

### 2.1 Important source discrepancy: publication gate

The Sprint 4D task text describes the question of publishing a Lesson without criteria as an OPEN ISSUE. The actual working-tree Decision Log resolves that question in K-41: every **required** Lesson must have structured, server-verifiable completion criteria; publication validation must reject a CurriculumVersion if any required Lesson lacks valid criteria, leaving the Version `DRAFT`. Section F also labels the earlier blocker “RESOLVED BY K-41.” This specification follows the actual Decision Log as instructed and does not preserve the outdated open-issue premise.

K-41 does not specify which Lessons are required versus optional, allowed criterion types, the criteria schema, or all validation details. Those questions remain open. Do not interpret “required Lesson” as “every row is automatically required” until the curriculum’s required/optional status is decided.

## 3. Decision traceability

| Decision | Application in this specification | Status |
|---|---|---|
| K-03 | Program 01 remains the pilot target: five Modules, 25 Lessons. Other Programs are outside this content scope. | DECIDED |
| K-04 | Module and Lesson order is linear and follows `position`; it is not reordered by Skill Gap. K-04 is not a publication rule. | DECIDED |
| K-10 | COMPLETED/ARCHIVED enrollment can read content bound to its Version, without order limits; mutations are denied. Access follows enrollment and Version state, not Class state. | DECIDED |
| K-12 | Per-Lesson criteria follow the Lesson content type and are server-validated. No manual completion, watch percentage, or client completion authority. Until criteria are approved, progress accepts `START` only. | DECIDED; criteria details OPEN |
| K-13 | One unscored plain-text reflection per `(enrollment, lesson)`; available after START, editable while ACTIVE, latest answer is current, configured trimmed length limit, read-only after COMPLETED/ARCHIVED, owner-only; no pilot revision-history table or mentor access. | DECIDED; configured initial value awaits confirmation under Decision Log §B |
| K-14 | For ACTIVE enrollment, Lesson N unlocks only after Lesson N-1 is COMPLETED. Lock is computed per request. START on a locked Lesson returns 409 and only title/state may be shown. A completed Lesson may be reopened while ACTIVE. | DECIDED |
| K-15 | A Module is COMPLETED only after all required Lessons and required learning evaluations are satisfied. The server is the sole decider and updates completion in the same transaction as the final Lesson completion; Module 05 also waits for Final Project approval only if it is an approved Module-completion condition. | DECIDED; whether Project approval is a Module 05 condition remains OPEN unless approved elsewhere |
| K-16 | Program roadmap order copies `modules.position`; Module N+1 opens after Module N completes. Legacy Path ordering and saved roadmaps remain unchanged. | DECIDED |
| K-17 | Lesson knowledge check is an unscored reflection. Scored quiz stays at Module level using existing quiz tables. | DECIDED |
| K-30 | Only PUBLISHED Lessons/resources are returned, from an enrolled Version that is PUBLISHED or ARCHIVED. Server validates external URLs and files. | DECIDED; exact resource publication representation is OPEN |
| K-32–K-34 | Version publication is atomic; immutable published content is corrected through a new Version; Class and Version publish as a pair. | DECIDED |
| K-35 | Final Project submission eligibility Gate A is separate from submission lifecycle checks and post-submission mentor review. | DECIDED |
| K-36–K-38 | Final Project passing score is 75/100; rubric mechanics are fixed while per-project criterion details remain unavailable; submission artifact ownership rules apply to learner submissions. | DECIDED; project-specific rubric/brief OPEN |
| K-39 | CareerPath → Program → CurriculumVersion → Module → Lesson; Module belongs to CurriculumVersion, Enrollment remains anchored by `class_id`. | DECIDED |
| K-40 | Program completion requires all required learning and Final Project approval. Program 01’s project is named “Responsive Website”; no milestone system is introduced. | DECIDED |
| K-41 | Publication validates structured, server-verifiable criteria for every required Lesson; missing/invalid criteria reject publication and leave the Version DRAFT. No new status or unapproved database column is authorized. | DECIDED; criterion vocabulary/representation OPEN |
| K-01, K-30, K-32–K-34, K-39 | Published CurriculumVersion content is immutable; learner progress remains attached to the original enrollment/Class/Version and is never moved to a newer Version. | DECIDED |

## 4. Conceptual Lesson content specification

The following is a conceptual model. It is not a database column list and does not finalize storage.

| Element | Purpose | Decision status | Notes |
|---|---|---|---|
| Lesson identity | Stable identity for a Lesson within its curriculum content | PROPOSED | A Lesson belongs to one Module; stable IDs are a technical design topic. No Lesson table exists in the current contract. |
| Module ownership | Connect the Lesson to its Module and therefore its CurriculumVersion | DECIDED | K-39: Version owns Modules; Module owns Lessons. A Lesson must not be Class-owned directly. |
| Lesson position | Define linear order within a Module | DECIDED | K-04/K-14; use position, not Skill Gap or another derived order. Whether position is unique/positive is a schema proposal, not a new decision here. |
| Lesson title | Display name | NOT AVAILABLE for detailed content approval | 25 titles/order are present in the Program 01 proposal document; title availability does not imply content approval. |
| Lesson summary | Short description | NOT AVAILABLE | No approved summary source found. |
| Lesson content | Instruction, examples, and learning activities | NOT AVAILABLE | Must come from an approved content source; do not infer it from titles or old outlines. |
| Lesson resources | Supporting text, links, and/or files | OPEN | Existing Material types and a proposed Lesson resource design are documented separately below; mapping and allowed combinations need approval. |
| Completion criteria | Machine-verifiable conditions for Lesson completion | DECIDED as a requirement; NOT AVAILABLE per Lesson | K-12/K-41. Do not fabricate criteria. Format, types, evidence, and validators remain open. |
| Lesson progress | Participant state for a Lesson in an Enrollment | PROPOSED | K-12–K-15 define behavior, but no Lesson progress table/API exists. Must bind to the participant’s enrollment and original curriculum version. |
| Reflection | Participant’s private, unscored response | DECIDED behavior; storage PROPOSED | K-13/K-17. Existing schema has no Lesson reflection table. Do not add revision history for pilot. |

## 5. Lesson Resources specification

### 5.1 What the repository supports today

The current schema contract and migration history contain `materials` owned by a Module, with `material_type` values `TEXT`, `VIDEO_LINK`, and `FILE`, plus `content_text`, `external_url`, and optional `file_id`. `material_progress` tracks a Material against a Module progress record. The roadmap API returns Module-level materials. These facts establish the existing legacy Material model; they do **not** prove those resource types are approved for new Lesson content or that a general participant file-delivery authorization flow exists.

Sprint 4B proposes a separate `lesson_resources` concept with `TEXT`, `VIDEO_LINK`, and `FILE`, ordering and source fields. It is a proposal only. No table or DDL is created by Sprint 4D.

### 5.2 Resource inventory

| Resource type | Source | Structure needed conceptually | Status | Notes |
|---|---|---|---|---|
| `TEXT` | Current `materials` enum and Sprint 4B candidate | Text body/content and display order | PROPOSED for Lesson use | Legacy Module support exists; no approved Lesson resource instance/content was found. |
| `VIDEO_LINK` | Current `materials` enum and Sprint 4B candidate | External URL, title, order, and publication/access validation | PROPOSED for Lesson use | No provider, hosting integration, or supported external provider is established. No watch percentage may be completion evidence (K-12). |
| `FILE` | Current `materials` enum and Sprint 4B candidate | File reference, title, order, and access validation | PROPOSED for Lesson use | `files.uploaded_by` identifies an uploader and existing Material has a File FK. This alone does not define learner access, content ownership, storage authorization, or licensing. |
| Other types | No approved source found | OPEN | OPEN | Do not add embeds, quizzes, code runners, attachments, or other types by assumption. |

### 5.3 Resource rules and open validation points

- A resource is supporting content, not a completion criterion. Viewing, downloading, or linking a resource cannot mark a Lesson complete unless an approved criterion explicitly defines server-verifiable evidence; no such per-Lesson criterion is available here.
- A Lesson resource belongs to its Lesson; Lesson belongs to Module; Module belongs to CurriculumVersion. Enrollment through `class_id` pins the learner to the Version. This follows K-39 and the Sprint 4B relationship design; exact future FKs remain unimplemented.
- Resource order should be explicit and stable within its Lesson. The precise key/constraint is a design proposal to review, not an approved schema change.
- K-30 requires the server to validate URLs and files and return only PUBLISHED resources from an enrolled PUBLISHED/ARCHIVED Version. The URL allowlist/validation method, file state checks, content moderation integration, signed/access-controlled delivery, and takedown exceptions are not implemented or fully specified here.
- Do not reuse K-38 learner-submission file ownership as the rule for course content files. Course-resource uploader/owner and learner access are separate concerns. K-38 requires a learner’s own completed upload for a submitted project artifact; that does not establish who owns a published lesson asset.
- Invalid, unavailable, unauthorized, or unapproved resources must not be represented as working content. Exact error codes and whether incomplete optional resources block publication are OPEN; K-41 only decides the completion-criteria gate.

## 6. Completion Criteria specification

### 6.1 Settled rules

K-12 establishes that each Lesson’s completion criteria are determined according to its content type, included in the Lesson Content Specification, and validated on the server. The client cannot submit a final `COMPLETED` decision. Manual completion toggles and video-watch percentage as a completion source are prohibited. Until criteria are approved, the progress API accepts `START` only.

K-41 separately establishes a **publication gate**: the server must validate structured, server-verifiable criteria for every required Lesson. If any such criteria is absent or invalid, publication is rejected and the CurriculumVersion remains `DRAFT`. This is already decided in the current Decision Log; the Sprint 4D prompt’s characterization of this question as unresolved is stale. K-41 does not authorize inventing criterion types, changing the schema, or assuming all Lessons are required.

### 6.2 Per-content-type evidence matrix

No approved Program 01 Lesson content type or official criterion type was found. Consequently, the matrix deliberately leaves criterion specifics open instead of supplying guessed examples.

| Aspect | Specification | Status |
|---|---|---|
| Content type | For each Lesson, identify the approved content type from the approved Lesson Content Specification. No authoritative Program 01 per-Lesson content-type inventory was found. | NOT AVAILABLE |
| Completion condition | Must be defined per Lesson/content type in the approved Lesson Content Specification. The actual condition for each of the 25 Program 01 Lessons is unavailable. | OPEN — requires product/content approval |
| Server-verifiable evidence | Must be defined for each approved criterion. Do not treat client status, manual toggle, or watch percentage as proof. Evidence shape is not yet specified. | OPEN — requires content/technical approval |
| Validation rule | Server validates evidence against the approved criterion and enrollment-bound Lesson. Allowed criterion types and exact validators are not specified. | DECIDED principle; rule details OPEN |
| Failure response | The server must not mark the Lesson complete when evidence is absent/invalid. Exact HTTP status, error code, and response shape for criterion failure are not specified. | OPEN |
| Completion transaction | On the final required Lesson/evaluation, save Lesson completion and derive affected Module completion in the same transaction (K-15). | DECIDED |
| Approval status | Criteria must be approved and structurally valid before publication for every required Lesson (K-41). Actual Program 01 criteria have not been approved or found. | DECIDED gate; NOT AVAILABLE per Lesson |

### 6.3 Separate publication validation from learner completion validation

| Concern | When it runs | What it validates | Outcome |
|---|---|---|---|
| Publication validation | Before a CurriculumVersion can be published | Every required Lesson has present, structured, server-verifiable criteria; criteria satisfy the eventually approved structural/content rules. The publication transaction also follows the Version/Class rules in K-32–K-34/K-39. | If any required Lesson lacks valid criteria, reject publication and keep the Version `DRAFT` (K-41). |
| Learner completion validation | When learner progress is submitted | Learner is authorized for the Enrollment and Version, Lesson is unlocked, submitted evidence satisfies that Lesson’s approved criteria, and required reflection/evaluations are satisfied where applicable. | Only the server may record `COMPLETED`; otherwise retain non-complete progress. Exact failure response details remain OPEN. |

K-41 decides the existence and result of the publication gate; it does not supply the missing criterion schema, validator catalog, criteria versioning rules, content approval evidence, or which Lessons are required. The gate cannot be implemented correctly from the titles alone.

### 6.4 Storage representation options (not decisions)

Sprint 4B mentions `completion_criteria JSON NOT NULL` as a candidate only. This specification does not approve that column or any alternative schema. Any future review should compare:

| Option | Potential strengths | Risks/questions to resolve | Status |
|---|---|---|---|
| Structured JSON attached to Lesson content | Can represent structured per-Lesson data without a fixed table for each criterion shape. | Requires strict versioned schema validation, controlled supported types, audit/change handling, indexes only if needed, and tests for malformed/unknown values. Published Version immutability must preserve the original criteria. | PROPOSED only |
| Normalized criterion records | Explicit criterion identity/fields and easier relational constraints/reporting. | Requires schema for criterion types, ordering, required/optional semantics, evidence and version binding; more tables/relations and migration work. | PROPOSED only |
| Other representation | Not specified in sources. | Must preserve server validation, immutable published content, traceability and testability. | OPEN |

No criteria examples, supported criterion type names, JSON shape, or database DDL are introduced here.

## 7. Lesson Progress and state transitions

This is a conceptual learner state model. `LOCKED` and “not started” are presentation/derived states here, not proposed persisted database statuses. The current schema has no Lesson progress table, so the persisted representation still needs a separate technical contract.

| Learner-facing state | How the server derives/permits it | Mutation rule | Status |
|---|---|---|---|
| LOCKED | For ACTIVE enrollment, a Lesson is locked when any preceding Lesson in the same Module/version is not COMPLETED; Module N+1 also remains locked until Module N completes. Evaluate on every request. | START returns HTTP 409. Response may contain only title and state, with no Lesson content or resources. | DECIDED (K-14/K-16) |
| Belum dimulai | No Lesson progress exists for this Enrollment/Lesson; shown as a derived view, not a new persisted status. | An authorized START creates/records STARTED progress. Until criteria are approved, no completion operation is accepted. | START behavior DECIDED (K-12); exact storage OPEN |
| STARTED | The server has accepted START for this accessible Lesson. | ACTIVE Enrollment can update valid reflection after START. Progress can complete only after approved criteria and server evidence validation are available. | DECIDED behavior; storage/API NOT VERIFIED |
| COMPLETED | Server validated the Lesson’s approved criteria/evidence and any required evaluation/reflection. | No client-supplied status can create this state. During ACTIVE enrollment, completed Lesson can be reopened for reading; do not regress it by editing reflection. | DECIDED rule; current implementation NOT FOUND |

### 7.1 Request-time checks

1. Authenticate the participant and derive user identity from the server session, never from request data.
2. Resolve the requested Enrollment and verify it belongs to the authenticated participant. Do not accept a Lesson ID merely because it exists.
3. Resolve the Lesson through its Module and the CurriculumVersion/Class bound to the Enrollment. Do not serve a Lesson from a different Program, Version, or Enrollment.
4. Permit read access only for the bound PUBLISHED/ARCHIVED Version under K-10/K-30; never expose DRAFT content.
5. For ACTIVE enrollment, derive sequential Lesson/Module unlock on every request. A locked Lesson response excludes content/resources; START on it returns 409 (K-14).
6. For COMPLETED/ARCHIVED enrollment, allow the K-10/K-30 read-only access to its bound Version without order restrictions; reject mutations. A Class being archived does not itself revoke historical access.
7. For progress writes, accept START as specified. Reject any attempt to send a client-final COMPLETED status. Completion requires the future approved criterion validator and server-owned evidence.
8. Never copy or migrate a participant’s progress to a newer CurriculumVersion. A new enrollment/version has independent progress; the historical Enrollment remains tied to its original Class/version.

These checks describe required future server behavior, not existing APIs. The current enrollment and roadmap endpoints do not implement Lesson access.

### 7.2 Reflection interaction

Reflection is a separate private, unscored learner response (K-13/K-17), not a scored Lesson quiz and not automatically the Lesson completion criterion. It may be created after START and edited during ACTIVE enrollment. Validate plain text after trimming against configuration (initial range 20–2,000 characters is awaiting owner confirmation); do not render it as HTML. Only the Enrollment owner may read it. It becomes read-only after enrollment COMPLETED/ARCHIVED; editing it never reverses Lesson completion. At completion, server checks a valid answer only when the approved Lesson/evaluation rules require one. There is no pilot revision-history table and mentor read access is deferred.

No lesson-reflection endpoint or table was found in current implementation/schema. Exact treatment of a blank reflection when a Lesson has no reflection prompt is OPEN and must not be guessed.

## 8. Access security summary

| Boundary | Required behavior | Evidence/status |
|---|---|---|
| Participant identity | Use authenticated session identity; never trust `user_id` or completion state from client. | Product requirement; Lesson API not found. |
| Enrollment ownership | Every Lesson/progress/reflection read or mutation must verify the Enrollment belongs to the participant. | K-13/K-14 and existing class-bound enrollment model; no Lesson endpoint to verify. |
| Version ownership | Lesson must resolve through the Module/CurriculumVersion bound to the Enrollment’s Class. | K-39; target composite FK/service checks are proposal, not deployed. |
| Locked content | Return title and state only; omit all content and resources. | K-14; no Lesson detail endpoint exists. |
| Published content | Return only PUBLISHED Lesson/resources for the bound Version when Version is PUBLISHED or ARCHIVED. | K-10/K-30; resource status representation/service is absent. |
| File access | Validate file and access server-side; do not expose unrestricted storage paths. Lesson content ownership/access policy still needs definition. | K-30; current `files.uploaded_by` FK is not a full authorization proof. General Lesson file route NOT FOUND. |
| External URL | Validate server-side before returning/using the link. Allowed schemes/host policy and handling of changed/unavailable links remain OPEN. | K-30. |
| Cross-enrollment access | Reject a Lesson/progress/reflection from another participant’s Enrollment even if identifiers are guessed. | Required by ownership rules; no Lesson API exists to test. |
| Progress immutability/history | Keep existing progress bound to original Enrollment/Class/Version; never transfer it to a new Version. | K-01/K-10/K-30/K-32–K-34/K-39; target Lesson tables absent. |

## 9. Module Completion

K-15 is the authority for Module completion. One server-side function must derive the Module state. A Module is complete only after all required Lessons and all required learning evaluations are complete. The final Lesson progress change and resulting Module completion must commit atomically in one transaction. Do not expose a client endpoint that sets Module `COMPLETED`.

For Module 05, Project approval is an additional Module-completion requirement only if approved as such; K-15 leaves that condition conditional. K-40 separately requires Final Project approval for **Program completion**. Do not collapse Module completion, Final Project approval, submission eligibility, submission lifecycle, mentor review, and Program completion into one status.

The existing `module_progress` table is Class/Module-bound and current Enrollment/Roadmap service creates progress from legacy Modules. There is no Lesson progress table or Lesson completion service. A new transaction/service and version-aware relational contract are future implementation requirements, not present behavior.

## 10. Program 01 — inventory of 25 Lessons

The only located Program 01 Lesson list is `PROGRAM_01_HTML_CSS_CURRICULUM.md`. It supports titles and order, not substantive content. The Module title groups and lesson rows below reproduce only those names; they do not imply that they are approved lesson specifications.

| Module | Lesson Position | Lesson Title | Content Source | Resource | Completion Criteria | Readiness |
|---|---:|---|---|---|---|---|
| 01 — Introduction to Web Development | 1 | Introduction to Web Development | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 01 — Introduction to Web Development | 2 | How the Web Works | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 01 — Introduction to Web Development | 3 | Development Environment Setup | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 01 — Introduction to Web Development | 4 | Introduction to HTML & CSS | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 01 — Introduction to Web Development | 5 | Web Standards, Validation & Accessibility | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 02 — HTML Fundamentals | 1 | HTML Document Structure | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 02 — HTML Fundamentals | 2 | HTML Text & Formatting | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 02 — HTML Fundamentals | 3 | Links, Images & Lists | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 02 — HTML Fundamentals | 4 | Tables & Forms | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 02 — HTML Fundamentals | 5 | Semantic HTML | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 03 — CSS Fundamentals | 1 | Introduction to CSS | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 03 — CSS Fundamentals | 2 | Selectors & Specificity | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 03 — CSS Fundamentals | 3 | Colors & Typography | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 03 — CSS Fundamentals | 4 | CSS Box Model | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 03 — CSS Fundamentals | 5 | Backgrounds & Borders | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 04 — Layout & Responsive Design | 1 | CSS Display & Positioning | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 04 — Layout & Responsive Design | 2 | CSS Flexbox | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 04 — Layout & Responsive Design | 3 | CSS Grid | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 04 — Layout & Responsive Design | 4 | Responsive Web Design | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 04 — Layout & Responsive Design | 5 | Website Layout Optimization | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 05 — Final Project: Responsive Website | 1 | Project Brief & Planning | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 05 — Final Project: Responsive Website | 2 | Website Structure Implementation | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 05 — Final Project: Responsive Website | 3 | Styling & Responsive Implementation | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 05 — Final Project: Responsive Website | 4 | Testing & Quality Review | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 05 — Final Project: Responsive Website | 5 | Final Project Submission | Program 01 curriculum map: title/order only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |

**Inventory result:** 25/25 titles and positions found; 0/25 detailed Lesson content packages found; 0/25 approved Lesson resources found; 0/25 per-Lesson completion criteria found in the inspected sources. Every row is **NOT READY** for publication. This status reports missing evidence; it does not establish a new product status.

The Module 05 Lesson named “Final Project Submission” remains a Lesson title in the source list. It is not the Final Project entity, a submission record, Gate A, a mentor review, or evidence that the learner has submitted a project. Its content and completion rule are unavailable and must follow K-12/K-14 after approval. The “Responsive Website” Final Project is a separate project at Module 05 under K-18/K-35–K-40.

## 11. Quiz and Final Project boundaries

- **Lesson completion:** K-12 criteria are evaluated server-side. A client cannot mark a Lesson complete.
- **Reflection/knowledge check:** one unscored reflection under K-13; a Lesson knowledge check is not a scored quiz (K-17).
- **Scored quiz:** remains at Module level, using existing `quizzes` tables and K-17 attempt rules. Do not add Lesson quiz tables/endpoints or expose answer keys.
- **Module completion:** follows K-15; required Lessons and required learning evaluations must be complete. Final Project approval is an extra Module 05 condition only if that condition is approved.
- **Final Project:** Program 01 is named “Responsive Website” (K-40). The brief and detailed project rubric are not available. K-35 Gate A checks only learner/enrollment access, required Module 05 Lessons, and required Module 05 learning evaluations; it is separate from Submission Lifecycle Validation and post-submission mentor review.
- **Project assessment:** K-36/K-37 define a 75/100 pass and rubric calculation mechanics, but not Program 01 criterion names/weights/minima. K-38’s learner-owned uploaded file rule applies to a project submission artifact, not automatically to course Lesson resources.
- **Program completion:** K-40 requires all required Lessons/evaluations in Modules 01–05 and an APPROVED Final Project, plus other agreed Program prerequisites. Project approval alone is insufficient.

No new quiz, submission, review, or rubric system is proposed.

## 12. Lesson publication readiness

### 12.1 Requirements already decided

- Published CurriculumVersion content is immutable; corrections require a new Version (K-01/K-32–K-34).
- The published Version and its Class are published atomically under the decided lifecycle; enrollment remains through `class_id` (K-32–K-34/K-39).
- Only PUBLISHED Lesson/resources are returned to learners from an enrolled PUBLISHED or ARCHIVED Version; server validates URLs/files (K-30).
- Every required Lesson must have structured, server-verifiable criteria at publication. If any is missing or invalid, publication is rejected and the Version remains DRAFT (K-41).
- Criteria must be server validated for learner completion, and no client/manual/watch-percentage completion authority is allowed (K-12).
- Mentor ownership/moderation and distinct author/reviewer/approver are controlled by K-27–K-29; no new role or approval workflow is created here.

### 12.2 Items still requiring sources or decisions

- Identify which Lessons are required; K-41 uses this term but the Program 01 source does not classify required/optional Lessons.
- Provide approved content, learning outcomes, activities, expected outputs, and criterion/evidence per Lesson.
- Approve supported criterion types, structural schema, validator behavior, versioning/audit approach, and failure response details.
- Decide whether incomplete resources block publication. K-41 makes missing criteria a blocker but does not state that every resource must exist before publication.
- Identify who provides/approves lesson content within existing K-27–K-29 moderation roles; do not add a role or approval state.
- Define URL and file delivery validation, content rights/source review, inaccessible resource behavior, and any recurring external-link checks.
- Decide how corrections to published content are prepared as a new Version, preserving K-01 immutability and existing Enrollment history.
- Complete and approve the “Responsive Website” brief, detailed rubric, criteria, and submission instructions separately from ordinary Lesson content.

### 12.3 Program 01 readiness checklist

| Check | Requirement | Current result |
|---|---|---|
| Curriculum identity and target | 5 Modules / 25 Lessons (K-03) | FOUND as a curriculum-map target |
| Lesson titles and order | Use the located Program 01 source | FOUND: 25/25 |
| Required/optional classification | Explicit curriculum source | NOT AVAILABLE |
| Approved lesson content | Source per Lesson | NOT AVAILABLE: 0/25 detailed packages |
| Resource source/permission | Approved resource and rights evidence | NOT AVAILABLE: 0/25 |
| Structured server-verifiable criteria | Each required Lesson (K-41) | NOT AVAILABLE: 0/25 criteria found |
| Publication validator and evidence contract | Server contract and approved types | NOT VERIFIED / NOT IMPLEMENTED |
| Final Project “Responsive Website” brief/rubric | Separate from Lesson content | PARTIALLY AVAILABLE by name only; details missing |
| Version/Class publication and immutability | K-01/K-32–K-34/K-39 | DECIDED, implementation not verified here |

**Conclusion: Program 01 is NOT READY for publication.** Completing this document does not make any Lesson or CurriculumVersion publishable.

## 13. Open decisions, risks, and dependencies

| ID | Open item | Why it remains open / dependency |
|---|---|---|
| O-4D-01 | Required versus optional Lessons in Program 01 | K-41 gates each required Lesson but does not classify the 25 rows. Needed to define the publication set and completion denominator. |
| O-4D-02 | Approved source package and detailed content for each Lesson | Current source has title/order only. Requires content owner/SME material and approval. |
| O-4D-03 | Completion criterion types, evidence, validator and failure contract | K-12/K-41 decide the requirement and authority, not the criteria catalog or implementation contract. Needed before learner completion can advance past START. |
| O-4D-04 | Criteria storage and versioning | JSON and normalized records are only design options. Must preserve testability, auditability and immutable published Version behavior. |
| O-4D-05 | Lesson resource type approval and content mapping | Existing Module Materials do not prove Lesson resource scope. No Program 01 resources found. |
| O-4D-06 | Resource file ownership/access and URL policy | K-30 requires server validation, but generalized delivery/access rules are not implemented or fully specified. Distinguish course assets from learner-owned submission files. |
| O-4D-07 | Lesson progress/reflection schema and APIs | No Lesson tables or APIs exist. Design must bind progress to owned Enrollment and original Class/Version; no migration is authorized in this Sprint. |
| O-4D-08 | Module 05 Project approval as a Module completion condition | K-15 is conditional; K-40 unambiguously requires approval for Program completion. Do not infer that the Project must be Module completion evidence without approval. |
| O-4D-09 | Program 01 Final Project brief and rubric | Project name, score threshold and rubric mechanics exist; project-specific criteria/content/submission instructions do not. |
| O-4D-10 | Reflection initial character configuration confirmation | K-13 gives the initial 20–2,000 range but Decision Log §B says these initial values await confirmation; implement from configuration, not hardcode, after confirmation. |

**Risks:** guessing criteria can incorrectly award completion or block a valid learner; incomplete ownership checks can leak content/progress across enrollments; moving progress to a new Version breaks historical learning evidence; using the legacy Module Material model as if it were Lesson content blurs ownership and publication; conflating the Module 05 lesson “Final Project Submission” with project submission lifecycle bypasses K-35/K-38 controls.

## 14. Recommended next sprint sequence

1. Obtain the Product Owner/content SME’s approved Program 01 lesson content source and required/optional classification.
2. Specify and approve criterion types, per-Lesson evidence/validators, and learner-facing failure behavior without hardcoding assumptions.
3. Specify Lesson resource formats, source/licensing and file/URL authorization separately from learner submission artifacts.
4. Review criteria representation and Lesson progress/reflection relationships against the Sprint 4B–4C technical design, preserving `class_id` enrollment and Version-bound history.
5. Specify the Lesson completion service/API transaction, request-time lock/ownership checks, and Module completion interaction under K-12–K-17.
6. Obtain the separate “Responsive Website” project brief and project-specific rubric configuration; confirm whether Project approval is a Module 05 completion condition, while retaining the K-40 Program gate.
7. Only after the specifications and owner approvals are complete, prepare an implementation/migration proposal for explicit review. This document itself authorizes no implementation.

## 15. Conclusion

The repository supports a reliable inventory of 25 Program 01 Lesson titles and their order, but not publication-ready Lesson content, resources, or criteria. The current Decision Log already settles the publication gate in K-41: all **required** Lessons need structured, valid, server-verifiable criteria or publication is rejected. Which Lessons are required and what each criterion must check remain unresolved. Lesson progress, reflections, resource delivery, and completion services are not present in the current schema/API implementation. Program 01 and its “Responsive Website” Final Project are therefore **NOT READY** for publication or end-to-end Lesson completion.

No source document was changed, no Decision Log entry was added/edited, and no application/database implementation is authorized by this specification.
