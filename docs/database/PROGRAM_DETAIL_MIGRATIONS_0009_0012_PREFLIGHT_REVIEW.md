# BakatKita — Preflight migration 0009–0012

Tanggal: 3 Desember 2026  
Status: pemeriksaan source dan dokumentasi; **tidak ada migration atau perubahan database yang dijalankan**.

## Ringkasan

Hasil read-only `bakatkita_dev` yang diberikan untuk investigasi ini menunjukkan ledger 0001–0008 APPLIED dan 0009–0012 belum tercatat. Tabel `programs` beserta tabel Program lain belum ada. Ini cocok dengan tujuan migration 0009, tetapi bukan izin untuk langsung menerapkannya. Migration 0009 mengubah banyak tabel legacy dan melakukan backfill; sebelum eksekusi, data lama perlu diperiksa untuk semua kondisi prasyarat dan database harus memiliki backup teruji.

Migration bersifat maju saja. DDL MySQL melakukan implicit commit, sehingga kegagalan di tengah migration dapat meninggalkan schema parsial. Jangan menjalankan ulang migration setelah kegagalan sebelum keadaan ledger dan setiap objek dibandingkan dan direkonsiliasi.

## Analisis setiap migration

### 0009 — `0009_program_database_foundation.sql`

**Urutan/dependency:** setelah 0001–0008. Membutuhkan tabel existing `schema_migrations`, `career_paths`, `users`, `classes`, `modules`, `materials`, `material_progress`, `enrollments`, `quizzes`, `quiz_questions`, `quiz_question_options`, `projects`, dan `certificates` beserta FK/kolom existing yang dirujuk. Membuat `programs`, `program_payments`, `curriculum_versions`, dan `program_reviews`; perubahan ini menjadi prasyarat 0010, sementara 0011 memerlukan kolom baru pada `classes`/`enrollments`.

**Operasi:** `SET NAMES`; temporary preflight table + `INSERT` pemeriksaan + `DROP TEMPORARY TABLE`; membuat empat tabel; sejumlah `ALTER TABLE`; dua `UPDATE` untuk material class dan enrollment attempt; backfill certificate identity; menambah dua trigger review. Tidak ada seed Program.

**Perubahan dan risiko data:**

- Menambahkan katalog Program, pembayaran, versi kurikulum, dan review dengan FK/unique/check constraints. Program baru tidak otomatis dibuat; nilai awal status katalog/versi adalah `DRAFT`. `price_idr` awal `NULL`, sehingga bukan bukti harga gratis.
- `classes` dan `modules` mendapat identitas Program/versi nullable sambil mempertahankan hubungan legacy. Generated keys dan unique constraints mengubah aturan publikasi/keunikan; perubahan owner mentor menjadi nullable dibatasi check baru.
- `materials.class_id` diisi dari parent module lalu dijadikan `NOT NULL`. Baris tanpa module yang dapat dipetakan atau data relasi tidak konsisten akan menggagalkan atau menghambat migrasi. Kolom status/criteria ditambahkan; `content_status` default `DRAFT`, `is_required` tetap nullable.
- `material_progress.status` mendapat default `COMPLETED` untuk mempertahankan arti historis progress yang sudah ada. Check baru mensyaratkan `completed_at` pada status COMPLETED; data progress lama dengan timestamp kosong harus ditemukan sebelum penerapan. Nilai lama tidak dihapus.
- `enrollments.attempt_no` diisi `1` untuk baris lama, lalu dijadikan NOT NULL. Preflight mengasumsikan pasangan user/class legacy unik dan menolak status `ARCHIVED` yang sudah ada. Tambahan FK/check/generate-key dapat menolak data yang tidak konsisten; identitas Program/payment/archive baru nullable.
- `quiz_questions` dan options mendapat batas unik pada posisi; preflight secara eksplisit menolak duplikat posisi modules, materials, dan quiz options, tetapi **tidak** memeriksa duplikat `quiz_questions(quiz_id, position)` sebelum menambah unique key. Kelompok duplikat di sana berpotensi menggagalkan ALTER.
- `projects.brief` dibuat nullable untuk draft Program, dengan check bahwa brief legacy tetap ada atau Program terisi.
- Certificate `user_id` dan `program_id` diturunkan dari enrollment sumber; join tidak mengisi sertifikat tanpa enrollment. Kolom user kemudian NOT NULL dan composite FK/check baru diterapkan. Orphan/mismatch perlu dideteksi dahulu.
- Preflight juga mengharuskan empat tabel Program/review belum ada, sejumlah kolom/trigger target belum ada, tepat ledger 0001–0008 APPLIED serta versi 0009 RUNNING. Ini guard kondisi awal, bukan pemeriksaan lengkap seluruh data.

**Asumsi penting sebelum menjalankan:** data legacy konsisten dengan FK; semua material punya module; certificates punya enrollment yang cocok; tidak ada duplikat pada indeks unik baru; progress lama memiliki `completed_at`; tidak ada archived enrollment; target memang schema 0001–0008 bersih tanpa objek/kolom Program yang tertinggal. Validasi khusus untuk data yang tak diperiksa preflight (terutama posisi quiz questions) harus dilakukan read-only.

### 0010 — `0010_program_integrity_hardening.sql`

**Urutan/dependency:** hanya setelah 0009 APPLIED dan semua objek/dua trigger review 0009 tersedia. Preflight meminta ledger 0001–0009 APPLIED, 0010 RUNNING, empat tabel Program tersedia, dua trigger review ada, serta enam trigger target belum ada.

**Operasi:** temporary preflight table dengan `INSERT` pemeriksaan dan `DROP`; enam `CREATE TRIGGER` untuk validasi enrollment INSERT/UPDATE, module INSERT/UPDATE, dan certificate INSERT/UPDATE. Tidak ada DML persisten/backfill dalam file.

**Dampak:** aturan database baru menolak enrollment Program yang tidak cocok dengan class/version, harga belum ditentukan, payment paid yang tidak terverifikasi/cocok, payment pada program gratis/legacy, module dengan Program yang berbeda dari class, serta certificate yang user/Program-nya tidak sama dengan enrollment. Trigger melakukan SELECT/locking read dan `SIGNAL`; mereka bukan mekanisme penciptaan atau settlement payment.

**Risiko/prasyarat:** kompatibilitas target MySQL harus memenuhi kontrak migration. Trigger dapat memblokir alur aplikasi atau import lama yang sebelumnya menyimpan kombinasi identitas/payment tidak konsisten. Migration tidak mengubah baris lama, tetapi semua write setelah penerapan tunduk pada aturan baru. Pastikan transaksi/trigger yang ada dan hak CREATE TRIGGER tercakup dalam change plan.

### 0011 — `0011_parent_candidate_keys.sql`

**Urutan/dependency:** setelah 0009 menambahkan `classes.curriculum_version_id` dan `enrollments.class_id`/`curriculum_version_id`. File tidak memiliki guard ledger sendiri. Tidak dirujuk oleh SQL 0012; perlu dipertahankan dalam urutan nomor agar runner berjalan berurutan dan agar parent candidate keys tersedia bagi FK yang mungkin ditambahkan kemudian.

**Operasi:** dua `ALTER TABLE`, masing-masing menambah unique key `(id, curriculum_version_id)` pada classes dan `(id, class_id, curriculum_version_id)` pada enrollments. Tidak ada DML/backfill.

**Risiko:** `id` sudah merupakan primary key sehingga kombinasi tersebut semestinya unik secara logis; key tambahan menyediakan candidate key komposit yang bisa dibutuhkan FK. Penerapan tetap memerlukan pemeriksaan definisi indeks yang sudah ada/parsial, kompatibilitas FK, kapasitas indeks dan metadata. Penambahan indeks dapat mengunci/menambah beban tabel bergantung ukuran dan konfigurasi MySQL.

### 0012 — `0012_program_catalog_certification_support.sql`

**Urutan/dependency:** setelah 0009 membuat `program_reviews` dan menambah `certificates.holder_name`; 0011 harus tetap lebih dahulu menurut nomor urut runner. Membuat `program_content` yang merujuk `programs`.

**Operasi:** menambah dua kolom certificate nullable; dua `UPDATE` backfill; mengubah keduanya ke NOT NULL dan menambah unique token; menambah `program_reviews.updated_at`; membuat `program_content`.

**Perubahan dan risiko data:** `recipient_name` disalin dari `holder_name`; setiap certificate yang holder_name-nya NULL atau nilai di luar batas 120 karakter perlu ditinjau sebelum NOT NULL/konversi. Token dibuat dari `UPPER(HEX(RANDOM_BYTES(32)))` untuk baris tanpa token, lalu diwajibkan NOT NULL dan unik; collision amat tidak mungkin tetapi unique index dapat gagal bila token existing duplikat. Ini perubahan permanen terhadap data certificate. `updated_at` untuk review existing mendapat default waktu migration. Tabel content baru kosong dan tidak membuat isi/dummy Program.

## Dependency dan urutan

Urutan wajib runner: `0001–0008` → `0009` → `0010` → `0011` → `0012`. Jangan lompat versi, mengubah urutan, mengedit file yang tercatat, atau menerapkan sebagian secara manual sebagai pengganti ledger. Kondisi awal dev yang dilaporkan sesuai baseline 0001–0008. Migration 0010/0011/0012 tidak dapat berdiri sendiri tanpa struktur yang dibentuk 0009.

## Checksum dan catatan historis

Checksum dihitung secara lokal dari isi file UTF-8 setelah normalisasi CRLF menjadi LF, sama dengan fungsi `checksum()` di `bakatkita-db/db/lib.js`. Tidak ada koneksi atau runner yang dipakai.

| Versi | SHA-256 saat pemeriksaan | Riwayat repository |
|---|---|---|
| 0009 | `76bb66216175dd4a39d6226aa60b15d3bb4384f9ed7dc6a388f54bfdcfad544c` | Cocok dengan checksum immutable pada audit-close log dan nilai sebelum/sesudah yang dicatat. |
| 0010 | `6dc8ec3af36a44869aae1a2cec5deefc04cf44d0c00c18d12874afcab95972bf` | Cocok dengan checksum immutable pada audit-close log dan nilai sebelum/sesudah yang dicatat. |
| 0011 | `ebcc7c7b7ba8e9e9d790b5d9fd9b833237e7c5ef41e65c4d7c1ddeffded35adf` | Tidak ditemukan checksum historis immutable dalam catatan Phase 03 yang diperiksa. |
| 0012 | `ff7a58f047237bb846f9596612df3771594f079ddcd08c868608fbe58a7fa904` | Tidak ditemukan checksum historis immutable dalam catatan Phase 03 yang diperiksa; file menyebut migration forward-only dan unapplied saat ditulis. |

Catatan Phase 03 menyatakan bukti apply 0009–0010 berasal dari database scratch `_test`; catatan yang sama menyatakan `bakatkita_dev` tetap baseline 0001–0008 dan migration 0009/0010 tidak diterapkan di sana. Riwayat scratch tersebut bukan bukti bahwa target dev telah menerima migration. Sebelum eksekusi, cocokkan nama dan checksum 0001–0012 di ledger target secara read-only dengan file saat ini. Jangan menimpa checksum ledger.

## Runner dan batasan pemeriksaan

`bakatkita-db/db/migrate.js` menjalankan `CREATE DATABASE IF NOT EXISTS` sebelum membuka database target. Kemudian ia mengambil `GET_LOCK`, memanggil `ensureTable()` yang menjalankan `CREATE TABLE IF NOT EXISTS schema_migrations`, baru membaca ledger. Karena itu perintah `status` **bukan pemeriksaan read-only**; jangan gunakan pada database target untuk preflight. `up` menolak target non-`_test`/`_sandbox` tanpa `--allow-target`, tetapi flag eksplisit melewati pagar nama dan bukan pengganti approval, backup, atau preflight. Runner menyimpan status RUNNING sebelum SQL dan FAILED bila SQL gagal; MySQL DDL dapat sudah commit sebagian.

Pemeriksaan database dalam laporan ini memakai hasil read-only `bakatkita_dev` yang sebelumnya diberikan, bukan koneksi baru. Tidak ada SQL yang dijalankan dalam pemeriksaan source/checksum ini.

## Backup, recovery, dan mitigasi

Backup penuh yang konsisten diperlukan sebelum penerapan ke database yang memuat data lama. Backup harus mencakup schema, data, trigger/routine, metadata/grant yang diperlukan untuk pemulihan, dan migration ledger. Simpan identifier/waktu/operator/ukuran; uji restore ke instance terisolasi dan verifikasi row count/checksum sampel. Jangan mengandalkan rollback SQL untuk DDL MySQL.

Jika migration gagal atau ledger menunjukkan RUNNING/FAILED: hentikan aplikasi dan job penulis; jangan rerun, edit file, hapus objek, atau ubah ledger. Ambil snapshot forensik, baca error dan ledger, inventarisasi schema parsial, lalu pilih repair maju yang direview dan diuji pada clone atau restore backup penuh. Jangan gunakan reset/drop pada database persisten. Runbook yang relevan: `docs/database/PHASE_03_RECOVERY_RUNBOOK.md`.

## Prosedur penerapan yang direkomendasikan (belum dijalankan)

1. Buat change record terpisah dengan target host/port/database yang eksplisit, pemilik, maintenance window, dan persetujuan eksekusi. Konfirmasi lagi target bukan production/shared yang salah.
2. Lakukan pemeriksaan read-only independen atas server/database/account, ledger 0001–0008, nama/checksum, objek parsial, versi MySQL, dan seluruh objek/kolom baseline. Jangan gunakan runner `status`.
3. Jalankan pemeriksaan data read-only yang memetakan setiap kondisi pra-constraint 0009: material tanpa module; certificates tanpa/mismatch enrollment atau `holder_name` null; progress tanpa completion timestamp; duplikat quiz question position dan indeks unik lain; FK orphan; data archived; semua preflight guard dan panjang/NULL nilai yang akan menjadi NOT NULL. Simpan hasil tanpa data pribadi.
4. Hentikan sementara aplikasi/job yang menulis tabel terdampak. Ambil backup penuh dan buktikan restore pada instance terisolasi.
5. Review ulang checksum tepat sebelum apply, hak operator, dukungan MySQL 8.4.x, ruang disk/indeks, dampak lock, trigger dan maintenance duration. Gunakan proses deployment terkontrol dan persetujuan eksplisit terpisah. Jangan gunakan akun diagnostik SELECT-only untuk migration.
6. Terapkan berurutan 0009, 0010, 0011, 0012 sesuai prosedur change yang disetujui; rekam status/hasil per versi. Setelah error/putus koneksi, berhenti dan ikuti rekonsiliasi recovery, jangan ulang otomatis.
7. Setelah tiap versi, verifikasi ledger APPLIED dengan nama/checksum yang cocok dan cocokkan tabel/kolom/index/FK/check/trigger terhadap definisi migration/kontrak. Pastikan backfill selesai, invariant data benar dan row count legacy tidak hilang.
8. Hanya setelah pemeriksaan schema/data lulus, pulihkan write traffic. Verifikasi endpoint Program Detail menggunakan data katalog aktual yang memang ada dan dipublikasikan melalui proses editorial yang berwenang. Migration tidak membuat atau mempublikasikan Program dan tidak menyelesaikan blocker konten.

## Checklist pasca-penerapan

- Ledger berurutan 0001–0012, seluruh status APPLIED, nama/checksum sama dengan file; tidak ada RUNNING/FAILED atau celah.
- Tabel `programs`, `program_payments`, `curriculum_versions`, `program_reviews`, `program_content` ada; semua kolom Program/certificate yang diharapkan ada.
- Semua indeks unik, FK komposit, CHECK, generated columns dan delapan trigger Phase 03 sesuai schema contract (jumlah kontrak yang tercatat untuk 0001–0010 perlu disesuaikan untuk tambahan 0011–0012).
- Backfill `materials.class_id`, `enrollments.attempt_no`, certificate identity, certificate recipient/token selesai dan tidak menyisakan NULL/mismatch/duplikat.
- Progress lama tetap bermakna; jumlah baris tabel legacy sebelum/sesudah cocok kecuali perubahan nilai backfill yang tercatat.
- Review timestamp, `program_content` schema, foreign key dan token uniqueness diverifikasi.
- Aplikasi dapat membaca detail Program dari katalog aktual tanpa membuka protected material untuk publik; 404/status/error behavior dan route diuji terpisah setelah ada record valid yang memang berwenang.
- Backup restore, catatan operator, hasil verifikasi, dan keputusan pembukaan kembali write traffic terdokumentasi.

## Hasil tindakan pada permintaan ini

Tidak ada migration, seed, query database, runner, perubahan source/migration/configuration, atau perubahan data yang dilakukan. Laporan ini adalah dokumen audit baru. Rekomendasi: selesaikan pemeriksaan data dan backup/restore rehearsal, lalu minta persetujuan eksekusi terpisah sebelum menyelaraskan database.
