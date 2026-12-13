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
| Jumlah requirement | 114 FR (MVP) dan 15 NFR; 6 butir Fase 2 tanpa rincian |
| Keputusan terbuka / konflik / gap | 24 OD (13 penghalang), 15 konflik, dan 10 gap skema; P1-P10 dicatat terpisah. |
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
| S6 | `bakatkita-db.zip`, migration `0001`–`0008` (`db/migrations/`) | Inventaris migration terkini diverifikasi oleh Stage 5 Audit; riwayat dokumen sumber awal yang menyebut 0001–0007 bersifat historis. Audit schema bukan bukti seluruh test suite lulus. | DDL / SEED |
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
| Database | Paket `bakatkita-db`, migration 0001–0008, database development `bakatkita_dev` pada MySQL 8.4.3 (Stage 5 Audit). | Schema verifier melaporkan 53 tabel domain, 90 FK, 64 UNIQUE, 12 CHECK dan schema sesuai contract. Tabel e-learning yang diperiksa berisi 0 baris; Stage 5 tidak menjalankan test suite. Migration historis tetap immutable; fakta schema, status test, dan target desain dijelaskan terpisah di §12.1 dan §12.6. |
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

-   Migration 0001--0008 yang telah diaudit tidak diubah atau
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

PRD mempertahankan alur produk registrasi sampai sertifikat serta tiga Career Path (Web Developer (Frontend), UI/UX Designer, Data Analyst), dengan peran Peserta, Mentor, dan Admin. Stage 5 Audit melaporkan 53 tabel domain A sampai F pada schema saat ini. Target perencanaan K-02 adalah 3 Career Path, 10 Program, 50 Module, 250 Lesson, dan 10 Final Project; target ini bukan jumlah data aktual atau persetujuan bahwa seluruh katalog masuk MVP. Cakupan rollout 10 Program versus pilot Program 01 tetap terbuka pada P8.

Portfolio, bootcamp, dan analytics adalah Fase 2 (REV §5.1).

Posisi proyek: progres sebelumnya mencatat fondasi aplikasi Next.js, helper database, sejumlah API, seed Career Discovery, dan autentikasi. Stage 5 Audit menginspeksi file aplikasi/API; keberadaan kode tidak membuktikan seluruh requirement selesai atau teruji. Catatan UI dan alur yang bersumber dari progres 18 Oktober 2026 adalah snapshot bertanggal, bukan verifikasi terkini. Target perencanaan kurikulum ditetapkan K-02; cakupan MVP dan keputusan owner yang belum selesai tercatat pada §16.7.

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
| KPI-05 | Submission Turnaround Time (TAT) — kebijakan simulasi P9 | End-to-end TAT dari submissions.submitted_at sampai keputusan FINAL pertama yang valid; definisi kebijakan tercatat pada P9-D01–D14 sebagai asumsi proyek, sementara dukungan teknis masih divalidasi | Target KPI belum ditetapkan; target historis <=3 hari kerja tidak aktif | submissions.submitted_at; reviews.reviewed_at (semantik timestamp FINAL pertama perlu diverifikasi); data transisi/assignment yang dibutuhkan belum lengkap |
| KPI-06 | Sertifikat terbit | Jumlah e-certificate terbit pada masa uji coba | >= 20 | certificates.status, issued_at |
| KPI-07 | Retensi 30 hari | Pengguna kembali dalam 30 hari setelah registrasi | >= 25% | users.last_login_at (lihat GAP-10) |
| KPI-08 | Kepuasan pengguna | Rata-rata rating survei (1 sampai 5) | >= 4,0 | satisfaction_surveys.rating |
| KPI-09 | Okupansi bootcamp (Fase 2) | Kuota terisi dibanding tersedia | >= 70% | tabel Fase 2 (belum dirinci) |

### KPI-05 — Submission Turnaround Time (TAT), P9

**Status kebijakan: ASSUMED PRODUCT POLICY FOR COMPETITION PROJECT; ditetapkan sebagai Simulated Product Owner Decisions P9-D01–P9-D14.** Tidak ada Owner eksternal yang memberi persetujuan. PRD tetap `0.2.2-draft` dan belum disetujui. P9 tetap OPEN untuk technical validation dan implementasi; kebijakan simulasi bukan bukti fitur tersedia.

- **Tujuan dan populasi:** KPI-05 adalah process KPI end-to-end untuk penyelesaian proses submission, bukan ukuran tunggal performa individu mentor. Completed TAT hanya mencakup submission dengan keputusan FINAL pertama yang valid; yang belum FINAL tidak masuk TAT selesai dan tetap dilaporkan terpisah sebagai backlog.
- **Titik awal/akhir dan formula:** `TAT = timestamp keputusan FINAL pertama yang valid - submissions.submitted_at`, dihitung dalam menit operasional menurut kalender P9-D04. Timestamp akhir harus merepresentasikan FINAL pertama yang valid. `reviews.reviewed_at` hanya boleh dipakai setelah semantik dan keandalannya diverifikasi; jangan mengasumsikan `finalized_at` atau `review_started_at` tersedia. Timestamp FINAL pertama tidak ditimpa oleh koreksi selanjutnya; aturan koreksi tetap P3.
- **Submission ulang dan reassignment:** Submission baru setelah FINAL `REVISION` merupakan siklus tersendiri dengan `submitted_at`-nya sendiri sesuai K-23. Reassignment tidak mereset TAT dan menggunakan histori assignment efektif sesuai K-24.
- **Kalender operasional:** Asumsi kalender P9 memakai `Asia/Jakarta`, Senin–Jumat, jam 09.00–12.00 dan 13.00–17.00 WIB; istirahat 12.00–13.00 tidak dihitung. Satu hari = 420 menit operasional. Perhitungan menggunakan menit operasional dan laporan menyajikan jam operasional serta ekuivalen hari operasional. Sabtu/Minggu tidak dihitung; hari libur hanya dikecualikan bila ditandai non-operasional pada kalender yang berlaku. Kiriman di luar jam operasional mulai dihitung pada periode operasional berikutnya. Kalender historis harus berversi dan dapat diidentifikasi. Ini asumsi produk simulasi, bukan kalender operasional nyata yang sudah terbukti.
- **Agregasi, cohort, target:** Pelaporan bulanan menampilkan median sebagai KPI utama, rata-rata sebagai pelengkap, dan `n` untuk populasi observasi yang sama. Jika `n=0`, tampilkan tidak tersedia, bukan nol. Completion cohort dikelompokkan menurut bulan FINAL pertama; submission cohort menurut bulan `submitted_at`, dengan outstanding tetap terlihat. Tidak ada target numerik sekarang. Evaluasi baseline awal disarankan setelah sekurangnya 3 bulan atau 30 completed submissions, mana yang lebih lambat; observasi dapat diperpanjang sampai 6 bulan. Jika volume tetap rendah, laporkan deskriptif tanpa klaim target tervalidasi. Angka tersebut asumsi perencanaan, bukan target resmi atau kecukupan statistik yang dijamin.
- **Backlog:** Laporkan submission backlog dan project follow-up backlog sebagai dua unit terpisah. Kategori submission: `UNASSIGNED_QUEUE` untuk submission `SUBMITTED` tanpa mentor efektif; `WAITING_FOR_MENTOR` untuk `SUBMITTED` dengan mentor efektif sebelum review dimulai. `IN_REVIEW` bukan waiting queue. `PENDING_PARTICIPANT_ACTION` adalah project `REVISION_REQUESTED` setelah FINAL `REVISION`, bukan submission yang belum FINAL. Satu item masuk tepat satu kategori per snapshot; kondisi yang tak dapat dipetakan dicatat sebagai exception, bukan dipaksakan.
- **Snapshot dan usia backlog:** Snapshot tersimpan pada akhir bulan pukul 23.59 WIB, dapat direproduksi, dan koreksi dibuat sebagai revisi baru dengan alasan, waktu, pelaku jika tersedia, sumber data dan versi kalender. Age band 0–5, 6–10, 11–15, dan >15 hari operasional adalah klasifikasi analitis, bukan SLA, target, atau eskalasi. Titik awal submission backlog adalah `submitted_at`; project follow-up memakai timestamp FINAL `REVISION` yang valid.
- **Metrik pendukung proses:** Mentor Queue Time mengukur assignment mentor efektif sampai review dimulai; interval assignment/reassignment harus direkonstruksi tanpa overlap atau double count dan waktu tanpa mentor tidak dibebankan ke mentor. Mentor Review Execution Duration mengukur durasi status `IN_REVIEW`, tetapi bukan otomatis waktu kerja aktif. Bila histori event tak memadai, laporkan sebagai process-level duration. Atribusi durasi `IN_REVIEW` ketika mentor berganti sementara status tetap berlangsung masih OPEN; jangan mengarang formula atribusi individual.
- **Batas terhadap SLA:** Kalender/formula TAT terpisah dari FR-MEN-012 dan K-25/K-26. SLA tetap mengukur umur submission `SUBMITTED` saat dibaca, Senin–Jumat WIB tanpa kalender libur, mengecualikan tanggal pengiriman, berhenti saat `IN_REVIEW`, nilai awal N=5 provisional, dan tidak memerlukan scheduler. `review_assignments.due_at` bukan sumber kebenaran SLA.
- **Data dan technical validation:** Stage 5 Audit memverifikasi kolom `submissions.submitted_at`, `reviews.reviewed_at`, serta `review_assignments.assigned_at`, `due_at`, `completed_at`; audit tidak membuktikan semantik FINAL pertama, first `IN_REVIEW`, histori assignment/reassignment efektif, snapshot historis, atau kalender operasional berversi. Tabel e-learning yang diperiksa berisi nol baris. Kebutuhan timestamp/event, interval, snapshot, kalender dan audit trail harus dianalisis; tidak ada kolom/tabel yang diklaim tersedia tanpa bukti.
- **Hubungan requirement:** P9 belum memiliki FR resmi. P9-AC-01 sampai P9-AC-12 di §14.7 tetap ID proposal/non-official, tidak menambah hitungan FR/AC dan bukan bukti implementasi. Target historis <=3 hari kerja tidak aktif; N=5 K-25 bukan target KPI. Lihat [P9 Simulated Product Owner Decisions](docs/srs/phase-2-curriculum/P9_SIMULATED_PRODUCT_OWNER_DECISIONS.md) dan P9-D01–D14.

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
- Baseline target perencanaan K-02 adalah 3 Career Path, 10 Program, 50 Module, 250 Lesson, dan 10 Final Project. Alokasi katalog 4/3/3 Program menghasilkan target 20/15/15 Module per Career Path, dengan target 5 Module per Program. Angka 15, 16, dan 48 di sumber historis telah digantikan untuk baseline perencanaan; OD-01 tetap tercatat sebagai sejarah dan tidak menentukan jumlah MVP. Target ini bukan constraint, ambang publikasi, jumlah aktual, atau bukti konten tersedia.
- Program 01 adalah pilot dengan 5 Module dan 25 judul Lesson. Judul/urutan tersedia, tetapi materi dan completion criteria belum tersedia; jangan menganggap pilot siap dipublikasikan hanya dari judul (K-03, K-41).
- Apakah MVP mencakup seluruh katalog 10 Program atau memulai hanya dari Program 01 tetap merupakan keputusan owner P8. Early access gratis; tidak ada pembayaran dalam MVP.
- Baseline rencana K-02 tetap 3 Career Path, 10 Program, 50 Module, 250 Lesson, dan 10 Final Project; ini target, bukan data atau batas schema. Distribusi target module 20/15/15 (5 per Program). Program 01 pilot memiliki 5 Module dan 25 Lesson, tetapi sumber hanya memastikan judul dan urutan; materi lengkap belum tersedia. Rollout 10 Program tetap terbuka pada P8. Pembayaran tidak diaktifkan untuk early access gratis.
- Konten kurikulum dan lesson Program 01 belum lengkap/siap publikasi. Stage 5 melaporkan 0 baris pada tabel e-learning yang diperiksa; hal ini bukan bukti bahwa tabel/path/skill non-e-learning kosong. Kelengkapan seluruh seed di luar cakupan pemeriksaan Stage 5 tidak diasumsikan (GAP-08).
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
| LRN | Enrollment, Roadmap, dan Pembelajaran | C, D, E | Enrollment, roadmap, status modul, materi, quiz, penyelesaian enrollment, dashboard, survei. | Tidak: authoring konten (CLS), review project (MEN).| 17 |
| MEN | Submission dan Mentor Review | E | Pengiriman project, penugasan, rubrik, review, revisi, SLA, koreksi. | Tidak: penerbitan sertifikat (CERT). | 17 |
| CLS | Kelas dan Konten Mentor | D | Kelas, modul, materi, quiz, project, rubrik, moderasi, versi konten. | Tidak: pengerjaan peserta. | 10 |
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

Skill Gap menggunakan level assessment dan evidence module COMPLETED pada enrollment lain dengan Career Path yang sama sesuai K-11; gap = max(target - effective level, 0), priority = gap x weight. Gap 0 tidak mengatur `is_mastered` otomatis. Program roadmap memakai `modules.position`; urutan legacy yang mengandalkan prerequisite dipertahankan.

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

#### FR-LRN-001: Enrollment ke Program

Enrollment baru ditujukan ke Program melalui `programId` positif, bukan ke Career Path yang mungkin memiliki beberapa Program. Kelas dan Curriculum Version yang dipilih harus sama-sama PUBLISHED. Hanya role USER yang dapat mendaftar dan satu pengguna hanya dapat memiliki satu enrollment ACTIVE secara global. `careerPathId` lama hanya diterima jika dapat dipetakan ke tepat satu pasangan Program/version/class PUBLISHED; selain itu server meminta pemilihan Program secara eksplisit (K-05, K-08, K-32).

- Sumber: REV §5.1 Learning; ATR §2.2 Enrollment, §3; REL T05, T29
- Tabel: `enrollments`, `classes`, `users`
- Invarian: T05, T29
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-002: Re-enrollment dan perpindahan Program

Enrollment ARCHIVED bersifat final dan tidak dapat diaktifkan kembali. Setelah enrollment sebelumnya COMPLETED atau ARCHIVED, peserta dapat membuat enrollment baru sebagai baris baru pada versi dan kelas PUBLISHED terbaru untuk Program yang dipilih. Progres lama tidak dipindah atau digabung, tetap tersimpan read-only, dan enrollment lama tidak berubah otomatis ketika versi/class diarsipkan. Re-enrollment mengikuti prasyarat assessment yang berlaku pada keputusan K-06; cakupan prasyarat assessment untuk semua first enrollment tetap terbuka dan FR-SA-007 tidak diubah (K-06, K-09, K-10, K-33).

- Sumber: REV §3.3 Ganti career path; ATR §2.2 Enrollment, §4.4; REL T29
- Tabel: `enrollments`, `module_progress`, `status_history`
- Invarian: T29
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-003: Pembuatan roadmap

Roadmap terikat pada enrollment, class, Program, dan Curriculum Version yang sama. Untuk enrollment Program, roadmap memakai seluruh Module dalam versi enrollment; setiap item memiliki progress terkait. Satu enrollment hanya memiliki satu roadmap ACTIVE. Roadmap baru tidak mencampur atau memindahkan riwayat enrollment lain. Prasyarat assessment untuk first enrollment tetap mengikuti ruang lingkup requirement yang berlaku dan pertanyaan terbukanya; K-06 secara eksplisit mengatur prasyarat pada re-enrollment.

- Sumber: ATR §2.2 Roadmap, §4.2; REL T06, T07; DDL 0004
- Tabel: `roadmaps`, `roadmap_items`, `module_progress`, `skill_assessment_attempts`
- Invarian: T06, T07
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-004: Urutan roadmap

Untuk enrollment Program, urutan roadmap mengikuti `modules.position` pada Curriculum Version; posisi tersebut disalin ke `roadmap_items.position`, dan Module N+1 terbuka setelah Module N COMPLETED. Program tidak disusun ulang menurut prioritas Skill Gap. Perilaku urutan `orderModulesByPrerequisite` dan roadmap lama untuk enrollment Career Path tetap dipertahankan (K-04, K-16).

- Sumber: ATR §4.2 langkah 5, §4.3; REV §7.2 Roadmap
- Tabel: `roadmap_items`, `modules`, `skill_prerequisites`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-005: Bukti module selesai dan status mastered

Skill Gap menggunakan bukti Module COMPLETED dari seluruh enrollment peserta pada Career Path yang sama; re-enrollment tidak menurunkan bukti tersebut. Gap 0 tidak mengisi `is_mastered` secara otomatis. Module completion tetap bergantung pada seluruh required Lesson dan evaluasi wajib sesuai FR-LRN-007. Apakah status mastered mengubah kewajiban Lesson/evaluasi atau Final Project masih terbuka pada P10; tidak ada kewajiban yang dikecualikan berdasarkan asumsi (K-11, K-15).

- Sumber: ATR §4.2 langkah 4, §4.4; REV §3.3 Skill gap kecil atau nol
- Tabel: `roadmap_items`, `module_progress`, `project_progress`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-04

#### FR-LRN-006: Roadmap dan versi kurikulum baru

Curriculum Version PUBLISHED tidak diubah. Perubahan atau tambahan Module diterbitkan sebagai Curriculum Version baru. Enrollment yang sudah ada tetap terikat pada class/version semula dan roadmap/progress-nya tidak otomatis dipindahkan atau digabung; enrollment baru memakai pasangan version/class PUBLISHED terbaru (K-01, K-10, K-32, K-33).

- Sumber: REL §2 Modul baru pada kelas yang sudah diikuti; REL T07
- Tabel: `roadmap_items`, `module_progress`
- Invarian: T07
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-007: Penyelesaian Module

Status progress Module diturunkan server. Module menjadi COMPLETED hanya setelah seluruh required Lesson dan seluruh evaluasi pembelajaran wajib pada Module itu terpenuhi. Untuk Module 05, Final Project APPROVED menjadi syarat Module completion hanya bila secara eksplisit ditetapkan sebagai completion requirement; keputusan hubungan itu tetap terbuka pada P1. Lesson progress dan module progress diperbarui dalam satu transaksi setelah kewajiban terakhir terpenuhi. Project approval, Module completion, Program completion, enrollment COMPLETED, dan kelayakan sertifikat adalah status berbeda (K-15, K-40, P1, P5).

- Sumber: ATR §2.2 Module progress; REV §7.3
- Tabel: `module_progress`, `material_progress`, `quiz_attempts`, `project_progress`
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-LRN-008: Lesson berurutan dan akses historis

Lesson pada Curriculum Version memiliki urutan linear. Untuk enrollment ACTIVE, Lesson N hanya dapat dimulai setelah Lesson N-1 COMPLETED; status terkunci dihitung dan divalidasi server. Lesson completion divalidasi server berdasarkan completion criteria per Lesson, bukan status atau persentase yang dikirim client. Sampai criteria yang disetujui tersedia, aksi progress yang diterima hanya `START` (K-04, K-12, K-14). Enrollment COMPLETED atau ARCHIVED dapat membaca materi/version yang terikat tanpa batas urutan, tetapi tidak dapat mengubah progress; akses mengikuti status version PUBLISHED atau ARCHIVED dan hak enrollment, bukan status class saja (K-10, K-30).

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

#### FR-LRN-010: Percobaan quiz tanpa batas dan resume

Quiz dapat diulang tanpa batas dan tanpa cooldown. Maksimal satu quiz_attempt berstatus IN_PROGRESS per enrollment dan quiz; permintaan berikutnya melanjutkan attempt aktif yang sama. Attempt menyimpan urutan soal acak dan jawaban untuk resume; best score dipertahankan dan tidak diturunkan oleh attempt berikutnya. Nomor attempt dihitung server secara aman dalam transaksi; UNIQUE constraint target mengunci pasangan enrollment/quiz. Nilai questions_per_attempt dan pass_percent tetap mengikuti konfigurasi sampai SME menetapkan (K-17).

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

#### FR-LRN-013: Status enrollment dan Program completion

Status enrollment `COMPLETED` tidak boleh dianggap otomatis setara dengan Program Completion atau certificate eligibility. Gate B / Program Completion menurut K-40 memerlukan seluruh required learning pada Module 01–05, evaluasi pembelajaran wajib, Final Project APPROVED, dan prasyarat Program lain yang disepakati; Final Project approval saja tidak cukup. Hubungan gate tersebut dengan transisi enrollment ke `COMPLETED` dan penerbitan sertifikat belum diputuskan dan tetap terbuka pada P5. Syarat transisi enrollment tidak disimpulkan dari jumlah Module yang kebetulan tercatat.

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

#### FR-LRN-017: Refleksi Lesson

Peserta pemilik enrollment ACTIVE dapat membuat dan mengedit satu refleksi teks biasa per enrollment dan Lesson setelah Lesson dimulai. Refleksi tidak memiliki skor, tidak dirender sebagai HTML, dan hanya menyimpan jawaban terkini tanpa riwayat revisi untuk pilot. Batas panjang divalidasi setelah trim dari konfigurasi; 20–2.000 karakter adalah nilai awal provisional. Refleksi pemilik dapat dibaca pada enrollment ACTIVE, COMPLETED, atau ARCHIVED; enrollment COMPLETED/ARCHIVED read-only, dan mentor tidak mendapat akses pada pilot (K-10, K-13, K-17).

- Sumber: Decision Log K-13; Database Design Proposal §4
- Tabel: target `lesson_reflections` dan enrollment/lesson terkait; belum tersedia pada migration/schema contract saat Stage 5 Audit
- Fase: MVP
- Status: kebutuhan PRD; schema/API belum tersedia dan belum diimplementasikan

### 9.7 MEN: Submission dan Mentor Review

#### FR-MEN-001: Gate A pembelajaran dan lifecycle submission

Brief Final Project dapat dilihat ketika Module 05 terbuka. Gate A sebelum submission hanya memeriksa enrollment/hak akses peserta, seluruh Lesson wajib Module 05, dan evaluasi pembelajaran wajib Module 05 bila ada; Gate A tidak membaca `project_progress`, `submissions`, atau `reviews`. Secara terpisah, Submission Lifecycle Validation memeriksa status project, submission terbuka, nomor attempt, dan transisi sesuai K-20–K-23. Perilaku akses peserta untuk status project LOCKED/AVAILABLE tetap terbuka pada P4 (K-35).

- Sumber: REV §7.3; ATR §2.1 tabel transisi LOCKED ke AVAILABLE; SIT Project
- Tabel: `project_progress`, `quiz_attempts`, `status_history`
- Invarian: T11
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-002: Pengiriman project

Peserta mengirim submission dengan minimal satu artefak valid berupa file selesai diunggah dan milik peserta, atau URL HTTP/HTTPS yang tidak kosong setelah trim; keduanya boleh disertakan dan aturan Program boleh mensyaratkan keduanya. Catatan saja bukan artefak. Server mengalokasikan `attempt_no` monotonik; hanya satu submission terbuka per enrollment dan project. Rubric yang dipakai disalin/diikat pada submission untuk mempertahankan hasil historis (K-21, K-38, K-42).

- Sumber: REV §9 Upload proyek; ATR §2.1; REL T04, T11; DDL 0005 submissions
- Tabel: `submissions`, `project_progress`, `rubrics`, `files`
- Invarian: T04, T11
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-003: Batas bisnis submission project

Jumlah submission tidak dibatasi oleh kebijakan bisnis dan tidak memiliki tenggat. Target `project_progress.max_attempts` adalah NULL tanpa default 4; NULL berarti unlimited. Bila kelak digunakan nilai numerik, server memvalidasinya. Target `current_attempt_no` dan `submissions.attempt_no` adalah `BIGINT UNSIGNED`; ini desain target, bukan fakta schema yang sudah diterapkan (K-20, K-42).

- Sumber: REV §7.4; ATR §2.1, §9 keputusan 1; REL T14; DDL 0005; SEED review.max_revisions
- Tabel: `project_progress`, `system_settings`
- Invarian: T14
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-12

#### FR-MEN-004: Penugasan review dan SLA

Submission ditugaskan ke mentor pemilik class sebagai penilai default melalui `review_assignments`; hanya satu assignment ACTIVE per submission dan mentor harus ACTIVE serta VERIFIED. `due_at` tidak menjadi sumber kebenaran SLA; umur respons dinilai dinamis dari `submitted_at` ketika data dibaca sesuai FR-MEN-012 (K-24–K-26).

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

Review dinilai server per seluruh kriteria rubric dengan skor 0–100. Bobot tiap rubric version harus >0 sampai 100 dan jumlah tepat 100%; setiap criterion ditandai mandatory atau non-mandatory. Mandatory criterion memiliki `min_score` 1–100; non-mandatory tidak memiliki minimum. Server menghitung weighted sum dengan desimal dan ROUND_HALF_UP dua desimal. Verdict APPROVED hanya bila total minimal 75.00 dan setiap mandatory criterion memenuhi minimum; selain itu REVISION dan feedback wajib. Review FINAL tidak diedit melalui alur biasa. Nilai nama, bobot, dan minimum tiap Program belum ditetapkan (K-19, K-36, K-37).

- Sumber: REV §7.4; ATR §2.1; REL T12; DDL 0005 reviews, review_scores; SEED review.approve_score
- Tabel: `reviews`, `review_scores`, `rubric_criteria`, `rubrics`
- Invarian: T12
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-09, OD-12

#### FR-MEN-007: Transisi status project setelah review

Transisi submission/project/review berjalan dalam satu transaksi. Submission baru membuat submission dan project berstatus SUBMITTED; review dimulai dengan IN_REVIEW; verdict FINAL REVISION membuat submission REVIEWED dan project REVISION_REQUESTED; verdict APPROVED membuat submission REVIEWED dan project APPROVED lalu memicu evaluasi module completion bila relevan. Nama status schema dipertahankan dan tidak dipertukarkan dengan verdict atau label tampilan. `REVISION_LIMIT` tetap nama enum historis tetapi tidak menjadi batas attempt bisnis aktif; setelah project APPROVED, submission baru dilarang (K-20, K-22, K-23).

- Sumber: ATR §2.1; REL T11, T14; DDL 0005
- Tabel: `project_progress`, `submissions`, `review_assignments`, `reviews`, `status_history`
- Invarian: T11, T14
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-008: Kirim ulang setelah revisi

Dari REVISION_REQUESTED peserta dapat membuat submission baru; nomor attempt berikutnya dialokasikan server secara monotonik. Riwayat submission lama tetap read-only. Revision tidak menghapus atau mereset lesson progress maupun evaluasi pembelajaran yang telah selesai; peserta tidak mengulang syarat tersebut untuk resubmission (K-20, K-21, K-23, K-42).

- Sumber: ATR §2.1 REVISION_REQUESTED ke SUBMITTED
- Tabel: `submissions`, `project_progress`
- Invarian: T11
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-009: Jatah tambahan legacy di REVISION_LIMIT (nonaktif)

Alur bisnis tidak memberi jatah tambahan dari `REVISION_LIMIT`: submission unlimited tidak memakai REVISION_LIMIT sebagai batas attempt. Nilai status schema tetap dipertahankan demi kompatibilitas historis, tetapi bukan izin untuk menaikkan cap atau mengubah kebijakan K-20/K-42. Keberadaan dan tujuan setting legacy masih menunggu keputusan owner P6.

- Sumber: ATR §2.1, §9 keputusan 2; REL T14; SEED review.extra_attempts_default
- Tabel: `project_progress`, `status_history`, `system_settings`
- Invarian: T14
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-010: APPROVED terkunci dan dibuka kembali oleh admin

Project APPROVED terkunci terhadap perubahan oleh peserta dan mentor; tidak ada submission baru setelah APPROVED menurut K-21. Apakah Admin dapat membuka kembali project APPROVED dalam kondisi khusus, serta konsekuensi statusnya, tetap terbuka pada P3. Tidak ada hak reopen yang disimpulkan dari kewenangan reassignment.

- Sumber: ATR §2.1 APPROVED ke REVISION_REQUESTED; REL T14
- Tabel: `project_progress`, `audit_logs`, `status_history`
- Invarian: T14, T25
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-23

#### FR-MEN-011: Koreksi review FINAL

Dalam alur reassignment, hanya review DRAFT milik mentor lama yang menjadi SUPERSEDED; review FINAL tidak disupersede oleh reassignment dan submission REVIEWED tidak dialihkan. Apakah Admin dapat melakukan koreksi/supersede FINAL secara terpisah dalam kondisi khusus tetap terbuka pada P3. Status SUPERSEDED tetap terpisah dari verdict APPROVED/REVISION (K-24).

- Sumber: REL T13; DDL 0005 reviews
- Tabel: `reviews`, `certificates`, `audit_logs`
- Invarian: T13
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-MEN-012: Penanda terlambat, pengingat, dan eskalasi SLA

Indikator overdue dihitung dinamis saat data dibaca dari `submitted_at` selama submission masih SUBMITTED. Perhitungan memakai Senin–Jumat WIB, tanpa kalender hari libur, mengecualikan tanggal pengiriman, dan mulai overdue pukul 00:00 WIB pada hari kerja ke-(N+1); pengiriman akhir pekan mulai dihitung Senin. SLA berhenti saat status menjadi IN_REVIEW. Nilai awal N=5 hari kerja bersifat provisional dan dibaca dari konfigurasi. Indikator ini tidak memerlukan scheduler dan `review_assignments.due_at` bukan sumber kebenarannya. Reminder/escalation tetap menunggu keputusan P7; FR-MEN-017 tentang peserta tidak aktif setelah revisi adalah alur terpisah (K-25, K-26).

- Sumber: REV §3.3, §4.1, §7.4; ATR §2.1; REL T26; SEED review.sla_working_days, review.escalate_working_days
- Tabel: `review_assignments`, `submissions`, `notifications`, `audit_logs`
- Invarian: T26
- Fase: MVP
- Status: Skema belum cukup (GAP-01); aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-10, OD-16, OD-23

#### FR-MEN-013: Pengalihan submission ke mentor lain

Admin hanya dapat mengalihkan assignment ke mentor valid lain; Admin tidak pernah menjadi penilai. Assignment lama ditutup sebagai REASSIGNED sebelum assignment baru ACTIVE dibuat dalam satu transaksi. Status submission/project tidak berubah saat reassignment, termasuk status IN_REVIEW; submission REVIEWED tidak dapat dialihkan. Review DRAFT mentor lama menjadi SUPERSEDED. Jika tidak ada mentor tersedia, submission menunggu dan umur SLA tetap dihitung (K-24).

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

#### FR-CLS-001: Siklus status kelas dan version

Status kelas existing: DRAFT, PENDING_MODERATION, PUBLISHED, REJECTED, ARCHIVED. Curriculum Version target memiliki lifecycle version tersendiri; class terikat pada satu version dan publication class/version berjalan atomik. Hanya pasangan class/version PUBLISHED yang dipakai untuk enrollment baru. Version dan konten PUBLISHED immutable; akses historis mengikuti aturan FR-LRN-008 (K-01, K-10, K-32, K-34, K-39).

- Sumber: ATR §2.2 Class; REL T05, T21; DDL 0003 classes
- Tabel: `classes`, `status_history`
- Invarian: T05, T21
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CLS-002: Mentor membuat kelas

Mentor VERIFIED sebagai author menyusun class delivery untuk satu Curriculum Version DRAFT dan pemilik class harus mentor nyata yang memenuhi pemeriksaan kelayakan saat aksi. Class/version harus konsisten dengan Career Path induk; class harus memiliki owner mentor sebelum publish. Identitas author dibedakan dari reviewer/approver dan disimpan dalam rancangan moderasi terpisah; field author tersebut belum tersedia pada schema saat ini (K-27–K-29, K-39).

- Sumber: REV §3.2 Flow Mentor langkah 3; SIT Kelas; REL T02
- Tabel: `classes`, `mentor_profiles`
- Invarian: T02
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CLS-003: Publikasi version dan class per Program

Satu Career Path dapat memiliki beberapa Program. Pada satu waktu, maksimal satu Curriculum Version per Program berstatus PUBLISHED dan maksimal satu class berpasangan dengannya. Class PUBLISHED terikat ke tepat satu version; tidak ada aturan satu class PUBLISHED untuk seluruh Career Path. Pergantian version mengarsipkan version lama lalu menerbitkan version/class baru dalam satu transaksi setelah baris Program dikunci; enrollment lama tetap pada class/version awal. Constraint version-per-Program dan class-per-version memiliki cakupan berbeda dan saling melengkapi (K-32, K-34, K-39).

- Sumber: ATR §3 R3.1, R3.2; REL T22; DDL 0003 classes
- Tabel: `classes`, `enrollments`
- Invarian: T22
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-20

#### FR-CLS-004: Struktur kurikulum Program dan konten

Struktur konten mengikuti Career Path → Program → Curriculum Version → Module → Lesson. Setiap class mengikat satu version; Module dimiliki version, bukan langsung class. Module dan Lesson mengikuti `position`. `primary_skill_id` harus terhubung ke `path_skills` pada Career Path yang sama dan skill yang sama boleh dipakai beberapa Module. Baseline perencanaan adalah 10 Program/50 Module/250 Lesson/10 Final Project (5 Module per Program), bukan constraint jumlah konten atau bukti konten tersedia. Setiap Program memiliki satu Final Project pada Module 05; Program 01 bernama “Responsive Website”. Project tambahan pada Module 01–04 belum diputuskan (P2). Detail rubric per Program belum tersedia; nilai bobot individual tidak dikarang (K-02, K-18, K-37, K-39, K-40).

- Sumber: ATR §3; REV §7.4; SIT halaman Mentor Modul/Materi/Quiz/Project/Rubrik; REL T18
- Tabel: `modules`, `materials`, `quizzes`, `quiz_questions`, `quiz_question_options`, `projects`, `rubrics`, `rubric_criteria`
- Invarian: T18
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4
- Keputusan terkait: OD-01

#### FR-CLS-005: Syarat mengajukan moderasi

Class dapat diajukan ke moderasi jika memiliki owner mentor valid, required content sesuai struktur version, quiz yang dipakai memiliki bank soal valid, rubric untuk Final Project memenuhi struktur penilaian, dan graf prasyarat skill tidak siklik. Author, mentor reviewer independen, dan Admin approver adalah user berbeda; jika mentor reviewer independen tidak tersedia, tahap itu dapat dilewati dan skip dicatat, lalu Admin melakukan pemeriksaan penuh. Detail rekaman tahap author/reviewer/approver memerlukan perubahan desain karena `class_moderations` saat ini hanya merepresentasikan satu tahap Admin (K-27–K-29). Validasi completion criteria pada publication diatur terpisah pada FR-CLS-010.

- Sumber: ATR §3 R3.3; REL T18
- Tabel: `classes`, `modules`, `materials`, `quizzes`, `quiz_questions`, `quiz_question_options`, `rubrics`, `rubric_criteria`, `skill_prerequisites`
- Invarian: T18
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CLS-006: Moderasi kelas oleh admin

Admin adalah approver akhir dan menyetujui/menolak class yang menunggu moderasi; penolakan memerlukan alasan. Author tidak boleh menjadi reviewer atau approver, reviewer harus mentor independen, dan approver harus Admin. Stage rekomendasi mentor dan approval Admin dicatat terpisah; schema saat ini hanya memiliki satu rekaman moderasi dan belum dapat merekam semua tahap. Publication Curriculum Version/class tetap melalui transaksi atomik FR-CLS-003, bukan hanya perubahan status class (K-28, K-29, K-34).

- Sumber: REV §3.2 Flow Mentor langkah 4; SIT Moderasi Kelas; REL T21; DDL 0003 class_moderations
- Tabel: `class_moderations`, `classes`, `status_history`
- Invarian: T21
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4

#### FR-CLS-007: Edit kelas setelah PUBLISHED

Curriculum Version dan konten PUBLISHED immutable. Koreksi atau perubahan konten diterbitkan sebagai Curriculum Version baru melalui moderasi dan publication gate yang berlaku; konten versi lama tidak diedit agar enrollment historis tetap konsisten. Perubahan draft boleh dilakukan sebelum publication. (K-01, K-10)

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

#### FR-CLS-010: Completion criteria sebagai publication gate Lesson

Sebelum Curriculum Version dipublikasikan, setiap required Lesson di dalam version harus memiliki completion criteria terstruktur yang dapat divalidasi server. Pemeriksaan dilakukan server pada proses publication. Jika ada criteria yang tidak tersedia atau tidak valid, publication ditolak dan Curriculum Version tetap DRAFT. Aturan ini berlaku bagi seluruh Program; K-12 tetap mengatur penyelesaian Lesson, sedangkan K-04 hanya mengatur urutan `position`. Requirement ini tidak menetapkan format/schema criteria, jenis criteria per Lesson, kolom database, atau status baru. Judul dan urutan 25 Lesson Program 01 saja tidak memenuhi gate ini (K-04, K-12, K-41).

- Sumber: Decision Log K-41; Stage 15.3 Final Consistency Audit; Program 01 Curriculum
- Tabel: target Curriculum Version, Module, dan Lesson; entitas lesson/version belum tersedia pada migration/schema contract saat Stage 5 Audit
- Invarian: publication validation server-side
- Fase: MVP
- Status: requirement baru; schema/API belum tersedia dan belum diimplementasikan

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

Pada pencabutan karena plagiarisme atau pelanggaran tidak ada penerbitan ulang sertifikat otomatis. Project reopen atau perubahan status menjadi REVISION_REQUESTED belum diputuskan (P3); tidak ada reopen otomatis yang diasumsikan.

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

Admin mengelola setting yang disetujui dan mencatat perubahan di audit_logs. Nilai quiz mengikuti konfigurasi per quiz dan snapshot attempt (K-17); setting limit harian quiz, cap/revisi submission, dan nilai SLA legacy bukan aturan aktif tanpa keputusan P6. SLA overdue menggunakan K-25/K-26; kebijakan reminder/escalation tetap P7.

- Sumber: SIT Pengaturan Sistem; SEED 0007; REL T25
- Tabel: `system_settings`, `audit_logs`
- Invarian: T25
- Fase: MVP
- Status: Skema ada; aplikasi: belum diaudit per requirement; lihat section 1.4
- Keputusan terkait: P6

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
| Nilai lulus quiz module | Mengikuti konfigurasi sampai SME menetapkan; nilai awal lama bukan keputusan final | `quizzes.pass_percent`; attempt menyimpan snapshot | K-17; nilai konfigurasi provisional |
| Percobaan quiz module | Unlimited retake, tanpa cooldown; maksimal satu attempt aktif per enrollment/quiz | `quiz_attempts.open_key` pada schema yang diaudit; batas harian legacy tidak aktif sampai P6 | K-17, P6 |
| Passing score Final Project | 75/100; APPROVED membutuhkan total >=75.00 dan semua mandatory minimum terpenuhi | `approve_threshold`/rubric version target | K-36, K-37 |
| Batas bisnis submission | Tidak terbatas; NULL berarti unlimited | Target `project_progress.max_attempts` nullable, tanpa default 4 | K-20, K-42; migration aktual masih default 4 |
| Jatah tambahan REVISION_LIMIT | Tidak digunakan dalam kebijakan unlimited; keberadaan setting legacy masih menunggu P6 | `review.extra_attempts_default` adalah fakta setting lama | K-20, P6 |
| SLA respons penilai | Aturan hitung final; target awal N=5 hari kerja provisional | Konfigurasi N; `due_at` bukan sumber SLA | K-25, K-26 |
| Reminder/escalation review | Belum diputuskan; SLA dinamis tidak memerlukan scheduler | Setting legacy perlu ditinjau setelah P7 | P7 |
| Refleksi Lesson | Nilai awal 20–2.000 karakter, provisional; trim lalu validasi konfigurasi | Konfigurasi, bukan hardcode | K-13 |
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
| Rubrik Final Project | Total weight tepat 100%; tiap criterion >0–100; mandatory memiliki minimum 1–100; weighted score ROUND_HALF_UP dua desimal; bobot per Program belum ditetapkan | Rubric version dan criterion; target schema/API memerlukan rancangan | K-37 |
| ID sertifikat | BK-TAHUN-XXXXXX (6 karakter acak) | certificates.certificate_code | REV §7.5 |
| Baseline kurikulum | 3 Career Path, 10 Program, 50 Module, 250 Lesson, 10 Final Project; target perencanaan, bukan constraint atau MVP rollout | Katalog/perencanaan | K-02; rollout tetap P8 |

### 11.2 State machine (nilai status persis seperti DDL)

Transisi di luar tabel ditolak server. Setiap transisi penting dicatat di `status_history` (pelaku, waktu, dari, ke, alasan); status turunan seperti "terlambat SLA" adalah penanda, bukan status (ATR §1).

| Kolom status | Nilai | Transisi sah | Sumber |
|---|---|---|---|
| users.status | UNVERIFIED, ACTIVE, SUSPENDED, DELETED | UNVERIFIED ke ACTIVE (email diverifikasi); ACTIVE ke SUSPENDED dan kembali (admin); ACTIVE atau SUSPENDED ke DELETED (hapus akun, anonimisasi) | ATR §2.2; DDL 0001 |
| mentor_profiles.verification_status | PENDING, VERIFIED, REJECTED | PENDING ke VERIFIED atau REJECTED (admin). REJECTED ke PENDING (pengajuan ulang) belum tertulis di skema (OD-03) | ATR §2.2; DDL 0001 |
| classes.status | DRAFT, PENDING_MODERATION, PUBLISHED, REJECTED, ARCHIVED | DRAFT ke PENDING_MODERATION; PENDING_MODERATION ke PUBLISHED atau REJECTED; REJECTED ke DRAFT; PUBLISHED ke ARCHIVED; perubahan substantif PUBLISHED ke PENDING_MODERATION | ATR §2.2; REL T21; DDL 0003 |
| class_moderations.decision | PENDING, APPROVED, REJECTED | PENDING ke APPROVED atau REJECTED (REJECTED wajib notes) | DDL 0003 |
| enrollments.status | ACTIVE, COMPLETED, ARCHIVED | ARCHIVED final; tidak diaktifkan kembali. Transisi dan prasyarat enrollment COMPLETED tidak menyimpulkan Program completion atau certificate eligibility (K-09, P5). | K-06, K-09; DDL 0004 |
| roadmaps.status | ACTIVE, ARCHIVED | ACTIVE ke ARCHIVED saat assessment diulang atau path diganti | ATR §2.2; DDL 0004 |
| discovery_attempts.status dan skill_assessment_attempts.status | IN_PROGRESS, COMPLETED | IN_PROGRESS ke COMPLETED setelah semua jawaban terisi | ATR §2.2; DDL 0004 |
| module_progress.status | LOCKED, AVAILABLE, IN_PROGRESS, COMPLETED (+ mastery evidence) | Module COMPLETED diturunkan server setelah seluruh required Lesson dan evaluasi wajib selesai; Module 05 hanya menambah syarat Project APPROVED bila ditetapkan sebagai completion requirement (P1). | K-11, K-15 |
| quiz_attempts.status | IN_PROGRESS, PASSED, FAILED | IN_PROGRESS ke PASSED (skor >= pass_percent) atau FAILED; waktu habis dinilai otomatis (timed_out) | ATR §2.2; DDL 0005 |
| project_progress.status | Existing enum includes LOCKED, AVAILABLE, SUBMITTED, IN_REVIEW, REVISION_REQUESTED, APPROVED, REVISION_LIMIT | Lifecycle submission/review mengikuti K-20–K-24; REVISION_LIMIT tetap enum historis tetapi bukan batas bisnis aktif; approval melarang submission baru. Admin reopen masih P3. | K-20–K-24; DDL 0005 |
| submissions.status | SUBMITTED, IN_REVIEW, REVIEWED | SUBMITTED ke IN_REVIEW ke REVIEWED; reassignment tidak mengubah status submission/project. | K-22, K-23, K-24; DDL 0005 |
| review_assignments.status | ACTIVE, COMPLETED, REASSIGNED | ACTIVE ke COMPLETED (review final) atau REASSIGNED (dialihkan) | DDL 0005 |
| reviews.status | DRAFT, FINAL, SUPERSEDED | DRAFT dapat menjadi SUPERSEDED pada reassignment; FINAL tidak disupersede oleh workflow reassignment. Koreksi Admin khusus tetap P3. | K-24, P3; DDL 0005 |
| certificates.status | ISSUED, REVOKED | ISSUED ke REVOKED (admin); tidak ada penghapusan; penerbitan ulang membuat baris baru | ATR §7; DDL 0006 |

### 11.3 Algoritma yang dikunci

**Career Discovery (REV §7.1; ATR §5; diverifikasi dengan hitungan ulang pada contoh ATR §5.4):**

1. 36 pernyataan, 6 per dimensi
2. Skor dimensi = jumlah 6 jawaban (6 sampai 30); u = (skor - 6) / 24.
3. Profil path: bobot 0 sampai 5; p = bobot / 5.
4. r = korelasi Pearson antara vektor u dan vektor p (6 dimensi); kecocokan = (r + 1) / 2 x 100.
5. Simpan maksimal 3 teratas dengan rank_no, correlation, match_percent, profile_version. Bila varians u atau p nol, korelasi tidak terdefinisi dan tidak ada rekomendasi.

**Skill gap dan roadmap (K-11, K-16):** level efektif menggabungkan assessment dan bukti Module COMPLETED hanya dalam Career Path yang sama; gap = max(target - level efektif, 0), priority = gap x weight. Gap 0 tidak mengatur `is_mastered` otomatis. Program roadmap mengikuti `modules.position` dan membuka Module N+1 setelah N COMPLETED. Urutan roadmap Career Path legacy tetap dipertahankan.

**Review project (K-20 to K-25, K-36 to K-38):** setiap kriteria dinilai 0-100; rubric weight total 100%; seluruh mandatory minimum wajib dipenuhi; total tertimbang dibulatkan ROUND_HALF_UP ke 2 desimal; APPROVED bila skor final >=75.00 dan seluruh mandatory minimum terpenuhi. Submission tidak dibatasi secara bisnis (nullable cap NULL), tanpa deadline. SLA overdue dihitung saat dibaca dari submitted_at: Senin-Jumat WIB, tanpa kalender libur, tanggal submit dikecualikan, overdue mulai pukul 00:00 hari kerja ke-(N+1), berhenti saat IN_REVIEW; N awal 5 hari provisional. Reminder/escalation menunggu P7; scheduler bukan syarat menghitung SLA.

### 11.4 Aturan relasi Career Path, Class, Module (ATR §3)

| Kode | Aturan | Dijaga oleh |
|---|---|---|
| R3.1 | Satu Program memiliki paling banyak satu CurriculumVersion berstatus PUBLISHED; setiap version memiliki tepat satu class PUBLISHED | Constraint/indeks target per Program dan per version; transaksi publikasi mengarsipkan versi sebelumnya terlebih dahulu (K-32, K-34) |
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
| Tabel domain | 53; migration ledger dicatat terpisah dari tabel domain (Stage 5 Audit). |
| Foreign key | 90 (Stage 5 Audit). |
| UNIQUE | 64 (Stage 5 Audit). |
| CHECK | 12 (Stage 5 Audit). |
| Mesin | InnoDB, MySQL 8.4.3; schema sesuai contract, test suite tidak dijalankan (Stage 5 Audit). |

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
| C | enrollments | FR-CD-011, FR-CD-014, FR-LRN-001, FR-LRN-002, FR-LRN-013, FR-LRN-015, FR-LRN-016, FR-LRN-017, FR-MEN-015, FR-CLS-003, FR-CLS-009, FR-CERT-001, FR-CERT-004, FR-CERT-008, FR-ADM-001 |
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

Constraint database tidak menggantikan tes aplikasi. Stage 5 memverifikasi schema, tetapi tidak menjalankan test suite; bukti pengujian T01-T31 belum tersedia dan tidak boleh dianggap lulus.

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
| T26 | SLA dan respons penilai | Perhitungan dinamis saat dibaca; tidak memerlukan scheduler untuk overdue | FR-MEN-004, FR-MEN-012 |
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
| GAP-01 | review_assignments hanya punya due_at. K-25 menetapkan overdue dihitung dinamis saat dibaca; due_at bukan sumber SLA dan overdue tidak memerlukan scheduler. Reminder/escalation serta idempotency pengirimannya masih menunggu P7. | DDL 0005; K-25; P7 | FR-MEN-012 | Perubahan schema hanya dipertimbangkan bila keputusan P7 memerlukan penyimpanan state reminder; perhitungan overdue tidak perlu schema baru. |
| GAP-02 | audit_logs.actor_id NOT NULL, sedangkan penjadwal dan pencatatan login (REL §8) bertindak tanpa admin. | DDL 0001; REL §8 | FR-ADM-008 | Keputusan: pelaku sistem (OD-23). |
| GAP-03 | Tidak ada penyimpanan preferensi notifikasi email. | SIT Pengaturan; DDL | FR-AUTH-012, FR-NOTIF-002 | Keputusan skema (OD-24). |
| GAP-04 | Tidak ada spesifikasi dan penyimpanan ekspor data akun. | SIT Pengaturan; REV §9 hak akses data | FR-AUTH-012 | Keputusan cakupan (OD-24). |
| GAP-05 | quiz_questions dan quiz_question_options tidak punya kolom pembahasan. | SIT Quiz; DDL 0003 | FR-LRN-012 | Keputusan skema. |
| GAP-06 | Tidak ada pelacak pengiriman email dan penanda pengingat (inaktivitas peserta 14 hari, email transaksional). | ATR §2.1; REV §9; DDL | FR-MEN-017, FR-NOTIF-002 | Keputusan skema atau mekanisme idempotensi. |
| GAP-07 | Tidak ada kolom lokasi PDF sertifikat. | REV §7.5; DDL 0006 | FR-CERT-002 | Keputusan: dibuat saat diminta atau disimpan (OD-18). |
| GAP-08 | Seed konten belum ada: tiga career path, skill, pemetaan, 36 pernyataan, bank soal, modul, materi, quiz, project, rubrik, matriks RIASEC. Migration 0007 hanya memuat 9 pengaturan dan 8 badge. | SEED 0007; REV §8 | FR-CD-001, FR-CD-013, FR-SA-003 | Pekerjaan konten (REV §12 butir 3: pembuat konten belum ditetapkan). |
| GAP-09 | Rentang numerik tidak dijaga CHECK DB (bobot RIASEC 0 sampai 5, target_level dan level 0 sampai 3, total weight_percent 100, jumlah soal minimal). Dijaga validasi aplikasi (T18, T19). | DDL 0002-0003; REL T18, T19 | FR-CD-005, FR-SA-001, FR-CLS-004 | Bukan cacat; wajib dites di aplikasi. |
| GAP-10 | Tidak ada riwayat login; users.last_login_at hanya menyimpan login terakhir, sehingga "kembali dalam 30 hari setelah registrasi" hanya dapat dihitung tepat bila dievaluasi pada hari ke-30. | REL §8; DDL 0001; REV §10 | KPI-07 | Keputusan: evaluasi terjadwal pada hari ke-30 atau tabel riwayat. |


### 12.6 Batas schema aktual dan target desain kurikulum

Stage 5 Audit mengonfirmasi schema aktual (53 tabel domain, 90 FK, 64 UNIQUE, 12 CHECK) dan tidak menemukan row pada tabel e-learning yang diperiksa. Schema saat ini memiliki `career_paths`, `path_skills`, `classes`, `modules`, `enrollments`, `roadmaps`, `roadmap_items`, `module_progress`, `materials`, `material_progress`, `quizzes`, `quiz_attempts`, `projects`, dan entitas submission/review yang telah dipetakan pada Section 12.2. `classes` saat ini terkait langsung dengan satu Career Path dan unique generated key membatasi satu class PUBLISHED per path; ini berbeda dari target multi-Program K-32.

| Area | Fakta schema saat ini | Target K-39 dan gap yang perlu desain |
|---|---|---|
| Career Path ke Program | Career Path dan skill tersedia; tidak ada record e-learning di tabel yang diperiksa. | Relasi CareerPath -> Program; program-specific enrollment (K-08). |
| Program dan version publikasi | `classes` saat ini langsung berelasi ke Career Path; belum mendukung target version/class publication per Program. | Program -> CurriculumVersion -> class; at most one version PUBLISHED per Program dan one class PUBLISHED per version (K-32, K-34). |
| Module dan Lesson | `modules`/`materials` mendukung module/content lama; tidak ada entitas `lessons` atau lesson progress terstruktur. | Version -> Module -> Lesson; urutan position; completion criteria publication gate; progress lesson server-validated (K-04, K-12, K-39, K-41). |
| Enrollment dan progress | Enrollment masih Career Path/class scoped; `module_progress` hanya mencatat module dan `material_progress` tidak menggantikan lesson progress. | Enrollment terkait Program/version/class, riwayat versi immutable, per-lesson progress, dan transaksi lesson/module completion (K-10, K-15, K-33). |
| Refleksi dan Final Project | Tidak ada bukti row e-learning; refleksi lesson tidak memiliki entitas saat ini. | Refleksi peserta per enrollment/Lesson (K-13); satu Final Project pada Module 05 tiap Program dan Program01 berjudul Responsive Website (K-18, K-40). |

Pemetaan ini menyatakan kebutuhan desain, bukan migration yang disetujui. Tidak ada nama kolom, constraint, migration, atau data baru yang ditetapkan pada Stage 15.5.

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
| AC-SA-009.2 | FR-SA-009 | Module COMPLETED pada enrollment lain dalam Career Path yang sama dapat menjadi skill evidence; module pada Career Path lain tidak mengubah gap. |
| AC-SA-010.1 | FR-SA-010 | Halaman menampilkan level, target, gap, dan prioritas untuk semua skill path aktif pengguna, urut menurun menurut prioritas. |

### 14.6 LRN

| ID | Requirement | Kriteria |
|---|---|---|
| AC-LRN-001.1 | FR-LRN-001 | Enrollment baru hanya dibuat untuk pasangan Program dan CurriculumVersion/class yang PUBLISHED dan sesuai; status lain ditolak. |
| AC-LRN-001.2 | FR-LRN-001 | Akun MENTOR atau ADMIN tidak dapat membuat enrollment (DB tidak menjaga ini, uji T05). |
| AC-LRN-001.3 | FR-LRN-001 | Dua permintaan paralel untuk ACTIVE global: paling banyak satu enrollment ACTIVE; permintaan idempoten pada Program yang sama mengembalikan enrollment itu, sedangkan Program berbeda menerima 409. |
| AC-LRN-002.1 | FR-LRN-002 | Setelah ganti path: tepat satu enrollment ACTIVE, enrollment lama ARCHIVED dengan module_progress utuh. |
| AC-LRN-002.2 | FR-LRN-002 | Kegagalan di tengah transaksi tidak menyisakan dua enrollment ACTIVE maupun nol enrollment ACTIVE. |
| AC-LRN-002.3 | FR-LRN-002 | Enrollment ARCHIVED tidak diaktifkan kembali; enrollment baru setelah Completed/Archived membuat row/attempt baru dan mempertahankan riwayat lama. |
| AC-LRN-003.1 | FR-LRN-003 | Membuat roadmap dengan assessment milik pengguna lain atau path lain ditolak (T06). |
| AC-LRN-003.2 | FR-LRN-003 | Jumlah roadmap_items sama dengan jumlah modul aktif kelas; tiap item punya satu module_progress. |
| AC-LRN-003.3 | FR-LRN-003 | Roadmap ACTIVE kedua untuk enrollment yang sama ditolak oleh UNIQUE active_enrollment_key. |
| AC-LRN-004.1 | FR-LRN-004 | Contoh ATR §4.3 (HTML & CSS mastered): urutan JavaScript, React, REST API & DB, Git & GitHub, Deployment. |
| AC-LRN-004.2 | FR-LRN-004 | Contoh jaringan ATR §4.3 (Routing gap 2, Security gap 3, Switching gap 1, target 3, semua Inti tanpa prasyarat) menghasilkan Security, Routing, Switching. |
| AC-LRN-004.3 | FR-LRN-004 | Program baru memakai modules.position dan membuka Module N+1 hanya setelah Module N COMPLETED; roadmap legacy mempertahankan urutan yang ada. |
| AC-LRN-005.1 | FR-LRN-005 | Skill mastery menggunakan bukti module COMPLETED lintas enrollment pada Career Path yang sama; sistem tidak mengubah is_mastered otomatis dan tidak menyimpulkan project/evaluation requirement. |
| AC-LRN-005.2 | FR-LRN-005 | Perilaku mastery terhadap required lesson/evaluations dan kewajiban Final Project menunggu keputusan P10 dan P1; pengujian tidak mengasumsikan salah satu hasil. |
| AC-LRN-005.3 | FR-LRN-005 | Skill gap tidak menimpa bukti progress atau status module; mastery tetap evidence-derived sesuai K-11. |
| AC-LRN-006.1 | FR-LRN-006 | Setelah modul baru terbit, roadmap_items dan module_progress enrollment lama tidak berubah sampai peserta menjalankan "Perbarui roadmap". |
| AC-LRN-006.2 | FR-LRN-006 | Setelah "Perbarui roadmap", baris baru muncul dan progress lama utuh. |
| AC-LRN-007.1 | FR-LRN-007 | Modul dengan prasyarat belum COMPLETED tetap LOCKED dan permintaan membuka materinya ditolak. |
| AC-LRN-007.2 | FR-LRN-007 | Module menjadi COMPLETED hanya setelah seluruh required Lesson dan evaluasi wajib selesai; perubahan lesson/module progress bersifat atomik. Final Project APPROVED menjadi syarat Module 05 hanya jika keputusan P1 menetapkannya. |
| AC-LRN-008.1 | FR-LRN-008 | Lesson berikutnya tetap terkunci sampai Lesson sebelumnya selesai sesuai urutan version; server memvalidasi status START/completion. |
| AC-LRN-008.2 | FR-LRN-008 | Material_progress tidak dapat menautkan materi dari modul lain (FK komposit). |
| AC-LRN-008.3 | FR-LRN-008 | Enrollment COMPLETED/ARCHIVED can read only the bound PUBLISHED/ARCHIVED content version and cannot mutate progress. |
| AC-LRN-008.4 | FR-LRN-008 | Until approved completion criteria are configured, progress accepts START only; client-supplied completion is rejected. |
| AC-LRN-009.1 | FR-LRN-009 | Membuka halaman quiz berulang menampilkan soal dan urutan yang sama. |
| AC-LRN-009.2 | FR-LRN-009 | Start/resume bersamaan untuk enrollment/quiz yang sama tidak membuat lebih dari satu attempt IN_PROGRESS; request berikutnya melanjutkan attempt aktif dan urutan soal tersimpan. |
| AC-LRN-009.3 | FR-LRN-009 | Quiz tanpa batas waktu memiliki deadline_at NULL. |
| AC-LRN-009.4 | FR-LRN-009 | Nilai questions_per_attempt belum ditetapkan di sumber (OD-13). |
| AC-LRN-010.1 | FR-LRN-010 | Request start paralel untuk enrollment/quiz yang sama menghasilkan satu attempt aktif dan sisanya resume atau menerima konflik terkendali; tidak ada batas percobaan harian. |
| AC-LRN-010.2 | FR-LRN-010 | Attempt tambahan pada hari yang sama maupun hari berikutnya diterima tanpa cooldown, sepanjang satu attempt aktif per enrollment/quiz tetap dijaga. |
| AC-LRN-011.1 | FR-LRN-011 | Skor dibandingkan terhadap pass_percent snapshot pada attempt; fixture uji memakai nilai konfigurasi, bukan angka default yang belum disetujui SME. |
| AC-LRN-011.2 | FR-LRN-011 | Submit setelah deadline_at dinilai dengan timed_out = 1. |
| AC-LRN-011.3 | FR-LRN-011 | Gagal pada percobaan berikutnya tidak mengubah status lulus yang sudah ada pada modul. |
| AC-LRN-012.1 | FR-LRN-012 | Kunci jawaban dan pembahasan baru tersedia setelah best score peserta memenuhi passing threshold; server menyaring sebelum response. |
| AC-LRN-012.2 | FR-LRN-012 | Skema tidak memiliki kolom pembahasan pada quiz_questions atau quiz_question_options (GAP-05); bagian "pembahasan" belum dapat dipenuhi tanpa keputusan skema. |
| AC-LRN-013.1 | FR-LRN-013 | Status enrollment COMPLETED dan certificate eligibility mengikuti keputusan Program completion P5; pengujian tidak menyamakan status tersebut. |
| AC-LRN-013.2 | FR-LRN-013 | Satu required Module/Lesson/evaluation belum selesai berarti Program completion tidak terpenuhi; efeknya terhadap enrollment status tetap menunggu P5. |
| AC-LRN-013.3 | FR-LRN-013 | Final Project APPROVED adalah syarat Program completion menurut K-40; hubungan dengan Module 05 completion tetap P1. |
| AC-LRN-014.1 | FR-LRN-014 | Daftar modul urut menurut roadmap_items.position dan status tiap modul sama dengan module_progress.status. |
| AC-LRN-015.1 | FR-LRN-015 | Progress keseluruhan yang tampil sama dengan jumlah module_progress COMPLETED dibanding jumlah modul aktif pada roadmap ACTIVE (definisi persentase ini turunan PRD). |
| AC-LRN-016.1 | FR-LRN-016 | Mengisi survei sebelum enrollment COMPLETED ditolak; mengisi dua kali ditolak oleh UNIQUE enrollment_id; rating 0 dan 6 ditolak oleh CHECK. |
| AC-LRN-017.1 | FR-LRN-017 | Pemilik hanya dapat menyimpan satu refleksi plain text per enrollment/Lesson; refleksi tidak memiliki skor atau edit history. |
| AC-LRN-017.2 | FR-LRN-017 | Refleksi dapat diedit pada enrollment ACTIVE setelah Lesson START; pada COMPLETED/ARCHIVED read-only dan peserta lain tidak dapat membaca atau mengubahnya. |
| AC-LRN-017.3 | FR-LRN-017 | Batas setelah trim berasal dari konfigurasi; nilai awal 20-2,000 karakter provisional dan tidak di-hardcode sebagai keputusan final. |

### 14.7 MEN

| ID | Requirement | Kriteria |
|---|---|---|
| AC-MEN-001.1 | FR-MEN-001 | Gate A menguji akses/enrollment, required Lesson, dan evaluasi wajib; ketersediaan project LOCKED/AVAILABLE menunggu P4 dan tidak disimpulkan dari status review. |
| AC-MEN-001.2 | FR-MEN-001 | Gate A confirms learning prerequisites only; it does not imply project status AVAILABLE or alter submission/review status (P4, K-35). |
| AC-MEN-002.1 | FR-MEN-002 | Submission pertama memperoleh nomor 1 yang dihitung server dalam transaksi; minimal satu artifact valid wajib ada, dan program dapat mewajibkan file maupun URL. |
| AC-MEN-002.2 | FR-MEN-002 | Pengiriman kedua saat yang pertama belum REVIEWED ditolak oleh UNIQUE open_progress_key. |
| AC-MEN-002.3 | FR-MEN-002 | Rubrik yang diubah setelah pengiriman tidak mengubah submissions.rubric_id pengiriman itu. |
| AC-MEN-003.1 | FR-MEN-003 | NULL cap berarti unlimited; submission kelima dan berikutnya diterima jika valid. Batas numerik bukan aturan bisnis aktif. |
| AC-MEN-003.2 | FR-MEN-003 | No submission number is rejected based only on an attempt cap; `REVISION_LIMIT` and legacy max-revision settings do not create a business limit (K-20, P6). |
| AC-MEN-004.1 | FR-MEN-004 | Submission baru menghasilkan tepat satu review_assignments ACTIVE untuk pemilik kelas. |
| AC-MEN-004.2 | FR-MEN-004 | Assignment ke mentor PENDING, REJECTED, atau SUSPENDED ditolak (T02). |
| AC-MEN-004.3 | FR-MEN-004 | Perhitungan SLA mengikuti K-25: Senin-Jumat WIB, tanpa kalender libur, mengecualikan tanggal submit, overdue 00:00 hari kerja N+1, berhenti pada IN_REVIEW; N=5 provisional. |
| AC-MEN-005.1 | FR-MEN-005 | Membuka review mengubah status ke IN_REVIEW dan mentor lain tidak dapat mengambil submission yang sama. |
| AC-MEN-006.1 | FR-MEN-006 | Fixture rubric dengan bobot total 100 menghitung weighted sum ROUND_HALF_UP 2 desimal; APPROVED memerlukan >=75.00 dan seluruh mandatory minimum. Bobot spesifik Program belum diputuskan. |
| AC-MEN-006.2 | FR-MEN-006 | Finalisasi dengan kriteria kurang dari jumlah kriteria rubrik, skor di luar 0 sampai 100, atau mengubah review FINAL: semuanya ditolak. |
| AC-MEN-006.3 | FR-MEN-006 | Verdict tidak dapat diisi manual berbeda dari hasil perhitungan. |
| AC-MEN-006.4 | FR-MEN-006 | Rumus total skor tertimbang (jumlah skor x bobot / 100) adalah turunan dari weight_percent dan skor 0-100; tidak tertulis eksplisit di sumber (OD-09). |
| AC-MEN-007.1 | FR-MEN-007 | Review score 74 memenuhi status revisi dan score 75 dapat APPROVED jika seluruh mandatory minimum terpenuhi; tidak ada perubahan status otomatis ke REVISION_LIMIT karena attempt cap. |
| AC-MEN-007.2 | FR-MEN-007 | Setelah setiap transisi, query konsistensi pasangan status tidak menemukan baris tidak sah (T11). |
| AC-MEN-007.3 | FR-MEN-007 | Transisi di luar tabel ATR §2.1 ditolak oleh server. |
| AC-MEN-008.1 | FR-MEN-008 | Setelah kirim ulang, submission lama tidak dapat diubah dan current_attempt_no bertambah tepat 1. |
| AC-MEN-009.1 | FR-MEN-009 | REVISION_LIMIT tidak memberi jatah tambahan; aturan dan setting legacy menunggu keputusan P6. |
| AC-MEN-009.2 | FR-MEN-009 | Peserta sendiri tidak dapat menaikkan max_attempts. |
| AC-MEN-010.1 | FR-MEN-010 | Submission baru pada project APPROVED ditolak; apakah Admin boleh membuka kembali status APPROVED menunggu P3. |
| AC-MEN-010.2 | FR-MEN-010 | Pembukaan kembali tanpa alasan ditolak dan setiap pembukaan menghasilkan baris audit_logs. |
| AC-MEN-011.1 | FR-MEN-011 | Reassignment tidak dapat mengubah review FINAL menjadi SUPERSEDED; kebijakan khusus Admin untuk koreksi FINAL tetap menunggu P3. |
| AC-MEN-011.2 | FR-MEN-011 | Review lama tetap tersimpan dengan status SUPERSEDED dan superseded_by terisi (CHECK reviews). |
| AC-MEN-012.1 | FR-MEN-012 | Pada waktu baca, overdue dihitung dari submitted_at sesuai hari kerja K-25 dan N provisional; kalkulasi tidak memerlukan scheduler dan berhenti saat IN_REVIEW. |
| AC-MEN-012.2 | FR-MEN-012 | Kebutuhan reminder/escalation, mekanisme pengiriman, dan idempotency menunggu P7; tidak dianggap sebagai prasyarat untuk menghitung overdue. |
| AC-MEN-012.3 | FR-MEN-012 | Penjadwal di Vercel belum dipilih (OD-16). |
| AC-MEN-013.1 | FR-MEN-013 | Reassignment mempertahankan status submission/project (termasuk IN_REVIEW), membuat tepat satu assignment ACTIVE, dan tidak mengalihkan submission REVIEWED. |
| AC-MEN-013.2 | FR-MEN-013 | Pengalihan ke mentor non-VERIFIED ditolak (T02). |
| AC-MEN-014.1 | FR-MEN-014 | Antrian hanya memuat submission dari kelas milik mentor itu atau yang dialihkan kepadanya, masing-masing dengan sisa waktu SLA. |
| AC-MEN-015.1 | FR-MEN-015 | Mentor hanya melihat peserta yang enrollment-nya ada di kelas miliknya. |
| AC-MEN-016.1 | FR-MEN-016 | Label status sesuai pemetaan: SUBMITTED Menunggu, IN_REVIEW Direview, REVISION_REQUESTED Revisi, APPROVED Approved, REVISION_LIMIT Butuh tindak lanjut. |
| AC-MEN-016.2 | FR-MEN-016 | Skor per kriteria dan feedback yang tampil berasal dari review FINAL submission itu. |
| AC-MEN-017.1 | FR-MEN-017 | Peserta pada REVISION_REQUESTED tanpa pengiriman baru selama 14 hari menerima tepat satu pengingat. |
| AC-MEN-017.2 | FR-MEN-017 | Tidak ada penanda terkirim di skema (GAP-06), sehingga "tepat satu" belum dapat dijamin. |

#### Usulan acceptance criteria P9 — sementara, bukan ID AC resmi

P9 belum memiliki FR resmi. ID P9-AC-01 sampai P9-AC-12 di bawah tetap prefix proposal/non-official untuk kebutuhan technical validation; keputusan simulasi P9-D01–D14 menjadi asumsi kebijakan proyek perlombaan, bukan persetujuan Owner eksternal atau acceptance criteria resmi. Proposal ini tidak mengubah jumlah/traceability FR dan AC dan bukan bukti implementasi tersedia. Pemetaan ke requirement resmi dan ID AC memerlukan proses pengesahan PRD yang berlaku tanpa menimpa ID yang sudah digunakan.

| ID proposal | Kriteria usulan |
|---|---|
| P9-AC-01 | Setiap siklus TAT memakai submissions.submitted_at milik submission tersebut sebagai waktu awal. |
| P9-AC-02 | Waktu keputusan FINAL pertama yang valid dapat diverifikasi dari sumber event/timestamp yang semantiknya disetujui; reviews.reviewed_at tidak diasumsikan sebagai timestamp tersebut tanpa verifikasi. |
| P9-AC-03 | Submission tanpa keputusan FINAL valid tidak masuk populasi TAT selesai; statusnya ditampilkan melalui metrik backlog yang sesuai. |
| P9-AC-04 | Submission baru setelah verdict FINAL REVISION dihitung sebagai siklus TAT baru dan tidak mengubah waktu awal siklus sebelumnya (K-23). |
| P9-AC-05 | Reassignment tidak mengubah submitted_at dan tidak mereset TAT (K-24). |
| P9-AC-06 | Mentor Queue Time, Mentor Review Execution Duration, dan TAT ditampilkan/dihitung sebagai metrik berbeda dengan interval yang didefinisikan terpisah. |
| P9-AC-07 | Item tanpa assignment mentor efektif pada waktu snapshot masuk UNASSIGNED_QUEUE. |
| P9-AC-08 | Item dengan mentor efektif yang menunggu tindakan mentor masuk WAITING_FOR_MENTOR; satu item tidak dapat dihitung ganda. |
| P9-AC-09 | PENDING_PARTICIPANT_ACTION dilaporkan terpisah dan tidak disamakan dengan submission tanpa keputusan FINAL jika submission sebelumnya sudah REVIEWED dengan verdict FINAL REVISION (K-23). |
| P9-AC-10 | Snapshot backlog bulanan menggunakan waktu snapshot yang disepakati dan dapat direproduksi; koreksi tidak menimpa snapshot diam-diam serta tercatat melalui mekanisme revisi yang disetujui. |
| P9-AC-11 | Event/transisi berulang atau pemrosesan ulang tidak menggandakan observation TAT, interval assignment, atau item snapshot. |
| P9-AC-12 | Dashboard/report menampilkan freshness data dan waktu pembaruan terakhir yang dapat diverifikasi. |

### 14.8 CLS

| ID | Requirement | Kriteria |
|---|---|---|
| AC-CLS-001.1 | FR-CLS-001 | Transisi di luar daftar ditolak; setiap transisi sah menambah baris status_history dengan pelaku dan status asal-tujuan. |
| AC-CLS-001.2 | FR-CLS-001 | Kelas ARCHIVED tidak menerima pendaftar baru dan peserta yang berjalan boleh melanjutkan. |
| AC-CLS-002.1 | FR-CLS-002 | Mentor PENDING, REJECTED, atau SUSPENDED ditolak membuat kelas (T02). |
| AC-CLS-003.1 | FR-CLS-003 | Maksimal satu CurriculumVersion PUBLISHED per Program dan satu class PUBLISHED per version; penggantian mengarsipkan version lama lalu menerbitkan pengganti secara atomik. |
| AC-CLS-003.2 | FR-CLS-003 | Pergantian kelas utama tidak mengubah class_id pada enrollments yang berjalan. |
| AC-CLS-004.1 | FR-CLS-004 | Skill yang sama boleh dipakai pada Module berbeda; CareerPath -> Program -> CurriculumVersion -> Module -> Lesson konsisten dan satu Final Project ditempatkan pada Module 05 setiap Program. |
| AC-CLS-004.2 | FR-CLS-004 | Modul dengan skill di luar path kelas ditolak oleh FK komposit. |
| AC-CLS-004.3 | FR-CLS-004 | Rubrik dengan total weight_percent bukan 100 tidak dapat dipakai untuk mengajukan moderasi (T18). |
| AC-CLS-005.1 | FR-CLS-005 | Pengajuan moderasi menolak syarat konten/moderasi yang kurang; reviewer mentor independen boleh dilewati jika tidak tersedia dan skip dicatat, Admin tetap approver final. |
| AC-CLS-005.2 | FR-CLS-005 | Quiz dengan 9 soal aktif menggagalkan pengajuan dan 10 soal meloloskan syarat quiz. |
| AC-CLS-005.3 | FR-CLS-005 | Author, independent reviewer, and Admin approver are distinct; reviewer skip is recorded when no reviewer is available. |
| AC-CLS-006.1 | FR-CLS-006 | Hanya Admin dapat memberi keputusan akhir; author, mentor reviewer, dan approver adalah aktor berbeda. |
| AC-CLS-006.2 | FR-CLS-006 | Kegagalan di tengah transaksi menyisakan kedua tabel pada keadaan lama. |
| AC-CLS-006.3 | FR-CLS-006 | Dua class_moderations PENDING untuk satu kelas ditolak oleh UNIQUE open_class_key. |
| AC-CLS-007.1 | FR-CLS-007 | Perubahan pada Published content membuat version baru; version Published yang sudah dipakai tidak dimutasi dan enrollment lama tetap pada version semula. |
| AC-CLS-007.2 | FR-CLS-007 | Daftar perubahan yang termasuk substantif belum didefinisikan di sumber (OD-11); tidak dapat diuji sebelum itu. |
| AC-CLS-008.1 | FR-CLS-008 | Mengubah teks soal yang pernah masuk attempt ditolak; menghapusnya gagal oleh FK RESTRICT. |
| AC-CLS-008.2 | FR-CLS-008 | Mengubah rubrik membuat versi baru (rubrics.version) dan submission lama tetap merujuk versi lamanya. |
| AC-CLS-009.1 | FR-CLS-009 | Dashboard mentor menampilkan jumlah submission ACTIVE miliknya dan sisa waktu sampai due_at. |
| AC-CLS-010.1 | FR-CLS-010 | Publication menolak version bila required Lesson tidak memiliki completion criteria yang valid dan membiarkan status DRAFT; format criteria memerlukan keputusan desain. |
| AC-CLS-010.2 | FR-CLS-010 | Version yang seluruh required Lesson-nya memiliki criteria valid melewati gate K-41; semua gate publication lain tetap berlaku. |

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
| AC-CERT-001.3 | FR-CERT-001 | Hubungan Program completion, status enrollment COMPLETED, dan eligibility certificate menunggu P5; tidak diasumsikan sebagai satu keadaan yang sama. |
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
| AC-CERT-007.1 | FR-CERT-007 | Plagiarisme/pencabutan tidak otomatis membuka kembali project atau mengizinkan submission; perilaku Admin reopen menunggu P3. |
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
| AC-ADM-007.1 | FR-ADM-007 | Pengaturan aktif yang disetujui tercatat dengan nilai per keputusan; legacy quiz daily limit, cap/revision, dan SLA tidak menjadi aturan bisnis sampai P6. |
| AC-ADM-007.2 | FR-ADM-007 | Perubahan nilai menghasilkan baris audit_logs dan mengisi updated_by. |
| AC-ADM-007.3 | FR-ADM-007 | Pengaturan yang sudah disalin ke attempt, review, atau project_progress tidak berubah retroaktif (snapshot). |
| AC-ADM-008.1 | FR-ADM-008 | Pengguna database aplikasi tidak memiliki hak UPDATE dan DELETE pada status_history dan audit_logs. |
| AC-ADM-008.2 | FR-ADM-008 | Tindakan sistem tanpa pelaku admin (misal penjadwal) tidak dapat ditulis ke audit_logs karena actor_id NOT NULL (GAP-02). |
| AC-ADM-009.1 | FR-ADM-009 | Daftar menghitung overdue dinamis dari submitted_at sesuai K-25 dan menyediakan aksi reassignment; due_at bukan sumber kebenaran SLA. |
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
| C-02 | Target module count | REV: 15; ATR: 16; Phase 2: 48 | K-02: planning target 50, distributed 20/15/15 | Historical figures are retained as source history; K-02 is not actual inventory or a schema constraint. | K-02 |
| C-03 | Penamaan status mentor | ATR §2.2: akun mentor PENDING, ACTIVE, REJECTED, dan ACTIVE dan SUSPENDED. | DDL 0001: users.status (UNVERIFIED, ACTIVE, SUSPENDED, DELETED) dan mentor_profiles.verification_status (PENDING, VERIFIED, REJECTED); REL T02 memakai kombinasi keduanya. | PRD memakai nama skema. "Mentor aktif" berarti users.status ACTIVE dan verification_status VERIFIED. Pengajuan ulang mentor REJECTED belum punya transisi tertulis di skema. | OD-03 |
| C-04 | PERFECT_QUIZ | ATR §6.1: skor 100 persen pada percobaan pertama. | SEED 0007, REL §2, ERD §2 perubahan 5: SCORE_AT_LEAST 100 pada percobaan mana pun. | PRD memakai percobaan mana pun (keputusan tercatat). Dicatat sebagai konflik karena ATR yang tersedia belum diperbarui. | OD-02 |
| C-05 | Project on mastered module | REV describes optional project; ATR describes project as required. | K-11 and K-15 govern mastery evidence and module completion. | Lesson/evaluation effect remains P10; Module 05 Final Project relation remains P1. | P1, P10 |
| C-06 | Mekanisme verifikasi sertifikat saat akun dihapus | REV §3.3: halaman verifikasi sertifikat "dapat dinonaktifkan atas permintaan pengguna". | ATR §7 dan REL T24: record tetap ada dan halaman verifikasi menyamarkan nama pemilik. | PRD mengikuti penyamaran (satu-satunya yang punya dukungan skema dan tes T24). | OD-15 |
| C-07 | Global setting vs row configuration | Legacy seed/DDL values and per-record snapshots | K-17 sets quiz values by configuration; K-37 fixes rubric calculation; legacy caps/settings remain P6. | Do not treat old seed values as active policy without P6. | P6 |
| C-08 | Submission revision limits | Older sources state a revision limit. | K-20 sets unlimited submissions and no deadline. | Legacy cap and REVISION_LIMIT do not limit business attempts. | K-20, P6 |
| C-09 | Nama tabel pada Sitemap lama | SIT (sitemap.js): user_module_progress, skill_assessments, skill_results, discovery_results. | DDL: module_progress, skill_assessment_attempts, skill_assessment_results, discovery_attempts dan discovery_recommendations. | Nama DDL berlaku. Sitemap docx final tidak tersedia untuk diperiksa. | OD-02 |
| C-10 | MySQL 8.4.3 verification claim | Stage 5 Audit verified schema on MySQL 8.4.3; it did not run the test suite. | Schema was reported contract-compliant; test-suite success is not evidenced. | Keep test evidence separate in OD-21. | Stage 5 Audit, OD-21 |
| C-11 | Sisa istilah XAMPP | REL §7 dan §9 menyebut XAMPP. | ERD §2 perubahan 1: Laragon. | PRD memakai Laragon. Dampak: hanya redaksi dokumen Relasi. | - |
| C-12 | Jumlah tabel Fase 2 | REL §1 dan §9: 8 tabel Fase 2 belum dirinci. | SIT: hanya 6 nama (portfolios, portfolio_items, bootcamps, bootcamp_enrollments, payments, mentor_questions). | PRD tidak menyebut daftar final tabel Fase 2. | OD-22 |
| C-13 | Final stack is listed as open in an older source | REV asks for final stack. | TASK/ERD record Next.js, MySQL 8.4, Auth.js, and Vercel; repository contains app/API code. | Code presence does not prove feature completion; do not claim Next.js is absent. | OD-19 |
| C-14 | Parameter URL assessment | SIT: /app/career/assessment/[pathId]. | SIT: path lain memakai [slug]. | URL bersifat usulan (SIT). PRD tidak menetapkan rute final. | - |
| C-15 | Kondisi PATH_DONE | ATR §6.1: event ENROLLMENT_COMPLETED, kondisi "semua modul COMPLETED dan sertifikat terbit". | SEED: trigger_event ENROLLMENT_COMPLETED, FIRST_TIME, tanpa syarat sertifikat; urutan ATR §6: enrollment COMPLETED lalu sertifikat terbit. | Badge dapat diberikan sebelum atau sesudah sertifikat terbit; belum jelas mana yang dimaksud. | OD-17 |

### 16.2 Keputusan terbuka (OD)

Kolom Blocker: **B** = menghalangi penyelesaian requirement terkait; **N** = tidak menghalangi inti MVP.

| ID | Pertanyaan | Konflik | Dampak | Blocker | Catatan sumber |
|---|---|---|---|---|---|
| OD-01 | Jumlah modul MVP | C-02 | FR-CLS-004 | N | Target 50 (20/15/15) diselesaikan untuk perencanaan oleh K-02; bukan jumlah aktual atau rollout. Scope rollout masih P8. |
| OD-02 | Dokumen Aturan dan Sitemap final belum tersedia; salinan lama berbeda dari keputusan terkini. | C-01, C-04, C-09 | Seluruh aturan yang bersumber ATR dan SIT perlu dikonfirmasi terhadap docx final. | B | Lampirkan docx final agar PRD dapat disinkronkan. |
| OD-03 | Pemetaan status mentor ACTIVE ke VERIFIED dan transisi pengajuan ulang mentor REJECTED. | C-03 | FR-AUTH-002, -009, -011, FR-ADM-003. | B | Usulan: ACTIVE = users.ACTIVE + VERIFIED; pengajuan ulang mengembalikan ke PENDING. |
| OD-04 | Relasi mastery skill terhadap kewajiban lesson/evaluasi/Final Project | C-05 | FR-LRN-005, FR-LRN-007, FR-LRN-013 | B | K-11/K-15 berlaku; dampak mastery pada lesson/evaluasi menunggu P10 dan hubungan Final Project Module 05 menunggu P1. |
| OD-05 | Jumlah soal per skill pada assessment (nilai yang berlaku). | - | FR-SA-004; questions_per_skill. | B | Keputusan pemilik di percakapan: 5 dari minimal 8; tidak tertulis di dokumen yang tersedia. |
| OD-06 | Masa berlaku token verifikasi dan reset; pesan untuk email duplikat dan email tak dikenal. | - | FR-AUTH-001, -004, -005, -008. | B | Sumber hanya mewajibkan sekali pakai dan kedaluwarsa tanpa angka. |
| OD-07 | Login Google dengan email yang belum terdaftar: tolak, atau arahkan ke registrasi untuk mencatat persetujuan? | - | FR-AUTH-007; persetujuan UU PDP. | B | Sumber tidak mengatur. |
| OD-08 | Aturan seri pada peringkat rekomendasi ("urutan path yang berlaku"). | - | FR-CD-006. | N | Usulan: urutan career_paths.id naik; perlu konfirmasi. |
| OD-09 | Rumus skor skill assessment (correct_count / total_count x 100) belum eksplisit dalam sumber; rumus review diselesaikan oleh K-37. | - | FR-SA-006, FR-MEN-006 | B | Rubric memakai weighted sum ROUND_HALF_UP 2 desimal sesuai K-37; formula skor skill masih turunan dari schema. |
| OD-10 | Titik acuan cooldown 7 hari assessment masih belum ditetapkan; SLA mentor diselesaikan K-25/K-26. | - | FR-SA-008, FR-MEN-012 | B | SLA Senin-Jumat WIB, tanpa kalender libur, tanggal submit dikecualikan, overdue 00:00 hari kerja N+1; N=5 provisional. |
| OD-11 | Definisi perubahan "rutin" dan "substantif" pada kelas PUBLISHED. | - | FR-CLS-007. | B | Keputusan domain D tanpa daftar. |
| OD-12 | Precedence between global settings and per-quiz/per-project values, and use of legacy limit/revision keys. | C-07 | FR-LRN-009, -011, FR-MEN-003, -006, FR-ADM-007 | N | K-17 uses configured per-quiz values and attempt snapshots; P6 must decide legacy settings and precedence. Do not assume global defaults or active caps. |
| OD-13 | Nilai questions_per_attempt quiz, dan apakah skill assessment punya batas waktu (kolom deadline_at ada tanpa aturan). | - | FR-LRN-009, FR-SA-004. | N | Quiz minimal 10 soal aktif; jumlah per attempt belum ditetapkan. |
| OD-14 | Validasi matriks RIASEC tiga path oleh mentor atau praktisi. | - | FR-CD-013. | N | ATR §9 keputusan 5: nilai usulan awal. |
| OD-15 | Tampilan alasan pencabutan di publik dan mekanisme verifikasi saat akun dihapus (nonaktif atau samar). | C-06 | FR-CERT-004, -009, FR-AUTH-013. | N | ATR: alasan tidak ditampilkan; penyamaran nama. |
| OD-16 | Penyedia/infrastruktur: MySQL terkelola 8.4.x, object storage, email transaksional, penyimpanan rate limit serverless, error tracking, kredensial Google OAuth, prosedur pembuatan admin; scheduler hanya bila P7 memilih reminder/escalation yang memerlukannya. | - | FR-AUTH-003, -007, FR-FILE-001, FR-MEN-012, -017, FR-NOTIF-002, NFR-DEP. | B | Deployment provider dipilih pada tahap Foundation; overdue dihitung dinamis tanpa scheduler. |
| OD-17 | Kondisi PATH_DONE: saat enrollment COMPLETED atau setelah sertifikat terbit. | C-15 | FR-ACH-001. | N | - |
| OD-18 | Himpunan 6 karakter kode sertifikat dan lokasi penyimpanan PDF (atau dibuat saat diminta). | - | FR-CERT-001, -002. | N | Contoh REV: BK-2026-7F3K9Q. |
| OD-19 | Isi hukum kebijakan privasi dan syarat; versi dokumen aktif; pertanyaan REV §12 (anggota tim, capstone atau produk nyata dan deadline, pembuat konten, model gratis/berbayar, kompensasi mentor). | C-13 | FR-PUB-002; jadwal dan konten. | B | REV §12 masih terbuka. |
| OD-20 | Mekanisme backfill badge dan prosedur pergantian kelas utama (antarmuka admin). | - | FR-ACH-004, FR-CLS-003. | N | ATR menyebut keduanya tanpa rincian layar. |
| OD-21 | Bukti test suite database pada MySQL 8.4.3 belum tersedia. | C-10 | MA-02, MA-03 | B | Stage 5 Audit memverifikasi schema saja; test suite tidak dijalankan. |
| OD-22 | Daftar final tabel Fase 2 (8 menurut REL, 6 nama menurut SIT). | C-12 | Fase 2. | N | REL §9 usulan: dirinci setelah MVP. |
| OD-23 | Kebijakan pelaku sistem pada audit_logs (actor_id NOT NULL) dan tindakan yang wajib dicatat (pencatatan login, penjadwal). | - | FR-ADM-008, FR-MEN-010, -012, FR-ACH-005; GAP-02. | B | REL §8 menyebut login dan penjadwal menulis audit_logs. |
| OD-24 | Cakupan preferensi notifikasi email dan ekspor data akun (belum ada tabel). | - | FR-AUTH-012; GAP-03, GAP-04. | N | SIT menyebut keduanya di Pengaturan. |

### 16.3 Gap skema

Lihat tabel 12.5.

### 16.4 Risiko

| ID | Risiko | Tingkat |
|---|---|---|
| R-01 | Repository memiliki kode aplikasi dan API yang dapat diperiksa; keberadaan kode bukan bukti requirement selesai. Stage 5 Audit memverifikasi schema, bukan kelengkapan fitur. | Tinggi |
| R-02 | Stage 5 Audit memverifikasi schema MySQL 8.4.3 sesuai kontrak; test suite tidak dijalankan, sehingga perilaku runtime belum terbukti. | Tinggi |
| R-03 | Sebagian invariant aplikasi tidak dijaga oleh constraint database; test suite T01-T31 belum terbukti lulus. | Tinggi |
| R-04 | Konten (soal, materi, quiz, rubrik, pernyataan, matriks) adalah risiko jadwal terbesar dan pembuatnya belum ditetapkan (REV §12). | Tinggi |
| R-05 | Vercel tidak menyediakan MySQL; penyedia MySQL terkelola 8.4.x dan object storage harus dipilih. Batas isi permintaan Vercel Functions 4,5 MB memaksa unggah langsung. | Tinggi |
| R-06 | Tanpa Row Level Security, setiap kebocoran pemeriksaan role di server langsung menjadi kebocoran data. | Tinggi |
| R-07 | Rate limit di memori tidak memadai pada serverless; butuh penyimpanan bersama (OD-16). | Sedang |
| R-08 | Matriks RIASEC adalah usulan tanpa validasi psikometrik; klaim produk harus dibatasi pada "panduan minat". | Sedang |
| R-09 | Dokumen Aturan dan Sitemap final tidak ikut dalam audit; PRD mungkin menyimpang dari versi terkini (OD-02). | Sedang |
| R-10 | Reminder/escalation SLA belum diputuskan (P7); overdue dapat dihitung dinamis tanpa scheduler. | Sedang |

### 16.5 Asumsi

| ID | Asumsi |
|---|---|
| A-01 | Stack: Next.js (App Router, Route Handlers, Node.js), React, JavaScript, Tailwind CSS, MySQL 8.4.x, Auth.js, Git/GitHub, Vercel. Sumber: TASK §2, ERD §2 perubahan 2, REV §9. |
| A-02 | Lingkungan lokal: Laragon dengan MySQL 8.4.3 (koreksi pemilik, ERD §2 perubahan 1). |
| A-03 | Target desain: 3 Career Path, 10 Program, 50 Module, 250 Lesson, 10 Final Project (K-02); bukan inventaris aktual. Scope rollout MVP masih terbuka pada P8. Portfolio, bootcamp, analytics adalah Fase 2. |
| A-04 | Timestamp baru disimpan UTC; perhitungan hari kerja SLA memakai Asia/Jakarta/WIB. Hari kalender WIB tetap dipakai hanya untuk aturan yang memang menetapkannya (K-26). |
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

### 16.7 Keputusan owner yang masih terbuka dan nilai provisional

| ID | Keputusan yang diperlukan | Status dan batas |
|---|---|---|
| P1 | Apakah Final Project APPROVED wajib untuk Module 05 COMPLETED atau hanya Program completion? | Terbuka; requirement tidak mengasumsikan salah satu. |
| P2 | Apakah Module 01-04 memiliki project tambahan? | Terbuka; baseline hanya menetapkan satu Final Project per Program pada Module 05. |
| P3 | Apakah Admin dapat membuka kembali project APPROVED atau mengganti hasil FINAL dalam kondisi khusus? | Terbuka; hak reassignment tidak memberi hak ini. |
| P4 | Aturan akses/lifecycle peserta untuk status project LOCKED dan AVAILABLE. | Terbuka; Gate A pembelajaran dipisahkan dari submission/review lifecycle. |
| P5 | Hubungan Program completion, enrollment COMPLETED, dan kelayakan/penerbitan sertifikat. | Terbuka; status tersebut tidak dianggap setara. |
| P6 | Penggunaan dan prioritas system_settings legacy untuk limit, SLA, revisi, dan cap. | Terbuka; unlimited submission tidak memakai limit legacy. |
| P7 | Cakupan reminder/escalation review dan cara mengirimnya. | Terbuka; overdue tetap dihitung dinamis tanpa scheduler. |
| P8 | Apakah MVP rollout mencakup 10 Program atau hanya pilot Program 01. | Terbuka; target katalog K-02 tidak menetapkan rollout. |
| P9 | Technical validation dan implementasi kebijakan KPI-05 Submission Turnaround Time (TAT) dan metrik pendukung sesuai P9-D01–D14. | Kebijakan simulasi untuk proyek perlombaan telah ditetapkan sebagai asumsi yang dapat ditinjau kembali; tidak ada persetujuan Owner eksternal. P9 tetap OPEN untuk validasi teknis dan implementasi. Target KPI belum ditetapkan; baseline awal 3 bulan atau 30 completed submissions (mana yang lebih lambat), dapat diperpanjang hingga 6 bulan, adalah asumsi perencanaan. Target lama <=3 hari kerja tidak aktif. TAT berbeda dari SLA K-25/K-26; koreksi FINAL tetap mengikuti P3 dan reminder/escalation P7 tetap OPEN. P9-AC di §14.7 tetap non-official dan data gaps harus divalidasi. |
| P10 | Dampak mastery Module pada required Lesson, evaluasi, dan Final Project. | Terbuka; tidak mengubah syarat tanpa keputusan. |
| Catatan Stage 15.4 #15 | Apakah prasyarat assessment berlaku hanya re-enrollment atau juga first enrollment. | Masih terbuka; pertahankan FR-SA-007 dan jangan memperluas K-06. |

Nilai berikut tetap provisional sampai sumber atau persetujuan tersedia: SLA awal N=5 hari kerja; refleksi awal 20-2,000 karakter; jumlah soal dan passing score quiz module; bobot/minimum rubric per Program; rincian artifact per Program; nama dan materi Program 02-10; format completion criteria publikasi K-41; serta representasi BIGINT pada JSON/API. Nilai passing Final Project 75/100 dan total bobot rubric 100% adalah keputusan final K-36/K-37, bukan provisional.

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
| FR-LRN-001 | LRN | Enrollment ke Program | MVP | K-05, K-07, K-08, K-32 | enrollments, classes, Program/version target | T05, T29 | - | 3 | Skema ada sebagian; aplikasi belum dibuktikan; lihat section 1.4 |
| FR-LRN-002 | LRN | Re-enrollment dan perpindahan Program | MVP | K-06, K-09, K-10, K-33 | enrollments, module_progress, status_history | T29 | - | 3 | Skema ada sebagian; aplikasi belum dibuktikan; lihat section 1.4 |
| FR-LRN-003 | LRN | Pembuatan roadmap | MVP | ATR §2.2 Roadmap, §4.2; REL T06, T07; DDL 0004 | roadmaps, roadmap_items, module_progress, skill_assessment_attempts | T06, T07 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-004 | LRN | Urutan roadmap | MVP | ATR §4.2 langkah 5, §4.3; REV §7.2 Roadmap | roadmap_items, modules, skill_prerequisites | — | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-005 | LRN | Bukti Module mastered | MVP | K-11, K-15; P1, P10 | roadmap_items, module_progress | - | P1, P10 | 3 | Schema Lesson/Program belum lengkap; aplikasi belum dibuktikan |
| FR-LRN-006 | LRN | Pembaruan roadmap saat ada modul baru | MVP | REL §2 Modul baru pada kelas yang sudah diikuti; REL T07 | roadmap_items, module_progress | T07 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-007 | LRN | Penyelesaian Module | MVP | K-12, K-15; P1 | module_progress, lesson progress target, evaluations | - | P1 | 2 | Transaksi completion adalah requirement; implementasi belum dibuktikan |
| FR-LRN-008 | LRN | Lesson berurutan dan akses historis | MVP | K-04, K-10, K-12, K-14, K-30 | target Lesson/version progress | - | - | 4 | Entitas Lesson/progress belum ada di schema aktual |
| FR-LRN-009 | LRN | Memulai quiz dengan snapshot soal | MVP | REV §7.3; ATR §2.2 Quiz attempt; REL T15, T16; DDL 0005 quiz_attempts | quiz_attempts, quiz_attempt_answers, quiz_questions, quizzes | T15, T16 | OD-13 | 4 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-010 | LRN | Percobaan quiz tanpa batas dan resume | MVP | K-17 | quiz_attempts | T15 | OD-13 | 2 | Unlimited retake dan satu active attempt; runtime belum dibuktikan |
| FR-LRN-011 | LRN | Penilaian quiz | MVP | REV §7.3; ATR §2.2 Quiz attempt; REL T15, T28 | quiz_attempts, quiz_attempt_answers | T15, T28 | OD-12 | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-012 | LRN | Hasil dan pembahasan quiz | MVP | K-31 | quiz_attempt_answers, quiz_questions | - | - | 2 | Disclosure gated by best score; runtime belum dibuktikan |
| FR-LRN-013 | LRN | Status enrollment dan Program completion | MVP | K-40; P5 | enrollments, modules, project_progress | T08 | P5 | 3 | Relasi completion/certificate masih menunggu keputusan P5 |
| FR-LRN-014 | LRN | Daftar modul dan halaman modul | MVP | SIT Belajar: Daftar Modul, Modul | roadmap_items, modules, module_progress, materials, quizzes, projects | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-015 | LRN | Dashboard peserta | MVP | SIT Dashboard (/app) | enrollments, roadmaps, module_progress, submissions, notifications, career_paths | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-016 | LRN | Survei kepuasan | MVP | REV §10 Kepuasan pengguna; REL §2, T30; DDL 0006 satisfaction_surveys | satisfaction_surveys, enrollments, certificates | T30 | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-LRN-017 | LRN | Refleksi Lesson | MVP | K-13 | enrollment; Lesson reflection target (not in current schema) | - | - | 3 | New requirement; schema/API needed |
| FR-MEN-001 | MEN | Gate A pembelajaran dan lifecycle submission | MVP | REV §7.3; ATR §2.1 tabel transisi LOCKED ke AVAILABLE; SIT Project | project_progress, quiz_attempts, status_history | T11 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-002 | MEN | Pengiriman project | MVP | REV §9 Upload proyek; ATR §2.1; REL T04, T11; DDL 0005 submissions | submissions, project_progress, rubrics, files | T04, T11 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-003 | MEN | Batas bisnis submission project | MVP | K-20, K-42 | project_progress, submissions | T14 | P6 | 2 | Unlimited cap; schema target perlu review/approval |
| FR-MEN-004 | MEN | Penugasan review dan SLA | MVP | REV §4.1 Penugasan review, SLA; ATR §2.1; REL T02, T26; DDL 0005 review_assignments | review_assignments, submissions, classes, mentor_profiles | T02, T26 | - | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-005 | MEN | Mulai review | MVP | ATR §2.1 SUBMITTED ke IN_REVIEW | submissions, project_progress, review_assignments | T11 | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-006 | MEN | Penilaian rubric dan finalisasi review | MVP | K-36, K-37 | reviews, review_scores, rubric_criteria | T12 | P6 | 4 | Formula final; nilai rubric tiap Program belum ditetapkan |
| FR-MEN-007 | MEN | Transisi status project setelah review | MVP | ATR §2.1; REL T11, T14; DDL 0005 | project_progress, submissions, review_assignments, reviews, status_history | T11, T14 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-008 | MEN | Kirim ulang setelah revisi | MVP | ATR §2.1 REVISION_REQUESTED ke SUBMITTED | submissions, project_progress | T11 | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-009 | MEN | Jatah tambahan di REVISION_LIMIT | MVP | ATR §2.1, §9 keputusan 2; REL T14; SEED review.extra_attempts_default | project_progress, status_history, system_settings | T14 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-010 | MEN | APPROVED terkunci dan dibuka kembali oleh admin | MVP | ATR §2.1 APPROVED ke REVISION_REQUESTED; REL T14 | project_progress, audit_logs, status_history | T14, T25 | OD-23 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-011 | MEN | Koreksi review FINAL | MVP | REL T13; DDL 0005 reviews | reviews, certificates, audit_logs | T13 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-012 | MEN | Overdue SLA dinamis; reminder/escalation | MVP | K-25, K-26; P7 | submissions, review_assignments | T26 | P7 | 3 | Overdue tanpa scheduler; reminder/escalation menunggu P7 |
| FR-MEN-013 | MEN | Pengalihan submission ke mentor lain | MVP | REV §3.3 Mentor tidak merespons; ATR §2.1; SIT Pantau Review | review_assignments, submissions, audit_logs | T02, T11 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-014 | MEN | Antrian review mentor | MVP | SIT Review Submission (/mentor/reviews); Dashboard mentor | review_assignments, submissions, reviews, review_scores, rubric_criteria, files | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-015 | MEN | Peserta dan progress (tampilan mentor) | MVP | REV §3.2 Flow Mentor langkah 7; SIT Peserta & Progress | enrollments, module_progress, quiz_attempts, project_progress, profiles | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-016 | MEN | Submission dan feedback (tampilan peserta) | MVP | ATR §2.1 Label antarmuka; SIT Submission & Feedback | submissions, reviews, review_scores, rubric_criteria, review_assignments, files | — | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-MEN-017 | MEN | Pengingat peserta tidak aktif setelah revisi | MVP | ATR §2.1 jawaban "sampai kapan peserta bisa kirim lagi" | project_progress, notifications | — | OD-16 | 2 | Skema belum cukup (GAP-06); aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-001 | CLS | Siklus status kelas | MVP | ATR §2.2 Class; REL T05, T21; DDL 0003 classes | classes, status_history | T05, T21 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-002 | CLS | Mentor membuat kelas | MVP | REV §3.2 Flow Mentor langkah 3; SIT Kelas; REL T02 | classes, mentor_profiles | T02 | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-003 | CLS | Publikasi version dan class per Program | MVP | K-32, K-34, K-39 | Program, CurriculumVersion, classes target | T22 | OD-20 | 2 | Constraint/transaksi publication target belum ada |
| FR-CLS-004 | CLS | Struktur kurikulum Program dan konten | MVP | K-02, K-03, K-18, K-39, K-40; P2, P8 | Program, versions, modules, lessons, projects target | T18 | P2, P8 | 3 | Program01 memiliki judul/urutan lesson; konten lain belum lengkap |
| FR-CLS-005 | CLS | Syarat mengajukan moderasi | MVP | K-27, K-28, K-29 | classes, modules, content, moderation | T18 | - | 3 | Lifecycle moderation roles perlu desain |
| FR-CLS-006 | CLS | Moderasi kelas oleh admin | MVP | REV §3.2 Flow Mentor langkah 4; SIT Moderasi Kelas; REL T21; DDL 0003 class_moderations | class_moderations, classes, status_history | T21 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-007 | CLS | Edit kelas setelah PUBLISHED | MVP | REL T21 (keputusan domain D) | classes, class_moderations | T21 | OD-11 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-008 | CLS | Konten yang sudah terpakai tidak diubah atau dihapus | MVP | ATR §3 R3.4; REL T17 | quiz_questions, quiz_question_options, skill_questions, skill_question_options, discovery_questions, rubrics, rubric_criteria, modules | T17 | — | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-009 | CLS | Dashboard mentor | MVP | SIT Dashboard (/mentor) | review_assignments, submissions, classes, enrollments, system_settings | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CLS-010 | CLS | Completion criteria publication gate | MVP | K-41 | CurriculumVersion, Module, Lesson target | - | - | 2 | New requirement; no current schema/API |
| FR-ACH-001 | ACH | Delapan badge MVP | MVP | SEED 0007; ATR §6.1; REL §2 PERFECT_QUIZ | achievements | — | OD-17 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ACH-002 | ACH | Pemberian badge berbasis event | MVP | ATR §6, §6.2; REL T03, T23; DDL 0006 | user_achievements, achievements, notifications | T03, T23 | — | 3 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ACH-003 | ACH | PERFECT_QUIZ pada percobaan mana pun | MVP | SEED 0007; REL §2, T23; ERD §2 perubahan 5; ATR §6.1 (versi lama, bertentangan) | user_achievements, achievements, quiz_attempts | T23 | OD-02 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ACH-004 | ACH | Badge tidak otomatis untuk pencapaian lama | MVP | ATR §6.2 | user_achievements, achievements, audit_logs | — | OD-20 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ACH-005 | ACH | Pencabutan dan pemulihan badge oleh admin | MVP | ATR §6.2; REL §2, §9 keputusan 3, T23 | user_achievements, audit_logs | T23 | OD-23 | 2 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ACH-006 | ACH | Badge nonaktif | MVP | ATR §6.2 | achievements, user_achievements | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-ACH-007 | ACH | Halaman achievement dan master badge | MVP | SIT Achievement (/app/achievements, /admin/master/achievements) | achievements, user_achievements | — | — | 1 | Skema ada; aplikasi: belum diaudit per requirement; lihat §1.4 |
| FR-CERT-001 | CERT | Penerbitan sertifikat otomatis | MVP | K-40; P5 | certificates, enrollments, Program completion | T09 | P5, OD-18 | 5 | Eligibility relation masih terbuka P5 |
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
| FR-ADM-007 | ADM | Pengaturan sistem | MVP | SIT Pengaturan Sistem; SEED 0007; REL T25; K-17, K-20, K-25 | system_settings, audit_logs | T25 | P6 | 3 | Setting legacy untuk limit/revisi tidak dianggap sebagai policy aktif; perlu keputusan P6 |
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
| MA-03 | `npm run db:verify` menyatakan schema sesuai kontrak. Stage 5 Audit menginventarisasi 53 tabel domain, 90 foreign key, 64 UNIQUE, dan 12 CHECK pada MySQL 8.4.3. Audit tersebut hanya memverifikasi schema; test suite database tidak dijalankan dan tetap harus dibuktikan terpisah (OD-21). Hasil pada MySQL 8.0 atau MariaDB tidak dihitung. |
| MA-04 | Konten rencana sesuai target K-02 (3 Career Path, 10 Program, 50 Module, 250 Lesson, 10 Final Project), tiap module punya 3 sampai 4 materi (REV section 8), quiz minimal 10 soal aktif, rubric Project total 100; bank soal minimal 8 soal per skill; 36 pernyataan dan matriks RIASEC per path. Target bukan bukti konten aktual; rollout menunggu P8. |
| MA-05 | Satu alur end-to-end lulus di staging: peserta baru sampai sertifikat Valid yang dapat diverifikasi tanpa login, termasuk satu putaran revisi. |
| MA-06 | Matriks uji RBAC lulus: setiap rute tiga area menolak role yang tidak berhak (FR-AUTH-009). |
| MA-07 | Disclaimer bukan diagnosis psikologis, bukan sertifikasi profesi, dan persetujuan privasi tampil pada halaman yang ditentukan (FR-CD-010, FR-CERT-002, FR-PUB-002). |
| MA-08 | Deployment: staging dan production terpisah, HTTPS, CI/CD, backup, monitoring, MySQL 8.4.x terkelola, object storage, dan email berfungsi (NFR-DEP-001, OD-16). Reminder/escalation SLA sesuai keputusan P7; kalkulasi overdue dinamis tidak mensyaratkan scheduler. |
| MA-09 | Seluruh keputusan blocker terbuka (OD dan P1-P10) pada bagian 16 sudah diputuskan pemilik dan PRD direvisi. |
| MA-10 | UAT dengan 5 sampai 10 pengguna dan mentor selesai dan temuan kritis ditutup (REV §9 Testing). |
| MA-11 | Data sumber semua KPI tersedia untuk dihitung, termasuk keputusan untuk GAP-10. |

Penerimaan MVP oleh pemilik proyek belum dapat dinyatakan: keputusan blocker yang masih terbuka ada pada OD-02, OD-03, OD-05, OD-06, OD-07, OD-10 (assessment cooldown), OD-11, OD-16, OD-19, OD-21, OD-23, dan P1-P10.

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
| 15.4 | 22 November 2026 | Reconciliation of the PRD against Decision Log K-01-K-42; annotations and open questions recorded without changing substantive requirements. See STAGE_15_4_PRD_RECONCILIATION_REPORT.md. |
| 15.5 | 22 November 2026 | Controlled PRD integration with Decision Log K-01-K-42, Stage 5 Audit, and P1-P10 register. Status 0.2.2-draft retained; no application implementation claimed. See STAGE_15_5_PRD_INTEGRATION_REPORT.md. |

### 19.4 Keputusan yang belum final

Semua `OD-nn`, `C-nn`, `GAP-nn`, risiko, asumsi, dan acceptance criteria
baseline tetap berlaku kecuali ada keputusan pemilik proyek yang
tercatat secara eksplisit. Penambahan status implementasi pada §1.4
tidak otomatis menutup keputusan tersebut.
