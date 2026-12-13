# Phase 04.1 — Program Catalog & Enrollment Physical Schema

## 1. Tujuan, status, dan batas cakupan

| Field | Value |
|---|---|
| Versi dokumen | 1.0 |
| Tanggal | 2026-12-02 |
| Status | `DRAFT — TECHNICAL DESIGN` |
| Tujuan | Menetapkan spesifikasi fisik minimum dan kebutuhan integrasi repository untuk Program Catalog dan Program Enrollment. |
| Metode | Pemeriksaan statis dan read-only atas dokumen, source, migration, seed, serta schema contract yang ada. Tidak ada akses database. |

Dokumen ini membatasi diri pada Career Path, Program, Curriculum Version, Class, Enrollment, dan bukti pembayaran Program yang diperlukan untuk katalog dan enrollment. Modul dan Material hanya disebut sebagai data katalog yang sudah dibaca oleh UI, bukan sebagai objek desain ulang. Lesson, LessonProgress, Reflection, Quiz, Project, K-41, dan K-42 tidak diperluas atau dirancang di sini.

Dokumen ini adalah spesifikasi/rekomendasi teknis. Ia bukan keputusan PO baru, persetujuan DDL, otorisasi migration, bukti schema target telah berubah, atau bukti implementasi telah diuji.

## 2. Batas arsitektur dan keputusan yang dipertahankan

Urutan canonical tetap:

`Career Path → Program → Curriculum Version → Class → Module → Material`

Enrollment terikat ke `Class` dan menyimpan Program serta Curriculum Version yang sama dengan Class tersebut. Alternative C tetap berlaku: entitas pembelajaran Program berdampingan dengan entitas legacy. Tidak ada mapping otomatis, backfill lintas-model, reassignment, overwrite, penghapusan, atau penulisan ulang riwayat legacy.

Perilaku dan batas lain yang dipertahankan:

- Career Path tidak aktif memblokir enrollment baru. Status Career Path diperiksa server dalam transaksi.
- Enrollment aktif sebelumnya mencegah enrollment aktif kedua untuk Program yang sama. Enrollment baru hanya dibuat setelah enrollment sebelumnya tidak lagi `ACTIVE`; setiap attempt mempertahankan ID dan riwayatnya sendiri.
- Settlement/reconciliation tepercaya di sisi server saja yang dapat menetapkan bukti pembayaran sebagai `PAID`. Tidak ada integrasi payment provider yang ditambahkan oleh desain ini.
- Kontrak API Program yang dicatat di repository menerima `POST /api/enrollments` dengan `{type:"PROGRAM",programId,paymentId?}` dan ID berupa positive safe integer; `GET /api/enrollments?type=PROGRAM` mengembalikan enrollment milik peserta.
- PO-PS-01 mempertahankan tuple logis persis: Enrollment `(id, class_id, curriculum_version_id)` dan Class `(id, curriculum_version_id)`. Tuple itu tidak boleh diganti dengan tuple lebih lebar. Status fisik repository diperiksa di §5.

## 3. Baseline repository dan bukti

### 3.1 Sumber yang diperiksa

- `bakatkita-db/db/migrations/0001_domain_a_akun_sistem.sql` sampai `0010_program_integrity_hardening.sql` (pembacaan statis read-only; khususnya definisi Career Path, Class, Enrollment, Program, Curriculum Version, pembayaran, dan trigger integritas).
- `bakatkita-db/db/contract/schema-contract.json`, yang menyatakan cakupan `current_migrations_0001_0010` dan asal snapshot dari schema MySQL 8.4.3 terisolasi.
- `bakatkita-db/db/contract/target-schema-contract.json`, yang menyatakan target lebih luas `DESIGNED_WITH_OPEN_ITEMS` dan `PENDING_IMPLEMENTATION`; ini bukan bukti schema target terpasang.
- `docs/database/PHASE_03_VALIDATION_REPORT.md`, sebagai catatan historis hasil fase sebelumnya untuk migrasi, contract, seeder, dan scope database.
- `docs/phase-04/PHASE_04_1_PHYSICAL_SCHEMA_PO_DECISION_RECORD.md`, khususnya Alternative C dan PO-PS-01.
- `docs/srs/phase-2-curriculum/SPRINT_5A_FINAL_DATABASE_DESIGN.md`, `SPRINT_5B_F_ENROLLMENT_CONSTRAINT_AND_PROGRAM_DOMAIN_CATALOG.md`, `SPRINT_5B_J_PHYSICAL_SCHEMA_CLOSURE_REPORT.md`, `SPRINT_5B_O_SCHEMA_FREEZE_REVIEW_REPORT.md`, dan `SPRINT_5B_Q_MIGRATION_READINESS_REPORT.md` sebagai riwayat desain/readiness.
- `bakatkita-db/db/seeds/seed-program-01.js`.
- `lib/programs/catalog-service.js`, `lib/programs/program-service.js`, `lib/programs/enrollment-contract.js`, `app/api/programs/route.js`, `app/api/programs/[slug]/route.js`, `app/api/enrollments/route.js`, halaman katalog/detail Program, dan komponen enrollment terkait.

### 3.2 Fakta repository dan batas verifikasi

Migration 0009 mendefinisikan tabel `programs`, `program_payments`, dan `curriculum_versions`, serta memperluas `classes` dan `enrollments`. Migration 0010 menambah trigger kepemilikan Class/Program/Version dan pemeriksaan bukti pembayaran pada enrollment. Migration 0001–0008 menyediakan tabel legacy dan dependency yang lebih dahulu ada. File-file tersebut tersedia sebagai source migration dalam repository; migration tidak diubah.

`schema-contract.json` adalah snapshot contract dari lingkungan MySQL 8.4.3 terisolasi yang disebut oleh laporan Phase 03. Snapshot itu merupakan bukti dokumenter historis atas schema yang diuji saat itu, bukan inspeksi database saat tugas ini dan bukan bukti schema target saat ini. `target-schema-contract.json` adalah spesifikasi target yang lebih luas dan berstatus belum diimplementasikan; ia tidak dipakai untuk menyatakan tabel tersedia di database live.

Repository memiliki kode katalog, detail Program, route enrollment, service transaksi, serta seeder Program 01. Pemeriksaan ini membaca isi worktree apa adanya. Worktree memiliki perubahan yang sudah ada sebelum tugas ini; dokumen ini tidak menyimpulkan bahwa perubahan tersebut telah di-commit, dirilis, atau berhasil diuji. Tidak ada data runtime atau database live yang diperiksa.

Catatan historis Sprint 5B-O/Q menyebut schema freeze/migration 0009 belum siap atau belum diotorisasi dalam workflow saat catatan itu dibuat. Laporan Phase 03 yang lebih baru mendokumentasikan 0009/0010 dan contract historis. Perbedaan ini diperlakukan sebagai perubahan waktu/cakupan bukti, bukan sebagai alasan untuk mengasumsikan target deployment telah dimigrasikan.

## 4. Inventaris entitas dan keadaan repository

| Entitas | Fungsi dalam cakupan | Baseline migration / repository | Keterangan |
|---|---|---|---|
| `users` | Pemilik Enrollment dan akun autentikasi | Dibuat di 0001 | Tabel tersedia dalam migration; akses mensyaratkan akun aktif dan belum dihapus menurut service. |
| `career_paths` | Kategori/path induk Program | Dibuat di 0002 | `is_active` digunakan untuk memfilter publikasi dan memblokir enrollment baru. |
| `programs` | Identitas dan penawaran Program | Dibuat di 0009 | Status/harga menjadi dasar katalog dan enrollment. |
| `program_payments` | Bukti pembayaran yang telah diverifikasi server | Dibuat di 0009 | Bukan payment-provider integration atau endpoint settlement. |
| `curriculum_versions` | Snapshot versi milik Program | Dibuat di 0009 | Maksimal satu versi `PUBLISHED` per Program melalui generated key unique. |
| `classes` | Delivery Class untuk path legacy atau Program/version | Dibuat di 0003, diperluas di 0009 | Mempertahankan jalur Class legacy; relasi Program/Version bersifat nullable untuk koeksistensi. |
| `enrollments` | Attempt peserta terhadap Class | Dibuat di 0004, diperluas di 0009 dan diperiksa trigger 0010 | Menyimpan legacy dan Program Enrollment; active uniqueness dipisahkan per jenis. |

`modules` dan `materials` sudah dipakai query detail publik dan seeder, tetapi isi kurikulum berada di luar spesifikasi fisik task ini. Tabel lain pada migration 0009/0010 juga tidak otomatis masuk ke scope hanya karena berada dalam migration yang sama.

## 5. Spesifikasi fisik minimum

Bagian ini merangkum deklarasi repository yang ada dan menandai rekomendasi yang belum ada. Tipe dan constraint yang disebut sebagai “migration saat ini” berasal dari pembacaan statis source migration 0001–0010; itu bukan klaim inspeksi schema live.

### 5.1 `users` dan `career_paths` — dependency yang sudah ada

`users`: `id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY`; `email VARCHAR(190) NOT NULL UNIQUE`; `role ENUM('USER','MENTOR','ADMIN') NOT NULL`; `status ENUM('UNVERIFIED','ACTIVE','SUSPENDED','DELETED') NOT NULL DEFAULT 'UNVERIFIED'`; `password_hash VARCHAR(255) NULL`; `email_verified_at DATETIME NULL`; `last_login_at DATETIME NULL`; `deleted_at DATETIME NULL`; `created_at` dan `updated_at DATETIME NOT NULL` dengan default/update timestamp. Indeks repository mencakup `UNIQUE(email)` dan `(role,status)`.

`career_paths`: `id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY`; `slug VARCHAR(80) NOT NULL UNIQUE`; `name VARCHAR(120) NOT NULL UNIQUE`; `description TEXT NULL`; `is_active BOOLEAN NOT NULL DEFAULT 1`; `created_at`/`updated_at DATETIME NOT NULL` dengan timestamp default/update. Engine/collation migration: InnoDB, `utf8mb4_0900_ai_ci`.

### 5.2 `programs` — didefinisikan di migration 0009

| Kolom | Tipe | Null/default |
|---|---|---|
| `id` | `BIGINT UNSIGNED` | NOT NULL, AUTO_INCREMENT, PK |
| `career_path_id` | `BIGINT UNSIGNED` | NOT NULL |
| `slug` | `VARCHAR(80)` | NOT NULL |
| `name` | `VARCHAR(160)` | NOT NULL |
| `description` | `TEXT` | NULL |
| `price_idr` | `BIGINT UNSIGNED` | NULL, default NULL; `0` adalah harga gratis yang sah |
| `currency` | `CHAR(3) CHARACTER SET ascii COLLATE ascii_bin` | NOT NULL, default `IDR` |
| `status` | `ENUM('DRAFT','PUBLISHED','ARCHIVED')` | NOT NULL, default `DRAFT` |
| `created_at`, `updated_at` | `DATETIME` | NOT NULL; current timestamp / current timestamp on update |

Keys/checks repository: `UNIQUE(slug)`, `UNIQUE(id,career_path_id)`, FK `career_path_id → career_paths(id)` dengan `RESTRICT/RESTRICT`, dan CHECK harga NULL atau nonnegatif. Engine/collation tabel: InnoDB / `utf8mb4_0900_ai_ci`.

### 5.3 `curriculum_versions` — didefinisikan di migration 0009

| Kolom | Tipe | Null/default |
|---|---|---|
| `id` | `BIGINT UNSIGNED` | NOT NULL, AUTO_INCREMENT, PK |
| `program_id` | `BIGINT UNSIGNED` | NOT NULL |
| `version_no` | `INT UNSIGNED` | NOT NULL |
| `status` | `ENUM('DRAFT','PUBLISHED','ARCHIVED')` | NOT NULL, default `DRAFT` |
| `title` | `VARCHAR(160)` | NOT NULL |
| `published_at` | `DATETIME` | NULL |
| `created_at`, `updated_at` | `DATETIME` | NOT NULL; timestamp default/update |
| `published_program_id` | generated `BIGINT UNSIGNED` STORED | `IF(status='PUBLISHED',program_id,NULL)` |

Keys/checks: `UNIQUE(program_id,version_no)`, `UNIQUE(id,program_id)`, `UNIQUE(published_program_id)` untuk satu versi published per Program, FK `program_id → programs(id)` RESTRICT/RESTRICT, `version_no > 0`, dan kesesuaian `status='PUBLISHED'` dengan `published_at IS NOT NULL`.

### 5.4 `classes` — tabel legacy diperluas di migration 0009

Kolom dari 0003 dipertahankan: `id BIGINT UNSIGNED` PK AUTO_INCREMENT; `status ENUM('DRAFT','PENDING_MODERATION','PUBLISHED','REJECTED','ARCHIVED') NOT NULL DEFAULT 'DRAFT'`; `career_path_id BIGINT UNSIGNED NOT NULL`; `owner_mentor_id BIGINT UNSIGNED` (diubah menjadi nullable oleh 0009); `title VARCHAR(160) NOT NULL`; `description TEXT NULL`; `published_at DATETIME NULL`; `created_at`/`updated_at DATETIME NOT NULL` dengan timestamp default/update.

Migration 0009 menambahkan `program_id BIGINT UNSIGNED NULL`, `curriculum_version_id BIGINT UNSIGNED NULL`, generated `published_path_key` untuk slot publikasi legacy, dan generated `published_program_key` untuk slot publikasi Program. Unique keys repository: `(id,career_path_id)` dari 0003; `(id,program_id)`, `(id,program_id,curriculum_version_id)`, `(curriculum_version_id)`, serta masing-masing generated published key. FKs ordered: `career_path_id → career_paths(id)` dan `owner_mentor_id → mentor_profiles(user_id)` dari 0003; `(program_id,career_path_id) → programs(id,career_path_id)` dan `(curriculum_version_id,program_id) → curriculum_versions(id,program_id)` dari 0009. Semuanya RESTRICT/RESTRICT. CHECK menjaga pasangan Program/Version sama-sama NULL atau sama-sama berisi dan membatasi Class tanpa mentor hanya pada Program DRAFT.

### 5.5 `program_payments` — bukti pembayaran di migration 0009

Kolom: `id BIGINT UNSIGNED` PK AUTO_INCREMENT; `user_id BIGINT UNSIGNED NOT NULL`; `program_id BIGINT UNSIGNED NOT NULL`; `provider VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL`; `provider_payment_id VARCHAR(190) CHARACTER SET ascii COLLATE ascii_bin NOT NULL`; `status ENUM('PENDING','PAID','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING'`; `amount_idr BIGINT UNSIGNED NOT NULL`; `verified_paid_at DATETIME NULL`; `created_at`/`updated_at DATETIME NOT NULL` dengan timestamp default/update.

Keys: unique `(provider,provider_payment_id)`, unique `(id,user_id,program_id,verified_paid_at)`, dan index `(user_id,program_id,status)`. FKs user dan Program RESTRICT/RESTRICT. CHECK mensyaratkan `verified_paid_at` hadir untuk `PAID`/`REFUNDED` dan NULL untuk `PENDING`/`FAILED`. Baris ini menyimpan bukti server; client tidak dapat menjadikan pembayaran `PAID` hanya dengan memasok ID.

### 5.6 `enrollments` — tabel legacy diperluas di migration 0009

Kolom dari 0004 dipertahankan: `id BIGINT UNSIGNED` PK AUTO_INCREMENT; `status ENUM('ACTIVE','COMPLETED','ARCHIVED') NOT NULL DEFAULT 'ACTIVE'`; `user_id BIGINT UNSIGNED NOT NULL`; `class_id BIGINT UNSIGNED NOT NULL`; `enrolled_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP`; `completed_at DATETIME NULL`; `updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`.

Migration 0009 menambah `program_id BIGINT UNSIGNED NULL`, `curriculum_version_id BIGINT UNSIGNED NULL`, `attempt_no INT UNSIGNED NOT NULL`, `last_accessed_material_id BIGINT UNSIGNED NULL`, `payment_id BIGINT UNSIGNED NULL`, `payment_verified_at DATETIME NULL`, `archived_at DATETIME NULL`, `archived_by BIGINT UNSIGNED NULL`, `archive_reason VARCHAR(500) NULL`; serta generated `active_user_key BIGINT UNSIGNED` = `IF(status='ACTIVE' AND program_id IS NULL,user_id,NULL)`, `active_program_user_id BIGINT UNSIGNED` = `IF(status='ACTIVE' AND program_id IS NOT NULL,user_id,NULL)`, dan `active_program_id BIGINT UNSIGNED` = `IF(status='ACTIVE' AND program_id IS NOT NULL,program_id,NULL)`, STORED. Status/attempt/historical fields yang ada tidak diganti oleh desain ini.

Unique keys repository: `(user_id,class_id,attempt_no)`, `(id,user_id)`, `(id,user_id,program_id)`, `(id,class_id,program_id,curriculum_version_id)`, dan unique atas generated active keys. Index tambahan: `(program_id,status,user_id)` serta `archived_by`. FKs ordered: `user_id → users(id)` dan `class_id → classes(id)` dari 0004; `(class_id,program_id,curriculum_version_id) → classes(id,program_id,curriculum_version_id)`; `(last_accessed_material_id,class_id) → materials(id,class_id)`; `(payment_id,user_id,program_id,payment_verified_at) → program_payments(id,user_id,program_id,verified_paid_at)`; `archived_by → users(id)`. Semua RESTRICT/RESTRICT. CHECK: `attempt_no > 0`; pasangan payment ID/timestamp; pasangan Program/Version; dan metadata archive yang sesuai status.

**PO-PS-01 exact parent tuples:** Class `(id,curriculum_version_id)` dan Enrollment `(id,class_id,curriculum_version_id)` adalah tuple logis yang harus dipertahankan. Pembacaan migration 0001–0010 tidak menemukan unique key fisik dengan urutan tuple tersebut. Class memiliki key lebih sempit `(curriculum_version_id)` serta key lain yang menyertakan `program_id`; Enrollment memiliki key lebih lebar `(id,class_id,program_id,curriculum_version_id)`. Keduanya tidak dinyatakan sebagai pengganti tuple PO-PS-01. Rekomendasi fisik untuk konsumen parent di masa depan adalah unique key dengan tuple persis tersebut. Penambahan key perlu dicatat sebagai perubahan migration forward-only setelah review/otorisasi terpisah; tidak ada FK Lesson/Progress yang dirancang atau dibuat dalam scope ini.

## 6. Ordered FK dan supporting-index matrix

Tabel ini memisahkan ordered tuple relasional dari index yang perlu diverifikasi pada contract/target. Baris bertanda “migration eksplisit” berasal dari deklarasi yang tampak pada migration; “pastikan support” bukan klaim bahwa index fisiknya ada pada target live.

| Child table / ordered FK | Parent tuple | Migration / tindakan schema | Supporting-index requirement |
|---|---|---|---|
| `programs(career_path_id)` | `career_paths(id)` | Migration 0009, eksplisit | Prefix child `career_path_id`; cek index contract bernama atau implicit yang dihasilkan MySQL. |
| `curriculum_versions(program_id)` | `programs(id)` | Migration 0009, eksplisit | `UNIQUE(program_id,version_no)` sudah memberi prefix yang sesuai. |
| `classes(program_id,career_path_id)` | `programs(id,career_path_id)` | Migration 0009, eksplisit | Pastikan index child berurutan `(program_id,career_path_id)` tersedia. |
| `classes(curriculum_version_id,program_id)` | `curriculum_versions(id,program_id)` | Migration 0009, eksplisit | `UNIQUE(curriculum_version_id)` memberi prefix pertama; periksa dukungan composite exact terhadap engine/contract. |
| `enrollments(user_id)` | `users(id)` | Migration 0004/0009 | `(user_id,class_id,attempt_no)` dimulai dengan `user_id`. |
| `enrollments(class_id)` | `classes(id)` | Migration 0004, tetap ada | `class_id` harus menjadi prefix child index; migration 0009 juga menambah composite Class/Program/Version FK. |
| `enrollments(class_id,program_id,curriculum_version_id)` | `classes(id,program_id,curriculum_version_id)` | Migration 0009, eksplisit | Perlu child index dengan urutan ini; unique key yang diawali `id` tidak memenuhi prefix order. |
| `enrollments(last_accessed_material_id,class_id)` | `materials(id,class_id)` | Migration 0009, eksplisit | Pastikan child index ordered tuple tersedia. Material tetap dependency yang sudah ada; tidak didesain ulang. |
| `enrollments(payment_id,user_id,program_id,payment_verified_at)` | `program_payments(id,user_id,program_id,verified_paid_at)` | Migration 0009, eksplisit | Pastikan child index ordered tuple tersedia; pembayaran optional untuk enrollment gratis/legacy. |
| `enrollments(archived_by)` | `users(id)` | Migration 0009, eksplisit | `idx_enrollments_archived_by(archived_by)`. |

Parent-candidate keys PO-PS-01 dicantumkan di §5.6 sebagai keputusan logis yang harus dihormati. Tidak ada hubungan Lesson/Progress yang ditambahkan pada matriks ini. Review final index harus membandingkan definisi migration dengan `schema-contract.json` dan target bernama; tidak boleh menyimpulkan index target tanpa inspeksi yang diotorisasi.

## 7. Migration change proposal

### 7.1 Yang sudah tersedia di repository

| Change area | Keadaan repository | Penilaian |
|---|---|---|
| Program, payment evidence, Curriculum Version | CREATE TABLE pada migration 0009 | Sudah ditulis sebagai source migration; bukan perubahan baru yang harus ditulis ulang. |
| Program columns/keys/FKs/checks pada Class | ALTER TABLE pada 0009 | Sudah ditulis; preserve legacy nullable Program identity. |
| Program attempt/payment/identity keys dan FKs pada Enrollment | ALTER TABLE pada 0009 | Sudah ditulis; includes deterministic historical `attempt_no=1` backfill in migration source. Target data readiness tetap harus dibuktikan melalui preflight berotorisasi, bukan diasumsikan dari source migration. |
| Enrollment ownership dan payment validation triggers | CREATE TRIGGER pada 0010 | Sudah ditulis dalam migration source; perilaku deployment/runtime tidak diuji pada tugas ini. |
| Exact PO-PS-01 composite parent unique keys | Tidak ditemukan dalam declaration migration 0001–0010 | Gap schema yang dicatat; rekomendasi ditambahkan hanya sebagai future forward-only migration item setelah review dan otorisasi. Tidak mengarang FK downstream. |

Untuk catalog dan enrollment dasar, tidak ada migration baru yang diperlukan jika migration 0009 dan 0010 sudah diterapkan pada target. Status target tidak diperiksa, sehingga syarat tersebut belum diverifikasi. Jika target belum mencapai versi terkait, penggunaan migration yang sudah ada harus mengikuti preflight, backup/recovery, dan otorisasi database yang terpisah. Jangan mengubah migrations 0001–0010.

### 7.2 Rekomendasi perubahan berikutnya

1. Sebelum menambah DDL apa pun, konfirmasi apakah exact PO-PS-01 parent candidate keys perlu disertakan pada schema release yang sedang direncanakan. Jika ya, kaji dua unique key persis dari §5.6 sebagai migration forward-only tersendiri atau bagian paket yang secara eksplisit disetujui. Ini adalah rekomendasi fisik, bukan DDL approval.
2. Tidak ada perubahan tabel/provider/payment workflow lain yang diusulkan oleh dokumen ini. Jangan menambahkan schema Lesson, Reflection, Quiz, atau Project dalam paket scope Program Catalog & Enrollment.
3. Konfirmasi checksum/version/target hanya melalui proses preflight yang diotorisasi. Dokumen, contract snapshot, dan migration source bukan pengganti pemeriksaan target.

Dependency utama: target harus memiliki baseline 0001–0008 sebelum menjalankan migration 0009, dan 0010 mengikuti 0009. Migration 0009 melakukan perubahan pada beberapa domain legacy; potensi duplicate, archive, index/row size, serta dampak data harus mengikuti prosedur preflight/recovery yang sudah disetujui. Tidak ada migration atau SQL executable dibuat di sini.

## 8. Pemetaan aplikasi/API

| Kemampuan | Komponen repository yang ditemukan | Kesenjangan / catatan |
|---|---|---|
| Katalog publik | `lib/programs/catalog-service.js`; `GET /api/programs`; halaman `/program-belajar` | Query hanya menampilkan Program `PUBLISHED` dengan Career Path aktif serta Class dan Version published. Ini adalah perilaku source saat ini, bukan hasil runtime/browser test. |
| Detail Program | `GET /api/programs/[slug]`, `getPublicProgramBySlug`, halaman detail dan komponen `program-detail` | Slug divalidasi dan data Class/Version/Module/Material dibaca. Module/Material authoring tetap di luar schema scope ini. |
| Buat Program Enrollment | `POST /api/enrollments` + `createProgramEnrollment` | Route membatasi peserta `USER`, menolak key/request yang tidak didukung, memvalidasi safe integer ID, dan mendelegasikan transaksi ke service. |
| Enrollment transaction | `lib/programs/program-service.js` | Source membuka transaksi, mengunci akun/Program/Career Path/Class/Version, menolak Program/Path/Class/Version tidak tersedia, lalu memeriksa harga dan payment evidence sebelum INSERT. Inactive Career Path ditolak di dalam transaksi. |
| Re-enrollment / active uniqueness | Service mencari enrollment ACTIVE per user/Program; migration 0009 generated keys/unique attempt; duplicate handling di service | Service mengembalikan enrollment ACTIVE yang sudah ada. Bila sudah non-ACTIVE, mencoba attempt berikutnya; key database menjadi pertahanan konkurensi. Hasil race/runtime belum diuji di pekerjaan ini. |
| Progress provisioning | Service source membuat `module_progress` untuk Module aktif setelah enrollment | Ini adalah keadaan source yang terlihat; tidak membuktikan chain Learning Program lain. Ketentuan progres Lesson future tetap di luar scope. |
| Daftar enrollment | `GET /api/enrollments?type=PROGRAM`, `listProgramEnrollments` | Perlu sesi peserta; respons mengambil enrollment yang dimiliki user saat ini. |
| Autentikasi/otorisasi | `requireUser`, pemeriksaan role `USER` | Perlu pengujian otorisasi/CSRF/session sesuai standar aplikasi pada tahap acceptance; tidak dilakukan dalam review ini. |
| Pembayaran | Enrollment menerima optional `paymentId`; service membaca `program_payments` dan memeriksa user, Program, status `PAID`, amount, serta timestamp | Tidak ditemukan route/service settlement provider dalam komponen yang ditinjau. Trusted settlement/reconciliation tetap dependency yang harus dimiliki proses server tepercaya; client ID bukan bukti pembayaran. Tidak ada provider integration diusulkan. |
| Seed Program 01 | `bakatkita-db/db/seeds/seed-program-01.js` | Seeder membaca JSON, mengikat Program 01 ke Career Path, membuat/memastikan Program/Version/Class dan isi kurikulum, serta menolak mengubah data/status manual yang konflik. Sumber file ada, tetapi seed tidak dijalankan dan isi/hasil DB tidak diverifikasi. |

Sebelum release, pastikan API membedakan data publik dari data peserta, semua operasi tulis menggunakan identitas sesi server, error integrity tidak membocorkan data sensitif, dan endpoint settlement tidak menerima status PAID dari client.

## 9. Integritas data dan keamanan

- Parent Career Path, Program, Version, Class, User, dan Payment direferensikan dengan FK `RESTRICT/RESTRICT`; jangan menghapus atau memindahkan historical Enrollment untuk memperbaiki katalog.
- Program Class harus berada pada Career Path milik Program dan Version milik Program yang sama. Enrollment Program harus mengulang identitas Program/Version yang cocok dengan Class; trigger 0010 memeriksa aturan ini dan mencegah Program/payment fields pada Enrollment legacy.
- Inactive Career Path, Program/Version/Class yang tidak published, account yang tidak aktif, harga NULL, currency unsupported, dan payment tidak valid menolak enrollment di service source.
- Program gratis (`price_idr=0`) tidak boleh membawa payment; Program berbayar memerlukan payment `PAID` yang cocok dengan user, Program, jumlah, dan timestamp verifikasi. `NULL` price bukan gratis.
- Pembatasan satu Enrollment aktif per peserta/Program ditangani service serta generated active keys/unique constraint. Attempt baru harus mempertahankan row lama dan menggunakan `attempt_no` baru.
- Hindari race enrollment, perubahan lifecycle saat transaksi, replay payment ID, dan perubahan identitas sesudah pembayaran. Acceptance harus memverifikasi transaksi, lock ordering/deadlock retries, fail-closed behavior, serta idempotensi terhadap duplicate active enrollment.
- Jangan menganggap `schema-contract.json` atau source migration membuktikan konfigurasi live. Cocokkan database/ledger hanya melalui otorisasi preflight khusus.

## 10. Dependency dan keputusan/bukti yang belum selesai

1. **Target physical state — NOT VERIFIED di tugas ini.** Belum ada live database inspection/preflight. Belum diketahui target mana yang menjalankan 0001–0010.
2. **Exact PO-PS-01 tuple support — fisik belum ditemukan.** Logika tuple tetap persis sebagaimana disetujui; migration source memiliki unique tuples lain dan tidak membuktikan required exact tuples telah dibuat. Perlu memutuskan paket migration yang berwenang untuk menambahkan unique key fisik persis (tanpa mendesain tabel Lesson/Progress).
3. **Settlement/reconciliation authority — OPEN untuk integrasi.** Schema memiliki evidence row dan enrollment memverifikasinya, tetapi tidak ada payment provider integration yang ditetapkan di dokumen ini. Penetapan PAID harus tetap server-trusted.
4. **Application worktree/runtime acceptance — NOT VERIFIED.** Kode ditemukan dalam worktree, namun tidak ada test, build, deployment, browser, atau runtime/database operation yang dilakukan. Status worktree bukan bukti release.
5. **Legacy migration readiness — NOT VERIFIED untuk target tertentu.** Migration 0009 memiliki transformasi existing Enrollment dan perubahan tabel legacy; perlu preflight data, indeks, checksum, backup, recovery, dan otorisasi sebelum penggunaan target.
6. **Catalog content/publication readiness — bergantung pada data.** Katalog memerlukan Program, Career Path, Class, dan Version yang memenuhi status publikasi. Status seed/data live tidak diperiksa.

Tidak ada keputusan PO atau persetujuan teknis baru yang dibuat. Tipe, key, atau perilaku selain yang dibaca dari baseline migration diberi label sebagai rekomendasi atau hal yang perlu review, bukan sebagai approval.

## 11. Kriteria penerimaan untuk implementasi berikutnya

Implementasi end-to-end kelak diterima hanya setelah review dan otorisasi yang sesuai membuktikan, sekurangnya:

1. Migration 0001–0010 dipertahankan; target/ledger dan baseline awal diverifikasi terpisah sebelum migration forward-only yang diotorisasi.
2. Program, Career Path, Version, Class, dan Enrollment mempunyai tuple/relasi yang cocok; tuple PO-PS-01 dipertahankan dengan urutan persis dan physical key-nya dibuktikan bila diperlukan sebagai parent.
3. Hanya kombinasi status publik yang sah muncul di katalog; Program dengan Career Path nonaktif tidak dapat menerima enrollment baru.
4. Enrollment ditolak untuk akun tidak aktif, Program/Version/Class nonpublished, Career Path inactive, harga tidak ditetapkan, atau payment yang tidak cocok.
5. Untuk Program gratis tidak ada payment reference; untuk Program berbayar hanya server-verified `PAID` untuk user/Program/amount yang sama dapat memenuhi syarat.
6. Pengulangan request mengembalikan enrollment aktif yang sama atau konflik yang aman; dua request bersamaan tidak membuat dua active enrollment. Re-enrollment setelah status terminal menghasilkan attempt dan row historis baru.
7. Legacy enrollment dan riwayat tidak dihapus, dipindah, atau direlasikan ulang; tidak ada mapping otomatis ke Program.
8. GET daftar enrollment mengembalikan hanya milik peserta terautentikasi; role lain ditolak; ID/response/error aman dan stabil.
9. Tes integrasi pada database disposable berotorisasi membuktikan constraint, triggers, rollback, concurrency, payment boundary, serta perilaku legacy; target acceptance dan backup/recovery direview terpisah.
10. Kesiapan Program 01, materi, evaluasi, dan Learning validators diputuskan lewat gate masing-masing; schema/catalog acceptance tidak otomatis menyetujui publikasi konten, K-41, atau fitur lain.

## 12. Pernyataan batas aktivitas dan Change Log

Pemeriksaan ini hanya membaca dokumentasi, source, migration, seeder, dan contract yang disebut di §3. Tidak ada source atau seed yang diubah/dijalankan; tidak ada migration, SQL/DDL, database operation, live database inspection/preflight, test, build, deployment, atau Git operation yang mengubah repository/history. `git status --short` hanya digunakan secara read-only untuk mengenali perubahan worktree yang telah ada. Satu dokumen Markdown ini adalah satu-satunya deliverable tugas.

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 2026-12-02 | Membuat spesifikasi fisik terfokus untuk Program Catalog dan Enrollment dari bukti repository yang tersedia; mencatat implementasi/migration yang sudah ada, exact PO-PS-01 tuple, dan gap verifikasi target. |
