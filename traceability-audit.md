# Audit Traceability PRD BakatKita: 112 FR + 15 NFR

| Item | Nilai |
|---|---|
| Dokumen yang diaudit | `prd.md` v0.2.0-draft (audit awal) dan v0.2.2-draft (hasil rapi). Baris Status 112 FR identik di kedua versi. |
| Tanggal audit | 18 Oktober 2026 |
| Sifat | Audit bukti. Tidak mengubah `prd.md`, kode, database, atau seed. |
| Berkas pendamping | `traceability-audit.csv` (satu baris per FR, dapat difilter) |

## 1. Kesimpulan

**Audit ini belum bisa menjawab sisi kode dan endpoint.** Kode aplikasi ada di `C:\laragon\www\bakatkita` pada komputer pengguna, dan sesi ini tidak punya akses ke sana. Tidak ada satu pun berkas `app/`, `lib/`, `package.json` aplikasi, atau hasil tes dari repo aplikasi yang bisa dibaca. Yang diaudit penuh adalah sisi database dan kelengkapan acceptance criteria. Klaim kode pada §1.4 PRD dicatat sebagai **klaim pengguna**, bukan temuan terverifikasi.

| Tingkat bukti | Jumlah FR |
|---|---:|
| B1 Skema ada, aplikasi tanpa bukti | 85 |
| B1 Skema belum cukup (GAP-nn) | 7 |
| B1+B2 Kode/seed dilaporkan (belum diverifikasi) | 4 |
| B1 Skema ada, hanya spesifikasi | 4 |
| B0 Dilaporkan belum tersedia | 3 |
| B1+B2 Fondasi parsial dilaporkan | 2 |
| B0 Belum ada bukti | 2 |
| Skema belum cukup (GAP-nn) + B2 dilaporkan | 2 |
| B1+B2 Kode dilaporkan, lint belum dikonfirmasi | 1 |
| B1+B2 Sebagian dilaporkan | 1 |
| B0 Dilaporkan belum tersedia + Skema belum cukup (GAP-nn) | 1 |
| **Total** | **112** |

Angka ringkas yang diverifikasi:

- **Tabel dan kolom:** semua tabel yang disebut di 112 FR ada di kontrak skema (51 tabel). Semua kode T pada FR ada di register T01-T31. Semua nama `tabel.kolom` yang disebut FR ada di DDL. Ini hanya membuktikan nama yang dirujuk ada. 10 FR yang PRD sendiri tandai "Skema belum cukup (GAP-nn)" diberi tingkat tersendiri dan tidak dihitung "Skema ada".
- **Acceptance criteria:** 241 AC, setiap FR punya minimal satu. Tidak ada FR tanpa AC.
- **FR dengan keputusan penghalang:** 26 dari 112 FR menyebut OD penghalang (§18 MA-09). FR ini tidak boleh ditandai selesai sebelum keputusannya ada.
- **Terverifikasi oleh audit ini (tingkat B3 atau B4):** 0 FR. Tidak ada kode yang dibaca dan tidak ada tes yang dijalankan ulang.

## 2. Skala bukti dan aturan

| Tingkat | Arti | Siapa yang membuktikan |
|---|---|---|
| B0 | Tidak ada bukti, atau dilaporkan belum tersedia | Laporan pengguna / tidak ada |
| B1 | Skema ada: tabel, kolom, invarian cocok dengan DDL dan kontrak | Audit ini, statis |
| B2 | Kode, seed, atau endpoint dilaporkan ada | Klaim pengguna di §1.4, belum diverifikasi |
| B3 | Kode dibaca dan cocok dengan FR dan AC | Belum ada |
| B4 | AC lulus lewat tes yang dijalankan dan hasilnya terlihat | Belum ada |

Aturan: route yang terdeteksi saat build, lint, atau build yang lulus tidak menaikkan tingkat bukti di atas B2. FR hanya "selesai" pada B4, mengikuti PRD §19.1 butir 4 dan MA-01.

## 3. Temuan

| ID | Temuan | Dampak | Perlu keputusan |
|---|---|---|---|
| F-01 | **Auth.js vs jose.** PRD (A-01, C-13, FR-AUTH-007) menetapkan Auth.js. §1.4 melaporkan fondasi sesi memakai `jose` dengan cookie JWT buatan sendiri. Tidak ada sumber yang memutuskan perubahan ini. | FR-AUTH-006, 007, 009 dan NFR-SEC-003 bergantung pada mekanisme sesi. Login Google lewat Auth.js tidak otomatis berlaku bila sesi buatan sendiri. | Ya. Usulan dicatat sebagai OPEN DECISION baru (belum bernomor di PRD). |
| F-02 | **Seed Career Discovery tidak ada di zip.** Migration 0007 hanya memuat 9 pengaturan dan 8 badge, dan komentarnya menyebut konten masuk seed terpisah. Klaim 3 path, 16 skill, 16 path_skills, 3 profil RIASEC, 36 pernyataan tidak dapat diperiksa. | FR-CD-001, 008, 012, 013 dan FR-SA-001 tetap B2. Idempotensi seed tidak terbukti (PRD §19.2 mensyaratkannya). | Tidak. Perlu berkas seed untuk diverifikasi. |
| F-03 | **16 skill seeded vs OD-01 (15 atau 16 modul).** Angka 16 pada seed mendukung 16 modul, tetapi seed bukan keputusan. | OD-01 tetap terbuka. | Ya, oleh pemilik. |
| F-04 | **Tes integrasi T01-T31: 0 dari 31 ada di zip.** Hanya register dan README. NFR-TST-001 dan MA-02 belum terpenuhi. | Tidak ada FR yang bisa mencapai B4 lewat T-test. | Tidak. |
| F-05 | **NFR-SEC-005 (status_history dan audit_logs append-only) tidak punya mekanisme.** Tidak ada GRANT atau pengguna DB terbatas di repo. | Invarian T25 hanya dijaga niat, bukan kode. | Perlu rencana (design.md), bukan keputusan produk. |
| F-06 | **Registrasi belum berujung.** FR-AUTH-004, 005, 008 dan FR-NOTIF-002 dilaporkan belum ada karena Resend ditunda. Akun UNVERIFIED tidak bisa menjadi ACTIVE, sehingga seluruh FR yang butuh login terblokir secara praktis. | Menghambat uji end-to-end semua modul. | Ya: penyedia email (OD-16). |
| F-07 | **Route answers belum dikonfirmasi lint.** FR-CD-003 jangan ditandai selesai (sesuai catatan di §1.4). | Rendah. | Tidak. |
| F-08 | **Skor, Pearson, rekomendasi (FR-CD-004 sampai 007) hanya spesifikasi.** Endpoint hitung belum terbukti ada, padahal 36 jawaban sudah bisa disimpan. | Alur discovery belum menghasilkan keluaran apa pun. | Tidak. OD-08 terkait FR-CD-006. |
| F-09 | **Kerusakan format pada `prd.md` v0.2.0.** (a) Header menyebut sumber utama `prd.pdf`; (b) §1.2 S1 menyatakan Revisi tidak tersedia, padahal Revisi dibaca penuh pada audit v0.1.0 dan dikutip di puluhan FR; (c) kalimat di §1.1 terpotong di "GAP-n"; (d) tabel §14 dan §17 berantakan karena konversi dari PDF, sehingga matriks tidak dapat dibaca mesin; (e) judul H1 muncul dua kali. | Traceability matrix di §17 tidak bisa dipakai sebagai acuan `plan.md` apa adanya. Teks §9 (112 FR) utuh: dibandingkan dengan v0.1.0, hanya baris Status yang berubah. | Tidak. **Diperbaiki di v0.2.2** kecuali header yang menyebut `prd.pdf` sebagai baseline (dibiarkan karena redaksi pemilik PRD). Tambahan: butir daftar bernomor yang berubah jadi 41 heading `##` dikembalikan, dan kolom Sumber §17 yang berisi "Lihat FR terkait" dipulihkan dari baseline. |
| F-10 | **FR-CERT-006 menulis "isi `replaced_by`".** Kolom di DDL adalah `replaced_by_id` dan `replaced_by_version`. | Risiko salah nama kolom saat implementasi. | Tidak. **Diperbaiki di v0.2.1 dan v0.2.2.** |
| F-12 | **Koreksi audit ini: label "B1 Skema ada" salah untuk 10 FR bergap.** Versi pertama audit melabeli FR-AUTH-012, FR-CD-001, FR-CD-013, FR-SA-003, FR-LRN-012, FR-MEN-012, FR-MEN-017, FR-CERT-002, FR-ADM-008, dan FR-NOTIF-002 sebagai "Skema ada", padahal PRD menandainya "Skema belum cukup (GAP-nn)". Sudah diperbaiki di berkas ini dan di CSV. | Angka ringkasan di §1 berubah dibanding versi pertama. | Tidak. |
| F-11 | **Baris Status di 112 FR masih "belum diaudit per requirement".** Audit ini menghasilkan status usulan di §4 dan CSV, tetapi tidak menulisnya balik ke PRD. | PRD belum mencerminkan hasil audit. | Ya: setuju atau tidak status usulan ditulis ke PRD. |

## 4. Status per FR

Kolom *Blokir* berisi OD penghalang yang disebut FR. Kolom *AC* adalah jumlah acceptance criteria. Rincian lengkap (tabel, invarian, catatan) ada di CSV.

### AUTH

| FR | Judul | AC | Blokir | Status usulan | Bukti kode (klaim) |
|---|---|---:|---|---|---|
| FR-AUTH-001 | Registrasi peserta | 3 | OD-06 | B1+B2 Kode/seed dilaporkan (belum diverifikasi) | POST /api/auth/register: validasi, bcrypt, profil + consent, hash token verifikasi dalam transaksi. Lint/build dilaporkan lulus; tes alur belum. |
| FR-AUTH-002 | Registrasi mentor | 2 | OD-03 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-AUTH-003 | Akun admin tidak lewat form registrasi | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-AUTH-004 | Verifikasi email | 3 | OD-06 | B0 Dilaporkan belum tersedia | Dilaporkan BELUM ada: endpoint verifikasi belum tersedia. |
| FR-AUTH-005 | Kirim ulang tautan verifikasi | 2 | OD-06 | B0 Dilaporkan belum tersedia | Dilaporkan belum berfungsi: Resend ditunda. |
| FR-AUTH-006 | Login email dan password | 3 | - | B1+B2 Fondasi parsial dilaporkan | Fondasi: helper session JWT cookie, lookup user aktif. Login/logout belum; UI placeholder. |
| FR-AUTH-007 | Login Google | 3 | OD-07,OD-16 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-AUTH-008 | Lupa dan reset password | 3 | OD-06 | B0 Dilaporkan belum tersedia | Dilaporkan belum berfungsi: email reset bergantung pada Resend yang ditunda. |
| FR-AUTH-009 | Otorisasi berbasis role di server | 3 | OD-03 | B1+B2 Fondasi parsial dilaporkan | Fondasi: requireUser. Pemeriksaan role/status per rute tidak disebut. |
| FR-AUTH-010 | Profil pengguna | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-AUTH-011 | Profil dan status verifikasi mentor | 2 | OD-03 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-AUTH-012 | Pengaturan akun | 2 | - | B1 Skema belum cukup (GAP-03) | - |
| FR-AUTH-013 | Penghapusan akun (anonimisasi) | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |

### FILE

| FR | Judul | AC | Blokir | Status usulan | Bukti kode (klaim) |
|---|---|---:|---|---|---|
| FR-FILE-001 | Unggahan file langsung ke object storage | 4 | OD-16 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-FILE-002 | Kepemilikan dan tujuan file | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |

### PUB

| FR | Judul | AC | Blokir | Status usulan | Bukti kode (klaim) |
|---|---|---:|---|---|---|
| FR-PUB-001 | Landing page | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-PUB-002 | Kebijakan privasi dan syarat dan ketentuan | 2 | OD-19 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-PUB-003 | Halaman error 403 dan 404 | 1 | - | B0 Belum ada bukti | - |

### CD

| FR | Judul | AC | Blokir | Status usulan | Bukti kode (klaim) |
|---|---|---:|---|---|---|
| FR-CD-001 | Instrumen 36 pernyataan RIASEC | 2 | - | Skema belum cukup (GAP-08) + B2 dilaporkan | Seed 36 pernyataan (6 per dimensi). GET /api/career-discovery/questions: hasil uji dilaporkan 36 total, 6 per dimensi. |
| FR-CD-002 | Memulai dan melanjutkan attempt discovery | 3 | - | B1+B2 Kode/seed dilaporkan (belum diverifikasi) | POST /api/career-discovery/attempts: butuh sesi, lanjutkan attempt berjalan atau buat attempt + 36 baris jawaban. Lint/build dilaporkan lulus. |
| FR-CD-003 | Jawaban skala 1 sampai 5 | 1 | - | B1+B2 Kode dilaporkan, lint belum dikonfirmasi | Route answers (batch 1-5, cek kepemilikan, status, pertanyaan aktif, duplikasi) dibuat. |
| FR-CD-004 | Skor dimensi | 3 | - | B1 Skema ada, hanya spesifikasi | Aturan skor dimensi hanya spesifikasi. |
| FR-CD-005 | Normalisasi dan kecocokan Pearson | 2 | - | B1 Skema ada, hanya spesifikasi | Aturan Pearson hanya spesifikasi. |
| FR-CD-006 | Penyimpanan rekomendasi teratas | 3 | - | B1 Skema ada, hanya spesifikasi | Penyimpanan rekomendasi hanya spesifikasi. |
| FR-CD-007 | Profil datar tidak menghasilkan rekomendasi | 2 | - | B1 Skema ada, hanya spesifikasi | Aturan profil datar hanya spesifikasi. |
| FR-CD-008 | Versi matriks profil path | 2 | - | B1+B2 Kode/seed dilaporkan (belum diverifikasi) | Seed 3 profil RIASEC matriks versi 1 (klaim). |
| FR-CD-009 | Ulang discovery dan hasil aktif | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CD-010 | Disclaimer instrumen | 2 | - | B0 Belum ada bukti | - |
| FR-CD-011 | Rekomendasi bersifat saran | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CD-012 | Katalog dan detail career path | 1 | - | B1+B2 Sebagian dilaporkan | GET /api/career-paths (daftar). |
| FR-CD-013 | Tiga career path MVP | 2 | - | Skema belum cukup (GAP-08) + B2 dilaporkan | Seed 3 career path (klaim). |
| FR-CD-014 | Riwayat journey | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |

### SA

| FR | Judul | AC | Blokir | Status usulan | Bukti kode (klaim) |
|---|---|---:|---|---|---|
| FR-SA-001 | Pemetaan skill ke career path | 3 | - | B1+B2 Kode/seed dilaporkan (belum diverifikasi) | Seed 16 skill dan 16 relasi path_skills (klaim). |
| FR-SA-002 | Prasyarat skill tanpa siklus | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-SA-003 | Bank soal skill assessment | 3 | - | B1 Skema belum cukup (GAP-08) | - |
| FR-SA-004 | Memulai skill assessment dengan snapshot soal | 3 | OD-05 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-SA-005 | Jawaban dan penyelesaian assessment | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-SA-006 | Skor skill menjadi level | 2 | OD-09 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-SA-007 | Assessment boleh dilewati | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-SA-008 | Ulang assessment dengan jeda | 2 | OD-10 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-SA-009 | Skill gap dan prioritas | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-SA-010 | Halaman skill gap | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |

### LRN

| FR | Judul | AC | Blokir | Status usulan | Bukti kode (klaim) |
|---|---|---:|---|---|---|
| FR-LRN-001 | Enrollment ke career path | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-002 | Ganti career path | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-003 | Pembuatan roadmap | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-004 | Urutan roadmap | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-005 | Modul mastered | 3 | OD-04 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-006 | Pembaruan roadmap saat ada modul baru | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-007 | Status modul | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-008 | Materi berurutan | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-009 | Memulai quiz dengan snapshot soal | 4 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-010 | Batas percobaan quiz per hari | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-011 | Penilaian quiz | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-012 | Hasil dan pembahasan quiz | 2 | - | B1 Skema belum cukup (GAP-05) | - |
| FR-LRN-013 | Penyelesaian enrollment | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-014 | Daftar modul dan halaman modul | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-015 | Dashboard peserta | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-LRN-016 | Survei kepuasan | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |

### MEN

| FR | Judul | AC | Blokir | Status usulan | Bukti kode (klaim) |
|---|---|---:|---|---|---|
| FR-MEN-001 | Project terbuka setelah quiz lulus | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-002 | Pengiriman project | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-003 | Batas pengiriman project | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-004 | Penugasan review dan SLA | 3 | OD-10 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-005 | Mulai review | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-006 | Penilaian rubrik dan finalisasi review | 4 | OD-09 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-007 | Transisi status project setelah review | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-008 | Kirim ulang setelah revisi | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-009 | Jatah tambahan di REVISION_LIMIT | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-010 | APPROVED terkunci dan dibuka kembali oleh admin | 2 | OD-23 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-011 | Koreksi review FINAL | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-012 | Penanda terlambat, pengingat, dan eskalasi SLA | 3 | OD-10,OD-16,OD-23 | B1 Skema belum cukup (GAP-01) | - |
| FR-MEN-013 | Pengalihan submission ke mentor lain | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-014 | Antrian review mentor | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-015 | Peserta dan progress (tampilan mentor) | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-016 | Submission dan feedback (tampilan peserta) | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-MEN-017 | Pengingat peserta tidak aktif setelah revisi | 2 | OD-16 | B1 Skema belum cukup (GAP-06) | - |

### CLS

| FR | Judul | AC | Blokir | Status usulan | Bukti kode (klaim) |
|---|---|---:|---|---|---|
| FR-CLS-001 | Siklus status kelas | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CLS-002 | Mentor membuat kelas | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CLS-003 | Satu kelas PUBLISHED per career path | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CLS-004 | Penyusunan modul, materi, quiz, project, dan rubrik | 3 | OD-01 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CLS-005 | Syarat mengajukan moderasi | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CLS-006 | Moderasi kelas oleh admin | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CLS-007 | Edit kelas setelah PUBLISHED | 2 | OD-11 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CLS-008 | Konten yang sudah terpakai tidak diubah atau dihapus | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CLS-009 | Dashboard mentor | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |

### ACH

| FR | Judul | AC | Blokir | Status usulan | Bukti kode (klaim) |
|---|---|---:|---|---|---|
| FR-ACH-001 | Delapan badge MVP | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ACH-002 | Pemberian badge berbasis event | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ACH-003 | PERFECT_QUIZ pada percobaan mana pun | 2 | OD-02 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ACH-004 | Badge tidak otomatis untuk pencapaian lama | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ACH-005 | Pencabutan dan pemulihan badge oleh admin | 2 | OD-23 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ACH-006 | Badge nonaktif | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ACH-007 | Halaman achievement dan master badge | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |

### CERT

| FR | Judul | AC | Blokir | Status usulan | Bukti kode (klaim) |
|---|---|---:|---|---|---|
| FR-CERT-001 | Penerbitan sertifikat otomatis | 5 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CERT-002 | PDF sertifikat | 3 | - | B1 Skema belum cukup (GAP-07) | - |
| FR-CERT-003 | Tombol Tambahkan ke LinkedIn | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CERT-004 | Verifikasi sertifikat publik | 4 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CERT-005 | Pencabutan sertifikat | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CERT-006 | Penerbitan ulang | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CERT-007 | Plagiarisme atau pelanggaran | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CERT-008 | Daftar sertifikat | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-CERT-009 | Penghapusan akun dan sertifikat | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |

### ADM

| FR | Judul | AC | Blokir | Status usulan | Bukti kode (klaim) |
|---|---|---:|---|---|---|
| FR-ADM-001 | Dashboard admin | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ADM-002 | Kelola pengguna | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ADM-003 | Verifikasi mentor | 3 | OD-03 | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ADM-004 | Data master career path dan profil RIASEC | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ADM-005 | Data master skill dan pemetaan | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ADM-006 | Data master pernyataan discovery dan bank soal | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ADM-007 | Pengaturan sistem | 3 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ADM-008 | Audit log | 2 | OD-23 | B1 Skema belum cukup (GAP-02) | - |
| FR-ADM-009 | Pantau review | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-ADM-010 | Profil dan akun admin | 1 | - | B1 Skema ada, aplikasi tanpa bukti | - |

### NOTIF

| FR | Judul | AC | Blokir | Status usulan | Bukti kode (klaim) |
|---|---|---:|---|---|---|
| FR-NOTIF-001 | Notifikasi dalam aplikasi | 2 | - | B1 Skema ada, aplikasi tanpa bukti | - |
| FR-NOTIF-002 | Email transaksional | 2 | OD-16 | B0 Dilaporkan belum tersedia + Skema belum cukup (GAP-06) | Dilaporkan belum ada: integrasi Resend ditunda. |

## 5. Status per NFR

| NFR | Kebutuhan | Status usulan | Bukti dan batasan |
|---|---|---|---|
| NFR-SEC-001 | Password di-hash di server (bcrypt atau argon2); tidak ada password atau token mentah di database atau log. | B1+B2 Sebagian dilaporkan | Kolom password_hash dan token_hash ada di DDL. Registrasi dilaporkan memakai bcrypt dan menyimpan hash token. Log tidak diperiksa. |
| NFR-SEC-002 | Rate limit pada login dan pengiriman; penyimpanan rate limit berfungsi pada lingkungan serverless. | B0 Belum ada bukti | Rate limit tidak disebut di progres. |
| NFR-SEC-003 | Setiap rute dan aksi server memeriksa role dan status dari database, termasuk rute admin dan mentor. | B1+B2 Fondasi parsial dilaporkan | Hanya requireUser yang dilaporkan; pemeriksaan role dan status per rute tidak disebut. |
| NFR-SEC-004 | HTTPS, rahasia di environment variable, validasi input di server, backup berkala. | B1 Sebagian | .gitignore memuat .env (diverifikasi di zip). HTTPS, secret hosting, backup: tidak ada bukti. |
| NFR-SEC-005 | status_history dan audit_logs append-only: pengguna database aplikasi hanya punya INSERT dan SELECT. | B0 Belum ada bukti | Tidak ada GRANT atau pengguna DB terbatas di migration, dokumen repo, maupun README. Mekanisme append-only belum ada. |
| NFR-PRIV-001 | Persetujuan terhadap kebijakan privasi dan syarat dicatat saat registrasi dengan versi dokumen (UU No. 27 Tahu... | B1+B2 Sebagian dilaporkan | consents memuat document_version (diverifikasi). Registrasi dilaporkan mencatat consent; tes belum. |
| NFR-PRIV-002 | Hak akses dan hapus data; pengumpulan data seperlunya; hasil assessment diperlakukan sebagai data pribadi. | B0 Belum ada bukti | Anonimisasi (FR-AUTH-013) dan ekspor data (GAP-04) belum ada. |
| NFR-A11Y-001 | Kontras warna memadai, label pada semua field form, navigasi keyboard penuh. | B0 Belum ada bukti | UI masih placeholder. |
| NFR-PERF-001 | Halaman ringan untuk koneksi seluler dan desain responsif mobile-first. | B0 Belum ada bukti | Target belum ditetapkan (OD-19). |
| NFR-REL-001 | Transaksi yang menyentuh banyak tabel mengunci dalam urutan: enrollment, module_progress, project_progress, su... | B0 Belum ada bukti | Belum ada layanan finalisasi review atau sertifikat. |
| NFR-REL-002 | Perubahan skema hanya lewat migration maju-saja; migration yang sudah dikomit tidak diubah; versi MySQL sama (... | B1 Diverifikasi statis | db/migrate.js (checksum SHA-256, GET_LOCK, maju-saja) dan scripts/check-migrations-immutable.js + pre-commit hook ada di zip. Tidak dijalankan di audit ini; versi 8.4.x belum terbukti (OD-21). |
| NFR-REL-003 | Waktu disimpan UTC; batas harian dihitung hari kalender WIB. | B0 Belum ada bukti | Penanganan zona waktu di kode tidak tersedia untuk diperiksa. |
| NFR-OBS-001 | Error tracking dan analitik dasar. | B0 Belum ada bukti | Penyedia belum dipilih (OD-16). |
| NFR-DEP-001 | Aplikasi di Vercel; MySQL 8.4.x terkelola; object storage; staging dan production terpisah; CI/CD dari Git; do... | B0 Belum ada bukti | MySQL terkelola, object storage, staging/production belum diputuskan. |
| NFR-TST-001 | Unit test logika skor dan skill gap; tes integrasi untuk setiap T01 sampai T31 (minimal satu berkas bernama me... | B1 Sebagian | tests/db ada (81 kasus pelanggaran constraint). tests/integration di zip hanya README.md dan register.json: 0 dari 31 tes integrasi T01-T31. Delapan kode T (T01, T03, T08, T14, T24, T25, T27, T31) hanya disebut di tes DB, bukan tes alur aplikasi. |

## 6. Yang dibutuhkan untuk naik ke B3 dan B4

1. **Kode aplikasi.** Zip repo `bakatkita` tanpa `node_modules/`, `.next/`, dan `.env` (cukup `.env.example`). Dengan itu gue cocokkan tiap FR ke route, handler, dan tabel yang disentuh, lalu naikkan ke B3.
2. **Berkas seed** Career Discovery dan path (sumber F-02).
3. **Hasil perintah** `npm run db:verify` dan `npm test` pada MySQL 8.4.3 Laragon, termasuk versi server (OD-21). Tanpa ini tidak ada FR yang bisa B4.
4. **Keputusan** F-01 (Auth.js vs jose), F-06 (penyedia email), dan OD penghalang lain di PRD §18.

## 7. Batas audit ini

- Pemeriksaan DB bersifat statis: DDL dan kontrak dibaca dan dicocokkan, tidak ada query ke database dan tidak ada tes dijalankan.
- Nama kolom diperiksa hanya untuk token berbentuk `tabel.kolom` dan snake_case di teks FR. Aturan angka dan alur dalam kalimat FR tidak dicocokkan baris per baris dengan DDL.
- Jumlah AC (241) dihitung dari tabel §14 v0.2.2. Tabel itu direkonstruksi dari baseline v0.1.0; teks kriterianya identik dengan baseline dan kumpulan katanya identik dengan §14 v0.2.1 yang rusak.
- Klaim §1.4 diambil apa adanya dari PRD pengguna.
