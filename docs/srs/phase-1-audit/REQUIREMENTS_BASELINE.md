# Preliminary Requirements Baseline

**Status:** bahan kerja untuk review, diturunkan dari PRD v0.2.2-draft dan bukti kode/database; bukan kebutuhan yang disetujui. PRD menyatakan 112 FR MVP dan 15 NFR. Di sini dicatat requirement representatif lintas alur dan acceptance criteria yang dapat diuji; ini bukan pengganti seluruh daftar PRD.

| ID | Requirement awal | Aktor/input → proses/output | Prioritas | Status | Acceptance criteria awal | Evidence/gap |
|---|---|---|---|---|---|---|
| FR-AUTH-001/006 | Akun user dapat dibuat dan login melalui mekanisme produksi | visitor credentials → akun/session | Must | PARTIAL | user valid dapat register, verifikasi, login; suspended ditolak | `register` ada; login produksi/email verification route belum ada |
| FR-AUTH-009 | Setiap server action membatasi akses berdasarkan role/status | user/session/action → allow/403 | Must | PARTIAL | USER tidak dapat memanggil action ADMIN/MENTOR; diuji semua API/page | helper + sebagian role checks; global/page RBAC belum dibuktikan |
| FR-CD-001..007 | User dapat menyelesaikan 36 item RIASEC dan menerima hasil tersimpan | user responses → score/top-three recommendations | Must | PARTIAL/DEV verified | 36 aktif; 6/dimensi; invalid/incomplete ditolak; score/result persist dan owner-only | DB 36; APIs/results ada; instrumen belum psikometrik tervalidasi |
| FR-CD-012/013 | Katalog tiga career path memuat skills aktual | visitor/user → path details | Must | PARTIAL | DB/API returns 3 expected path and exact mapped skill names | API+seed+database; browser integration not tested now |
| FR-SA-001/003 | Skill mapping and bank meet path content policy | user/path → 8 active questions per skill | Must | PARTIAL | each skill has >=8 active items, 4 options, exactly one correct | DB 8 each; 128 questions/512 options; demo quality pending human content review |
| FR-SA-004/005 | Assessment starts/resumes with frozen snapshots and owner-bound answers | USER,path,skill,response → attempt/result | Must | PARTIAL | snapshot immutable per attempt; wrong owner gets 404/403; incomplete cannot complete; repeat completion idempotent | API + migration 0008; e2e not re-run; 2 results observed |
| FR-SA-006/009 | Result maps score to level; skill gap uses level, target, weight | completed answers/path skills → result & priorities | Must | PARTIAL | boundary scores map per approved formula; gap=max(target-effective,0); priority=gap*weight | `lib/skill-assessment/rules.js`, APIs; formula/threshold and assessment skip conflict remain |
| FR-LRN-001 | USER enrolls only to published path class | user/path → active enrollment | Must | PARTIAL | complete prerequisite assessment per approved rule; no duplicate active enrollment; class unavailable reports recoverable error | `POST /api/enrollments`; 0 classes |
| FR-LRN-003/004 | Enrollment receives ordered, persistent personalized roadmap | enrollment/assessment/gap → roadmap/items/progress | Must | PARTIAL | all active modules placed in prerequisite-valid deterministic order; repeated calls do not duplicate | API creation code/schema; no learning data |
| FR-LRN-007/008 | Participant can open and complete sequential learning materials | enrollment/module/material action → progress | Must | PLANNED | access restricted to owner/enrollment; material order and status transitions persist | no material progress API; DB empty |
| FR-LRN-009..012 | Participant takes scored quiz | quiz and answers → attempt/result/pass | Must | PLANNED | snapshot, validation, idempotent result, pass rule, daily limit | schema only; no API/UI workflow |
| FR-MEN-002..016 | Submission is reviewed by authorized verified mentor | project/files → review, feedback, revision/approval | Must | PLANNED | ownership, assignment, SLA and rubric rules respected | tables only; no route/workflow |
| FR-CERT-001/004 | Eligible user obtains verifiable certificate | completion/reviews → issued PDF and public verification | Must | PLANNED | only completed eligible enrollment gets certificate; public check exposes approved fields | schema only; no endpoints |
| FR-ADM-001..010 | Admin manages master data and operations under RBAC | admin actions → audit-recorded changes | Must | UI ONLY / PLACEHOLDER | unauthorized role denied; admin CRUD records audit entries | `/admin` placeholder; no admin APIs |
| NFR-SEC-001 | Session secret/private credentials stay server-only; APIs authorize ownership | request/session | Must | PARTIAL | no token/secret in client; auth, ownership and role tests pass | `lib/auth/session.js`, `require-user.js`; complete RBAC audit missing |
| NFR-DATA-001 | Persisted records maintain referential integrity | DB writes | Must | PARTIAL | schema tests pass MySQL target and all app-guard integration tests pass | schema verify passes; app integration not run |
| NFR-USE-001 | Assessment and learning UI usable on mobile and keyboard | user interaction | Should | NEEDS VERIFICATION | responsive viewport and keyboard/screen reader test plan passes | UI exists; no browser/a11y test in this audit |
| NFR-REL-001 | Recovery/retry does not duplicate attempts/results | retry/network failure | Must | NEEDS VERIFICATION | repeated submit/resume produces one logical result; outage yields clear non-destructive response | transactions and unique constraints exist; test evidence absent |

## NFR pengukuran yang masih memerlukan persetujuan

| Kategori | Metode/target yang perlu ditentukan | Status dasar |
|---|---|---|
| Performance | p95 response time per page/API, concurrency, assessment completion load | Proposed target; no baseline |
| Security/privacy | RBAC matrix, OWASP test, consent/retention, log redaction and deletion | Need policy and tests |
| Reliability/availability | SLO, retry behavior, backup frequency, RPO/RTO | Decision required |
| Scalability | deployment model, connection pool, serverless DB limits, queue/scheduler | Decision required |
| Usability/accessibility | viewport/browser support, WCAG conformance level and test methods | Decision required |
| Maintainability | lint/build/unit/integration gates and migration immutability | scripts exist; project-wide gate not confirmed |
| Compatibility | supported browser/device/Node/MySQL matrix | DB target MySQL 8.4.x; browser matrix absent |

## Traceability (requirements → module → API → DB → UI → test)

| Requirement | Module | API | DB | UI | Test / gap |
|---|---|---|---|---|---|
| Discovery end-to-end | CD | questions, attempts, answers, complete | discovery_* | `/career-discovery` | previous dev e2e reported; automated repeat absent |
| Skill result | SA | attempts, attempt detail/answers/complete/status | skill_questions/options/attempts/snapshots/answers/results | `/skill-assessment` | no reproducible e2e suite; demo content review pending |
| Gap | SA | `/api/skill-gaps` | results/path_skills/module_progress | skill assessment preview | module-derived effective level untestable (zero progress) |
| Enrollment/roadmap | LRN | enrollments/roadmap | classes/enrollments/roadmaps/items/modules | dashboard/path/roadmap | class/module data absent |
| Learning completion | LRN/CLS/MEN | none for material/quiz/project progress | material_progress/quiz_attempts/submissions/reviews | Learning/submissions placeholder | endpoints and tests absent |
| Auth/RBAC | AUTH | demo-login/logout/register only | users/tokens/profiles | login/register | no production login and role matrix test |

