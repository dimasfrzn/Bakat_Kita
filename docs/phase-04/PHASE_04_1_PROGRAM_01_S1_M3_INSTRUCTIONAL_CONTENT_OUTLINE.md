# Phase 04.1 — Program 01 S1-M3 Instructional Content Outline

## 1. Metadata and Lesson Identity

**Document ID:** `PHASE_04_1_PROGRAM_01_S1_M3_INSTRUCTIONAL_CONTENT_OUTLINE`  
**Document version:** 1.1  
**Creation date:** 2026-12-02  
**Last updated:** 2026-12-02  
**Status:** `DRAFT — FOR PO REVIEW`  
**Program:** Program 01 — HTML & CSS Fundamentals

| Source field | Preserved value |
|---|---|
| Lesson ID | `html-css-fundamentals-s1-m3` |
| Lesson title | List dan Tabel |
| Stage | `html-css-fundamentals-s1` — Dasar HTML |
| Stage-local order | 3 |
| Lesson type | `material` |
| Required | `true` (`status: required` in source) |
| Source description | Membuat ordered/unordered list dan tabel data. |

Source identity and metadata are reproduced for traceability and are not changed by this outline. The source description is treated as a scope basis, not as a complete instructional specification.

This document records PO-approved instructional design decisions and retains the remaining instructional detail as a proposal for review. It is not a full Lesson body and does not claim SME validation, final content approval, publication readiness, implementation, or a physical Lesson-to-Module association.

## 2. Sources and Approved Baseline

| Source | Use and boundary |
|---|---|
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M3_LEARNING_OBJECTIVES_REVIEW.md` | Source-backed S1-M3 analysis and objective wording. The TF14 task brief identifies the two exact wordings below as approved by the PO; this outline preserves them and does not edit TF11. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M2_INSTRUCTIONAL_CONTENT_OUTLINE.md` | Reference for outline organization, objective alignment, examples, and practice planning. Its S1-M2 decisions and HTML/CSS content are not transferred to S1-M3. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_CONTENT_STANDARD_AND_PILOT.md` (TF08) | Content component and authoring guidance; guidance that is not an approved decision remains guidance. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_PILOT_REVIEW_AND_STANDARD_REFINEMENT.md` (TF09 Revision 0.2) | Approved seven-component content-standard structure and governance boundaries. S1-M1-specific decisions are not transferred to S1-M3. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M2_FULL_LESSON_CONTENT.md` | Reference for beginner-facing clarity and separation of examples, practice, review, and governance. Its objectives, section structure, examples, CSS scope, and decisions do not apply to S1-M3. |

### 2.1 Learning Objectives — approved wording

The following exact wording is the approved objective baseline supplied in the TF14 task brief. It is reproduced without changes. No decision ID or date was supplied here, and none is invented. Approval of these objectives does not approve the instructional details in this outline.

1. Diberi sekumpulan item dan informasi apakah urutannya penting, memilih jenis list yang sesuai lalu menyusunnya sebagai ordered list atau unordered list HTML dengan struktur item yang tepat.
2. Diberi kumpulan data sederhana dengan informasi baris dan kolom, menyusun tabel HTML sederhana yang menempatkan informasi tersebut pada baris dan sel yang sesuai.

### 2.2 Approved PO decisions — 2026-12-02

The following decisions were explicitly approved by the PO during the current review. No decision ID is assigned or inferred. These decisions approve instructional design direction only; they do not constitute SME validation, final Lesson/content approval, publication approval, or implementation authorization.

1. **Instructional sections:** Approve these four sections in this exact order and with these exact titles:
   1. Section 1 — Fungsi List dan Pemilihan Jenisnya
   2. Section 2 — Struktur dan Penyusunan List HTML
   3. Section 3 — Memahami Data dalam Baris dan Kolom
   4. Section 4 — Struktur dan Penyusunan Tabel HTML Sederhana
2. **Core HTML elements:** Use `<ol>`, `<ul>`, `<li>`, `<table>`, `<tr>`, `<th>`, and `<td>` for the approved beginner-level instructional scope.
3. **List rules:** Use `<ol>` when item order matters, `<ul>` when item order does not matter, and `<li>` for each item. Teach one list level only.
4. **Table structure:** Use `<table>` as the table container, `<tr>` for each row, one header row using `<th>`, and data rows using `<td>`. The number of cells in each row follows the dataset's column count. Merged cells and complex table structures are excluded.
5. **Instructional examples:** Use steps for submitting an assignment for the ordered-list example; supplies for a group-learning activity for the unordered-list example; and a group-attendance dataset with `Nama` and `Kehadiran`, containing two or three student records, for the table example. Reuse the same attendance dataset from the row-and-column introduction through HTML table construction.
6. **Independent practices:** Include one list practice in which learners decide whether order matters, select `<ol>` or `<ul>`, and construct the list; and one table practice in which learners transform a supplied simple dataset into an HTML table. Each practice must eventually include instructions, an example answer, an answer key, and a short self-check explanation. Exact learner-facing wording and answer content remain to be authored.
7. **Prerequisites:** Learners should understand the function of HTML elements and tags; recognize opening and closing tags; understand placing elements inside other elements; and recognize simple text content in HTML. No prior experience constructing lists or tables is required.
8. **Supporting resources:** The Lesson must be independently learnable without videos or external resources. `video1.mp4` remains unverified and is not required. A video may be included only as optional supporting material after availability and suitability checks.

### 2.3 Applicable content and governance baseline

- Preserve the seven approved core components from TF09-PO-01: Learning Objectives; Core Learning Content; Instructional Material Sections; Examples; Practice / Learning Activities; Supporting Resources; Editorial and Content Review. Overview, prerequisites, learner guidance, and summary remain supporting elements where useful; this outline does not add a new core component.
- TF09-PO-02 through TF09-PO-07 and TF10-PO-01 remain preserved in their S1-M1 context. They do not prescribe S1-M3 objectives, outline, prerequisites, or examples.
- S1-M2’s objectives, three-section structure, HTML/CSS sequence, and examples remain specific to S1-M2 and are not inherited here.
- The S1-M1 pilot baseline remains accepted with content status `DRAFT`; this outline does not change that status or constitute final approval.

## 3. Scope Basis and Design Principles

The source description supports teaching how to make ordered/unordered lists and data tables. The approved objectives focus learner performance on selecting and constructing a list and organizing supplied data in a simple HTML table. The PO decisions in Section 2.2 resolve the instructional structure, core elements, basic list/table rules, example contexts, independent-practice directions, prerequisite baseline, and resource policy recorded there.

The approved outline moves from the purpose of lists, to choosing a type and constructing its item structure, then to reading row-and-column data, and finally to constructing a simple table. Each section maps to one or both approved objectives. List and table identification may support understanding, but is not added as a third objective.

The elements `<ol>`, `<ul>`, `<li>`, `<table>`, `<tr>`, `<th>`, and `<td>` and the basic rules for using them are approved as recorded in Section 2.2. Detailed explanations, code examples, and teaching wording remain subject to authoring and technical review. No HTML feature beyond the bounded beginner examples below is included in the approved scope.

## 4. Approved Instructional Structure and Proposed Teaching Detail

The four section titles, their order, the core elements, list/table rules, and example contexts identified in Section 2.2 are `APPROVED PO DECISION`. The explanatory purposes, detailed subtopic transitions, code wording, and other teaching details below remain `PROPOSED — FOR PO REVIEW` unless stated as approved.

### Section 1 — Fungsi List dan Pemilihan Jenisnya

**Primary alignment:** Learning Objective 1  
**Purpose:** Help learners understand that a list groups related items and choose between ordered and unordered presentation based on whether sequence matters.

**Concepts and proposed subtopic sequence:**

1. A list presents related items as a group.
2. An ordered list presents items where sequence or position matters.
3. An unordered list presents related items where a specific sequence is not required.
4. Decide which list type matches the supplied items and their intended use.

**Approved example context:** Use steps for submitting an assignment as the ordered-list example and supplies for a group-learning activity as the unordered-list example. The exact sample wording and item selection remain `PROPOSED — FOR PO REVIEW`.

**Objective connection:** Prepares learners to select the appropriate type of list in Objective 1. Construction syntax is introduced in Section 2.

### Section 2 — Struktur dan Penyusunan List HTML

**Primary alignment:** Learning Objective 1  
**Purpose:** Show how a selected list type and its individual items are represented in simple HTML.

**Concepts and proposed subtopic sequence:**

1. Use `<ol>` for a list whose item order matters and `<ul>` for a list whose item order does not matter.
2. Use `<li>` for each item in either list type.
3. Relate the opening list element, its item elements, and the closing list element in a short code example.
4. Check that each supplied item is included and that the selected list type matches the stated ordering need.

**Approved example context and rules:** Construct the ordered list from steps for submitting an assignment and the unordered list from supplies for a group-learning activity. Use `<li>` for each item and one list level only. Exact sample wording and code remain `PROPOSED — FOR PO REVIEW`.

**Objective connection:** Models and prepares the construction performance in Objective 1: selecting the type and arranging items in a correct simple list structure.

### Section 3 — Memahami Data dalam Baris dan Kolom

**Primary alignment:** Learning Objective 2  
**Purpose:** Establish how a small dataset can be read across rows and columns before introducing table markup.

**Concepts and proposed subtopic sequence:**

1. Present a small dataset in a plain, non-HTML grid.
2. Identify what each column represents.
3. Read one row as a set of values that belong together.
4. Relate the grid’s row-and-column organization to the table structure learners will construct next.

**Approved example context:** Introduce one group-attendance dataset with the columns `Nama` and `Kehadiran` and two or three student records. Reuse this same dataset in Section 4. Exact student names and attendance values remain `PROPOSED — FOR PO REVIEW`.

**Objective connection:** Provides the row-and-column understanding needed to place supplied information into table rows and cells in Objective 2.

### Section 4 — Struktur dan Penyusunan Tabel HTML Sederhana

**Primary alignment:** Learning Objective 2  
**Purpose:** Model how a simple supplied dataset is placed in rows and cells in an HTML table.

**Concepts and proposed subtopic sequence:**

1. Use `<table>` as the table container.
2. Use `<tr>` for each row.
3. Use one header row with `<th>` and data rows with `<td>`.
4. Match each row's cell count to the number of columns in the dataset.
5. Map the same attendance dataset from Section 3 into the table and check that values remain in the intended row and column positions.

**Approved example context and structure:** Build the HTML table from the same group-attendance dataset introduced in Section 3, with `Nama` and `Kehadiran` and two or three student records. Use one header row with `<th>`, data rows with `<td>`, and a cell count matching the dataset's two columns. Merged cells and complex table structures are excluded. Exact student names, attendance values, and code remain `PROPOSED — FOR PO REVIEW`.

**Objective connection:** Directly prepares learners to construct the simple data table and place information in the intended rows and cells in Objective 2.

## 5. Proposed Learning Flow

The approved four-section order and the proposed flow within it are:

1. Explain why related items may be presented as a list.
2. Compare when order matters and when it does not; select ordered or unordered presentation.
3. Model the corresponding list elements and construct short examples.
4. Present a small dataset as rows and columns without HTML markup.
5. Relate that organization to table rows and cells.
6. Construct a simple HTML table from the supplied dataset and review the placement of its values.
7. Offer the two approved independent-practice types: list selection and construction, and transformation of a supplied dataset into an HTML table. Each practice must eventually contain instructions, an example answer, an answer key, and a short self-check explanation; the exact content remains for later authoring.

The sequence uses list and table concepts supported by the source description. It does not repeat S1-M1’s web/HTML introduction or S1-M2’s text, link, image, or CSS instruction. A short transition may refer to prior HTML markup only if needed to understand the code; its wording and need remain proposed.

## 6. Proposed Practice and Evaluation Direction

The independent-practice types and their required eventual components are `APPROVED PO DECISION` as recorded in Section 2.2. Exact learner-facing instructions, example answers, answer keys, and self-check explanations remain `PROPOSED — FOR PO REVIEW`. This outline does not establish a scored assessment, passing threshold, Quiz, Project, completion rule, or K-41 evidence.

| Objective | Approved independent-practice direction | Possible learner evidence |
|---|---|---|
| Objective 1 | Learners determine whether order matters, select `<ol>` or `<ul>`, and construct the HTML list using `<li>` for each item and one list level. | A written or completed snippet shows the appropriate list type and includes the supplied items in the intended order. |
| Objective 2 | Learners transform a supplied simple dataset into an HTML table using the approved table structure. | A written or completed snippet shows the supplied data in the intended row-and-column arrangement, with cell count following the dataset's column count. |

Each practice must eventually include instructions, an example answer, an answer key, and a short self-check explanation. Their exact wording and content, the precise task data, whether work is handwritten or typed, and evaluation criteria remain open. Any future practice should align to the exact approved objective wording and remain distinct from system completion evidence.

## 7. Core Component Alignment and Supporting Resources

| TF09-PO-01 core component | Proposed place in later authoring | Status / boundary |
|---|---|---|
| Learning Objectives | Section 2.1 | Exact wording is the approved baseline supplied for TF14. |
| Core Learning Content | Proposed Sections 1–4 | Teaching explanations remain proposed. |
| Instructional Material Sections | Sections 1–4 in the exact approved order and with the approved titles | Section titles and order are approved; detailed teaching remains proposed. |
| Examples | Assignment-submission steps; group-learning supplies; one reusable group-attendance dataset | Contexts and dataset structure are approved. Exact text, student records, and code remain proposed. |
| Practice / Learning Activities | List selection/construction and transformation of a simple dataset into an HTML table | Practice types and required eventual components are approved; task wording, answers, and evaluation remain open. |
| Supporting Resources | Independently learnable without videos or external resources | `video1.mp4` is unverified and not required. Any video is optional and requires availability and suitability checks before inclusion. |
| Editorial and Content Review | Editorial and technical checks in Section 9 | No review completion or approval is claimed. |

The following prerequisites are approved: understand the function of HTML elements and tags; recognize opening and closing tags; understand placing elements inside other elements; and recognize simple text content in HTML. No prior experience constructing lists or tables is required. No mandatory progression rule is inferred from source ordering or required status. Any Lesson Overview, learner instructions, or summary may be considered as supporting elements during full authoring.

## 8. Scope Exclusions

The following are outside the approved core scope in this outline unless separately supported and approved:

- Nested lists and description lists.
- Advanced list attributes or list customization.
- Complex tables, merged cells, captions, column groups, and other advanced table features.
- CSS styling, JavaScript, or other scripting.
- Sorting, filtering, or manipulating data.
- Advanced accessibility implementation.
- A specific editor, software installation, runtime demonstration, or browser requirement.

The approved use of one header row with `<th>` does not expand this outline into advanced accessibility instruction.

## 9. Editorial and Technical Review Notes

Before a full Lesson draft is considered complete, a suitable review should check:

- The exact two objective wordings match the approved baseline and each proposed section supports the intended objective.
- The explanation distinguishes ordered from unordered lists using sequence relevance, not visual styling, and uses one list level with `<li>` for each item.
- The table example uses the same group-attendance dataset throughout, one `<th>` header row, `<td>` data cells, and cell counts matching dataset columns; no merged or complex table structures are introduced.
- Examples remain short, beginner-appropriate, internally consistent, and within the approved scope.
- Each practice includes the approved required components when authored, without presuming a particular application or system-stored completion record.
- Any selected supporting resource has its identity, rights, locator, availability, relevance, and learner readiness checked under the applicable process. No such resource is verified here.

These are proposed review checks, not evidence of technical validation, SME validation, PO approval, or learner testing.

## 10. Open Decisions and Limitations

| Item | Status | Boundary |
|---|---|---|
| Approved four-section sequence and titles | Resolved — `APPROVED PO DECISION` | Exact titles and order are recorded in Section 2.2. |
| Core list/table elements and basic list/table rules | Resolved — `APPROVED PO DECISION` | The seven elements, one-level list rule, header/data row structure, and cell-count rule are recorded in Section 2.2. |
| Approved example contexts and shared dataset | Resolved — `APPROVED PO DECISION` | Exact sample wording, student names, attendance values, and final code remain to be authored. |
| Independent-practice design and required components | Resolved — `APPROVED PO DECISION` for practice types and required components | Exact instructions, example answers, answer keys, self-check explanations, and evaluation criteria remain open to authoring/review. |
| Prerequisite baseline and no prior list/table construction experience | Resolved — `APPROVED PO DECISION` | No mandatory progression or system-enforced prerequisite is established. |
| Supporting-resource policy | Resolved — `APPROVED PO DECISION` | Independent learnability is required; `video1.mp4` remains unverified and optional only after availability/suitability checks. |
| Detailed learner-facing instructional wording, code, and section transitions | `OPEN — REQUIRES PO REVIEW` | The PO decisions establish instructional direction, not the complete Lesson body. |
| Evaluation criteria, scoring, Quiz/Project, or completion behavior | `OPEN — REQUIRES PO DECISION` | This outline approves no scoring threshold, Quiz/Project mapping, completion rule, or K-41 evidence. |
| Supporting-resource selection or actual video availability | `NOT VERIFIED` | No resource is selected or validated; `video1.mp4` remains an unverified filename. |
| Technical review, SME validation, and final content approval | `OPEN` / `NOT VERIFIED` | No SME assignment, validation, or final approval is claimed. |
| Publication readiness and physical Lesson-to-Module association | `NOT VERIFIED` | This outline provides no publication or database evidence. |

## 11. Governance and Gate Preservation

This is a documentation-only outline. The PO decisions recorded here do not change source metadata, the approved objectives, any other Lesson, Gate status, K-41 status, implementation, or publication state. They create no Quiz/Project mapping, completion criteria, validator, or physical Lesson-to-Module relationship.

| Gate | Preserved status |
|---|---|
| Gate 1 | APPROVED |
| Gate 2 | OPEN |
| Gate 3 | BLOCKED |
| Gate 4 | BLOCKED |
| Gate 5 | BLOCKED |
| Gate 6 | NOT STARTED |

K-41 remains `NOT YET IMPLEMENTED`. S1-M1 remains the accepted pilot baseline with content status `DRAFT`; acceptance is not final content approval, SME validation, or publication approval.

## 12. Change Log

| Field | Record |
|---|---|
| Document version | 1.1 |
| Creation date | 2026-12-02 |
| Scope | Created a proposed four-section S1-M3 instructional outline, learning flow, objective alignment, possible practice directions, scope exclusions, and review/open-decision notes. |
| Objective baseline | Preserved both exact objective wordings supplied as PO-approved in the TF14 task brief. No decision ID or date was invented. |
| Approval boundary | PO-approved instructional design decisions are recorded above; the outline remains `DRAFT — FOR PO REVIEW`. The decisions do not constitute SME validation, final content approval, publication approval, or implementation. |
| Sources | S1-M3 Learning Objectives Review; S1-M2 Instructional Content Outline; TF08; TF09 Revision 0.2; S1-M2 Full Lesson Content. |
| Files changed | This TF14 outline only. No other document, source metadata, curriculum JSON, application code, database, schema, migration, seeder, test, build artifact, or Git history was changed or operated on. |
| Revision entry — 2026-12-02 | Recorded PO approval of the four-section structure, core HTML elements and list/table rules, example contexts and shared attendance dataset, independent-practice design, prerequisite baseline, and supporting-resource policy. Updated corresponding proposed/open labels; unresolved lesson prose and evaluation details remain open. No decision ID was assigned. |
