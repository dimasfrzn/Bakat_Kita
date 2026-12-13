# Phase 04.1 — Program 01 Content Standard and Pilot

**Status:** `DRAFT — FOR PO/SME REVIEW`  
**Document type:** Lesson content authoring standard, one pilot template, and source-backed content gap map  
**Program:** Program 01 — HTML & CSS Fundamentals  
**Revision date:** 2026-12-01

---

## 1. Document Control

| Field | Value |
|---|---|
| Purpose | Establish a reviewable content standard, test it against one pilot Lesson, and record content gaps for all 25 Program 01 Lesson-like entries. |
| Target audience | Product Owner (PO), subject-matter experts (SMEs), curriculum authors, and editorial reviewers. |
| Approval state | DRAFT; no content or workflow proposal in this document is approved by virtue of being written here. |
| Scope boundary | Documentation and content preparation only. No physical schema, API, implementation, K-41 criterion, or validator is specified. |
| Source identity | Preserve each Lesson-like ID, title, Stage, and order from `data/curriculum/learning_roadmap.json`. |

### 1.1 Status vocabulary used in this document

| Status | Meaning |
|---|---|
| `SOURCE-VERIFIED` | Directly present in a repository source inspected for this document. It does not mean PO-approved or publication-ready. |
| `PROPOSED STANDARD` | Recommended authoring or review guidance for PO/SME review. |
| `PROPOSED DRAFT CONTENT` | Example text authored to test the template; it is not official or approved course material. |
| `OPEN` | The source or decision is absent, incomplete, or unresolved. |
| `REQUIRES PO/SME REVIEW` | Content or workflow needs review and approval from the authorized PO/SME process. |

`NOT PROVIDED` means the inspected source does not contain the item. `NOT VERIFIED` means evidence was insufficient to establish it. These statuses are not interchangeable.

## 2. Executive Summary

The curriculum JSON contains five Stages and 25 Lesson-like entries. Each entry has an ID, title, order, short description, `status: required`, and a `video_file` filename. Each Stage has a Stage-level goal. Five entries have `content_status: PROPOSED`; the other 20 do not provide `content_status`. None is thereby established as editorially approved.

The proposed standard below separates the approved learner-facing content contract from editorial/internal review information. It treats source metadata as traceable facts, not complete instructional content. The pilot uses the first Lesson, `html-css-fundamentals-s1-m1`, and marks missing material for authoring or review rather than filling it in as official content.

The gap map covers all 25 entries. It does not create 25 lesson bodies, define K-41 criteria, link legacy Material records to Lessons, or map Module-level Quiz/Project records to Lessons.

## 3. Scope and Governance

### 3.1 Approved baseline preserved

- All 25 Program 01 pilot Lessons are Required under PO-H06. Requiredness is independent of content and editorial approval.
- The approved learner-facing content contract includes core learning content, objectives, materials, instructions/guidance, and supporting resources. Editorial/internal-review metadata is conceptually separate.
- The approved Hybrid Relational Model supports at most one Lesson Content record per Lesson, multiple ordered Lesson Objectives, and multiple Lesson Material Sections where needed. Incomplete authoring drafts are allowed; this document does not define publication completeness or physical constraints.
- LessonResource remains the sole representation of supporting File/URL resources. A filename in the JSON is not a verified locator. Preserve approved STD-URL, STD-FILE, and LessonResource decisions.
- Curriculum JSON is the source for the Lesson-like IDs and the curriculum information present there. DTO is a transformed representation. Seeder targets legacy Module and Material using Stage/position; it does not establish a Lesson identity mapping.
- Alternative C remains in effect. Legacy Material, MaterialProgress, ModuleProgress, Quiz, and Project are not automatically Lessons or LessonProgress.
- Quiz and Project remain Module-level for Program 01; neither maps to a Lesson. Do not define K-41 criteria, evidence mappings, or validators here. K-41 retains its four approved categories. Reflection remains globally optional.
- Published CurriculumVersion immutability and the Lesson's inherited CurriculumVersion lifecycle remain in force. Editorial approval does not create a separate Lesson publication lifecycle.

### 3.2 Out of scope

This document does not create full Lesson bodies, decide per-Lesson completion criteria, approve resources or content, set physical table/column names, define database constraints, introduce editorial schema, or authorize implementation. The five `PROPOSED` entries remain `PROPOSED`; absence of a status on the other entries is not approval.

### 3.3 Documentation conflicts

Older Program 01 documents describe Required status as undecided and the curriculum source as titles/order only. Those statements are stale relative to the approved PO-H06 baseline and the currently inspected JSON. This document follows the latest approved baseline and current JSON facts. The older documents are not modified by this task.

## 4. Source of Truth and Evidence Boundary

| Source | Relevant location | Evidence and boundary |
|---|---|---|
| `data/curriculum/learning_roadmap.json` | Program object `html-css-fundamentals`; Stage objects and their `modules`/`quiz` properties (Program begins near line 13; Stage titles near lines 23, 206, 389, 572, and 755). | `SOURCE-VERIFIED`: 5 Stages × 5 Lesson-like entries; IDs, titles, order, descriptions, requiredness, five `PROPOSED` content statuses, Stage goals, quiz data, and `video_file` values. This is JSON source, not database state or approval evidence. |
| `lib/elearning/curriculum-contract.js` | `validateCurriculumSource` (lines 10–85); `toSafeProgramDto` (lines 87–127). | `SOURCE-VERIFIED`: validates structure/counts and maps `stage.modules` to DTO `lessons`; retains ID/order/requiredness and optional content status. DTO is transformed JSON, not a physical Lesson row. |
| `lib/elearning/curriculum-service.js` | `getCurriculumProgram` (lines 33–38). | `SOURCE-VERIFIED`: reads the curriculum source, validates it, then returns the DTO. It does not establish that the seeder ran. |
| `bakatkita-db/db/seeds/seed-program-01.js` | `requireSource`; Module target (around lines 104–124); Material target (126–149); Quiz and Project targets (153–220). | `SOURCE-VERIFIED`: describes target mapping by Stage number and item order, legacy Material fields, and explicitly recorded missing body/editorial/resource/Project data. It is not proof of database contents. |
| `bakatkita-db/db/migrations/0003_domain_d_kelas_konten.sql`, `0005_domain_e_progres_review.sql`, `0009_program_database_foundation.sql` | Legacy `materials`, progress, Quiz/Project and Program foundation declarations. | `SOURCE-VERIFIED`: defines legacy entity structures. Migration source does not establish that migrations were applied. |
| `docs/phase-04/PHASE_04_1_IMPLEMENTATION_READINESS_CHECKLIST.md` | Approved baseline, especially Alternative C, PO-H06, O-02, O-07 and K-41. | Decision traceability and implementation-status context; not runtime verification. |
| `docs/phase-04/PHASE_04_1_K41_VALIDATOR_READINESS_AUDIT.md` | Audit scope and validator readiness sections. | Existing static audit says Lesson entities/validators are not in the documented baseline; this document does not repeat or close that audit. |
| `docs/srs/phase-2-curriculum/PROGRAM_01_HTML_CSS_CURRICULUM.md` and `SPRINT_4E_PROGRAM_01_LESSON_CONTENT_BLUEPRINT.md` | Program 01 source/content inventory and editorial gaps. | Historical supporting documentation. Their older Required-status statements do not override current PO-H06. |

No database was inspected. No seeder, migration, test, build, or application was run. `SOURCE-VERIFIED` therefore describes repository source only.

## 5. Lesson Content Standard

All requirements in this section are `PROPOSED STANDARD` unless explicitly identified as an approved decision in §3.1. The standard is designed for authoring and review; it does not set physical storage fields.

| Component | Purpose and description | Proposed completion guidance | Status | Proposed quality check |
|---|---|---|---|---|
| Lesson identity and overview | Identify the Lesson and orient the learner. | Preserve source Lesson ID, title, Stage, order, and Required status. Include the source description as a short overview, clearly distinguished from full content. Learning context and prerequisites may be documented when useful; do not fabricate them. | Identity and Required status are `SOURCE-VERIFIED`/approved baseline. Additional overview fields are proposed. | IDs/title/order match the JSON; description does not claim to be the full Lesson. |
| Learning objectives | State what the learner should be able to do after the Lesson. | Use observable verbs and describe demonstrable learning outcomes. Keep objectives aligned with the content and practice. The approved model supports multiple ordered objectives; the minimum number and PO acceptance threshold remain `OPEN`. Do not copy the Stage goal and relabel it as a Lesson objective. | Multiple ordered objectives are approved conceptually; authoring guidance is `PROPOSED STANDARD`. | Each objective can be traced to at least one explanation or practice/check activity. |
| Core instructional content | Explain the concepts needed to meet the objectives. | Provide a learner-facing introduction and explanations. Add step-by-step guidance, important notes, worked examples, or common mistakes when the topic needs them. A short description alone does not satisfy this component. | Required content contract is approved; detailed structure and completeness threshold are proposed/open. | Explanations are accurate, understandable, and sufficient for the stated objectives; unsupported claims are removed or sourced. |
| Instructional material sections | Break longer instruction into ordered parts. | Use multiple sections when they improve comprehension. Candidate section elements are title, purpose, explanation, example/visual support, and position in the learning sequence. Do not impose a fixed section count on every Lesson. | Multiple sections where needed are approved conceptually; exact minimum/count and physical structure are open. | Section order builds concepts progressively and each section has a clear contribution to the Lesson objectives. |
| Examples and practice activities | Help learners apply and check understanding. | Distinguish explanatory examples from tasks learners must perform. Use worked examples, coding examples, guided or independent practice, expected outputs, and self-check questions when suitable. Do not invent assessment/completion criteria here. | `PROPOSED STANDARD`; per-Lesson content is `OPEN`. | Examples and activities are relevant to the objectives, technically correct, and include enough context to be attempted. |
| Instructions and guidance | Tell the learner how to proceed through the content or activity. | State prerequisites, materials needed, steps, constraints, and expected deliverable where applicable. Keep learner instructions in learner-facing content; keep reviewer notes elsewhere. | Approved as part of the learner-facing content contract; detailed authoring rules proposed. | A learner can understand what to do without relying on hidden editorial notes. |
| Supporting resources | Link a learner to an approved supporting File or URL. | Represent each supporting resource only through LessonResource. Provide the approved label and locator there; do not duplicate a File ID or URL in Lesson Content, objectives, or sections. Confirm rights, target, availability, and relevance. `video1.mp4` is only a filename candidate until valid mapping and readiness are confirmed. | LessonResource and locator rules are approved; per-Lesson assets and their readiness are `OPEN`. | Locator complies with STD-URL or STD-FILE; File readiness/access is checked under the approved service requirements. |
| Lesson summary | Reinforce key takeaways and optionally bridge to later learning. | Summarize concepts actually taught. A next-Lesson link or preview is conditional; it must not promise a fixed sequence beyond approved curriculum rules. | `PROPOSED STANDARD`; exact component requirement is `OPEN`. | Summary agrees with the body/objectives and introduces no new unsupported material. |
| Editorial and content review | Separate authoring/review metadata from learner-facing content and Required status. | Track editorial review conceptually through `Draft`, `Proposed`, `In Review`, `Changes Required`, `Approved`, and effective `Published` outcome. These are workflow proposals, not approved database statuses. `Published` means the containing CurriculumVersion is published and the Lesson is exposed under that version; it is not a separate Lesson publication lifecycle/status. Do not treat `DRAFT` or `PROPOSED` as approved. | Conceptual separation is approved. Workflow states, actors, evidence, and persistence are `PROPOSED STANDARD`/`OPEN`. | Approval evidence identifies the reviewed content revision and authorized PO/SME decision; no role/infrastructure is assumed to exist. |

### 5.1 Proposed authoring lifecycle

| Editorial phase | Meaning | Suggested action |
|---|---|---|
| `Draft` | Authoring is incomplete or not yet submitted for review. | Author or curriculum owner fills the required content package and records sources. |
| `Proposed` | Candidate content is ready to be considered, but has not been approved. | Keep the candidate status visible; do not expose it as approved content. |
| `In Review` | An authorized reviewer is actively assessing the submitted revision. | Review accuracy, objective alignment, examples, accessibility, and resources. |
| `Changes Required` | Review found issues that must be addressed. | Return actionable findings to the author; retain the reviewed revision for traceability. |
| `Approved` | Authorized PO/SME process accepted the content for inclusion in a future publication candidate. | Record approval against the reviewed revision; changing it requires another review. |
| `Published` (effective, inherited) | The approved content is included in a published CurriculumVersion. | Derive exposure from the parent version lifecycle; do not store or operate a separate Lesson publication lifecycle. |

This lifecycle is a workflow proposal only. The names, transitions, authorized roles, audit record, storage, and retention need PO/governance and technical review. It does not define K-41 criteria or publication validation.

## 6. Content Quality Standard

The dimensions below are `PROPOSED STANDARD` review criteria. They do not claim external certification or compliance.

| Quality Dimension | Evaluation Criteria | Minimum Review Expectation |
|---|---|---|
| Accuracy | Concepts, terminology, code, examples, and instructions are correct for the stated topic. | SME reviews technical claims and examples; uncertain claims are corrected or given a source. |
| Completeness | Learner-facing content covers the approved objectives and necessary concepts. | Reviewer can trace each objective to an explanation and, where appropriate, practice. Missing prerequisites are stated. |
| Clarity | Language, examples, and steps are understandable to the intended learner. | Instructions use concrete terms; acronyms and specialized terms are introduced before use. |
| Learning progression | Sections introduce prerequisites before dependent concepts. | Reviewer can follow the section sequence and identify why each section occurs in that order. |
| Practical relevance | Examples and practice relate to the Lesson topic and learner task. | Examples are usable and activities have a clear purpose and expected output where appropriate. |
| Consistency | Terms, formatting, code conventions, and instructional voice are internally consistent. | A reviewer checks the Lesson and its resources for conflicting terminology or instructions. |
| Resource validity | Supporting File/URL is relevant, authorized, and usable under STD-FILE/STD-URL. | Verify the actual locator and delivery eligibility; a filename alone does not pass review. |
| Editorial readiness | Required learner-facing content and review evidence are present for the proposed approval decision. | Reviewer records findings and a PO/SME approval decision for the exact revision; Required status alone is not approval. |
| Accessibility | Text, examples, visual descriptions, and activities can be understood and used by the intended learners. | Review meaningful text alternatives/instructions for visual material and avoid relying only on color or motion to communicate meaning. |
| Maintainability | Content can be revised without ambiguity about its source, scope, or approval. | Record source references and revision context in the editorial workflow; do not alter published version content in place. |

## 7. Pilot Lesson Identity

Values below are `SOURCE-VERIFIED` from the Program 01 JSON and are not an approval of instructional content.

| Field | Value | Evidence/status |
|---|---|---|
| Lesson ID | `html-css-fundamentals-s1-m1` | `SOURCE-VERIFIED` |
| Title | Pengenalan Web & HTML | `SOURCE-VERIFIED` |
| Stage | Dasar HTML | `SOURCE-VERIFIED` |
| Order | 1 | `SOURCE-VERIFIED` |
| Required | Yes (`status: required`) | `SOURCE-VERIFIED`; Required status follows approved PO-H06 |
| Source description | Cara kerja web, browser, dan struktur dasar dokumen HTML. | `SOURCE-VERIFIED`; short description, not full body |
| Stage goal | Memahami struktur dokumen HTML dan elemen-elemen utamanya. | `SOURCE-VERIFIED`; Stage-level only, not a Lesson objective |
| `content_status` | `NOT PROVIDED` | `SOURCE-VERIFIED`; absence is not approval |
| `video_file` | `video1.mp4` | `SOURCE-VERIFIED`; resource candidate only, locator and readiness not verified |

## 8. Pilot Lesson Template

The blank fields below are authoring prompts. Any filled example authored for this template is explicitly marked `PROPOSED DRAFT CONTENT — NOT YET APPROVED` and requires PO/SME review.

### 8.1 Lesson Overview

| Field | Pilot value |
|---|---|
| Lesson ID | `html-css-fundamentals-s1-m1` — `SOURCE-VERIFIED` |
| Title | Pengenalan Web & HTML — `SOURCE-VERIFIED` |
| Stage / order | Dasar HTML / 1 — `SOURCE-VERIFIED` |
| Required status | Yes — approved PO-H06 and source status `required` |
| Short description | Cara kerja web, browser, dan struktur dasar dokumen HTML. — `SOURCE-VERIFIED` |
| Editorial status | `NOT PROVIDED`; do not infer approval |
| Learning context | `TO BE AUTHORED`; validate against approved Program scope |
| Prerequisites | `TO BE CONFIRMED`; do not invent prerequisites |

### 8.2 Learning Context

**Stage context — SOURCE-VERIFIED:** Stage goal is “Memahami struktur dokumen HTML dan elemen-elemen utamanya.” This Stage-level statement is context only. It is not a replacement for approved objectives for this Lesson.

**Lesson objectives — TO BE AUTHORED; REQUIRES SME REVIEW.** The following short examples test the template wording only:

> **PROPOSED DRAFT CONTENT — NOT YET APPROVED:** After review of this Lesson, a learner can explain the role of HTML in a web page’s structure and identify the basic parts of an HTML document in a supplied example.

This proposed objective needs SME validation and PO approval. It is not a source-verified learning outcome. The final objective set and any ordering remain open for content review.

### 8.3 Prerequisites

`TO BE CONFIRMED`. No prerequisite is provided for this Lesson in the inspected JSON. The author/SME should state “none” only after review, not by inference.

### 8.4 Instructional Sections

The approved model permits multiple ordered sections where needed; this outline is a pilot proposal and does not establish final section content or physical fields.

| Proposed order | Section prompt | Content state |
|---:|---|---|
| 1 | How a browser receives and displays a web page | `TO BE AUTHORED`; `REQUIRES SME REVIEW` |
| 2 | What HTML contributes to document structure | `TO BE AUTHORED`; `REQUIRES SME REVIEW` |
| 3 | A first look at a basic HTML document | `TO BE AUTHORED`; code and explanation require SME validation |

The section titles above are `PROPOSED DRAFT CONTENT — NOT YET APPROVED`. The section count and sequence are for template review only.

### 8.5 Examples

`TO BE AUTHORED`; `REQUIRES SME REVIEW`. **PROPOSED DRAFT CONTENT — NOT YET APPROVED:** candidate example prompt: show a minimal HTML document and explain the purpose of each part. The code sample and explanation are not included as approved course material in this draft.

### 8.6 Practice Activities

`TO BE AUTHORED`; `REQUIRES SME REVIEW`. **PROPOSED DRAFT CONTENT — NOT YET APPROVED:** candidate activity prompt: inspect a supplied HTML document and identify its structural parts. Define learner instructions and expected output during authoring. This is not a completion criterion or K-41 evidence mapping.

### 8.7 Supporting Resources

| Candidate | Current evidence | Required action |
|---|---|---|
| `video1.mp4` | Filename appears in curriculum JSON. No valid File ID or HTTP/HTTPS URL is established by this content source. | `REQUIRES RESOURCE CONFIRMATION`; identify the approved asset, rights, locator, label, readiness, and delivery authorization under STD-FILE/STD-URL. Do not fabricate a locator. |

If approved for this Lesson, the supporting resource must be represented through LessonResource. Do not duplicate its File/URL locator in content sections.

### 8.8 Lesson Summary

`TO BE AUTHORED`. Summarize only the concepts actually taught after the body and sections have been reviewed. A transition to the next Lesson is optional and must remain consistent with the approved curriculum sequence.

### 8.9 Editorial Review Checklist

No item is approved by this draft. Review each completed content revision and record findings through the authorized PO/SME workflow.

| Review item | Review status | Findings | Required revision |
|---|---|---|---|
| Identity, title, Stage, and Required status match source/baseline | OPEN | Not reviewed by PO/SME | Confirm before content approval |
| Objectives are observable and align with content | OPEN | Objectives are draft examples only | Author objectives and request SME review |
| Core explanations and sections are accurate and sufficient | OPEN | Body and section content absent | Author and validate content |
| Examples and practice are technically correct and useful | OPEN | Prompts only; no approved material | Author and validate examples/activity |
| Supporting resource has a valid locator and rights/readiness evidence | OPEN | Filename only | Confirm asset, locator, rights, and delivery readiness |
| Accessibility, terminology, and maintainability reviewed | OPEN | No review evidence | Complete editorial review |
| PO/SME approval recorded for this exact content revision | OPEN | No approval evidence | Obtain authorized approval; retain version context |
| Publication is inherited from the containing CurriculumVersion | OPEN | No publication decision made here | Apply the approved version workflow when authorized |

### 8.10 Pilot Review Checklist for the Template

This checklist evaluates the template, not approval of the Lesson content.

| Template review question | Review Status | Findings | Required Revision |
|---|---|---|---|
| Is the template easy for an author to complete? | OPEN | Awaiting PO/SME review | Record usability findings |
| Does every component have a clear purpose? | OPEN | Awaiting PO/SME review | Clarify any ambiguous component |
| Are objectives distinct from Stage goals? | OPEN | Separation is shown in this draft | Confirm usefulness and wording |
| Can sections be ordered without forcing a fixed count? | OPEN | Multiple sections are supported; fixed count not imposed | Review against varied lesson complexity |
| Are examples and practice distinguished? | OPEN | Separate prompts are provided | Confirm activity instructions/output fields are sufficient |
| Can resource validity be verified without treating filenames as locators? | OPEN | Locator confirmation is explicit | Review against LessonResource and STD-FILE/STD-URL |
| Can editorial approval be recorded separately from Required status? | OPEN | Conceptual separation is explicit | Confirm workflow and authorized reviewers |
| Can the template be reused for other Program 01 topics? | OPEN | General components are proposed | Trial in a later authoring phase after approval |

## 9. Program 01 — 25 Lesson Content Gap Map

`Available Source` records the JSON description and requiredness. The Stage goal is available only at Stage level and is not restated as a Lesson objective. All source descriptions are short descriptions, not full instructional bodies. `video1.mp4` is a filename candidate, not a verified locator.

| No. | Stage | Lesson ID | Title | Available Source | Objectives Gap | Body/Sections Gap | Examples/Practice Gap | Resource Gap | Editorial Gap | Next Requirement |
|---:|---|---|---|---|---|---|---|---|---|---|
| 1 | Dasar HTML | `html-css-fundamentals-s1-m1` | Pengenalan Web & HTML | Description available; Required; order 1 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 2 | Dasar HTML | `html-css-fundamentals-s1-m2` | Teks, Link, dan Gambar | Description available; Required; order 2 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 3 | Dasar HTML | `html-css-fundamentals-s1-m3` | List dan Tabel | Description available; Required; order 3 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 4 | Dasar HTML | `html-css-fundamentals-s1-m4` | Form dan Input | Description available; Required; order 4 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 5 | Dasar HTML | `html-css-fundamentals-s1-m6` | Metadata Dokumen HTML | Description available; Required; order 5 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `PROPOSED`; not approved | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 6 | Dasar CSS | `html-css-fundamentals-s2-m1` | Selector dan Cara Menulis CSS | Description available; Required; order 1 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 7 | Dasar CSS | `html-css-fundamentals-s2-m2` | Warna, Font, dan Tipografi | Description available; Required; order 2 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 8 | Dasar CSS | `html-css-fundamentals-s2-m3` | Box Model | Description available; Required; order 3 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 9 | Dasar CSS | `html-css-fundamentals-s2-m4` | Spesifisitas dan Cascade | Description available; Required; order 4 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 10 | Dasar CSS | `html-css-fundamentals-s2-m6` | Reset CSS dan Strategi Nilai Awal | Description available; Required; order 5 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `PROPOSED`; not approved | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 11 | Layout & Responsive | `html-css-fundamentals-s3-m1` | Display, Position, dan Flow | Description available; Required; order 1 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 12 | Layout & Responsive | `html-css-fundamentals-s3-m2` | Flexbox | Description available; Required; order 2 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 13 | Layout & Responsive | `html-css-fundamentals-s3-m3` | CSS Grid | Description available; Required; order 3 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 14 | Layout & Responsive | `html-css-fundamentals-s3-m4` | Responsive Design & Media Query | Description available; Required; order 4 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 15 | Layout & Responsive | `html-css-fundamentals-s3-m6` | Gambar Responsif dan Pencegahan Overflow | Description available; Required; order 5 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `PROPOSED`; not approved | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 16 | CSS Lanjutan & Animasi | `html-css-fundamentals-s4-m1` | CSS Variables dan Fungsi | Description available; Required; order 1 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 17 | CSS Lanjutan & Animasi | `html-css-fundamentals-s4-m2` | Pseudo-class dan Pseudo-element | Description available; Required; order 2 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 18 | CSS Lanjutan & Animasi | `html-css-fundamentals-s4-m3` | Transition dan Transform | Description available; Required; order 3 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 19 | CSS Lanjutan & Animasi | `html-css-fundamentals-s4-m4` | Keyframe Animation | Description available; Required; order 4 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 20 | CSS Lanjutan & Animasi | `html-css-fundamentals-s4-m6` | Preferensi Reduced Motion pada Animasi | Description available; Required; order 5 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `PROPOSED`; not approved | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 21 | Proyek Akhir: Landing Page | `html-css-fundamentals-s5-m1` | Perencanaan dan Wireframe Landing Page | Description available; Required; order 1 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 22 | Proyek Akhir: Landing Page | `html-css-fundamentals-s5-m2` | Membangun Struktur HTML Semantik | Description available; Required; order 2 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 23 | Proyek Akhir: Landing Page | `html-css-fundamentals-s5-m3` | Styling dan Layout Responsif | Description available; Required; order 3 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 24 | Proyek Akhir: Landing Page | `html-css-fundamentals-s5-m4` | Optimasi dan Publikasi | Description available; Required; order 4 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `content_status` NOT PROVIDED; no approval evidence | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |
| 25 | Proyek Akhir: Landing Page | `html-css-fundamentals-s5-m6` | Metadata SEO Dasar untuk Halaman | Description available; Required; order 5 | NOT PROVIDED | NOT PROVIDED | NOT PROVIDED | PARTIAL — `video1.mp4`; locator not verified | `PROPOSED`; not approved | Author objectives/body/sections and activities; confirm asset; obtain SME/editorial review |

### 9.1 Gap Summary

Counts are derived from the 25 JSON entries and their inspected properties:

| Measure | Count | Evidence/status |
|---|---:|---|
| Lesson-like entries | 25 | 5 Stages × 5 entries, `SOURCE-VERIFIED` |
| Entries with short description | 25 | `SOURCE-VERIFIED`; description is not full body |
| Entries with per-Lesson objectives | 0 | `NOT PROVIDED` |
| Entries with full instructional body | 0 | `NOT PROVIDED`; seeder explicitly records missing bodies |
| Entries with instructional sections | 0 | `NOT PROVIDED` |
| Entries with examples/practice | 0 | `NOT PROVIDED` |
| Entries with verified resource locator | 0 | `video_file` is a filename only; no approved LessonResource locator verified |
| Entries requiring SME review | 25 | Proposed authoring needs subject accuracy/alignment review; no SME approval evidence found |
| Entries requiring editorial approval | 25 | Five are `PROPOSED`, 20 have no `content_status`; none has approval evidence |

## 10. Recommended Content Authoring Sequence

The sequence below is a `PROPOSED STANDARD` workflow, not a new PO decision. Keep Stage order and Lesson order as source metadata; do not infer lesson dependencies solely from order.

1. **Content foundation:** PO/SME confirms the purpose and scope of each Stage and the Lesson descriptions that can be used as authoring context.
2. **Learning objectives:** author observable, ordered objectives for each Lesson and review them against the Stage context without substituting the Stage goal.
3. **Instructional sections:** prepare the explanations and section sequence needed to teach the approved objectives; use section counts appropriate to the topic.
4. **Examples and practice:** add topic-appropriate worked examples and learner activities, with instructions and expected outputs where relevant.
5. **Supporting resources:** confirm asset source, rights, relevance, valid LessonResource locator, label, and delivery readiness under approved standards.
6. **Editorial review and approval:** complete the quality review, resolve findings, and record authorized PO/SME approval for the exact revision. Publication remains inherited from the containing CurriculumVersion.

Do not begin K-41 mapping from descriptions, examples, resources, or legacy Material criteria. K-41 criteria/evidence are outside this document’s authorization.

## 11. PO/SME Review Dependencies

| Dependency | What needs review | Decision boundary |
|---|---|---|
| Pilot template | Whether the structure is usable, clear, and reusable across Program 01 topics. | PO/SME may accept or request revisions; this draft does not declare acceptance. |
| Per-Lesson learning objectives | Accuracy, scope, observability, and alignment for each Lesson. | Authoring and PO/SME review; do not infer from Stage goals. |
| Instructional content and sections | Technical accuracy, completeness, pedagogical order, examples, and practice. | Must be authored and reviewed; not supplied by the current JSON descriptions. |
| Resource candidates | Actual asset, rights/permission, label, locator, and readiness. | `video1.mp4` is not verified as a usable resource; do not invent a File ID or URL. |
| Editorial workflow | Authorized reviewer roles, review evidence, approval records, revision retention, and handling of effective `Published` state. | Workflow is proposed; no existing role system or persistence is claimed. Keep Lesson publication inherited from CurriculumVersion. |
| Legacy mapping request, if any | Whether anyone seeks to connect legacy Material history to dedicated Lesson entities. | Not required for this content standard. Any such mapping needs separate review/approval and must preserve Alternative C. |
| K-41 criteria/evidence | Criteria and validators for Required Lessons. | Explicitly out of scope here; retain the four approved categories and make no new mappings. |

## 12. Open Items and Limitations

- This document is a DRAFT authoring standard and a pilot template, not an approved content specification or physical schema.
- The JSON supplies descriptions and Stage goals, but no per-Lesson objectives, full bodies, instructional sections, examples, practice activities, or approved resource locators.
- Five JSON entries remain `PROPOSED`; 20 have no `content_status`. None can be treated as approved on that basis.
- `video1.mp4` is a filename candidate. Asset identity, rights, valid File/URL locator, readiness, and learner delivery are `NOT VERIFIED` here.
- The conceptual editorial workflow, review roles, evidence, retention, and persistence are proposals. `Published` is an inherited CurriculumVersion outcome, not an independent Lesson state.
- Older Program 01 documents need documentation reconciliation for their stale Required-status and source-completeness statements. No other document was modified in this task.
- No K-41 criteria, validator, Lesson identity mapping to legacy Material, Quiz/Project-to-Lesson mapping, or implementation is defined here.
- No migration or seeder was run, no database was inspected, and no tests/builds were run.

## 13. Governance and Gate Status

This is a documentation-only preparation artifact. It does not authorize physical schema finalization, migration authoring, database operations, validator implementation, or application changes.

| Gate | Status | Note |
|---|---|---|
| Gate 1 | `APPROVED` | Preserved from the supplied governance baseline. |
| Gate 2 | `OPEN` | This content standard and pilot do not complete Gate 2; physical design and its required review/approval remain governed separately. |
| Gate 3 | `BLOCKED` | Preserved from the supplied governance baseline. |
| Gate 4 | `BLOCKED` | Preserved from the supplied governance baseline. |
| Gate 5 | `BLOCKED` | Preserved from the supplied governance baseline. |
| Gate 6 | `NOT STARTED` | Preserved from the supplied governance baseline. |

The four K-41 categories remain as previously approved and their validators remain `NOT YET IMPLEMENTED`. Completing or reviewing this document does not change that status.

## 14. Change and Quality-Control Record

- One document was created at the authorized target path.
- The content standard is explicitly marked as a proposal; approved decisions are identified separately.
- The pilot uses only the first Lesson and labels authored examples as `PROPOSED DRAFT CONTENT — NOT YET APPROVED`.
- All 25 Lesson-like entries are listed with source IDs, titles, Stage, order, requiredness, descriptions, and editorial status treatment.
- Stage goals are not presented as per-Lesson objectives; the filename is not presented as a verified resource locator.
- No full Lesson bodies, K-41 mappings, Quiz/Project mappings, physical schema, or legacy Material-to-Lesson mappings were created.
- No source code, curriculum JSON, seeder, other document, database, migration, test, build, deployment, or Git history was changed or operated on.
