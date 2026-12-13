# Audit Implementasi Kurikulum E-Learning

Tanggal pemeriksaan: 2026-11-20  
Lingkup: pemetaan katalog dan audit read-only repository, API, dan MySQL untuk pilot HTML & CSS Fundamentals. Tidak ada perubahan schema, seed, enrollment, API, atau konten belajar yang dilakukan.

## 1. Ringkasan

- Katalog frontend memiliki 10 nama program yang sama dengan brief. Katalog ini berada di `lib/elearning/course-catalog.js`; katalog bukan record kurikulum database.
- Database `bakatkita_dev` berjalan pada MySQL 8.4.3. Terdapat 3 Career Path dan 16 relasi `path_skills`.
- Belum ada kelas, module, material, quiz, project, roadmap, atau module progress. Tidak ada konten aktual yang dapat diterbitkan atau dipakai untuk menguji Learning Module.
- Program 01 pada brief menyediakan judul 5 module dan 25 lesson, tetapi tidak menyediakan Lesson Content Specification lengkap yang dirujuk oleh brief. Lesson title hanya cukup untuk pemetaan draft, bukan untuk materi, quiz, evaluation criteria, resources, atau publikasi.
- Struktur module/lesson Program 02–10 tidak ditemukan di brief maupun dokumen kurikulum proyek. Dokumen Phase 2 proyek memetakan 48 module (16 per Career Path), sehingga bertentangan dengan target baru 50 module (5 per program). Dokumen tersebut berstatus rancangan dan tidak dipakai sebagai pengganti spesifikasi program.
- Schema/API saat ini tidak dapat mengikat enrollment ke satu dari beberapa program di Career Path yang sama, serta belum memiliki entitas lesson/progres lesson. Implementasi penuh memerlukan desain perubahan schema dan kontrak API; tidak ada migration yang dibuat atau dijalankan.

## 2. Mapping Program

Semua nama program di kolom “Program” tercantum pada katalog frontend. Penempatan Career Path mengikuti katalog tersebut. Target 5 module dan 25 lesson per program berasal dari brief; target bukan hitungan data terbit.

| # | Program | Career Path | Target module/lesson | Struktur yang ditemukan |
|---:|---|---|---:|---|
| 1 | HTML & CSS Fundamentals | Web Developer | 5 / 25 | Brief memberi judul 5 module dan 25 lesson. Rincian konten lengkap yang disebut sebagai sumber belum tersedia. |
| 2 | JavaScript Programming | Web Developer | 5 / 25 | Nama ada di katalog; module, lesson, dan konten belum ditemukan. |
| 3 | React.js Development | Web Developer | 5 / 25 | Nama ada di katalog; module, lesson, dan konten belum ditemukan. |
| 4 | Backend & Web Development | Web Developer | 5 / 25 | Nama ada di katalog; module, lesson, dan konten belum ditemukan. |
| 5 | UI/UX Design Fundamentals | UI/UX Designer | 5 / 25 | Nama ada di katalog; module, lesson, dan konten belum ditemukan. |
| 6 | Figma & Prototyping | UI/UX Designer | 5 / 25 | Nama ada di katalog; module, lesson, dan konten belum ditemukan. |
| 7 | Design System & Usability Testing | UI/UX Designer | 5 / 25 | Nama ada di katalog; module, lesson, dan konten belum ditemukan. |
| 8 | Excel & Spreadsheet for Data Analysis | Data Analyst | 5 / 25 | Nama ada di katalog; module, lesson, dan konten belum ditemukan. |
| 9 | SQL for Data Analytics | Data Analyst | 5 / 25 | Nama ada di katalog; module, lesson, dan konten belum ditemukan. |
| 10 | Data Visualization with Power BI | Data Analyst | 5 / 25 | Nama ada di katalog; module, lesson, dan konten belum ditemukan. |
| **Total** | **10 program** | **3 Career Path** | **50 / 250** | **Target brief, belum ada sebagai record database.** |

Judul Program 01 serta urutan module dan lesson yang tercantum pada brief dipertahankan sebagai rujukan. Detail seperti tujuan belajar, overview, core material, contoh, praktik, resources, knowledge check, kriteria evaluasi, dan durasi tidak ditambahkan karena spesifikasi sumbernya tidak ditemukan.

## 3. Audit database aktual

Pemeriksaan dilakukan dengan `SELECT COUNT(*)` dan `INFORMATION_SCHEMA` terhadap MySQL yang dikonfigurasi proyek. Tidak ada statement tulis.

| Tabel | Jumlah record |
|---|---:|
| `career_paths` | 3 |
| `path_skills` | 16 |
| `classes` | 0 |
| `modules` | 0 |
| `materials` | 0 |
| `quizzes` / `quiz_questions` / `quiz_question_options` | 0 / 0 / 0 |
| `projects` | 0 |
| `roadmaps` / `roadmap_items` | 0 / 0 |
| `module_progress` | 0 |
| `skill_prerequisites` | 0 |

Struktur yang relevan:

- `classes` memiliki satu `career_path_id` dan indeks unik generated `uqg_classes_1` yang membatasi satu kelas berstatus `PUBLISHED` per Career Path. Target brief menempatkan 4, 3, dan 3 program pada tiga path tersebut.
- `modules` memiliki satu `primary_skill_id`. Indeks unik `uqg_modules_1` mencegah lebih dari satu module aktif pada kelas yang sama menggunakan primary skill yang sama.
- `materials` terhubung langsung ke module dan hanya memiliki tipe `TEXT`, `VIDEO_LINK`, atau `FILE`, dengan `content_text` dan `external_url`. Tidak ada tabel `lessons` atau field terstruktur untuk seluruh bagian lesson pada brief.
- `quizzes` memiliki relasi satu-ke-satu dengan module. `projects` juga memiliki relasi satu-ke-satu dengan module.
- `module_progress` melacak status module per enrollment, bukan progres lesson.

## 4. API dan aturan akses yang ditemukan

- `POST /api/enrollments` menerima `careerPathId`, bukan program/course ID. Handler memeriksa assessment untuk semua skill Career Path, mencari kelas `PUBLISHED` berdasarkan Career Path, dan membatasi peserta pada satu enrollment aktif. Eligibility dan lifecycle tersebut tidak diubah.
- Karena kelas dipilih berdasarkan Career Path, katalog 10 program tidak dapat menentukan kelas/program tertentu melalui endpoint ini. Mengirim peserta ke endpoint yang sama untuk tiap program berisiko mengarahkan semuanya ke kelas path yang sama.
- `GET /api/roadmap` hanya membaca enrollment peserta yang sedang login, lalu mengembalikan module beserta materi. Query enrollment di-scope menggunakan `auth.user.userId`; API belum mempunyai lesson atau lesson progress.
- Akses gratis di katalog frontend tidak meniadakan pemeriksaan assessment, enrollment, dan ketersediaan kelas pada backend. Tidak ditemukan integrasi pembayaran untuk alur ini.

## 5. Perbedaan dengan dokumen kurikulum proyek

`CURRICULUM_SPECIFICATION.md` dan dokumen mapping Phase 2 mendeskripsikan baseline 48 module (16 per Career Path), bukan 10 program × 5 module. Dokumen tersebut menyatakan status rancangan/tidak siap terbit serta memuat keputusan dan nilai yang masih menunggu persetujuan. Baseline itu tidak dapat dipetakan otomatis ke daftar 50 module pada brief terbaru tanpa keputusan pemilik kurikulum.

## 6. Rekomendasi implementasi sebelum seed atau publish

1. Sediakan Lesson Content Specification lengkap Program 01 yang dirujuk brief. Setiap lesson harus mencakup bagian wajib dan sumber/resource yang boleh digunakan.
2. Sediakan judul dan urutan module/lesson yang disetujui untuk Program 02–10, atau konfirmasi bahwa hanya Program 01 yang akan dipetakan pada pilot ini.
3. Setujui model program dan enrollment yang bisa membedakan beberapa program dalam satu Career Path sambil mempertahankan pemeriksaan assessment dan lifecycle enrollment yang berlaku.
4. Rancang schema/API terpisah untuk lesson, lesson content, urutan, status publikasi, dan progres lesson. Tinjau juga batas unik class/module saat beberapa module memakai skill yang sama.
5. Setelah model dan konten disetujui, siapkan migration forward-only baru, schema contract, verifier, API tests, dan seed draft/unpublished yang idempotent. Jangan mengubah migration 0001–0008.
6. Pertahankan `app/(public)/videos/video1.mp4` hanya sebagai video sementara pengujian player. Jangan kaitkan pemutarannya dengan completion atau progres.

Rekomendasi ini bukan migration SQL dan belum diterapkan. Tidak ada konten yang ditandai published.
