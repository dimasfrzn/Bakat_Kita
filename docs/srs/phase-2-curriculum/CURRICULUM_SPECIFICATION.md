# Spesifikasi Kurikulum Demo BakatKita

**Status:** rancangan historis Phase 2.3 untuk ditinjau; bukan konten siap terbit atau keputusan aktif. Baseline 48 modul telah digantikan oleh `DECISION_LOG.md` K-02; pilot aktif terbatas pada Program 01 sesuai K-03. PRD v0.2.2-draft belum disetujui. Label APPROVED berarti diputuskan pemilik dalam arahan Phase 2.3; PENDING_APPROVAL memerlukan pengesahan; NEEDS_VERIFICATION berarti sumber belum cukup.

## 1. Tujuan dan cakupan

Baseline ini mencakup 3 Career Path, 48 modul (16 per path), dan 16 skill aktual. Tidak membuat materi, soal, project brief, rubrik, seed, atau hasil assessment. Career Discovery opsional; path dapat dipilih mandiri; Skill Assessment wajib sebelum enrollment dan aktivasi roadmap (APPROVED untuk rencana ini; PRD perlu diselaraskan).

Dokumen ini mempertahankan kode dan judul dari tiga dokumen Phase 2 tanpa menulis ulang dokumen asal. Deskripsi tujuan dan outcome diringkas dari dokumen itu. Rincian per modul tetap pada sumber tertaut di bawah.

## 2. Career Path dan skill aktual

| Path (ID) | Skill ID | Skill | Klasifikasi DB | Target | Weight |
|---|---:|---|---|---:|---:|
| Web Developer (Frontend) (1) | 1 | HTML & CSS | CORE | 2 | 2.00 |
| | 2 | JavaScript | CORE | 2 | 2.00 |
| | 3 | Framework React | CORE | 2 | 2.00 |
| | 4 | REST API & database dasar | CORE | 2 | 2.00 |
| | 5 | Git & GitHub | SUPPORT | 1 | 1.00 |
| | 6 | Deployment | SUPPORT | 1 | 1.00 |
| UI/UX Designer (2) | 7 | Riset pengguna | CORE | 2 | 2.00 |
| | 8 | Wireframing | CORE | 2 | 2.00 |
| | 9 | Prototyping Figma | CORE | 2 | 2.00 |
| | 10 | Visual design & design system | CORE | 2 | 2.00 |
| | 11 | Usability testing | SUPPORT | 1 | 1.00 |
| Data Analyst (3) | 12 | Spreadsheet | CORE | 2 | 2.00 |
| | 13 | SQL | CORE | 2 | 2.00 |
| | 14 | Statistik dasar | CORE | 2 | 2.00 |
| | 15 | Visualisasi data | CORE | 2 | 2.00 |
| | 16 | Data cleaning & storytelling | SUPPORT | 1 | 1.00 |

Ini kondisi aktual career_paths, skills, path_skills dan seed. Bukan persetujuan bahwa target/weight final secara pedagogis.

## 3. Katalog kurikulum (48 modul)

Label editorial Beginner / Intermediate / Advanced dipertahankan persis seperti sumber Phase 2 dan tidak ditafsirkan ulang. Skill utama berikut adalah mapping Phase 2.1 yang telah APPROVED pemilik. Level numerik 48 modul adalah proposal baseline PENDING_FINAL_APPROVAL; nilai dipertahankan tanpa perubahan dan belum menjadi konfigurasi produksi. Mapping skill pendukung tetap konteks editorial dan tidak memberi mastery otomatis.

### Web Developer (Frontend)

| Kode | Judul dipertahankan | Label editorial sumber (dipertahankan) | Primary skill (approved) | Level numerik usulan |
|---|---|---|---|
| WD-01 | Struktur Halaman dengan HTML | Beginner | HTML & CSS (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| WD-02 | Styling Dasar dengan CSS | Beginner | HTML & CSS (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| WD-03 | Layout Responsif | Beginner | HTML & CSS (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| WD-04 | JavaScript dan Data Dasar | Beginner | JavaScript (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| WD-05 | DOM, Event, dan Form Interaksi | Beginner | JavaScript (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| WD-06 | Asynchronous JavaScript dan HTTP | Intermediate | JavaScript (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| WD-07 | Komponen dan Props React | Beginner | Framework React (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| WD-08 | State, Form, dan Efek React | Intermediate | Framework React (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| WD-09 | Navigasi dan Form Aplikasi React | Intermediate | Framework React (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| WD-10 | Konsumsi REST API | Intermediate | REST API & database dasar (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| WD-11 | Data Persisten dan Relasi API | Intermediate | REST API & database dasar (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| WD-12 | Git dan Kolaborasi Perubahan | Beginner | Git & GitHub (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| WD-13 | Debugging dan Pemeriksaan UI | Intermediate | JavaScript (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| WD-14 | Build dan Deployment Frontend | Advanced | Deployment (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| WD-15 | Aplikasi Frontend Terintegrasi | Advanced | Framework React (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| WD-16 | Capstone, Release, dan Handover | Advanced | Deployment (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |

Sumber outcome: struktur HTML semantik; styling dan layout; responsivitas; fundamental JavaScript; interaksi DOM; request asinkron dan status HTTP; komponen/state/navigasi React; konsumsi API dan persistence; Git; debugging; build/release aman; integrasi UI/API; capstone yang dapat dijalankan, ditinjau, dan diserahkan.

### UI/UX Designer

| Kode | Judul dipertahankan | Label editorial sumber (dipertahankan) | Primary skill (approved) | Level numerik usulan |
|---|---|---|---|
| UX-01 | Memahami Masalah dan Konteks Pengguna | Beginner | Riset pengguna (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| UX-02 | Merencanakan Wawancara Pengguna | Beginner | Riset pengguna (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| UX-03 | Sintesis Temuan dan Kebutuhan | Beginner | Riset pengguna (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| UX-04 | Arsitektur Informasi dan Alur Tugas | Beginner | Wireframing (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| UX-05 | Sketsa dan Wireframe Low-Fidelity | Beginner | Wireframing (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| UX-06 | Wireframe Responsif dan Kondisi Antarmuka | Intermediate | Wireframing (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| UX-07 | Hierarki Visual dan Tipografi | Beginner | Visual design & design system (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| UX-08 | Warna, Komponen, dan Konsistensi Visual | Intermediate | Visual design & design system (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| UX-09 | Figma untuk Layout dan Komponen | Beginner | Prototyping Figma (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| UX-10 | Prototype Interaktif untuk Alur Utama | Intermediate | Prototyping Figma (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| UX-11 | Merancang Usability Test | Intermediate | Usability testing (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| UX-12 | Memfasilitasi Usability Test | Intermediate | Usability testing (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| UX-13 | Menganalisis Temuan Usability | Advanced | Usability testing (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| UX-14 | Iterasi Desain Berbasis Temuan | Advanced | Prototyping Figma (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| UX-15 | Proyek Desain Produk Terpadu | Advanced | Prototyping Figma (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| UX-16 | Handoff dan Presentasi Design Rationale | Advanced | Visual design & design system (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |

Outcome sumber: merumuskan masalah; merancang wawancara; menyintesis bukti; membentuk arsitektur informasi, alur dan wireframe; hierarchy, sistem visual dan Figma; prototype; merancang/memfasilitasi/menganalisis usability test; mengiterasi berdasarkan bukti; case study; handoff yang dipahami tim.

### Data Analyst

| Kode | Judul dipertahankan | Label editorial sumber (dipertahankan) | Primary skill (approved) | Level numerik usulan |
|---|---|---|---|
| DA-01 | Menata Dataset di Spreadsheet | Beginner | Spreadsheet (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| DA-02 | Formula Spreadsheet untuk Ringkasan | Beginner | Spreadsheet (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| DA-03 | Pembersihan Data Tabular | Beginner | Data cleaning & storytelling (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| DA-04 | Membaca Tabel Relasional dan SQL | Beginner | SQL (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| DA-05 | Filter, Urutkan, dan Agregasi SQL | Beginner | SQL (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| DA-06 | Menggabungkan Tabel Tanpa Menggandakan Hitungan | Intermediate | SQL (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| DA-07 | Statistik Deskriptif untuk Menjawab Pertanyaan | Beginner | Statistik dasar (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| DA-08 | Variasi, Perbandingan, dan Ketidakpastian | Intermediate | Statistik dasar (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| DA-09 | Menyusun Analisis dari Pertanyaan Bisnis | Intermediate | Statistik dasar (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| DA-10 | Memilih Visualisasi yang Tepat | Beginner | Visualisasi data (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| DA-11 | Dashboard Interaktif Dasar | Intermediate | Visualisasi data (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| DA-12 | Membaca Pola dan Menyampaikan Insight | Intermediate | Data cleaning & storytelling (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| DA-13 | Alur Data dari Ekstraksi sampai Validasi | Advanced | Data cleaning & storytelling (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| DA-14 | Dashboard untuk Pengambilan Keputusan | Advanced | Visualisasi data (APPROVED) | 2 (PENDING_FINAL_APPROVAL) |
| DA-15 | Proyek Analisis Data Terpadu | Advanced | Data cleaning & storytelling (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |
| DA-16 | Capstone dan Presentasi Rekomendasi | Advanced | Data cleaning & storytelling (APPROVED) | 1 (PENDING_FINAL_APPROVAL) |

Outcome sumber: menata/meringkas spreadsheet; membersihkan dengan log; membaca, mengagregasi dan menggabungkan tabel dengan cardinality tepat; memakai statistik dan menyatakan batas inferensi; merancang analisis; memilih visualisasi/dashboard; menyampaikan insight; membuat alur data berulang; analisis terpadu dan rekomendasi.

Rujukan atribut, tujuan, outcome, durasi, prerequisites, project dan kriteria proyek per kode: [kurikulum Web Developer](WEB_DEVELOPER_CURRICULUM.md), [kurikulum UI/UX](UI_UX_DESIGNER_CURRICULUM.md), [kurikulum Data Analyst](DATA_ANALYST_CURRICULUM.md). Dokumen sumber tidak ditulis ulang.

## 4. Roadmap, skill gap, milestone

Model attempt aktual: attempt table mencatat user/path dan question count, bukan skill_id; handler menerima satu skill, membuat snapshots untuk satu skill, dan completion menghasilkan satu skill result. Hanya ada satu attempt IN_PROGRESS per user/path. Retake cooldown diperiksa per user/path/skill sejak completed_at + 168 jam. Maka path assessment adalah rangkaian attempt skill serial; enrollment memerlukan result untuk semua 5/6 skill path.

Urutan roadmap adalah linear berdasarkan modules.position 1–16; gap/priority tidak mengubah urutan dan tidak ada aggregate multi-skill priority. Rumus gap skill = max(targetLevel − effectiveLevel, 0); priority skill = gap × weight. Mapping primary skill ke 48 modul APPROVED sesuai tabel di atas. Level numerik per modul tetap PENDING_FINAL_APPROVAL; nilai CORE target 2/weight 2.00, SUPPORT target 1/weight 1.00. Supporting-skill tags hanya konteks editorial dan tidak memberi mastery otomatis. Roadmap fields roadmap_items.gap, priority, dan mastered belum memiliki makna bisnis final; lihat §7.

Empat milestone per path wajib disubmit dan disetujui mentor untuk completion path. Tiga path menghasilkan 12 submission milestone wajib. Penempatan berikut tetap PENDING_APPROVAL dan menggunakan artifact yang sudah disebut pada sumber, bukan brief baru:

| Path | Milestone 1 | Milestone 2 | Milestone 3 | Milestone 4 |
|---|---|---|---|---|
| Web Developer | WD-03 (PENDING_APPROVAL) landing section responsif | WD-12 (PENDING_APPROVAL) repository README/commit | WD-15 (PENDING_APPROVAL) frontend terintegrasi API | WD-16 (PENDING_APPROVAL) capstone frontend |
| UI/UX | UX-05 (PENDING_APPROVAL) wireframe awal | UX-10 (PENDING_APPROVAL) clickable flow | UX-15 (PENDING_APPROVAL) case study terpadu | UX-16 (PENDING_APPROVAL) handoff package/presentasi |
| Data Analyst | DA-03 (PENDING_APPROVAL) cleaning log | DA-11 (PENDING_APPROVAL) dashboard mini | DA-15 (PENDING_APPROVAL) laporan analisis terpadu | DA-16 (PENDING_APPROVAL) capstone final |

Editorial codes WD/UX/DA adalah identity kurikulum yang stabil; schema module belum menyimpan code. Seed identity proposal yang tidak bergantung pada title atau development IDs dicatat di DATABASE_TECHNICAL_DESIGN.md dan memerlukan design/migration approval terpisah sebelum seed.

Project exercise non-milestone bukan submission mentor wajib dan keberadaan project record non-milestone tidak otomatis menghalangi completion path. Aktivitas latihan non-milestone tetap dapat diwajibkan sebagai learning activity bila dinyatakan eksplisit pada modul; latihan bukan submission milestone. Completion/certificate eligibility mensyaratkan semua 16 modul selesai, semua 4 milestone path approved, dan seluruh materi, quiz, serta aktivitas belajar lain yang secara eksplisit wajib selesai. PRD yang saat ini mewajibkan project APPROVED setiap modul perlu diselaraskan.

## 5. Standar materi, quiz dan kelayakan moderasi

Aturan konten kanonik APPROVED: 3–4 materi per modul; tepat satu quiz per modul; setiap quiz bank memiliki sekurangnya 10 soal aktif; tiap soal memiliki tepat empat opsi dan tepat satu opsi benar. Quiz passing percentage, questions per attempt, timer, retake, feedback dan disclosure answer key tetap PENDING_APPROVAL; default database 70 bukan keputusan produk. Setiap modul memiliki latihan/project record sesuai kurikulum, tetapi hanya 4 milestone/path yang wajib disubmit dan memperoleh mentor approval untuk path completion. Rubrik milestone memakai lima bobot 20/25/25/20/10 dan threshold 75/100. Ini bertentangan dengan default rubrik PRD FR-CLS-004 (30/40/15/15) dan syarat project approval semua modul pada PRD FR-LRN-005; PRD memerlukan revisi. PRD FR-CLS-005 juga menyebut graph prasyarat acyclic; keputusan Phase 2.3 menolak module prerequisite graph, sehingga syarat moderasi itu harus direkonsiliasi, bukan diterapkan diam-diam.

PENDING_APPROVAL: quiz pass percentage (nilai DB default 70 bukan keputusan), soal per attempt, timer, retake quiz, snapshot/randomisasi, feedback jawaban dan kapan kunci jawaban ditampilkan. Demo Skill Assessment yang diremediasi bukan bank quiz kelas. Konten terbit memerlukan SME, review akurasi/bahasa/aksesibilitas, lisensi dan pemeriksaan duplikasi; konten database kelas saat audit masih kosong.

## 6. Benchmark eksternal (observasi editorial saja)

Referensi resmi berikut hanya membantu peninjauan urutan belajar, aktivitas praktik, dan proyek. Referensi bukan sumber untuk mengubah mapping primary skill atau 48 level baseline; angka level tidak diubah. Tidak ada afiliasi, lisensi, endorsement, atau klaim kesetaraan sertifikasi.

- [The Odin Project — Full Stack JavaScript](https://www.theodinproject.com/paths/2): materi disusun berurutan dengan praktik dan proyek lintas HTML/CSS, JavaScript, React, database/SQL dan Node. Observasi: urutan eksplisit dan artifact praktik membantu peserta melihat kemajuan.
- [Google UX Design Certificate](https://grow.google/certificates/ux-design/): program memuat riset, wireframe, prototype, usability study, iterasi dan portfolio. Observasi: deliverable praktik dapat berkembang secara bertahap.
- [IBM Data Analyst Professional Certificate V3](https://www.coursera.org/professional-certificates/ibm-data-analyst): mencakup spreadsheet, SQL, analisis/visualisasi, tools, capstone dan laporan/presentasi. Observasi: proyek sintesis dapat mengecek alur analisis.
- [Meta Front-End Developer Professional Certificate](https://www.coursera.org/professional-certificates/meta-front-end-developer): seri kursus mencakup HTML/CSS/JavaScript, React, GitHub dan proyek. Observasi: proyek berulang dapat mengantar ke capstone.

Pengamatan ini bukan persetujuan konten, lisensi, endorsement, atau klaim bahwa BakatKita memiliki program/setara. Durasi dan jumlah kursus eksternal tidak menjadi spesifikasi BakatKita.

## 7. Isu terbuka dan konflik

| Isu | Status | Implikasi |
|---|---|---|
| 16 modul/path versus PRD OD-01 serta FR-CLS-004 satu modul per skill | 16/path APPROVED Phase 2.3; PRD belum disinkronkan | Perlu migration baru untuk mengizinkan primary skill berulang dalam kelas. |
| Assessment wajib versus PRD FR-SA-007 skip | Wajib APPROVED Phase 2.3 | Revisi FR-SA-007 dan acceptance criteria PRD. |
| Primary skill per 48 modul | APPROVED | Mapping persis mengikuti keputusan pemilik Phase 2.1; supporting skills tetap konteks editorial. |
| Level numerik per modul | PENDING_APPROVAL | Proposal 0–3 tersedia pada tabel; pertahankan label editorial Beginner/Intermediate/Advanced tanpa reinterpretasi. Semua nilai harus tidak melebihi target skill dan nondecreasing per primary skill berdasarkan position. |
| Target dan weight skill | CORE target 2/weight 2.00; SUPPORT target 1/weight 1.00 | Nilai aktual path_skills. Usulan level modul dibatasi oleh target primary skill. |
| Evidence module selesai memberi effective level berapa | NEEDS_VERIFICATION | Rule primary-skill evidence disetujui, tetapi level evidence belum didefinisikan. Kode sekarang memakai target skill; jangan menganggap itu persetujuan produk. |
| Penempatan milestone | PENDING_APPROVAL | WD-03/12/15/16; UX-05/10/15/16; DA-03/11/15/16. Hanya 12 milestone itu memerlukan mentor approval untuk path completion. |
| Makna roadmap_items.gap, priority, mastered | NEEDS_VERIFICATION | Field scalar tidak mendefinisikan gap skill apa yang diringkas, priority, atau apakah mastered mengubah availability/completion. Jangan pilih agregasi atau gate tanpa keputusan. |
| Retake submission milestone, jumlah revisi, SLA | Belum final | PRD seed menyebut max_revisions=3; schema memiliki max_attempts=4. Jangan menyimpulkan batas baru dari default tersebut. Non-milestone tidak memerlukan mentor-review submission untuk path completion. |
| Quiz pass, attempt, batas waktu | PENDING_APPROVAL | Default schema tidak cukup untuk memutuskan. |
| Level modul | PENDING_FINAL_APPROVAL | Proposal baseline 48 nilai ditinjau mentor/pemilik kurikulum; angka tidak diubah dalam koreksi dokumentasi ini. |

## 8. Sumber dan batas verifikasi

Sumber lokal: PRD §§6.2, 9.5, 9.8, 9.9, 9.10, 9.12, 10, 15–17; migrations 0001–0008; seed 0007; [inventaris skill](CAREER_PATH_SKILL_INVENTORY.md), [pemetaan skill-modul](SKILL_MODULE_MAPPING.md), serta tiga kurikulum Phase 2 di atas. Dokumen REV/ATR yang dirujuk PRD tidak ditemukan sebagai file aktual di direktori yang diperiksa sehingga sumber aslinya belum diverifikasi langsung.

Verifikasi schema read-only: npm.cmd --prefix bakatkita-db run db:verify berhasil pada MySQL 8.4.3 / bakatkita_dev: 53 tabel, 90 FK (34 komposit), 64 unique (16 generated), 12 CHECK; “Skema sesuai kontrak.” Verifikasi tidak mengubah database. Audit Phase 2 menyatakan belum ada class/module/material/quiz/project aktual; spesifikasi ini tidak menyatakan konten siap publish.

