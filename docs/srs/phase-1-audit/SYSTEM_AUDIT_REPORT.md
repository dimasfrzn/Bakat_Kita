# Laporan Audit Sistem BakatKita — Phase 1

**Tanggal pemeriksaan:** 1 November 2026 (waktu workspace)  
**Batas audit:** inspeksi repository dan query database development yang hanya membaca. Tidak ada perubahan source, migration, akun, seed, atau data.  
**Sumber kebutuhan:** [PRD.md](../../../PRD.md), versi 0.2.2-draft, belum disetujui. PRD sendiri menyebut sebagian sumber DOCX final tidak tersedia; klaim kebutuhan bersumber dari dokumen tetap draft.

## Ringkasan eksekutif

Repository yang diperiksa adalah aplikasi Next.js App Router dengan React 19, JavaScript, Tailwind CSS 4, Node.js Route Handlers, `mysql2`, `jose`, dan `bcryptjs` (lihat `package.json`, `app/`, `lib/`). Autentikasi memakai session JWT dalam cookie HttpOnly dan helper `requireUser()`; sejumlah endpoint peserta memverifikasi role serta kepemilikan melalui user session. Login/register produksi yang lengkap belum terbukti: route yang ada mencakup demo login development, demo logout, dan register, tetapi tidak ada endpoint password login, verifikasi email, reset password, atau OAuth.

Database development dapat dibaca dan diverifikasi pada pemeriksaan ini. `npm.cmd run db:verify` dari `bakatkita-db/` berhasil: server MySQL 8.4.3, 53 tabel domain, 90 FK, 34 FK komposit, 64 unique key, 16 generated unique key, 12 CHECK; schema sesuai `db/contract/schema-contract.json`. Query baca juga menemukan 3 career path, masing-masing 6/5/5 relasi skill; 36/36 soal discovery aktif; 128/128 soal Skill Assessment aktif dan 512 opsi dengan 128 opsi benar; 2 attempt Skill Assessment berstatus COMPLETED dan 2 hasil. Tidak ada kelas, modul, materi, quiz, project, enrollment, atau roadmap pada database tersebut. Perhitungan ini tidak mengekspos data identitas pengguna.

Career Discovery memiliki alur API dan penyimpanan yang implementasinya lebih lengkap dibanding modul lain; progres percakapan sebelumnya menyatakan alur discovery diuji dan menghasilkan rekomendasi, serta query saat ini menemukan 5 attempt selesai dan 15 rekomendasi. Skill Assessment memiliki UI dan API untuk assessment per skill serta snapshot soal/opsi, tetapi tidak ada bukti bahwa satu path penuh selesai lewat UI pada pemeriksaan ini. Enrollment API menuntut hasil assessment semua skill dan kelas PUBLISHED; karena kelas tidak ada, learning/roadmap end-to-end terblokir oleh konten dan belum dapat diuji.

Tidak ada pengujian browser/API yang dijalankan dalam audit ini. `db:verify` dan query DB bersifat read-only; satu query diagnostik agregasi tambahan gagal parsing setelah query-query sebelumnya selesai, tanpa menulis data. Kesimpulan status dan gap dirangkum dalam dokumen pendamping.

## Arsitektur aktual

```mermaid
flowchart LR
  Browser --> App[Next.js App Router: app/]
  App --> UI[components/ dan halaman React]
  UI --> Routes[Route Handlers: app/api/]
  Routes --> Auth[requireUser / session JWT]
  Routes --> DB[(MySQL melalui mysql2 pool)]
  DB --> Seeds[bakatkita-db migrations dan seeds]
  App --> Video[GET/HEAD /api/videos/video1]
```

- Root layout: `app/layout.jsx`, font Inter dan Geist Mono; style global `app/globals.css`.
- Public route group: `(public)` berisi login, register, Career Discovery, detail Career Path. `app/page.jsx` adalah landing page.
- Dashboard route group: `(dashboard)` berisi dashboard, Learning, Roadmap, Skill Assessment, submissions, achievements, certificates.
- `app/admin/page.js` dan `app/mentor/page.js` adalah placeholder, bukan dashboard berotorisasi.
- Query DB aplikasi melalui pool `lib/db/connection.js`, helper server-only `lib/db/query.js`, atau SQL langsung dari route handler.
- DB schema/migration dipisahkan ke `bakatkita-db/db/migrations/`; migration aktual mencakup 0001–0008. Migration 0008 menambahkan snapshot soal/opsi Skill Assessment.
- Tidak ditemukan middleware/proxy auth global dalam daftar file; proteksi endpoint dilakukan per handler melalui `requireUser()`. Halaman route group sendiri bukan bukti proteksi server-side.

## Struktur repository

| Lokasi | Fungsi yang teridentifikasi |
|---|---|
| `app/` | Halaman App Router, route API, root layout, CSS |
| `components/` | Komponen landing, Learning, Roadmap, Skill Assessment, CTA enrollment |
| `lib/auth/` | session, user lookup, `requireUser()` |
| `lib/db/` | koneksi pool dan query server-only |
| `lib/validations/` | validasi autentikasi |
| `lib/skill-assessment/` | aturan level, gap, cooldown, urutan modul |
| `bakatkita-db/db/migrations/` | DDL 0001–0008, maju saja |
| `bakatkita-db/db/seeds/` | Career Path, Career Discovery, Skill Assessment demo |
| `bakatkita-db/tests/` | tes kontrak DB, constraint, migration guard; integration README/register tersedia |
| `docs/` | PRD, audit traceability, demo Skill Assessment dan aset/brief landing |

## Aktor dan akses

Skema `users.role` mempunyai USER, MENTOR, ADMIN; user aktif juga memiliki status lifecycle. Role tidak otomatis memberi proteksi: route dashboard peserta memakai `requireUser()` pada API; `/admin` dan `/mentor` saat ini hanya menampilkan `DevelopmentPage` dan tidak membuktikan RBAC. Demo login dibatasi development dan mengeluarkan session melalui kontrak JWT; ini tidak menggantikan autentikasi produksi.

| Aktor | Bukti | Kondisi implementasi |
|---|---|---|
| USER/peserta | `0001_domain_a_akun_sistem.sql`, `lib/auth/user.js`, API peserta | Dasar session/endpoint tersedia; fitur belajar terhambat konten |
| MENTOR | enum `users.role`, `mentor_profiles`; `app/mentor/page.js` | Role/schema ada; dashboard dan workflow mentor belum ada |
| ADMIN | enum `users.role`; `app/admin/page.js` | Role/schema ada; pengelolaan admin belum ada |
| Pengunjung | route public/landing dan video | Dapat membuka route publik; kebijakan/terms tidak ditemukan |

## Modul dan temuan utama

Inventaris lengkap ada di [FEATURE_INVENTORY.md](FEATURE_INVENTORY.md). Route, API dan alur ada di [API_INVENTORY.md](API_INVENTORY.md) serta [BUSINESS_PROCESS.md](BUSINESS_PROCESS.md).

- Foundation: cookie/session dan user lookup berbasis DB ada; auth lifecycle PRD belum lengkap. `register` menyimpan akun tetapi tidak tersedia verifikasi email.
- Career Discovery: 36 soal aktif; endpoint soal, attempt, GET/PUT jawaban dan complete tersedia; dashboard memuat attempt dan rekomendasi terbaru. Histori UI lengkap dan retake policy tetap perlu verifikasi.
- Career Path: GET catalog dari MySQL dan detail slug tersedia. Ketersediaan kelas tidak ada.
- Skill Assessment: API start/resume per skill, status, GET attempt, PATCH answer, complete, skill gap; hasil 2 attempt dan 2 result teramati. Fixture demo 128 soal/512 opsi terpasang, konten bertanda demo/review manusia.
- Enrollment/roadmap: POST enrollment membuat enrollment, roadmap, roadmap items, dan module progress dalam transaksi setelah hasil semua skill dan kelas published tersedia. Tidak dapat dijalankan karena tabel konten belum memiliki record.
- Learning: GET roadmap menampilkan modules/materials bila tersedia; `/api/videos/video1` menyediakan stream MP4 GET/HEAD. Progress materi/quiz/project tidak memiliki API aplikasi teridentifikasi.
- Mentor, admin, submission, review, quiz workflow, achievements, certificates: skema ada, tetapi halaman yang ada placeholder atau tidak mempunyai API bisnis terkait.
- AI CV/Resume Builder, notifikasi email/in-app, OAuth, reset password, file upload: belum ditemukan implementasi fungsional.

## Temuan keamanan dan keandalan

1. Positif: `lib/auth/session.js` menggunakan JWT HS256, cookie HttpOnly, Secure pada production, SameSite Lax; `getSession()` mencocokkan subject/role dengan user aktif di DB. `requireUser()` menghasilkan 401 tanpa sesi. Banyak API peserta membatasi query ke `auth.user.userId`.
2. `app/api/auth/demo-login/route.js` merupakan jalur demo yang dibatasi development; jangan jadikan bukti autentikasi production.
3. Register belum disertai email verification endpoint/pengiriman email, padahal PRD FR-AUTH-004 mewajibkan verifikasi.
4. `app/api/db-check/route.js` tidak memakai autentikasi dan mengembalikan jumlah tabel/data; pertimbangkan apakah endpoint diagnostik publik ini perlu dibatasi sebelum production.
5. `GET /api/career-paths` dan route video tidak membutuhkan session; ini konsisten untuk konten publik, tetapi video route memakai cache publik.
6. DB memiliki banyak FK yang penjagaannya berada pada aplikasi (`app_guard` 42/90); kontrak database menyatakan tidak semua aturan bisnis ditegakkan oleh DB. Tes `bakatkita-db/tests/db/` bukan pengganti tes API end-to-end.
7. `getSession()` menangkap error DB/validasi dan mengembalikan null; kegagalan koneksi dapat tampak seperti sesi tidak ada. Perilaku ini perlu dibedakan pada observability.

Tidak dilakukan security penetration test, browser test, uji recovery, load test, atau verifikasi production. Nama variabel environment yang diperlukan kode: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `AUTH_SECRET`, serta `DEMO_USER_EMAIL`/`DEMO_USER_PASSWORD` pada demo. Nilai tidak dibaca ke laporan.

## Non-functional dan kesiapan

Saat ini belum ada target performa/availability resmi yang disetujui. Rekomendasi untuk SRS: definisikan target response-time dan concurrency; threat model/RBAC untuk route server; backup/restore MySQL dan retensi; accessibility WCAG dengan metode pengujian; batas file upload dan penyimpanan; privasi/consent serta penghapusan/anonimisasi; kompatibilitas browser; logging tanpa token/password; operasi serverless/pool dan email/object-storage provider. Setiap angka target harus diputuskan pemilik produk, bukan diasumsikan.

PRD readiness: requirement baseline bisa disusun dengan status provisional. SRS belum siap difinalisasi karena PRD belum disetujui, keputusan terbuka OD-01..OD-24, konflik sumber C-01..C-15, konten pembelajaran kosong di DB, dan acceptance test aplikasi belum tersedia/terbukti. Lihat [SRS_READINESS_REPORT.md](SRS_READINESS_REPORT.md) dan [GAP_ANALYSIS.md](GAP_ANALYSIS.md).

## Rekap inventaris

- Modul PRD yang diaudit: 13 modul/tata area (AUTH, FILE, PUB, CD, SA, LRN, MEN, CLS, ACH, CERT, ADM, NOTIF, P2); ringkasan fitur pada matriks mengikuti 48 kelompok fitur.
- Status fitur: dihitung dalam `FEATURE_INVENTORY.md` (48 baris); tidak menggunakan taksiran.
- Tabel aktual: 53 (terverifikasi terhadap server MySQL 8.4.3 dan kontrak).
- File API Route Handler: 19; handler HTTP individual: 21.
- Aktor/role yang teridentifikasi: 4 (USER, MENTOR, ADMIN, visitor/public).
- Tes yang dijalankan: hanya verifikasi schema dan query baca development; tidak ada API/browser/build/lint test pada Phase 1.
- Risiko utama: belum ada konten learning yang memungkinkan alur enrollment sampai belajar; auth lifecycle belum production complete; halaman mentor/admin belum dilindungi/diimplementasikan; PRD/status requirement belum disepakati.

