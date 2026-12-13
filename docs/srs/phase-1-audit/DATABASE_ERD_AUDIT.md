# Database dan ERD Audit

## Bukti verifikasi

Pemeriksaan dilakukan dengan `npm.cmd run db:verify` di `bakatkita-db/` (read-only). Hasil aktual: **MySQL 8.4.3, database `bakatkita_dev`; skema sesuai kontrak**: 53 tabel domain, 90 foreign keys (34 komposit), 64 unique keys termasuk 16 generated unique keys, 12 CHECK, 42 FK dengan penjagaan aplikasi tambahan. `schema_migrations` dikecualikan dari 53 tabel. Kontrak ada pada `bakatkita-db/db/contract/schema-contract.json`; DDL ada di `bakatkita-db/db/migrations/0001`–`0008`.

Migration 0008 menambah `skill_assessment_question_snapshots`, `skill_assessment_option_snapshots`, dan FK dari `skill_assessment_answers` ke snapshot soal. Tidak ada migration yang dijalankan dalam audit ini.

## Tabel aktual per domain

PK dicantumkan; FK yang penting disarikan dari kontrak dan DDL. Semua domain sesuai 53 nama yang dibaca dari kontrak. PK/FK lengkap dapat diperiksa pada file migration/JSON kontrak.

| Domain | Tabel (PK) | Hubungan utama |
|---|---|---|
| A — Akun/sistem | `users(id)`, `profiles(user_id)`, `mentor_profiles(user_id)`, `oauth_accounts(id)`, `auth_tokens(id)`, `consents(id)`, `notifications(id)`, `files(id)`, `status_history(id)`, `audit_logs(id)`, `system_settings(setting_key)` | Profil dan data akun merujuk users; token, consent, notification, file, history/audit punya FK user terkait; avatar merujuk files |
| B — Career/skill | `career_paths(id)`, `skills(id)`, `path_skills(career_path_id,skill_id)`, `skill_prerequisites(career_path_id,skill_id,prerequisite_skill_id)`, `path_riasec_profiles(career_path_id,version)`, `discovery_questions(id)`, `skill_questions(id)`, `skill_question_options(id)` | Career path ↔ skills melalui path_skills; prerequisite self relation per path; soal discovery berdimensi; soal skill merujuk skill dan opsi merujuk soal |
| C — Journey | `discovery_attempts(id)`, `discovery_answers(attempt_id,question_id)`, `discovery_recommendations(attempt_id,rank_no)`, `skill_assessment_attempts(id)`, `skill_assessment_answers(attempt_id,skill_question_id)`, `skill_assessment_results(attempt_id,skill_id)`, `enrollments(id)`, `roadmaps(id)`, `roadmap_items(id)`, `skill_assessment_question_snapshots(attempt_id,skill_question_id)`, `skill_assessment_option_snapshots(attempt_id,skill_question_id,option_position)` | Attempts dimiliki user/path; jawaban/rekomendasi/result milik attempt; enrollment user+class; roadmap enrollment; snapshot FK ke attempt/path-skill/source question, opsi snapshot ke question snapshot dan source option |
| D — Kelas/konten | `classes(id)`, `class_moderations(id)`, `modules(id)`, `materials(id)`, `quizzes(id)`, `quiz_questions(id)`, `quiz_question_options(id)`, `projects(id)`, `rubrics(id)`, `rubric_criteria(id)` | Class terhubung path/mentor; module ke class/path/primary skill; material/quiz/project ke module; option ke quiz question; rubric ke project |
| E — Progres/review | `module_progress(id)`, `material_progress(module_progress_id,material_id)`, `project_progress(id)`, `quiz_attempts(id)`, `quiz_attempt_answers(attempt_id,quiz_question_id)`, `submissions(id)`, `review_assignments(id)`, `reviews(id)`, `review_scores(review_id,criterion_id)` | Progress terkait enrollment/module; quiz/project progress; submission ke project progress, file, rubric; assignment ke mentor; review dan skor terikat submission/rubric |
| F — Pencapaian/sertifikat | `achievements(id)`, `user_achievements(user_id,achievement_id)`, `certificates(id)`, `satisfaction_surveys(id)` | Badge per user; certificate per enrollment; survey unik per enrollment |

## Data aktual (SELECT only)

| Objek | Hasil |
|---|---|
| Career paths | 3: Data Analyst (5 skill), UI/UX Designer (5), Web Developer (Frontend) (6) |
| `discovery_questions` | 36 total; 36 aktif |
| `discovery_answers` | 180 baris; 180 value terisi |
| Discovery attempts/recommendations | 5 attempts COMPLETED; 15 recommendations |
| Skill questions/options | 128 soal aktif; 512 opsi; tepat 128 opsi bertanda benar (validasi global dari count; bukan audit struktur setiap soal) |
| Soal per skill | Keenambelas skill memiliki 8 soal aktif |
| Skill assessment attempts/results/snapshots | 2 attempts COMPLETED; 2 results; snapshot meliputi 2 attempts dan total 16 pertanyaan |
| Learning | 0 classes, 0 modules, 0 materials, 0 quizzes, 0 projects, 0 enrollments, 0 roadmaps |

Count “128 opsi benar” tidak sendiri membuktikan setiap soal mempunyai tepat satu jawaban benar; fixture validation/seed memeriksa opsi fixture dan API start juga memfilter soal empat opsi/satu benar. Soal demo ditandai membutuhkan review manusia (`sourceStatus` pada fixture dan `content-review.md`).

## Integrity dan gap rancangan

- Skema memakai InnoDB, FK `RESTRICT`, PK/unique/composite FK, generated key untuk batas satu entitas aktif, dan CHECK. 42 FK perlu application guard dan sejumlah aturan (termasuk prasyarat acyclic) bukan constraint DB; `bakatkita-db/README.md` menyebut ini.
- Snapshot question/option tersedia sejak migration 0008. `is_correct` disimpan dalam opsi snapshot; endpoint peserta harus tetap menyembunyikan field tersebut sampai attempt selesai.
- 51 tabel yang disebut PRD untuk MVP merujuk skema lama 0001–0006; kontrak saat ini 53 tabel karena dua snapshot tambahan 0008. Perubahan ini menambah data integritas untuk requirement snapshot, bukan mengubah migration lama.
- Seed reference migration 0007 mengisi 9 setting dan 8 achievement. Seed Career Path/discovery/Skill Assessment tersimpan sebagai script terpisah; tidak semua seed otomatis dieksekusi.
- Skema konten lengkap (kelas, materi, quiz, project, rubrik) tersedia, tapi data aktualnya kosong. Tabel yang tersedia bukan bukti fungsi bisnis atau konten telah aktif.
- Perbedaan terbuka PRD: jumlah modul 15 versus 16 (OD-01); kondisi assessment opsional/skip pada FR-SA-007 versus kebijakan terbaru lain yang pernah meminta wajib—PRD saat ini menetapkan assessment dapat dilewati; perlu pemilik menyetujui sebelum baseline. Ada gap lain GAP-01..GAP-10 di PRD §15 (lihat tabel keputusan pada PRD dan `GAP_ANALYSIS.md`).

## ERD ringkas

```mermaid
erDiagram
  USERS ||--o{ DISCOVERY_ATTEMPTS : owns
  USERS ||--o{ SKILL_ASSESSMENT_ATTEMPTS : owns
  CAREER_PATHS ||--o{ PATH_SKILLS : maps
  SKILLS ||--o{ PATH_SKILLS : maps
  SKILL_ASSESSMENT_ATTEMPTS ||--o{ SKILL_ASSESSMENT_QUESTION_SNAPSHOTS : freezes
  SKILL_ASSESSMENT_QUESTION_SNAPSHOTS ||--o{ SKILL_ASSESSMENT_OPTION_SNAPSHOTS : freezes
  SKILL_ASSESSMENT_ATTEMPTS ||--o{ SKILL_ASSESSMENT_RESULTS : produces
  USERS ||--o{ ENROLLMENTS : enrolls
  CLASSES ||--o{ ENROLLMENTS : offers
  ENROLLMENTS ||--o{ ROADMAPS : has
  ROADMAPS ||--o{ ROADMAP_ITEMS : orders
  CLASSES ||--o{ MODULES : contains
  MODULES ||--o{ MATERIALS : contains
  ENROLLMENTS ||--o{ MODULE_PROGRESS : tracks
```

