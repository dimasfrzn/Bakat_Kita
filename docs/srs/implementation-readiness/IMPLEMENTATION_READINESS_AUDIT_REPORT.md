# Implementation Readiness Audit — BakatKita

**Tanggal audit:** 22 November 2026
**Status:** Audit read-only selesai; Application Implementation belum dimulai.
**PRD:** `PRD.md` v0.2.2-draft, belum disetujui.
**Batas:** Tidak mengubah source code, API, migration, database, schema, seed, konfigurasi, dependency, maupun test.

## 1. Executive Summary

Proyek **NOT READY untuk memulai implementasi MVP secara luas**. Fondasi dan beberapa route sudah tersedia, tetapi PRD masih draft; sumber/keputusan dan konten tertentu belum selesai; schema/API tidak mendukung target kurikulum multi-Program; dan acceptance criteria serta suite T01–T31 belum memiliki bukti lulus yang dapat diverifikasi.

Career Discovery dan Skill Assessment dapat menjadi pekerjaan validasi terbatas karena source, page, route, dan sebagian unit test tersedia. Ini bukan bukti bahwa seluruh AC lulus. Curriculum, enrollment/learning, submission/review, certificate, admin, dan notification tetap terblokir atau belum siap karena perbedaan schema/API/requirement, konten belum lengkap, keputusan owner masih terbuka, atau pengujian belum tersedia.

Temuan utama:

1. Metadata PRD bertanggal 18 Oktober 2026; Stage 15.5 bertanggal 22 November 2026. Ditemukan 114 FR rows dan 249 AC rows, tetapi pengantar §14 masih menyatakan 241 AC. PRD §8 masih menyatakan 51 tabel, sementara bagian lain dan Stage 5 menyebut 53.
2. Stage 5 adalah bukti terbaru yang ditemukan untuk schema: MySQL 8.4.3, 53 tabel domain, 90 FK, 64 UNIQUE, 12 CHECK, 16 generated columns, sesuai contract. Hitungan 54 dari `information_schema` memasukkan `schema_migrations`. Stage 5 tidak menjalankan database test suite; tabel e-learning yang diaudit kosong.
3. Target relasi K-39 adalah `CareerPath → Program → CurriculumVersion → Module → Lesson`. `Class` adalah pasangan publikasi `CurriculumVersion` melalui `class.curriculum_version_id` yang UNIQUE; enrollment tetap memakai `class_id`. Module dimiliki CurriculumVersion, bukan Class. Relasi target belum ada di schema sekarang. Tidak ditemukan tabel/route Lesson, lesson progress/reflection, Program/version, quiz module service, atau submission/review service yang memenuhi target.
4. Enrollment/dashboard/roadmap/Skill Gap masih Career Path/class-scoped. `POST /api/enrollments` menerima `careerPathId`; belum mendukung pemilihan Program/version, rollover K-33, atau attempt enrollment K-06.
5. Test register T01–T31 ada, tetapi file test integrasi per kode T tidak ditemukan. File DB test yang ada dapat mereset database, menghapus data, menjalankan migration, atau mengubah schema test. Tidak ada test, build, lint, browser, atau migration yang dijalankan dalam audit ini.
6. P1–P10 tetap terbuka. P1/P10 memengaruhi completion Module 05/mastery; P2/P8 proyek tambahan/rollout; P3/P4 lifecycle project; P5 sertifikat; P6 legacy settings; P7 reminder; P9 KPI-05. Tidak semua pekerjaan independen harus menunggu semua keputusan ini.

## 2. Audit Scope dan Metodologi

Dilakukan pemeriksaan statis atas PRD, Decision Log K-01–K-42, laporan Stage 5 dan Stage 15.4/15.5, dokumen Phase 2, migration `0001`–`0008`, schema contract, seed/test register, test source, `package.json`, route handlers, halaman/components dashboard/learning, helper DB/auth dan konfigurasi.

Hitungan FR/AC dilakukan dengan pencarian ID/row. Tidak ada koneksi DB, browser, app server, build, lint, test, migration, seed, atau script proyek yang dijalankan. Fakta DB dikutip dari Stage 5, tidak diverifikasi ulang live. Pemeriksaan ini tidak menyatakan source file atau schema sebagai bukti runtime.

Referensi bukti utama: `PRD.md` lines 3–21, 234, 825, 1102, 1647–1655, 1677, 1681, 1843–1845, 1911–1912, 2112–2122, 2254–2265; `docs/srs/phase-2-curriculum/DECISION_LOG.md` lines 43–61 (K-17 and quiz policy), 64–106 and 169–177 (K-39); `AUDIT_TAHAP_5_REPORT.md` §§1–4, 8–10, 12; route handlers `app/api/dashboard/route.js:6`, `roadmap/route.js:7`, `skill-gaps/route.js:8`, `enrollments/route.js:8–15`; `lib/auth/session.js:50`, `lib/db/connection.js:8`; tests under `bakatkita-db/tests/db/` and `tests/skill-assessment-rules.test.mjs`.

**BLOCKER** berarti scope terkait tidak aman untuk implementasi sebelum keputusan/sumber/desain prasyarat ada. **NON-BLOCKING** berarti pekerjaan lain dapat berjalan dengan batas jelas. **DEFERRED** berarti dapat ditunda dari MVP/fase berjalan. Blocker implementasi tidak membatalkan keputusan K yang sudah final.

## 3. Repository dan Working Tree Baseline

`git status --short` diperiksa sebelum audit dan sebelum laporan dibuat. Baseline memperlihatkan perubahan lokal yang sudah ada pada `PRD.md`, halaman/route/component aplikasi, dan dokumen Phase 2; terdapat juga file dan direktori untracked (dashboard, e-learning, QA/redesign, proposal dan audit). Migration `0001`–`0008` tidak terlihat berubah. Laporan ini belum ada pada status awal.

Baseline dipertahankan seluruhnya: tidak dilakukan reset, clean, checkout paksa, atau edit file baseline. Satu-satunya file yang dibuat pada tugas ini adalah laporan ini.

## 4. PRD dan Requirement Readiness

### 4.1 Rekonsiliasi dokumen

| Pemeriksaan | Temuan dan bukti | Dampak/rekomendasi | Status |
|---|---|---|---|
| Versi/status | `PRD.md` header/§1: v0.2.2-draft, belum disetujui; Stage 15.5 §§1,6 mempertahankan status itu. | Gunakan hanya sebagai draft kerja; jangan menyimpulkan semua FR final. | Terverifikasi |
| Tanggal | Header, §1, §1.4 PRD = 18 Oktober; Stage 15.5 report dan changelog 15.5 = 22 November 2026. | Koreksi tanggal pada pass PRD berikutnya yang disetujui. | Terverifikasi |
| FR | Metadata = 114; pencarian menemukan 114 baris traceability §17. Stage 15.5 mencatat 114 unik. | Jumlah FR aktif konsisten; status per requirement tidak otomatis terverifikasi. | Terverifikasi |
| NFR | 15 baris NFR pada §13. | Jumlah yang tercantum konsisten. | Terverifikasi |
| AC | Pencarian menemukan 249 baris AC; Stage 15.5 mengonfirmasi 249 unik dan tidak ada referensi FR yang hilang. Pengantar §14 masih menulis “241 baris”. | Inkonsistensi 241/249 editorial; selaraskan di pass PRD berikutnya. | Terverifikasi |
| Tabel | §8 menyebut 51; §§1.4,12.6,18 serta Stage 5 menyebut 53. Snapshot pre-15.4 juga mencatat 51. | Selesaikan angka historis vs schema terkini secara konsisten, tidak mengubah schema. | Terverifikasi |
| Scope | Portfolio/bootcamp/analytics dinyatakan Fase 2; P8 tetap membuka rollout 10 Program vs pilot. K-02 target 10 Program bukan persetujuan rollout. | Putuskan scope MVP dan pertahankan target kurikulum 3/10/50/250/10. | Terverifikasi |
| Sumber | PRD §1.2/OD-02 menyatakan dokumen Aturan Lifecycle dan Sitemap final belum tersedia. | Sediakan sumber final atau persetujuan eksplisit terhadap aturan yang dipakai. | Terverifikasi |

### 4.2 Requirement khusus dan testability

- **FR-LRN-017** ada di §9 dan traceability §17; AC-LRN-017.1–.3 ada. Refleksi per enrollment/Lesson belum punya tabel/API. Nilai awal 20–2.000 karakter berbasis konfigurasi masih provisional.
- **FR-CLS-010** ada di §9 dan §17; AC-CLS-010.1–.2 ada. K-41 memerlukan criteria Lesson terstruktur dan server-verifiable sebelum publish. Format schema/API dan kriteria untuk setiap Lesson belum tersedia.
- **K-39** menetapkan `CareerPath → Program → CurriculumVersion → Module → Lesson`. `Class` adalah pasangan publikasi dari CurriculumVersion (`class.curriculum_version_id` UNIQUE), bukan parent Module; enrollment tetap melalui `class_id`. Schema lama masih Career Path/class-scoped dan Module terikat langsung ke Class, sehingga target belum terwakili.
- **K-40** menetapkan satu Final Project pada Module 05/Program; Program 01 bernama “Responsive Website”. Tidak ada completion service/Program model; P5 membiarkan enrollment completion vs certificate eligibility terbuka.
- **K-41** adalah keputusan final, tetapi format criteria dan kontennya belum dirancang/disetujui. Publication harus tetap tertutup sampai semua required Lesson memenuhi gate.
- **K-42** menetapkan target BIGINT UNSIGNED, counter transaksional, unique guard, dan rollback. Schema aktif masih memiliki batas legacy; belum ada forward-only migration baru atau keputusan serialization JSON/API.
- **Assessment first enrollment:** pertanyaan Stage 15.4 #15 masih terbuka pada PRD §16.7; jangan perluas K-06, yang hanya menjelaskan re-enrollment.
- AC yang memerlukan staging, email/storage, concurrency, role matrix, data kurikulum, atau UAT belum dapat dinyatakan lulus dari keberadaan kode/schema.

### 4.3 Status dan istilah

K-22 telah membedakan status `submissions`, `project_progress`, dan `reviews`. Stage 5 mencatat enum submission `IN_REVIEW`, sementara sumber produk lama memakai `UNDER_REVIEW`; jangan menyamakan sebelum API mapping diputuskan. Stage 5 juga mencatat bahwa `submission_no` bukan nama kolom aktual (`attempt_no`).

## 5. Decision Readiness K-01–K-42 dan P1–P10

Semua K-01–K-42 dinyatakan keputusan final fase desain pada `docs/srs/phase-2-curriculum/DECISION_LOG.md`. Tabel berikut mengklasifikasikan kesiapan scope implementasinya; BLOCKER berarti gap schema/API/content tetap ada walaupun kebijakannya sudah diputuskan.

| ID | Ringkasan keputusan | Kelas | Requirement/area; dampak bila belum diimplementasikan | Lingkup |
|---|---|---|---|---|
| K-01 | Published version immutable; koreksi lewat versi baru. | BLOCKER implementasi | FR-CLS-003; version model tidak ada. | Curriculum |
| K-02 | Target 3 path/10 Program/50 Module/250 Lesson/10 FP; 5 Module/Program; distribusi 20/15/15. | NON-BLOCKING | Bukan data/constraint/rollout; konten dan P8 terpisah. | Katalog |
| K-03 | Pilot Program01: 5 Module/25 Lesson; Program02–10 menunggu outline. | BLOCKER konten | FR-CLS-004; judul bukan spesifikasi publikasi. | Pilot |
| K-04 | Module/Lesson linear berdasar position, bukan Skill Gap. | BLOCKER implementasi | Learning API/schema belum memakai version/Lesson. | Learning |
| K-05 | Maksimal satu enrollment ACTIVE global per peserta. | NON-BLOCKING | Guard lama tersedia; perlu kompatibilitas ketika model Program masuk. | Enrollment |
| K-06 | Re-enroll setelah COMPLETED/ARCHIVED; assessment; attempt server + lock. | BLOCKER | FR-LRN-002; unique/schema dan API lama tidak mendukung seluruh rule. | Re-enroll |
| K-07 | Same Program aktif idempotent; Program lain 409. | BLOCKER | FR-LRN-001; route tidak menerima pemilihan Program. | Enrollment |
| K-08 | `programId`; legacy `careerPathId` hanya bila unambiguous. | BLOCKER | Program belum ada di schema; request sekarang path-only. | Enrollment |
| K-09 | Archive final; audit metadata di transaksi. | BLOCKER | Kolom/aksi archive target belum ada. | Lifecycle |
| K-10 | Historical enrollment read-only dan versi-terikat. | BLOCKER | Versi dan lesson authorization boundary tidak ada. | Learning history |
| K-11 | Skill Gap pakai completed module evidence pada Career Path sama; tidak set mastered otomatis. | NON-BLOCKING kebijakan | Endpoint path-based ada; target semantics dan regression test belum terbukti. | Skill Gap |
| K-12 | Completion Lesson ditentukan server dari criteria; sementara START saja. | BLOCKER | Criteria/progress Lesson tidak ada. | Learning |
| K-13 | Refleksi plain text per enrollment/Lesson, edit saat ACTIVE; nilai awal configurable. | BLOCKER | FR-LRN-017/schema/API tidak ada; panjang provisional. | Reflection |
| K-14 | Lesson N terkunci sampai N-1 selesai. | BLOCKER | Lesson/progress/unlock service tidak ada. | Learning access |
| K-15 | Module completion semua required Lesson/evaluasi atomik; Module05 tunduk P1. | BLOCKER | Completion transaction tidak ditemukan; P1 membatasi Module05 saja. | Module completion |
| K-16 | Roadmap Program ikut module.position; legacy ordering dipertahankan. | BLOCKER | Roadmap API saat ini dibentuk dari helper prasyarat/priority. | Program roadmap |
| K-17 | Quiz berskor berada di Module: retake unlimited tanpa cooldown; maksimal satu active attempt per `(enrollment, quiz)` dan dapat di-resume; soal diacak dengan urutan tersimpan per attempt; best result dipertahankan; jawaban benar hanya diungkap setelah peserta lulus (disclosure gate K-31). Reflection tetap keputusan K-13. | BLOCKER layanan | Quiz schema ada, tetapi service/API belum ditemukan untuk aturan attempt, resume, randomisasi, best result, dan disclosure. | Quiz |
| K-18 | Final Project Module05 memakai project/rubric/progress existing. | BLOCKER konten/model | Target Program/Module binding dan brief/rubric belum siap. | Project |
| K-19 | Nilai total dan minimum rubric; 70 superseded K-36. | NON-BLOCKING kebijakan | Data/rubric tiap Program belum ada. | Review |
| K-20 | Submission tanpa batas; max_attempts NULL. | BLOCKER migration | Schema lama default cap 4; forward-only migration diperlukan. | Submission |
| K-21 | Satu open submission; attempt allocation lock + transaction + unique. | BLOCKER layanan | Constraint aktif ada, API/service/number allocation tidak ada. | Submission |
| K-22 | Pertahankan schema status; UI alias; submission_no = attempt_no. | NON-BLOCKING kebijakan | Mapping response baru belum tersedia. | Submission/review |
| K-23 | Submission/review transitions atomic; revisions tidak reset progress. | BLOCKER layanan | Tidak ada endpoint/service transition. | Review |
| K-24 | Mentor menilai; admin assign/reassign, bukan reviewer. | BLOCKER layanan | Assignment/review schema ada; otorisasi dan transaction API tidak ditemukan. | Review |
| K-25 | SLA dinamis weekdays WIB; N=5 provisional; tanpa scheduler. | BLOCKER implementasi | Tidak ada helper; N dan batas ukur perlu konfirmasi. | SLA |
| K-26 | UTC write/read, WIB calculation, tidak ubah driver global. | BLOCKER shared helper/tests | Pool tidak set timezone; DATETIME conventions mixed. | Time handling |
| K-27 | Mentor nyata/eligible wajib sebelum publish. | NON-BLOCKING kebijakan | Owner FK ada; validasi route dan bukti tes belum cukup. | Publication |
| K-28 | Author/reviewer/approver terpisah; reviewer dapat dilewati tercatat. | BLOCKER schema/API | Workflow moderasi satu tahap saat ini. | Moderation |
| K-29 | Persist author dan moderation stages terpisah. | BLOCKER schema | Current class/moderation tidak menyimpan aktor/tahap lengkap. | Moderation |
| K-30 | Read published content pada version published/archived yang terikat. | BLOCKER schema/API | Lesson/version/resource binding tidak ada. | Content access |
| K-31 | Quiz answer/rationale hanya setelah best pass. | BLOCKER layanan | Tidak ada quiz API serializer atau gate. | Quiz |
| K-32 | Satu version published/Program; archive old lalu publish new. | BLOCKER schema/transaction | Program/version unique+publication absent. | Publication |
| K-33 | Enrollment aktif tetap pada archived version, tanpa rollover. | BLOCKER API/schema | Enrollment resolver belum version-aware. | Enrollment |
| K-34 | Publish version+class atomik dengan Program lock. | BLOCKER layanan/schema | Program model/transaction absent. | Publication |
| K-35 | Gate A learning prerequisite terpisah dari submission lifecycle. | NON-BLOCKING kebijakan | Rule jelas; dua service validators belum ada. | FP submission |
| K-36 | FP threshold 75/100. | NON-BLOCKING kebijakan | Rubric/project data dan evaluator belum ada. | Review |
| K-37 | Rubric weighted decimal ROUND_HALF_UP; mandatory minima; total 100. | BLOCKER data/logic | No review service; per-Program criteria absent. | Review |
| K-38 | Artifact file/link valid dan owned; tiap project dapat minta keduanya. | BLOCKER dependency | Storage/validator/per-project settings belum terverifikasi. | Submission |
| K-39 | `CareerPath → Program → CurriculumVersion → Module → Lesson`; published CurriculumVersion dipasangkan dengan tepat satu Class melalui `class.curriculum_version_id` UNIQUE; Module dimiliki CurriculumVersion, bukan Class; enrollment memakai `class_id`; jaga path-skill. | BLOCKER schema | Struktur target tidak terwakili schema aktif; current Module/Class ownership berbeda. | Curriculum |
| K-40 | Satu FP/Program di Module05; bukan 12 milestone; Gate B requirements. | BLOCKER layanan; P5 | Program completion/service dan certificate relationship belum ada. | Completion |
| K-41 | Required Lesson perlu criteria server-verifiable sebelum publish. | BLOCKER sumber/desain | FR-CLS-010; format dan criteria Lesson belum tersedia. | All publication |
| K-42 | BIGINT UNSIGNED attempt, counter locked, unique, rollback; forward-only. | BLOCKER migration/API | Existing narrow type/cap; API JSON representation belum diputuskan. | Submission |

Keputusan P yang terbuka (tidak diputuskan oleh audit):

| ID | Pertanyaan | Kelas dan dampak | Lingkup |
|---|---|---|---|
| P1 | FP approval wajib untuk Module05 complete atau hanya Program complete? | BLOCKER; tidak bisa tetapkan completion Module05. | Module05 |
| P2 | Ada project tambahan Module01–04? | NON-BLOCKING untuk pilot learning; blocker bila proyek tambahan masuk scope. | Project non-final |
| P3 | Admin boleh reopen APPROVED atau mengganti FINAL review? | NON-BLOCKING jika reopen tidak masuk MVP; jika ada, policy wajib dahulu. | Admin override |
| P4 | Akses peserta untuk LOCKED/AVAILABLE project? | BLOCKER; access lifecycle belum dapat diimplementasikan aman. | Project entry |
| P5 | Relasi Program completion/enrollment COMPLETED/sertifikat? | BLOCKER untuk enrollment completion dan certificate eligibility. | Completion/certificate |
| P6 | Precedence legacy system_settings untuk limits/SLA/revisions/cap? | NON-BLOCKING jika legacy values dikeluarkan dari scope; blocker jika dipakai. | Settings-dependent |
| P7 | Reminder/escalation dan delivery? | DEFERRED; overdue dapat dihitung saat read tanpa scheduler. | Reminder only |
| P8 | Rollout MVP 10 Program atau hanya Program01? | BLOCKER untuk release scope, konten dan QA; target katalog tidak berubah. | Release |
| P9 | Definisi/formula/source/period/target KPI-05? | DEFERRED sampai analytics; bukan blocker learning core. | KPI |
| P10 | Mastery mengubah required lesson/evaluation/FP? | BLOCKER untuk completion/mastery semantics. | Learning completion |

Pertanyaan first-enrollment assessment Stage 15.4 #15 tetap blocker terbatas ke FR-SA-007/enrollment. OD-02, OD-03, OD-05–07, OD-10/11, OD-16, OD-19, OD-21 dan OD-23 adalah blockers PRD §16.2 untuk FR terkait; OD-08/12–15/17/18/20/22/24 diklasifikasikan non-blocking di PRD, atau fase berikutnya bila sesuai. Tidak semua OD menahan pekerjaan independen.

## 6. Database dan Schema Readiness

### 6.1 Kondisi aktual yang dilaporkan

- Migration `bakatkita-db/db/migrations/0001`–`0008` tersedia; migration historis tidak berubah. `0007` adalah seed referensi, `0008` snapshot Skill Assessment.
- Stage 5: MySQL 8.4.3; 53 domain table, 90 FK (34 composite), 64 UNIQUE (16 generated), 12 CHECK; schema sesuai `db/contract/schema-contract.json`.
- 54 tabel `information_schema` = 53 domain + ledger `schema_migrations`.
- Angka 51/84 FK/62 UNIQUE pada sumber lama berasal dari inventaris schema terdahulu; ERD audit menyebut 51 merujuk migration 0001–0006. Schema terkini sampai 0008 diverifikasi 53. PRD §8 masih tertinggal di 51; perbedaan dokumentasi, bukan mismatch Stage 5.
- Stage 5 melaporkan tabel e-learning yang diperiksa kosong (class, module, enrollment, quiz, project, submission/review dan progress). Database live tidak di-query ulang di audit ini.
- Seed career path, Career Discovery dan demo assessment ada di tree; keberadaan file seed bukan bukti row DB aktual. Tidak ada seed dijalankan.

### 6.2 Gap schema terhadap K-39 dan aturan transaksi

| Domain | Kondisi sekarang | Gap/dampak |
|---|---|---|
| Path/skill | `career_paths`, `path_skills`, skills dipakai route; module memiliki primary skill/path linkage. | Pertahankan integritas path-skill; target beberapa module per skill memerlukan revisi asumsi unique aktif. |
| Program/version/class | `classes.career_path_id`; unique published class per Career Path. | Program/CurriculumVersion dan class-per-version/per-program constraints tidak ada. Target: CareerPath→Program→CurriculumVersion; setiap published CurriculumVersion berpasangan dengan tepat satu Class lewat `class.curriculum_version_id` UNIQUE. Class bukan parent Module (K-32/34/39). |
| Module/Lesson | Module/material legacy terikat ke Class pada model lama; material progress ada. | Target K-39 memindahkan kepemilikan Module ke CurriculumVersion; Lesson dimiliki Module. Lesson resource/version binding, lesson progress, completion criteria dan reflection tidak ada. Jangan menurunkan Module dari Class dalam model target. |
| Enrollment | User/class enrollment dengan unique/lifecycle lama. | Target enrollment tetap memakai `class_id`, yang mengikat enrollment ke pasangan version/class; tidak ada attempt_no/archive metadata target. |
| Quiz | Quiz/attempt/answer tables dan unique active-attempt guard ada. | K-17 policy: unlimited retakes tanpa cooldown, satu active attempt per enrollment/quiz dan resume, randomized question order tersimpan per attempt, best result dipertahankan. Service/API belum ditemukan; best-result disclosure hanya setelah pass sesuai K-31. |
| Project/review | Project, progress, submission, assignment, reviews, rubric, unique active guards ada. | No service/API; submission number perlu transaction-safe allocation; legacy cap/default 4 berbeda dari K-20. |
| Nomor attempt | Unique `(project_progress_id,attempt_no)` mencegah duplikat, bukan mengalokasikan nomor aman. | K-42 memerlukan counter lock+insert satu transaksi; migration forward-only ke BIGINT UNSIGNED dan overflow rollback. |
| Moderation | Class owner mentor dan `class_moderations` satu tahap. | Tidak merepresentasikan author/reviewer/approver K-28/29. |
| Completion | `module_progress` ada; test register berisi T08. | Tidak ditemukan Lesson→Module completion service atomic; P1/P10 dan P5 menentukan sebagian akhir flow. |
| SLA/time | `submitted_at DATETIME`, `review_assignments.due_at`; pool tidak menentukan timezone; timestamp convention bercampur. | Dynamic weekday WIB read calculation tidak perlu scheduler, tetapi helper dan boundary tests belum ada; N=5 provisional. |

Target perubahan hanya dicatat sebagai kebutuhan desain forward-only: Program/version/class relation, Lesson/progress/reflection/criteria, enrollment lifecycle, transactional completion, attempt number/cap, dan moderation stages. Tidak ada nama migration baru atau DDL yang ditetapkan di sini. Semua FK/unique/index/transaction details membutuhkan desain/review tersendiri dan pemetaan dampak ke route legacy.

## 7. API Readiness

### 7.1 Route yang tersedia

Route handlers terinventarisasi di `app/api/**`: auth register/demo-login/demo-logout; career paths; Career Discovery questions/attempts/answers/complete; Skill Assessment status/attempts/answers/complete; dashboard; enrollments; roadmap; skill-gaps; video demo; db-check.

| Area/API | Yang terverifikasi dari source | Kekurangan readiness |
|---|---|---|
| Dashboard GET (`app/api/dashboard/route.js:6`) | `requireUser`; query memakai ID sesi dan meringkas careerPath/assessment/enrollment/roadmap/module progress milik user. | Masih Career Path-scoped; bukan Program context switcher. Belum ada API/browser test evidence. |
| Roadmap GET (`app/api/roadmap/route.js:7–11`) | USER role; optional positive `careerPathId`; owner/status/assessment completeness checks; errors 400/403/409/500. | Membaca module/material legacy dan urutan roadmap tersimpan; tidak mendukung version/Lesson linear K-16. |
| Skill Gap GET (`app/api/skill-gaps/route.js:8–13`) | USER role; session user; careerPath; completed module evidence dari enrollment user/path yang sama. | Tidak version/Program aware; K-11 regression tidak teruji. |
| Enrollment POST (`app/api/enrollments/route.js:8–15`) | USER only; transaction, locks user, checks assessment/path/published class, existing/global active enrollment, creates roadmap/progress. | Input hanya `careerPathId`; tidak ada Program/version idempotency, attempt re-enrollment atau rollover K-33. |
| Career Discovery | Questions/attempt/answers/complete handlers tersedia; user ID dan ownership terlihat pada query attempt. | Belum ada hasil E2E/test terkini dalam audit ini; open decisions/seed state berlaku. |
| Skill Assessment | Status/start/answer/get/complete routes; role checks, owner-bound attempt query dan beberapa row locks/transactions. | Test coverage terbatas; OD-05/09/10 dan first enrollment tetap terbuka. |
| Lesson/reflection/quiz | Tidak ditemukan route untuk lesson, reflection, quiz module lifecycle atau module completion. | FR-LRN-007–017 dan K-12–17/K-30/31/35 belum punya API target. |
| Submission/review/moderation | Tidak ditemukan API/service submission, assignment, mentor review, publication/moderation. | K-20–29, K-32/34 masih kebutuhan baru. |
| Achievement/certificate/admin/notification | Tidak ditemukan route API terkait dalam inventory; sebagian UI/schema saja. | Tabel/UI tidak cukup sebagai bukti implementasi fitur. |

### 7.2 Contract lintas endpoint

Auth helper membaca JWT cookie lalu memvalidasi user aktif/role di DB. Beberapa mutating route memakai transaction, tetapi pola itu belum membuktikan seluruh transaksi target. Error umumnya `{success:false,message}`; kode error stabil belum konsisten. Ownership harus berasal dari sesi dan diverifikasi query server; beberapa attempt endpoints melakukan ini dengan mengikat `attemptId` dan `user_id`.

Kebutuhan API yang belum tersedia termasuk Program list/detail; version-aware enrollment; lesson read/progress/reflection; quiz lifecycle; transactional module/program completion; submission/attempt/review/assignment; moderation/publication; archive enrollment; certificate/achievement/notification. Setiap kontrak harus menentukan request, response, validation, auth/ownership, idempotency, transaction boundary dan error sebelum scope implementation dimulai.

## 8. Architecture Readiness

| Komponen | Bukti aktual | Penilaian |
|---|---|---|
| Framework | Next.js 16.4.2 App Router, React 19.3.0, JavaScript, route handlers. | Foundation ada; AGENTS.md mensyaratkan baca docs lokal sebelum menulis kode; tidak ada kode ditulis. |
| UI | Dashboard, roadmap, learning, assessment pages/components tersedia. | Keberadaan file bukan bukti responsive/accessibility/data flow; browser tidak dijalankan. |
| DB | `mysql2/promise` pool dan server-only query helper. | Query layer ada; tidak set timezone. K-26 perlu helper UTC khusus tanpa mengubah semantik kolom legacy. |
| Auth | JWT HS256 cookie HttpOnly/SameSite=Lax; `getSession` cek user aktif/role DB. | Session foundation ada. Route register/demo-login/demo-logout ditemukan; demo-login hanya aktif pada development. Production login, Google, verification, reset dan email flow tidak ditemukan lengkap pada route inventory. |
| RBAC/ownership | `requireUser`, role checks, owner filters di sejumlah route. | Pola ada pada beberapa route; tidak ditemukan bukti matriks semua route, IDOR, atau API tests. Tanpa RLS server guard kritis. |
| Validation/errors | Auth validation module, checks route-level, generic error JSON. | Tidak diaudit lengkap per endpoint; response/error contract belum seragam terbukti. |
| Storage/email | Schema `files`/`notifications`; tidak ditemukan provider service. Stage 5/PRD menyatakan email ditunda dan OD-16 masih open. | Blocker untuk verifikasi, upload, review artifact dan deployment. |
| Observability | Logging sebagian `console.error`; error tracking/metrics integration belum ditemukan. | NFR-OBS belum terverifikasi; OD-16. |
| Deployment/config | `next.config.mjs`, eslint/TS config, `.env.local`; tidak membaca atau menampilkan secret. Provider/CI/staging/backup tidak terverifikasi. | NFR-DEP/OD-16 belum siap dibuktikan. |
| Dependencies/scripts | Root scripts dev/build/start/lint, tidak ada test script; DB package mempunyai test runner. | Tidak upgrade dependency; audit tidak menjalankan script. |

## 9. Testing Readiness

File yang ditemukan: `bakatkita-db/tests/integration/register.json` T01–T31, README integrasi, `contract.test.js`, `violations.test.js`, `migration-guard.test.js`, dan `tests/skill-assessment-rules.test.mjs`. Contract test memeriksa inventory/register; violations test menguji constraint DB; migration-guard mencakup reset, migration, DDL dan schema mutation pada DB test; app unit test mencakup sebagian rules Skill Assessment.

Test register lengkap bukan bukti test implementasi. Tidak ditemukan file integration per T01–T31, E2E/browser suite, maupun root test script. DB suite tidak dijalankan menurut Stage 5. Audit ini tidak menjalankan apa pun. File yang tersedia ≠ pernah dijalankan ≠ lulus. Test execution belum terverifikasi; test per AC, API role/ownership, transaction/concurrency, migrations, browser dan UAT belum terbukti.

PRD §17 memetakan 114 FR dan jumlah AC; §14 memuat 249 AC. Register T01–T31 hanya memuat intent/aturan, bukan execution evidence. MA-01/02/05/06/10 belum dapat dinyatakan tercapai. Test DB di kemudian hari harus berjalan pada disposable isolated DB karena beberapa file berisi reset, delete, migration dan DDL.

## 10. Dependency Analysis

| Workstream | Dependency/keputusan | Readiness; entry criteria dan risiko |
|---|---|---|
| Foundation & Auth | PRD/source approval; OD-03/06/07/16/19/23; login, consent, email, provider, rate-limit, admin policy. | NOT READY produksi. Putuskan policy dan provider; verifikasi role/session/email. Risiko onboarding/security tidak lengkap. |
| Career Discovery | Auth; path/question/profile data; answer ownership; scoring/retake; OD-08/14/19. | READY WITH CONDITIONS untuk validation terisolasi. Perlu cek seed/data aktual, score/rank edges, ownership, E2E. Independen dari Program schema. |
| Skill Assessment | Auth; path/skill question bank; snapshots/scoring/retake; OD-05/09/10 dan assessment-first-enrollment. | READY WITH CONDITIONS untuk validation. Perlu policy values, test resume/ownership/concurrency dan data verification. |
| Curriculum/Content Management | K-39 model, K-27–34 moderation/publication, K-41 criteria, Program01 sourced lesson/rubric; P8. | NOT READY. Approve model, content, criteria and rollout before publication scope. Risiko publish curriculum tidak bisa divalidasi. |
| Enrollment/Learning | Versioned catalog; K-05–16/K-30/33/40/41; P1/P5/P10; first enrollment question. | NOT READY. Tentukan coexistence dengan path API; schema, ownership, sequence, transaction tests. Risiko wrong enrollment/progress/completion. |
| Submission/Mentor Review | K-18–26/35–38/42; P3/P4/P6/P7; rubric, file storage. | NOT READY. Approve forward migration, policy values, artifact/rubric, locks, UTC tests. SLA read calculation tidak membutuhkan scheduler. |
| Achievement/Certificate | K-40, P5, OD-15/17/18/20; completion evidence. | NOT READY. Definisikan completion/certificate eligibility dan privacy; jangan issue prematur. |
| Admin/Notification | Moderation schema, RBAC, audit actors, email, monitoring; OD-03/16/19/20/23/24, P6/P7/P9. | NOT READY. Audit event/actor policy and provider; reminders dapat ditunda. Risiko operasi tak terlacak. |

Pekerjaan independen yang dapat berjalan tanpa menunggu semua P: menyediakan dokumen sumber, menyusun/menyetujui spesifikasi dan materi Program 01 tanpa memasukkannya ke DB, test planning, serta validasi source Career Discovery/Skill Assessment pada environment yang aman. Ini tidak berarti coding implementation disetujui.

## 11. BLOCKER / NON-BLOCKING / DEFERRED Register

| ID | Kelas | Cakupan | Kondisi sebelum lanjut |
|---|---|---|---|
| B-01 K-03/K-41, FR-CLS-004/010 | BLOCKER | Pilot publication | Lesson specification, sumber materi, completion criteria valid dan disetujui. |
| B-02 K-32/34/39 | BLOCKER | Program/version/class | Desain schema/API dan approval forward-only migration. |
| B-03 K-06–10/33, FR-LRN-001/002 | BLOCKER | Enrollment | Program/version resolution, attempt/archive lifecycle, idempotency; first-enrollment prerequisite diputuskan. |
| B-04 K-12–16/30/40/41; P1/P10 | BLOCKER | Learning completion | Lesson progress/criteria + transaksi atomik; mastery/Module05 rule. |
| B-05 K-20–26/35–38/42; P4/P6 | BLOCKER | Submission/review | API/service, forward migration attempt, rubric/artifact/config and transitions. |
| B-06 K-28/29 | BLOCKER | Moderation | Author/reviewer/approver data model and role workflow. |
| B-07 P5 | BLOCKER | Program completion/certificate | Agreement on Program completion vs enrollment vs certificate. |
| B-08 P8 | BLOCKER | Release plan | Pilot-only vs all 10 Programs; target katalog tidak berubah. |
| B-09 OD-02/03/05/06/07/10/11/16/19/21/23 | BLOCKER by affected FR | Sources, auth, assessment, deployment, acceptance | Resolve for impacted scope; unrelated documentation/planning can continue. PRD §16.2. |
| B-10 NFR-TST-001, MA-01/02/05/06/10 | BLOCKER | MVP acceptance | Test per T/AC, E2E, RBAC, concurrency, UAT and execution evidence. |
| NB-01 K-01/02/04/05/11/19/22/27/35/36/38 | NON-BLOCKING policy | Planning / bounded areas | Decisions settled; implement only after referenced schema/service/content prerequisites. |
| NB-02 P2/P3/P6 | NON-BLOCKING for excluded features | Extra project, reopen, legacy settings | Exclude explicitly or settle before exposing behavior. |
| D-01 P7 | DEFERRED | Reminder/escalation | Overdue indicator can be calculated on read; reminder delivery can wait. |
| D-02 P9, OD-22/24, Phase 2 | DEFERRED | KPI/settings/Phase 2 | Define before related reporting/settings work. |
| D-03 Programs02–10 | DEFERRED under approved pilot | Non-pilot content | K-03 says wait for outline; P8 release boundary still requires owner. |

PRD §16.2 classifies OD-02/03/05/06/07/10/11/16/19/21/23 as blockers; other ODs are marked non-blocking. This register limits their impact to relevant features rather than stopping all independent work.

## 12. Implementation Roadmap

Urutan ini menunjukkan dependency/readiness dan bukan instruksi coding atau approval implementasi.

| Tahap | Tujuan/scope | Dependency/keputusan | Kebutuhan dan exit criteria | Risiko bila dilewati |
|---|---|---|---|---|
| 0. Baseline sumber/scope | Rekonsiliasi PRD, missing sources, OD, provisional values, rollout. | Owner review PRD; OD-02; P8; P1/P5/P10 sesuai scope; assessment first-enrollment. | Exit: baseline/scope disetujui dan unknowns tetap eksplisit. | Rework dan asumsi tanpa approval. |
| 1. Foundation/auth | Auth dan role/security, onboarding dan operational providers. | OD-03/06/07/16/19/23. | API/session/email/storage/deploy plan; role, consent, recovery flows diuji. | Pengguna tak dapat onboard atau role bypass. |
| 2. Data/content design | Program/version/Lesson model; sourced Program01 content, criteria, rubric. | K-01/03/13/27–34/39/41; P8; K-41 criteria format. | ERD/API transaction proposal disetujui; lesson spec/criteria/rubric bersumber; belum memasukkan data. | Publish konten tanpa kriteria/versi konsisten. |
| 3. Curriculum publication | Versioned catalog, class binding, moderation and publication gate. | Tahap 2; K-27–34/39/41. | Schema/API/UI dan transaction tests; one published version/class per Program; criteria validation. | Enrollment ke versi tidak valid. |
| 4. Enrollment & learning | Program enrollment, Lesson/reflection/progress/quiz/completion. | Tahap 3; K-05–17/30/33/35/40/41; P1/P5/P10; first enrollment. | DB/API/UI; owner checks, transaction, sequence, idempotency, error/empty states diuji. | Duplikasi, access leak, completion salah. |
| 5. Project & review | Submission, attempts, mentor review/rubric, SLA. | Tahap 4; K-18–26/35–38/42; P3/P4/P6/P7; rubric/artifact sources. | Forward migration, endpoints, file provider; concurrency, lock, rubric, timezone boundary tests. | Duplicate/corrupt submission atau SLA salah. |
| 6. Completion/certificate | Completion evidence, achievements, issue/revoke/verify. | Tahap 4–5; P5; OD-15/17/18/20. | Transaction/API/UI/privacy/idempotency tests; clear eligibility. | Sertifikat prematur/tidak konsisten. |
| 7. Admin/notification/analytics | Admin ops, audit, email, KPI. | Tahap 1/3/5; OD-16/19/20/23/24; P6/P7/P9. | Admin routes, audit actor, provider, monitoring; KPI source defined. | Moderasi tak terlacak dan laporan salah. |
| 8. Release/UAT | Pilot/MVP staging and production verification. | Seluruh in-scope stages; all relevant decisions. | DB verifier+tests on disposable DB; API/RBAC/E2E/browser/UAT; deploy/backups/monitoring. | Merilis tanpa bukti acceptance/invariants. |

Career Discovery dan Skill Assessment bisa divalidasi terpisah dari schema kurikulum, dengan data/environment uji aman. Integrasi assessment→Program enrollment tetap harus diuji sebelum release.

## 13. Risiko dan Rekomendasi

1. **Approval drift:** Decision Log final untuk desain tidak sama dengan approval seluruh PRD yang tetap draft. Owner perlu mengesahkan baseline dan scope.
2. **Katalog vs konten:** Target 10/50/250/10 bukan data aktual. Program01 berisi judul/urutan; materi, criteria, rubric dan content owner belum lengkap.
3. **Legacy coexistence:** API/schema path/class lama berbeda dari Program/version target. Buat compatibility plan sebelum enrollment/API/constraints berubah.
4. **Transaction correctness:** Unique guards melindungi beberapa insert race, tetapi tidak melakukan attempt allocation, transisi service, idempotent response, atau completion atomik.
5. **Test safety:** DB test mencakup reset/delete/DDL/migrations. Nanti hanya dijalankan pada DB test disposable dan terisolasi.
6. **Security evidence:** `requireUser` dan owner filter ada pada sebagian route, tetapi matriks semua route/IDOR belum terbukti. Tanpa RLS, guard server per endpoint wajib.
7. **Time correctness:** DATETIME tanpa zone dan konvensi timestamp campuran dapat salah hitung SLA; helper UTC perlu mempertahankan semantics kolom lama.
8. **Operational readiness:** Email, object storage, monitoring, shared rate limit, staging/production, backup dan CI/CD belum terbukti siap.
9. **Dokumen:** Selaraskan PRD §8 51/53 dan §14 241/249; pertahankan snapshot lama sebagai sejarah.
10. **Bukti:** Schema/file/seed/test presence tidak membuktikan FR/AC berjalan atau lulus.

## 14. Final Readiness Assessment

| Scope | Status | Dasar dan syarat maju |
|---|---|---|
| Overall MVP | **NOT READY** | Draft PRD, P/OD terbuka, schema/API/kurikulum gaps, tiada bukti suite/UAT lengkap. |
| Foundation & Authentication | **NOT READY** | Session/register/demo tersedia; login/verification/reset/email/provider dan policy belum lengkap. |
| Career Discovery | **READY WITH CONDITIONS** | Source/routes ada; perlu data current verification, OD-08/14, auth/E2E tests dan owner/source approval. |
| Skill Assessment | **READY WITH CONDITIONS** | Route/rules ada; perlu OD-05/09/10, first-enrollment scope, resume/owner/concurrency tests dan data verification. |
| Curriculum & Content Management | **NOT READY** | Program/version/Lesson schema/API tidak ada; konten/criteria/rubric kurang. |
| Enrollment & Learning | **NOT READY** | Existing path flow only; Program/version/Lesson/quiz/progress services tidak ada. |
| Submission & Mentor Review | **NOT READY** | Table/guard ada, service/API absent; rubric/provider/schema attempt needs unresolved. |
| Achievement & Certificate | **NOT READY** | Schema bukan service proof; P5/privacy/identifier decisions and API absent. |
| Admin & Notification | **NOT READY** | API/service/infrastructure absent; moderation/audit/email policy incomplete. |

**Kesimpulan:** readiness terbatas pada validasi Career Discovery dan Skill Assessment dengan prasyarat jelas. Proyek belum siap untuk Application Implementation secara menyeluruh. Laporan ini bukan izin implementasi; tunggu persetujuan owner.

### Pemeriksaan akhir dan batas audit

- File laporan: `docs/srs/implementation-readiness/IMPLEMENTATION_READINESS_AUDIT_REPORT.md`.
- Tidak ada migration, schema/database, seed, API, kode aplikasi, konfigurasi atau dependency diubah.
- Tidak ada test, build, lint, browser, server, migration runner, seed, atau database query dijalankan.
- Fakta DB diambil dari Stage 5; kondisi DB live tidak diperiksa ulang.
- Working tree baseline dipertahankan; validasi status akhir dicatat saat audit selesai.
