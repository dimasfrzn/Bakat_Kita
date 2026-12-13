# Sprint 4H-A — Database Discovery & Legacy Data Mapping Audit

Tanggal audit: 22 November 2026  
Repository: `C:\laragon\www\bakatkita`  
Cakupan: inspeksi read-only hanya pada database development yang dikonfigurasi repository.

## 1. Executive Summary

**Database development terverifikasi:** host loopback `127.0.0.1:3306`, database `bakatkita_dev`, server MySQL `8.4.3`. Nama database dan loopback host cocok dengan environment development lokal; tidak ada koneksi ke staging/production. Tidak ada credential yang dicetak atau dicatat.

**Schema cocok dengan migration dan definisi tabel kontrak secara terperinci.** Live database berisi 54 tabel termasuk `schema_migrations`; 53 tabel aplikasi sesuai contract. Pengecekan `bakatkita-db/db/verify-schema.js` mengembalikan 0 error: 90 FK, 34 composite FK, 16 generated columns yang diperiksa, 12 CHECK, serta seluruh unique definitions contract. Column inventory hasil perbandingan migration vs `INFORMATION_SCHEMA` juga tidak menemukan selisih pada 53 tabel.

Ada inkonsistensi metadata: `schema-contract.json` menyatakan `counts.unique_keys = 48`, tetapi bagian detail mendefinisikan 64 unique keys dan verifier berhasil mencocokkan detail tersebut dengan live schema. Jadi ini bukan selisih live schema terhadap unique definitions; angka ringkasan contract yang perlu direkonsiliasi.

Migration 0001–0008 semuanya tercatat terpasang; nama dan checksum live sama dengan file migration repository. Semua tabel aplikasi menggunakan InnoDB.

Data development: 3 Career Path aktif; 0 Class, Module, Material, Enrollment, progress, Quiz, Quiz attempt, Project, Rubric, Submission, dan Review. Tidak ada kelas/enrollment historis di database development ini untuk dipetakan. Katalog statis memiliki 10 item; seluruh `pathSlug` cocok ke salah satu Career Path aktif. Program records tetap belum ada.

**Legacy mapping:** statis Program → Career Path **PARTIALLY MAPPABLE** (hubungan slug terbukti; identitas katalog belum menjadi record Program). Class/Module/Enrollment dari database development **MAPPABLE: tidak ada baris lama pada domain tersebut untuk dipindahkan**, tetapi ini hanya berlaku untuk `bakatkita_dev`; isi environment lain tidak diketahui.

**Sprint 4H-B:** perancangan migration forward-only dapat dimulai dengan baseline development ini dan tanpa backfill Class/Enrollment dari DB development. Persetujuan canonical Program/domain model tetap dibutuhkan sebelum menetapkan mapping produk dan menjalankan migration. Jangan menggeneralisasi hasil ini ke staging/production.

## 2. Database Environment Verification

| Pemeriksaan | Status | Hasil / metode |
|---|---|---|
| Target repository | VERIFIED | Membaca nama variabel dari `.env.local` tanpa menampilkan nilainya selain host/port/database; koneksi dibatasi ke host loopback dan nama tepat `bakatkita_dev`. |
| Host dan port | VERIFIED | `127.0.0.1:3306`; host loopback. |
| Database name | VERIFIED | `bakatkita_dev`; hasil `SELECT DATABASE()` cocok dengan target konfigurasi. |
| Server | VERIFIED | `SELECT VERSION()` → `8.4.3`; cocok MySQL required `8.4.3` pada schema contract. |
| Koneksi | VERIFIED | Koneksi `mysql2` berhasil ke target yang telah dibatasi. |
| Environment selain development | NOT VERIFIED | Tidak diperiksa dan tidak digunakan. Isi staging/production bisa berbeda. |
| Credential | VERIFIED aman | User/password dibaca hanya untuk koneksi; tidak dikeluarkan ke output atau laporan. |

Query/method: koneksi `mysql2` memakai parameter yang dibaca dari `.env.local`; `SELECT DATABASE(), VERSION()`. Safety guard menghentikan koneksi jika host bukan loopback atau nama database bukan `bakatkita_dev`.

## 3. Actual Schema Inventory

**VERIFIED.** `INFORMATION_SCHEMA.TABLES` menunjukkan 54 base tables pada database: 53 tabel aplikasi dan `schema_migrations`. Seluruh 54 menggunakan InnoDB. Skema mencakup domain users/files, career paths/skills, classes/modules/materials/Quiz/Project, enrollment/roadmap/progress, discovery/assessment, submission/review, certificate, dan achievement. Tidak ditemukan tabel `programs`, `curriculum_versions`, `lessons`, `lesson_resources`, `lesson_progress`, atau `lesson_reflections`.

Jumlah tabel aplikasi per schema contract: 53. Jumlah migration tercatat: 8 (`0001` sampai `0008`). Tabel `schema_migrations` menjadi tabel tambahan untuk metadata penerapan migration dan memang tidak dihitung dalam 53 tabel contract.

Bukti/metode: query `INFORMATION_SCHEMA.TABLES`, enumerasi tabel, dan pembacaan hanya kolom migration metadata yang berisi version/name/checksum.

## 4. Schema Contract Comparison

| Elemen | Status | Repository/contract | Live development | Hasil |
|---|---|---:|---:|---|
| Tabel aplikasi | VERIFIED | 53 | 53 | Sama; satu tabel `schema_migrations` dikecualikan dari contract. |
| FK | VERIFIED | 90 | 90 | Sama; verifier tanpa error. |
| Composite FK | VERIFIED | 34 | 34 | Sama. |
| Unique keys (ringkasan contract) | VERIFIED — metadata mismatch | 48 | 64 detail | `counts.unique_keys` tidak sama dengan 64 definisi unique pada detail `tables[]`; live sesuai definisi detail, bukan angka ringkasan 48. |
| Generated columns | VERIFIED | 16 | 16 | Sama; ekspresi diperiksa oleh verifier. |
| CHECK | VERIFIED | 12 | 12 | Sama; seluruh check ditemukan dan enforced. |
| Nonstandard FK | VERIFIED | 0 | 0 | Tidak ditemukan. |
| Kolom | VERIFIED | DDL 0001–0008 | dibandingkan via `INFORMATION_SCHEMA.COLUMNS` | 53 tabel; 0 kolom hilang/tambahan terhadap parser DDL migration. |
| Migration applied | VERIFIED | 0001–0008 | 0001–0008 | Semua tercatat; nama dan checksum tiap migration cocok dengan repository. |
| Schema verifier | VERIFIED | `db/verify-schema.js` | 0 contract errors | Jalankan fungsi pemeriksaan saja pada koneksi existing; read-only. |

Metode: fungsi `verify()` dari `bakatkita-db/db/verify-schema.js` membaca `INFORMATION_SCHEMA` untuk tabel, FK, indeks, generated columns, dan checks; tidak menjalankan migration. Kolom live dibandingkan dengan deklarasi CREATE TABLE di migration 0001–0008. Migration metadata dibandingkan dengan nama/checksum file lokal.

**Catatan kualitas contract:** verifier menguji daftar detail unique satu per satu dan jumlah detailnya; ia tidak memvalidasi `counts.unique_keys` terhadap jumlah detail. Rekomendasi perbaikan metadata contract harus dilakukan pada task dokumentasi/schema-contract tersendiri, bukan sebagai bagian audit read-only ini.

## 5. Career Path Data Audit

**VERIFIED.** Query `SELECT id, slug, name, is_active FROM career_paths ORDER BY id` menghasilkan:

| ID | Slug | Nama | Aktif |
|---:|---|---|---|
| 1 | `web-developer-frontend` | Web Developer (Frontend) | Ya |
| 2 | `ui-ux-designer` | UI/UX Designer | Ya |
| 3 | `data-analyst` | Data Analyst | Ya |

Tidak ada data pribadi pada hasil ini. Tiga Career Path cocok dengan path katalog statis dan target K-02.

Katalog `lib/elearning/course-catalog.js` berisi 10 entri; pemeriksaan slug menemukan seluruh `pathSlug` mengarah ke Career Path aktif:

| Katalog statis | Path slug | Status relasi |
|---|---|---|
| HTML & CSS Fundamentals | `web-developer-frontend` | VERIFIED match |
| JavaScript Programming | `web-developer-frontend` | VERIFIED match |
| React.js Development | `web-developer-frontend` | VERIFIED match |
| Backend & Web Development | `web-developer-frontend` | VERIFIED match |
| UI/UX Design Fundamentals | `ui-ux-designer` | VERIFIED match |
| Figma & Prototyping | `ui-ux-designer` | VERIFIED match |
| Design System & Usability Testing | `ui-ux-designer` | VERIFIED match |
| Excel & Spreadsheet for Data Analysis | `data-analyst` | VERIFIED match |
| SQL for Data Analytics | `data-analyst` | VERIFIED match |
| Data Visualization with Power BI | `data-analyst` | VERIFIED match |

**Dampak:** target 3 Career Paths/10 Programs terwakili sebagai 3 record DB + 10 entri JS, tetapi Program bukan record database. Slug path membuktikan klasifikasi katalog saat ini, bukan keputusan final atas identitas Program, versi, isi, atau publikasi.

## 6. Class Data Audit

**VERIFIED:** agregasi `classes LEFT JOIN career_paths`, status, dan ownership menghasilkan 0 Class pada setiap Path. Total status DRAFT, PENDING_MODERATION, PUBLISHED, REJECTED, ARCHIVED semuanya 0. Class dengan mentor assigned: 0; tanpa mentor: 0. `class_moderations`: 0 baris.

| Career Path | Class | DRAFT | Pending | Published | Rejected | Archived |
|---|---:|---:|---:|---:|---:|---:|
| Web Developer (Frontend) | 0 | 0 | 0 | 0 | 0 | 0 |
| UI/UX Designer | 0 | 0 | 0 | 0 | 0 | 0 |
| Data Analyst | 0 | 0 | 0 | 0 | 0 | 0 |
| **Total development** | **0** | **0** | **0** | **0** | **0** | **0** |

Tidak ada Class orphan atau multi-Class per Path untuk diperiksa karena tabel kosong; validitas relasi tetap dilindungi FK. Tidak ada record Class historis di development yang dapat dimapping atau dipertahankan sebagai row.

**Rekomendasi:** model baru tidak perlu melakukan backfill Class dari data lama development. Tetap pertahankan data dan relasi Class pada environment lain sampai diaudit; jangan membuat asumsi bahwa hasil kosong ini berlaku di sana.

## 7. Module and Material Data Audit

**VERIFIED:** `modules` dan `materials` kosong. Karena tidak ada Module, distribusi per Class, aktif/nonaktif, posisi, primary skill, sequence gap, serta material per module/type/file/url semuanya nol/tidak berlaku. Total Material TEXT=0, VIDEO_LINK=0, FILE=0; referensi file dan URL=0.

| Entitas | Total | Catatan |
|---|---:|---|
| Module | 0 | Tidak ada posisi atau primary skill legacy. |
| Module aktif/nonaktif | 0 / 0 | Tidak ada baris. |
| Material | 0 | Tidak ada teks, link video, file, atau URL untuk dimapping. |
| Resource/file refs | 0 | Tidak ada `file_id` yang terkait material. |

Bukti: agregasi read-only `modules JOIN classes/career_paths`, agregasi `materials.material_type`, dan jumlah `materials.file_id`/`external_url`; tidak ada URL/file identifier yang dibuka.

**Dampak:** tidak ada data konten lama di development yang harus dipindahkan; schema aktif tetap menautkan Module ke `class_id` dan `career_path_id`, sehingga desain target ownership versi memerlukan migration baru untuk struktur berikutnya.

## 8. Enrollment and Progress Data Audit

**VERIFIED:** enrollment berjumlah 0 untuk seluruh status. ACTIVE=0, COMPLETED=0, ARCHIVED=0. Tidak ada Enrollment per Class/Path. `module_progress`=0, `material_progress`=0, roadmap/roadmap items terkait domain kursus kosong akibat tidak adanya enrollment/module.

| Entitas | Total |
|---|---:|
| Enrollment | 0 |
| ACTIVE / COMPLETED / ARCHIVED enrollment | 0 / 0 / 0 |
| Module Progress | 0 |
| Material Progress | 0 |
| Roadmap / Roadmap Item | 0 / 0 |

Tidak ada `user_id`, nama, email, atau data pribadi peserta yang dipilih/dikeluarkan. FK enrollment→class dan progress→enrollment/class/module telah dibandingkan dengan contract dan terverifikasi oleh schema verifier.

**Dampak mapping:** tak ada riwayat peserta development untuk direlasikan ulang. Secara teknis, desain target tetap harus mempertahankan `enrollments.class_id`, attempt/riwayat per enrollment, dan kemampuan baca versi lama; hasil kosong tidak menghapus kewajiban kompatibilitas untuk environment yang memiliki data.

## 9. Quiz and Final Project Audit

**VERIFIED:** Quiz=0; Questions=0; Options=0; Quiz Attempts=0; Project=0; Rubric=0; Rubric Criteria=0; Submission=0; Review=0. Distribusi status attempt/submission/review kosong. Tidak ada relasi attempt ke Module Progress yang dapat diaudit pada isi data, tetapi FK-nya cocok dengan contract dan enforced di schema.

| Entitas | Total |
|---|---:|
| Quiz / question / option | 0 / 0 / 0 |
| Quiz attempt / answer | 0 / 0 |
| Project | 0 |
| Rubric / criterion | 0 / 0 |
| Submission / Review | 0 / 0 |

Schema tetap memiliki `quizzes.module_id` unique, `quiz_questions.quiz_id`, `quiz_question_options.quiz_question_id`, attempt yang mengikat Quiz ke module progress, serta Project per Module dan struktur rubric/submission/review. Angka di atas menggambarkan data development saja, bukan bahwa mekanisme existing boleh diganti.

## 10. Legacy Data Mapping Matrix

Target konseptual K-39: `CareerPath → Program → CurriculumVersion → Class`; `CurriculumVersion → Module → Lesson`; Enrollment tetap → `class_id`.

| Legacy source | Target mapping | Status | Bukti / batas |
|---|---|---|---|
| 3 `career_paths` | CareerPath | MAPPABLE | ID, slug, name, active terverifikasi; dapat dipertahankan sebagai parent. |
| 10 entri `courseCatalog` statis | Program + CareerPath | PARTIALLY MAPPABLE; NEEDS PRODUCT DECISION untuk canonical identity | Path slug seluruhnya cocok dengan DB, tetapi katalog bukan Program DB, tidak ada `program_id`, status publish, atau metadata versi. Jangan membuat records pada audit ini. |
| `classes` | Program + CurriculumVersion + class | MAPPABLE: no legacy rows | 0 Class di `bakatkita_dev`; tidak tersedia baris individual untuk mapping. Tidak menyatakan data environment lain kosong. |
| `modules` | CurriculumVersion | MAPPABLE: no legacy rows | 0 Module; skema lama Module→Class/Path. Target perubahan ownership perlu forward migration untuk konten baru. |
| `materials` | Lesson/resource atau konten Module | NOT MAPPABLE sebagai Lesson | 0 Material; tidak ada isi/metadata yang cukup untuk menetapkan bahwa material lama sama dengan Lesson. |
| `enrollments` | Enrollment→Class/version history | MAPPABLE: no legacy rows | 0 Enrollment di development. Aturan target tetap mewajibkan history lewat `class_id`. |
| Quiz/attempt | Quiz per Module/Program | NOT MAPPABLE sebagai data | 0 records; pertahankan model/fk yang ada untuk desain. |
| Project/submission/review | Final Project per Program/Module 05 | NOT MAPPABLE sebagai data | Semua 0; kebutuhan target per Program dan K-35–K-40 tetap harus dipenuhi oleh data/spec baru yang disetujui. |

Kesimpulan mapping: tidak ada class/module/enrollment lama dari development untuk dipindah. Relasi katalog Program → Career Path dapat dirujuk lewat `pathSlug`, tetapi pemetaan itu tidak menjadikan item katalog sebagai row Program dan tidak mendefinisikan CurriculumVersion.

## 11. Migration Risk Assessment

| Struktur | Kondisi live development | Risiko/ketentuan forward-only |
|---|---|---|
| `classes.published_path_key` | Tidak ada Class; unique generated berlaku per Career Path | Target K-39 perlu batas Published Class per CurriculumVersion dan versi Published per Program. Rancang constraint baru; jangan mengubah migration 0003. |
| `modules.class_id` | Tidak ada Module | Legacy schema mengikat Module ke Class; target Module milik CurriculumVersion. Perubahan affects FK dan ownership; untuk DB ini tidak ada backfill, environment lain belum diketahui. |
| `modules.career_path_id` | Tidak ada Module | Pertahankan konsistensi CareerPath/primary skill melalui relasi Program; jangan putus FK `path_skills` tanpa pengganti yang disetujui. |
| `module_progress` | 0 row | Progress target perlu mempertahankan enrollment/class/version ownership; jangan memindahkan histori di environment yang punya data. |
| `material_progress` | 0 row | Legacy material progress tidak dapat dianggap Lesson completion. K-12 criteria baru harus server-verifiable. |
| `enrollments.class_id` | 0 row | Tetap dipertahankan sebagai enrollment anchor menurut K-39; idempotency, ACTIVE global, assessment prerequisite, attempt/history K-06/K-07 tetap dijaga. |
| Quiz & attempts | 0 rows | FK attempt/module_progress/quiz sudah kuat; verifikasi scoring/attempt sebelum perubahan, jangan mencampur Program. |
| Project/submissions/reviews | 0 rows | Tidak ada data untuk mapping; target Final Project dan K-35–K-40 butuh data baru sesuai keputusan dan FK histori. |
| Dashboard/roadmap queries | Belum diaudit ulang pada DB task ini | Kode lama memakai Path/Class/Module dan perlu inventory impact sebelum rollout; K-16 Program roadmap mengikuti `modules.position`. |

Tidak ada DDL executable dalam laporan. Semua migration 0001–0008 immutable. Risiko terbesar lintas environment adalah perbedaan data yang belum diperiksa, bukan data `bakatkita_dev` yang saat ini kosong.

## 12. Data Preservation Requirements

1. Pertahankan tiga row Career Path dan relasi skill-nya; data ini sudah ada dan menjadi induk target.
2. Pertahankan `enrollments.class_id` sebagai historical anchor untuk semua versi lama/baru sesuai K-39; development kosong bukan alasan untuk menghapus kolom atau mendesain riwayat tanpa class.
3. Jangan menyamakan `materials` dengan Lesson; representasi target Lesson/resource harus disetujui terpisah.
4. Pertahankan FK dan unique guard Quiz, attempts, Project, rubric, submission, review. Jangan mengubah mekanisme tanpa analisis dampak.
5. Audit staging/production dan backup sebelum migration deployment; data environment tersebut belum diverifikasi.
6. Jaga migration 0001–0008 tidak berubah; desain baru hanya migration forward-only.

## 13. Recommended Migration Strategy

1. **Tetapkan domain canonical:** setujui identitas/slug 10 Program, relasi ke 3 Path, metadata minimum, dan aturan versi; gunakan katalog sekarang sebagai bukti input, bukan otomatis sebagai data authority.
2. **Siapkan schema target forward-only:** rancang Program, CurriculumVersion, pasangan Class-version, ownership Module-version dan Lesson; constraints harus mengikuti K-01/K-32/K-34/K-39 serta K-41. Jangan mengubah migration lama.
3. **Rencanakan transisi per environment:** untuk development, tidak ada Class/Module/Enrollment legacy yang butuh backfill. Sebelum deployment lain, inventaris data dan buat mapping berbasis bukti atau hentikan migration pada records yang ambiguous.
4. **Pertahankan Enrollment & progress history:** jaga `class_id` serta enrollment/quiz/project histories; migrasikan hanya dengan transaksi/constraint yang sesuai setelah dry-run pada salinan environment target.
5. **Seed hanya setelah disetujui:** tidak ada Program records dibuat pada Sprint 4H-A; konten hanya dari sumber yang disetujui dan label demo sesuai keputusan produk.
6. **Validasi read-only dan automated di sprint berikutnya:** bandingkan `INFORMATION_SCHEMA`, migration checksums, FK/unique/CHECK dan counts sebelum/sesudah; validasi tidak boleh mengungkap PII.

## 14. Blockers and Product Decisions

- **BLOCKED untuk canonical Program mapping:** semua sepuluh katalog match ke Career Path, tetapi belum ada keputusan authoritative yang menyatakan katalog frontend sebagai daftar identity/metadata Program final. K-02 menentukan jumlah dan distribusi, bukan seluruh spesifikasi Program.
- **BLOCKED untuk backfill lintas environment:** hanya `bakatkita_dev` diperiksa; tidak ada bukti data staging/production.
- **BLOCKED untuk migrasi Lesson publish-ready:** database kosong untuk content legacy; sumber/required classification/completion criteria tiap Lesson masih memerlukan keputusan sesuai K-41.
- **VERIFIED contract metadata discrepancy:** ringkasan unique count 48 tidak sama dengan 64 detailed unique definitions. Tidak memblokir schema live berdasarkan verifier, tetapi sebaiknya direkonsiliasi sebelum menjadikan angka ringkasan sebagai acceptance criteria.
- **NOT VERIFIED** apakah konfigurasi Laragon lain atau schema lain menyimpan data berbeda; audit tidak mencoba database lain.

## 15. Final Readiness Assessment

**Database development berhasil diverifikasi.** Skema actual sesuai 53 tabel contract dan seluruh migration 0001–0008 terpasang dengan checksum yang sama. Tidak ada Class atau riwayat e-learning/enrollment yang perlu dipetakan dalam `bakatkita_dev`; ketiga Career Path aktif tersedia dan sepuluh katalog statis memiliki `pathSlug` yang valid.

**Sprint 4H-B dapat dimulai sebagai desain** dengan fakta bahwa database development tidak membutuhkan backfill legacy Class/Module/Enrollment. Sebelum membuat/menjalankan migration, canonical Program mapping harus diputuskan dan environment selain development harus diaudit. Risiko terbesar adalah menggeneralisasi database lokal yang kosong ke environment lain serta mengasumsikan item katalog sudah merupakan Program domain yang disetujui.

Status: schema match **VERIFIED**; migration match **VERIFIED**; data development aggregates **VERIFIED**; legacy data mapping katalog **PARTIALLY MAPPABLE**; cross-environment mapping **NOT VERIFIED**; deployment readiness **BLOCKED** sampai data environment target diverifikasi.

### Query/metode yang digunakan

Semua operasi database adalah read-only `SELECT` terhadap target yang sudah dipastikan:

- `SELECT DATABASE(), VERSION()`.
- `INFORMATION_SCHEMA.TABLES`, `COLUMNS`, `KEY_COLUMN_USAGE`, `STATISTICS`, dan `TABLE_CONSTRAINTS` melalui schema verifier.
- SELECT migration `version/name/checksum` dari `schema_migrations`.
- Agregasi COUNT/GROUP BY untuk Career Path, Class/status/moderation, Module/material/type, Enrollment/status, progress, Quiz/questions/options/attempts, Project/rubric/criteria/submission/review.
- Katalog statis dibaca dari `lib/elearning/course-catalog.js`; slug dibandingkan dengan Career Path dari database.

Tidak ada nama/email/password peserta, nama file private, credential, atau URL eksternal yang ditampilkan. Tidak ada INSERT/UPDATE/DELETE/DDL, migration, seeding, test, atau source edit. Satu-satunya file yang dibuat oleh task ini adalah laporan baru ini.
