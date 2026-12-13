# Phase 04.1 — Program 01 S1-M3: Learning Objectives Review

## 1. Metadata and Status

**Document ID:** `PHASE_04_1_PROGRAM_01_S1_M3_LEARNING_OBJECTIVES_REVIEW`  
**Document version:** 1.0  
**Date:** 2026-12-02  
**Status:** `DRAFT — FOR PO REVIEW`  
**Purpose:** Review source-backed scope and propose measurable Learning Objectives for PO consideration.  
**Approval boundary:** No objective or instructional recommendation in this document is approved by virtue of being written here.

All objective wordings and instructional recommendations below are `PROPOSED — FOR PO REVIEW`. This is an objective-review artifact, not a full Lesson body, SME validation, final content approval, publication approval, implementation authorization, or evidence of a physical Lesson-to-Module association.

## 2. S1-M3 Identity and Source Scope

| Field | Source value | Evidence / status |
|---|---|---|
| Lesson ID | `html-css-fundamentals-s1-m3` | `SOURCE-VERIFIED` in `learning_roadmap.json`; preserved. |
| Title | List dan Tabel | `SOURCE-VERIFIED`; preserved. |
| Stage | `html-css-fundamentals-s1` — Dasar HTML | Stage association and label are `SOURCE-VERIFIED`; preserved. |
| Stage-local order | 3 | `SOURCE-VERIFIED`; preserved. |
| Type | `material` | `SOURCE-VERIFIED`; preserved. |
| Status | `required` | `SOURCE-VERIFIED`; requiredness is not content approval or publication readiness. |
| Source description | Membuat ordered/unordered list dan tabel data. | `SOURCE-VERIFIED`; this is the available Lesson-level scope statement, not a complete instructional specification. |

No source metadata is changed or proposed for modification. The Stage goal provides context only; it is not substituted for a Lesson-level objective. Source order does not establish a system-enforced prerequisite or progression rule.

## 3. Sources and Analysis Boundaries

| Source | Use and evidence boundary |
|---|---|
| `data/curriculum/learning_roadmap.json` | Primary source for S1-M3 identity, description, Stage, order, type, and required status. Source data is not database or publication evidence. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_CONTENT_STANDARD_AND_PILOT.md` (TF08) | Content-standard structure and distinction between source metadata, objectives, instructional content, and review. This document remains a draft standard; it does not supply S1-M3 objectives. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_PILOT_REVIEW_AND_STANDARD_REFINEMENT.md` (TF09 Revision 0.2) | Approved seven-component content-standard structure and governance context. S1-M1-specific objective, outline, prerequisite, example, and resource decisions are not transferred to S1-M3. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_PILOT_CONTENT_AUTHORING_AND_TECHNICAL_REVIEW.md` (TF10) | S1-M1 pilot and preserved Gate/K-41 governance context. TF10-PO-01 concerns S1-M1 and does not approve S1-M3 scope or objectives. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M2_LEARNING_OBJECTIVES_REVIEW.md` (TF11) | Reference for documenting candidate evaluation, traceability, recommendations, and open decisions. Its objective decisions apply only to S1-M2. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M2_INSTRUCTIONAL_CONTENT_OUTLINE.md` (TF12) and `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M2_FULL_LESSON_CONTENT.md` (TF13) | References for authoring and review presentation only. Their approved structure, objectives, HTML/CSS sequence, and content decisions do not apply to S1-M3. |

The analysis is limited to these documents and the specified curriculum source. No database, application, seeder, runtime state, SME evidence, or resource availability was inspected or inferred.

## 4. Learning-Need Analysis

### Source-supported scope

The source description supports two topic areas:

1. Creating an ordered or unordered HTML list.
2. Creating an HTML table for data.

“Ordered/unordered” supports treating ordered and unordered lists as distinct choices. The description does not state which HTML elements, attributes, list features, table structures, examples, or assessment formats must be taught. The recommendation below limits the proposed performance to simple list and data-table construction at an introductory level.

### Beginner performance needs

- A learner should be able to use the supplied items and whether their order matters to select and construct an appropriate ordered or unordered list.
- A learner should be able to organize a small, supplied dataset as a simple HTML table, with row and column information placed in a readable tabular structure.
- The list and table are different structures for different content: lists group items, while a data table presents relationships across rows and columns. This distinction can support instruction and practice without requiring a separate primary objective.

These are instructional inferences from the source description, not approved scope or validated learning needs. The exact HTML elements and the depth of table-header instruction remain open for PO review and technical review.

### Scope not established by the source

The source description does not establish nested lists, description lists, list attributes, complex or merged table cells, captions, column groups, styling, CSS, scripting, forms, data sorting, accessibility implementation requirements, or a particular real-world dataset. These are not included in the proposed objective scope. Whether any additional detail is needed remains `OPEN` rather than implicitly approved.

## 5. Candidate Learning Objectives

The following alternatives are all `PROPOSED — FOR PO REVIEW`. They are candidate wordings for PO consideration, not approved objectives.

| Candidate | Proposed wording | Observable learner performance | Scope note |
|---|---|---|---|
| A — List construction | **Diberi sekumpulan item dan informasi apakah urutannya penting, memilih jenis list yang sesuai lalu menyusunnya sebagai ordered list atau unordered list HTML dengan struktur item yang tepat.** | Selects the list type and produces a simple list that contains the supplied items in the intended order, if order matters. | Directly reflects “ordered/unordered list.” Exact tags, syntax expectations, and practice details are proposed, not source-specified. |
| B — Data-table construction | **Diberi kumpulan data sederhana dengan informasi baris dan kolom, menyusun tabel HTML sederhana yang menempatkan informasi tersebut pada baris dan sel yang sesuai.** | Produces a simple data table whose supplied values appear in the intended row/column arrangement. | Directly reflects “tabel data.” The required table elements and whether explicit header cells are in scope remain open. |
| C — Identify structures | **Diberi contoh HTML sederhana, mengidentifikasi bagian yang membentuk list dan tabel data.** | Labels the list and table structures in supplied markup. | This may support Candidates A and B, but would overlap with recognizing the structures needed to construct them. A separate primary objective is not recommended unless PO identifies a distinct learning need. |

## 6. Candidate Evaluation and Recommendation

| Candidate | Alignment and measurability | Overlap / limitation | Recommendation |
|---|---|---|---|
| A — List construction | Observable through selection and construction of one of the two source-named list types. | Treating ordered and unordered list as separate objectives would split one closely related performance and likely duplicate teaching/practice. | Retain as one proposed objective covering the choice between the two types. |
| B — Data-table construction | Observable through construction of a simple table from supplied data; closely matches the source verb “Membuat.” | Exact structural requirements and the extent of table-header instruction are not in the source. | Retain as one proposed objective with the element-level detail left for review. |
| C — Identify structures | Observable in a supplied snippet. | Recognition is a supporting step for the construction outcomes in A and B, so a separate objective may increase count without adding a distinct outcome. | Do not recommend as a separate primary objective; use only as possible supporting instruction or check. |

### Recommended objective set — `PROPOSED — FOR PO REVIEW`

1. **Diberi sekumpulan item dan informasi apakah urutannya penting, memilih jenis list yang sesuai lalu menyusunnya sebagai ordered list atau unordered list HTML dengan struktur item yang tepat.**
2. **Diberi kumpulan data sederhana dengan informasi baris dan kolom, menyusun tabel HTML sederhana yang menempatkan informasi tersebut pada baris dan sel yang sesuai.**

Two objectives are recommended because the source names two distinct construction outcomes: lists and data tables. Ordered and unordered list types are combined in one objective because they are alternatives within the same list-construction performance. Identifying the structures can be included as supporting learning evidence rather than added as a third primary objective. This recommended count and wording remain subject to PO decision; TF09’s S1-M1 objective decisions and TF11’s S1-M2 decisions do not determine the S1-M3 objective count or wording.

## 7. Objective Traceability and Possible Learning Evidence

All objectives, instructional details, and evidence below remain `PROPOSED — FOR PO REVIEW`. The evidence describes possible classroom or document-based practice; it does not define system completion evidence, a Quiz/Project mapping, or K-41 behavior.

| Source description element | Proposed objective | Possible instructional focus | Possible evidence of learning |
|---|---|---|---|
| “Membuat ordered/unordered list” | Candidate A / Recommended objective 1 | Compare a short set of items whose order matters with items that have no required sequence; model simple ordered and unordered lists. Elements such as `<ol>`, `<ul>`, and `<li>` are possible teaching choices, pending review. | Given items and a stated ordering need, the learner selects a list type and writes or completes a simple list containing the items in the intended order. |
| “tabel data” | Candidate B / Recommended objective 2 | Model a small dataset and show how its values are organized across rows and columns. Elements such as `<table>`, `<tr>`, `<th>`, and `<td>` are possible teaching choices, pending review. | Given a small dataset, the learner writes or completes a simple HTML table and places the values in the intended row and column cells. |
| Both source topics | Candidate C as possible supporting check, not recommended as a separate primary objective | Compare when content is grouped as a list and when values are organized as tabular data. | The learner identifies the list and table in supplied simple markup; this may provide a formative check for the two construction objectives. |

No exact code example, table dataset, activity instructions, answer key, feedback, scoring, or evaluation threshold is defined by this review.

## 8. Open Decisions and Limitations

| Item | Status | Boundary |
|---|---|---|
| Whether the PO accepts two objectives or another count | `OPEN — REQUIRES PO DECISION` | The two-objective set is a recommendation only. |
| Final objective wording | `OPEN — REQUIRES PO DECISION` | All candidate and recommended wording remains proposed. |
| Exact list tags, item syntax, and whether empty or nested lists are excluded explicitly | `OPEN — REQUIRES PO DECISION` | The source names ordered/unordered lists but does not specify syntax depth or feature boundaries. |
| Exact table elements and whether header cells are required | `OPEN — REQUIRES PO DECISION` | A simple row/column data table is proposed; element-level requirements are not specified by the source. |
| Detailed instructional sequence, examples, practice tasks, answer keys, feedback, and evaluation details | `OPEN — REQUIRES PO DECISION` | No full Lesson body is authored here. |
| Prerequisites and mandatory progression | `OPEN` / `NOT VERIFIED` | Neither source order nor required status establishes a prerequisite or system rule. |
| Supporting resource availability, including the source filename `video1.mp4` | `NOT VERIFIED` | No resource was selected, located, or validated for this review. |
| Technical accuracy, beginner suitability, and learner effectiveness | `OPEN — REQUIRES TECHNICAL / SME REVIEW` / `NOT VERIFIED` | No SME is assumed appointed and no SME validation is claimed. |
| Final content approval and publication readiness | `OPEN` / `NOT VERIFIED` | This document is a proposal for PO review only. |
| Physical Lesson-to-Module association | `NOT VERIFIED` | Curriculum source structure is not evidence of a physical database association. |

Any proposed topic detail without a source basis remains a proposal or open question and is not presented as approved scope.

## 9. Governance and Gate Preservation

This document is an objective-planning artifact only. It does not alter source identity or metadata, approve instructional content, authorize implementation, define completion criteria, or create Quiz/Project mapping or a K-41 validator. It does not change the previously recorded S1-M1 pilot baseline or any S1-M2 decision.

| Gate | Preserved status |
|---|---|
| Gate 1 | APPROVED |
| Gate 2 | OPEN |
| Gate 3 | BLOCKED |
| Gate 4 | BLOCKED |
| Gate 5 | BLOCKED |
| Gate 6 | NOT STARTED |

K-41 remains `NOT YET IMPLEMENTED`. The accepted S1-M1 pilot baseline retains content status `DRAFT`; its acceptance is not final content approval, SME validation, or publication approval. No physical Module association or publication state is claimed.

## 10. Change Log

| Field | Record |
|---|---|
| Document version | 1.0 |
| Creation date | 2026-12-02 |
| Scope | Created a source-backed S1-M3 objective review with candidate evaluation, a two-objective recommendation, traceability, possible learning evidence, and open decisions. |
| PO decision recorded | None. No PO decision is made or inferred by this document. |
| Approval boundary | All candidates and recommendations remain `PROPOSED — FOR PO REVIEW`; no full Lesson body, SME validation, final content approval, publication approval, implementation, or K-41 change is claimed. |
| Sources | `learning_roadmap.json`; TF08; TF09 Revision 0.2; TF10; S1-M2 TF11, TF12, and TF13 as process/authoring references only. |
| Files changed | This S1-M3 objective-review document only. No other document, source metadata, curriculum JSON, application code, database, schema, migration, seeder, test, build artifact, or Git history was changed or operated on. |
