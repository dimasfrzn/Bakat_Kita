# Program 01 — HTML & CSS Fundamentals Curriculum Validation

Status: structural/content audit only. Facts, findings and recommendations are separated below. Proposed outcomes are editorial suggestions, not approved learning claims. No source curriculum was edited.

## 1. Source structure and validation summary

`data/curriculum/learning_roadmap.json` describes 5 ordered stages, 25 lessons (5 per stage), and 5 stage quizzes (5 questions each). Every quiz currently uses a 75/100 pass threshold. Five lessons (one per stage, lesson 5) explicitly carry `content_status: PROPOSED`; the other 20 omit editorial status. Therefore none of the 25 should be treated as editorially approved based on this field inventory. The JSON is prototype/source content, not a published database curriculum. It has no approved structured server-verifiable completion criteria; titles/static quiz scoring are not production evidence.

### Canonical data mapping recommendation

| Current JSON/UI term | Canonical persisted term | Rationale and gap |
| --- | --- | --- |
| Stage 1–5 | `modules.position` 1–5 | Existing Module is the curriculum unit, already tied to progress, quiz and project. “Stage” can remain UI copy; a separate `stages` table would duplicate ordering/ownership. |
| Lesson 1–25 | `materials` rows (five per Module) | Existing Material is the ordered instructional record and `material_progress` already links completion to it. Extend for requiredness/editorial state/K-41 criteria before publication; do not create a second Lesson/progress tree unless multi-resource lesson semantics require it. |
| Stage quiz | `quizzes` one per Module | Existing schema enforces one quiz per Module. Reuse questions/options and persisted attempts; map after content approval and ensure explanation content exists. |
| Final Project | Existing `projects` row in Module 05 with rubric/progress/submission/review | K-40 and current domain already specify one Project in Module 05. Program 01 project is “Responsive Website”; JSON Stage 5 completion is not project approval. |

This mapping is a recommended schema direction, not a claim that these Module/Material/quiz/project rows exist in the audited DB; the relevant tables had zero rows.

## 2. Stage-by-stage curriculum map

| Stage | Current lesson sequence (titles/topics) | Quiz coverage | Review notes / proposed learning outcome |
| --- | --- | --- | --- |
| 1 — Dasar HTML | Web & HTML; teks, link, gambar; list & table; form/input; metadata dokumen *(lesson 5 PROPOSED)* | heading tag, `href`, image `alt`, ordered list, label `for` | Coherent semantic HTML foundation. Proposed outcome: build a small multi-section page with valid links, meaningful image alternatives, structured data and labeled form controls. Metadata should include title/description and document language/viewport where in scope. |
| 2 — Dasar CSS | selector/style modes; color, font and typography; box model; specificity/cascade/inheritance; reset/normalization *(lesson 5 PROPOSED)* | `.card` selector, box model order, text color, `box-sizing: border-box`, selector priority | Order is mostly sound; introduce cascade before asking learner to diagnose conflicts. Proposed outcome: style a semantic page with readable type, predictable spacing and explainable selector precedence. Clarify that reset/normalization is a technique, not a mandatory framework. |
| 3 — Layout & Responsive | display/position/flow; Flexbox; Grid; responsive/media queries; responsive images/overflow *(lesson 5 PROPOSED)* | `display:flex`, main axis, media query, `fr`, viewport meta | Quiz includes viewport metadata from HTML; ensure it is reviewed or explicitly recalled. Proposed outcome: compose a responsive layout and images that avoid horizontal overflow at agreed breakpoints. |
| 4 — CSS Lanjutan & Animasi | variables/functions; pseudo selectors/elements; transition/transform; keyframes; reduced motion *(lesson 5 PROPOSED)* | `var()`, transition, `::before`, `@keyframes`, `calc()` | The order can connect values/functions to motion, then reduced motion. Proposed outcome: add restrained interaction effects with accessible reduced-motion behavior. Clarify pseudo-class versus pseudo-element terminology. |
| 5 — Proyek Akhir: Landing Page | plan/wireframe; semantic HTML; responsive style/layout; optimization/publishing; SEO metadata *(lesson 5 PROPOSED)* | semantic main content, pre-release validation, modern image format, static hosting, wireframe benefits | Stage title implies a build project, but JSON does not define project submission, rubric, evidence, review or approval mapping. K-40 requires a Final Project APPROVED for completion. Add an explicit project brief and link it to the existing project approval workflow before publication. SEO metadata repeats Stage 1 metadata; explain progression and avoid duplicate assessment. |

## 3. Learning outcome alignment and gaps

The progression moves from document structure to styling, layout, advanced visual behavior and a landing page. The quiz coverage generally samples concepts, but quizzes alone do not demonstrate practical competence. Proposed practice artifacts should be attached to Modules: semantic content fragment (1), styled card/page (2), responsive layout (3), accessible interaction (4), and integrated landing page (5). These are suggestions pending owner/editor review, not approved required completion criteria.

Required corrections before publication:

1. Set an explicit editorial status for every lesson; review and approve all 25 lesson contents, not just the five marked PROPOSED.
2. Define per-material requiredness (pilot intent says all 25 are required) and structured completion/evidence rules under K-41. Do not invent “read to end”, duration, video checkpoint, exercise pass, or client event as evidence without approval.
3. Define a consistent explanation field for each quiz answer so post-submit feedback can render the approved rationale. Verify correct-option uniqueness and question/options completeness.
4. Reconcile Stage 1/3 viewport and metadata dependencies, Stage 2 selector/cascade sequence, and the Stage 5 metadata repetition.
5. Attach the approved Final Project brief “Responsive Website,” submission path, rubric, reviewer, revision states, and existing `project_progress`/review `APPROVED` source of truth. Course completion cannot be inferred from Module 05 Material completion alone.
6. Confirm expected browser/tooling/version assumptions and publishability of external links/assets.

## 4. Assessment and progress contract

Current quiz count is 5 questions × 5 quizzes, each passing at 75/100. If questions are equally weighted, a participant needs at least 4/5 correct (80%) to pass; verify actual scoring weights and rounding before treating this as guaranteed. Attempts are planned as unlimited and persisted, with the server computing scores. Any persisted submitted attempt may reveal the answer key and explanation afterward, whether passed or failed; nothing answer-bearing is returned before submit persistence.

Learning progress counts 25 required materials plus 5 quizzes (denominator 30). Final/certificate progress adds one binary Final Project approval component (denominator 31); only `APPROVED` satisfies it. A learner can therefore have 100% learning progress while final completion is pending.

## 5. Access and unlocking alignment

Use the established two-level rule: next Lesson/Material opens only after the previous required Lesson is COMPLETED (K-14); next Module opens only after the prior Module is COMPLETED (K-15/K-16). Program roadmap order copies `modules.position`; do not apply legacy skill-priority ordering to a Program. COMPLETED/ARCHIVED enrollments retain read access and cannot mutate progress per K-10. Until completion criteria are approved, the server can record only `START` for Lesson progress (K-12); do not add “mark complete,” scroll-depth, video-duration, or local completion behavior.

## 6. Publication gate

Program 01 remains draft/proposed until owner approval of lesson content, quiz keys/explanations, practical outcomes, completion evidence, Final Project workflow and accessibility/content review. K-41 remains a required publication gate. This validation does not approve curriculum or authorize changes to the JSON source.

## 7. Evidence classification

- **Source facts:** five stages, 25 lessons, five quizzes, five questions per quiz, 75 pass threshold, listed titles/topics, and five explicit PROPOSED lesson flags.
- **Audit findings:** 20 lessons have no explicit editorial status; no lesson has approved server-verifiable completion criteria in the source; database content tables were empty; JSON/prototype is not publication evidence.
- **Recommendations:** Module↔Stage, Material↔Lesson, and reuse of existing quiz/project domains; proposed outcomes/practice above; keep content draft until approval.
- **Owner/editor approval required:** final copy/outcomes, prerequisites, resources/licensing/accessibility, quiz correctness/explanations/scoring weights, criteria/evidence and project brief/rubric. No completion criteria or Program 02–10 specification is invented here.

## Architecture decision cross-reference

See [07_ARCHITECTURE_DECISION_MATRIX.md](./07_ARCHITECTURE_DECISION_MATRIX.md), decision IDs A-02, A-05 through A-09, for the cross-document trade-offs, unresolved approvals, evidence limits, and requirement traceability. This document remains a planning proposal; open product decisions are not approved by this cross-reference.

