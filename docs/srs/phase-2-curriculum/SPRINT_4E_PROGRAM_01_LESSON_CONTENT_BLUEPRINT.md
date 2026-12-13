# Sprint 4E — Program 01 Lesson Content Blueprint

## 1. Document Information

| Field | Value |
|---|---|
| Project | BakatKita |
| Program | Program 01 — HTML & CSS Fundamentals |
| Document type | Content blueprint for Project Owner/SME review |
| Status | Draft; source and approval gaps remain |
| Scope | Five Modules, 25 listed Lessons, content/resource/criteria readiness |
| Authorization | Documentation only; no implementation authorization |

This blueprint records supported facts and gaps. It does not fill missing content with generated material.

## 2. Executive Summary

The current Program 01 map lists five Module headings and 25 Lesson titles/positions. It does not provide approved per-Lesson outcomes, learning content, activities, expected outputs, resource assets, content types, completion criteria, evidence contracts, or SME approval. Thus all 25 Lessons are NOT READY.

No inspected source classifies the Lessons as required or optional. All 25 remain NOT DECIDED; position is not evidence of requirement. This affects the completion set under K-15/K-40 and the publication set under K-41.

K-41 is already decided in the current Decision Log: publication must be rejected and the Version remain DRAFT if any required Lesson lacks valid structured, server-verifiable criteria. K-41 does not classify the 25 Lessons or supply criterion types and validators.

The Final Project is named Responsive Website. Its detailed brief and project-specific rubric are unavailable. K-36/K-37 settle scoring rules, not the missing Program 01 rubric details.

## 3. Scope and Non-Goals

**In scope:** source traceability for each title/position; missing fields per Lesson; required/optional status; K-12–K-17, K-30, and K-35–K-41 boundaries; readiness and approval questions.

**Out of scope:** authoring lesson content, outcomes, activities, output, resource or project rubric; deciding required/optional status; defining official criterion types, validators, JSON/API/schema/DDL; changing Decision Log, Sprint 4A–4D, application, API, schema, database, migration, seed, dependency or configuration; declaring anything publishable.

## 4. Authoritative Sources and Evidence

| Source | Status | Evidence and limit |
|---|---|---|
| DECISION_LOG.md | FOUND | Current working-tree K-01–K-42 and relevant Sections B, C, D, F inspected. Decision authority. |
| PROGRAM_01_HTML_CSS_CURRICULUM.md | FOUND | Five Module headings, 25 titles/order, and project name; details explicitly missing. |
| PROGRAM_DOMAIN_ARCHITECTURE_PROPOSAL.md (Sprint 4A) | FOUND | Program/Path distinction, Version-owned Modules, Class pairing, enrollment by class_id. Proposal, not deployed schema. |
| SPRINT_4B_TECHNICAL_DATABASE_DESIGN.md with Sprint 4C | FOUND | Candidate Lesson/resource/progress design, not deployed schema. |
| SPRINT_4D_LESSON_CONTENT_SPECIFICATION.md | FOUND | Reports titles/order only and 0/25 detailed content, approved resources, and criteria. |
| CURRICULUM_MAPPING_SUMMARY.md | FOUND | Historical/editorial mapping; not approved detailed Lesson content. |
| CURRICULUM_SPECIFICATION.md | FOUND | Historical Phase 2.3; its 48-Module baseline is superseded by K-02. |
| WEB_DEVELOPER_CURRICULUM.md | FOUND | Historical/editorial outline; not an approved per-Lesson source for this pilot. |
| UI_UX_DESIGNER_CURRICULUM.md; DATA_ANALYST_CURRICULUM.md | FOUND | Historical outlines, not Program 01 lesson-detail sources. |
| schema-contract.json and migrations 0001–0008 | FOUND | Current schema has Module Materials/progress; no Lesson, Lesson resource, Lesson progress or Lesson reflection tables. Historical migrations unchanged. |
| Enrollment/Roadmap routes | FOUND | Existing class-bound Enrollment, Module progress and Module Material behavior; not Lesson completion behavior. |
| Lesson progress/reflection API or service | NOT FOUND | No such current route/service found. |
| General Lesson resource/file authorization | NOT VERIFIED | File uploader FK exists, but is not a complete access policy. No general Lesson file-delivery flow found in current API inventory. |

### 4.1 Historical-source boundary

Older Web Developer outlines and 48-Module documents are historical/editorial. Broad outcomes or module descriptions there are not mapped to a Program 01 Lesson by an approved source, so they are not promoted to official Lesson outcomes in this blueprint.

## 5. Program 01 Learning Architecture

Conceptual relationship: CareerPath → Program → CurriculumVersion → Module → Lesson. A Class pairs with the Version on publication; Enrollment remains anchored to class_id. Final Project is separate from Lesson. Published Version content is immutable; learner progress remains bound to the original Enrollment/Class/Version.

| Rule | Status | Source |
|---|---|---|
| Pilot target: 5 Modules / 25 Lessons | DECIDED | K-03 |
| Module/Lesson sequence follows position | DECIDED | K-04 |
| Version owns Module; Module owns Lesson | DECIDED | K-39 |
| Enrollment remains tied to class_id | DECIDED | K-39 |
| Required/optional classification | NOT DECIDED | No source found |
| Final Project separate from Lessons | DECIDED | K-18, K-35–K-40 |

## 6. Curriculum Module Overview

| Module | Listed Lessons | Content | Resources | Criteria | Readiness |
|---|---:|---|---|---|---|
| 01 — INTRODUCTION TO WEB DEVELOPMENT | 5 | Titles only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 02 — HTML FUNDAMENTALS | 5 | Titles only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 03 — CSS FUNDAMENTALS | 5 | Titles only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 04 — LAYOUT & RESPONSIVE DESIGN | 5 | Titles only | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 05 — FINAL PROJECT: RESPONSIVE WEBSITE | 5 Lesson titles; project named separately | NOT AVAILABLE; project brief incomplete | NOT AVAILABLE | NOT AVAILABLE | NOT READY |

## 7. Required/Optional Lesson Classification

No authoritative source classifies any of the 25 Lessons. Do not infer classification from position or Module. Every row remains NOT DECIDED.

| Module | Position | Lesson title | Required/Optional |
|---|---:|---|---|
| 01 | 1 | Introduction to Web Development | NOT DECIDED |
| 01 | 2 | How the Web Works | NOT DECIDED |
| 01 | 3 | Development Environment Setup | NOT DECIDED |
| 01 | 4 | Introduction to HTML & CSS | NOT DECIDED |
| 01 | 5 | Web Standards, Validation & Accessibility | NOT DECIDED |
| 02 | 1 | HTML Document Structure | NOT DECIDED |
| 02 | 2 | HTML Text & Formatting | NOT DECIDED |
| 02 | 3 | Links, Images & Lists | NOT DECIDED |
| 02 | 4 | Tables & Forms | NOT DECIDED |
| 02 | 5 | Semantic HTML | NOT DECIDED |
| 03 | 1 | Introduction to CSS | NOT DECIDED |
| 03 | 2 | Selectors & Specificity | NOT DECIDED |
| 03 | 3 | Colors & Typography | NOT DECIDED |
| 03 | 4 | CSS Box Model | NOT DECIDED |
| 03 | 5 | Backgrounds & Borders | NOT DECIDED |
| 04 | 1 | CSS Display & Positioning | NOT DECIDED |
| 04 | 2 | CSS Flexbox | NOT DECIDED |
| 04 | 3 | CSS Grid | NOT DECIDED |
| 04 | 4 | Responsive Web Design | NOT DECIDED |
| 04 | 5 | Website Layout Optimization | NOT DECIDED |
| 05 | 1 | Project Brief & Planning | NOT DECIDED |
| 05 | 2 | Website Structure Implementation | NOT DECIDED |
| 05 | 3 | Styling & Responsive Implementation | NOT DECIDED |
| 05 | 4 | Testing & Quality Review | NOT DECIDED |
| 05 | 5 | Final Project Submission | NOT DECIDED |

K-15 needs the required Lesson/evaluation set to derive Module completion. K-40 uses required learning for Program completion. K-41 gates publication criteria for each required Lesson. Without a classification, neither the completion denominator nor exact publication set is known.


## 8. Lesson Content Blueprint — Module 01 — INTRODUCTION TO WEB DEVELOPMENT

**Source:** PROGRAM_01_HTML_CSS_CURRICULUM.md (title/order only). Module description, outcomes, content, resource and criteria: NOT AVAILABLE.

### 01.01 — Introduction to Web Development

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 1 within Module 01. | DECIDED by source order |
| Title | Introduction to Web Development | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 01.02 — How the Web Works

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 2 within Module 01. | DECIDED by source order |
| Title | How the Web Works | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 01.03 — Development Environment Setup

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 3 within Module 01. | DECIDED by source order |
| Title | Development Environment Setup | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 01.04 — Introduction to HTML & CSS

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 4 within Module 01. | DECIDED by source order |
| Title | Introduction to HTML & CSS | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 01.05 — Web Standards, Validation & Accessibility

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 5 within Module 01. | DECIDED by source order |
| Title | Web Standards, Validation & Accessibility | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |


## 9. Lesson Content Blueprint — Module 02 — HTML FUNDAMENTALS

**Source:** PROGRAM_01_HTML_CSS_CURRICULUM.md (title/order only). Module description, outcomes, content, resource and criteria: NOT AVAILABLE.

### 02.01 — HTML Document Structure

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 1 within Module 02. | DECIDED by source order |
| Title | HTML Document Structure | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 02.02 — HTML Text & Formatting

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 2 within Module 02. | DECIDED by source order |
| Title | HTML Text & Formatting | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 02.03 — Links, Images & Lists

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 3 within Module 02. | DECIDED by source order |
| Title | Links, Images & Lists | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 02.04 — Tables & Forms

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 4 within Module 02. | DECIDED by source order |
| Title | Tables & Forms | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 02.05 — Semantic HTML

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 5 within Module 02. | DECIDED by source order |
| Title | Semantic HTML | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |


## 10. Lesson Content Blueprint — Module 03 — CSS FUNDAMENTALS

**Source:** PROGRAM_01_HTML_CSS_CURRICULUM.md (title/order only). Module description, outcomes, content, resource and criteria: NOT AVAILABLE.

### 03.01 — Introduction to CSS

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 1 within Module 03. | DECIDED by source order |
| Title | Introduction to CSS | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 03.02 — Selectors & Specificity

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 2 within Module 03. | DECIDED by source order |
| Title | Selectors & Specificity | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 03.03 — Colors & Typography

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 3 within Module 03. | DECIDED by source order |
| Title | Colors & Typography | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 03.04 — CSS Box Model

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 4 within Module 03. | DECIDED by source order |
| Title | CSS Box Model | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 03.05 — Backgrounds & Borders

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 5 within Module 03. | DECIDED by source order |
| Title | Backgrounds & Borders | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |


## 11. Lesson Content Blueprint — Module 04 — LAYOUT & RESPONSIVE DESIGN

**Source:** PROGRAM_01_HTML_CSS_CURRICULUM.md (title/order only). Module description, outcomes, content, resource and criteria: NOT AVAILABLE.

### 04.01 — CSS Display & Positioning

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 1 within Module 04. | DECIDED by source order |
| Title | CSS Display & Positioning | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 04.02 — CSS Flexbox

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 2 within Module 04. | DECIDED by source order |
| Title | CSS Flexbox | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 04.03 — CSS Grid

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 3 within Module 04. | DECIDED by source order |
| Title | CSS Grid | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 04.04 — Responsive Web Design

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 4 within Module 04. | DECIDED by source order |
| Title | Responsive Web Design | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 04.05 — Website Layout Optimization

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 5 within Module 04. | DECIDED by source order |
| Title | Website Layout Optimization | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |


## 12. Lesson Content Blueprint — Module 05 — FINAL PROJECT: RESPONSIVE WEBSITE

**Source:** PROGRAM_01_HTML_CSS_CURRICULUM.md (title/order only). Module description, outcomes, content, resource and criteria: NOT AVAILABLE.

### 05.01 — Project Brief & Planning

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 1 within Module 05. | DECIDED by source order |
| Title | Project Brief & Planning | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 05.02 — Website Structure Implementation

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 2 within Module 05. | DECIDED by source order |
| Title | Website Structure Implementation | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 05.03 — Styling & Responsive Implementation

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 3 within Module 05. | DECIDED by source order |
| Title | Styling & Responsive Implementation | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 05.04 — Testing & Quality Review

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 4 within Module 05. | DECIDED by source order |
| Title | Testing & Quality Review | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |

### 05.05 — Final Project Submission

| Field | Value | Status |
|---|---|---|
| Lesson ID | No source identifier found; none assigned here. | NOT AVAILABLE |
| Position | 5 within Module 05. | DECIDED by source order |
| Title | Final Project Submission | FOUND — title only |
| Required/Optional | No source or approval classifies this Lesson. | NOT DECIDED |
| Source | PROGRAM_01_HTML_CSS_CURRICULUM.md; title/order only. | PARTIALLY AVAILABLE |
| Learning Outcomes | No approved outcome mapped to this Lesson. | NOT AVAILABLE |
| Core Content | No approved concepts, explanation, examples, or demonstration found. | NOT AVAILABLE |
| Learning Activity | No approved activity or instructions found; none proposed. | NOT AVAILABLE |
| Expected Output | No approved participant output found. | NOT AVAILABLE |
| Resource | No approved resource instance, URL, file, or source found. | NOT AVAILABLE |
| Content Type | No source classifies this Lesson's content type. | NOT AVAILABLE |
| Completion Criteria | No per-Lesson criterion found; do not infer from title. | NOT AVAILABLE |
| Evidence and Validation | No approved evidence shape or server validator found. | NOT AVAILABLE |
| SME Approval | No approval evidence found. | NOT AVAILABLE |
| Readiness | Title availability alone is not publication readiness. | NOT READY |


## 13. Resource Mapping

The current contract/migrations contain Module-owned materials of types TEXT, VIDEO_LINK, FILE and module-level material_progress. Sprint 4B's lesson_resources is only a candidate design. No approved resource instance for Program 01 was found.

| Type | Source evidence | Approved Program 01 instances | Status |
|---|---|---:|---|
| TEXT | Legacy Module Material; Sprint 4B candidate | 0 | NOT AVAILABLE for these Lessons |
| VIDEO_LINK | Legacy Module Material; Sprint 4B candidate | 0 | NOT AVAILABLE for these Lessons |
| FILE | Legacy Module Material; Sprint 4B candidate; file uploader FK | 0 | NOT AVAILABLE for these Lessons |
| Other | No official source | 0 | OPEN; do not invent |

K-30 requires returning only PUBLISHED Lesson/resources from an Enrollment's PUBLISHED or ARCHIVED Version and server-side URL/file validation; DRAFT Versions are inaccessible. Exact resource status/storage/access rules remain unimplemented. Do not map old Module Materials to Lessons without reviewed evidence. A resource is not completion evidence; video watch percentage is prohibited by K-12. K-38 learner-owned project submission files are not the ownership policy for published course resources.

## 14. Completion Criteria Mapping

No content type or per-Lesson criterion was found. No criterion type, evidence, validator, or final schema is proposed.

| Module | Pos. | Lesson title | Content type | Criteria | Evidence/validation | Status |
|---|---:|---|---|---|---|---|
| 01 | 1 | Introduction to Web Development | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 01 | 2 | How the Web Works | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 01 | 3 | Development Environment Setup | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 01 | 4 | Introduction to HTML & CSS | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 01 | 5 | Web Standards, Validation & Accessibility | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 02 | 1 | HTML Document Structure | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 02 | 2 | HTML Text & Formatting | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 02 | 3 | Links, Images & Lists | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 02 | 4 | Tables & Forms | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 02 | 5 | Semantic HTML | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 03 | 1 | Introduction to CSS | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 03 | 2 | Selectors & Specificity | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 03 | 3 | Colors & Typography | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 03 | 4 | CSS Box Model | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 03 | 5 | Backgrounds & Borders | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 04 | 1 | CSS Display & Positioning | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 04 | 2 | CSS Flexbox | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 04 | 3 | CSS Grid | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 04 | 4 | Responsive Web Design | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 04 | 5 | Website Layout Optimization | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 05 | 1 | Project Brief & Planning | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 05 | 2 | Website Structure Implementation | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 05 | 3 | Styling & Responsive Implementation | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 05 | 4 | Testing & Quality Review | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |
| 05 | 5 | Final Project Submission | NOT AVAILABLE | NOT AVAILABLE | NOT AVAILABLE | NOT READY |

**DECIDED:** K-12 requires per-Lesson, content-type-aware criteria in the Lesson Content Specification and server validation. No manual toggle, client-final status, or watch percentage; until criteria are approved, progress accepts START only. K-41 requires structured, server-verifiable criteria for each required Lesson before publication; missing/invalid criteria reject publication and leave the Version DRAFT.

**OPEN / NOT AVAILABLE:** required/optional classification; criterion types, evidence format, validators, error contract, criteria versioning/storage, and all 25 per-Lesson criteria.

## 15. Reflection and Knowledge Check Mapping

| Concern | Rule | Status |
|---|---|---|
| Reflection | One per Enrollment/Lesson, unscored plain text; starts after Lesson START; editable while ACTIVE; latest answer is active; read-only after COMPLETED/ARCHIVED; owner-only; no revision history for pilot | DECIDED — K-13 |
| Initial reflection length | 20–2,000 after trim, configured rather than hardcoded | Initial value awaits confirmation under Decision Log §B |
| Prompt/required status per Lesson | No per-Lesson prompt or requirement found | NOT AVAILABLE / OPEN |
| Lesson knowledge check | Reflection, no score | DECIDED — K-17 |
| Scored Quiz | Module-level using existing quiz model | DECIDED — K-17 |

## 16. Module Completion Dependencies

| Module | Required Lesson set | Required evaluation | Project condition | Status |
|---|---|---|---|---|
| 01 | NOT DECIDED | NOT AVAILABLE | None identified in source | NOT READY |
| 02 | NOT DECIDED | NOT AVAILABLE | None identified in source | NOT READY |
| 03 | NOT DECIDED | NOT AVAILABLE | None identified in source | NOT READY |
| 04 | NOT DECIDED | NOT AVAILABLE | None identified in source | NOT READY |
| 05 | NOT DECIDED | NOT AVAILABLE | Project approval is a Module condition only if explicitly decided (K-15) | NOT READY |

K-15 requires server-derived Module completion after all required Lessons and evaluations, with Lesson and Module completion saved in the same transaction. The server is the sole decider; no client completion endpoint. K-40 separately requires Final Project approval for Program completion.

## 17. Final Project Boundary

Program 01 Final Project is Responsive Website (K-40), separate from the Lesson named “Final Project Submission.”

| Concern | Rule | Status |
|---|---|---|
| Gate A | Checks Enrollment/access, required Module 05 Lessons and required evaluations; independent of project/submission/review status (K-35). | DECIDED |
| Submission lifecycle | Separately follows K-20–K-23. | DECIDED |
| Mentor review | Post-submission, not a Gate A prerequisite. | DECIDED |
| Passing score | 75/100 (K-36). | DECIDED |
| Rubric mechanics | Weighted criteria, mandatory minimums and rounding under K-37. | DECIDED |
| Program 01 brief/rubric details | Names, weights, minima, full brief and submission details not found. | NOT AVAILABLE |
| Project approval for Module 05 | Only if explicitly approved as Module condition (K-15). | OPEN unless approved elsewhere |
| Project approval for Program completion | Required (K-40). | DECIDED |

No brief, rubric, criterion, artifact requirement, or submission lifecycle is invented here.

## 18. Publication Readiness Assessment

| Dimension | Status | Evidence |
|---|---|---|
| Content | NOT READY | Titles/order only; 0/25 detailed approved packages. |
| Resources | NOT READY | 0/25 approved resources found. |
| Required/optional classification | BLOCKED | No classification source; required completion/publication set unknown. |
| Completion criteria | NOT READY | 0/25 criteria found; K-12/K-41 rules decided, criteria absent. |
| Server validation | NOT VERIFIED | No Lesson completion API/service/validator found. |
| CurriculumVersion publication | BLOCKED | Required set unresolved and criteria absent; any required Lesson with missing/invalid criteria blocks publication per K-41. No database Version status changed. |
| Final Project | NOT READY | Project named, scoring rules exist; project brief/rubric details absent. |

## 19. SME and Product Owner Approval Checklist

Checklist items are pending, not approvals. Do not create roles or workflows beyond K-27–K-29.

**Product decisions**
- [ ] Classify every Lesson required/optional and record rationale.
- [ ] Decide whether Project approval is a Module 05 completion condition, preserving K-40 Program completion.
- [ ] Confirm required reflection prompts and required learning evaluations.
- [ ] Confirm configured initial reflection length under Decision Log §B.
- [ ] Identify other Program completion prerequisites rather than assume them.

**Pedagogical/content review**
- [ ] Approve learning outcomes and scope/depth per Lesson.
- [ ] Approve concepts, examples, demonstrations, activities and expected outputs.
- [ ] Approve content type per Lesson.
- [ ] Approve reflection prompt/guidance where applicable.
- [ ] Approve resource source, rights, placement and freshness expectations.
- [ ] Approve the separate Responsive Website brief and project-specific rubric.

**Technical validation**
- [ ] For every required Lesson, approve structured criteria, evidence, server validation and failure behavior.
- [ ] Review criteria representation/versioning against immutable CurriculumVersion behavior.
- [ ] Define URL/file validation and learner access for course resources.
- [ ] Review Enrollment/Class/Version ownership, locked content response, persistence, and atomic Module completion.
- [ ] Confirm required Module evaluations; do not add a scored Lesson Quiz.

## 20. Open Issues and Risks

| ID | Issue | Impact |
|---|---|---|
| O4E-01 | Required/optional classification missing | Completion denominator and K-41 publication set cannot be finalized. |
| O4E-02 | Approved outcomes and detailed content absent | No learner-ready curriculum or confirmed pedagogical scope. |
| O4E-03 | Content type, criteria, evidence and validator absent | Progress remains START-only pending approval; publication blocks if a required Lesson lacks criteria. |
| O4E-04 | Resource source/rights/mapping absent | Delivery/access cannot be confirmed. |
| O4E-05 | Lesson progress/reflection schema and APIs absent | No end-to-end Lesson flow; future design must preserve enrollment/version isolation. |
| O4E-06 | Project-specific brief/rubric absent | Program 01 Final Project is not ready for full assessment flow. |
| O4E-07 | Project approval as Module 05 condition unresolved | Risk of confusing Module completion and Program completion. |
| O4E-08 | Resource requiredness/optional Lesson behavior unresolved | K-41 is not expanded into an unapproved resource gate. |

Risks: incorrect completion without evidence; leakage of locked/cross-Enrollment content; moving progress to another Version; misrepresenting legacy Module Materials as approved Lesson resources; conflating the Module 05 Lesson title with Project submission/review.

## 21. Traceability to Decision Log

| Decisions | Blueprint application |
|---|---|
| K-01–K-04 | Immutable versions; planning targets and Program 01 pilot retained; linear position order. |
| K-05–K-10 | Enrollment, archive and read access follow the participant's Enrollment and bound Class/Version. |
| K-11 | No mastery is inferred or auto-filled by this blueprint. |
| K-12–K-14 | Server criteria; START-only until criteria approval; sequential unlock; locked content omitted; Reflection rules. |
| K-15–K-16 | Server-only atomic Module completion; Program roadmap follows Module position. |
| K-17, K-31 | Unscored reflection vs Module-level scored Quiz; quiz answer protection unchanged. |
| K-18–K-24 | Existing Project, Quiz, submission and review decisions not redesigned. |
| K-25–K-29 | SLA/moderation rules unchanged; no new role or approval flow. |
| K-30 | Only published content/resources from accessible published/archived Version; URL/file validation. |
| K-32–K-34 | Atomic Version/Class publication/rollover; no historical Enrollment rebind. |
| K-35–K-38 | Gate A separate from lifecycle/review; project score/rubric rules; submission file rule not copied to course resources. |
| K-39–K-40 | Version-owned Module, class_id Enrollment, separate Final Project and Program completion. |
| K-41 | Required Lessons need structured valid server-verifiable criteria before publication. |
| K-42 | Submission attempt-number rules unchanged and outside Lesson blueprint. |

## 22. Sprint 4E Validation and Change Boundary

Validation checklist: 25 source titles/positions are listed; no new Lesson is introduced; all classifications remain NOT DECIDED; each Lesson has the requested identity, source, outcomes, content, activity, output, resource, content type, criteria, evidence, SME approval and readiness fields; no content or criteria is claimed approved; K-41's decided gate is applied only to required Lessons; Final Project and Lesson are separate; K-12–K-17 and K-35–K-40 are preserved.

Only this new documentation file is part of Sprint 4E. No source document, Decision Log, Sprint 4A–4D document, source code, API, schema, migration, database, seed, dependency, configuration, or other file is authorized or changed. No file is staged or committed.

## Sprint 4F Recommendation

Obtain Product Owner/SME decisions for required/optional classification and approved per-Lesson content. Approve resource sources/rights and per-Lesson content types, criteria, evidence and server validators. Complete the separate Responsive Website brief/rubric and clarify its relationship to Module 05 completion. Only then prepare technical contracts and implementation proposals for separate review.
