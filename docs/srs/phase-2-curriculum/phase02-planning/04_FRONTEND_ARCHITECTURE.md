# Phase 02 — Frontend Architecture Evaluation

Status: target experience mapped to existing app conventions and server rules. No UI, route, style, or configuration was changed.

## 1. Current frontend baseline

The repository has a ten-item Program catalog/detail prototype in `lib/elearning/course-catalog.js` and public program pages. Catalog price, copy, benefits and curriculum are illustrative; `curriculumStatus` is `UNAVAILABLE`. Learning prototype APIs read JSON, and the lesson route explicitly states that localStorage purchase state is not server-side authorization. Existing dashboard learning/roadmap components target Career Path/Class enrollment. Keep these flows compatible while the Program journey is introduced.

## 2. Page and data boundaries

| Experience | Data source and behavior | Existing/proposed route |
| --- | --- | --- |
| Program catalog | Ten Program records; only published DB-backed items are production claims. Show real participant/rating/review/curriculum stats or an honest empty/unknown state. Price/checkout copy is not proof of payment. | Existing `/program-belajar`; future `GET /api/programs`. |
| Program detail | Stable Program identity and published Curriculum Version outline. Module renders as Stage; Material as Lesson. Include learning outcomes, prerequisites, quiz/practice and Project only when approved content exists. | Existing detail pages evolve; future `GET /api/programs/[slug]`. |
| Enrollment selection | Signed-in user's active Program enrollments listed individually; user can have several. Same Program active CTA resumes that enrollment. Ambiguous legacy Career Path selection requests explicit Program. | Existing enrollment CTA; evolved `POST /api/enrollments` and roadmap selector. |
| Learning workspace | One selected owned enrollment determines exact Class/version; sequential Module and Lesson locks come from server. Show archive/completed read-only states. | Existing roadmap/learning pages evolve; existing JSON curriculum APIs replaced by DB-backed owner-authorized DTOs. |
| Quiz | Persisted attempt state; no answer key before server confirms committed submit. After committed submission show selected/correct answers, per-answer state, explanation and score even when failed. | New attempt state endpoints described in backend design. |
| Final Project | Separate eligibility/submission/review states. Gate A means eligible to submit after Module 05 learning requirements; Gate B means overall completion after APPROVED. | Existing dashboard submission concept can be integrated; project review API still needs implementation. |
| Certificate and review | Claim only when all requirements pass; confirm name, provide required rating/review; show immutable snapshot; PDF and optional approved share link. | Existing certificate page currently placeholder; future claim/detail/PDF APIs. |

## 3. Reusable component boundaries

Recommended shared components: `ProgramCatalog`, `ProgramFilters`, `ProgramCard`, `ProgramDetail`, `CurriculumOutline`, `ModuleNavigation`, `LessonViewer`, `LessonProgressAction`, `ReflectionForm`, `QuizRunner`, `QuizFeedback`, `EnrollmentPicker`, `LearningProgressSummary`, `FinalProjectPanel`, `CertificateClaimForm`, `CertificatePreview`, and shared `Loading`, `Empty`, `Locked`, `Error`, `Retry`, and `Success` states.

Components should render DTOs from one data adapter per API boundary. Keep catalog identity, version identity, Class/enrollment state, and project approval distinct. Do not duplicate progress formulas, ratings, lock rules, or eligibility logic across cards/pages.

## 4. Interaction and state rules

- Catalog/detail may be public; enrollment, progress, material body where enrollment-gated, quiz attempt, project, reflection, review and certificate state are session-authorized.
- Course price and checkout UI must not imply a paid enrollment exists. Preserve the current checkout surfaces, but treat payment as a separate pending product/API decision; do not unlock from localStorage.
- With several active Programs, dashboard and roadmap require selected enrollment context; never auto-select the first returned row or derive progress across Programs.
- Module (Stage) ordering is the curriculum `position`; within Module, Lesson (Material) follows `position`. Display Stage/Module terminology consistently for accessibility, with a clear label if both terms appear.
- Lock states are presented from server DTO. Do not prefetch locked body, private resources, answer key, or explanations.
- Material progress: show START/available/completed based on server. Until K-41 criteria are approved, do not show an invented “mark complete” action.
- Quiz submit preserves selections on retryable failure but reveals no correctness or explanation until attempt persistence succeeds. After successful submit, show full feedback for pass and fail. Visually distinguish wrong/right with text/icon as well as color.
- Show Learning Progress for 30 components and Certificate Progress for 31 components in Program 01. If learning is 100% and project is pending/REVISION, state plainly that learning is complete but the Program and certificate await Final Project APPROVED.
- Final Project UI mirrors existing states: brief available, Gate A prerequisites, SUBMITTED, IN_REVIEW, REVISION_REQUESTED, APPROVED. Do not present project approval as the precondition for its own submission.
- Certificate claim form uses `profiles.full_name` as initial recipient, allows correction before issue, validates rating/review, and shows exact snapshot after issue. Claim must be revalidated by server.
- LinkedIn sharing is a presentation option only after certificate privacy/public verification behavior is approved; no public personal data by default.

## 5. Accessibility, privacy, and caching

Use semantic landmarks/headings, keyboard navigation, visible focus, connected labels/errors, status announcements, reduced motion, and non-color quiz indicators. Loading, empty, unavailable, locked, failure/retry, submitted, project revision and certificate success states are required. Review text and private learner data are not sent to analytics. Public catalog may use bounded cache revalidation; personal enrollment/progress, quiz, project, claim and certificate responses are private/no-store.

Frontend never decides enrollment ownership, payment, score, pass, completion, unlock, project approval, review eligibility, or certificate issue. These come from server responses.

## 6. Acceptance checklist

- Existing Career Path dashboard behavior remains compatible while Program enrollment becomes multi-active.
- Every learner view is tied to a selected, server-authorized enrollment/version.
- No answer key/correctness/explanation renders before persisted submit success.
- Failed quiz feedback appears after submit but does not satisfy the quiz gate.
- Learning 100% can coexist with final completion pending Final Project APPROVED.
- Certificate action is unavailable until server eligibility is confirmed and uniqueness per user+Program is enforced.
- No hardcoded participant/rating counts or localStorage-based payment/access claims are presented as real.
- All loading, empty, unavailable, locked, error/retry, success and read-only states are designed.

## Architecture decision cross-reference

See [07_ARCHITECTURE_DECISION_MATRIX.md](./07_ARCHITECTURE_DECISION_MATRIX.md), decision IDs A-01, A-04 through A-12, for the cross-document trade-offs, unresolved approvals, evidence limits, and requirement traceability. This document remains a planning proposal; open product decisions are not approved by this cross-reference.

