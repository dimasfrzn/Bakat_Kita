# BakatKita — AI Agent Onboarding & Project Guide

Dokumen ini disusun sebagai referensi cepat agar AI agent dapat langsung memahami konteks proyek, struktur kode, *tech stack*, arsitektur database, serta cara menjalankan dan menguji aplikasi **BakatKita** saat pertama kali menginisialisasi sesi.

---

## 1. Ringkasan Proyek

**BakatKita** adalah platform web pengembangan bakat, *skill*, dan karier berbasis *project-based learning*.

### Alur Produk Utama (MVP)
1. **Autentikasi & Peran**: Registrasi/login dengan JWT cookie (`bakatkita_session`). Peran di `users.role`:
   - `USER` (Peserta): Mengikuti asesmen, belajar di roadmap, membeli program, mengerjakan proyek, dan mengklaim e-certificate.
   - `MENTOR`: Mengelola materi/proyek dan menilai *submission* peserta (`/mentor`).
   - `ADMIN`: Mengelola user, *career path*, *skill*, program, mentor, dan sertifikat (`/admin`).
2. **Career Discovery**: Asesmen minat berbasis model **RIASEC** (36 pernyataan, 6 per dimensi R, I, A, S, E, C) untuk merekomendasikan *career path*.
3. **Career Path**: 3 jalur utama — *Web Developer (Frontend)*, *UI/UX Designer*, dan *Data Analyst*.
4. **Skill Assessment & Skill Gap**: Mengukur kemampuan saat ini dan memetakan *skill* yang masih kurang.
5. **E-Learning, Checkout, & Roadmap**: Katalog 10 program berbayar, validasi kupon promo (mis. `MULAI10`), transaksi *order* & *payment*, serta pembelajaran terstruktur (5 *stage* per program, 5 *lesson* + 1 *quiz* kelulusan per *stage*).
6. **Submission, Review, & E-Certificate**: Pengumpulan proyek, *review* mentor, *achievement*, dan verifikasi sertifikat publik.

*(Fitur Fase 2 di [PRD.md](../../PRD.md): Portofolio, Bootcamp berbayar, dan Analytics.)*

---

## 2. Tech Stack

| Lapisan | Teknologi & Versi (`package.json`) | Catatan Penting |
|---|---|---|
| **Framework** | **Next.js `16.4.6`** (App Router) & **React `19.3.0`** | Mengaktifkan `cacheComponents: true` & `partialPrefetching: true` di `next.config.mjs`. Jangan menambahkan `export const runtime = "nodejs"` pada route jika bentrok dengan `cacheComponents`. |
| **Bahasa** | **JavaScript (ESM)** | Mayoritas file memakai `.js` / `.jsx`. Path alias `@/*` dikonfigurasi di `tsconfig.json` (`allowJs: true`). |
| **Styling & UI** | **Tailwind CSS v4** (`@tailwindcss/turbopack`), **Framer Motion `^14.3.0`**, **Lucide React `^1.59.0`** | CSS tokens didefinisikan di `app/globals.css`. |
| **Database & ORM** | **MySQL 8.4.x** + **Prisma ORM `^6.19.3`** (`@prisma/client`) + **`mysql2` `^3.24.6`** | Modul baru memakai Prisma (`lib/db/prisma.js`), modul legacy masih memakai `mysql2` pool (`lib/db/connection.js`). |
| **Autentikasi** | **`jose` `^6.2.12`** & **`bcryptjs` `^3.0.3`** | Sesi JWT disimpan pada cookie `bakatkita_session`. Helper utama: `requireUser()` di `lib/auth/require-user.js`. |
| **Testing & Lint** | **Node.js Test Runner (`node:test`)** & **ESLint v9** (`eslint-config-next`) | Pengujian kontrak berada di folder `tests/`. |

---

## 3. Struktur Folder Utama

```text
bakatkita/
├── app/
│   ├── (public)/          # Halaman publik (landing, program-belajar, career-discovery, login, register, certificates)
│   ├── (dashboard)/       # Area peserta terautentikasi (dashboard, roadmap, learning, skill-assessment, submissions, certificates)
│   ├── checkout/[slug]/   # Halaman checkout program (Server Component + CheckoutExperience)
│   ├── pembayaran/sukses/[transactionId]/ # Bukti pembayaran lunas dari MySQL
│   ├── mentor/            # Area mentor
│   ├── admin/             # Area admin
│   └── api/               # Route Handlers (auth, curriculum, orders, payments, coupons, programs, career-discovery, dll.)
├── components/            # Komponen UI React (dashboard/, elearning/, learning/, roadmap/, dll.)
├── lib/
│   ├── auth/              # Session JWT (session.js), requireUser (require-user.js), login & lookup user
│   ├── db/
│   │   ├── prisma.js      # Singleton PrismaClient (server-only) — gunakan ini untuk fitur baru/migrasi
│   │   ├── connection.js  # Pool mysql2 (legacy)
│   │   └── query.js       # Helper query mysql2 (legacy)
│   ├── elearning/
│   │   ├── curriculum-service.js   # Service kurikulum & kuis (Prisma -> MySQL)
│   │   ├── purchase-service.js     # Service kupon, order, & pembayaran (Prisma -> MySQL)
│   │   ├── curriculum-contract.js  # Validasi kontrak & helper DTO aman
│   │   ├── course-catalog.js       # Sumber data awal katalog (dipakai seed & test kontrak)
│   │   └── mock-purchase-service.js# Legacy localStorage mock (sudah digantikan API DB pada UI utama)
│   ├── programs/          # Service katalog publik & sertifikat (mysql2)
│   ├── skill-assessment/  # Aturan skill assessment
│   └── validations/       # Schema validasi input
├── prisma/
│   ├── schema.prisma      # 63 model (54 tabel introspected 0001-0008 + 9 tabel e-learning & transaksi)
│   └── seed.mjs           # Script seeding idempotent (10 program, 50 stage, 250 lesson, 50 kuis, 250 soal, 1000 opsi, kupon MULAI10)
├── data/curriculum/       # learning_roadmap.json (sumber data seed kurikulum)
├── docs/                  # PRD, SRS, audit, dan SQL migrasi historis (0001-0012 di docs/audit/.../bakatkita-db/db/migrations/)
└── tests/                 # Contract & unit tests berbasis node:test
```

---

## 4. Database & Konvensi Prisma

### Kondisi Skema Saat Ini
- **54 tabel inti** berasal dari migrasi SQL `0001`–`0008` (domain akun, karier/skill, kelas/modul, journey peserta, progres/review, sertifikat).
- **9 tabel e-learning & transaksi** ditambahkan langsung di `prisma/schema.prisma`:
  - `programs`, `coupons`
  - `program_stages`, `program_lessons`, `program_quizzes`, `program_quiz_questions`, `program_quiz_options`
  - `program_orders`, `program_payments`
- **Sinkronisasi skema**: Gunakan `npx prisma db push` (bukan `prisma migrate dev`) selama masih ada tabel legacy yang dikelola di luar Prisma Migrate.

### Aturan Penting untuk AI Agent
1. **Selalu jaga `server-only`**: File di `lib/db/` dan service database harus mengimpor `"server-only"` agar tidak terbawa ke *client bundle*.
2. **Konversi `BigInt`**: Primary key & foreign key di MySQL menggunakan `BigInt @db.UnsignedBigInt`. Selalu konversi `BigInt` ke `String` atau `Number` (jika aman) sebelum mengembalikan JSON dari Route Handler.
3. **Keamanan Kuis**: Jangan pernah mengembalikan kolom `correct_option_key` (`program_quiz_questions`) ke *client* pada endpoint `GET` program, *lesson*, atau *quiz*. Kunci jawaban hanya boleh dibaca di server saat penilaian (`scoreCurriculumStageQuiz`).
4. **Relasi Komposit**: Pada `schema.prisma`, relasi `certificates.other_certificates` dan `module_progress.project_progress` sengaja diset `[]` (one-to-many) agar valid terhadap aturan Prisma `P1012` untuk *composite foreign key*.

---

## 5. Cara Menjalankan Project Pertama Kali

### Prasyarat
- **Node.js** (disarankan v20+ / v22+)
- **MySQL 8.4.x** (misalnya via Laragon)

### Langkah Setup
1. **Masuk ke direktori aplikasi**:
   ```bash
   cd bakatkita
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Konfigurasi environment (`.env`)**:
   Salin `.env.example` menjadi `.env` dan sesuaikan nilainya:
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=bakatkita_dev

   DATABASE_URL="mysql://root:@127.0.0.1:3306/bakatkita_dev"
   AUTH_SECRET=minimal_32_karakter_rahasia_di_sini
   ```
4. **Siapkan database MySQL**:
   - Pastikan database `bakatkita_dev` sudah dibuat dan migrasi SQL dasar (`0001`–`0008` di `docs/audit/program-detail-final/source/bakatkita-db/db/migrations/`) sudah dijalankan.
   - Sinkronkan tabel Prisma baru, generate client, dan jalankan *seeding*:
     ```bash
     npx prisma db push
     npx prisma generate
     npx prisma db seed
     ```
5. **Jalankan server development**:
   ```bash
   npm run dev
   ```
   > **Catatan Windows (Turbopack):** Jika muncul error `@next/swc-win32-x64-msvc` tidak valid saat menjalankan `npm run dev`, gunakan mode Webpack:
   > ```bash
   > npm run dev -- --webpack
   > ```

---

## 6. Endpoint Utama & Perintah Verifikasi

### API E-Learning & Transaksi (Prisma)
- `GET /api/curriculum/program/[slug]` — DTO program, *stage*, *lesson*, dan ringkasan kuis (butuh login `USER`).
- `GET /api/curriculum/lesson` — Konteks *lesson* & URL video.
- `GET /api/curriculum/quiz` & `POST /api/curriculum/quiz` — Ambil soal kuis & hitung skor.
- `POST /api/coupons/validate` — Validasi kupon terhadap program (`{ programSlug, couponCode }`).
- `GET /api/orders` & `POST /api/orders` — Daftar order + `purchases` user aktif, serta pembuatan order `PENDING`.
- `GET /api/orders/[orderCode]` — Detail order & riwayat pembayaran.
- `POST /api/payments` — Konfirmasi pembayaran (`program_payments` `SUCCESS` + update `program_orders` `PAID` + increment `used_count` kupon).

### Verifikasi Kode
- **Validasi Prisma schema**: `npx prisma validate`
- **Linting**: `npm run lint` (atau `npx eslint <file>`)
- **Contract tests**: `node --test tests/curriculum-contract.test.js`
- **Build produksi**: `npm run build`
