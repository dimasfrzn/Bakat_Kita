# Laporan Audit Database Non-Destruktif (`bakat_kita`)

**Tanggal Audit:** 2026-12-05
**Target Database:** `bakat_kita` (sesuai `.env`: `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_NAME=bakat_kita`)
**Metode:** Non-destruktif (tanpa `DROP DATABASE`, tanpa `RESET`, tanpa menghapus tabel atau data existing).

---

## 1. Hasil Pengecekan Database Awal
Saat audit awal dijalankan pada `bakat_kita`:
- **Total tabel existing:** 63 tabel (kombinasi skema dasar dan tabel Prisma e-learning).
- **Tabel terisi sebelum migrasi:**
  - `programs`: **10 baris** (harga awal Rp 249.000 – Rp 699.000, `career_path_id = NULL`, `is_active = 1`).
  - `program_stages`: **50 baris** (5 stage per program).
  - `program_lessons`: **250 baris** (5 materi per stage).
  - `program_quizzes`: **50 baris**, `program_quiz_questions`: **250 baris**, `program_quiz_options`: **1.000 baris**.
- **Tabel kosong yang sudah ada:**
  - `users` (0 baris — akun peserta akan dibuat mandiri oleh pemilik proyek via `/register`).
  - `career_paths` (0 baris), `program_orders` (0 baris), `program_payments` (0 baris), `enrollments` (0 baris), `certificates` (0 baris).
- **Temuan akar masalah Menu "Program" di Landing Page:**
  - `lib/programs/catalog-service.js` sebelumnya melakukan query ke kolom/tabel `programs.name`, `programs.status`, `curriculum_versions`, dan `program_reviews` yang tidak sesuai dengan struktur database aktif `bakat_kita` (`programs.title`, `programs.is_active`, `program_stages`, `program_lessons`).

---

## 2. Tabel yang Dipakai Ulang, Diperluas, dan Dibuat Baru
Seluruh perubahan dilakukan secara aman melalui script `scripts/migrate-bakat-kita.mjs`:

### A. Tabel Dipakai Ulang & Diperluas (`ALTER TABLE` Aman)
1. **`career_paths`**: Diisi 3 jalur karier inti (`web-developer-frontend`, `ui-ux-designer`, `data-analyst`) dan ditautkan ke `programs.career_path_id`.
2. **`programs`**: Seluruh 10 program diupdate `price_idr = 100`, `currency = 'IDR'` tanpa mengubah slug, judul, atau relasi stage/lesson.
3. **`program_orders`**:
   - Menambahkan `gateway_trx_id VARCHAR(120) NULL` dan `metadata_json JSON NULL`.
   - Menambahkan index `idx_program_orders_user_program_status (user_id, program_id, status)` untuk reuse transaksi `PENDING`.
4. **`program_payments`**:
   - Memperluas enum `status` menjadi `ENUM('PENDING','SUCCESS','FAILED','EXPIRED')`.
   - Menambahkan kolom `va_number`, `qris_payload`, `gateway_trx_id`, `expired_at`, dan `metadata_json`.
5. **`enrollments`**:
   - Mengubah `class_id` menjadi nullable agar enrollment program berbayar tidak bertabrakan dengan enrollment career-path legacy.
   - Menambahkan `program_id`, `order_id`, `payment_id`, `payment_verified_at`, unique index `uq_enrollments_user_program (user_id, program_id)`, serta foreign key ke `programs(id)`, `program_orders(id)`, dan `program_payments(id)`.
6. **`certificates`**:
   - Menambahkan `user_id`, `program_id`, `recipient_name`, dan `public_verification_token` (unique index `uq_certificates_verification_token`) beserta foreign key ke `users(id)` dan `programs(id)`.

### B. Tabel Baru yang Dibuat (`CREATE TABLE IF NOT EXISTS`)
1. **`program_lesson_progress`**: Mencatat penyelesaian per materi (`user_id`, `program_id`, `lesson_id`, `enrollment_id`, `status = 'COMPLETED'`, `completed_at`) dengan unique key `(user_id, lesson_id)` untuk kalkulasi progress bar dinamis `0%–100%` dan pembukaan kunci materi bertahap.
2. **`program_reviews`**: Menyimpan rating (`1–5`) dan ulasan asli peserta dengan unique key `(user_id, program_id)` serta foreign key ke `users(id)`, `programs(id)`, dan `enrollments(id)` sebagai syarat wajib sebelum klaim sertifikat.

---

## 3. Validasi Relasi Antar-Tabel
- `program_orders.user_id` → `users.id` (`RESTRICT`)
- `program_orders.program_id` → `programs.id` (`RESTRICT`)
- `program_payments.order_id` → `program_orders.id` (`RESTRICT`)
- `enrollments.program_id` → `programs.id`, `enrollments.order_id` → `program_orders.id`, `enrollments.payment_id` → `program_payments.id`
- `program_lesson_progress.(user_id, program_id, lesson_id, enrollment_id)` → `users`, `programs`, `program_lessons`, `enrollments`
- `program_reviews.(user_id, program_id, enrollment_id)` → `users`, `programs`, `enrollments`
- `certificates.(user_id, program_id, enrollment_id)` → `users`, `programs`, `enrollments`
