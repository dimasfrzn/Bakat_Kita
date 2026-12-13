# BakatKita --- Product Requirements Document (PRD)

> **Versi:** 0.2.2-draft\
> **Tanggal pembaruan:** 18 Oktober 2026 (WIB)\
> **Status:** Draft untuk ditinjau pemilik proyek; belum disetujui\
> **Sumber utama:** `prd.pdf` sebagai baseline PRD; dokumen pendukung dan audit traceability digunakan untuk koreksi editorial tanpa mengubah scope atau status requirement.\
> **Catatan:** Dokumen ini tidak mengklaim MVP selesai. Keputusan
> terbuka dari sumber tetap terbuka sampai diputuskan.

## 1. Metadata dokumen

| Item | Nilai |
|---|---|
| Produk | BakatKita, platform pengembangan bakat, skill, dan karier |
| Versi dokumen | 0.2.2-draft (sinkronisasi progres; belum disetujui) |
| Status | Draft untuk ditinjau pemilik proyek; belum disetujui |
| Tanggal | 18 Oktober 2026 (WIB) |
| Sumber utama | `prd.pdf` sebagai baseline; dokumen pendukung dan audit digunakan untuk koreksi editorial. Scope, ID requirement, dan status per requirement dipertahankan. |
| Rilis yang dicakup | MVP (rinci) dan Fase 2 (hanya daftar) |
| Jumlah requirement | 112 FR (MVP) dan 15 NFR; 6 butir Fase 2 tanpa rincian |
| Keputusan terbuka / konflik / gap | 24 OD (14 penghalang), 15 konflik, dan 10 gap skema |
| Tujuan dokumen | Menjadi baseline kebutuhan produk. Bukan pengganti `design.md` atau `plan.md`. |

### 1.1 Cara membaca dan legenda

- **ID stabil.** `FR-<MODUL>-<NNN>` untuk kebutuhan fungsional, `NFR-<KATEGORI>-<NNN>` untuk nonfungsional, `AC-<MODUL>-<NNN>.<k>` untuk acceptance criteria (k = urutan di dalam FR), `OD-nn` keputusan terbuka, `C-nn` konflik sumber, `GAP-nn` gap skema, `KPI-nn`, `R-nn`, `A-nn`, dan `MA-nn`. ID tidak dipakai ulang; requirement yang dibatalkan ditandai dibatalkan, bukan dihapus.
- **Kode sumber** pada kolom Sumber: `REV` dokumen Revisi, `ATR` dokumen Aturan Bisnis dan Lifecycle, `SIT` Sitemap, `REL` dokumen Relasi dan Integritas, `ERD` dokumen ERD, `DDL nnnn` migration, `SEED` migration 0007, `KTR` `schema-contract.json`, `T-REG` register T01 sampai T31, `TASK` instruksi tugas PRD. Tanda § menunjuk bagian dokumen.
- **Status implementasi** dibedakan antara bukti skema, keberadaan kode aplikasi, dan acceptance criteria yang benar-benar diuji. Snapshot audit awal ada di §1.3; progres aplikasi yang tercatat ada di §1.4. Requirement belum diaudit satu per satu terhadap kode terbaru, sehingga keberadaan endpoint atau tabel tidak otomatis berarti requirement selesai. Tingkat bukti per requirement ada di `traceability-audit.md` dan `traceability-audit.csv`; status itu belum dipindahkan ke PRD.
- **GAP-nn** menandai skema yang saat ini belum cukup untuk memenuhi kebutuhan produk. **OD-nn** menandai keputusan yang belum ditetapkan sumber. PRD mencatat gap dan keputusan terbuka, tetapi tidak menutupnya tanpa keputusan pemilik proyek.

### 1.2 Inventaris sumber audit

Inventaris berikut mempertahankan status ketersediaan yang tercatat dalam dokumen sumber. Berkas yang tidak tersedia tidak dianggap telah dibaca, dan konflik sumber tidak diselesaikan secara implisit.

| ID | Sumber | Status menurut audit sumber | Kode |
|---|---|---|---|
| S1 | `BakatKita_Revisi.docx` (prompt awal menyebut nama `BakatKita_Revisi (1).docx`) | Audit baseline v0.1.0 mencatat dokumen Revisi dibaca penuh. Berkasnya ada di unggahan sesi audit lanjutan, tetapi isinya tidak dibaca ulang pada sesi itu; kutipan yang sudah tercantum dipertahankan dan tidak dihitung sebagai verifikasi baru. | REV |
| S2 | `BakatKita_Aturan_Lifecycle.docx` | Dokumen final tidak tersedia; generator lama `rules.js` tersedia dan dibaca sebagai salinan/representasi lama, bukan pengganti dokumen final. | ATR |
| S3 | `BakatKita_ERD.docx` | Ringkasan, tabel perubahan, pencocokan invarian T, dan kesiapan DDL dibaca; diagram gambar tidak dibaca sebagai teks. | ERD |
| S4 | `BakatKita_Relasi_dan_Integritas.docx` | Dibaca penuh menurut audit sumber. | REL |
| S5 | `BakatKita_Sitemap.docx` | Dokumen final tidak tersedia; `sitemap.js` generator lama dibaca sebagai representasi lama, bukan pengganti dokumen final. | SIT |
| S6 | `bakatkita-db.zip`, migration `0001`–`0007` (`db/migrations/`) | DDL dan seed dibaca penuh menurut audit sumber. | DDL / SEED |
| S7 | `db/contract/schema-contract.json`, `tests/integration/register.json`, `tests/db/`, `db/.js`, `scripts/*`, `README.md`, `docs/MIGRATIONS.md`, `package.json` | Kontrak dan register ditinjau; tes disebutkan tetapi tidak dijalankan pada audit sumber awal. | KTR / T-REG |
| S8 | `BakatKita.pdf` (dokumen konsep awal) | Bagian pembuka dan scope dibaca; menurut sumber, kemudian digantikan oleh Revisi. | PDF |
| S9 | `Revisi.docx`, `build.js` | `Revisi.docx` dicatat sebagai keluaran generator lama dan tidak digunakan sebagai sumber independen. | — |
| S10 | `attachment.txt` (instruksi tugas PRD) | Dibaca penuh menurut audit sumber. | TASK |
| S11 | Kode aplikasi dan konfigurasi | Snapshot audit awal menyatakan kode aplikasi belum ditemukan dan repository yang tersedia hanya baseline database. Setelah snapshot tersebut, progres aplikasi tercatat di §1.4. Inventaris ini bukan audit requirement per requirement terhadap kode terbaru. | — |

### 1.3 Kondisi implementasi pada audit dokumen awal

Bagian ini merupakan snapshot historis dari PDF PRD versi 0.1.0
bertanggal 18 Oktober 2026. Pernyataan bahwa kode aplikasi belum
ditemukan bukan status terkini. Status terbaru dicatat pada §1.4; status
yang belum diuji ulang tetap belum terverifikasi.

### 1.4 Kondisi implementasi terbaru berdasarkan progres proyek

**Tanggal pembaruan:** 18 Oktober 2026 (WIB). Status ini melengkapi
snapshot historis §1.3. Status di bawah berdasarkan progres yang
tercatat dalam percakapan proyek; bukan klaim bahwa seluruh MVP selesai.

| Area | Progres yang tercatat | Status dan batasan |
|---|---|---|
| Repository aplikasi | Next.js di `C:\laragon\www\bakatkita`; App Router, React, JavaScript, Tailwind CSS, Node.js Route Handlers. | Foundation tersedia; bukan bukti seluruh UI/FR selesai. |
| Database | Paket `bakatkita-db`, migration 0001–0007, database Laragon/MySQL. | Migration yang sudah diterapkan immutable; perubahan skema hanya melalui migration baru. Tes penuh pada MySQL 8.4.3 tetap perlu bukti terbaru. |
| Seed career path | Tiga path: Web Developer (Frontend), UI/UX Designer, Data Analyst; 16 skill, 16 relasi `path_skills`, tiga profil RIASEC matriks versi 1. | Data inti tersedia; tidak membuktikan seluruh materi, modul, quiz, proyek, rubrik atau bank soal skill assessment tersedia. |
| Career Discovery questions | 36 pernyataan, enam pertanyaan aktif untuk setiap dimensi R, I, A, S, E, C. | Seed tersedia. Instrumen belum dinyatakan tervalidasi secara psikometrik. |
| DB helper | `lib/db/connection.js` memakai pool `mysql2`; `lib/db/query.js` menyediakan helper query server-only. | Fondasi akses DB tersedia; pengujian integrasi menyeluruh tetap diperlukan. |
| API career paths | `GET /api/career-paths`. | Endpoint tersedia; jangan menganggap seluruh acceptance criteria sudah diuji. |
| API pertanyaan | `GET /api/career-discovery/questions`; hasil pengujian tercatat sukses, 36 total dan enam per dimensi. | Terverifikasi dalam hasil yang tercatat. |
| API attempt | `POST /api/career-discovery/attempts`; memerlukan sesi aktif, melanjutkan attempt berjalan atau membuat attempt dan 36 baris jawaban. | Kode tersedia dan lint/build dilaporkan lulus; belum membuktikan alur end-to-end. |
| API jawaban | `app/api/career-discovery/attempts/[attemptId]/answers/route.js` dibuat untuk menyimpan jawaban batch skala 1–5, memvalidasi kepemilikan, status, pertanyaan aktif, dan duplikasi. | Hasil lint terakhir belum dikonfirmasi; jangan tandai selesai sebelum lint dan tes endpoint lulus. |
| Fondasi autentikasi | `bcryptjs`, `jose`, `zod`; helper session JWT cookie, lookup user aktif, schema validasi dan `requireUser`. | Fondasi tersedia; login/logout dan seluruh alur harus diuji. Error database jangan diperlakukan sebagai sesi anonim. |
| API registrasi | `POST /api/auth/register` memvalidasi input, hash password bcrypt, mencatat profil dan consent, menyimpan hash token verifikasi dalam transaksi. | Lint/build dilaporkan lulus. Email verifikasi belum dikirim dan endpoint verifikasi belum tersedia; akun `UNVERIFIED` belum bisa menyelesaikan alur registrasi. |
| Email transaksional | Integrasi Resend sengaja ditunda. | Verifikasi email dan reset password via email belum berfungsi. Ini dependency yang belum selesai, bukan fitur siap produksi. |
| Build | `npm run build` sebelumnya berhasil setelah `export const runtime = "nodejs"` dihapus karena konflik dengan `cacheComponents`. | Jangan menambahkan konfigurasi runtime route-level itu kembali tanpa menyelesaikan konflik. Build ulang setelah perubahan berikutnya. |
| UI | Halaman login/register masih placeholder pada snapshot terakhir yang tercatat. | Belum ada bukti UI final untuk seluruh sitemap dan role. |
| Scoring Career Discovery | Enam jawaban per dimensi, skala 1–5; jumlah 6–30; normalisasi `u=(sum-6)/24`; hitung setelah 36 jawaban lengkap; Pearson terhadap profil path; fit `(r+1)/2*100`; top 3. Profil datar tidak menghasilkan rekomendasi. | Ini aturan spesifikasi. Endpoint perhitungan/penyimpanan hasil dan tes end-to-end belum terbukti tersedia. |

#### Batasan pelaporan progres

-   **Tersedia** berarti file, seed, atau endpoint tercatat telah
    dibuat; bukan otomatis memenuhi acceptance criteria.
-   **Terverifikasi** hanya digunakan jika ada hasil pengujian konkret
    yang tercatat.
-   **Belum tersedia** berarti belum ada bukti implementasi dalam
    progres yang diketahui.
-   **Belum dikonfirmasi** berarti kode ada tetapi hasil lint/build/tes
    terakhir belum tersedia.
-   Migration 0001--0007 yang telah diterapkan tidak diubah atau
    dihapus. Perubahan skema yang disetujui harus memakai migration
    baru, memperbarui schema contract, dan menambah tes.
-   Target MySQL 8.4.x dan scope MVP/Fase 2 tetap seperti sumber.

## 2. Ringkasan eksekutif

BakatKita adalah platform digital yang membantu pengguna mengenali
potensi dan arah karier, mengetahui skill yang sudah dimiliki dan yang
masih kurang, lalu belajar lewat proyek sampai memperoleh bukti
kemampuan berupa proyek yang di-review mentor, achievement, dan
e-certificate (REV, pembuka dan §3). Platform menggabungkan career
discovery, skill assessment, learning roadmap, project-based learning,
mentor review, achievement, e-certificate, dan informasi bootcamp.

MVP mencakup alur inti dari registrasi sampai sertifikat dengan tiga
career path (Web Developer (Frontend), UI/UX Designer, Data Analyst),
peran Peserta, Mentor, dan Admin, serta 51 tabel domain A sampai F.
Portfolio, bootcamp, dan analytics adalah Fase 2 (REV §5.1).

Posisi proyek saat ini: fondasi aplikasi Next.js, helper database, sejumlah API, seed Career Discovery, serta fondasi autentikasi sudah tercatat dibuat. Ini belum membuktikan MVP selesai atau seluruh acceptance criteria terpenuhi. Registrasi masih belum end-to-end karena email verifikasi belum dikirim dan endpoint verifikasi belum tersedia; halaman login/register masih placeholder pada snapshot terakhir. Keputusan terbuka dan konflik sumber tetap berlaku, termasuk jumlah modul (15 atau 16), penyedia infrastruktur, dan aturan final.

## 3. Latar belakang, masalah, dan tujuan produk

### 3.1 Masalah (REV §1)

- Banyak pelajar, mahasiswa, fresh graduate, dan pencari kerja pemula belum tahu arah karier yang sesuai minat dan potensinya, dan mengikuti kursus tanpa tujuan yang jelas.
- Pengguna sulit mengetahui kemampuan yang sudah dan belum dikuasai; sumber belajar, mentor, kursus, dan portofolio tersebar di platform berbeda.
- Sertifikat saja tidak cukup menunjukkan kemampuan praktis tanpa proyek.

### 3.2 Tujuan produk (REV §1, §3, kesimpulan)

BakatKita menjawab tiga kebutuhan: mengetahui arah karier, mengetahui skill yang masih kurang, dan mengetahui cara mengembangkannya sampai menghasilkan bukti kemampuan. Alurnya: mengenali potensi, menentukan career path, menganalisis skill gap, belajar, mengerjakan proyek, review mentor, sertifikat, lalu portofolio (portofolio adalah Fase 2). Kontribusi terhadap SDG 4 (Quality Education), dengan SDG 8 sebagai dampak pendukung (REV §6).

### 3.3 Nilai bagi pengelola (REV §4)

Meningkatkan engagement, membuka sumber pendapatan lewat bootcamp berbayar (Fase 2), membangun ekosistem mentor, menyatukan layanan dalam satu platform, mendukung perbaikan berbasis data, dan membangun kredibilitas lewat sertifikat yang dapat diverifikasi. Fitur inti gratis; bootcamp berbayar; MVP tidak memproses pembayaran (REV §4.1).

## 4. Target pengguna dan peran

| Segmen / pihak | Kebutuhan (REV §2) | Peran di sistem |
|---|---|---|
| Pelajar dan mahasiswa | Mengenali potensi, menentukan arah karier, membangun skill | USER (peserta) |
| Fresh graduate dan pencari kerja pemula | Meningkatkan skill relevan dan memiliki bukti kemampuan | USER (peserta) |
| Career switcher | Jalur belajar terarah untuk berpindah bidang | USER (peserta) |
| Mentor | Menyediakan pembelajaran dan arahan: membuat kelas, materi, quiz, proyek, rubrik; menilai proyek | MENTOR (harus VERIFIED) |
| Administrator | Mengelola user, career path, skill, modul, mentor, sertifikat; Fase 2: bootcamp dan analytics | ADMIN (dibuat manual) |
| Pengunjung publik | Memeriksa keaslian sertifikat tanpa login | Tanpa akun |

Skema hanya mengenal tiga role (`users.role` = USER, MENTOR, ADMIN). Ketiga segmen peserta tidak punya role atau atribut berbeda (DDL 0001). Hak akses area: `/app` peserta dengan email terverifikasi; `/mentor` mentor terverifikasi (mentor menunggu verifikasi hanya Profil dan Pengaturan); `/admin` admin; admin dibuat manual (SIT, aturan akses).

## 5. Tujuan dan indikator keberhasilan

Target adalah usulan awal REV §10 dan ditetapkan ulang setelah ada baseline uji coba. Belum ada baseline.

| ID | Metrik | Definisi | Target awal | Sumber data di skema |
|---|---|---|---|---|
| KPI-01 | Assessment completion | Persen pengguna terdaftar yang menyelesaikan Career Discovery dan Skill Assessment | >= 60% | discovery_attempts.status, skill_assessment_attempts.status, users |
| KPI-02 | Roadmap activation | Persen pengguna yang memulai modul pertama | >= 50% | module_progress.started_at |
| KPI-03 | Module completion | Persen modul yang dimulai lalu diselesaikan | >= 35% | module_progress.status, completed_at |
| KPI-04 | Project approval | Persen proyek Approved dalam maksimal 2 revisi | >= 60% | submissions.attempt_no, reviews.verdict |
| KPI-05 | Waktu review mentor | Rata-rata dari submission sampai keputusan | <= 3 hari kerja | submissions.submitted_at, reviews.reviewed_at |
| KPI-06 | Sertifikat terbit | Jumlah e-certificate terbit pada masa uji coba | >= 20 | certificates.status, issued_at |
| KPI-07 | Retensi 30 hari | Pengguna kembali dalam 30 hari setelah registrasi | >= 25% | users.last_login_at (lihat GAP-10) |
| KPI-08 | Kepuasan pengguna | Rata-rata rating survei (1 sampai 5) | >= 4,0 | satisfaction_surveys.rating |
| KPI-09 | Okupansi bootcamp (Fase 2) | Kuota terisi dibanding tersedia | >= 70% | tabel Fase 2 (belum dirinci) |

KPI-07 punya keterbatasan data (GAP-10). KPI-09 bergantung pada Fase 2.

## 6. Ruang lingkup MVP

### 6.1 Fitur MVP (REV §5.1)

| Fitur | Isi | Modul PRD | Jumlah FR |
|---|---|---|---|
| Foundation | Registrasi, login, profil, role user/mentor/admin | AUTH, FILE, PUB | 18 |
| Career Discovery | Assessment minat, rekomendasi career path, informasi skill | CD | 14 |
| Skill Analysis | Skill assessment dan skill gap | SA | 10 |
| Learning | Roadmap, modul, materi, quiz, proyek | LRN, CLS | 25 |
| Mentoring | Submission, review, feedback, approval | MEN | 17 |
| Achievement dan Sertifikat | Badge, e-certificate PDF, halaman verifikasi, tombol LinkedIn | ACH, CERT | 16 |
| Admin dasar | CRUD user, career path, skill, modul, verifikasi mentor, kelola sertifikat | ADM, CLS (moderasi) | 19 |
| Pendukung lintas fitur | Notifikasi dalam aplikasi dan email transaksional (REV §9) | NOTIF | 2 |

### 6.2 Batas konten MVP (REV §8)

- Tiga career path dengan konten lengkap, bukan banyak path setengah jadi.
- Jumlah modul: **OD-01** (15 menurut REV §8, 16 menurut ATR §3 dengan satu modul satu skill: Web Developer 6, UI/UX 5, Data Analyst 5).
- Konten minimum: tiap modul 3 sampai 4 materi, 1 quiz (minimal 10 soal aktif, T18), 1 project dengan rubrik; bank soal assessment minimal 8 soal per skill (T19); 36 pernyataan Career Discovery; matriks RIASEC tiga path. Seluruhnya belum ada di repository (GAP-08).
- Ukuran halaman: Sitemap lama mencatat 61 halaman, 54 MVP dan 7 Fase 2 (hitungan dari `sitemap.js`; REL §8 mencocokkan 54 halaman MVP ke tabel).

## 7. Fitur di luar MVP dan fase lanjutan

### 7.1 Fase 2 (belum dirinci, tidak diberi acceptance criteria)

| ID | Butir | Sumber | Status |
|---|---|---|---|
| P2-PORT-001 | Portfolio builder dan profil publik (/app/portfolio, /u/[username]) | REV §5.1 Portfolio, §11 Tahap 9; SIT | Belum dirinci. Tabel portfolios dan portfolio_items disebut di SIT, tidak ada di skema. |
| P2-BC-001 | Bootcamp: daftar, detail, jadwal, kuota, harga, mentor (/bootcamp, /bootcamp/[slug]) | REV §3.2 Flow Bootcamp, §5.1; SIT | Belum dirinci. Tabel bootcamps disebut di SIT. |
| P2-BC-002 | Pendaftaran bootcamp dengan pemeriksaan kuota, program peserta (/app/bootcamp), tanya mentor (/mentor/questions) | REV §3.2; SIT | Belum dirinci. Tabel bootcamp_enrollments dan mentor_questions disebut di SIT. |
| P2-BC-003 | Pembayaran bootcamp: konfirmasi manual atau sandbox Midtrans atau Xendit (/admin/bootcamps, /admin/payments) | REV §3.2, §4.1, §9; SIT | Belum dirinci. Tabel payments disebut di SIT. Gateway live di luar scope. |
| P2-ANL-001 | Analytics admin: penggunaan, completion, skill gap, sertifikat | REV §5.1, §11 Tahap 11; SIT | Belum dirinci. Sumber data KPI sebagian sudah ada di skema MVP (REL §8). |
| P2-MENT-001 | Co-mentor pada kelas | ATR §3 (R3 tabel "Co-mentor di Fase 2") | Hanya disebut sebagai catatan; tidak ada di REV. |

Tidak ada Domain G atau modul tambahan lain yang disebut di sumber manapun. Delapan tabel Fase 2 belum dirinci (REL §1, §9; OD-22).

### 7.2 Di luar scope produk

- Rekrutmen kerja langsung oleh perusahaan dan jaminan pekerjaan (REV §5).
- Diagnosis psikologis atau penentuan bakat klinis/profesional (REV §5, §7.1).
- Pengganti konselor karier profesional (REV §5).
- Pengelolaan hubungan kerja atau pembayaran gaji; job portal kompleks sebagai fungsi utama (REV §5).
- Integrasi otomatis penuh ke platform eksternal tanpa persetujuan pengguna (REV §5).
- Sertifikasi profesi resmi pemerintah atau lembaga sertifikasi (REV §5).
- Pembelajaran tatap muka sebagai fitur wajib dan sistem video conference sebagai fitur inti; live session memakai tautan Zoom atau Meet eksternal (REV §5).
- Payment gateway live; pembayaran tidak diproses di MVP (REV §4.1, §5).
- Kalender hari libur nasional untuk perhitungan SLA (tidak disebut di sumber; lihat OD-10).

## 8. Daftar modul dan batas tanggung jawab

Modul adalah pengelompokan PRD berdasarkan fitur REV §5.1 dan area Sitemap; domain data (A sampai F) mengikuti DDL.

| Modul | Nama | Domain data | Tanggung jawab | Batas | Jumlah FR |
|---|---|---|---|---|---|
| AUTH | Akun, Autentikasi, dan Profil | A | Registrasi, verifikasi email, login (email dan Google), reset password, RBAC, profil, pengaturan akun, penghapusan akun. | Tidak: konten belajar, penilaian, sertifikat. | 13 |
| FILE | File dan Unggahan | A | Metadata dan validasi file (avatar, materi, pengiriman), batas 10 MB, unggah langsung ke object storage. | Tidak: pemilihan penyedia storage (OD-16). | 2 |
| PUB | Halaman Publik | - | Landing, privasi, syarat, halaman error. | Verifikasi sertifikat ada di CERT. | 3 |
| CD | Career Discovery | B, C | Instrumen RIASEC 36 pernyataan, skor, korelasi Pearson, rekomendasi, katalog path, riwayat. | Tidak: skill assessment, roadmap. | 14 |
| SA | Skill Assessment dan Skill Gap | B, C | Pemetaan skill-path, bank soal, assessment, level, gap, prioritas. | Tidak: penyusunan roadmap (LRN). | 10 |
| LRN | Enrollment, Roadmap, dan Pembelajaran | C, D, E | Enrollment, roadmap, status modul, materi, quiz, penyelesaian enrollment, dashboard, survei. | Tidak: authoring konten (CLS), review project (MEN). | 16 |
| MEN | Submission dan Mentor Review | E | Pengiriman project, penugasan, rubrik, review, revisi, SLA, koreksi. | Tidak: penerbitan sertifikat (CERT). | 17 |
| CLS | Kelas dan Konten Mentor | D | Kelas, modul, materi, quiz, project, rubrik, moderasi, versi konten. | Tidak: pengerjaan peserta. | 9 |
| ACH | Achievement | F | Delapan badge berbasis event, pencabutan dan pemulihan oleh admin. | Tidak: sertifikat. | 7 |
| CERT | Sertifikat dan Verifikasi | F | Penerbitan, PDF, QR, LinkedIn, pencabutan, penerbitan ulang, verifikasi publik. | Tidak: badge. | 9 |
| ADM | Admin: Master Data, Pengguna, Pengaturan | A, B | Dashboard, pengguna dan mentor, master data, pengaturan sistem, audit log. | Tidak: analytics lengkap (Fase 2). | 10 |
| NOTIF | Notifikasi | A | Notifikasi dalam aplikasi dan email transaksional. | Tidak: preferensi notifikasi (GAP-03). | 2 |

Domain data: A akun dan sistem (11 tabel), B karier dan skill (8), C perjalanan peserta (9), D kelas dan konten (10), E progres dan review (9), F pencapaian dan sertifikat (4). Total 51 (KTR).

## 9. Kebutuhan fungsional per modul

Setiap requirement punya acceptance criteria di bagian 14 (ID `AC-...`). Status implementasi: §1.3 adalah snapshot historis; progres terbaru ada di §1.4. Requirement belum dipetakan ulang satu per satu terhadap implementasi.

### 9.1 AUTH: Akun, Autentikasi, dan Profil

#### FR-AUTH-001: Registrasi peserta

Calon peserta mendaftar dengan email dan password. Sistem membuat users (role USER, status UNVERIFIED), profiles, dua consents (TERMS dan PRIVACY_POLICY untuk versi dokumen aktif), dan satu auth_tokens bertipe VERIFY_EMAIL dalam satu transaksi.

- Sumber: SIT Register; REV §9 Privasi; REL T01, T31
- Tabel: `users`, `profiles`, `consents`, `auth_tokens`
- Invarian: T01, T31
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-06

#### FR-AUTH-002: Registrasi mentor

Calon mentor mendaftar dengan data FR-AUTH-001 ditambah profil mentor (keahlian, pengalaman/bio, tautan portofolio atau LinkedIn). Sistem membuat users role MENTOR dan mentor_profiles dengan verification_status PENDING.

- Sumber: REV §3.2 Flow Mentor langkah 1; SIT Register; REL T01
- Tabel: `users`, `mentor_profiles`
- Invarian: T01
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-03

#### FR-AUTH-003: Akun admin tidak lewat form registrasi

Akun ADMIN hanya dibuat manual oleh pengelola sistem. Form dan API registrasi menolak role ADMIN.

- Sumber: SIT Aturan akses Admin (/admin)
- Tabel: `users`
- Invarian: T01
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-AUTH-004: Verifikasi email

Pengguna memverifikasi email lewat tautan bertoken. Token hanya disimpan sebagai hash (auth_tokens.token_hash), sekali pakai (used_at), dan punya batas waktu (expires_at). Verifikasi sukses mengubah users.status UNVERIFIED menjadi ACTIVE dan mengisi email_verified_at.

- Sumber: SIT Verifikasi Email; ATR §2.2 Akun peserta; DDL 0001 auth_tokens; REL T31
- Tabel: `auth_tokens`, `users`, `status_history`
- Invarian: T31
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-06

#### FR-AUTH-005: Kirim ulang tautan verifikasi

Pengguna berstatus UNVERIFIED dapat meminta tautan verifikasi baru. Tautan lama yang belum dipakai tidak lagi berlaku.

- Sumber: SIT Verifikasi Email ("kirim ulang tautan")
- Tabel: `auth_tokens`, `users`
- Invarian: T31
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-06

#### FR-AUTH-006: Login email dan password

Pengguna masuk dengan email dan password. Login sukses memperbarui users.last_login_at dan mengarahkan ke beranda role (/app, /mentor, /admin). Akun SUSPENDED dan DELETED tidak dapat login.

- Sumber: SIT Login dan Aturan akses; ATR §2.2; REL T31
- Tabel: `users`
- Invarian: T31
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-AUTH-007: Login Google

Pengguna dapat masuk dengan Google lewat Auth.js. Identitas disimpan di oauth_accounts (UNIQUE provider + provider_account_id, dan user_id + provider).

- Sumber: REV §9 Autentikasi dan role; SIT Login; DDL 0001 oauth_accounts
- Tabel: `oauth_accounts`, `users`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-07, OD-16

#### FR-AUTH-008: Lupa dan reset password

Pengguna meminta tautan reset ke email, lalu mengatur password baru. Token bertipe RESET_PASSWORD, sekali pakai, berbatas waktu, disimpan sebagai hash.

- Sumber: SIT Lupa Password; DDL 0001 auth_tokens; REL T31
- Tabel: `auth_tokens`, `users`
- Invarian: T31
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-06

#### FR-AUTH-009: Otorisasi berbasis role di server

Setiap rute dan aksi server memeriksa role dan status akun dari database. /app hanya untuk USER terverifikasi email, /mentor hanya untuk MENTOR, /admin hanya untuk ADMIN; role lain mendapat 403. Mentor yang belum VERIFIED hanya dapat membuka Profil dan Pengaturan mentor.

- Sumber: SIT Aturan akses; REV §9; REL T01, T02; ERD §2 perubahan 2
- Tabel: `users`, `mentor_profiles`
- Invarian: T01, T02
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-03

#### FR-AUTH-010: Profil pengguna

Pengguna melihat dan mengubah profil: nama lengkap, headline, bio, tautan LinkedIn, tautan GitHub, dan foto (avatar).

- Sumber: SIT Profil (/app/profile); DDL 0001 profiles; REL T04
- Tabel: `profiles`, `files`
- Invarian: T04
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-AUTH-011: Profil dan status verifikasi mentor

Mentor mengelola profil keahlian dan tautan portofolio, serta melihat status verifikasi (PENDING, VERIFIED, REJECTED) beserta catatan admin.

- Sumber: SIT Mentor Profil & Status Verifikasi; ATR §2.2 Akun mentor; DDL 0001 mentor_profiles
- Tabel: `mentor_profiles`, `profiles`, `status_history`
- Invarian: T02
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-03

#### FR-AUTH-012: Pengaturan akun

Pengguna dapat mengubah password. Pengaturan peserta juga memuat preferensi notifikasi email serta ekspor atau hapus data akun.

- Sumber: SIT Pengaturan (/app/settings, /mentor/settings, /admin/account)
- Tabel: `users`, `notifications`, `consents`
- Fase: MVP
- Status: Skema belum cukup (GAP-03); aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-24

#### FR-AUTH-013: Penghapusan akun (anonimisasi)

Pengguna dapat menghapus akun. Data pribadi dianonimkan secara konsisten: email, profil, holder_name sertifikat, komentar survei, dan file. Baris tetap ada dan users.status menjadi DELETED dengan deleted_at terisi.

- Sumber: REV §3.3 Pengguna menghapus akun; ATR §2.2, §7 Akun dihapus; REL T24
- Tabel: `users`, `profiles`, `certificates`, `satisfaction_surveys`, `files`, `status_history`
- Invarian: T24
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-15

### 9.2 FILE: File dan Unggahan

#### FR-FILE-001: Unggahan file langsung ke object storage

File diunggah langsung dari browser ke object storage, tidak lewat fungsi server, dengan ukuran maksimal 10 MB (system_settings upload.max_mb). Tipe yang diterima: PDF, ZIP, dan gambar. Tipe dan ukuran divalidasi sebelum dan sesudah unggah. Metadata disimpan di files.

- Sumber: REV §9 Upload proyek; ERD §2 perubahan 3; SEED upload.max_mb; REL T04
- Tabel: `files`, `system_settings`
- Invarian: T04
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-16

#### FR-FILE-002: Kepemilikan dan tujuan file

files.purpose (AVATAR, MATERIAL, SUBMISSION) harus sesuai pemakaiannya dan files.uploaded_by harus pemilik data yang memakainya.

- Sumber: REL T04; DDL 0001 files
- Tabel: `files`, `profiles`, `materials`, `submissions`
- Invarian: T04
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

### 9.3 PUB: Halaman Publik

#### FR-PUB-001: Landing page

Halaman beranda publik (/) memuat pengenalan platform, ringkasan alur belajar, tombol daftar dan login, dan tautan ke verifikasi sertifikat.

- Sumber: SIT Landing
- Tabel: `system_settings`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-PUB-002: Kebijakan privasi dan syarat dan ketentuan

Halaman /privacy dan /terms menampilkan dokumen yang menjadi dasar persetujuan pengguna. Versi dokumen aktif yang ditampilkan sama dengan versi yang dicatat di consents saat registrasi.

- Sumber: SIT Kebijakan Privasi, Syarat dan Ketentuan; REV §9 Privasi data
- Tabel: `consents`, `system_settings`
- Invarian: T31
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-19

#### FR-PUB-003: Halaman error 403 dan 404

Akses ditolak karena role tidak sesuai menampilkan 403; halaman tidak ada menampilkan 404.

- Sumber: SIT Halaman Error
- Fase: MVP
- Status: Aplikasi: tidak ada bukti

### 9.4 CD: Career Discovery

#### FR-CD-001: Instrumen 36 pernyataan RIASEC

Instrumen terdiri atas 36 pernyataan aktif, tepat 6 pernyataan untuk tiap dimensi R, I, A, S, E, C. Sesi tidak dibuat bila jumlah pernyataan aktif bukan 36 atau tidak 6 per dimensi.

- Sumber: REV §7.1; ATR §5.1; REL T16, T19; DDL 0002 discovery_questions
- Tabel: `discovery_questions`
- Invarian: T16, T19
- Fase: MVP
- Status: Skema belum cukup (GAP-08); aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CD-002: Memulai dan melanjutkan attempt discovery

Memulai Career Discovery membuat satu discovery_attempts berstatus IN_PROGRESS dan 36 baris discovery_answers (value NULL) dalam satu transaksi. Memuat ulang halaman tidak menarik ulang atau mengacak pernyataan. Satu pengguna hanya punya satu attempt IN_PROGRESS.

- Sumber: ATR §2.2 Career Discovery; SIT Career Discovery ("progress tersimpan"); REL T16
- Tabel: `discovery_attempts`, `discovery_answers`
- Invarian: T16
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CD-003: Jawaban skala 1 sampai 5

Setiap pernyataan dijawab dengan skala setuju 1 sampai 5.

- Sumber: REV §7.1; DDL 0004 chk_discovery_answers_1
- Tabel: `discovery_answers`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CD-004: Skor dimensi

Skor tiap dimensi adalah jumlah enam jawaban pada dimensi itu (rentang 6 sampai 30) dan disimpan di discovery_attempts.score_r, score_i, score_a, score_s, score_e, score_c. Perhitungan hanya dilakukan setelah ke-36 pernyataan terjawab.

- Sumber: REV §7.1; ATR §5.1; REL T28
- Tabel: `discovery_attempts`, `discovery_answers`
- Invarian: T28
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CD-005: Normalisasi dan kecocokan Pearson

Skor pengguna dinormalisasi u = (skor - 6) / 24. Profil path dinormalisasi p = bobot / 5 (bobot 0 sampai 5). Kecocokan = (r + 1) / 2 x 100, dengan r korelasi Pearson antara vektor u dan p pada enam dimensi.

- Sumber: ATR §5.1 sampai §5.4; TASK §4; DDL 0002 path_riasec_profiles
- Tabel: `path_riasec_profiles`, `discovery_attempts`
- Invarian: T19
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CD-006: Penyimpanan rekomendasi teratas

Hasil menampilkan maksimal 3 career path teratas. Tiap rekomendasi menyimpan rank_no (1 sampai 3), correlation, match_percent, dan profile_version matriks yang dipakai. Tampilan membulatkan persentase ke bilangan bulat.

- Sumber: ATR §5.3; REV §7.1; DDL 0004 discovery_recommendations
- Tabel: `discovery_recommendations`, `path_riasec_profiles`, `career_paths`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-08

#### FR-CD-007: Profil datar tidak menghasilkan rekomendasi

Jika semua dimensi skor pengguna bernilai sama, korelasi tidak terdefinisi: sistem tidak membuat baris rekomendasi, menjelaskan alasannya, dan menyarankan menjelajahi path secara manual atau mengulang. Profil path yang datar tidak boleh disimpan.

- Sumber: ATR §5.5; TASK §4; REL T19
- Tabel: `discovery_recommendations`, `path_riasec_profiles`
- Invarian: T19
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CD-008: Versi matriks profil path

Perubahan matriks RIASEC sebuah path membuat versi baru di path_riasec_profiles; hanya satu versi is_current per path. Rekomendasi lama tetap menunjuk versi lamanya.

- Sumber: ATR §5.5 Versi matriks; REL §6.1; DDL 0002
- Tabel: `path_riasec_profiles`, `discovery_recommendations`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CD-009: Ulang discovery dan hasil aktif

Pengguna boleh mengulang. Hasil lama disimpan sebagai riwayat dan rekomendasi memakai attempt COMPLETED terbaru.

- Sumber: REV §3.3 Ulang Career Discovery; ATR §5.5
- Tabel: `discovery_attempts`, `discovery_recommendations`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CD-010: Disclaimer instrumen

Halaman instrumen dan hasil menampilkan bahwa hasil adalah panduan minat, bukan diagnosis psikologis atau penentuan bakat profesional. Produk tidak menyebut instrumen sebagai tes psikologis tervalidasi.

- Sumber: REV §7.1 Disclaimer, §5 Tidak termasuk; ATR §5.5; TASK §4
- Fase: MVP
- Status: Aplikasi: tidak ada bukti

#### FR-CD-011: Rekomendasi bersifat saran

Pengguna tetap boleh memilih career path mana pun, termasuk yang tidak direkomendasikan.

- Sumber: REV §7.1 Kebebasan memilih; SIT Rekomendasi Career Path
- Tabel: `enrollments`, `career_paths`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CD-012: Katalog dan detail career path

Pengguna melihat katalog career path aktif, detail skill dan modulnya, dan dapat memilih atau mengganti path (membuat enrollment, FR-LRN-001 dan FR-LRN-002).

- Sumber: SIT Career Path (/app/career/paths, /app/career/paths/[slug])
- Tabel: `career_paths`, `path_skills`, `skills`, `classes`, `modules`, `skill_prerequisites`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CD-013: Tiga career path MVP

MVP memuat tepat tiga career path aktif: Web Developer (Frontend), UI/UX Designer, dan Data Analyst, masing-masing dengan profil RIASEC versi awal.

- Sumber: REV §8; ATR §5.2; TASK §4
- Tabel: `career_paths`, `path_riasec_profiles`
- Fase: MVP
- Status: Skema belum cukup (GAP-08); aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-14

#### FR-CD-014: Riwayat journey

Pengguna melihat riwayat hasil Career Discovery, skill assessment, dan perpindahan career path.

- Sumber: SIT Riwayat Journey (/app/career/history); REL §8
- Tabel: `discovery_attempts`, `skill_assessment_attempts`, `enrollments`, `status_history`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

### 9.5 SA: Skill Assessment dan Skill Gap

#### FR-SA-001: Pemetaan skill ke career path

Admin menetapkan skill tiap path beserta jenis (CORE atau SUPPORT, label Inti dan Pendukung), level target (0 sampai 3), dan bobot. Default: CORE target 2 bobot 2, SUPPORT target 1 bobot 1. Skill dalam satu path unik.

- Sumber: REV §7.2; ATR §4.1; DDL 0002 path_skills; SIT Skill Mapping
- Tabel: `path_skills`, `skills`, `career_paths`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-SA-002: Prasyarat skill tanpa siklus

Prasyarat skill hanya antarskill dalam path yang sama dan graf prasyarat tidak boleh siklik. Prasyarat siklik ditolak saat disimpan.

- Sumber: ATR §4.1; REL T20; DDL 0002 skill_prerequisites
- Tabel: `skill_prerequisites`, `path_skills`
- Invarian: T20
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-SA-003: Bank soal skill assessment

Tiap skill memiliki minimal 8 soal pilihan ganda aktif dengan tepat satu opsi benar per soal.

- Sumber: REV §7.2 Bank soal; SIT Skill Assessment Question Bank; REL T19; DDL 0002
- Tabel: `skill_questions`, `skill_question_options`
- Invarian: T19
- Fase: MVP
- Status: Skema belum cukup (GAP-08); aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-SA-004: Memulai skill assessment dengan snapshot soal

Memulai assessment untuk sebuah career path membuat skill_assessment_attempts (IN_PROGRESS) dan semua baris skill_assessment_answers dalam satu transaksi. Soal tiap skill dipilih acak dari bank sejumlah questions_per_skill dan tidak diacak ulang saat halaman dimuat ulang. Satu pengguna hanya punya satu attempt IN_PROGRESS per path.

- Sumber: REV §7.2; REL T16; DDL 0004 skill_assessment_attempts
- Tabel: `skill_assessment_attempts`, `skill_assessment_answers`, `skill_questions`
- Invarian: T16
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-05

#### FR-SA-005: Jawaban dan penyelesaian assessment

Opsi yang dipilih harus milik soal yang sama. Menyelesaikan attempt mengunci baris, memeriksa status IN_PROGRESS dan tidak ada jawaban kosong, menghitung skor, menyimpan hasil, lalu mengubah status. Menyimpan jawaban setelah COMPLETED ditolak.

- Sumber: REL T28; DDL 0004 skill_assessment_answers, skill_assessment_results
- Tabel: `skill_assessment_answers`, `skill_assessment_results`, `skill_assessment_attempts`
- Invarian: T28
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-SA-006: Skor skill menjadi level

Skor assessment per skill (0 sampai 100, persentase benar) dikonversi: 0-24 level 0, 25-49 level 1, 50-74 level 2, 75-100 level 3. Level disimpan di skill_assessment_results.level.

- Sumber: REV §7.2 tabel level; DDL 0004
- Tabel: `skill_assessment_results`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-09

#### FR-SA-007: Assessment boleh dilewati

Pengguna boleh melewati skill assessment. Semua skill dianggap level 0, roadmap berisi semua modul sesuai urutan prasyarat, dan roadmaps.assessment_attempt_id bernilai NULL.

- Sumber: ATR §4.4 Assessment dilewati, §9 keputusan 6; DDL 0004 roadmaps
- Tabel: `roadmaps`, `roadmap_items`
- Invarian: T06
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-SA-008: Ulang assessment dengan jeda

Pengguna boleh mengulang assessment untuk path yang sama setelah jeda assessment.retake_cooldown_days (default 7 hari). Roadmap dihitung ulang tanpa menghapus progress.

- Sumber: REV §3.3; ATR §4.4; SEED assessment.retake_cooldown_days
- Tabel: `skill_assessment_attempts`, `roadmaps`, `module_progress`, `system_settings`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-10

#### FR-SA-009: Skill gap dan prioritas

Level efektif skill adalah level assessment; bila modul skill itu sudah COMPLETED (di path mana pun) levelnya dianggap minimal sama dengan target. Gap = max(target - level efektif, 0). Prioritas = gap x bobot skill. Nilai gap dan priority disimpan sebagai snapshot di roadmap_items.

- Sumber: REV §7.2; ATR §4.2 langkah 1-3, §4.3; DDL 0004 roadmap_items
- Tabel: `roadmap_items`, `skill_assessment_results`, `path_skills`, `module_progress`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-SA-010: Halaman skill gap

Halaman Skill Gap membandingkan level pengguna dengan level target tiap skill dan menampilkan urutan prioritas belajar.

- Sumber: SIT Skill Gap (/app/career/gap)
- Tabel: `skill_assessment_results`, `path_skills`, `skill_prerequisites`, `roadmaps`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

### 9.6 LRN: Enrollment, Roadmap, dan Pembelajaran

#### FR-LRN-001: Enrollment ke career path

Memilih career path membuat enrollments berstatus ACTIVE pada kelas PUBLISHED path itu. Hanya akun role USER yang dapat mendaftar. Satu pengguna hanya punya satu enrollment ACTIVE.

- Sumber: REV §5.1 Learning; ATR §2.2 Enrollment, §3; REL T05, T29
- Tabel: `enrollments`, `classes`, `users`
- Invarian: T05, T29
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-002: Ganti career path

Mengganti path mengarsipkan enrollment lama (ARCHIVED) dan mengaktifkan yang baru dalam satu transaksi. Progress dan sertifikat path lama tetap tersimpan. Enrollment ARCHIVED dapat diaktifkan kembali (baris enrollment yang sama, karena UNIQUE user_id + class_id).

- Sumber: REV §3.3 Ganti career path; ATR §2.2 Enrollment, §4.4; REL T29
- Tabel: `enrollments`, `module_progress`, `status_history`
- Invarian: T29
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-003: Pembuatan roadmap

Roadmap dibuat untuk enrollment ACTIVE dari hasil assessment COMPLETED milik pengguna yang sama untuk path yang sama, atau tanpa assessment (FR-SA-007). Satu enrollment hanya punya satu roadmap ACTIVE. Roadmap berisi semua modul aktif kelas dan module_progress dibuat untuk setiap item.

- Sumber: ATR §2.2 Roadmap, §4.2; REL T06, T07; DDL 0004
- Tabel: `roadmaps`, `roadmap_items`, `module_progress`, `skill_assessment_attempts`
- Invarian: T06, T07
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-004: Urutan roadmap

Urutan roadmap: ulangi sampai semua modul tertempatkan; himpunan siap adalah modul yang semua prasyarat skill-nya terpenuhi (mastered atau sudah ditempatkan); ambil prioritas tertinggi; jika seri, pakai urutan posisi modul di kelas. Hasil disimpan di roadmap_items.position.

- Sumber: ATR §4.2 langkah 5, §4.3; REV §7.2 Roadmap
- Tabel: `roadmap_items`, `modules`, `skill_prerequisites`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-005: Modul mastered

Modul dengan gap 0 ditandai mastered (roadmap_items.mastered dan module_progress.is_mastered). Materi dan quiz menjadi opsional; project tetap wajib untuk sertifikat. Bila semua gap 0, semua modul mastered dan peserta tetap mengerjakan semua project.

- Sumber: ATR §4.2 langkah 4, §4.4; REV §3.3 Skill gap kecil atau nol
- Tabel: `roadmap_items`, `module_progress`, `project_progress`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-04

#### FR-LRN-006: Pembaruan roadmap saat ada modul baru

Modul baru pada kelas yang sudah diikuti tidak mewajibkan enrollment yang ada. Perintah "Perbarui roadmap" hanya menambah baris yang kurang dan tidak mengubah progress yang ada.

- Sumber: REL §2 Modul baru pada kelas yang sudah diikuti; REL T07
- Tabel: `roadmap_items`, `module_progress`
- Invarian: T07
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-007: Status modul

Status module_progress: LOCKED, AVAILABLE, IN_PROGRESS, COMPLETED. AVAILABLE bila semua prasyarat COMPLETED atau mastered. IN_PROGRESS saat materi pertama dibuka. COMPLETED bila semua materi selesai, quiz PASSED, dan project APPROVED (untuk modul mastered, materi dan quiz opsional).

- Sumber: ATR §2.2 Module progress; REV §7.3
- Tabel: `module_progress`, `material_progress`, `quiz_attempts`, `project_progress`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-008: Materi berurutan

Materi dalam satu modul dibuka berurutan (TEXT, VIDEO_LINK, atau FILE) dengan penanda selesai dibaca (material_progress).

- Sumber: REV §7.3; SIT Materi; DDL 0005 material_progress
- Tabel: `materials`, `material_progress`, `files`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-009: Memulai quiz dengan snapshot soal

Memulai quiz membuat quiz_attempts (IN_PROGRESS) dan semua baris quiz_attempt_answers dalam satu transaksi dengan soal acak dari soal aktif sebanyak questions_per_attempt. pass_percent dan questions_per_attempt disalin ke attempt; bila quizzes.time_limit_minutes terisi, deadline_at dihitung dan disalin.

- Sumber: REV §7.3; ATR §2.2 Quiz attempt; REL T15, T16; DDL 0005 quiz_attempts
- Tabel: `quiz_attempts`, `quiz_attempt_answers`, `quiz_questions`, `quizzes`
- Invarian: T15, T16
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-13

#### FR-LRN-010: Batas percobaan quiz per hari

Maksimal 3 percobaan quiz per hari kalender WIB per modul (system_settings quiz.max_attempts_per_day); setiap percobaan yang dimulai dihitung. Penghitungan dilakukan setelah mengunci module_progress.

- Sumber: REV §7.3; ATR §1, §2.2; REL T15; SEED quiz.max_attempts_per_day
- Tabel: `quiz_attempts`, `module_progress`, `system_settings`
- Invarian: T15
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-12

#### FR-LRN-011: Penilaian quiz

Quiz PASSED bila score_percent >= pass_percent attempt (default 70), selain itu FAILED. Attempt yang melewati deadline_at dikirim otomatis dan dinilai dengan timed_out = 1. Status lulus yang sudah diraih tidak hilang. Menyimpan jawaban setelah selesai ditolak.

- Sumber: REV §7.3; ATR §2.2 Quiz attempt; REL T15, T28
- Tabel: `quiz_attempts`, `quiz_attempt_answers`
- Invarian: T15, T28
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-12

#### FR-LRN-012: Hasil dan pembahasan quiz

Setelah quiz selesai pengguna melihat hasil dan pembahasan.

- Sumber: SIT Quiz ("hasil dan pembahasan")
- Tabel: `quiz_attempt_answers`, `quiz_questions`, `quiz_question_options`
- Fase: MVP
- Status: Skema belum cukup (GAP-05); aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-013: Penyelesaian enrollment

Enrollment menjadi COMPLETED hanya bila semua module_progress yang tercatat untuk enrollment itu COMPLETED. Modul nonaktif (modules.is_active = 0) yang belum selesai tidak dihitung.

- Sumber: ATR §2.2 Enrollment; REL T08, §9 keputusan 2
- Tabel: `enrollments`, `module_progress`, `modules`, `status_history`
- Invarian: T08
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-014: Daftar modul dan halaman modul

Halaman /app/learn menampilkan semua modul pada roadmap dengan progress. Halaman modul menampilkan ringkasan, urutan materi, quiz, project, dan syarat selesai.

- Sumber: SIT Belajar: Daftar Modul, Modul
- Tabel: `roadmap_items`, `modules`, `module_progress`, `materials`, `quizzes`, `projects`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-015: Dashboard peserta

Dashboard /app menampilkan progress keseluruhan, langkah berikutnya, roadmap aktif, status submission terbaru, dan ringkasan notifikasi.

- Sumber: SIT Dashboard (/app)
- Tabel: `enrollments`, `roadmaps`, `module_progress`, `submissions`, `notifications`, `career_paths`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-016: Survei kepuasan

Peserta mengisi survei singkat (rating 1 sampai 5, komentar opsional) satu kali per enrollment, hanya setelah enrollment COMPLETED dan sertifikat ISSUED.

- Sumber: REV §10 Kepuasan pengguna; REL §2, T30; DDL 0006 satisfaction_surveys
- Tabel: `satisfaction_surveys`, `enrollments`, `certificates`
- Invarian: T30
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

### 9.7 MEN: Submission dan Mentor Review

#### FR-MEN-001: Project terbuka setelah quiz lulus

project_progress berstatus LOCKED sampai quiz modul PASSED (atau modul mastered), lalu AVAILABLE. Selama LOCKED antarmuka menampilkan "Lulus quiz dulu".

- Sumber: REV §7.3; ATR §2.1 tabel transisi LOCKED ke AVAILABLE; SIT Project
- Tabel: `project_progress`, `quiz_attempts`, `status_history`
- Invarian: T11
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-002: Pengiriman project

Peserta mengirim tautan (link_url) atau file (maksimal 10 MB, PDF, ZIP, atau gambar). Pengiriman membuat submissions dengan attempt_no berurutan dan rubric_id yang menyalin rubrik is_current project saat dikirim. Hanya satu pengiriman terbuka per project_progress.

- Sumber: REV §9 Upload proyek; ATR §2.1; REL T04, T11; DDL 0005 submissions
- Tabel: `submissions`, `project_progress`, `rubrics`, `files`
- Invarian: T04, T11
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-003: Batas pengiriman project

project_progress.max_attempts default 4 (satu pengiriman awal ditambah 3 revisi; system_settings review.max_revisions = 3). current_attempt_no tidak boleh melebihi max_attempts (CHECK).

- Sumber: REV §7.4; ATR §2.1, §9 keputusan 1; REL T14; DDL 0005; SEED review.max_revisions
- Tabel: `project_progress`, `system_settings`
- Invarian: T14
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-12

#### FR-MEN-004: Penugasan review dan SLA

Submission otomatis ditugaskan ke mentor pemilik kelas lewat review_assignments (status ACTIVE) dengan due_at 3 hari kerja WIB. Hanya satu assignment ACTIVE per submission. Mentor harus users.status ACTIVE dan verification_status VERIFIED saat menerima assignment.

- Sumber: REV §4.1 Penugasan review, SLA; ATR §2.1; REL T02, T26; DDL 0005 review_assignments
- Tabel: `review_assignments`, `submissions`, `classes`, `mentor_profiles`
- Invarian: T02, T26
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-10

#### FR-MEN-005: Mulai review

Mentor membuka atau mengambil review: submissions dan project_progress berpindah dari SUBMITTED ke IN_REVIEW. Hanya satu mentor aktif per submission.

- Sumber: ATR §2.1 SUBMITTED ke IN_REVIEW
- Tabel: `submissions`, `project_progress`, `review_assignments`
- Invarian: T11
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-006: Penilaian rubrik dan finalisasi review

Review dinilai per kriteria rubrik dengan skor 0 sampai 100 dan bobot weight_percent (total bobot rubrik 100). Review FINAL harus menilai semua kriteria. total_score dan verdict dihitung server; verdict APPROVED bila total_score >= approve_threshold (75, disalin dari review.approve_score), selain itu REVISION dengan feedback wajib. Review FINAL tidak dapat diubah.

- Sumber: REV §7.4; ATR §2.1; REL T12; DDL 0005 reviews, review_scores; SEED review.approve_score
- Tabel: `reviews`, `review_scores`, `rubric_criteria`, `rubrics`
- Invarian: T12
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-09, OD-12

#### FR-MEN-007: Transisi status project setelah review

Setelah review FINAL: skor >= 75 menjadi APPROVED; skor < 75 pada pengiriman yang belum mencapai max_attempts menjadi REVISION_REQUESTED; skor < 75 pada pengiriman ke-max_attempts menjadi REVISION_LIMIT. submissions menjadi REVIEWED dan review_assignments menjadi COMPLETED. Status project_progress, submissions, review_assignments, dan reviews selalu pasangan yang sah.

- Sumber: ATR §2.1; REL T11, T14; DDL 0005
- Tabel: `project_progress`, `submissions`, `review_assignments`, `reviews`, `status_history`
- Invarian: T11, T14
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-008: Kirim ulang setelah revisi

Dari REVISION_REQUESTED peserta mengirim ulang: attempt_no bertambah 1, status kembali SUBMITTED, dan pengiriman lama menjadi read-only.

- Sumber: ATR §2.1 REVISION_REQUESTED ke SUBMITTED
- Tabel: `submissions`, `project_progress`
- Invarian: T11
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-009: Jatah tambahan di REVISION_LIMIT

Dari REVISION_LIMIT, mentor atau admin dapat memberi jatah tambahan (default +2, system_settings review.extra_attempts_default) dengan menaikkan max_attempts; project kembali REVISION_REQUESTED. Alasan dan jumlah dicatat.

- Sumber: ATR §2.1, §9 keputusan 2; REL T14; SEED review.extra_attempts_default
- Tabel: `project_progress`, `status_history`, `system_settings`
- Invarian: T14
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-010: APPROVED terkunci dan dibuka kembali oleh admin

Project APPROVED terkunci: pengiriman tersimpan sebagai bukti dan tidak dapat dihapus atau diganti peserta. Hanya admin yang dapat membuka kembali (APPROVED ke REVISION_REQUESTED) dengan alasan wajib yang masuk audit_logs.

- Sumber: ATR §2.1 APPROVED ke REVISION_REQUESTED; REL T14
- Tabel: `project_progress`, `audit_logs`, `status_history`
- Invarian: T14, T25
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-23

#### FR-MEN-011: Koreksi review FINAL

Review FINAL dapat digantikan lewat status SUPERSEDED hanya oleh admin, hanya pada submission terbaru, dan sertifikat harus dicabut lebih dulu bila hasil lama APPROVED. Riwayat review lama tetap ada.

- Sumber: REL T13; DDL 0005 reviews
- Tabel: `reviews`, `certificates`, `audit_logs`
- Invarian: T13
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-012: Penanda terlambat, pengingat, dan eskalasi SLA

Submission yang melewati 3 hari kerja ditandai terlambat (penanda turunan, bukan status). Pengingat ke mentor dikirim pada hari ke-2 dan eskalasi ke admin setelah 5 hari kerja. Pengingat dan eskalasi terkirim tepat sekali. Dibutuhkan penjadwal berkala.

- Sumber: REV §3.3, §4.1, §7.4; ATR §2.1; REL T26; SEED review.sla_working_days, review.escalate_working_days
- Tabel: `review_assignments`, `submissions`, `notifications`, `audit_logs`
- Invarian: T26
- Fase: MVP
- Status: Skema belum cukup (GAP-01); aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-10, OD-16, OD-23

#### FR-MEN-013: Pengalihan submission ke mentor lain

Admin dapat mengalihkan submission ke mentor lain: assignment lama menjadi REASSIGNED, assignment baru ACTIVE untuk mentor VERIFIED, dan status submission kembali SUBMITTED.

- Sumber: REV §3.3 Mentor tidak merespons; ATR §2.1; SIT Pantau Review
- Tabel: `review_assignments`, `submissions`, `audit_logs`
- Invarian: T02, T11
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-014: Antrian review mentor

Mentor melihat antrian submission yang ditugaskan beserta sisa waktu SLA, membuka detail, menilai per rubrik, menulis feedback, dan memutuskan hasil.

- Sumber: SIT Review Submission (/mentor/reviews); Dashboard mentor
- Tabel: `review_assignments`, `submissions`, `reviews`, `review_scores`, `rubric_criteria`, `files`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-015: Peserta dan progress (tampilan mentor)

Mentor melihat daftar peserta kelasnya beserta progress, skor quiz, dan status proyek.

- Sumber: REV §3.2 Flow Mentor langkah 7; SIT Peserta & Progress
- Tabel: `enrollments`, `module_progress`, `quiz_attempts`, `project_progress`, `profiles`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-016: Submission dan feedback (tampilan peserta)

Peserta melihat status (Menunggu, Direview, Revisi, Approved, Butuh tindak lanjut), skor per kriteria rubrik, feedback mentor, dan dapat mengirim revisi.

- Sumber: ATR §2.1 Label antarmuka; SIT Submission & Feedback
- Tabel: `submissions`, `reviews`, `review_scores`, `rubric_criteria`, `review_assignments`, `files`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-017: Pengingat peserta tidak aktif setelah revisi

Pengingat email dikirim ke peserta bila 14 hari tidak ada tindakan setelah revisi diminta.

- Sumber: ATR §2.1 jawaban "sampai kapan peserta bisa kirim lagi"
- Tabel: `project_progress`, `notifications`
- Fase: MVP
- Status: Skema belum cukup (GAP-06); aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-16

### 9.8 CLS: Kelas dan Konten Mentor

#### FR-CLS-001: Siklus status kelas

Status kelas: DRAFT, PENDING_MODERATION, PUBLISHED, REJECTED, ARCHIVED. Transisi sah: DRAFT ke PENDING_MODERATION, PENDING_MODERATION ke PUBLISHED atau REJECTED, REJECTED ke DRAFT, PUBLISHED ke ARCHIVED. Hanya kelas PUBLISHED yang dapat dipilih peserta. Setiap transisi dicatat di status_history.

- Sumber: ATR §2.2 Class; REL T05, T21; DDL 0003 classes
- Tabel: `classes`, `status_history`
- Invarian: T05, T21
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CLS-002: Mentor membuat kelas

Mentor VERIFIED membuat kelas DRAFT untuk sebuah career path. Pemilik kelas harus punya mentor_profiles dan lolos pemeriksaan kelayakan mentor saat aksi.

- Sumber: REV §3.2 Flow Mentor langkah 3; SIT Kelas; REL T02
- Tabel: `classes`, `mentor_profiles`
- Invarian: T02
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CLS-003: Satu kelas PUBLISHED per career path

Pada MVP tiap career path punya tepat satu kelas utama berstatus PUBLISHED. Mentor lain yang membuat kelas untuk path yang sudah punya kelas utama hanya dapat menyimpannya sebagai DRAFT. Admin dapat mengganti kelas utama: kelas lama ARCHIVED dan kelas baru PUBLISHED dalam satu transaksi, peserta yang berjalan tetap di kelas lama.

- Sumber: ATR §3 R3.1, R3.2; REL T22; DDL 0003 classes
- Tabel: `classes`, `enrollments`
- Invarian: T22
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-20

#### FR-CLS-004: Penyusunan modul, materi, quiz, project, dan rubrik

Dalam kelas, mentor menyusun modul berurutan (position). Satu modul mengajarkan tepat satu skill utama yang terdaftar di path kelas itu; satu skill aktif hanya dipetakan ke satu modul per kelas; satu modul punya minimal 1 materi, tepat 1 quiz dan 1 project dengan rubrik (kriteria dan bobot total 100; default 30/40/15/15).

- Sumber: ATR §3; REV §7.4; SIT halaman Mentor Modul/Materi/Quiz/Project/Rubrik; REL T18
- Tabel: `modules`, `materials`, `quizzes`, `quiz_questions`, `quiz_question_options`, `projects`, `rubrics`, `rubric_criteria`
- Invarian: T18
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-01

#### FR-CLS-005: Syarat mengajukan moderasi

Kelas hanya dapat diajukan (DRAFT ke PENDING_MODERATION) bila: setiap skill path punya modul aktif; tiap modul punya minimal 1 materi; quiz minimal 10 soal aktif dengan tepat satu opsi benar per soal; project punya rubrik aktif dengan total bobot 100; graf prasyarat tidak siklik.

- Sumber: ATR §3 R3.3; REL T18
- Tabel: `classes`, `modules`, `materials`, `quizzes`, `quiz_questions`, `quiz_question_options`, `rubrics`, `rubric_criteria`, `skill_prerequisites`
- Invarian: T18
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CLS-006: Moderasi kelas oleh admin

Admin menyetujui atau menolak kelas berstatus PENDING_MODERATION lewat class_moderations (decision APPROVED atau REJECTED; penolakan wajib notes). Perubahan classes.status dan class_moderations.decision terjadi dalam satu transaksi. Hanya satu moderasi PENDING per kelas.

- Sumber: REV §3.2 Flow Mentor langkah 4; SIT Moderasi Kelas; REL T21; DDL 0003 class_moderations
- Tabel: `class_moderations`, `classes`, `status_history`
- Invarian: T21
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CLS-007: Edit kelas setelah PUBLISHED

Perubahan rutin pada kelas PUBLISHED langsung berlaku; perubahan substantif mengembalikan kelas ke PENDING_MODERATION. Admin tidak mempublikasikan kelas lain di path itu selama revisi.

- Sumber: REL T21 (keputusan domain D)
- Tabel: `classes`, `class_moderations`
- Invarian: T21
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-11

#### FR-CLS-008: Konten yang sudah terpakai tidak diubah atau dihapus

Soal, opsi, pernyataan, rubrik, kriteria, dan skill modul yang pernah dipakai attempt atau submission tidak boleh diubah atau dihapus; hanya dinonaktifkan atau dibuat versi baru. Perubahan hanya berlaku untuk pemakaian baru.

- Sumber: ATR §3 R3.4; REL T17
- Tabel: `quiz_questions`, `quiz_question_options`, `skill_questions`, `skill_question_options`, `discovery_questions`, `rubrics`, `rubric_criteria`, `modules`
- Invarian: T17
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CLS-009: Dashboard mentor

Dashboard /mentor menampilkan submission menunggu review beserta sisa waktu SLA, kelas aktif, dan ringkasan peserta.

- Sumber: SIT Dashboard (/mentor)
- Tabel: `review_assignments`, `submissions`, `classes`, `enrollments`, `system_settings`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

### 9.9 ACH: Achievement

#### FR-ACH-001: Delapan badge MVP

Katalog achievements MVP berisi 8 badge: FIRST_DISCOVERY, FIRST_ASSESSMENT, FIRST_QUIZ_PASS, PERFECT_QUIZ, FIRST_PROJECT, CLEAN_PASS, MODULE_3, PATH_DONE, dengan trigger_event, condition_type, dan threshold seperti pada seed.

- Sumber: SEED 0007; ATR §6.1; REL §2 PERFECT_QUIZ
- Tabel: `achievements`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-17

#### FR-ACH-002: Pemberian badge berbasis event

Server memberi badge setiap kali event terjadi, bukan lewat proses terjadwal. Event: DISCOVERY_COMPLETED, ASSESSMENT_COMPLETED, QUIZ_PASSED, PROJECT_APPROVED, MODULE_COMPLETED, ENROLLMENT_COMPLETED. Syarat badge dipilih dari event, jenis kondisi (FIRST_TIME, COUNT_AT_LEAST, SCORE_AT_LEAST, ATTEMPT_AT_MOST), dan ambang, tanpa teks bebas.

- Sumber: ATR §6, §6.2; REL T03, T23; DDL 0006
- Tabel: `user_achievements`, `achievements`, `notifications`
- Invarian: T03, T23
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-ACH-003: PERFECT_QUIZ pada percobaan mana pun

PERFECT_QUIZ diberikan untuk skor quiz 100 persen pada percobaan mana pun, bukan hanya percobaan pertama.

- Sumber: SEED 0007; REL §2, T23; ERD §2 perubahan 5; ATR §6.1 (versi lama, bertentangan)
- Tabel: `user_achievements`, `achievements`, `quiz_attempts`
- Invarian: T23
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-02

#### FR-ACH-004: Badge tidak otomatis untuk pencapaian lama

Badge baru tidak otomatis diberikan untuk pencapaian lama. Admin dapat menjalankan backfill manual.

- Sumber: ATR §6.2
- Tabel: `user_achievements`, `achievements`, `audit_logs`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-20

#### FR-ACH-005: Pencabutan dan pemulihan badge oleh admin

Pencabutan badge hanya manual oleh admin (revoked_at, revoked_by, revoke_reason) dan masuk audit_logs; badge tidak dicabut otomatis saat project dibuka kembali. Pemberian ulang hanya lewat prosedur admin: kosongkan revoked_at dan revoked_by serta catat BADGE_RESTORED di audit_logs.

- Sumber: ATR §6.2; REL §2, §9 keputusan 3, T23
- Tabel: `user_achievements`, `audit_logs`
- Invarian: T23
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-23

#### FR-ACH-006: Badge nonaktif

Badge yang dinonaktifkan (achievements.is_active = 0) tidak lagi diberikan, tetapi badge yang sudah diperoleh tetap tampil.

- Sumber: ATR §6.2
- Tabel: `achievements`, `user_achievements`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-ACH-007: Halaman achievement dan master badge

Peserta melihat daftar badge yang diraih dan yang belum. Admin mengelola badge dan syaratnya.

- Sumber: SIT Achievement (/app/achievements, /admin/master/achievements)
- Tabel: `achievements`, `user_achievements`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

### 9.10 CERT: Sertifikat dan Verifikasi

#### FR-CERT-001: Penerbitan sertifikat otomatis

Sertifikat diterbitkan otomatis hanya bila enrollment COMPLETED dan semua project APPROVED. Penerbitan dalam transaksi: version_no = terbesar + 1 untuk enrollment itu, snapshot terisi (holder_name, class_title, mentor_name, completed_at), certificate_code format BK-TAHUN-XXXXXX dengan 6 karakter acak dan dicoba ulang saat bentrok. Satu enrollment hanya punya satu sertifikat ISSUED pada satu waktu.

- Sumber: REV §7.5; ATR §7; REL T09; DDL 0006 certificates
- Tabel: `certificates`, `enrollments`, `profiles`, `classes`, `mentor_profiles`
- Invarian: T09
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-18

#### FR-CERT-002: PDF sertifikat

Sertifikat tersedia sebagai PDF yang dibuat di server berisi nama pemilik, judul kelas, tanggal terbit, nama mentor penilai, ID, dan QR code ke halaman verifikasi. Tidak ada klaim sertifikasi profesi resmi.

- Sumber: REV §7.5, §9 Sertifikat
- Tabel: `certificates`, `files`
- Fase: MVP
- Status: Skema belum cukup (GAP-07); aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-18

#### FR-CERT-003: Tombol Tambahkan ke LinkedIn

Tombol membuka formulir Add to Profile LinkedIn berisi nama sertifikat, penerbit, tanggal, ID, dan URL verifikasi. Aksi dilakukan oleh pengguna sendiri. Tombol unduh PDF dan LinkedIn disembunyikan untuk sertifikat REVOKED.

- Sumber: REV §7.5 LinkedIn, §5; ATR §7 Akses pemilik
- Tabel: `certificates`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CERT-004: Verifikasi sertifikat publik

Siapa pun tanpa login memeriksa sertifikat lewat /verify atau /verify/[id] (ID atau pindai QR). Status: Valid (ISSUED), Dicabut (REVOKED), Tidak ditemukan. Halaman memuat nama pemilik, judul kelas, tanggal terbit, dan status. Untuk sertifikat dicabut: tanggal pencabutan dan tautan ke sertifikat pengganti bila ada; alasan detail tidak ditampilkan ke publik.

- Sumber: REV §3.2 Flow Verifikasi; ATR §7, §9 keputusan 8; REL T24
- Tabel: `certificates`, `enrollments`, `classes`, `profiles`
- Invarian: T24
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-15

#### FR-CERT-005: Pencabutan sertifikat

Hanya admin yang dapat mencabut. Alasan wajib dari PLAGIARISM, POLICY_VIOLATION, ISSUED_IN_ERROR, DATA_CORRECTION, atau OWNER_REQUEST, ditambah catatan (revoke_note). Tercatat waktu dan pelaku, masuk audit_logs, dan pemilik diberi email. Sertifikat tidak pernah dihapus.

- Sumber: REV §3.3 Sertifikat dicabut; ATR §7; REL T10; DDL 0006 chk_certificates_4
- Tabel: `certificates`, `audit_logs`, `notifications`
- Invarian: T10
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CERT-006: Penerbitan ulang

Penerbitan ulang hanya untuk alasan ISSUED_IN_ERROR atau DATA_CORRECTION. Urutan: cabut A, buat B (ID baru, version_no + 1, ID tidak pernah dipakai ulang), isi `replaced_by_id` dan `replaced_by_version` pada A. Tanggal selesai belajar dibawa dari A dan tanggal terbit mengikuti B.

- Sumber: ATR §7; REL §2, T10; DDL 0006
- Tabel: `certificates`, `audit_logs`
- Invarian: T10
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CERT-007: Plagiarisme atau pelanggaran

Pada pencabutan karena plagiarisme atau pelanggaran tidak ada penerbitan ulang otomatis. Project terkait dibuka kembali (APPROVED ke REVISION_REQUESTED) dan peserta harus memenuhi syarat lagi.

- Sumber: ATR §7 Plagiarisme atau pelanggaran; REV §3.3
- Tabel: `certificates`, `project_progress`, `audit_logs`
- Invarian: T10, T13
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CERT-008: Daftar sertifikat

Peserta melihat daftar dan detail sertifikatnya (unduh PDF, tombol LinkedIn, tautan verifikasi). Admin melihat daftar semua sertifikat, mencabut, atau menerbitkan ulang.

- Sumber: SIT Sertifikat (/app/certificates, /admin/certificates)
- Tabel: `certificates`, `enrollments`, `files`, `audit_logs`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CERT-009: Penghapusan akun dan sertifikat

Saat akun dihapus, record sertifikat tetap ada dan halaman verifikasi menyamarkan nama pemilik. Revisi menyebut halaman verifikasi dapat dinonaktifkan atas permintaan pengguna; Aturan menyebut penyamaran. Dua mekanisme itu berbeda dan belum diputuskan.

- Sumber: REV §3.3 Pengguna menghapus akun; ATR §7 Akun dihapus; REL T24
- Tabel: `certificates`, `users`
- Invarian: T24
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-15

### 9.11 ADM: Admin: Master Data, Pengguna, Pengaturan

#### FR-ADM-001: Dashboard admin

Dashboard /admin menampilkan pengguna baru, mentor menunggu verifikasi, kelas menunggu moderasi, dan submission melewati SLA. Analytics lengkap masuk Fase 2.

- Sumber: SIT Dashboard (/admin); REV §5.1 Admin dasar
- Tabel: `users`, `mentor_profiles`, `class_moderations`, `review_assignments`, `submissions`, `enrollments`, `certificates`, `satisfaction_surveys`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-ADM-002: Kelola pengguna

Admin mencari dan melihat pengguna, menonaktifkan (SUSPENDED) dan mengaktifkan kembali akun bermasalah, dan mereset akses. Akun SUSPENDED tidak dapat login dan datanya tetap. Perubahan status dicatat di status_history dan audit_logs.

- Sumber: REV §3.2 Flow Admin langkah 2; ATR §2.2; SIT Pengguna & Mentor
- Tabel: `users`, `profiles`, `status_history`, `audit_logs`
- Invarian: T03, T25
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-ADM-003: Verifikasi mentor

Admin memeriksa profil mentor lalu menyetujui (VERIFIED) atau menolak (REJECTED) dengan catatan. Mentor hanya boleh membuat kelas dan mereview setelah VERIFIED (dan users.status ACTIVE).

- Sumber: REV §3.2 Flow Admin; ATR §2.2 Akun mentor; DDL 0001 mentor_profiles; REL T02
- Tabel: `mentor_profiles`, `users`, `status_history`, `audit_logs`
- Invarian: T02
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-03

#### FR-ADM-004: Data master career path dan profil RIASEC

Admin mengelola career path (slug dan nama unik, is_active) beserta profil RIASEC ideal (bobot 0 sampai 5 per dimensi) dengan versi.

- Sumber: SIT Career Path admin; REV §5.1; DDL 0002
- Tabel: `career_paths`, `path_riasec_profiles`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-ADM-005: Data master skill dan pemetaan

Admin mengelola skill (nama unik, deskripsi, deskripsi level 0 sampai 3) dan pemetaan skill ke path beserta prasyarat (FR-SA-001, FR-SA-002).

- Sumber: SIT Skill, Skill Mapping; DDL 0002 skills
- Tabel: `skills`, `path_skills`, `skill_prerequisites`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-ADM-006: Data master pernyataan discovery dan bank soal

Admin mengelola 36 pernyataan RIASEC dan bank soal assessment per skill dengan batas FR-CD-001 dan FR-SA-003. Pernyataan atau soal yang pernah terpakai hanya dapat dinonaktifkan.

- Sumber: SIT Career Discovery Questions, Skill Assessment Question Bank; REL T17, T19
- Tabel: `discovery_questions`, `skill_questions`, `skill_question_options`
- Invarian: T17, T19
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-ADM-007: Pengaturan sistem

Admin mengubah nilai system_settings: quiz.pass_percent, quiz.max_attempts_per_day, review.approve_score, review.max_revisions, review.extra_attempts_default, review.sla_working_days, review.escalate_working_days, assessment.retake_cooldown_days, upload.max_mb. Setiap perubahan mengisi updated_by dan masuk audit_logs.

- Sumber: SIT Pengaturan Sistem; SEED 0007; REL T25
- Tabel: `system_settings`, `audit_logs`
- Invarian: T25
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-12

#### FR-ADM-008: Audit log

Admin melihat catatan tindakan penting: verifikasi mentor, pencabutan sertifikat, perubahan pengaturan, pembukaan kembali project, pemulihan badge. status_history dan audit_logs bersifat append-only: aplikasi hanya melakukan INSERT dan SELECT.

- Sumber: SIT Audit Log; REL T03, T25; DDL 0001 audit_logs
- Tabel: `audit_logs`, `status_history`
- Invarian: T03, T25
- Fase: MVP
- Status: Skema belum cukup (GAP-02); aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-23

#### FR-ADM-009: Pantau review

Admin melihat submission yang melewati SLA dan mengalihkannya (FR-MEN-013).

- Sumber: SIT Pantau Review (/admin/reviews)
- Tabel: `review_assignments`, `submissions`, `reviews`, `audit_logs`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-ADM-010: Profil dan akun admin

Admin melihat data akunnya dan mengubah password.

- Sumber: SIT Profil (/admin/profile), Pengaturan Akun (/admin/account)
- Tabel: `users`, `profiles`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

### 9.12 NOTIF: Notifikasi

#### FR-NOTIF-001: Notifikasi dalam aplikasi

Sistem membuat notifikasi dalam aplikasi untuk peserta (hasil review, revisi diminta, sertifikat terbit, badge), mentor (submission masuk, pengingat SLA, status moderasi kelas), dan admin sesuai halaman Notifikasi. Pengguna melihat daftar dan menandai sudah dibaca (read_at).

- Sumber: SIT Notifikasi (/app, /mentor); ATR §6.2; DDL 0001 notifications
- Tabel: `notifications`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-NOTIF-002: Email transaksional

Sistem mengirim email transaksional untuk: verifikasi email, reset password, proyek diterima, hasil review, revisi diminta, sertifikat terbit, pencabutan sertifikat, dan pengingat SLA.

- Sumber: REV §9 Email notifikasi; REL §8
- Tabel: `notifications`, `auth_tokens`
- Fase: MVP
- Status: Skema belum cukup (GAP-06); aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-16

## 10. User journey dan alur bisnis utama

### J-01 Peserta: dari registrasi sampai sertifikat

1. Daftar sebagai peserta dan menyetujui kebijakan (FR-AUTH-001), verifikasi email (FR-AUTH-004), login (FR-AUTH-006).
2. Mengerjakan Career Discovery, melihat tiga rekomendasi (FR-CD-002 sampai FR-CD-007), memilih career path mana pun (FR-CD-011, FR-LRN-001).
3. Mengerjakan skill assessment atau melewatinya (FR-SA-004, FR-SA-005, FR-SA-007), melihat skill gap (FR-SA-009, FR-SA-010).
4. Menerima roadmap berurutan (FR-LRN-003, FR-LRN-004) dan mempelajari materi berurutan (FR-LRN-008).
5. Mengerjakan quiz sampai lulus (FR-LRN-009 sampai FR-LRN-011), mengirim project (FR-MEN-001, FR-MEN-002).
6. Menerima review; revisi bila skor di bawah 75 (FR-MEN-006 sampai FR-MEN-008) sampai APPROVED.
7. Setelah semua modul COMPLETED, enrollment COMPLETED dan sertifikat terbit (FR-LRN-013, FR-CERT-001); badge diberikan sepanjang jalan (FR-ACH-002); mengisi survei (FR-LRN-016).

### J-02 Mentor: dari pendaftaran sampai review

1. Daftar sebagai mentor (FR-AUTH-002), menunggu verifikasi admin (FR-ADM-003).
2. Membuat kelas dan menyusun modul, materi, quiz, project, rubrik (FR-CLS-002, FR-CLS-004), mengajukan moderasi (FR-CLS-005).
3. Kelas terbit setelah disetujui admin (FR-CLS-006).
4. Menerima notifikasi submission, mereview dengan rubrik, memutuskan hasil (FR-MEN-004 sampai FR-MEN-007, FR-NOTIF-001), memantau peserta (FR-MEN-015).

### J-03 Admin: operasional

1. Login admin (FR-AUTH-006, FR-AUTH-009), memverifikasi mentor dan mengelola pengguna (FR-ADM-002, FR-ADM-003).
2. Mengelola data master dan pengaturan sistem (FR-ADM-004 sampai FR-ADM-007).
3. Memoderasi kelas (FR-CLS-006), memantau dan mengalihkan review yang melewati SLA (FR-ADM-009, FR-MEN-013).
4. Mengelola sertifikat dan badge (FR-CERT-005, FR-CERT-006, FR-ACH-005), memeriksa audit log (FR-ADM-008).

### J-04 Publik: verifikasi sertifikat

1. Membuka /verify, memasukkan ID atau memindai QR (FR-CERT-004).
2. Melihat status Valid, Dicabut, atau Tidak ditemukan beserta nama, judul, dan tanggal terbit.

### 10.5 Kasus khusus (REV §3.3)

| Kasus | Dipenuhi oleh |
|---|---|
| Ganti career path | FR-LRN-002, FR-SA-009 |
| Ulang Career Discovery | FR-CD-009 |
| Ulang Skill Assessment | FR-SA-008 |
| Skill gap kecil atau nol | FR-LRN-005 |
| Mentor tidak merespons | FR-MEN-012, FR-MEN-013 |
| Proyek berkali-kali ditolak | FR-MEN-007, FR-MEN-009 |
| Sertifikat dicabut | FR-CERT-005, FR-CERT-006, FR-CERT-007 |
| Pengguna menghapus akun | FR-AUTH-013, FR-CERT-009 |

## 11. Aturan bisnis dan lifecycle

### 11.1 Parameter dan lokasi penyimpanannya

| Parameter | Nilai | Disimpan di | Sumber |
|---|---|---|---|
| Nilai lulus quiz | 70 persen | system_settings quiz.pass_percent; quizzes.pass_percent; quiz_attempts.pass_percent (salinan) | REV §7.3; SEED |
| Percobaan quiz per hari | 3 (hari WIB) | quiz.max_attempts_per_day | REV §7.3; SEED |
| Skor approve review | 75 | review.approve_score; reviews.approve_threshold (salinan) | REV §7.4; SEED |
| Batas revisi dan pengiriman | 3 revisi = 4 pengiriman | review.max_revisions; project_progress.max_attempts default 4 | REV §7.4; SEED; DDL |
| Jatah tambahan REVISION_LIMIT | +2 | review.extra_attempts_default | ATR §2.1; SEED |
| SLA review | 3 hari kerja | review.sla_working_days; review_assignments.due_at | REV §7.4; SEED |
| Eskalasi review | 5 hari kerja | review.escalate_working_days | REV §7.4; SEED |
| Pengingat SLA ke mentor | hari ke-2 | tidak ada kunci pengaturan (OD-10) | REV §7.4 |
| Pengingat peserta tidak aktif | 14 hari | tidak ada penyimpanan (GAP-06) | ATR §2.1 |
| Jeda ulang assessment | 7 hari per career path | assessment.retake_cooldown_days | REV §3.3; SEED |
| Ukuran file maksimal | 10 MB | upload.max_mb | REV §9; SEED |
| Pernyataan discovery | 36 (6 per dimensi), skala 1 sampai 5, skor dimensi 6 sampai 30 | discovery_questions; discovery_answers; discovery_attempts.score_* | REV §7.1; ATR §5.1 |
| Profil path | bobot 0 sampai 5 per dimensi R, I, A, S, E, C | path_riasec_profiles | ATR §5.2 |
| Rekomendasi | maksimal 3 | discovery_recommendations.rank_no 1 sampai 3 (CHECK) | REV §7.1; DDL |
| Level skill | 0-24 level 0; 25-49 level 1; 50-74 level 2; 75-100 level 3 | skill_assessment_results.level | REV §7.2 |
| Target dan bobot default | CORE target 2 bobot 2; SUPPORT target 1 bobot 1 | path_skills.target_level, weight | REV §7.2 |
| Bank soal skill | minimal 8 soal aktif per skill; soal per attempt: OD-05 | skill_questions; skill_assessment_attempts.questions_per_skill | REV §7.2; REL T19 |
| Quiz | minimal 10 soal aktif; soal per attempt: OD-13 | quiz_questions; quizzes.questions_per_attempt | ATR §3; REL T18 |
| Rubrik | bobot total 100; default 30/40/15/15; skor per kriteria 0 sampai 100 | rubric_criteria.weight_percent; review_scores.score | REV §7.4; REL T18 |
| ID sertifikat | BK-TAHUN-XXXXXX (6 karakter acak) | certificates.certificate_code | REV §7.5 |
| Jumlah modul MVP | 15 atau 16 (OD-01) | - | REV §8; ATR §3 |

### 11.2 State machine (nilai status persis seperti DDL)

Transisi di luar tabel ditolak server. Setiap transisi penting dicatat di `status_history` (pelaku, waktu, dari, ke, alasan); status turunan seperti "terlambat SLA" adalah penanda, bukan status (ATR §1).

| Kolom status | Nilai | Transisi sah | Sumber |
|---|---|---|---|
| users.status | UNVERIFIED, ACTIVE, SUSPENDED, DELETED | UNVERIFIED ke ACTIVE (email diverifikasi); ACTIVE ke SUSPENDED dan kembali (admin); ACTIVE atau SUSPENDED ke DELETED (hapus akun, anonimisasi) | ATR §2.2; DDL 0001 |
| mentor_profiles.verification_status | PENDING, VERIFIED, REJECTED | PENDING ke VERIFIED atau REJECTED (admin). REJECTED ke PENDING (pengajuan ulang) belum tertulis di skema (OD-03) | ATR §2.2; DDL 0001 |
| classes.status | DRAFT, PENDING_MODERATION, PUBLISHED, REJECTED, ARCHIVED | DRAFT ke PENDING_MODERATION; PENDING_MODERATION ke PUBLISHED atau REJECTED; REJECTED ke DRAFT; PUBLISHED ke ARCHIVED; perubahan substantif PUBLISHED ke PENDING_MODERATION | ATR §2.2; REL T21; DDL 0003 |
| class_moderations.decision | PENDING, APPROVED, REJECTED | PENDING ke APPROVED atau REJECTED (REJECTED wajib notes) | DDL 0003 |
| enrollments.status | ACTIVE, COMPLETED, ARCHIVED | ACTIVE ke COMPLETED; ACTIVE dan ARCHIVED saling berpindah (ganti path) | ATR §2.2; DDL 0004 |
| roadmaps.status | ACTIVE, ARCHIVED | ACTIVE ke ARCHIVED saat assessment diulang atau path diganti | ATR §2.2; DDL 0004 |
| discovery_attempts.status dan skill_assessment_attempts.status | IN_PROGRESS, COMPLETED | IN_PROGRESS ke COMPLETED setelah semua jawaban terisi | ATR §2.2; DDL 0004 |
| module_progress.status | LOCKED, AVAILABLE, IN_PROGRESS, COMPLETED (+ is_mastered) | LOCKED ke AVAILABLE (prasyarat COMPLETED atau mastered); AVAILABLE ke IN_PROGRESS (materi pertama dibuka); IN_PROGRESS ke COMPLETED (materi selesai, quiz PASSED, project APPROVED) | ATR §2.2; DDL 0005 |
| quiz_attempts.status | IN_PROGRESS, PASSED, FAILED | IN_PROGRESS ke PASSED (skor >= pass_percent) atau FAILED; waktu habis dinilai otomatis (timed_out) | ATR §2.2; DDL 0005 |
| project_progress.status | LOCKED, AVAILABLE, SUBMITTED, IN_REVIEW, REVISION_REQUESTED, APPROVED, REVISION_LIMIT | LOCKED ke AVAILABLE; AVAILABLE ke SUBMITTED; SUBMITTED ke IN_REVIEW; IN_REVIEW ke APPROVED, REVISION_REQUESTED, atau REVISION_LIMIT; REVISION_REQUESTED ke SUBMITTED; REVISION_LIMIT ke REVISION_REQUESTED (jatah tambahan); APPROVED ke REVISION_REQUESTED (admin saja) | ATR §2.1; DDL 0005 |
| submissions.status | SUBMITTED, IN_REVIEW, REVIEWED | SUBMITTED ke IN_REVIEW ke REVIEWED; pengalihan mentor mengembalikan ke SUBMITTED | DDL 0005; ATR §2.1 |
| review_assignments.status | ACTIVE, COMPLETED, REASSIGNED | ACTIVE ke COMPLETED (review final) atau REASSIGNED (dialihkan) | DDL 0005 |
| reviews.status | DRAFT, FINAL, SUPERSEDED | DRAFT ke FINAL; FINAL ke SUPERSEDED (koreksi admin) | REL T12, T13; DDL 0005 |
| certificates.status | ISSUED, REVOKED | ISSUED ke REVOKED (admin); tidak ada penghapusan; penerbitan ulang membuat baris baru | ATR §7; DDL 0006 |

### 11.3 Algoritma yang dikunci

**Career Discovery (REV §7.1; ATR §5; diverifikasi dengan hitungan ulang pada contoh ATR §5.4):**

1. 36 pernyataan, 6 per dimensi R, I, A, S, E, C; jawaban 1 sampai 5; hasil hanya dihitung bila ke-36 terjawab.
2. Skor dimensi = jumlah 6 jawaban (6 sampai 30); u = (skor - 6) / 24.
3. Profil path: bobot 0 sampai 5; p = bobot / 5.
4. r = korelasi Pearson antara vektor u dan vektor p (6 dimensi); kecocokan = (r + 1) / 2 x 100.
5. Simpan maksimal 3 teratas dengan rank_no, correlation, match_percent, profile_version. Bila varians u atau p nol, korelasi tidak terdefinisi dan tidak ada rekomendasi.

**Skill gap dan roadmap (REV §7.2; ATR §4):** level efektif lalu gap = max(target - level efektif, 0); prioritas = gap x bobot; modul gap 0 mastered; urutan = prasyarat (topologis), lalu prioritas tertinggi, lalu `modules.position`.

**Review project (REV §7.4; ATR §2.1):** skor 0 sampai 100 per kriteria; total tertimbang dengan bobot rubrik; APPROVED bila total >= 75; batas 4 pengiriman; SLA 3 hari kerja WIB, pengingat hari ke-2, eskalasi hari kerja ke-5.

### 11.4 Aturan relasi Career Path, Class, Module (ATR §3)

| Kode | Aturan | Dijaga oleh |
|---|---|---|
| R3.1 | Satu career path punya tepat satu kelas utama PUBLISHED | UNIQUE `published_path_key` (DB) + T22 |
| R3.2 | Mentor lain hanya dapat menyimpan DRAFT; admin mengganti kelas utama; peserta berjalan tetap di kelas lama | T22 |
| R3.3 | Kelas tidak boleh terbit sebelum setiap skill punya modul, modul lengkap, dan graf prasyarat tidak siklik | T18, T20 |
| R3.4 | Konten yang sudah dipakai tidak dihapus, hanya diarsipkan; perubahan berlaku untuk pemakaian baru | FK RESTRICT + T17 |
| R3.5 | Urutan modul di kelas baku; urutan roadmap personal boleh berbeda | FR-LRN-004 |

Kardinalitas lengkap ada di REL §4 dan ERD §3 sampai §4; PRD tidak menyalinnya agar tidak ada dua sumber yang bisa menyimpang.

## 12. Kebutuhan data dan keterkaitan dengan entitas database

Struktur data adalah milik DDL dan kontrak; PRD hanya memetakan kebutuhan ke tabel dan tidak mengubah nama, kolom, relasi, atau constraint.

### 12.1 Ukuran skema (KTR)

| Ukuran | Nilai |
|---|---|
| Tabel domain | 51 (A 11, B 8, C 9, D 10, E 9, F 4); tabel runner `schema_migrations` di luar 51 |
| Foreign key | 84 (29 komposit, 42 bertanda app_guard), semua RESTRICT |
| UNIQUE | 62 (46 biasa, 16 pada kolom generated) |
| CHECK | 12 |
| Mesin | InnoDB, MySQL 8.4.3 |

### 12.2 Tabel ke requirement

| Domain | Tabel | Requirement terkait |
|---|---|---|
| A | users | FR-AUTH-001, FR-AUTH-002, FR-AUTH-003, FR-AUTH-004, FR-AUTH-005, FR-AUTH-006, FR-AUTH-007, FR-AUTH-008, FR-AUTH-009, FR-AUTH-012, FR-AUTH-013, FR-LRN-001, FR-CERT-009, FR-ADM-001, FR-ADM-002, FR-ADM-003, FR-ADM-010 |
| A | profiles | FR-AUTH-001, FR-AUTH-010, FR-AUTH-011, FR-AUTH-013, FR-FILE-002, FR-MEN-015, FR-CERT-001, FR-CERT-004, FR-ADM-002, FR-ADM-010 |
| A | mentor_profiles | FR-AUTH-002, FR-AUTH-009, FR-AUTH-011, FR-MEN-004, FR-CLS-002, FR-CERT-001, FR-ADM-001, FR-ADM-003 |
| A | oauth_accounts | FR-AUTH-007 |
| A | auth_tokens | FR-AUTH-001, FR-AUTH-004, FR-AUTH-005, FR-AUTH-008, FR-NOTIF-002 |
| A | consents | FR-AUTH-001, FR-AUTH-012, FR-PUB-002 |
| A | notifications | FR-AUTH-012, FR-LRN-015, FR-MEN-012, FR-MEN-017, FR-ACH-002, FR-CERT-005, FR-NOTIF-001, FR-NOTIF-002 |
| A | files | FR-AUTH-010, FR-AUTH-013, FR-FILE-001, FR-FILE-002, FR-LRN-008, FR-MEN-002, FR-MEN-014, FR-MEN-016, FR-CERT-002, FR-CERT-008 |
| A | status_history | FR-AUTH-004, FR-AUTH-011, FR-AUTH-013, FR-CD-014, FR-LRN-002, FR-LRN-013, FR-MEN-001, FR-MEN-007, FR-MEN-009, FR-MEN-010, FR-CLS-001, FR-CLS-006, FR-ADM-002, FR-ADM-003, FR-ADM-008 |
| A | audit_logs | FR-MEN-010, FR-MEN-011, FR-MEN-012, FR-MEN-013, FR-ACH-004, FR-ACH-005, FR-CERT-005, FR-CERT-006, FR-CERT-007, FR-CERT-008, FR-ADM-002, FR-ADM-003, FR-ADM-007, FR-ADM-008, FR-ADM-009 |
| A | system_settings | FR-FILE-001, FR-PUB-001, FR-PUB-002, FR-SA-008, FR-LRN-010, FR-MEN-003, FR-MEN-009, FR-CLS-009, FR-ADM-007 |
| B | career_paths | FR-CD-006, FR-CD-011, FR-CD-012, FR-CD-013, FR-SA-001, FR-LRN-015, FR-ADM-004 |
| B | skills | FR-CD-012, FR-SA-001, FR-ADM-005 |
| B | path_skills | FR-CD-012, FR-SA-001, FR-SA-002, FR-SA-009, FR-SA-010, FR-ADM-005 |
| B | skill_prerequisites | FR-CD-012, FR-SA-002, FR-SA-010, FR-LRN-004, FR-CLS-005, FR-ADM-005 |
| B | path_riasec_profiles | FR-CD-005, FR-CD-006, FR-CD-007, FR-CD-008, FR-CD-013, FR-ADM-004 |
| B | discovery_questions | FR-CD-001, FR-CLS-008, FR-ADM-006 |
| B | skill_questions | FR-SA-003, FR-SA-004, FR-CLS-008, FR-ADM-006 |
| B | skill_question_options | FR-SA-003, FR-CLS-008, FR-ADM-006 |
| C | discovery_attempts | FR-CD-002, FR-CD-004, FR-CD-005, FR-CD-009, FR-CD-014 |
| C | discovery_answers | FR-CD-002, FR-CD-003, FR-CD-004 |
| C | discovery_recommendations | FR-CD-006, FR-CD-007, FR-CD-008, FR-CD-009 |
| C | skill_assessment_attempts | FR-CD-014, FR-SA-004, FR-SA-005, FR-SA-008, FR-LRN-003 |
| C | skill_assessment_answers | FR-SA-004, FR-SA-005 |
| C | skill_assessment_results | FR-SA-005, FR-SA-006, FR-SA-009, FR-SA-010 |
| C | enrollments | FR-CD-011, FR-CD-014, FR-LRN-001, FR-LRN-002, FR-LRN-013, FR-LRN-015, FR-LRN-016, FR-MEN-015, FR-CLS-003, FR-CLS-009, FR-CERT-001, FR-CERT-004, FR-CERT-008, FR-ADM-001 |
| C | roadmaps | FR-SA-007, FR-SA-008, FR-SA-010, FR-LRN-003, FR-LRN-015 |
| C | roadmap_items | FR-SA-007, FR-SA-009, FR-LRN-003, FR-LRN-004, FR-LRN-005, FR-LRN-006, FR-LRN-014 |
| D | classes | FR-CD-012, FR-LRN-001, FR-MEN-004, FR-CLS-001, FR-CLS-002, FR-CLS-003, FR-CLS-005, FR-CLS-006, FR-CLS-007, FR-CLS-009, FR-CERT-001, FR-CERT-004 |
| D | class_moderations | FR-CLS-006, FR-CLS-007, FR-ADM-001 |
| D | modules | FR-CD-012, FR-LRN-004, FR-LRN-013, FR-LRN-014, FR-CLS-004, FR-CLS-005, FR-CLS-008 |
| D | materials | FR-FILE-002, FR-LRN-008, FR-LRN-014, FR-CLS-004, FR-CLS-005 |
| D | quizzes | FR-LRN-009, FR-LRN-014, FR-CLS-004, FR-CLS-005 |
| D | quiz_questions | FR-LRN-009, FR-LRN-012, FR-CLS-004, FR-CLS-005, FR-CLS-008 |
| D | quiz_question_options | FR-LRN-012, FR-CLS-004, FR-CLS-005, FR-CLS-008 |
| D | projects | FR-LRN-014, FR-CLS-004 |
| D | rubrics | FR-MEN-002, FR-MEN-006, FR-CLS-004, FR-CLS-005, FR-CLS-008 |
| D | rubric_criteria | FR-MEN-006, FR-MEN-014, FR-MEN-016, FR-CLS-004, FR-CLS-005, FR-CLS-008 |
| E | module_progress | FR-SA-008, FR-SA-009, FR-LRN-002, FR-LRN-003, FR-LRN-005, FR-LRN-006, FR-LRN-007, FR-LRN-010, FR-LRN-013, FR-LRN-014, FR-LRN-015, FR-MEN-015 |
| E | material_progress | FR-LRN-007, FR-LRN-008 |
| E | project_progress | FR-LRN-005, FR-LRN-007, FR-MEN-001, FR-MEN-002, FR-MEN-003, FR-MEN-005, FR-MEN-007, FR-MEN-008, FR-MEN-009, FR-MEN-010, FR-MEN-015, FR-MEN-017, FR-CERT-007 |
| E | quiz_attempts | FR-LRN-007, FR-LRN-009, FR-LRN-010, FR-LRN-011, FR-MEN-001, FR-MEN-015, FR-ACH-003 |
| E | quiz_attempt_answers | FR-LRN-009, FR-LRN-011, FR-LRN-012 |
| E | submissions | FR-FILE-002, FR-LRN-015, FR-MEN-002, FR-MEN-004, FR-MEN-005, FR-MEN-007, FR-MEN-008, FR-MEN-012, FR-MEN-013, FR-MEN-014, FR-MEN-016, FR-CLS-009, FR-ADM-001, FR-ADM-009 |
| E | review_assignments | FR-MEN-004, FR-MEN-005, FR-MEN-007, FR-MEN-012, FR-MEN-013, FR-MEN-014, FR-MEN-016, FR-CLS-009, FR-ADM-001, FR-ADM-009 |
| E | reviews | FR-MEN-006, FR-MEN-007, FR-MEN-011, FR-MEN-014, FR-MEN-016, FR-ADM-009 |
| E | review_scores | FR-MEN-006, FR-MEN-014, FR-MEN-016 |
| F | achievements | FR-ACH-001, FR-ACH-002, FR-ACH-003, FR-ACH-004, FR-ACH-006, FR-ACH-007 |
| F | user_achievements | FR-ACH-002, FR-ACH-003, FR-ACH-004, FR-ACH-005, FR-ACH-006, FR-ACH-007 |
| F | certificates | FR-AUTH-013, FR-LRN-016, FR-MEN-011, FR-CERT-001, FR-CERT-002, FR-CERT-003, FR-CERT-004, FR-CERT-005, FR-CERT-006, FR-CERT-007, FR-CERT-008, FR-CERT-009, FR-ADM-001 |
| F | satisfaction_surveys | FR-AUTH-013, FR-LRN-016, FR-ADM-001 |

### 12.3 Register invarian T01 sampai T31 ke requirement

Constraint database tidak menggantikan tes aplikasi: 42 dari 84 FK dan beberapa aturan non-relasi hanya terjamin bila tes T lulus (tests/integration/README.md).

| Kode | Topik (T-REG) | Penjaga | Requirement terkait |
|---|---|---|---|
| T01 | Role dan profil | Validasi | FR-AUTH-001, FR-AUTH-002, FR-AUTH-003, FR-AUTH-009 |
| T02 | Kelayakan mentor | Validasi per request | FR-AUTH-009, FR-AUTH-011, FR-MEN-004, FR-MEN-013, FR-CLS-002, FR-ADM-003 |
| T03 | Referensi polimorfik | Validasi | FR-ACH-002, FR-ADM-002, FR-ADM-008 |
| T04 | File | Validasi | FR-AUTH-010, FR-FILE-001, FR-FILE-002, FR-MEN-002 |
| T05 | Pendaftaran kelas | Transaksi | FR-LRN-001, FR-CLS-001 |
| T06 | Roadmap dan assessment | Transaksi | FR-SA-007, FR-LRN-003 |
| T07 | Kelengkapan roadmap dan progress | Transaksi | FR-LRN-003, FR-LRN-006 |
| T08 | Penyelesaian enrollment | Transaksi | FR-LRN-013 |
| T09 | Penerbitan sertifikat | Transaksi | FR-CERT-001 |
| T10 | Cabut dan terbit ulang | Transaksi | FR-CERT-005, FR-CERT-006, FR-CERT-007 |
| T11 | Pasangan status project | Transaksi | FR-MEN-001, FR-MEN-002, FR-MEN-005, FR-MEN-007, FR-MEN-008, FR-MEN-013 |
| T12 | Finalisasi review | Transaksi | FR-MEN-006 |
| T13 | Koreksi review | Transaksi | FR-MEN-011, FR-CERT-007 |
| T14 | Batas pengiriman project | Transaksi | FR-MEN-003, FR-MEN-007, FR-MEN-009, FR-MEN-010 |
| T15 | Batas dan waktu quiz | Transaksi | FR-LRN-009, FR-LRN-010, FR-LRN-011 |
| T16 | Snapshot soal dan jawaban | Transaksi | FR-CD-001, FR-CD-002, FR-SA-004, FR-LRN-009 |
| T17 | Konten yang sudah terpakai | Validasi (opsional trigger) | FR-CLS-008, FR-ADM-006 |
| T18 | Syarat terbit kelas | Validasi | FR-CLS-004, FR-CLS-005 |
| T19 | Bank soal dan profil | Validasi | FR-CD-001, FR-CD-005, FR-CD-007, FR-SA-003, FR-ADM-006 |
| T20 | Siklus prasyarat skill | Validasi | FR-SA-002 |
| T21 | Moderasi kelas | Transaksi | FR-CLS-001, FR-CLS-006, FR-CLS-007 |
| T22 | Pergantian Main Class | Transaksi | FR-CLS-003 |
| T23 | Achievement | Transaksi | FR-ACH-002, FR-ACH-003, FR-ACH-005 |
| T24 | Penghapusan akun | Transaksi | FR-AUTH-013, FR-CERT-004, FR-CERT-009 |
| T25 | Log append-only | Konfigurasi | FR-MEN-010, FR-ADM-002, FR-ADM-007, FR-ADM-008 |
| T26 | SLA dan penjadwal | Scheduler | FR-MEN-004, FR-MEN-012 |
| T27 | Urutan kunci transaksi | Transaksi | (tidak dirujuk FR) |
| T28 | Selesai attempt | Transaksi | FR-CD-004, FR-SA-005, FR-LRN-011 |
| T29 | Ganti career path | Transaksi | FR-LRN-001, FR-LRN-002 |
| T30 | Survei kepuasan | Validasi | FR-LRN-016 |
| T31 | Autentikasi dan persetujuan | Validasi | FR-AUTH-001, FR-AUTH-004, FR-AUTH-005, FR-AUTH-006, FR-AUTH-008, FR-PUB-002 |

### 12.4 Hal yang tidak dijaga database (info)

Rentang numerik (GAP-09), aturan lintas tabel T01 sampai T31, dan sebagian aturan versi dijaga aplikasi. Kolom atribut biasa (nama, deskripsi, tanggal) dilengkapi pada DDL dan tidak mengubah relasi (ERD §1).

### 12.5 Gap skema yang menghalangi sebagian requirement

| ID | Gap | Sumber | Requirement terdampak | Catatan |
|---|---|---|---|---|
| GAP-01 | review_assignments hanya punya due_at. T26 menyebut escalate_at dan reminder_sent_at; keduanya tidak ada di DDL. | DDL 0005; REL T26 | FR-MEN-012 | Perlu keputusan: kolom baru lewat migration baru, atau penanda lain. PRD tidak menambah kolom. |
| GAP-02 | audit_logs.actor_id NOT NULL, sedangkan penjadwal dan pencatatan login (REL §8) bertindak tanpa admin. | DDL 0001; REL §8 | FR-ADM-008 | Keputusan: pelaku sistem (OD-23). |
| GAP-03 | Tidak ada penyimpanan preferensi notifikasi email. | SIT Pengaturan; DDL | FR-AUTH-012, FR-NOTIF-002 | Keputusan skema (OD-24). |
| GAP-04 | Tidak ada spesifikasi dan penyimpanan ekspor data akun. | SIT Pengaturan; REV §9 hak akses data | FR-AUTH-012 | Keputusan cakupan (OD-24). |
| GAP-05 | quiz_questions dan quiz_question_options tidak punya kolom pembahasan. | SIT Quiz; DDL 0003 | FR-LRN-012 | Keputusan skema. |
| GAP-06 | Tidak ada pelacak pengiriman email dan penanda pengingat (inaktivitas peserta 14 hari, email transaksional). | ATR §2.1; REV §9; DDL | FR-MEN-017, FR-NOTIF-002 | Keputusan skema atau mekanisme idempotensi. |
| GAP-07 | Tidak ada kolom lokasi PDF sertifikat. | REV §7.5; DDL 0006 | FR-CERT-002 | Keputusan: dibuat saat diminta atau disimpan (OD-18). |
| GAP-08 | Seed konten belum ada: tiga career path, skill, pemetaan, 36 pernyataan, bank soal, modul, materi, quiz, project, rubrik, matriks RIASEC. Migration 0007 hanya memuat 9 pengaturan dan 8 badge. | SEED 0007; REV §8 | FR-CD-001, FR-CD-013, FR-SA-003 | Pekerjaan konten (REV §12 butir 3: pembuat konten belum ditetapkan). |
| GAP-09 | Rentang numerik tidak dijaga CHECK DB (bobot RIASEC 0 sampai 5, target_level dan level 0 sampai 3, total weight_percent 100, jumlah soal minimal). Dijaga validasi aplikasi (T18, T19). | DDL 0002-0003; REL T18, T19 | FR-CD-005, FR-SA-001, FR-CLS-004 | Bukan cacat; wajib dites di aplikasi. |
| GAP-10 | Tidak ada riwayat login; users.last_login_at hanya menyimpan login terakhir, sehingga "kembali dalam 30 hari setelah registrasi" hanya dapat dihitung tepat bila dievaluasi pada hari ke-30. | REL §8; DDL 0001; REV §10 | KPI-07 | Keputusan: evaluasi terjadwal pada hari ke-30 atau tabel riwayat. |

## 13. Kebutuhan nonfungsional

| ID | Kategori | Kebutuhan | Kriteria uji | Sumber |
|---|---|---|---|---|
| NFR-SEC-001 | Keamanan | Password di-hash di server (bcrypt atau argon2); tidak ada password atau token mentah di database atau log. | Uji: kolom password_hash dan token_hash tidak berisi nilai mentah; penelusuran log tidak menemukan password. | REV §9 Keamanan; DDL auth_tokens |
| NFR-SEC-002 | Keamanan | Rate limit pada login dan pengiriman; penyimpanan rate limit berfungsi pada lingkungan serverless. | Uji: batas terlampaui menghasilkan penolakan, dan hitungan konsisten antar instance (OD-16). | REV §9; R-07 |
| NFR-SEC-003 | Keamanan | Setiap rute dan aksi server memeriksa role dan status dari database, termasuk rute admin dan mentor. | Matriks uji per role (FR-AUTH-009) lulus. | REL T01, T02; ERD §2 perubahan 2 |
| NFR-SEC-004 | Keamanan | HTTPS, rahasia di environment variable, validasi input di server, backup berkala. | Pemeriksaan konfigurasi staging dan production; tidak ada rahasia di repository. | REV §9 |
| NFR-SEC-005 | Keamanan | status_history dan audit_logs append-only: pengguna database aplikasi hanya punya INSERT dan SELECT. | Percobaan UPDATE dan DELETE oleh pengguna aplikasi ditolak MySQL. | REL T25 |
| NFR-PRIV-001 | Privasi | Persetujuan terhadap kebijakan privasi dan syarat dicatat saat registrasi dengan versi dokumen (UU No. 27 Tahun 2022). | Registrasi tanpa persetujuan ditolak; consents tercatat dengan versi. | REV §9 Privasi data; REL T31 |
| NFR-PRIV-002 | Privasi | Hak akses dan hapus data; pengumpulan data seperlunya; hasil assessment diperlakukan sebagai data pribadi. | Hapus akun menganonimkan semua data pada FR-AUTH-013; ekspor data lihat GAP-04. | REV §9; REL T24 |
| NFR-A11Y-001 | Aksesibilitas | Kontras warna memadai, label pada semua field form, navigasi keyboard penuh. | Audit manual dengan daftar periksa WCAG 2.1 AA pada halaman publik dan peserta; semua field punya label; seluruh alur utama dapat dijalankan tanpa mouse. (Tingkat WCAG adalah penetapan PRD untuk membuat kriteria teruji; sumber hanya menyebut "memadai".) | REV §9 Aksesibilitas |
| NFR-PERF-001 | Performa | Halaman ringan untuk koneksi seluler dan desain responsif mobile-first. | Target kuantitatif belum ditetapkan sumber (OD-19). Sementara: halaman publik dan peserta dapat dipakai penuh pada lebar 360 px tanpa gulir horizontal. | REV §9; REV §9 Frontend |
| NFR-REL-001 | Keandalan | Transaksi yang menyentuh banyak tabel mengunci dalam urutan: enrollment, module_progress, project_progress, submission, review_assignment, review, certificate. | Uji konkurensi finalisasi review dan kirim ulang bersamaan: tanpa deadlock. | REL T27 |
| NFR-REL-002 | Keandalan | Perubahan skema hanya lewat migration maju-saja; migration yang sudah dikomit tidak diubah; versi MySQL sama (8.4.x) di lokal, staging, production. | db:check-immutable lulus; runner menolak versi di luar 8.4.x. | docs/MIGRATIONS.md; REV §9 |
| NFR-REL-003 | Keandalan | Waktu disimpan UTC; batas harian dihitung hari kalender WIB. | Uji sekitar 00:00 WIB pada batas quiz harian (FR-LRN-010). | ATR §1 |
| NFR-OBS-001 | Pemantauan | Error tracking dan analitik dasar. | Galat tak tertangani di staging muncul di alat pelacak (penyedia: OD-16). | REV §9 Monitoring |
| NFR-DEP-001 | Deployment | Aplikasi di Vercel; MySQL 8.4.x terkelola; object storage; staging dan production terpisah; CI/CD dari Git; domain dengan HTTPS. | Deploy dari branch utama ke staging otomatis; production terpisah; DB production 8.4.x. | REV §9 Hosting |
| NFR-TST-001 | Pengujian | Unit test logika skor dan skill gap; tes integrasi untuk setiap T01 sampai T31 (minimal satu berkas bernama memuat kodenya); uji end-to-end alur utama; uji per role; UAT 5 sampai 10 pengguna dan mentor. | Setiap kode T punya berkas tes yang lulus; laporan UAT tersedia. | REV §9 Testing; tests/integration/README.md |

## 14. Acceptance criteria yang dapat diuji

Kriteria direkonstruksi dari baseline v0.1.0 (tabel terstruktur, 241 baris). Teks kriteria dicocokkan dengan §14 versi 0.2.1 yang rusak karena konversi PDF: kumpulan kata identik, hanya urutan kolom yang berbeda. Kriteria yang menyebut OD, GAP, atau "tidak tertulis di sumber" tidak boleh dianggap lulus sebelum keputusan terkait dibuat.

### 14.1 AUTH

| ID | Requirement | Kriteria |
|---|---|---|
| AC-AUTH-001.1 | FR-AUTH-001 | Registrasi valid membuat 1 baris users, 1 profiles, 2 consents, 1 auth_tokens; semua ada atau semua tidak ada bila salah satu insert gagal. |
| AC-AUTH-001.2 | FR-AUTH-001 | Registrasi tanpa persetujuan syarat dan kebijakan privasi ditolak dan tidak membuat baris apa pun. |
| AC-AUTH-001.3 | FR-AUTH-001 | Email yang sudah terdaftar ditolak oleh UNIQUE users.email; respons ke pengguna tidak membocorkan apakah email sudah ada (pesan yang ditampilkan: OD-06). |
| AC-AUTH-002.1 | FR-AUTH-002 | Registrasi mentor membuat users (MENTOR) dan mentor_profiles (PENDING) dalam satu transaksi. |
| AC-AUTH-002.2 | FR-AUTH-002 | Akun role MENTOR tanpa mentor_profiles tidak dapat terbentuk lewat aplikasi, dan akun role USER tidak dapat memiliki mentor_profiles (uji T01 pada lapisan aplikasi, karena DB saja menerima keduanya). |
| AC-AUTH-003.1 | FR-AUTH-003 | Permintaan registrasi dengan role ADMIN ditolak dengan status 4xx dan tidak membuat baris. |
| AC-AUTH-003.2 | FR-AUTH-003 | Prosedur pembuatan admin tersedia sebagai langkah operasional di luar halaman publik (bentuk prosedur: lihat OD-16). |
| AC-AUTH-004.1 | FR-AUTH-004 | Token valid: status menjadi ACTIVE, email_verified_at terisi, used_at terisi. |
| AC-AUTH-004.2 | FR-AUTH-004 | Token dipakai dua kali, token kedaluwarsa, dan token tidak dikenal masing-masing ditolak. |
| AC-AUTH-004.3 | FR-AUTH-004 | Tidak ada kolom atau log yang menyimpan token mentah (hanya hash 64 karakter). |
| AC-AUTH-005.1 | FR-AUTH-005 | Setelah permintaan kirim ulang, tautan lama ditolak dan tautan baru diterima. |
| AC-AUTH-005.2 | FR-AUTH-005 | Permintaan untuk akun yang sudah ACTIVE tidak mengubah status apa pun. |
| AC-AUTH-006.1 | FR-AUTH-006 | Login sukses mengisi last_login_at dengan waktu login. |
| AC-AUTH-006.2 | FR-AUTH-006 | Password salah, email tidak dikenal, dan akun SUSPENDED menghasilkan penolakan; pengguna yang sudah login dan membuka /login atau /register diarahkan ke beranda role-nya. |
| AC-AUTH-006.3 | FR-AUTH-006 | Akun UNVERIFIED tidak dapat membuka area /app (Sitemap: area /app wajib email terverifikasi). |
| AC-AUTH-007.1 | FR-AUTH-007 | Login Google untuk email yang sudah terhubung membuat sesi dengan role yang benar. |
| AC-AUTH-007.2 | FR-AUTH-007 | Satu akun Google tidak dapat terhubung ke dua users, dan satu users tidak dapat memiliki dua akun dengan provider yang sama. |
| AC-AUTH-007.3 | FR-AUTH-007 | Perilaku untuk email Google yang belum terdaftar belum ditetapkan sumber (OD-07); requirement ini tidak boleh dianggap selesai sebelum OD-07 diputuskan, karena registrasi wajib mencatat persetujuan (FR-AUTH-001). |
| AC-AUTH-008.1 | FR-AUTH-008 | Reset dengan token valid mengganti password_hash; password lama tidak lagi bisa login. |
| AC-AUTH-008.2 | FR-AUTH-008 | Token dipakai dua kali atau kedaluwarsa ditolak. |
| AC-AUTH-008.3 | FR-AUTH-008 | Permintaan reset untuk email tak dikenal tidak membocorkan keberadaan akun. |
| AC-AUTH-009.1 | FR-AUTH-009 | Matriks uji: tiap rute /app, /mentor, /admin dipanggil dengan tiga role dan tanpa login; hanya kombinasi sah yang berhasil, sisanya 403 atau redirect login. |
| AC-AUTH-009.2 | FR-AUTH-009 | Mentor PENDING, REJECTED, atau SUSPENDED ditolak membuat kelas, menerima assignment, dan memfinalkan review (T02). |
| AC-AUTH-009.3 | FR-AUTH-009 | MySQL tidak punya Row Level Security, sehingga pemeriksaan ini harus ada di lapisan server dan diuji di lapisan API. |
| AC-AUTH-010.1 | FR-AUTH-010 | Perubahan tersimpan di profiles dan tampil kembali setelah muat ulang. |
| AC-AUTH-010.2 | FR-AUTH-010 | Avatar hanya dapat memakai file milik pengguna itu dengan purpose AVATAR (FR-FILE-002). |
| AC-AUTH-011.1 | FR-AUTH-011 | Mentor PENDING dapat membuka halaman ini dan tidak dapat membuka halaman mentor lain. |
| AC-AUTH-011.2 | FR-AUTH-011 | Mentor REJECTED dapat mengubah profil dan mengajukan ulang; pengajuan ulang mengembalikan verification_status ke PENDING dan tercatat di status_history (aturan pengajuan ulang: ATR §2.2). |
| AC-AUTH-012.1 | FR-AUTH-012 | Ubah password menyimpan hash baru dan password lama tidak lagi dapat dipakai login. |
| AC-AUTH-012.2 | FR-AUTH-012 | Penyimpanan preferensi notifikasi email dan permintaan ekspor data tidak punya tabel atau kolom di skema (GAP-03, GAP-04); dua fungsi itu belum dapat dipenuhi sebelum ada keputusan skema. |
| AC-AUTH-013.1 | FR-AUTH-013 | Setelah hapus akun, tidak ada nama atau email asli pada users, profiles, certificates.holder_name, satisfaction_surveys.comment, dan files milik akun itu. |
| AC-AUTH-013.2 | FR-AUTH-013 | Halaman verifikasi sertifikat milik akun itu tidak menampilkan nama dan menjelaskan bahwa data pemilik telah dihapus. |
| AC-AUTH-013.3 | FR-AUTH-013 | Akun DELETED tidak dapat login dan baris status_history serta audit_logs tidak dihapus. |

### 14.2 FILE

| ID | Requirement | Kriteria |
|---|---|---|
| AC-FILE-001.1 | FR-FILE-001 | File 10 MB diterima dan file lebih dari 10 MB ditolak, baik oleh pemeriksaan sebelum unggah maupun pemeriksaan sesudah unggah. |
| AC-FILE-001.2 | FR-FILE-001 | File dengan MIME di luar daftar putih ditolak. |
| AC-FILE-001.3 | FR-FILE-001 | Setiap unggahan sukses menghasilkan satu baris files dengan storage_key unik. |
| AC-FILE-001.4 | FR-FILE-001 | Penyedia object storage belum dipilih (OD-16); requirement ini tidak dapat diuji end-to-end sebelum itu. |
| AC-FILE-002.1 | FR-FILE-002 | Memakai file milik pengguna lain sebagai avatar atau pengiriman ditolak. |
| AC-FILE-002.2 | FR-FILE-002 | Memakai file dengan purpose yang salah (misal SUBMISSION sebagai avatar) ditolak. |

### 14.3 PUB

| ID | Requirement | Kriteria |
|---|---|---|
| AC-PUB-001.1 | FR-PUB-001 | Halaman dapat dibuka tanpa login dan memuat tautan ke /register, /login, dan /verify. |
| AC-PUB-002.1 | FR-PUB-002 | Versi yang tampil pada halaman sama dengan consents.document_version yang tercatat untuk registrasi baru. |
| AC-PUB-002.2 | FR-PUB-002 | Isi hukum kedua dokumen belum ada di sumber manapun (OD-19); PRD hanya mewajibkan halamannya. |
| AC-PUB-003.1 | FR-PUB-003 | Rute tidak ada mengembalikan 404 dan rute area lain milik role berbeda mengembalikan 403 dengan halaman yang jelas. |

### 14.4 CD

| ID | Requirement | Kriteria |
|---|---|---|
| AC-CD-001.1 | FR-CD-001 | Dengan 36 pernyataan aktif (6 per dimensi) sesi dibuat; dengan 35 atau 37 aktif, atau distribusi tidak 6/6/6/6/6/6, sesi tidak dibuat. |
| AC-CD-001.2 | FR-CD-001 | Isi 36 pernyataan belum ada di sumber manapun (GAP-08); PRD tidak menuliskan teksnya. |
| AC-CD-002.1 | FR-CD-002 | Memuat halaman tiga kali menghasilkan 36 pernyataan yang sama dan urutan yang sama. |
| AC-CD-002.2 | FR-CD-002 | Memulai attempt kedua saat satu masih IN_PROGRESS ditolak oleh UNIQUE open_user_key. |
| AC-CD-002.3 | FR-CD-002 | Jawaban tersimpan otomatis dan tetap ada setelah pengguna keluar lalu kembali. |
| AC-CD-003.1 | FR-CD-003 | Nilai di luar 1 sampai 5 ditolak oleh CHECK discovery_answers.value; NULL berarti belum dijawab. |
| AC-CD-004.1 | FR-CD-004 | Dengan semua jawaban 1, setiap dimensi bernilai 6; dengan semua jawaban 5, setiap dimensi bernilai 30. |
| AC-CD-004.2 | FR-CD-004 | Permintaan menyelesaikan attempt dengan satu jawaban kosong ditolak dan status tetap IN_PROGRESS. |
| AC-CD-004.3 | FR-CD-004 | Setelah selesai: status COMPLETED, completed_at terisi, dan simpan jawaban sesudahnya ditolak. |
| AC-CD-005.1 | FR-CD-005 | Kasus uji ATR §5.4: jumlah R 12, I 26, A 20, S 15, E 10, C 22 terhadap matriks versi usulan menghasilkan r 0,930 / 0,728 / 0,362 dan kecocokan 96,5 / 86,4 / 68,1 persen (Web Developer, Data Analyst, UI/UX Designer), toleransi pembulatan 0,001 untuk r. |
| AC-CD-005.2 | FR-CD-005 | Bobot profil di luar 0 sampai 5 tidak dapat disimpan; DB tidak punya CHECK untuk ini sehingga validasi ada di aplikasi (T19). |
| AC-CD-006.1 | FR-CD-006 | discovery_recommendations berisi paling banyak 3 baris per attempt dengan rank_no unik, urut menurun menurut kecocokan. |
| AC-CD-006.2 | FR-CD-006 | profile_version merujuk path_riasec_profiles(career_path_id, version) yang ada (FK komposit). |
| AC-CD-006.3 | FR-CD-006 | Aturan seri belum jelas: ATR menyebut "urutan path yang berlaku" tanpa mendefinisikannya (OD-08). |
| AC-CD-007.1 | FR-CD-007 | Semua jawaban 3 (semua dimensi 18) menghasilkan 0 baris discovery_recommendations dan pesan penjelasan. |
| AC-CD-007.2 | FR-CD-007 | Menyimpan profil path dengan enam bobot sama ditolak (T19). |
| AC-CD-008.1 | FR-CD-008 | Mengubah matriks menambah baris versi baru dan tidak mengubah discovery_recommendations yang sudah ada. |
| AC-CD-008.2 | FR-CD-008 | Dua versi is_current untuk path yang sama ditolak oleh UNIQUE current_key. |
| AC-CD-009.1 | FR-CD-009 | Setelah dua attempt COMPLETED, halaman rekomendasi menampilkan hasil attempt kedua dan riwayat menampilkan keduanya. |
| AC-CD-010.1 | FR-CD-010 | Disclaimer tampil pada halaman instrumen dan halaman rekomendasi. |
| AC-CD-010.2 | FR-CD-010 | Tidak ada teks antarmuka atau dokumen yang menyebut instrumen "tervalidasi" atau "tes psikologi". |
| AC-CD-011.1 | FR-CD-011 | Pengguna dapat membuat enrollment ke path di luar 3 rekomendasi. |
| AC-CD-012.1 | FR-CD-012 | Katalog hanya menampilkan path is_active = 1 dan detail path menampilkan daftar skill dengan jenis dan level target. |
| AC-CD-013.1 | FR-CD-013 | Setelah seed konten, career_paths aktif berjumlah 3 dengan nama di atas dan masing-masing punya satu path_riasec_profiles is_current. |
| AC-CD-013.2 | FR-CD-013 | Nilai matriks pada ATR §5.2 adalah usulan awal dan belum divalidasi mentor atau praktisi (OD-14). Seed konten belum ada di repository (GAP-08). |
| AC-CD-014.1 | FR-CD-014 | Riwayat menampilkan semua attempt discovery dan assessment COMPLETED milik pengguna beserta tanggal, dan setiap perubahan status enrollment dari status_history. |

### 14.5 SA

| ID | Requirement | Kriteria |
|---|---|---|
| AC-SA-001.1 | FR-SA-001 | Pemetaan baru tanpa nilai eksplisit memakai default di atas; admin dapat mengubah target dan bobot per path. |
| AC-SA-001.2 | FR-SA-001 | Pasangan (path, skill) ganda ditolak oleh PRIMARY KEY. |
| AC-SA-001.3 | FR-SA-001 | Rentang level target 0 sampai 3 tidak dijaga CHECK DB; validasi di aplikasi. |
| AC-SA-002.1 | FR-SA-002 | A butuh B, B butuh C, C butuh A: penyimpanan yang menutup siklus ditolak. |
| AC-SA-002.2 | FR-SA-002 | Prasyarat ke skill di luar path ditolak oleh FK komposit; skill sebagai prasyarat dirinya sendiri ditolak oleh CHECK. |
| AC-SA-003.1 | FR-SA-003 | Menyimpan atau mengaktifkan soal sehingga skill punya kurang dari 8 soal aktif ditolak oleh validasi. |
| AC-SA-003.2 | FR-SA-003 | Dua opsi benar pada satu soal ditolak oleh UNIQUE correct_key. |
| AC-SA-003.3 | FR-SA-003 | Isi bank soal belum ada di repository (GAP-08). |
| AC-SA-004.1 | FR-SA-004 | Membuka halaman tiga kali menampilkan urutan dan soal identik. |
| AC-SA-004.2 | FR-SA-004 | Attempt IN_PROGRESS kedua untuk (user, path) yang sama ditolak oleh UNIQUE. |
| AC-SA-004.3 | FR-SA-004 | Jumlah soal per skill yang berlaku disalin ke questions_per_skill. Nilai 5 soal per skill dari bank minimal 8 adalah keputusan pemilik yang tidak tertulis di dokumen yang tersedia (OD-05). |
| AC-SA-005.1 | FR-SA-005 | Opsi milik soal lain ditolak oleh FK komposit. |
| AC-SA-005.2 | FR-SA-005 | Selesaikan dua kali dan ubah jawaban setelah selesai: keduanya ditolak (T28). |
| AC-SA-005.3 | FR-SA-005 | Tiap skill di path menghasilkan satu baris skill_assessment_results (attempt_id, skill_id) dengan correct_count dan total_count. |
| AC-SA-006.1 | FR-SA-006 | Batas diuji: skor 24 dan 25, 49 dan 50, 74 dan 75 menghasilkan level 0/1, 1/2, 2/3. |
| AC-SA-006.2 | FR-SA-006 | Skor dihitung dari correct_count / total_count x 100 (rumus turunan dari kolom hasil; rumus eksplisit tidak tertulis di sumber, lihat OD-09). |
| AC-SA-007.1 | FR-SA-007 | Roadmap yang dibuat tanpa assessment memiliki assessment_attempt_id NULL dan semua roadmap_items dengan gap = target skill. |
| AC-SA-008.1 | FR-SA-008 | Mengulang pada hari ke-6 ditolak dan pada hari ke-7 diterima (batas dihitung dari assessment sebelumnya; titik acuan waktu lihat OD-10). |
| AC-SA-008.2 | FR-SA-008 | Setelah ulang, roadmap lama menjadi ARCHIVED, roadmap baru ACTIVE, dan module_progress yang sudah COMPLETED tidak berubah. |
| AC-SA-009.1 | FR-SA-009 | Contoh ATR §4.3 (Web Developer): JavaScript gap 1 prioritas 2; React gap 2 prioritas 4; REST API & DB gap 2 prioritas 4; Git gap 1 prioritas 1; Deployment gap 1 prioritas 1; HTML & CSS gap 0. |
| AC-SA-009.2 | FR-SA-009 | Skill yang modulnya sudah COMPLETED di path lain menghasilkan gap 0 pada path baru. |
| AC-SA-010.1 | FR-SA-010 | Halaman menampilkan level, target, gap, dan prioritas untuk semua skill path aktif pengguna, urut menurun menurut prioritas. |

### 14.6 LRN

| ID | Requirement | Kriteria |
|---|---|---|
| AC-LRN-001.1 | FR-LRN-001 | Mendaftar ke kelas DRAFT, PENDING_MODERATION, REJECTED, atau ARCHIVED ditolak. |
| AC-LRN-001.2 | FR-LRN-001 | Akun MENTOR atau ADMIN tidak dapat membuat enrollment (DB tidak menjaga ini, uji T05). |
| AC-LRN-001.3 | FR-LRN-001 | Dua permintaan paralel dari satu pengguna: satu berhasil, satu gagal oleh UNIQUE active_user_key. |
| AC-LRN-002.1 | FR-LRN-002 | Setelah ganti path: tepat satu enrollment ACTIVE, enrollment lama ARCHIVED dengan module_progress utuh. |
| AC-LRN-002.2 | FR-LRN-002 | Kegagalan di tengah transaksi tidak menyisakan dua enrollment ACTIVE maupun nol enrollment ACTIVE. |
| AC-LRN-002.3 | FR-LRN-002 | Mengaktifkan kembali enrollment ARCHIVED tidak membuat baris enrollments kedua untuk kelas yang sama. |
| AC-LRN-003.1 | FR-LRN-003 | Membuat roadmap dengan assessment milik pengguna lain atau path lain ditolak (T06). |
| AC-LRN-003.2 | FR-LRN-003 | Jumlah roadmap_items sama dengan jumlah modul aktif kelas; tiap item punya satu module_progress. |
| AC-LRN-003.3 | FR-LRN-003 | Roadmap ACTIVE kedua untuk enrollment yang sama ditolak oleh UNIQUE active_enrollment_key. |
| AC-LRN-004.1 | FR-LRN-004 | Contoh ATR §4.3 (HTML & CSS mastered): urutan JavaScript, React, REST API & DB, Git & GitHub, Deployment. |
| AC-LRN-004.2 | FR-LRN-004 | Contoh jaringan ATR §4.3 (Routing gap 2, Security gap 3, Switching gap 1, target 3, semua Inti tanpa prasyarat) menghasilkan Security, Routing, Switching. |
| AC-LRN-004.3 | FR-LRN-004 | Dua item seri prioritas diurutkan menurut modules.position. |
| AC-LRN-005.1 | FR-LRN-005 | Pada modul mastered, project_progress langsung AVAILABLE tanpa quiz lulus. |
| AC-LRN-005.2 | FR-LRN-005 | Enrollment tidak menjadi COMPLETED sebelum project modul mastered berstatus APPROVED. |
| AC-LRN-005.3 | FR-LRN-005 | Sumber bertentangan: REV §3.3 menyebut proyek modul mastered sebagai opsional; ATR menyebutnya wajib (OD-04). PRD mengikuti ATR sesuai klausul "dokumen ini yang berlaku untuk logika dan status", dan menandai konflik. |
| AC-LRN-006.1 | FR-LRN-006 | Setelah modul baru terbit, roadmap_items dan module_progress enrollment lama tidak berubah sampai peserta menjalankan "Perbarui roadmap". |
| AC-LRN-006.2 | FR-LRN-006 | Setelah "Perbarui roadmap", baris baru muncul dan progress lama utuh. |
| AC-LRN-007.1 | FR-LRN-007 | Modul dengan prasyarat belum COMPLETED tetap LOCKED dan permintaan membuka materinya ditolak. |
| AC-LRN-007.2 | FR-LRN-007 | Menyelesaikan materi terakhir, quiz lulus, dan project APPROVED mengubah status ke COMPLETED dan mengisi completed_at. |
| AC-LRN-008.1 | FR-LRN-008 | Materi ke-2 tidak dapat dibuka sebelum materi ke-1 ditandai selesai. |
| AC-LRN-008.2 | FR-LRN-008 | Material_progress tidak dapat menautkan materi dari modul lain (FK komposit). |
| AC-LRN-009.1 | FR-LRN-009 | Membuka halaman quiz berulang menampilkan soal dan urutan yang sama. |
| AC-LRN-009.2 | FR-LRN-009 | Attempt IN_PROGRESS kedua untuk module_progress yang sama ditolak oleh UNIQUE open_key. |
| AC-LRN-009.3 | FR-LRN-009 | Quiz tanpa batas waktu memiliki deadline_at NULL. |
| AC-LRN-009.4 | FR-LRN-009 | Nilai questions_per_attempt belum ditetapkan di sumber (OD-13). |
| AC-LRN-010.1 | FR-LRN-010 | Empat permintaan mulai paralel: tepat 3 berhasil. |
| AC-LRN-010.2 | FR-LRN-010 | Percobaan ke-4 pada hari yang sama ditolak, dan percobaan pertama pada hari kalender WIB berikutnya diterima (uji di sekitar 00:00 WIB). |
| AC-LRN-011.1 | FR-LRN-011 | Skor 69,99 menjadi FAILED dan 70 menjadi PASSED pada quiz dengan pass_percent 70. |
| AC-LRN-011.2 | FR-LRN-011 | Submit setelah deadline_at dinilai dengan timed_out = 1. |
| AC-LRN-011.3 | FR-LRN-011 | Gagal pada percobaan berikutnya tidak mengubah status lulus yang sudah ada pada modul. |
| AC-LRN-012.1 | FR-LRN-012 | Hasil (skor, lulus atau tidak, benar atau salah per soal) tampil setelah attempt selesai. |
| AC-LRN-012.2 | FR-LRN-012 | Skema tidak memiliki kolom pembahasan pada quiz_questions atau quiz_question_options (GAP-05); bagian "pembahasan" belum dapat dipenuhi tanpa keputusan skema. |
| AC-LRN-013.1 | FR-LRN-013 | Modul terakhir approved: enrollment menjadi COMPLETED dan completed_at terisi. |
| AC-LRN-013.2 | FR-LRN-013 | Satu modul belum selesai: enrollment tetap ACTIVE. |
| AC-LRN-013.3 | FR-LRN-013 | Modul yang dinonaktifkan sebelum selesai tidak menghalangi COMPLETED. |
| AC-LRN-014.1 | FR-LRN-014 | Daftar modul urut menurut roadmap_items.position dan status tiap modul sama dengan module_progress.status. |
| AC-LRN-015.1 | FR-LRN-015 | Progress keseluruhan yang tampil sama dengan jumlah module_progress COMPLETED dibanding jumlah modul aktif pada roadmap ACTIVE (definisi persentase ini turunan PRD). |
| AC-LRN-016.1 | FR-LRN-016 | Mengisi survei sebelum enrollment COMPLETED ditolak; mengisi dua kali ditolak oleh UNIQUE enrollment_id; rating 0 dan 6 ditolak oleh CHECK. |

### 14.7 MEN

| ID | Requirement | Kriteria |
|---|---|---|
| AC-MEN-001.1 | FR-MEN-001 | Mengirim project saat LOCKED ditolak. |
| AC-MEN-001.2 | FR-MEN-001 | Quiz PASSED mengubah project_progress menjadi AVAILABLE dan mencatat status_history. |
| AC-MEN-002.1 | FR-MEN-002 | Pengiriman pertama memiliki attempt_no 1 dan project_progress menjadi SUBMITTED. |
| AC-MEN-002.2 | FR-MEN-002 | Pengiriman kedua saat yang pertama belum REVIEWED ditolak oleh UNIQUE open_progress_key. |
| AC-MEN-002.3 | FR-MEN-002 | Rubrik yang diubah setelah pengiriman tidak mengubah submissions.rubric_id pengiriman itu. |
| AC-MEN-003.1 | FR-MEN-003 | Pengiriman ke-5 ditolak pada project dengan max_attempts 4. |
| AC-MEN-003.2 | FR-MEN-003 | Istilah "maksimal revisi 3" pada Sitemap dan "4 pengiriman" pada Aturan menunjuk batas yang sama dan tidak boleh ditulis sebagai dua batas berbeda di antarmuka. |
| AC-MEN-004.1 | FR-MEN-004 | Submission baru menghasilkan tepat satu review_assignments ACTIVE untuk pemilik kelas. |
| AC-MEN-004.2 | FR-MEN-004 | Assignment ke mentor PENDING, REJECTED, atau SUSPENDED ditolak (T02). |
| AC-MEN-004.3 | FR-MEN-004 | Definisi hari kerja (Senin sampai Jumat WIB, tanpa kalender libur nasional) tidak tertulis di sumber (OD-10). |
| AC-MEN-005.1 | FR-MEN-005 | Membuka review mengubah status ke IN_REVIEW dan mentor lain tidak dapat mengambil submission yang sama. |
| AC-MEN-006.1 | FR-MEN-006 | Rubrik default 30/40/15/15 dengan skor 80/70/60/90 menghasilkan total 74,5 dan verdict REVISION; skor 75 pada semua kriteria menghasilkan 75 dan APPROVED. |
| AC-MEN-006.2 | FR-MEN-006 | Finalisasi dengan kriteria kurang dari jumlah kriteria rubrik, skor di luar 0 sampai 100, atau mengubah review FINAL: semuanya ditolak. |
| AC-MEN-006.3 | FR-MEN-006 | Verdict tidak dapat diisi manual berbeda dari hasil perhitungan. |
| AC-MEN-006.4 | FR-MEN-006 | Rumus total skor tertimbang (jumlah skor x bobot / 100) adalah turunan dari weight_percent dan skor 0-100; tidak tertulis eksplisit di sumber (OD-09). |
| AC-MEN-007.1 | FR-MEN-007 | Tabel uji transisi: attempt 1 skor 74 menjadi REVISION_REQUESTED; attempt 4 skor 74 menjadi REVISION_LIMIT; attempt 1 skor 75 menjadi APPROVED. |
| AC-MEN-007.2 | FR-MEN-007 | Setelah setiap transisi, query konsistensi pasangan status tidak menemukan baris tidak sah (T11). |
| AC-MEN-007.3 | FR-MEN-007 | Transisi di luar tabel ATR §2.1 ditolak oleh server. |
| AC-MEN-008.1 | FR-MEN-008 | Setelah kirim ulang, submission lama tidak dapat diubah dan current_attempt_no bertambah tepat 1. |
| AC-MEN-009.1 | FR-MEN-009 | Jatah +2 pada max_attempts 4 menjadi 6 dan pengiriman ke-5 diterima; alasan tercatat di status_history. |
| AC-MEN-009.2 | FR-MEN-009 | Peserta sendiri tidak dapat menaikkan max_attempts. |
| AC-MEN-010.1 | FR-MEN-010 | Peserta dan mentor tidak dapat mengubah project APPROVED; admin dapat dengan alasan wajib. |
| AC-MEN-010.2 | FR-MEN-010 | Pembukaan kembali tanpa alasan ditolak dan setiap pembukaan menghasilkan baris audit_logs. |
| AC-MEN-011.1 | FR-MEN-011 | Koreksi pada submission lama atau oleh mentor ditolak. |
| AC-MEN-011.2 | FR-MEN-011 | Review lama tetap tersimpan dengan status SUPERSEDED dan superseded_by terisi (CHECK reviews). |
| AC-MEN-012.1 | FR-MEN-012 | Memajukan jam uji: pengingat muncul pada hari kerja ke-2, eskalasi pada hari kerja ke-5, dan tidak terkirim ganda pada eksekusi penjadwal berikutnya. |
| AC-MEN-012.2 | FR-MEN-012 | Skema review_assignments hanya punya due_at; tidak ada kolom penanda pengingat atau eskalasi terkirim (GAP-01). Requirement ini tidak dapat dijamin tepat-sekali sebelum GAP-01 diputuskan. |
| AC-MEN-012.3 | FR-MEN-012 | Penjadwal di Vercel belum dipilih (OD-16). |
| AC-MEN-013.1 | FR-MEN-013 | Setelah pengalihan: tepat satu assignment ACTIVE untuk submission itu dengan mentor baru; assignment lama REASSIGNED. |
| AC-MEN-013.2 | FR-MEN-013 | Pengalihan ke mentor non-VERIFIED ditolak (T02). |
| AC-MEN-014.1 | FR-MEN-014 | Antrian hanya memuat submission dari kelas milik mentor itu atau yang dialihkan kepadanya, masing-masing dengan sisa waktu SLA. |
| AC-MEN-015.1 | FR-MEN-015 | Mentor hanya melihat peserta yang enrollment-nya ada di kelas miliknya. |
| AC-MEN-016.1 | FR-MEN-016 | Label status sesuai pemetaan: SUBMITTED Menunggu, IN_REVIEW Direview, REVISION_REQUESTED Revisi, APPROVED Approved, REVISION_LIMIT Butuh tindak lanjut. |
| AC-MEN-016.2 | FR-MEN-016 | Skor per kriteria dan feedback yang tampil berasal dari review FINAL submission itu. |
| AC-MEN-017.1 | FR-MEN-017 | Peserta pada REVISION_REQUESTED tanpa pengiriman baru selama 14 hari menerima tepat satu pengingat. |
| AC-MEN-017.2 | FR-MEN-017 | Tidak ada penanda terkirim di skema (GAP-06), sehingga "tepat satu" belum dapat dijamin. |

### 14.8 CLS

| ID | Requirement | Kriteria |
|---|---|---|
| AC-CLS-001.1 | FR-CLS-001 | Transisi di luar daftar ditolak; setiap transisi sah menambah baris status_history dengan pelaku dan status asal-tujuan. |
| AC-CLS-001.2 | FR-CLS-001 | Kelas ARCHIVED tidak menerima pendaftar baru dan peserta yang berjalan boleh melanjutkan. |
| AC-CLS-002.1 | FR-CLS-002 | Mentor PENDING, REJECTED, atau SUSPENDED ditolak membuat kelas (T02). |
| AC-CLS-003.1 | FR-CLS-003 | Menerbitkan kelas kedua untuk path yang sama tanpa mengarsipkan yang lama gagal oleh UNIQUE published_path_key. |
| AC-CLS-003.2 | FR-CLS-003 | Pergantian kelas utama tidak mengubah class_id pada enrollments yang berjalan. |
| AC-CLS-004.1 | FR-CLS-004 | Dua modul aktif dengan skill yang sama dalam satu kelas ditolak oleh UNIQUE active_skill_key. |
| AC-CLS-004.2 | FR-CLS-004 | Modul dengan skill di luar path kelas ditolak oleh FK komposit. |
| AC-CLS-004.3 | FR-CLS-004 | Rubrik dengan total weight_percent bukan 100 tidak dapat dipakai untuk mengajukan moderasi (T18). |
| AC-CLS-005.1 | FR-CLS-005 | Pengajuan dengan satu syarat kurang ditolak dan respons memuat daftar kekurangan. |
| AC-CLS-005.2 | FR-CLS-005 | Quiz dengan 9 soal aktif menggagalkan pengajuan dan 10 soal meloloskan syarat quiz. |
| AC-CLS-006.1 | FR-CLS-006 | Penolakan tanpa notes ditolak oleh CHECK. |
| AC-CLS-006.2 | FR-CLS-006 | Kegagalan di tengah transaksi menyisakan kedua tabel pada keadaan lama. |
| AC-CLS-006.3 | FR-CLS-006 | Dua class_moderations PENDING untuk satu kelas ditolak oleh UNIQUE open_class_key. |
| AC-CLS-007.1 | FR-CLS-007 | Perubahan substantif mengubah status kelas ke PENDING_MODERATION dan membuat baris class_moderations PENDING. |
| AC-CLS-007.2 | FR-CLS-007 | Daftar perubahan yang termasuk substantif belum didefinisikan di sumber (OD-11); tidak dapat diuji sebelum itu. |
| AC-CLS-008.1 | FR-CLS-008 | Mengubah teks soal yang pernah masuk attempt ditolak; menghapusnya gagal oleh FK RESTRICT. |
| AC-CLS-008.2 | FR-CLS-008 | Mengubah rubrik membuat versi baru (rubrics.version) dan submission lama tetap merujuk versi lamanya. |
| AC-CLS-009.1 | FR-CLS-009 | Dashboard mentor menampilkan jumlah submission ACTIVE miliknya dan sisa waktu sampai due_at. |

### 14.9 ACH

| ID | Requirement | Kriteria |
|---|---|---|
| AC-ACH-001.1 | FR-ACH-001 | Setelah migration 0007, achievements berisi tepat 8 baris dengan kode di atas. |
| AC-ACH-001.2 | FR-ACH-001 | Kondisi: PERFECT_QUIZ SCORE_AT_LEAST 100; CLEAN_PASS ATTEMPT_AT_MOST 1; MODULE_3 COUNT_AT_LEAST 3; lainnya FIRST_TIME. |
| AC-ACH-002.1 | FR-ACH-002 | Event yang sama diproses dua kali menghasilkan satu baris user_achievements (PK user_id + achievement_id). |
| AC-ACH-002.2 | FR-ACH-002 | Setiap pemberian mengisi source_type dan source_id yang menunjuk baris sumber (divalidasi aplikasi, T03). |
| AC-ACH-002.3 | FR-ACH-002 | Setiap pemberian membuat satu notifikasi dalam aplikasi. |
| AC-ACH-003.1 | FR-ACH-003 | Skor 100 persen pada percobaan kedua memberi badge; skor 99 persen tidak. |
| AC-ACH-003.2 | FR-ACH-003 | Salinan lama Aturan menyebut "percobaan pertama" (OD-02); seed dan ERD §2 perubahan 5 menetapkan percobaan mana pun dan itu yang dipakai PRD. |
| AC-ACH-004.1 | FR-ACH-004 | Menambah badge baru tidak membuat baris user_achievements untuk event yang sudah lewat. |
| AC-ACH-004.2 | FR-ACH-004 | Mekanisme backfill manual tidak dirinci di sumber (OD-20). |
| AC-ACH-005.1 | FR-ACH-005 | Cabut lalu pulihkan menghasilkan baris user_achievements yang sama dan dua baris audit_logs (pencabutan dan BADGE_RESTORED). |
| AC-ACH-005.2 | FR-ACH-005 | Membuka kembali project APPROVED tidak mengubah user_achievements. |
| AC-ACH-006.1 | FR-ACH-006 | Event yang memenuhi badge nonaktif tidak membuat baris baru; peserta yang sudah memilikinya tetap melihatnya. |
| AC-ACH-007.1 | FR-ACH-007 | Halaman peserta menampilkan 8 badge dengan penanda diraih atau belum; halaman admin hanya menawarkan event dan jenis kondisi dari daftar tetap. |

### 14.10 CERT

| ID | Requirement | Kriteria |
|---|---|---|
| AC-CERT-001.1 | FR-CERT-001 | Dua permintaan paralel menghasilkan tepat satu sertifikat ISSUED. |
| AC-CERT-001.2 | FR-CERT-001 | Bentrok kode disimulasikan: ada percobaan ulang dan kode akhir unik. |
| AC-CERT-001.3 | FR-CERT-001 | Penerbitan untuk enrollment yang belum COMPLETED ditolak oleh aplikasi (DB menerimanya, T09). |
| AC-CERT-001.4 | FR-CERT-001 | Perubahan nama profil setelah terbit tidak mengubah holder_name. |
| AC-CERT-001.5 | FR-CERT-001 | Himpunan 6 karakter acak (huruf dan angka) tidak dirinci di sumber (OD-18). |
| AC-CERT-002.1 | FR-CERT-002 | PDF memuat kelima data di atas dan QR yang membuka /verify/[id] sertifikat itu. |
| AC-CERT-002.2 | FR-CERT-002 | PDF memuat penafian bahwa sertifikat adalah bukti pembelajaran, bukan sertifikasi profesi. |
| AC-CERT-002.3 | FR-CERT-002 | Skema tidak punya kolom lokasi penyimpanan PDF; PDF dibuat saat diminta atau lokasi penyimpanan diputuskan lebih dulu (GAP-07). |
| AC-CERT-003.1 | FR-CERT-003 | Sertifikat ISSUED menampilkan tombol; sertifikat REVOKED tidak menampilkannya. |
| AC-CERT-003.2 | FR-CERT-003 | Sistem tidak mengunggah data ke LinkedIn tanpa tindakan pengguna. |
| AC-CERT-004.1 | FR-CERT-004 | ID valid menampilkan Valid; ID sertifikat REVOKED menampilkan Dicabut dengan tanggal; ID asing menampilkan Tidak ditemukan. |
| AC-CERT-004.2 | FR-CERT-004 | Halaman tidak memuat revoke_reason maupun revoke_note. |
| AC-CERT-004.3 | FR-CERT-004 | Untuk akun DELETED nama tidak tampil dan ada keterangan data pemilik telah dihapus. |
| AC-CERT-004.4 | FR-CERT-004 | Keputusan menyembunyikan alasan pencabutan adalah usulan ATR yang belum dikonfirmasi (OD-15). |
| AC-CERT-005.1 | FR-CERT-005 | Pencabutan tanpa alasan atau tanpa admin pelaku ditolak oleh CHECK status. |
| AC-CERT-005.2 | FR-CERT-005 | Pencabutan menghasilkan baris audit_logs dan email ke pemilik. |
| AC-CERT-005.3 | FR-CERT-005 | Tidak ada operasi hapus pada certificates; menghapus baris gagal oleh FK RESTRICT atau tidak tersedia di aplikasi. |
| AC-CERT-006.1 | FR-CERT-006 | Cabut dengan alasan PLAGIARISM lalu mengisi pengganti ditolak oleh CHECK. |
| AC-CERT-006.2 | FR-CERT-006 | Rantai A, B, C terbentuk benar; siklus dan percabangan ditolak database (replaced_by_version = version_no + 1 dan UNIQUE replaced_by_id). |
| AC-CERT-006.3 | FR-CERT-006 | Email dan audit_logs tertulis pada pencabutan dan penerbitan ulang. |
| AC-CERT-007.1 | FR-CERT-007 | Setelah pencabutan PLAGIARISM, project terkait berstatus REVISION_REQUESTED dan tidak ada sertifikat ISSUED baru untuk enrollment itu sampai syarat terpenuhi kembali. |
| AC-CERT-008.1 | FR-CERT-008 | Peserta hanya melihat sertifikat dari enrollment miliknya; admin melihat seluruh sertifikat beserta statusnya. |
| AC-CERT-009.1 | FR-CERT-009 | Setelah hapus akun, /verify/[id] tidak menampilkan nama dan menampilkan keterangan data dihapus (perilaku ATR). |
| AC-CERT-009.2 | FR-CERT-009 | Pilihan "nonaktifkan halaman verifikasi" dari REV §3.3 tidak punya kolom di skema (OD-15 mencatat konflik). |

### 14.11 ADM

| ID | Requirement | Kriteria |
|---|---|---|
| AC-ADM-001.1 | FR-ADM-001 | Setiap angka dashboard sama dengan hasil query langsung ke tabel sumbernya pada saat yang sama. |
| AC-ADM-002.1 | FR-ADM-002 | Akun yang di-suspend ditolak login dan data profilnya tetap ada. |
| AC-ADM-002.2 | FR-ADM-002 | Setiap perubahan status menambah baris status_history dengan actor_id admin dan alasan. |
| AC-ADM-003.1 | FR-ADM-003 | Persetujuan mengisi verified_by, verified_at, verification_status VERIFIED dan menambah status_history serta audit_logs. |
| AC-ADM-003.2 | FR-ADM-003 | Penolakan menyimpan verification_notes yang dapat dilihat mentor. |
| AC-ADM-003.3 | FR-ADM-003 | Penamaan status mentor berbeda antara Aturan (ACTIVE) dan skema (VERIFIED); PRD memakai nama skema dan mencatat konflik (OD-03). |
| AC-ADM-004.1 | FR-ADM-004 | Slug atau nama ganda ditolak oleh UNIQUE; mengubah matriks membuat versi baru (FR-CD-008). |
| AC-ADM-005.1 | FR-ADM-005 | Nama skill ganda ditolak oleh UNIQUE; deskripsi level tersimpan sebagai JSON di skills.level_descriptions. |
| AC-ADM-006.1 | FR-ADM-006 | Menonaktifkan pernyataan sehingga jumlah aktif per dimensi bukan 6 ditolak. |
| AC-ADM-006.2 | FR-ADM-006 | Mengubah teks soal yang pernah terpakai attempt ditolak (T17). |
| AC-ADM-007.1 | FR-ADM-007 | Setelah migration 0007, system_settings berisi tepat 9 kunci di atas dengan nilai awal 70, 3, 75, 3, 2, 3, 5, 7, 10. |
| AC-ADM-007.2 | FR-ADM-007 | Perubahan nilai menghasilkan baris audit_logs dan mengisi updated_by. |
| AC-ADM-007.3 | FR-ADM-007 | Pengaturan yang sudah disalin ke attempt, review, atau project_progress tidak berubah retroaktif (snapshot). |
| AC-ADM-008.1 | FR-ADM-008 | Pengguna database aplikasi tidak memiliki hak UPDATE dan DELETE pada status_history dan audit_logs. |
| AC-ADM-008.2 | FR-ADM-008 | Tindakan sistem tanpa pelaku admin (misal penjadwal) tidak dapat ditulis ke audit_logs karena actor_id NOT NULL (GAP-02). |
| AC-ADM-009.1 | FR-ADM-009 | Daftar menampilkan submission dengan due_at terlewat dan menyediakan aksi alihkan. |
| AC-ADM-010.1 | FR-ADM-010 | Admin dapat mengubah password akunnya dan melihat data akunnya. |

### 14.12 NOTIF

| ID | Requirement | Kriteria |
|---|---|---|
| AC-NOTIF-001.1 | FR-NOTIF-001 | Review FINAL membuat satu notifikasi untuk peserta pemilik submission dan menandai-baca mengisi read_at. |
| AC-NOTIF-001.2 | FR-NOTIF-001 | Pengguna hanya melihat notifikasi miliknya. |
| AC-NOTIF-002.1 | FR-NOTIF-002 | Setiap peristiwa pada daftar memicu tepat satu email ke penerima yang benar. |
| AC-NOTIF-002.2 | FR-NOTIF-002 | Penyedia email belum dipilih (OD-16). Tidak ada tabel pelacak pengiriman atau preferensi (GAP-03, GAP-06). |

## 15. Ketergantungan antarmodul

| Modul | Bergantung pada | Alasan |
|---|---|---|
| AUTH | - | Dasar bagi semua modul lain (identitas, role, RBAC). |
| FILE | AUTH | Dipakai AUTH (avatar), CLS (materi), MEN (pengiriman). |
| PUB | AUTH, CERT | Landing menautkan registrasi, login, verifikasi sertifikat. |
| ADM | AUTH | Master data (path, skill, pernyataan, bank soal) dibutuhkan CD, SA, CLS. |
| CD | AUTH, ADM | Butuh 36 pernyataan, matriks path, dan career path aktif dari master data. |
| SA | AUTH, ADM | Butuh pemetaan skill, prasyarat, dan bank soal. |
| CLS | AUTH, ADM, FILE | Butuh mentor VERIFIED, skill path, dan file materi. |
| LRN | AUTH, CD, SA, CLS | Butuh kelas PUBLISHED, hasil assessment (atau dilewati), dan konten modul. |
| MEN | LRN, CLS, FILE, NOTIF | Butuh progress project, rubrik, dan penugasan mentor. |
| ACH | CD, SA, LRN, MEN | Menerima event dari modul tersebut. |
| CERT | LRN, MEN, AUTH | Butuh enrollment COMPLETED dan semua project APPROVED. |
| NOTIF | AUTH | Dipicu hampir semua modul; email membutuhkan penyedia (OD-16). |

Ketergantungan data: roadmap membutuhkan kelas PUBLISHED yang membutuhkan modul lengkap yang membutuhkan skill di path; sertifikat membutuhkan enrollment COMPLETED yang membutuhkan semua project APPROVED. Urutan pengerjaan adalah isi `plan.md`, bukan PRD.

## 16. Keputusan terbuka, risiko, asumsi, dan konflik sumber

### 16.1 Konflik antar sumber

| ID | Topik | Sumber A | Sumber B | Perlakuan PRD | Keputusan |
|---|---|---|---|---|---|
| C-01 | Dokumen Aturan tidak tersedia; salinan generator lama berbeda dari keputusan terkini | ATR (rules.js): PERFECT_QUIZ "percobaan pertama", kolom is_main dan extra_attempts_granted, status mentor ACTIVE. | ERD §2 perubahan 5 dan 9, SEED 0007, DDL 0005: PERFECT_QUIZ pada percobaan mana pun, published_path_key, max_attempts. | Nama kolom, nilai seed, dan struktur memakai DDL, seed, dan ERD. Logika yang tidak bertentangan diambil dari ATR dan ditandai "salinan lama". | OD-02 |
| C-02 | Jumlah modul MVP | REV §8: "5 modul" untuk tiap path (15 modul, "Kebutuhan konten minimum: 15 modul"), padahal tabel yang sama mencantumkan 6 skill untuk Web Developer. | ATR §3: satu modul sama dengan satu skill, sehingga 6 + 5 + 5 = 16 modul, dan ATR menyatakan REV "sudah disesuaikan" (REV yang tersedia belum). | PRD mengikuti aturan 1 modul = 1 skill (ATR §3, DDL UNIQUE active_skill_key), sehingga 16 modul, dan menandai REV belum disinkronkan. | OD-01 |
| C-03 | Penamaan status mentor | ATR §2.2: akun mentor PENDING, ACTIVE, REJECTED, dan ACTIVE dan SUSPENDED. | DDL 0001: users.status (UNVERIFIED, ACTIVE, SUSPENDED, DELETED) dan mentor_profiles.verification_status (PENDING, VERIFIED, REJECTED); REL T02 memakai kombinasi keduanya. | PRD memakai nama skema. "Mentor aktif" berarti users.status ACTIVE dan verification_status VERIFIED. Pengajuan ulang mentor REJECTED belum punya transisi tertulis di skema. | OD-03 |
| C-04 | PERFECT_QUIZ | ATR §6.1: skor 100 persen pada percobaan pertama. | SEED 0007, REL §2, ERD §2 perubahan 5: SCORE_AT_LEAST 100 pada percobaan mana pun. | PRD memakai percobaan mana pun (keputusan tercatat). Dicatat sebagai konflik karena ATR yang tersedia belum diperbarui. | OD-02 |
| C-05 | Project pada modul mastered | REV §3.3: modul "Sudah dikuasai" bersifat opsional, peserta "tetap dapat mengerjakan proyeknya". | ATR §4.2 langkah 4 dan §4.4: project tetap wajib untuk sertifikat. | PRD mengikuti ATR (ATR menyatakan berlaku untuk logika dan status) dan menandai konflik. | OD-04 |
| C-06 | Mekanisme verifikasi sertifikat saat akun dihapus | REV §3.3: halaman verifikasi sertifikat "dapat dinonaktifkan atas permintaan pengguna". | ATR §7 dan REL T24: record tetap ada dan halaman verifikasi menyamarkan nama pemilik. | PRD mengikuti penyamaran (satu-satunya yang punya dukungan skema dan tes T24). | OD-15 |
| C-07 | Parameter ganda: pengaturan global dan kolom per baris | SEED: quiz.pass_percent = 70, review.approve_score = 75, review.max_revisions = 3. | DDL: quizzes.pass_percent default 70 (per quiz), reviews.approve_threshold default 75, project_progress.max_attempts default 4; SIT: mentor "atur nilai lulus" per quiz, admin atur nilai global. | PRD memperlakukan pengaturan sistem sebagai nilai awal/default dan kolom per baris sebagai salinan snapshot. Aturan siapa yang boleh menyimpang dari default belum tertulis. | OD-12 |
| C-08 | Istilah batas revisi | SIT dan REV: "maksimal revisi 3". | ATR, DDL, REL: maksimal 4 pengiriman (1 awal + 3 revisi), max_attempts 4. | Bukan konflik nilai; satu batas. PRD memakai "4 pengiriman (3 revisi)" dan melarang dua angka berbeda di antarmuka. | - |
| C-09 | Nama tabel pada Sitemap lama | SIT (sitemap.js): user_module_progress, skill_assessments, skill_results, discovery_results. | DDL: module_progress, skill_assessment_attempts, skill_assessment_results, discovery_attempts dan discovery_recommendations. | Nama DDL berlaku. Sitemap docx final tidak tersedia untuk diperiksa. | OD-02 |
| C-10 | Klaim verifikasi MySQL 8.4.3 | REL §1: baris "MySQL 8.4.3 diverifikasi di Laragon, bagian 7". | REL §7, ERD §1 dan §6, README: tes berjalan di MySQL 8.0.46 dan MariaDB 10.11; 8.4.3 "dijalankan di Laragon (npm test)" (belum ada hasil di sumber). | PRD menganggap 8.4.3 belum terverifikasi. | OD-21 |
| C-11 | Sisa istilah XAMPP | REL §7 dan §9 menyebut XAMPP. | ERD §2 perubahan 1: Laragon. | PRD memakai Laragon. Dampak: hanya redaksi dokumen Relasi. | - |
| C-12 | Jumlah tabel Fase 2 | REL §1 dan §9: 8 tabel Fase 2 belum dirinci. | SIT: hanya 6 nama (portfolios, portfolio_items, bootcamps, bootcamp_enrollments, payments, mentor_questions). | PRD tidak menyebut daftar final tabel Fase 2. | OD-22 |
| C-13 | Stack final masih tercantum sebagai pertanyaan terbuka | REV §12 butir 4: "Stack final yang dipakai?" | ERD §2 perubahan 2 dan TASK §2: Next.js, MySQL 8.4, Auth.js, Vercel. | PRD memakai stack TASK §2 dan ERD. Repository yang tersedia hanya membuktikan MySQL (mysql2); komponen Next.js tidak ada di workspace. | OD-19 |
| C-14 | Parameter URL assessment | SIT: /app/career/assessment/[pathId]. | SIT: path lain memakai [slug]. | URL bersifat usulan (SIT). PRD tidak menetapkan rute final. | - |
| C-15 | Kondisi PATH_DONE | ATR §6.1: event ENROLLMENT_COMPLETED, kondisi "semua modul COMPLETED dan sertifikat terbit". | SEED: trigger_event ENROLLMENT_COMPLETED, FIRST_TIME, tanpa syarat sertifikat; urutan ATR §6: enrollment COMPLETED lalu sertifikat terbit. | Badge dapat diberikan sebelum atau sesudah sertifikat terbit; belum jelas mana yang dimaksud. | OD-17 |

### 16.2 Keputusan terbuka (OD)

Kolom Blocker: **B** = menghalangi penyelesaian requirement terkait; **N** = tidak menghalangi inti MVP.

| ID | Pertanyaan | Konflik | Dampak | Blocker | Catatan sumber |
|---|---|---|---|---|---|
| OD-01 | Jumlah modul MVP: 15 (REV §8) atau 16 (ATR §3)? | C-02 | Lingkup konten, T18, seed konten. | B | Usulan sumber: 16 (1 modul = 1 skill). |
| OD-02 | Dokumen Aturan dan Sitemap final belum tersedia; salinan lama berbeda dari keputusan terkini. | C-01, C-04, C-09 | Seluruh aturan yang bersumber ATR dan SIT perlu dikonfirmasi terhadap docx final. | B | Lampirkan docx final agar PRD dapat disinkronkan. |
| OD-03 | Pemetaan status mentor ACTIVE ke VERIFIED dan transisi pengajuan ulang mentor REJECTED. | C-03 | FR-AUTH-002, -009, -011, FR-ADM-003. | B | Usulan: ACTIVE = users.ACTIVE + VERIFIED; pengajuan ulang mengembalikan ke PENDING. |
| OD-04 | Project modul mastered: wajib atau opsional? | C-05 | FR-LRN-005, syarat sertifikat, T08/T09. | B | ATR: wajib. |
| OD-05 | Jumlah soal per skill pada assessment (nilai yang berlaku). | - | FR-SA-004; questions_per_skill. | B | Keputusan pemilik di percakapan: 5 dari minimal 8; tidak tertulis di dokumen yang tersedia. |
| OD-06 | Masa berlaku token verifikasi dan reset; pesan untuk email duplikat dan email tak dikenal. | - | FR-AUTH-001, -004, -005, -008. | B | Sumber hanya mewajibkan sekali pakai dan kedaluwarsa tanpa angka. |
| OD-07 | Login Google dengan email yang belum terdaftar: tolak, atau arahkan ke registrasi untuk mencatat persetujuan? | - | FR-AUTH-007; persetujuan UU PDP. | B | Sumber tidak mengatur. |
| OD-08 | Aturan seri pada peringkat rekomendasi ("urutan path yang berlaku"). | - | FR-CD-006. | N | Usulan: urutan career_paths.id naik; perlu konfirmasi. |
| OD-09 | Rumus eksplisit: skor skill (benar per total x 100) dan total skor review (jumlah skor x bobot / 100). | - | FR-SA-006, FR-MEN-006. | B | Diturunkan dari skema dan angka sumber; belum tertulis. |
| OD-10 | Definisi hari kerja (Senin sampai Jumat WIB; libur nasional dihitung atau tidak), hari pengingat SLA (ke-2) yang tidak punya kunci pengaturan, dan titik acuan jeda 7 hari assessment (mulai atau selesai). | - | FR-SA-008, FR-MEN-004, FR-MEN-012. | B | REV hanya menyebut "hari kerja". |
| OD-11 | Definisi perubahan "rutin" dan "substantif" pada kelas PUBLISHED. | - | FR-CLS-007. | B | Keputusan domain D tanpa daftar. |
| OD-12 | Prioritas pengaturan global terhadap nilai per quiz, per review, dan per project (quiz.pass_percent, review.approve_score, review.max_revisions). | C-07 | FR-LRN-010, -011, FR-MEN-003, -006, FR-ADM-007. | N | Usulan: pengaturan = default, kolom = snapshot. |
| OD-13 | Nilai questions_per_attempt quiz, dan apakah skill assessment punya batas waktu (kolom deadline_at ada tanpa aturan). | - | FR-LRN-009, FR-SA-004. | N | Quiz minimal 10 soal aktif; jumlah per attempt belum ditetapkan. |
| OD-14 | Validasi matriks RIASEC tiga path oleh mentor atau praktisi. | - | FR-CD-013. | N | ATR §9 keputusan 5: nilai usulan awal. |
| OD-15 | Tampilan alasan pencabutan di publik dan mekanisme verifikasi saat akun dihapus (nonaktif atau samar). | C-06 | FR-CERT-004, -009, FR-AUTH-013. | N | ATR: alasan tidak ditampilkan; penyamaran nama. |
| OD-16 | Penyedia dan infrastruktur: MySQL terkelola 8.4.x, object storage, email transaksional, penjadwal (SLA), penyimpanan rate limit untuk serverless, error tracking, kredensial Google OAuth, prosedur pembuatan admin. | - | FR-AUTH-003, -007, FR-FILE-001, FR-MEN-012, -017, FR-NOTIF-002, NFR-DEP. | B | REV §9, ERD §2: dipilih pada tahap Foundation. Vercel tidak menyediakan MySQL. |
| OD-17 | Kondisi PATH_DONE: saat enrollment COMPLETED atau setelah sertifikat terbit. | C-15 | FR-ACH-001. | N | - |
| OD-18 | Himpunan 6 karakter kode sertifikat dan lokasi penyimpanan PDF (atau dibuat saat diminta). | - | FR-CERT-001, -002. | N | Contoh REV: BK-2026-7F3K9Q. |
| OD-19 | Isi hukum kebijakan privasi dan syarat; versi dokumen aktif; pertanyaan REV §12 (anggota tim, capstone atau produk nyata dan deadline, pembuat konten, model gratis/berbayar, kompensasi mentor). | C-13 | FR-PUB-002; jadwal dan konten. | B | REV §12 masih terbuka. |
| OD-20 | Mekanisme backfill badge dan prosedur pergantian kelas utama (antarmuka admin). | - | FR-ACH-004, FR-CLS-003. | N | ATR menyebut keduanya tanpa rincian layar. |
| OD-21 | Bukti pelaksanaan seluruh tes pada MySQL 8.4.3 (Laragon). | C-10 | MA-03. | B | Hasil `npm test` dan `npm run db:verify` pada 8.4.3. |
| OD-22 | Daftar final tabel Fase 2 (8 menurut REL, 6 nama menurut SIT). | C-12 | Fase 2. | N | REL §9 usulan: dirinci setelah MVP. |
| OD-23 | Kebijakan pelaku sistem pada audit_logs (actor_id NOT NULL) dan tindakan yang wajib dicatat (pencatatan login, penjadwal). | - | FR-ADM-008, FR-MEN-010, -012, FR-ACH-005; GAP-02. | B | REL §8 menyebut login dan penjadwal menulis audit_logs. |
| OD-24 | Cakupan preferensi notifikasi email dan ekspor data akun (belum ada tabel). | - | FR-AUTH-012; GAP-03, GAP-04. | N | SIT menyebut keduanya di Pengaturan. |

### 16.3 Gap skema

Lihat tabel 12.5.

### 16.4 Risiko

| ID | Risiko | Tingkat |
|---|---|---|
| R-01 | Tidak ada kode aplikasi di workspace. Seluruh status "aplikasi" dalam PRD adalah "tidak ada bukti", bukan "selesai". | Tinggi |
| R-02 | Skema belum terbukti pada MySQL 8.4.3 (tes hanya di 8.0.46 dan MariaDB menurut dokumen). MariaDB tidak dapat dijadikan bukti bagi MySQL. | Tinggi |
| R-03 | 42 dari 84 FK dan beberapa aturan non-relasi hanya terjamin bila tes T01 sampai T31 ditulis dan lulus; DB saja tidak cukup. | Tinggi |
| R-04 | Konten (soal, materi, quiz, rubrik, pernyataan, matriks) adalah risiko jadwal terbesar dan pembuatnya belum ditetapkan (REV §12). | Tinggi |
| R-05 | Vercel tidak menyediakan MySQL; penyedia MySQL terkelola 8.4.x dan object storage harus dipilih. Batas isi permintaan Vercel Functions 4,5 MB memaksa unggah langsung. | Tinggi |
| R-06 | Tanpa Row Level Security, setiap kebocoran pemeriksaan role di server langsung menjadi kebocoran data. | Tinggi |
| R-07 | Rate limit di memori tidak memadai pada serverless; butuh penyimpanan bersama (OD-16). | Sedang |
| R-08 | Matriks RIASEC adalah usulan tanpa validasi psikometrik; klaim produk harus dibatasi pada "panduan minat". | Sedang |
| R-09 | Dokumen Aturan dan Sitemap final tidak ikut dalam audit; PRD mungkin menyimpang dari versi terkini (OD-02). | Sedang |
| R-10 | Penjadwal untuk SLA belum dipilih dan skema belum mendukung "tepat sekali" (GAP-01). | Sedang |

### 16.5 Asumsi

| ID | Asumsi |
|---|---|
| A-01 | Stack: Next.js (App Router, Route Handlers, Node.js), React, JavaScript, Tailwind CSS, MySQL 8.4.x, Auth.js, Git/GitHub, Vercel. Sumber: TASK §2, ERD §2 perubahan 2, REV §9. |
| A-02 | Lingkungan lokal: Laragon dengan MySQL 8.4.3 (koreksi pemilik, ERD §2 perubahan 1). |
| A-03 | MVP: 3 career path (Web Developer (Frontend), UI/UX Designer, Data Analyst) dan 51 tabel domain A sampai F. Portfolio, bootcamp, analytics adalah Fase 2. |
| A-04 | Zona waktu: waktu disimpan UTC; batas "per hari" memakai hari kalender WIB (ATR §1). |
| A-05 | Semua FK memakai RESTRICT; tidak ada CASCADE (REL §7 catatan mesin). |
| A-06 | Nilai angka bertanda "usulan" pada REV dan ATR diperlakukan sebagai nilai awal yang dapat dikalibrasi, kecuali yang sudah masuk seed atau DDL. |

### 16.6 Butir yang belum punya bukti dokumen eksplisit

Butir berikut ditetapkan PRD sebagai turunan atau berasal dari percakapan, bukan dari dokumen sumber yang tersedia. Semuanya perlu konfirmasi:

| Butir | Asal | Terkait |
|---|---|---|
| 5 soal per skill dari bank minimal 8 | Keputusan pemilik dalam percakapan sebelumnya; tidak ada di dokumen | FR-SA-004, OD-05 |
| Masa berlaku token verifikasi dan reset | Sumber hanya menyebut "berbatas waktu"; angka tidak ada | FR-AUTH-004, -005, -008, OD-06 |
| Tautan verifikasi lama tidak berlaku setelah kirim ulang | Turunan keamanan; Sitemap hanya menyebut "kirim ulang tautan" | FR-AUTH-005 |
| Rumus skor skill (benar per total) dan skor review tertimbang | Turunan dari kolom skema dan angka sumber | FR-SA-006, FR-MEN-006, OD-09 |
| WCAG 2.1 AA dan lebar 360 px sebagai kriteria uji | Penetapan PRD agar kriteria "memadai" dan "ringan" teruji | NFR-A11Y-001, NFR-PERF-001 |
| Definisi persentase progress dashboard | Turunan PRD | FR-LRN-015 |
| Hari kerja Senin sampai Jumat WIB tanpa libur nasional | Dari percakapan; sumber hanya menyebut "hari kerja" | OD-10 |
| Aturan seri rekomendasi berdasarkan id path | Usulan; sumber menyebut "urutan path yang berlaku" | OD-08 |

## 17. Traceability matrix

Kolom **Status PRD** dipertahankan sebagaimana tercantum pada PRD sebelum audit. Kolom ini tidak menggunakan status usulan dari audit. Status usulan dan tingkat bukti disimpan terpisah di `traceability-audit.md` dan `traceability-audit.csv`. Keberadaan skema tidak berarti fitur berfungsi.

| Requirement | Modul | Judul | Fase | Sumber | Tabel | Invarian | OD | AC | Status PRD |
|---|---|---|---|---|---|---|---|---:|---|
| FR-AUTH-001 | AUTH | Registrasi peserta | MVP | SIT Register; REV §9 Privasi; REL T01, T31 | users, profiles, consents, auth_tokens | T01, T31 | OD-06 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-AUTH-002 | AUTH | Registrasi mentor | MVP | REV §3.2 Flow Mentor langkah 1; SIT Register; REL T01 | users, mentor_profiles | T01 | OD-03 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-AUTH-003 | AUTH | Akun admin tidak lewat form registrasi | MVP | SIT Aturan akses Admin (/admin) | users | T01 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-AUTH-004 | AUTH | Verifikasi email | MVP | SIT Verifikasi Email; ATR §2.2 Akun peserta; DDL 0001 auth_tokens; REL T31 | auth_tokens, users, status_history | T31 | OD-06 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-AUTH-005 | AUTH | Kirim ulang tautan verifikasi | MVP | SIT Verifikasi Email ("kirim ulang tautan") | auth_tokens, users | T31 | OD-06 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-AUTH-006 | AUTH | Login email dan password | MVP | SIT Login dan Aturan akses; ATR §2.2; REL T31 | users | T31 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-AUTH-007 | AUTH | Login Google | MVP | REV §9 Autentikasi dan role; SIT Login; DDL 0001 oauth_accounts | oauth_accounts, users | — | OD-07,OD-16 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-AUTH-008 | AUTH | Lupa dan reset password | MVP | SIT Lupa Password; DDL 0001 auth_tokens; REL T31 | auth_tokens, users | T31 | OD-06 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-AUTH-009 | AUTH | Otorisasi berbasis role di server | MVP | SIT Aturan akses; REV §9; REL T01, T02; ERD §2 perubahan 2 | users, mentor_profiles | T01, T02 | OD-03 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-AUTH-010 | AUTH | Profil pengguna | MVP | SIT Profil (/app/profile); DDL 0001 profiles; REL T04 | profiles, files | T04 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-AUTH-011 | AUTH | Profil dan status verifikasi mentor | MVP | SIT Mentor Profil & Status Verifikasi; ATR §2.2 Akun mentor; DDL 0001 mentor_profiles | mentor_profiles, profiles, status_history | T02 | OD-03 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-AUTH-012 | AUTH | Pengaturan akun | MVP | SIT Pengaturan (/app/settings, /mentor/settings, /admin/account) | users, notifications, consents | — | OD-24 | 2 | Skema belum cukup (GAP-03); aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-AUTH-013 | AUTH | Penghapusan akun (anonimisasi) | MVP | REV §3.3 Pengguna menghapus akun; ATR §2.2, §7 Akun dihapus; REL T24 | users, profiles, certificates, satisfaction_surveys, files, status_history | T24 | OD-15 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-FILE-001 | FILE | Unggahan file langsung ke object storage | MVP | REV §9 Upload proyek; ERD §2 perubahan 3; SEED upload.max_mb; REL T04 | files, system_settings | T04 | OD-16 | 4 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-FILE-002 | FILE | Kepemilikan dan tujuan file | MVP | REL T04; DDL 0001 files | files, profiles, materials, submissions | T04 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-PUB-001 | PUB | Landing page | MVP | SIT Landing | system_settings | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-PUB-002 | PUB | Kebijakan privasi dan syarat dan ketentuan | MVP | SIT Kebijakan Privasi, Syarat dan Ketentuan; REV §9 Privasi data | consents, system_settings | T31 | OD-19 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-PUB-003 | PUB | Halaman error 403 dan 404 | MVP | SIT Halaman Error |  | — | — | 1 | Aplikasi: tidak ada bukti |
| FR-CD-001 | CD | Instrumen 36 pernyataan RIASEC | MVP | REV §7.1; ATR §5.1; REL T16, T19; DDL 0002 discovery_questions | discovery_questions | T16, T19 | — | 2 | Skema belum cukup (GAP-08); aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CD-002 | CD | Memulai dan melanjutkan attempt discovery | MVP | ATR §2.2 Career Discovery; SIT Career Discovery ("progress tersimpan"); REL T16 | discovery_attempts, discovery_answers | T16 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CD-003 | CD | Jawaban skala 1 sampai 5 | MVP | REV §7.1; DDL 0004 chk_discovery_answers_1 | discovery_answers | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CD-004 | CD | Skor dimensi | MVP | REV §7.1; ATR §5.1; REL T28 | discovery_attempts, discovery_answers | T28 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CD-005 | CD | Normalisasi dan kecocokan Pearson | MVP | ATR §5.1 sampai §5.4; TASK §4; DDL 0002 path_riasec_profiles | path_riasec_profiles, discovery_attempts | T19 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CD-006 | CD | Penyimpanan rekomendasi teratas | MVP | ATR §5.3; REV §7.1; DDL 0004 discovery_recommendations | discovery_recommendations, path_riasec_profiles, career_paths | — | OD-08 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CD-007 | CD | Profil datar tidak menghasilkan rekomendasi | MVP | ATR §5.5; TASK §4; REL T19 | discovery_recommendations, path_riasec_profiles | T19 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CD-008 | CD | Versi matriks profil path | MVP | ATR §5.5 Versi matriks; REL §6.1; DDL 0002 | path_riasec_profiles, discovery_recommendations | — | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CD-009 | CD | Ulang discovery dan hasil aktif | MVP | REV §3.3 Ulang Career Discovery; ATR §5.5 | discovery_attempts, discovery_recommendations | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CD-010 | CD | Disclaimer instrumen | MVP | REV §7.1 Disclaimer, §5 Tidak termasuk; ATR §5.5; TASK §4 |  | — | — | 2 | Aplikasi: tidak ada bukti |
| FR-CD-011 | CD | Rekomendasi bersifat saran | MVP | REV §7.1 Kebebasan memilih; SIT Rekomendasi Career Path | enrollments, career_paths | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CD-012 | CD | Katalog dan detail career path | MVP | SIT Career Path (/app/career/paths, /app/career/paths/[slug]) | career_paths, path_skills, skills, classes, modules, skill_prerequisites | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CD-013 | CD | Tiga career path MVP | MVP | REV §8; ATR §5.2; TASK §4 | career_paths, path_riasec_profiles | — | OD-14 | 2 | Skema belum cukup (GAP-08); aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CD-014 | CD | Riwayat journey | MVP | SIT Riwayat Journey (/app/career/history); REL §8 | discovery_attempts, skill_assessment_attempts, enrollments, status_history | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-SA-001 | SA | Pemetaan skill ke career path | MVP | REV §7.2; ATR §4.1; DDL 0002 path_skills; SIT Skill Mapping | path_skills, skills, career_paths | — | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-SA-002 | SA | Prasyarat skill tanpa siklus | MVP | ATR §4.1; REL T20; DDL 0002 skill_prerequisites | skill_prerequisites, path_skills | T20 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-SA-003 | SA | Bank soal skill assessment | MVP | REV §7.2 Bank soal; SIT Skill Assessment Question Bank; REL T19; DDL 0002 | skill_questions, skill_question_options | T19 | — | 3 | Skema belum cukup (GAP-08); aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-SA-004 | SA | Memulai skill assessment dengan snapshot soal | MVP | REV §7.2; REL T16; DDL 0004 skill_assessment_attempts | skill_assessment_attempts, skill_assessment_answers, skill_questions | T16 | OD-05 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-SA-005 | SA | Jawaban dan penyelesaian assessment | MVP | REL T28; DDL 0004 skill_assessment_answers, skill_assessment_results | skill_assessment_answers, skill_assessment_results, skill_assessment_attempts | T28 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-SA-006 | SA | Skor skill menjadi level | MVP | REV §7.2 tabel level; DDL 0004 | skill_assessment_results | — | OD-09 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-SA-007 | SA | Assessment boleh dilewati | MVP | ATR §4.4 Assessment dilewati, §9 keputusan 6; DDL 0004 roadmaps | roadmaps, roadmap_items | T06 | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-SA-008 | SA | Ulang assessment dengan jeda | MVP | REV §3.3; ATR §4.4; SEED assessment.retake_cooldown_days | skill_assessment_attempts, roadmaps, module_progress, system_settings | — | OD-10 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-SA-009 | SA | Skill gap dan prioritas | MVP | REV §7.2; ATR §4.2 langkah 1-3, §4.3; DDL 0004 roadmap_items | roadmap_items, skill_assessment_results, path_skills, module_progress | — | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-SA-010 | SA | Halaman skill gap | MVP | SIT Skill Gap (/app/career/gap) | skill_assessment_results, path_skills, skill_prerequisites, roadmaps | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-001 | LRN | Enrollment ke career path | MVP | REV §5.1 Learning; ATR §2.2 Enrollment, §3; REL T05, T29 | enrollments, classes, users | T05, T29 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-002 | LRN | Ganti career path | MVP | REV §3.3 Ganti career path; ATR §2.2 Enrollment, §4.4; REL T29 | enrollments, module_progress, status_history | T29 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-003 | LRN | Pembuatan roadmap | MVP | ATR §2.2 Roadmap, §4.2; REL T06, T07; DDL 0004 | roadmaps, roadmap_items, module_progress, skill_assessment_attempts | T06, T07 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-004 | LRN | Urutan roadmap | MVP | ATR §4.2 langkah 5, §4.3; REV §7.2 Roadmap | roadmap_items, modules, skill_prerequisites | — | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-005 | LRN | Modul mastered | MVP | ATR §4.2 langkah 4, §4.4; REV §3.3 Skill gap kecil atau nol | roadmap_items, module_progress, project_progress | — | OD-04 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-006 | LRN | Pembaruan roadmap saat ada modul baru | MVP | REL §2 Modul baru pada kelas yang sudah diikuti; REL T07 | roadmap_items, module_progress | T07 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-007 | LRN | Status modul | MVP | ATR §2.2 Module progress; REV §7.3 | module_progress, material_progress, quiz_attempts, project_progress | — | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-008 | LRN | Materi berurutan | MVP | REV §7.3; SIT Materi; DDL 0005 material_progress | materials, material_progress, files | — | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-009 | LRN | Memulai quiz dengan snapshot soal | MVP | REV §7.3; ATR §2.2 Quiz attempt; REL T15, T16; DDL 0005 quiz_attempts | quiz_attempts, quiz_attempt_answers, quiz_questions, quizzes | T15, T16 | OD-13 | 4 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-010 | LRN | Batas percobaan quiz per hari | MVP | REV §7.3; ATR §1, §2.2; REL T15; SEED quiz.max_attempts_per_day | quiz_attempts, module_progress, system_settings | T15 | OD-12 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-011 | LRN | Penilaian quiz | MVP | REV §7.3; ATR §2.2 Quiz attempt; REL T15, T28 | quiz_attempts, quiz_attempt_answers | T15, T28 | OD-12 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-012 | LRN | Hasil dan pembahasan quiz | MVP | SIT Quiz ("hasil dan pembahasan") | quiz_attempt_answers, quiz_questions, quiz_question_options | — | — | 2 | Skema belum cukup (GAP-05); aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-013 | LRN | Penyelesaian enrollment | MVP | ATR §2.2 Enrollment; REL T08, §9 keputusan 2 | enrollments, module_progress, modules, status_history | T08 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-014 | LRN | Daftar modul dan halaman modul | MVP | SIT Belajar: Daftar Modul, Modul | roadmap_items, modules, module_progress, materials, quizzes, projects | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-015 | LRN | Dashboard peserta | MVP | SIT Dashboard (/app) | enrollments, roadmaps, module_progress, submissions, notifications, career_paths | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-016 | LRN | Survei kepuasan | MVP | REV §10 Kepuasan pengguna; REL §2, T30; DDL 0006 satisfaction_surveys | satisfaction_surveys, enrollments, certificates | T30 | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-001 | MEN | Project terbuka setelah quiz lulus | MVP | REV §7.3; ATR §2.1 tabel transisi LOCKED ke AVAILABLE; SIT Project | project_progress, quiz_attempts, status_history | T11 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-002 | MEN | Pengiriman project | MVP | REV §9 Upload proyek; ATR §2.1; REL T04, T11; DDL 0005 submissions | submissions, project_progress, rubrics, files | T04, T11 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-003 | MEN | Batas pengiriman project | MVP | REV §7.4; ATR §2.1, §9 keputusan 1; REL T14; DDL 0005; SEED review.max_revisions | project_progress, system_settings | T14 | OD-12 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-004 | MEN | Penugasan review dan SLA | MVP | REV §4.1 Penugasan review, SLA; ATR §2.1; REL T02, T26; DDL 0005 review_assignments | review_assignments, submissions, classes, mentor_profiles | T02, T26 | OD-10 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-005 | MEN | Mulai review | MVP | ATR §2.1 SUBMITTED ke IN_REVIEW | submissions, project_progress, review_assignments | T11 | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-006 | MEN | Penilaian rubrik dan finalisasi review | MVP | REV §7.4; ATR §2.1; REL T12; DDL 0005 reviews, review_scores; SEED review.approve_score | reviews, review_scores, rubric_criteria, rubrics | T12 | OD-09,OD-12 | 4 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-007 | MEN | Transisi status project setelah review | MVP | ATR §2.1; REL T11, T14; DDL 0005 | project_progress, submissions, review_assignments, reviews, status_history | T11, T14 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-008 | MEN | Kirim ulang setelah revisi | MVP | ATR §2.1 REVISION_REQUESTED ke SUBMITTED | submissions, project_progress | T11 | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-009 | MEN | Jatah tambahan di REVISION_LIMIT | MVP | ATR §2.1, §9 keputusan 2; REL T14; SEED review.extra_attempts_default | project_progress, status_history, system_settings | T14 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-010 | MEN | APPROVED terkunci dan dibuka kembali oleh admin | MVP | ATR §2.1 APPROVED ke REVISION_REQUESTED; REL T14 | project_progress, audit_logs, status_history | T14, T25 | OD-23 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-011 | MEN | Koreksi review FINAL | MVP | REL T13; DDL 0005 reviews | reviews, certificates, audit_logs | T13 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-012 | MEN | Penanda terlambat, pengingat, dan eskalasi SLA | MVP | REV §3.3, §4.1, §7.4; ATR §2.1; REL T26; SEED review.sla_working_days, review.escalate_working_days | review_assignments, submissions, notifications, audit_logs | T26 | OD-10,OD-16,OD-23 | 3 | Skema belum cukup (GAP-01); aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-013 | MEN | Pengalihan submission ke mentor lain | MVP | REV §3.3 Mentor tidak merespons; ATR §2.1; SIT Pantau Review | review_assignments, submissions, audit_logs | T02, T11 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-014 | MEN | Antrian review mentor | MVP | SIT Review Submission (/mentor/reviews); Dashboard mentor | review_assignments, submissions, reviews, review_scores, rubric_criteria, files | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-015 | MEN | Peserta dan progress (tampilan mentor) | MVP | REV §3.2 Flow Mentor langkah 7; SIT Peserta & Progress | enrollments, module_progress, quiz_attempts, project_progress, profiles | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-016 | MEN | Submission dan feedback (tampilan peserta) | MVP | ATR §2.1 Label antarmuka; SIT Submission & Feedback | submissions, reviews, review_scores, rubric_criteria, review_assignments, files | — | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-017 | MEN | Pengingat peserta tidak aktif setelah revisi | MVP | ATR §2.1 jawaban "sampai kapan peserta bisa kirim lagi" | project_progress, notifications | — | OD-16 | 2 | Skema belum cukup (GAP-06); aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-001 | CLS | Siklus status kelas | MVP | ATR §2.2 Class; REL T05, T21; DDL 0003 classes | classes, status_history | T05, T21 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-002 | CLS | Mentor membuat kelas | MVP | REV §3.2 Flow Mentor langkah 3; SIT Kelas; REL T02 | classes, mentor_profiles | T02 | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-003 | CLS | Satu kelas PUBLISHED per career path | MVP | ATR §3 R3.1, R3.2; REL T22; DDL 0003 classes | classes, enrollments | T22 | OD-20 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-004 | CLS | Penyusunan modul, materi, quiz, project, dan rubrik | MVP | ATR §3; REV §7.4; SIT halaman Mentor Modul/Materi/Quiz/Project/Rubrik; REL T18 | modules, materials, quizzes, quiz_questions, quiz_question_options, projects, rubrics, rubric_criteria | T18 | OD-01 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-005 | CLS | Syarat mengajukan moderasi | MVP | ATR §3 R3.3; REL T18 | classes, modules, materials, quizzes, quiz_questions, quiz_question_options, rubrics, rubric_criteria, skill_prerequisites | T18 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-006 | CLS | Moderasi kelas oleh admin | MVP | REV §3.2 Flow Mentor langkah 4; SIT Moderasi Kelas; REL T21; DDL 0003 class_moderations | class_moderations, classes, status_history | T21 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-007 | CLS | Edit kelas setelah PUBLISHED | MVP | REL T21 (keputusan domain D) | classes, class_moderations | T21 | OD-11 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-008 | CLS | Konten yang sudah terpakai tidak diubah atau dihapus | MVP | ATR §3 R3.4; REL T17 | quiz_questions, quiz_question_options, skill_questions, skill_question_options, discovery_questions, rubrics, rubric_criteria, modules | T17 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-009 | CLS | Dashboard mentor | MVP | SIT Dashboard (/mentor) | review_assignments, submissions, classes, enrollments, system_settings | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ACH-001 | ACH | Delapan badge MVP | MVP | SEED 0007; ATR §6.1; REL §2 PERFECT_QUIZ | achievements | — | OD-17 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ACH-002 | ACH | Pemberian badge berbasis event | MVP | ATR §6, §6.2; REL T03, T23; DDL 0006 | user_achievements, achievements, notifications | T03, T23 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ACH-003 | ACH | PERFECT_QUIZ pada percobaan mana pun | MVP | SEED 0007; REL §2, T23; ERD §2 perubahan 5; ATR §6.1 (versi lama, bertentangan) | user_achievements, achievements, quiz_attempts | T23 | OD-02 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ACH-004 | ACH | Badge tidak otomatis untuk pencapaian lama | MVP | ATR §6.2 | user_achievements, achievements, audit_logs | — | OD-20 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ACH-005 | ACH | Pencabutan dan pemulihan badge oleh admin | MVP | ATR §6.2; REL §2, §9 keputusan 3, T23 | user_achievements, audit_logs | T23 | OD-23 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ACH-006 | ACH | Badge nonaktif | MVP | ATR §6.2 | achievements, user_achievements | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ACH-007 | ACH | Halaman achievement dan master badge | MVP | SIT Achievement (/app/achievements, /admin/master/achievements) | achievements, user_achievements | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CERT-001 | CERT | Penerbitan sertifikat otomatis | MVP | REV §7.5; ATR §7; REL T09; DDL 0006 certificates | certificates, enrollments, profiles, classes, mentor_profiles | T09 | OD-18 | 5 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CERT-002 | CERT | PDF sertifikat | MVP | REV §7.5, §9 Sertifikat | certificates, files | — | OD-18 | 3 | Skema belum cukup (GAP-07); aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CERT-003 | CERT | Tombol Tambahkan ke LinkedIn | MVP | REV §7.5 LinkedIn, §5; ATR §7 Akses pemilik | certificates | — | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CERT-004 | CERT | Verifikasi sertifikat publik | MVP | REV §3.2 Flow Verifikasi; ATR §7, §9 keputusan 8; REL T24 | certificates, enrollments, classes, profiles | T24 | OD-15 | 4 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CERT-005 | CERT | Pencabutan sertifikat | MVP | REV §3.3 Sertifikat dicabut; ATR §7; REL T10; DDL 0006 chk_certificates_4 | certificates, audit_logs, notifications | T10 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CERT-006 | CERT | Penerbitan ulang | MVP | ATR §7; REL §2, T10; DDL 0006 | certificates, audit_logs | T10 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CERT-007 | CERT | Plagiarisme atau pelanggaran | MVP | ATR §7 Plagiarisme atau pelanggaran; REV §3.3 | certificates, project_progress, audit_logs | T10, T13 | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CERT-008 | CERT | Daftar sertifikat | MVP | SIT Sertifikat (/app/certificates, /admin/certificates) | certificates, enrollments, files, audit_logs | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CERT-009 | CERT | Penghapusan akun dan sertifikat | MVP | REV §3.3 Pengguna menghapus akun; ATR §7 Akun dihapus; REL T24 | certificates, users | T24 | OD-15 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ADM-001 | ADM | Dashboard admin | MVP | SIT Dashboard (/admin); REV §5.1 Admin dasar | users, mentor_profiles, class_moderations, review_assignments, submissions, enrollments, certificates, satisfaction_surveys | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ADM-002 | ADM | Kelola pengguna | MVP | REV §3.2 Flow Admin langkah 2; ATR §2.2; SIT Pengguna & Mentor | users, profiles, status_history, audit_logs | T03, T25 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ADM-003 | ADM | Verifikasi mentor | MVP | REV §3.2 Flow Admin; ATR §2.2 Akun mentor; DDL 0001 mentor_profiles; REL T02 | mentor_profiles, users, status_history, audit_logs | T02 | OD-03 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ADM-004 | ADM | Data master career path dan profil RIASEC | MVP | SIT Career Path admin; REV §5.1; DDL 0002 | career_paths, path_riasec_profiles | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ADM-005 | ADM | Data master skill dan pemetaan | MVP | SIT Skill, Skill Mapping; DDL 0002 skills | skills, path_skills, skill_prerequisites | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ADM-006 | ADM | Data master pernyataan discovery dan bank soal | MVP | SIT Career Discovery Questions, Skill Assessment Question Bank; REL T17, T19 | discovery_questions, skill_questions, skill_question_options | T17, T19 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ADM-007 | ADM | Pengaturan sistem | MVP | SIT Pengaturan Sistem; SEED 0007; REL T25 | system_settings, audit_logs | T25 | OD-12 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ADM-008 | ADM | Audit log | MVP | SIT Audit Log; REL T03, T25; DDL 0001 audit_logs | audit_logs, status_history | T03, T25 | OD-23 | 2 | Skema belum cukup (GAP-02); aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ADM-009 | ADM | Pantau review | MVP | SIT Pantau Review (/admin/reviews) | review_assignments, submissions, reviews, audit_logs | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ADM-010 | ADM | Profil dan akun admin | MVP | SIT Profil (/admin/profile), Pengaturan Akun (/admin/account) | users, profiles | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-NOTIF-001 | NOTIF | Notifikasi dalam aplikasi | MVP | SIT Notifikasi (/app, /mentor); ATR §6.2; DDL 0001 notifications | notifications | — | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-NOTIF-002 | NOTIF | Email transaksional | MVP | REV §9 Email notifikasi; REL §8 | notifications, auth_tokens | — | OD-16 | 2 | Skema belum cukup (GAP-06); aplikasi: belum diaudit per requirement; lihat §1.4 |

**Batasan:** data tabel, invarian, jumlah AC, dan OD di matriks ini ditarik dari berkas audit pendamping. Kolom status secara sengaja menggunakan `status_prd_sekarang`, bukan status usulan. Audit pendamping bukan keputusan pemilik proyek dan tidak menutup OD, konflik, atau gap.

## 18. Kriteria penerimaan MVP

| ID | Kriteria |
|---|---|
| MA-01 | Semua FR berfase MVP lulus acceptance criteria-nya pada staging. FR bertanda GAP atau OD terkait tidak boleh ditandai selesai sebelum keputusan terkait dibuat dan, bila perlu, migration baru lolos review. |
| MA-02 | Setiap kode T01 sampai T31 punya minimal satu berkas tes integrasi yang lulus (NFR-TST-001). |
| MA-03 | npm run db:verify menyatakan skema sesuai kontrak (51 tabel, 84 FK, 62 UNIQUE, 12 CHECK) dan seluruh tes database lulus pada MySQL 8.4.x (OD-21). Hasil pada MySQL 8.0 atau MariaDB tidak dihitung. |
| MA-04 | Konten lengkap untuk tiga career path: modul sesuai OD-01, tiap modul punya 3 sampai 4 materi (REV §8), quiz dengan minimal 10 soal aktif, project dengan rubrik total 100; bank soal minimal 8 soal per skill; 36 pernyataan (6 per dimensi); matriks RIASEC per path. |
| MA-05 | Satu alur end-to-end lulus di staging: peserta baru sampai sertifikat Valid yang dapat diverifikasi tanpa login, termasuk satu putaran revisi. |
| MA-06 | Matriks uji RBAC lulus: setiap rute tiga area menolak role yang tidak berhak (FR-AUTH-009). |
| MA-07 | Disclaimer bukan diagnosis psikologis, bukan sertifikasi profesi, dan persetujuan privasi tampil pada halaman yang ditentukan (FR-CD-010, FR-CERT-002, FR-PUB-002). |
| MA-08 | Deployment: staging dan production terpisah, HTTPS, CI/CD, backup, monitoring, MySQL 8.4.x terkelola, object storage, email, dan penjadwal berfungsi (NFR-DEP-001, OD-16). |
| MA-09 | Seluruh keputusan terbuka bertanda blocker (B) pada bagian 16 sudah diputuskan pemilik dan PRD direvisi. |
| MA-10 | UAT dengan 5 sampai 10 pengguna dan mentor selesai dan temuan kritis ditutup (REV §9 Testing). |
| MA-11 | Data sumber semua KPI tersedia untuk dihitung, termasuk keputusan untuk GAP-10. |

Penerimaan MVP oleh pemilik proyek belum dapat dinyatakan: lihat MA-09 untuk keputusan penghalang (OD-01, OD-02, OD-03, OD-04, OD-05, OD-06, OD-07, OD-09, OD-10, OD-11, OD-16, OD-19, OD-21, OD-23).

---

## 19. Tata kelola dokumen dan aturan perubahan

### 19.1 Prinsip sumber kebenaran

1.  Dokumen konsep/Revisi, aturan bisnis/lifecycle final, sitemap final,
    ERD, Relasi dan Integritas, migration SQL, schema contract, seed,
    dan hasil tes harus direkonsiliasi.
2.  PRD menetapkan kebutuhan produk; `design.md` menetapkan rancangan
    teknis/UI; `plan.md` menetapkan urutan implementasi. PRD tidak
    menggantikan keduanya.
3.  Ketika sumber bertentangan, catat sebagai `C-nn` dan `OD-nn`; jangan
    diam-diam memilih salah satu.
4.  File atau tabel yang ada bukan bukti fitur selesai. Acceptance
    criteria membutuhkan bukti tes.
5.  Scope MVP dan Fase 2 dipertahankan; Fase 2 tidak masuk implementasi
    MVP tanpa persetujuan eksplisit.

### 19.2 Aturan migration dan data

-   Migration yang sudah diterapkan bersifat immutable.
-   Perubahan schema melalui migration baru, dengan checksum, schema
    contract, dan tes yang diperbarui.
-   Seed harus idempotent atau memiliki aturan re-run terdokumentasi.
-   Jangan reset database atau menghapus data untuk menyelesaikan
    ketidaksesuaian.
-   Target MySQL 8.4.x tetap berlaku; hasil MySQL 8.0 atau MariaDB bukan
    pengganti bukti pada versi target.

### 19.3 Change log

| Versi | Tanggal | Perubahan |
|---|---|---|
| 0.1.0 | 18 Oktober 2026 | Baseline dari PDF sumber; scope MVP, Fase 2, 112 FR, 15 NFR, acceptance criteria, konflik, keputusan terbuka, gap, risiko, dan kriteria penerimaan. |
| 0.2.0-draft | 18 Oktober 2026 | Status aplikasi, seed Career Discovery, API yang tercatat, fondasi autentikasi, dan batas bukti pengujian disinkronkan. Tidak ada penambahan scope produk. |
| 0.2.1-draft | 18 Oktober 2026 | Koreksi editorial berdasarkan `traceability-audit.md`: inventaris sumber diperjelas, legenda ID dirapikan, referensi kolom sertifikat dikoreksi, dan §17 dibentuk ulang sebagai tabel Markdown. Status per requirement tetap seperti baseline PRD; status usulan audit tetap terpisah. Tidak ada OD, konflik, atau gap yang ditutup. |
| 0.2.2-draft | 18 Oktober 2026 | Struktur dirapikan: butir daftar bernomor yang berubah menjadi heading dikembalikan, §14 direkonstruksi sebagai tabel dari baseline v0.1.0 dan dicocokkan dengan teks 0.2.1, kolom Sumber di §17 dipulihkan dari baseline (sebelumnya "Lihat FR terkait"), legenda §1.1 dijadikan daftar, baris S1 pada §1.2 dikoreksi. Teks requirement, ID, scope, OD, GAP, dan status per requirement tidak berubah. |

### 19.4 Keputusan yang belum final

Semua `OD-nn`, `C-nn`, `GAP-nn`, risiko, asumsi, dan acceptance criteria
baseline tetap berlaku kecuali ada keputusan pemilik proyek yang
tercatat secara eksplisit. Penambahan status implementasi pada §1.4
tidak otomatis menutup keputusan tersebut.
