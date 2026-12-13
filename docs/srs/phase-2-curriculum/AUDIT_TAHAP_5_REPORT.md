# Laporan Tahap 5 — audit read-only

## 1. Ringkasan

Database development `bakatkita_dev` dapat diakses untuk query baca-saja. Saya memeriksa migration, schema contract, kode API/service, katalog, dokumen kurikulum, dan metadata database. Pemeriksaan verifier read-only melaporkan **MySQL 8.4.3**, 53 tabel domain, 90 FK, 64 unique, 16 generated column, dan 12 CHECK; schema aktual sesuai contract.

Semua tabel e-learning yang diperiksa memiliki **0 baris** di database development: termasuk `classes`, `modules`, enrollment, quiz, project, submission, review, dan progres. Karena itu audit dapat menilai definisi constraint dan kode, tetapi tidak dapat membuktikan perilaku terhadap data transaksi aktual.

Temuan utama untuk tambahan pemeriksaan:

- Constraint database membatasi satu submission yang masih terbuka per enrollment dan project, serta satu quiz attempt `IN_PROGRESS` per enrollment dan quiz melalui relasi unik. Constraint tersebut juga melindungi dari insert bersamaan.
- Tidak ditemukan service/API submission atau quiz module. Karena itu resume, penomoran server, pengembalian hasil terbaik, randomisasi per attempt, dan penanganan konflik bersamaan di aplikasi **belum tersedia untuk diverifikasi dan merupakan kebutuhan implementasi baru**.
- Tidak ditemukan mekanisme transisi module ke `COMPLETED` berdasarkan lesson dan evaluasi wajib. Perubahan progres lesson dan module dalam satu transaksi juga belum ada.
- Penanda SLA lima hari kerja dapat dihitung saat data dibaca tanpa scheduler, tetapi helper/perhitungan WIB belum ditemukan. Skema memakai `DATETIME`; status `UNDER_REVIEW` dari kebijakan tidak cocok persis dengan enum submission yang memakai `IN_REVIEW`.

## 2. Project, submission, dan review

Sumber migration: [0003 — class, project, dan rubric](C:/laragon/www/bakatkita/bakatkita-db/db/migrations/0003_domain_d_kelas_konten.sql) dan [0005 — progress, submission, dan review](C:/laragon/www/bakatkita/bakatkita-db/db/migrations/0005_domain_e_progres_review.sql). Schema contract ada di [schema-contract.json](C:/laragon/www/bakatkita/bakatkita-db/db/contract/schema-contract.json). Verifier membandingkan contract dengan DB aktual dan menyatakan skema sesuai.

| Entitas/aturan | `[migration]` | `[contract]` | `[DB aktual]` |
|---|---|---|---|
| Project dan rubric | `projects` terikat ke satu module dengan `uq_projects_1`; `rubrics` mempunyai versi dan satu rubric current per project melalui `uqg_rubrics_1`; `rubric_criteria` menyimpan nama, deskripsi, bobot dan posisi. | Definisi, FK, unique dan generated key cocok dengan migration. | Skema cocok; `projects`, `rubrics`, dan criteria masing-masing 0 baris. |
| Submission | PK `id`; `attempt_no`, `status` (`SUBMITTED`, `IN_REVIEW`, `REVIEWED`), `project_progress_id`, `project_id`, `rubric_id`, `file_id`, `link_url`, `note`, `submitted_at DATETIME`, `open_progress_key`. | `uq_submissions_1(project_progress_id,attempt_no)`, `uqg_submissions_1(open_progress_key)`, FK ke `project_progress`, `rubrics`, dan `files`. | Kolom/index/FK cocok; 0 submission. |
| Progress project | `project_progress` punya status `LOCKED`, `AVAILABLE`, `SUBMITTED`, `IN_REVIEW`, `REVISION_REQUESTED`, `APPROVED`, `REVISION_LIMIT`; `current_attempt_no`, `max_attempts`, dan CHECK `current_attempt_no <= max_attempts`. | Cocok dengan migration. | Cocok; 0 baris. |
| Penugasan reviewer | `review_assignments` menghubungkan submission ke mentor (`mentor_id`), menyimpan `assigned_at`, `due_at`, `completed_at`; `uqg_review_assignments_1` membatasi satu assignment aktif per submission. | Cocok dengan migration, termasuk FK ke mentor profile. | Cocok; 0 assignment. |
| Review dan riwayat | `reviews` menyimpan `DRAFT`/`FINAL`/`SUPERSEDED`, skor total, verdict `APPROVED`/`REVISION`, feedback, `reviewed_at`, dan `superseded_at`. `uqg_reviews_1` membatasi satu review yang belum superseded per submission. `review_scores` menyimpan skor dan komentar per kriteria. | Cocok dengan migration; FK memastikan reviewer cocok dengan assignment mentor dan skor memakai kriteria rubric yang benar. | Cocok; 0 review dan score. |
| Kelas/mentor | `classes.owner_mentor_id` wajib dan FK ke `mentor_profiles.user_id`. | Sama dengan migration. | Sama; 0 class. |

Penomoran disebut `attempt_no`, bukan `submission_no`. Banyak submission berurutan didukung dengan kombinasi `project_progress` dan submission per nomor percobaan, tetapi `project_progress.max_attempts` default-nya 4.

Status yang diusulkan produk tidak sama persis dengan status schema: submission tidak punya `UNDER_REVIEW`, `PASSED`, atau `REVISION_REQUESTED`. `IN_REVIEW` berada di submission dan project progress; `REVISION_REQUESTED` dan `APPROVED` berada di project progress; `APPROVED`/`REVISION` adalah verdict review. Ketiganya tidak boleh dianggap sinonim tanpa pemetaan status yang disetujui.

## 3. Integritas submission, quiz, dan transaksi bersamaan

### Submission aktif

**Terverifikasi:** Constraint DB membatasi satu submission yang belum `REVIEWED` untuk satu `project_progress_id` lewat generated `open_progress_key = IF(status <> 'REVIEWED', project_progress_id, NULL)` dan unique `uqg_submissions_1`. Relasi mengikat `project_progress` ke module progress, dan project ke module; unique pada project/module, progress enrollment/module, serta progress project/module membuat batas ini ekuivalen dengan satu submission terbuka per `(enrollment_id, project_id)` dalam model schema saat ini.

Insert bersamaan dengan status aktif tidak bisa menghasilkan dua row terbuka karena unique key InnoDB. Salah satu request akan gagal unique jika keduanya mencoba membuat submission terbuka. Ini perlindungan constraint database, bukan bukti API menangani retry dengan idempotent response.

### Nomor submission

**Terverifikasi:** `uq_submissions_1(project_progress_id, attempt_no)` mencegah nomor berulang untuk progress project yang sama. Tetapi constraint tidak menghitung nomor berikutnya, memastikan nomor berurutan, atau mengunci increment.

**Tidak ditemukan:** API/service yang mengalokasikan `attempt_no`; tidak ada `submission_no` atau alur submission di bawah `app/api`. Maka keamanan `MAX(attempt_no)+1` tidak dapat dibuktikan dan tidak boleh diasumsikan aman. Penghitungan nomor dengan transaksi, lock/update pada `project_progress`, dan penanganan duplicate-key merupakan **kebutuhan implementasi baru**. Unique key tetap diperlukan sebagai guard saat request bersamaan.

### Quiz attempt aktif dan resume

**Terverifikasi:** `quizzes.module_id` unik, `module_progress` unik untuk `(enrollment_id,module_id)`, dan FK `quiz_attempts` memastikan module progress dan quiz berasal dari module yang sama. `quiz_attempts.open_key` bernilai `module_progress_id` saat status `IN_PROGRESS`, dengan unique `uqg_quiz_attempts_1`. Gabungan ini membatasi satu attempt aktif per enrollment dan quiz, serta melindungi dari dua insert aktif bersamaan.

Skema menyimpan jawaban attempt di `quiz_attempt_answers` dengan posisi per attempt, pilihan peserta, dan `is_correct`. Status attempt `IN_PROGRESS`/`PASSED`/`FAILED`, `score_percent`, `pass_percent`, dan `questions_per_attempt` tersedia. Tidak ada nomor attempt khusus atau batas jumlah attempt di `quiz_attempts`, sehingga banyak attempt selesai dan retake tanpa batas dimungkinkan oleh struktur.

**Belum tersedia untuk diverifikasi:** API/service quiz module tidak ditemukan. Karena itu belum ada bukti tentang resume dengan memuat jawaban tersimpan, randomisasi soal/opsi per attempt, penggunaan skor terbaik, retake tanpa cooldown di service, ataupun serializer yang menyembunyikan jawaban benar sampai peserta lulus. Posisi jawaban dapat menyimpan urutan, tetapi kode pembentuk attempt tidak ditemukan.

### Penelusuran jawaban benar

Tidak ada endpoint quiz module di `app/api`; jawaban benar tersimpan dalam `quiz_question_options.is_correct` dan `correct_key`.

Sebagai pembanding, endpoint Skill Assessment memang membaca `is_correct` saat membuat snapshot, tetapi respons `POST /api/skill-assessment/attempts` hanya mengirim metadata attempt. `GET /api/skill-assessment/attempts/[attemptId]` menyusun opsi dari query yang tidak mengambil `is_correct`; hasil skor dikirim setelah status `COMPLETED`. Jadi pada kode Skill Assessment yang diperiksa, flag jawaban benar tidak terlihat terkirim sebelum selesai. Ini **tidak membuktikan keamanan endpoint quiz module yang belum ada**.

## 4. Roadmap dan urutan module

Migration memberi `modules.position` dan `roadmap_items.position`, dengan unique `(roadmap_id,module_id)` serta `(roadmap_id,position)`. Endpoint enrollment mengambil module aktif berdasarkan `modules.position`, lalu memanggil `orderModulesByPrerequisite`; helper memilih module yang prasyaratnya siap, lalu mengurutkan kandidat berdasarkan priority menurun, posisi, dan ID. API menyimpan urutan hasil itu di `roadmap_items.position`. Endpoint roadmap membaca dan menampilkan `roadmap_items.position`.

Artinya, implementasi saat ini dapat membuat urutan roadmap berbeda dari `modules.position`, berdasarkan prasyarat dan priority saat enrollment dibuat. Tidak ditemukan endpoint yang menghitung ulang urutan setelah roadmap dibuat. Ini berbeda dari dokumen kurikulum lama yang menyebut urutan linear mengikuti `modules.position`.

Database aktual memiliki 0 modules dan 0 roadmap items, jadi kesetaraan urutan **belum dapat dibuktikan dengan data**. Rekomendasi berdasarkan kode saat ini: gunakan `roadmap_items.position` sebagai urutan roadmap tersimpan; definisikan prasyarat sebagai aturan unlock, dan jangan menganggap `modules.position` serta posisi roadmap selalu sama.

Bukti: [enrollment API](C:/laragon/www/bakatkita/app/api/enrollments/route.js), [roadmap API](C:/laragon/www/bakatkita/app/api/roadmap/route.js), [aturan pengurutan](C:/laragon/www/bakatkita/lib/skill-assessment/rules.js), dan [CURRICULUM_SPECIFICATION.md](C:/laragon/www/bakatkita/docs/srs/phase-2-curriculum/CURRICULUM_SPECIFICATION.md).

## 5. Dampak bila constraint berubah

- **`published_path_key` / `uqg_classes_1`** — migration membatasi satu class `PUBLISHED` per Career Path. Kode enrollment mencari class `PUBLISHED` hanya dengan `career_path_id` dan `LIMIT 1`; perubahan yang memungkinkan banyak class per path mengharuskan pemilihan Program/class eksplisit. Constraint juga dirujuk fixture database D27.
- **`active_skill_key` / `uqg_modules_1`** — membatasi satu module aktif per skill per class. Relasi `primary_skill_id` dipakai route enrollment, Skill Gap, dan perhitungan module evidence. Mengubahnya dapat mengubah agregasi skill dan asumsi module per skill; perlu pembaruan query/service yang menggunakan `primary_skill_id`. Fixture D08 merujuk unique ini.
- **`uq_enrollments_1(user_id,class_id)`** — mencegah duplikasi enrollment peserta pada class yang sama. Endpoint enrollment memeriksa enrollment lama sebelum insert; fixture DB juga mengujinya.
- **`uq_enrollments_2(id,class_id)`** — key komposit parent untuk FK `roadmaps`, `module_progress`, dan relasi yang perlu memastikan class sama. Menghapus/mengubahnya berdampak langsung pada integritas tabel anak.
- **`active_user_key` / `uqg_enrollments_1`** — membatasi satu enrollment `ACTIVE` global per user. Endpoint enrollment juga mencari active enrollment sebelum insert; constraint menjadi perlindungan akhir untuk request bersamaan. Fixture D29 merujuknya.

Nama generated key tidak dipakai langsung oleh frontend/API; batasnya dikonsumsi secara tidak langsung melalui query dan insert. Migration, contract, verifier, serta fixture `bakatkita-db/tests/db/violations.data.js` adalah referensi schema/constraint. Tidak ada perubahan constraint dilakukan.

## 6. Moderasi, role, dan audit enrollment

`classes` berisi `status`, `owner_mentor_id`, `published_at`, `created_at`, dan `updated_at`; **tidak memiliki `created_by`, reviewer, approver, waktu keputusan, atau alasan keputusan**. `class_moderations` menyimpan keputusan `PENDING`/`APPROVED`/`REJECTED`, catatan, `reviewed_by`, `requested_at`, dan `decided_at`; tidak ada endpoint moderasi yang ditemukan. Status `PENDING_MODERATION` tersedia pada enum class, tetapi alur service penggunaannya tidak ditemukan.

`users.role` adalah enum tunggal `USER`, `MENTOR`, `ADMIN`. Tidak ada tabel relasi role jamak. `mentor_profiles` terpisah dan memakai `user_id` yang sama dengan user; schema tidak memodelkan role mapping tambahan atau mencegah akun ADMIN sekaligus memiliki baris profil mentor.

Penugasan mentor yang ditemukan bukan hanya `classes.owner_mentor_id`: ada `review_assignments` per submission yang mengikat submission ke mentor. Tidak ditemukan tabel penugasan mentor per class selain owner field.

`enrollments` tidak mempunyai `archived_at`, `archived_by`, atau `archive_reason`. Ada tabel generik `status_history` dengan `entity_type='ENROLLMENT'`, actor, status asal/tujuan, reason, timestamp, tetapi tidak memiliki FK langsung ke enrollment dan tidak ditemukan service yang mencatat archive di sana.

## 7. Katalog Program, Career Path, dan target 48/50

`lib/elearning/course-catalog.js` memiliki 10 slug unik, dipetakan ke tiga path:

| Career Path | Program yang tercantum | Jumlah |
|---|---|---:|
| Web Developer | HTML & CSS Fundamentals; JavaScript Programming; React.js Development; Backend & Web Development | 4 |
| UI/UX Designer | UI/UX Design Fundamentals; Figma & Prototyping; Design System & Usability Testing | 3 |
| Data Analyst | Excel & Spreadsheet for Data Analysis; SQL for Data Analytics; Data Visualization with Power BI | 3 |

Tidak ditemukan slug program duplikat atau path slug katalog yang tidak dikenal. DB aktual memuat tiga Career Path aktif: `web-developer-frontend` / **Web Developer (Frontend)**, `ui-ux-designer` / **UI/UX Designer**, `data-analyst` / **Data Analyst**. Slug katalog cocok; nama path pertama di katalog disingkat menjadi “Web Developer”, sementara nama DB mencantumkan “(Frontend)”. Jumlah `path_skills`: 6, 5, dan 5.

Perbandingan target:

- 3 Career Path dan 10 Program: cocok dengan jumlah katalog dan DB Career Path.
- 50 Module, 250 Lesson, 10 Final Project: target rancangan; tidak ada tabel lesson dan database aktual memiliki 0 module/project.
- Dokumen Phase 2 `CURRICULUM_MAPPING_SUMMARY.md` dan `CURRICULUM_SPECIFICATION.md` menyatakan 48 module, 16 per Career Path.
- Hipotesis bahwa 48 dan 50 menggunakan satuan hitung berbeda **tidak didukung bukti**. Kedua dokumen menyebut “module”; sumber lama membagi 48 sebagai 16 per path, sedangkan target terbaru menyatakan 50 total dalam rancangan 10 Program. Tidak ditemukan bukti bahwa salah satunya menghitung unit berbeda. Pembagian 50 module tetap perlu keputusan pemilik; audit ini tidak mengasumsikan 4/3/3 module per path.

## 8. SLA, timezone, scheduler, dan notifikasi

Migration memberi `submissions.submitted_at DATETIME` dan index `idx_submissions_sla(status,submitted_at)`. `review_assignments` memiliki `assigned_at`, `due_at`, `completed_at`. Ini cukup untuk menyaring submission berdasarkan status dan menyimpan tenggat assignment, tetapi tidak ada helper lima hari kerja atau field eksplisit waktu pertama masuk status review.

Database aktual melaporkan `system_time_zone = SE Asia Standard Time`, global/session timezone `SYSTEM`, dengan offset saat pemeriksaan UTC+7. `DATETIME` tidak menyimpan zona waktu. Konfigurasi pool di [lib/db/connection.js](C:/laragon/www/bakatkita/lib/db/connection.js) tidak menetapkan timezone. Sebagian endpoint memakai `UTC_TIMESTAMP()`, sedangkan banyak kolom default memakai `CURRENT_TIMESTAMP`; konvensi waktu perlu dinormalisasi sebelum SLA dipakai.

Tidak ditemukan mekanisme kalender/hari libur, scheduler/cron/queue, ataupun pengiriman pengingat ke mentor/admin. Tabel `notifications` tersedia sebagai penyimpanan generik, tetapi tidak ditemukan service pemrosesan/pengiriman untuk review SLA.

**Jawaban tambahan:** penanda terlambat lima hari kerja dapat dihitung dinamis saat data dibaca dengan membandingkan `submitted_at` dan waktu baca dalam WIB, menghitung Senin–Jumat dan tanpa hari libur. Scheduler tidak diperlukan untuk indikator tersebut. Namun ini adalah **kebutuhan implementasi baru**; perlu aturan batas hitung hari dan normalisasi zona waktu. Selain itu, kebijakan menyebut `UNDER_REVIEW`, sedangkan schema memakai `IN_REVIEW`. Jika SLA harus mengukur waktu sampai transisi pertama ke status review, timestamp transisinya tidak tersedia pada submission dan tidak ada status history untuk entity submission; perlu diputuskan apakah menambah timestamp/event atau hanya menghitung umur submission yang masih belum ditangani.

## 9. Perbedaan migration, contract, dan DB aktual

Untuk tabel, kolom, index, generated expression, FK, dan CHECK yang diperiksa pada area terkait, verifier melaporkan **skema sesuai contract**; migration juga cocok dengan elemen tersebut. Tidak ditemukan perbedaan migration/contract/DB aktual pada schema project, submission, review, quiz, enrollment, dan module progress yang diperiksa.

Jumlah 54 tabel yang terlihat di `information_schema` mencakup tabel ledger migration `schema_migrations`; verifier membandingkan 53 tabel domain dan secara eksplisit mengecualikan ledger. Ini perbedaan cakupan hitung, bukan ketidaksesuaian schema.

Perbedaan yang ada adalah terhadap istilah/rancangan produk, bukan antara ketiga sumber schema:

- `UNDER_REVIEW` ≠ enum submission `IN_REVIEW`.
- `PASSED`/`REVISION_REQUESTED` bukan status submission; status serupa tersebar di project progress dan verdict review.
- “`submission_no`” tidak ada; nama kolomnya `attempt_no`.
- Tidak ada status transisi submission yang menyimpan waktu mulai review.

## 10. Terverifikasi dan belum terverifikasi

### Terverifikasi

- Migration, contract dan schema DB aktual cocok menurut `bakatkita-db/db/verify-schema.js`.
- Constraint unique submission aktif dan quiz attempt aktif ada serta memberi race guard pada tingkat database.
- Penomoran submission punya unique key, tetapi tidak ada auto-allocation service.
- Tidak ditemukan API/service quiz module, submission, review, atau module-completion.
- Roadmap dibuat dengan urutan prerequisite/priority dan dibaca berdasarkan `roadmap_items.position`.
- Database development kosong untuk tabel kelas/kurikulum/proyek/progres yang diperiksa.
- Katalog berisi 10 Program dengan distribusi Career Path 4/3/3.
- Server MySQL saat pemeriksaan menggunakan system timezone UTC+7; schema memakai `DATETIME`.

### Belum terverifikasi

- Perilaku API untuk resume, retry, randomisasi, skor terbaik, penanganan duplicate-key dan idempotensi submission/quiz: route service tidak ditemukan.
- Perubahan lesson progress dan module progress dalam satu transaksi berdasarkan semua persyaratan: tabel/route lesson progress belum ada.
- Perilaku urutan terhadap data aktual: tidak ada module/roadmap item di DB development.
- Apakah aplikasi lain/deployment di luar repository memiliki scheduler, kalender libur, atau sistem notifikasi.
- SLA operasional aktual pada submission/assignment: semua tabel transaksi yang diperiksa kosong.
- Apakah “UNDER_REVIEW” pada keputusan produk berarti status schema `IN_REVIEW`; saya tidak menyamakan keduanya.

## 11. Rekomendasi teknis untuk finalisasi proposal

1. Pertahankan generated unique key submission dan quiz sebagai race guard. API mendatang harus memakai transaksi, lock/update counter untuk nomor attempt, dan menangani duplicate-key dengan respons idempotent atau konflik yang jelas.
2. Untuk quiz, buat resume berdasarkan attempt `IN_PROGRESS` dan jawaban tersimpan; tentukan pengacakan dan simpan urutannya per attempt. Serializer peserta harus mengambil hanya teks opsi, bukan `is_correct`/`correct_key`; pengungkapan hasil hanya sesuai kebijakan lulus.
3. Definisikan aturan server untuk module `COMPLETED` dan kerjakan pemeriksaan lesson/evaluasi serta pembaruan `lesson_progress` dan `module_progress` dalam satu transaksi setelah tabel/endpoint lesson disetujui.
4. Tentukan satu nama status review yang konsisten dan apakah SLA menilai umur submission terbuka atau waktu hingga transisi pertama ke review.
5. Hitung indikator lima hari kerja pada saat read tanpa scheduler, dengan timezone `Asia/Jakarta` yang eksplisit, aturan hari mulai/akhir yang disepakati, dan tanpa kalender hari libur sesuai keputusan.
6. Pertahankan `roadmap_items.position` sebagai urutan yang ditampilkan untuk roadmap tersimpan; dokumentasikan bahwa urutannya dibentuk sekali dari dependency dan priority saat enrollment.
7. Sebelum mengganti unique class per Career Path atau unique module per skill, perbarui pemakai endpoint enrollment, agregasi Skill Gap, dan semua FK/fixture terkait.

## 12. Konfirmasi batas audit

Audit ini tidak membuat atau mengubah file, `DECISION_LOG.md`, proposal, kode, schema, database, seed, migration, API, maupun konfigurasi. SQL yang dijalankan hanya `SELECT`/metadata; verifier hanya membaca schema. Tidak ada data dummy yang dibuat. Tidak ada functional test yang dijalankan.

Saya berhenti di sini sesuai approval gate.
