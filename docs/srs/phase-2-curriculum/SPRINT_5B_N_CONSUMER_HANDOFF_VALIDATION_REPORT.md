# Sprint 5B-N — Consumer Handoff Validation

**Method:** static source inspection only. No application source was modified and no runtime/integration behavior is claimed as verified. Existing route behavior below describes repository code, not deployed state.

| Consumer | Current source and contract | Target handoff / behavior, history, authorization | Status and regression dependency |
|---|---|---|---|
| Enrollment | `app/api/enrollments/route.js`; current Path-ID request, transactional writes to enrollments/roadmaps/items/module_progress; existing lock/assessment prerequisites. | Future selection resolves an eligible Program/Class, while `enrollments.class_id` remains delivery/history anchor. Preserve approved prerequisites and historical Class/Version tuple. No automatic latest-Version rebinding. | REQUIRES REFACTOR; not runtime-verified. Test prerequisites, duplicate/active guard, locking, history, and rollback. |
| Dashboard | `app/api/dashboard/route.js`; reads Path/Class/Enrollment/ModuleProgress. | Adapt catalog/progress reads to Program/Version only after mapping; preserve each Enrollment’s original Class and authorization filtering. | REQUIRES REFACTOR; not runtime-verified. Test old history and access isolation. |
| Roadmap/Learning | `app/api/roadmap/route.js`; legacy Class/Path, Modules, module_progress, Materials; response includes material content/URL. | Version-owned Modules and Lessons/resources; derive K-14 locks server-side and withhold locked body/resources. Preserve existing Path roadmap until approved cutover. | REQUIRES REFACTOR; not runtime-verified. Test locked response/resource disclosure and historical ownership. |
| Skill Gap | `app/api/skill-gaps/route.js`; PathSkill/assessment and ModuleProgress. | Keep PathSkill/Path-based assessment prerequisites. `program_skills` does not replace Path Skill Gap or assessment rules. | EXISTING LEGACY CONSUMER; cutover/refactor dependency unresolved; runtime not verified. Test prerequisite and no cross-Program leakage. |
| Public catalog / detail | Static routes include `app/api/career-paths/route.js`, `app/(public)/career-paths/`, and `app/(public)/program-belajar/[slug]/`. | Program browsing/detail/selection must not require Career Discovery or Skill Assessment. Visibility derives from qualifying Published CurriculumVersion; no separate Program status. | REQUIRES HANDOFF VALIDATION; static UI exists, behavior not verified. Test anonymous catalog, slug, published visibility, and access. |
| Assessment APIs | `app/api/skill-assessment/**` and `app/api/career-discovery/**` exist. | Assessment remains CareerPath/path_skills based; Discovery remains optional and does not gate catalog browsing. | EXISTING ROUTE FAMILIES; compatibility/integration not verified. Regression required before enrollment cutover. |
| Admin / Mentor | No complete target authoring/mentor workflow established by static inventory. | Do not infer authoring privileges or bypass publication validation. | NOT IMPLEMENTED / NOT VERIFIED. |
| Submission / Review / Certificate | Existing pages/components include placeholders; no complete target domain workflow established by inspected routes. | Preserve K-35–K-42 and historical attempt ownership; implementation is separate. | NOT IMPLEMENTED / NOT VERIFIED. |

## Handoff constraints

Career Discovery remains optional. Catalog browsing and Program detail/selection do not require Discovery or Skill Assessment. Enrollment still requires approved prerequisites and retains `class_id`. Existing Path roadmap behavior remains intact until a separately reviewed cutover. ProgramSkill does not replace PathSkill. K-14/K-15/K-17 behavior remains a dependency of future Lesson/Module handoff; K-41 publication is blocked.

**Exit:** consumer handoff is not complete. Static source inventory identifies consumers and likely changes, but request/response compatibility, runtime authorization, historical row behavior, and regression tests remain unverified.
