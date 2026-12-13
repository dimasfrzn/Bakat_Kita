# Phase 04.1 — Program 01 Pilot Review and Content Standard Refinement

**Document ID:** `PHASE_04_1_TF09`  
**Revision:** 0.2  
**Date:** 2026-12-01  
**Status:** `DRAFT — FOR PO/SME REVIEW`  
**Related document:** `docs/phase-04/PHASE_04_1_PROGRAM_01_CONTENT_STANDARD_AND_PILOT.md` (TF 08)  
**Scope:** Documentation review and controlled refinement analysis only  
**Approval status:** Seven explicit PO decisions for the Content Standard structure and pilot design were recorded in the PO review conversation on 2026-12-01. SME validation and operational editorial-governance details remain open.

---

## 1. Document Control

This document records the technical review and subsequent explicit PO decisions for the TF 08 Content Standard and the single pilot Lesson `html-css-fundamentals-s1-m1`. It distinguishes previously approved baseline decisions, seven new conceptual PO decisions, review findings, SME-dependent items, and recommendations. It does not grant SME validation, approve full Lesson content, authorize publication, or approve physical implementation.

TF 08 remains `DRAFT — FOR PO/SME REVIEW` and has not been modified. This TF 09 document remains `DRAFT — FOR PO/SME REVIEW`; it records explicit PO decisions made during the review conversation, but those decisions do not constitute SME validation or approval of complete Lesson content.

### 1.1 Review status vocabulary

| Status | Meaning in this document |
|---|---|
| `APPROVED` | An explicit PO decision is recorded with its decision ID and evidence context. It may be a previously approved baseline decision or a new conceptual decision recorded in this TF 09 review log. It does not imply SME validation or implementation approval. |
| `REVISION REQUIRED` | The reviewed draft has a concrete issue to address before the relevant item can be considered for approval. |
| `OPEN` | No explicit decision or adequate evidence is available. |
| `PROPOSED RECOMMENDATION` | A recommendation for PO/SME consideration; not an approved rule. |
| `NOT PROVIDED` | The inspected source does not provide the information. |
| `NOT VERIFIED` | The information or condition cannot be established from inspected evidence. |
| `NOT APPLICABLE` | The item does not apply to the review context. |

`APPROVED` is used for previously approved baseline decisions and the seven explicit PO decisions recorded in §5. The new decisions are limited to conceptual structure, pilot objectives, outline, prerequisites, learning activities, resource policy, and editorial workflow. SME validation and operational details remain separately identified as OPEN.

## 2. Review Scope and Baseline

### 2.1 Review scope

The primary baseline is TF 08, specifically its Content Standard (§5), Content Quality Standard (§6), pilot identity and template (§§7–8), review checklists (§8.9–8.10), and limitations (§12). The current JSON and relevant Phase 04.1 decision/readiness records were checked for source consistency and approval evidence.

The review covers the ten content components in TF 08, its quality dimensions, and the s1-m1 pilot’s identity, objectives, outline, prerequisites, examples/practice, resource policy, completeness, and editorial readiness. It also records seven explicit PO decisions made after the initial TF 09 review. It does not author a full Lesson body, alter curriculum source data, or modify TF 08.

### 2.2 Approved baseline retained

| Baseline | Status and evidence |
|---|---|
| All 25 Program 01 pilot Lessons are Required; Required status is separate from content approval and publication readiness. | `APPROVED` — PO-H06, [Implementation Readiness Checklist §B](/C:/laragon/www/bakatkita/docs/phase-04/PHASE_04_1_IMPLEMENTATION_READINESS_CHECKLIST.md:31). |
| Structured learner-facing content contract; editorial/internal-review separation. | `APPROVED` — O-02, [Implementation Readiness Checklist §B](/C:/laragon/www/bakatkita/docs/phase-04/PHASE_04_1_IMPLEMENTATION_READINESS_CHECKLIST.md:32). Physical details remain open. |
| Hybrid Relational Model and its conceptual Lesson Content, ordered objectives/sections, sole LessonResource role, and separated editorial data. | `APPROVED CONCEPTUAL BASELINE` — reflected in TF 08 §3.1 and this task’s approved baseline. It does not approve physical fields or thresholds. |
| Alternative C; no automatic equivalence or mapping from legacy Material/progress to Lesson entities. | `APPROVED` — [Implementation Readiness Checklist §B](/C:/laragon/www/bakatkita/docs/phase-04/PHASE_04_1_IMPLEMENTATION_READINESS_CHECKLIST.md:28). |
| Quiz and Project remain Module-level; no mapping to a Program 01 pilot Lesson. | `APPROVED` — O-07, [Implementation Readiness Checklist §B](/C:/laragon/www/bakatkita/docs/phase-04/PHASE_04_1_IMPLEMENTATION_READINESS_CHECKLIST.md:35). |
| K-41 has exactly four approved categories; K-41 design is excluded from this review. | `APPROVED BASELINE / OUT OF SCOPE` — [Implementation Readiness Checklist §B](/C:/laragon/www/bakatkita/docs/phase-04/PHASE_04_1_IMPLEMENTATION_READINESS_CHECKLIST.md:43). No criteria, evidence mapping, or validators are added here. |
| Published follows the containing CurriculumVersion lifecycle; no independent Lesson publication lifecycle. | `APPROVED BASELINE` — PO-H06 and TF 08 §§3.1, 5.1. The editorial workflow below treats `Published` as inherited/effective only. |

### 2.3 Evidence limitations

The initial repository review did not find a separate PO/SME approval record. Subsequent explicit PO decisions were provided directly in the review conversation and are recorded in §5 with decision IDs; they are not represented as repository artifacts or SME sign-off. The JSON proves only its stored source values. The DTO proves only transformation logic. The seeder describes a target for legacy Module/Material records and is not evidence of execution or a Lesson mapping. No database inspection or runtime verification was performed.

## 3. Content Standard Review

The seven-part core Lesson Content Standard structure is now APPROVED by explicit PO decision TF09-PO-01: Learning Objectives, Core Learning Content, Instructional Material Sections, Examples, Practice/Learning Activities, Supporting Resources, and Editorial and Content Review. The other TF 08 authoring elements—Lesson Overview/Learning Context, Instructions/Learning Guidance, and Lesson Summary—remain supporting/contextual elements; this PO decision does not make them additional core components or universally mandatory. Approval is limited to the seven-part structure; detailed authoring rules, thresholds, universal minimums, and workflow operation are not thereby approved. “Required” below describes the approved conceptual content contract only where stated; it does not establish a physical field or publication-completeness rule.

| Component | Current Baseline | Review Finding | Recommendation | Status |
|---|---|---|---|---|
| Lesson Overview / Learning Context | Supporting/contextual authoring element in TF 08; identity, short description, Stage and context are separated. | Not one of the seven core components explicitly approved by TF09-PO-01. Learning context and prerequisites could duplicate the short description unless each has a distinct purpose. Pilot prerequisite is decided in TF09-PO-04. | Keep it as a supporting field if useful; use Stage goal only as context and record prerequisites separately. | SUPPORTING ELEMENT; detailed guidance PROPOSED RECOMMENDATION |
| Learning Objectives | Objectives are learner outcomes, distinct from Stage goals; the pilot objective has been separated into two draft outcomes by PO decision TF09-PO-02. | The two-outcome separation is approved. Exact wording, technical accuracy, scope, and objective-to-content coverage still require SME validation. Minimum counts and acceptance thresholds remain undecided. | Retain two distinct draft objectives for s1-m1; SME validates wording and coverage before final content authoring. Do not impose a universal minimum count or scoring rule. | Structure APPROVED; pilot objective separation APPROVED; wording SME REVIEW OPEN |
| Core Learning Content | Introduction, explanation, steps, examples, notes, and common mistakes are candidate content elements. | Supports conceptual explanation and demonstrations, but TF 08 does not define the relationship between “core content” and sections consistently enough to prevent duplicate body text. | Treat core content as the instructional package; sections organize that package. Use explanation within sections rather than requiring a second duplicate full body. Set completeness against approved objectives during authoring review. | PROPOSED RECOMMENDATION; review threshold OPEN |
| Instructional Material Sections | Multiple ordered sections are supported when needed; no fixed count is imposed. The three-part s1-m1 outline is approved as an initial framework by TF09-PO-03. | Topic-dependent flexibility is retained. Section purpose, exact sequence details, objective coverage, and technical scope still require SME validation. | Retain the approved three-part outline as the review baseline; SME validates details before full content authoring. | High-level structure APPROVED; pilot outline framework APPROVED; details SME REVIEW OPEN |
| Examples | Worked/code examples are suggested; PO decision TF09-PO-05 approves a demonstration using a simple HTML document and explanation of its basic parts. | The demonstration approach is approved, but the actual code, explanation, technical correctness, and objective coverage remain to be authored and SME-reviewed. | Keep the example as a demonstration distinct from independent practice; SME reviews the eventual code and explanation. | Approach APPROVED; concrete example SME REVIEW OPEN |
| Practice / Learning Activities | PO decision TF09-PO-05 approves independent identification of basic parts in a supplied simple HTML document. | The practice approach is approved. The supplied document, learner instructions, expected output, feedback/self-check, and difficulty remain unspecified. | Develop a bounded practice after SME validates the objectives and outline. Keep it distinct from scoring/completion rules; K-41 remains excluded. | Approach APPROVED; task details SME REVIEW OPEN |
| Instructions and Learning Guidance | Supporting authoring element in TF 08; steps, constraints, materials, and deliverables are suggested where applicable. | Not a separate core component in the seven-part structure approved by TF09-PO-01; its placement relative to section explanation and practice remains flexible. | Place guidance next to the related section/activity where useful; avoid duplicating learner instructions in editorial metadata. | SUPPORTING ELEMENT; placement PROPOSED RECOMMENDATION |
| Supporting Resources | LessonResource remains the sole File/URL locator. PO decision TF09-PO-06 makes video an optional supporting resource, not a required learning component. | The optional-video policy is approved. `video1.mp4` remains an unverified filename; it is not approved or required. If selected for use, its identity, rights, locator, availability, readiness, and relevance must be verified. | Keep video optional. The pilot must remain understandable without it. Verify any actual resource before linking it through LessonResource. | Locator boundary and optional-video policy APPROVED; `video1.mp4` NOT VERIFIED |
| Lesson Summary | Optional supporting element proposed in TF 08. | Not one of the seven core components approved by TF09-PO-01 and not established as mandatory. It could duplicate the overview if it only repeats the description. | Keep it conditional; include only when a recap reinforces the taught concepts. | SUPPORTING ELEMENT; requirement OPEN |
| Editorial and Content Review | PO decision TF09-PO-07 approves the conceptual sequence Draft → In Review → Changes Required (when needed) → Approved → Published. `Proposed` is not a separate stage in the approved sequence. | Conceptual sequence and inherited publication boundary are approved. Authorized actors, approval evidence, transition rules, revision history, and retention remain unresolved. | Retain the approved conceptual sequence. `Published` is only the effective state inherited from CurriculumVersion; do not create an independent Lesson publication status. Define operational authority/evidence separately before implementation. | Conceptual workflow APPROVED; operational governance OPEN |

### 3.1 Quality dimension review

TF 08’s ten dimensions—Accuracy, Completeness, Clarity, Learning progression, Practical relevance, Consistency, Resource validity, Editorial readiness, Accessibility, and Maintainability—remain suitable review dimensions. The high-level component structure is APPROVED by TF09-PO-01, but these dimensions’ detailed minimum expectations and any overall acceptance threshold remain `PROPOSED STANDARD` / OPEN. The conceptual editorial sequence is approved by TF09-PO-07; actual authorized actors and approval evidence still require governance definition. This review does not invent roles or assert that an operational workflow exists.

## 4. Pilot s1-m1 Review

| Review Area | Existing Information / PO Decision | Finding | Required Action | Status |
|---|---|---|---|---|
| Identity | `html-css-fundamentals-s1-m1`; Pengenalan Web & HTML; Stage Dasar HTML; order 1. JSON source lines 28–34. | Consistent between TF 08 and current JSON. This source ID is not established as a physical Lesson ID or legacy Material ID. | Preserve source values and identity boundary. | APPROVED BASELINE / SOURCE-VERIFIED |
| Requiredness | JSON has `status: required`; PO-H06 says all 25 pilot Lessons are Required. | Correctly distinct from editorial/content readiness. It does not imply publication approval. | Retain Required; do not infer content completeness. | APPROVED |
| Short description | “Cara kerja web, browser, dan struktur dasar dokumen HTML.” | Relevant orientation, but insufficient as full instructional content. | Keep labeled as short description; do not promote to body or objectives. | SOURCE-VERIFIED |
| Stage alignment | Stage goal: “Memahami struktur dokumen HTML dan elemen-elemen utamanya.” | Broadly aligned with the pilot title/description, but it is not a per-Lesson objective and does not determine lesson scope by itself. | SME confirms the exact contribution of s1-m1 to the Stage goal and boundaries with later Lessons. | SME REVIEW OPEN |
| Learning objectives | PO decision TF09-PO-02 approves two separate draft outcomes: (1) explain HTML’s role in building a web page; (2) identify basic parts of an HTML document. | Separation into two outcomes is approved. The wording is a working draft, not SME-validated final wording. | SME validates accuracy, scope, terminology, observability, and coverage before final objective approval. | STRUCTURE APPROVED; WORDING SME REVIEW OPEN |
| Instructional outline | PO decision TF09-PO-03 approves three initial parts: (1) Introduction to Web and Browser; (2) Role of HTML in the Web; (3) Recognizing Basic HTML Document Structure. | The learning progression from context to HTML’s role and then document structure is approved as the initial framework. Exact section purposes, scope boundaries, transitions, and objective coverage remain open for SME review. | SME validates the sequence and detail; keep network/server depth bounded to what is necessary for the introductory context. | FRAMEWORK APPROVED; DETAILS SME REVIEW OPEN |
| Prerequisites | PO decision TF09-PO-04: basic computer use and basic browser use; no prior HTML/CSS experience required. | The prerequisite policy is decided. It does not specify a particular operating system, editor, or setup. | Preserve this prerequisite; identify any additional setup only if SME demonstrates it is necessary and obtains the relevant decision. | APPROVED — PO DECISION |
| Example | PO decision TF09-PO-05 approves a demonstration of a simple HTML document with explanations of its basic parts. | Approach is approved; no final code sample or explanation has been authored or technically reviewed. | SME authors/reviews the sample and checks alignment with the two objectives. | APPROACH APPROVED; CONTENT SME REVIEW OPEN |
| Practice | PO decision TF09-PO-05 approves an independent task in which learners identify basic parts in a supplied simple HTML document. | Approach is approved; the supplied input, detailed instructions, expected output, and self-check remain open. | Develop and SME-review the task after objective wording and outline details are validated. Do not treat it as K-41 evidence. | APPROACH APPROVED; CONTENT SME REVIEW OPEN |
| Resources | PO decision TF09-PO-06 makes video optional, not required. JSON contains `video_file: video1.mp4`; seeder source does not map it to `files.id` or an HTTP(S) URL. | The optional-video policy is approved. The filename is not evidence that the file exists, opens, is relevant, has rights, or is approved. Because video is optional, its verification is not a prerequisite for learning without video. | The pilot must remain complete without video. If `video1.mp4` or another resource is selected, verify asset, rights, locator, readiness, and relevance before use. | OPTIONAL RESOURCE POLICY APPROVED; FILE NOT VERIFIED |
| Content completeness | No complete body, final section text, reviewed code example, final practice instructions, or SME-approved content package is present in the reviewed pilot. | PO decisions establish a usable content direction but do not supply the full instructional content. | Develop content only after SME validation of objectives and outline; then review the complete pilot package. | REVISION / AUTHORING WORK REMAINS |
| Editorial readiness | PO decision TF09-PO-07 approves a conceptual Draft → In Review → Changes Required (if needed) → Approved → Published sequence. No pilot content approval evidence exists. | Conceptual workflow is approved, but authorized actors, evidence, transition rules, revision history, and the pilot’s actual review status are not established. Published remains inherited from CurriculumVersion. | Define operational authority/evidence and record the actual review outcome for a specific content revision. | CONCEPTUAL WORKFLOW APPROVED; OPERATIONAL DETAILS OPEN |

## 5. PO/SME Decision Log

This log separates previously approved Phase 04.1 baseline decisions from the seven new explicit PO decisions recorded during the review conversation on 2026-12-01. The new decisions are attributed to the PO review conversation; they are not presented as repository meeting minutes or SME sign-off. SME validation and operational governance remain separate.

| Decision ID | Review Topic | Finding / Feedback | Decision | Status | Evidence | Follow-up |
|---|---|---|---|---|---|---|
| TF09-DEC-001 | Program 01 Required status | All pilot Lessons are Required; this does not mean content is complete or approved. | Preserve PO-H06; no re-decision requested. | APPROVED | Implementation Readiness Checklist §B, PO-H06; TF 08 §3.1. | Apply independently from editorial review. |
| TF09-DEC-002 | Learner-facing content contract | Core content, objectives, materials, guidance, and resources are in the approved conceptual contract; editorial metadata is separate. | Preserve O-02; physical fields and workflow persistence remain open. | APPROVED | Implementation Readiness Checklist §B, O-02; TF 08 §3.1. | Do not infer physical schema. |
| TF09-DEC-003 | Hybrid Relational Model | Lesson Content, ordered objectives, sections where needed, and LessonResource roles are conceptual baseline only. | Preserve approved model; no physical declarations are decided here. | APPROVED CONCEPTUAL BASELINE | TF 08 §§3.1, 5; approved PO baseline. | Continue authoring-standard review separately from schema design. |
| TF09-DEC-004 | Legacy entity preservation | Dedicated Program learning entities coexist with legacy entities; no automatic mapping/backfill/replacement. | Preserve Alternative C. | APPROVED | Implementation Readiness Checklist §B, Alternative C; TF 08 §3.1. | No legacy Material-to-Lesson identity mapping. |
| TF09-DEC-005 | Quiz/Project boundary | Quiz and Project remain Module-level; no mapping to Program 01 Lessons. | Preserve O-07. | APPROVED | Implementation Readiness Checklist §B, O-07; TF 08 §3.1. | No new mapping or K-41 relation in TF 09. |
| TF09-DEC-006 | K-41 scope | Four approved categories remain; TF 09 excludes criteria/evidence/validator design. | Retain baseline and scope exclusion. | APPROVED BASELINE / OUT OF SCOPE | Implementation Readiness Checklist §B, K-41; TF 08 §§3.1–3.2. | No further K-41 work in this document. |
| TF09-DEC-007 | Content Standard structure | PO reviewed the seven high-level components: Learning Objectives, Core Learning Content, Instructional Material Sections, Examples, Practice/Learning Activities, Supporting Resources, and Editorial and Content Review. | Approve the high-level structure conceptually; detailed rules, thresholds, and physical design are not included. | APPROVED — TF09-PO-01 | Explicit PO approval in the review conversation, 2026-12-01. | Refine details only through separately approved decisions; SME validates instructional application. |
| TF09-DEC-008 | Pilot Learning Objectives | The original combined outcome is separated into two outcomes: explain HTML’s role in building a web page; identify basic parts of an HTML document. | Approve the separation and use the two statements as draft wording pending SME validation. | APPROVED — TF09-PO-02; SME REVIEW OPEN | Explicit PO approval in the review conversation, 2026-12-01. | SME validates wording, scope, accuracy, and coverage. |
| TF09-DEC-009 | Pilot instructional outline | Three parts: Introduction to Web and Browser; Role of HTML in the Web; Recognizing Basic HTML Document Structure. | Approve the three-part outline as the initial framework, not as final detailed content. | APPROVED — TF09-PO-03; SME REVIEW OPEN | Explicit PO approval in the review conversation, 2026-12-01. | SME validates section purposes, transitions, technical scope, and objective coverage. |
| TF09-DEC-010 | Pilot prerequisites | Basic computer use and basic browser use; no prior HTML/CSS experience required. | Approve these prerequisites for s1-m1. No specific editor, OS, or setup is implied. | APPROVED — TF09-PO-04 | Explicit PO approval in the review conversation, 2026-12-01. | Preserve; only raise additional setup if demonstrably necessary. |
| TF09-DEC-011 | Example and Practice approach | Example demonstrates a simple HTML document and explains its basic parts; Practice asks learners to identify those parts in a supplied document. | Approve the distinction and these approaches; actual code and task details remain pending. | APPROVED — TF09-PO-05; SME REVIEW OPEN | Explicit PO approval in the review conversation, 2026-12-01. | SME reviews code, instructions, expected output, and self-check. |
| TF09-DEC-012 | Supporting video | Video should be optional support, not required to complete the Lesson. | Approve optional-video policy. This does not verify or approve `video1.mp4`. | APPROVED — TF09-PO-06 | Explicit PO approval in the review conversation, 2026-12-01. | Keep pilot usable without video; verify any resource before use. |
| TF09-DEC-013 | Editorial workflow | Draft → In Review → Changes Required (when needed) → Approved → Published. `Proposed` is not a separate stage; Published is inherited from CurriculumVersion. | Approve the conceptual workflow only. Operational roles, authority, evidence, transitions, revision history, and retention remain open. | APPROVED — TF09-PO-07; OPERATIONAL DETAILS OPEN | Explicit PO approval in the review conversation, 2026-12-01; existing CurriculumVersion lifecycle baseline. | Define governance and evidence before operational implementation. |

## 6. Proposed Refinements

The following items remain recommendations or open implementation details. The seven explicit PO decisions are recorded separately in §5 and §7. TF 08 remains unchanged; this document records the approved decisions for controlled future incorporation.

| Refinement ID | Current Condition | Proposed Change | Reason | Impact | Decision Required | Status |
|---|---|---|---|---|---|---|
| TF09-REF-001 | The pilot objective was originally combined into one statement. | Superseded by approved TF09-PO-02: keep two separate draft objectives, with wording pending SME validation. | Preserves distinct learner outcomes. | No further PO decision on separation is required; wording validation remains. | SME validation of the two draft statements. | APPROVED DIRECTION; SME REVIEW OPEN |
| TF09-REF-002 | The three section headings do not yet define purpose, objective coverage, or transitions. | Retain the PO-approved three-part outline; consider recording section purpose, objective coverage, and transition rationale in the authoring notes. | Improves traceability without imposing a fixed number of sections. | Adds authoring detail but does not change the approved outline. | SME validation; any additional mandatory template field remains subject to PO approval. | PROPOSED RECOMMENDATION |
| TF09-REF-003 | The Web/Browser context could expand into network/server topics beyond the introductory scope. | Keep the first section introductory and bounded; SME should identify only the web-delivery context necessary to explain the browser and HTML role. | Prevents scope drift. | May constrain examples and explanation depth. | SME scope validation. | PROPOSED RECOMMENDATION / SME REVIEW OPEN |
| TF09-REF-004 | Example and Practice approaches are approved, but code, inputs, instructions, outputs, and self-check are not defined. | Develop a minimal valid HTML demonstration and a separate identification task; document learner action and expected output. | Converts approved approaches into reviewable learning materials. | Requires content authoring and technical review; does not create assessment or K-41 evidence. | SME validation of the actual example and activity. | APPROVED APPROACH; CONTENT DETAILS OPEN |
| TF09-REF-005 | The conceptual editorial sequence is approved, but authorized actors and evidence are not defined. | Define who may perform review/approval, required evidence, transition conditions, revision traceability, and retention. | Makes the approved conceptual workflow auditable and unambiguous. | Governance design is required before operationalization; no physical persistence is implied. | PO/governance decision on authority and evidence. | APPROVED CONCEPTUAL WORKFLOW; OPERATIONAL DETAILS OPEN |
| TF09-REF-006 | Quality dimensions have no overall acceptance threshold. | Keep dimensions as review prompts; do not create a numeric or automatic pass threshold unless separately approved. | Avoids inventing a release gate. | No Gate status changes. | PO/SME decision only if an acceptance threshold is later required. | OPEN / PROPOSED RECOMMENDATION |
| TF09-REF-007 | `video1.mp4` is a filename without verified asset or locator evidence. | Keep video optional; if selected, verify asset identity, rights, locator, readiness, relevance, and approval. | Optional status means the Lesson need not depend on an unverified asset. | No resource is approved by this policy; the pilot remains usable without video. | Resource verification only if the video is to be used. | OPTIONAL POLICY APPROVED; FILE NOT VERIFIED |

## 7. Approved Refinements

The following seven conceptual decisions were explicitly approved by the PO in the review conversation on 2026-12-01. They are recorded here as approved refinements for the TF 09 baseline. **TF 08 has not been edited**, and this record does not claim SME validation, full-content approval, physical schema approval, or implementation authorization.

| PO Decision | Approved Refinement | Boundary / Remaining Work |
|---|---|---|
| TF09-PO-01 | Approve the seven-part high-level Lesson Content Standard structure: Learning Objectives; Core Learning Content; Instructional Material Sections; Examples; Practice/Learning Activities; Supporting Resources; Editorial and Content Review. | Detailed component rules, thresholds, and physical design remain open. |
| TF09-PO-02 | Separate the pilot’s combined outcome into two draft objectives: (1) explain HTML’s role in building a web page; (2) identify the basic parts of an HTML document. | Exact wording and instructional coverage require SME validation. |
| TF09-PO-03 | Approve the initial three-part outline: (1) Introduction to Web and Browser; (2) Role of HTML in the Web; (3) Recognizing Basic HTML Document Structure. | Section details, transitions, technical scope, and objective mapping require SME validation. |
| TF09-PO-04 | Set prerequisites to basic computer use and basic browser use; no prior HTML/CSS experience is required. | Does not mandate a specific operating system, editor, or setup. |
| TF09-PO-05 | Approve a simple HTML document demonstration with explanation of its basic parts, followed by independent identification practice using a supplied document. | Actual code, task instructions, expected output, and self-check require authoring and SME review. |
| TF09-PO-06 | Make video an optional supporting resource, not a required component of the pilot. | `video1.mp4` remains unverified and is not approved for use. The Lesson must be usable without it. |
| TF09-PO-07 | Approve the conceptual editorial sequence Draft → In Review → Changes Required (when needed) → Approved → Published; `Proposed` is not a separate stage. | `Published` remains inherited from CurriculumVersion. Operational authority, evidence, transitions, revision history, and retention remain open. |

## 8. Remaining Open Items

The items below are genuinely unresolved after the seven PO decisions. Previously decided matters—high-level structure, objective separation, outline framework, prerequisites, example/practice approach, optional-video policy, and conceptual editorial sequence—must not be reopened as if no decision existed.

| Open ID | Topic | Outstanding Issue | Required Decision / Evidence | Impact | Status |
|---|---|---|---|---|---|
| TF09-OPEN-001 | Content Standard detail | High-level structure is approved, but detailed component guidance and any minimum/acceptance thresholds are not fully approved. | SME review of instructional suitability; separate PO decision only if mandatory rules or thresholds are proposed. | Detailed authoring policy remains partially open; the approved structure is stable. | OPEN |
| TF09-OPEN-002 | Pilot objectives | Two separate draft objectives are approved as the working structure, but their final wording, technical accuracy, scope, and coverage have not been validated by SME. | SME validation and explicit approval of final wording where required. | Objective wording must not be treated as final until validated. | SME REVIEW OPEN |
| TF09-OPEN-003 | Pilot outline | The three-part framework is approved, but section purposes, transition logic, exact scope, and objective coverage remain to be reviewed. | SME validation of each section’s purpose, sequence, technical scope, and objective alignment. | Full content development could otherwise introduce gaps or scope drift. | SME REVIEW OPEN |
| TF09-OPEN-004 | Example and Practice content | The approach is approved, but no final HTML code example, supplied practice document, complete instructions, expected output, or self-check exists. | Author and SME review the concrete example and practice materials after objective/outline validation. | The approved learning approach is not yet a completed content package. | OPEN — AUTHORING / SME REVIEW REQUIRED |
| TF09-OPEN-005 | Optional resource | `video1.mp4` existence, readability, relevance, rights, locator, readiness, and approval are unverified. | Verify only if this video is selected for optional use; otherwise no video resource is required. | Not a blocker to a video-independent pilot; cannot be represented as available or approved. | NOT VERIFIED; CONDITIONAL |
| TF09-OPEN-006 | Editorial workflow operations | Conceptual sequence is approved, but authorized actors, approval evidence, transition conditions, revision history, and retention are unresolved. | PO/governance decision on authority and evidence; technical design only if persistence is later required. | Workflow cannot yet be operationally implemented or audited. | OPEN |
| TF09-OPEN-007 | Quality acceptance | No overall acceptance threshold for the ten quality dimensions has been approved. | PO/SME decision only if a threshold is needed; do not create one by assumption. | Quality dimensions remain review guidance, not an automatic approval gate. | OPEN |
| TF09-OPEN-008 | Full pilot content | Full instructional body, final section explanations, reviewed example, and completed practice have not been authored or approved. | Proceed to controlled content authoring only after SME validates objectives and outline; then review the complete pilot revision. | Pilot is not yet a complete or approved learner-facing content package. | REVISION / AUTHORING REQUIRED |

## 9. Pilot Readiness Assessment

### Verdict: `NOT READY — REVIEW DECISIONS REQUIRED`

The PO has now resolved the principal conceptual decisions for the pilot. The remaining readiness gap is no longer the absence of those PO decisions: it is the pending SME validation of objective wording and outline details, the absence of the actual instructional content/example/practice package, and unresolved operational editorial authority/evidence. The optional video is not a blocker because the pilot is explicitly required to remain usable without it.

**Resolved PO decisions:**

- High-level seven-part Lesson Content Standard structure approved.
- Two separate draft Learning Objectives approved.
- Three-part initial instructional outline approved.
- Basic computer and browser prerequisites approved; no prior HTML/CSS experience required.
- Demonstration and independent identification practice approaches approved.
- Video approved as optional, not required.
- Conceptual editorial sequence approved, with `Published` inherited from CurriculumVersion.

**Remaining blockers for full pilot readiness:**

1. SME validates the wording, technical accuracy, scope, and coverage of the two objectives.
2. SME validates the purpose, scope, transitions, and objective alignment of the three outline sections.
3. The concrete HTML example and practice materials are authored and reviewed.
4. Operational editorial authority and approval evidence are defined before claiming an auditable approval workflow.
5. The complete pilot content revision is reviewed and explicitly approved through the authorized process.

**Conditional resource note:** `video1.mp4` remains NOT VERIFIED. This does not block a pilot that does not use video. If the video is selected, verify its identity, rights, locator, readiness, and relevance before use.

**Authoring boundary:** this readiness verdict does not authorize authoring the remaining 24 Lessons, publishing a CurriculumVersion, changing data/schema, implementing an editorial workflow, or performing K-41 work. The next appropriate activity is SME validation of the already approved pilot framework, followed by a separately authorized, controlled s1-m1 content-authoring step. No loop or repeated audit is required; resolve the listed items once and update the decision record with evidence.

## 10. Governance and Gate Status

**FIXED GATE BASELINE — DO NOT CHANGE**

| Gate | Status |
|---|---|
| Gate 1 | APPROVED |
| Gate 2 | OPEN |
| Gate 3 | BLOCKED |
| Gate 4 | BLOCKED |
| Gate 5 | BLOCKED |
| Gate 6 | NOT STARTED |

No Gate status is raised or changed by this review. Recommendations are not authorizations. K-41 remains out of scope; its four approved categories and implementation status are not changed by TF 09.

## 11. Quality Control Record

- **Updated target artifact:** `PHASE_04_1_PROGRAM_01_PILOT_REVIEW_AND_STANDARD_REFINEMENT.md` (revision 0.2 of the TF 09 review record).
- **Baseline preserved:** TF 08 remains `DRAFT — FOR PO/SME REVIEW`; no TF 08 content is changed by this revision.
- **PO decision traceability:** seven explicit PO decisions from the review conversation dated 2026-12-01 are recorded as TF09-PO-01 through TF09-PO-07 and cross-referenced in the decision log and approved refinements.
- **Approval boundary:** PO approvals are limited to the conceptual structure and pilot direction described in §7. SME validation, complete content approval, operational editorial authority/evidence, physical schema, and implementation remain unapproved/open.
- **Decision integrity:** no SME approval, approver identity, meeting minute, or repository evidence was invented. Conversation-based PO decisions are explicitly identified as such.
- **Content consistency:** Stage goal remains distinct from Lesson objectives; short description remains distinct from full content; Example remains distinct from Practice; Required remains distinct from editorial approval; optional video is not treated as a required dependency; `Published` remains inherited from CurriculumVersion.
- **Open-item reconciliation:** prerequisite uncertainty was resolved by TF09-PO-04; video verification is conditional because video is optional; objective wording and outline details remain SME-review items.
- **Gate integrity:** all six Gate statuses are reproduced unchanged in §10.
- **Scope control:** only this TF 09 review artifact was revised in the delivered copy. TF 08, the other 24 Lessons, and unrelated worktree changes are not part of this work.
- **Implementation boundary:** no K-41 criteria/validators, Quiz/Project mapping, physical schema, database, migration, source code, API, JSON, seeder, test, build, deployment, or Git mutation was performed.
- **Verification performed here:** structural review of the source document and consistency checks on the updated Markdown, decision IDs, Gate rows, and table row column counts. No repository test/build/runtime verification was performed.
- **Environment limitation:** the supplied file was available as a conversation attachment. This environment cannot write directly to the user’s `C:/laragon/www/bakatkita/...` project path; the revised file is provided as a separate artifact for controlled replacement/review in the project workspace.

