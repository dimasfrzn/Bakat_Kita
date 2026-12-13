# Decision Log Kurikulum E-Learning BakatKita

**Tanggal:** 2026-11-22
**Status:** keputusan kebijakan produk final untuk fase desain. Belum ada implementasi, migration, perubahan API, seed, atau konfigurasi yang dijalankan.
**Sumber:** keputusan pemilik proyek K-01–K-42; `API_DESIGN_PROPOSAL.md`, `DATABASE_DESIGN_PROPOSAL.md`, `PROGRAM_01_HTML_CSS_CURRICULUM.md`, laporan audit read-only Tahap 5 (MySQL 8.4.3, `bakatkita_dev`).
**Catatan audit:** semua tabel e-learning di database development berisi 0 baris. Audit membuktikan definisi schema dan kode, bukan perilaku dengan data transaksi.

Dokumen ini adalah sumber kebenaran keputusan. Jika proposal lain bertentangan, dokumen ini yang berlaku sampai proposal direvisi.

## A. Keputusan final

### Kurikulum dan versi

| ID | Keputusan | Aturan final |
|---|---|---|
| K-01 | Versioning | Versi kurikulum PUBLISHED immutable. Koreksi terbit sebagai versi baru. Class menunjuk satu versi. |
| K-02 | Target kurikulum | Baseline perencanaan kurikulum final: 3 Career Paths, 10 Programs, 50 Modules, 250 Lessons, dan 10 Final Projects. Setiap Program ditargetkan memiliki 5 Modules. Katalog membagi Program menjadi Web Developer (Frontend; label katalog “Web Developer”) 4, UI/UX Designer 3, dan Data Analyst 3; dengan target 5 Modules per Program, distribusi Modules adalah 20, 15, dan 15. Target historis Phase 2 sebesar 48 Modules (16 per Career Path) telah digantikan oleh keputusan ini; dokumen historis tetap dipertahankan sebagai rekam sumber. Angka target adalah baseline perencanaan, bukan constraint database, konstanta aplikasi, syarat jumlah minimum/maksimum publikasi, atau bukti bahwa konten telah tersedia. |
| K-03 | Pilot | Cakupan pilot: Program 01 (HTML & CSS Fundamentals, 5 module, 25 lesson). Program 02–10 tidak dibuat sebelum outline tersedia. |
| K-04 | Urutan kurikulum | Urutan Module dan Lesson pada kurikulum Program bersifat linear dan mengikuti `position`; urutan tidak bercabang dan tidak disusun ulang oleh Skill Gap. Aturan akses/unlock untuk enrollment dijelaskan pada K-14 dan K-16. K-04 bukan keputusan tentang publication validation. |
| K-32 | Satu versi PUBLISHED per Program | Pada satu waktu hanya boleh ada satu `curriculum_version` berstatus PUBLISHED untuk setiap Program. Menerbitkan versi baru mengubah versi PUBLISHED sebelumnya menjadi ARCHIVED dalam transaksi yang sama (arsipkan yang lama lebih dulu, baru terbitkan yang baru, karena unique dicek per statement). Jika transaksi gagal, versi lama tetap PUBLISHED dan versi baru tidak terbit. Konten versi lama tetap immutable dan tetap dapat dibaca peserta yang sudah punya enrollment terkait (K-10, K-30), tetapi tidak dapat dipakai untuk enrollment baru. Enrollment baru dan re-enroll hanya memakai versi PUBLISHED terbaru, dan mensyaratkan **versi dan class** sama-sama PUBLISHED. Constraint database menjamin paling banyak satu versi PUBLISHED per Program (generated unique key atau ekuivalen yang teruji di MySQL 8.4). Unique class PUBLISHED per versi dan unique versi PUBLISHED per Program memiliki fungsi berbeda dan saling melengkapi. |

### Enrollment

| ID | Keputusan | Aturan final |
|---|---|---|
| K-05 | Enrollment ACTIVE | Maksimal satu enrollment ACTIVE global per peserta (`active_user_key` dipertahankan). |
| K-06 | Re-enroll | Boleh setelah enrollment sebelumnya COMPLETED atau ARCHIVED. Unique `(user_id, class_id)` diganti `(user_id, class_id, attempt_no)`. `attempt_no` menggunakan `INT UNSIGNED NOT NULL` dan wajib positif (`CHECK attempt_no > 0` pada target MySQL 8.4.3). `attempt_no` dihitung server: transaksi, `SELECT ... FOR UPDATE` pada baris user, hitung nomor berikutnya, insert, unique sebagai pengaman terakhir. Bukan `MAX+1` tanpa lock. Konflik duplicate ditangani sebagai 409 terkontrol; kegagalan alokasi atau overflow membatalkan transaksi tanpa wraparound/partial state. Backfill hanya deterministik setelah pemeriksaan data dan mapping. Re-enroll ke versi PUBLISHED terbaru; assessment tetap prasyarat. Progres, roadmap, dan refleksi mulai kosong; data lama tetap read-only. Keputusan tipe K-06 ini terpisah dari K-42 yang tetap memakai `BIGINT UNSIGNED` untuk attempt Final Project. |
| K-07 | Idempotency `POST /api/enrollments` | Dua kondisi dibedakan. (A) Peserta sudah punya enrollment ACTIVE untuk Program/class yang diminta: kembalikan enrollment itu (`existing: true`). (B) Peserta punya enrollment ACTIVE pada Program berbeda: kembalikan 409 `ACTIVE_ENROLLMENT_EXISTS`, jangan membuat enrollment kedua, dan jangan mengembalikan enrollment Program lain seolah-olah pilihan baru berhasil. Request tidak dianggap idempotent hanya karena `user_id` sama. Enrollment COMPLETED atau ARCHIVED tidak dikembalikan; server membuat enrollment baru (K-06). |
| K-08 | Input enrollment | `programId` (positive integer). Slug hanya untuk URL katalog. `careerPathId` lama tetap didukung hanya bila path punya tepat satu Program/class PUBLISHED; selain itu 409 `PROGRAM_SELECTION_REQUIRED`. Dukungan lama dihapus setelah UI mengirim `programId`. |
| K-09 | Archive enrollment | ARCHIVED final, tidak ada reaktivasi, tidak ada progres yang dihapus. Peserta boleh mengarsipkan enrollment sendiri (dengan konfirmasi); Admin dan peserta wajib memberi alasan. Kolom baru di `enrollments`: `archived_at`, `archived_by` (FK ke `users`), `archive_reason VARCHAR(500)`. Keputusan Project Owner (Sprint 5B-C, 2026-11-22): reason di-trim sebelum disimpan, wajib 1–500 karakter setelah trimming, dan kosong/whitespace-only ditolak untuk Admin maupun participant self-archive. Batas ini menutup ketentuan teknis yang sebelumnya masih terbuka; tidak menambah kategori reason. CHECK: status ARCHIVED berarti ketiganya terisi; selain itu ketiganya NULL. Perubahan status dan seluruh metadata dilakukan dalam satu transaksi. `status_history` boleh diisi tetapi bukan sumber kebenaran archive. Pengarsipan class atau versi tidak mengubah enrollment otomatis. |
| K-10 | Akses setelah selesai | Enrollment COMPLETED dan ARCHIVED boleh membaca seluruh materi tanpa batas urutan; tidak boleh mengubah progres, refleksi, quiz, atau submission. Akses baca mengikuti enrollment dan status versi (PUBLISHED atau ARCHIVED, bukan DRAFT), bukan status class. Enrollment ACTIVE tetap dapat diselesaikan walau class atau versi diarsipkan. |
| K-11 | Skill Gap | Bukti module COMPLETED dari semua enrollment peserta pada Career Path yang sama dihitung. Re-enroll tidak menurunkan level. Selesainya module boleh menggerakkan hasil `GET /api/skill-gaps`; regression test wajib. `is_mastered` tidak diisi otomatis. |

### Lesson, module, dan roadmap

| ID | Keputusan | Aturan final |
|---|---|---|
| K-12 | Lesson completion | Kriteria ditentukan per lesson menurut jenis kontennya, tertulis di Lesson Content Specification, divalidasi server. Tidak ada penanda manual, persen tonton, atau status dari client. Sampai kriteria disetujui, API progres hanya menerima `START`. |
| K-13 | Refleksi | Satu refleksi per `(enrollment, lesson)`, tanpa skor, dapat diisi setelah lesson di-`START`, dapat diedit berkali-kali selama ACTIVE, jawaban terbaru adalah jawaban aktif. Teks biasa, tidak dirender sebagai HTML. Batas panjang divalidasi setelah trim; **nilai awal 20 sampai 2.000 karakter** dibaca dari konfigurasi, bukan hardcode (lihat bagian B). Tanpa tabel riwayat revisi untuk pilot (`created_at`, `updated_at` saja). Read-only pada COMPLETED dan ARCHIVED. Edit tidak membatalkan lesson yang sudah COMPLETED; saat COMPLETE server hanya memeriksa ada jawaban valid. Hanya pemilik enrollment yang boleh membaca; akses mentor ditunda. |
| K-14 | Urutan lesson | Pada enrollment ACTIVE wajib berurutan: lesson N terbuka setelah N-1 COMPLETED. Status terkunci dihitung server setiap request (tanpa kolom `is_locked`). `START` pada lesson terkunci memberi 409; response lesson terkunci hanya judul dan state, tanpa konten dan resource. Lesson COMPLETED boleh dibuka ulang selama ACTIVE. |
| K-15 | Module completion | Module COMPLETED jika semua lesson COMPLETED dan semua evaluasi pembelajaran wajib terpenuhi. Status module diturunkan server dalam transaksi yang sama dengan penyelesaian lesson terakhir atau, untuk Module 05, setelah persetujuan Final Project bila menjadi syarat completion; tidak ada endpoint client untuk menandainya. Review Final Project terjadi pasca-submission dan bukan prasyarat hak submission pada K-35. Daftar lesson mengikuti versi enrollment. Satu fungsi server menjadi satu-satunya penentu. |
| K-16 | Urutan roadmap dan unlock | Untuk enrollment berbasis Program, `roadmap_items.position` disalin dari `modules.position`, tanpa reorder berdasarkan priority Skill Gap. Module N+1 terbuka setelah module N COMPLETED. `orderModulesByPrerequisite` tetap dipakai untuk jalur enrollment lama dan roadmap lama tidak diubah. Test wajib memastikan posisi roadmap Program sama dengan `modules.position`. |
| K-17 | Knowledge check dan quiz | Knowledge check lesson adalah refleksi tanpa skor. Quiz berskor tetap di level module memakai tabel `quizzes` existing. |

### Quiz module

| Aspek | Aturan final |
|---|---|
| Retake | Tidak terbatas, tanpa cooldown. |
| Attempt aktif | Maksimal satu per `(enrollment, quiz)` (dijaga `open_key`), bisa resume. |
| Soal | Diacak setiap attempt; jumlah mengikuti `questions_per_attempt`. Urutan disimpan per attempt. |
| Kelulusan | Memakai hasil terbaik dari attempt milik enrollment dan quiz yang benar. Attempt baru tidak menghapus hasil terbaik. Setelah lulus, status module tidak turun. |
| Pembahasan | Setelah gagal: tampilkan soal salah dan penjelasan, tanpa opsi benar. Setelah lulus: semua pembahasan dan opsi benar terbuka. |
| Keamanan | Penilaian di server. Kunci jawaban (`is_correct`, `correct_key`) tidak dikirim dari API lesson maupun serializer peserta. Skill Assessment (cooldown, 429, 8 soal) tidak berubah. |

**K-31 — Pengungkapan jawaban benar (quiz module):**

1. Selama hasil terbaik peserta belum memenuhi passing score, tidak ada respons yang berisi `is_correct`, `correct_key`, atau opsi yang ditandai benar. Itu berlaku untuk respons attempt, hasil attempt gagal, error, log, dan metadata yang sampai ke frontend.
2. Penjelasan yang ditampilkan setelah gagal tidak boleh menyebut atau menyiratkan opsi benar secara eksplisit; penjelasan yang membocorkannya baru terbuka setelah lulus.
3. Setelah hasil terbaik memenuhi passing score, endpoint hasil/pembahasan boleh mengirim jawaban benar dan penjelasan lengkap. Server memverifikasi enrollment dan hasil terbaik pada tiap request; status lulus tidak dipercaya dari client.
4. Data jawaban benar tidak pernah dimasukkan ke respons lesson.
5. Ini tidak mengubah kebijakan retake; hanya mempertegas batas pengungkapan.

### Final Project (Module 05)

| ID | Aturan final |
|---|---|
| K-18 | Project berada pada Module 05, memakai `projects`, rubrik, dan `project_progress` existing. |
| K-19 | Kelulusan: struktur penilaian memakai total skor dan minimum tiap kriteria wajib. **Usulan awal 70/100 berstatus SUPERSEDED oleh K-36; bukan nilai aktif dan tidak menunggu konfirmasi.** Nilai aktif disimpan di data project, bukan hardcode; perubahan lewat versi kurikulum baru. Penilaian otomatis (validator HTML/CSS) hanya masukan bagi penilai, bukan penentu lulus. Mekanisme criterion mengikuti K-37. |
| K-20 | Submission tanpa batas jumlah dan tanpa tenggat. `project_progress.max_attempts` menjadi nullable (`NULL` = tanpa batas), default 4 dihapus, CHECK hanya berlaku bila nilainya ada. `REVISION_LIMIT` tetap di enum tetapi tidak dipakai. Migration baru; migration lama tidak diedit. |
| K-21 | Satu submission terbuka per enrollment dan project (dijaga `open_progress_key`). Setiap submission baris baru; riwayat dan feedback tersimpan. Nomor `attempt_no` dialokasikan server dengan `FOR UPDATE` pada `project_progress`, increment `current_attempt_no`, insert dalam transaksi yang sama; unique `(project_progress_id, attempt_no)` sebagai pengaman terakhir. Setelah APPROVED, submission baru dilarang. |
| K-22 | Pemetaan status (nama schema dipertahankan): `submissions` = SUBMITTED / IN_REVIEW / REVIEWED; `project_progress` = SUBMITTED / IN_REVIEW / REVISION_REQUESTED / APPROVED; `reviews.verdict` = APPROVED / REVISION. "PASSED" adalah istilah tampilan untuk project APPROVED; "UNDER_REVIEW" untuk IN_REVIEW; `submission_no` adalah `attempt_no`. |
| K-23 | Transisi: submission dibuat → submission SUBMITTED, project SUBMITTED. Review dimulai → IN_REVIEW. Review FINAL verdict REVISION → submission REVIEWED, project REVISION_REQUESTED; submission baru mengembalikan project ke SUBMITTED. Verdict APPROVED → submission REVIEWED, project APPROVED, lalu pengecekan module completion. Semua dalam satu transaksi. Submission REVIEWED tidak kembali aktif. Feedback wajib pada REVISION. REVISION tidak menghapus atau mereset lesson progress maupun evaluasi pembelajaran yang sudah selesai; peserta dapat mengirim submission berikutnya tanpa mengulang kewajiban tersebut. |
| K-24 | Penilai: mentor pada `review_assignments`, default mentor pemilik class. **Admin tidak pernah menilai**; admin hanya menugaskan ulang ke mentor lain. Mentor pemilik class boleh menilai project peserta (independensi hanya berlaku pada moderasi konten). Jika mentor tidak tersedia, submission menunggu dan tampil overdue; tidak ada admin sebagai penilai dan tidak perlu mentor profile untuk admin. Reassignment: dalam satu transaksi, assignment lama ditutup lalu assignment baru dibuat, sehingga hanya ada satu assignment aktif per submission (`uqg_review_assignments_1`; cara schema mendefinisikan "aktif" diverifikasi saat desain). Reassignment tidak mengubah status submission atau project: submission yang sudah IN_REVIEW tetap IN_REVIEW dan tidak kembali ke SUBMITTED. Review DRAFT milik penilai lama menjadi SUPERSEDED. `SUPERSEDED` adalah nilai status review (`reviews.status`: DRAFT / FINAL / SUPERSEDED, dengan `superseded_at`), terpisah dari `reviews.verdict` (APPROVED / REVISION); jangan dimasukkan ke `verdict`. Review FINAL tidak pernah menjadi SUPERSEDED dalam alur ini (submission REVIEWED tidak dapat di-reassign); desain wajib memeriksa apakah schema menjaganya dengan CHECK atau cukup oleh service. Submission yang sudah REVIEWED tidak dapat di-reassign. Penilai baru harus mentor yang valid pada `mentor_profiles`, dan identitas admin pelaku diambil dari sesi. |
| K-25 | SLA respons penilai. **Aturan perhitungan final; target durasi 5 hari kerja adalah nilai awal yang menunggu konfirmasi pemilik produk** (bagian B) dan dibaca dari konfigurasi. Hari kerja: Senin sampai Jumat WIB, tanpa kalender libur, tanpa scheduler. Diukur dari umur submission yang masih SUBMITTED, dihitung saat data dibaca; berhenti saat IN_REVIEW. Tanggal pengiriman ditentukan dengan mengonversi `submitted_at` (UTC) ke tanggal lokal `Asia/Jakarta`. Hari pengiriman tidak dihitung. Jika target adalah N hari kerja (nilai awal N = 5), overdue mulai pukul 00:00 WIB pada hari kerja ke-(N+1) setelah tanggal pengiriman; dengan N = 5 itu hari kerja ke-6. Jam pengiriman tidak berpengaruh; pengiriman Sabtu atau Minggu mulai terhitung Senin. Contoh N = 5: dikirim Jumat, Sabtu, atau Minggu, hari kerja ke-1 adalah Senin, ke-5 adalah Jumat, overdue mulai Senin berikutnya pukul 00:00 WIB. Tanpa auto-lulus, penalti, atau perubahan hak peserta. Tidak ada tenggat setelah IN_REVIEW. Regression test wajib: pengiriman Jumat, Sabtu, Minggu, batas 00:00 WIB hari kerja ke-(N+1), perubahan nilai N lewat konfigurasi, dan pengiriman pada malam UTC yang jatuh di hari berikutnya menurut WIB. `review_assignments.due_at` **bukan sumber kebenaran SLA**; overdue dihitung dinamis dari `submitted_at` dan konfigurasi N, dan `due_at` tidak dipakai untuk menentukan overdue. |
| K-26 | Timezone: perhitungan SLA memakai `Asia/Jakarta` eksplisit. Setting timezone MySQL global tidak diubah. Tabel baru menyimpan UTC secara konsisten. Service baru mengisi timestamp **eksplisit** dengan `UTC_TIMESTAMP()`, tidak mengandalkan default `CURRENT_TIMESTAMP` (mengikuti timezone server UTC+7). Konsistensi berlaku untuk seluruh alur, bukan hanya penulisan: (1) insert memakai UTC; (2) pembacaan tidak boleh menafsirkan nilai `DATETIME` UTC sebagai waktu lokal WIB atau waktu proses Node. Karena pool tidak menetapkan timezone dan driver dapat mengonversi `DATETIME` ke objek `Date` menurut zona lokal, pembacaan kolom ini memakai helper eksplisit (misalnya membaca sebagai string lalu menafsirkan sebagai UTC), **tanpa mengubah setting pool global** yang dipakai kode existing; (3) perhitungan SLA mengonversi ke `Asia/Jakarta`; (4) response API menyertakan representasi zona yang jelas (ISO 8601 dengan `Z` atau offset). Helper pembacaan UTC hanya dipakai untuk kolom yang ditulis dengan konvensi UTC; test wajib membuktikan helper tidak mengubah perilaku pembacaan kolom `DATETIME` existing yang memakai konvensi lama, dan tidak mengubah perilaku driver secara global. Inkonsistensi `UTC_TIMESTAMP()` vs `CURRENT_TIMESTAMP` dicatat sebagai technical debt. |

### Moderasi dan publikasi

| ID | Aturan final |
|---|---|
| K-27 | Mentor wajib sebelum publish (`classes.owner_mentor_id` NOT NULL, tidak ada mentor fiktif). Class tanpa mentor tetap DRAFT. |
| K-28 | Alur: author (mentor) membuat draft → mentor reviewer independen merekomendasikan → admin/moderator approver memberi persetujuan akhir. Author, reviewer, dan approver harus berbeda `user_id`, diverifikasi server dari sesi, bukan request body. Author dan reviewer wajib mentor, approver wajib admin. Jika tidak ada mentor reviewer independen, tahap rekomendasi dilewati dan dicatat; admin melakukan review penuh dan tidak boleh menjadi author. Penolakan wajib alasan. |
| K-29 | Desain tabel: author disimpan; rekomendasi mentor dan persetujuan admin disimpan sebagai tahap terpisah (actor ID, waktu, keputusan, catatan, alasan penolakan). `class_moderations` existing hanya satu tahap (`reviewed_by`) dan `classes` tidak punya author, sehingga perlu desain baru. |
| K-30 | Hanya lesson dan resource berstatus PUBLISHED yang dikembalikan ke peserta, dan hanya dari versi kurikulum berstatus PUBLISHED atau ARCHIVED. Versi DRAFT tidak pernah dapat diakses peserta. Versi ARCHIVED tetap dapat dibaca oleh peserta yang memiliki enrollment terkait (selaras dengan K-10), tetapi tidak dapat dipakai untuk enrollment baru. Status class atau versi tidak menghapus hak akses historis peserta. URL eksternal dan file divalidasi server. Takedown konten (lisensi atau hukum) adalah mekanisme terpisah di luar pilot; bila kelak diterapkan, itulah satu-satunya pengecualian akses historis. |

## B. Nilai awal yang menunggu konfirmasi

| Nilai | Status |
|---|---|
Struktur aturan untuk nilai konfigurasi yang tersisa adalah final (K-13, K-25); hanya nilai awal di bawah yang menunggu konfirmasi. Passing score Final Project 75/100 telah diputuskan pada K-36 dan tidak lagi menunggu konfirmasi. Semua nilai konfigurasi dibaca dari konfigurasi atau data, tidak ditulis permanen di kode.

| Nilai | Status |
|---|---|
| Passing score project 70/100 | Nilai awal historis yang **digantikan K-36**; bukan nilai aktif dan tidak menunggu konfirmasi. |
| Target SLA 5 hari kerja | Nilai awal; konfirmasi pemilik produk. Aturan perhitungannya sudah final. |
| Batas refleksi 20–2.000 karakter | Nilai awal; konfirmasi sebelum implementasi. Dibaca dari konfigurasi. |
| Passing score dan jumlah soal quiz module | Mengikuti konfigurasi schema (`pass_percent`, `questions_per_attempt`) sampai SME menetapkan. |

## C. Perubahan schema yang dibutuhkan (migration baru, forward-only)

1. `programs`, `curriculum_versions`, `classes.curriculum_version_id` dengan composite FK ke path; ganti unique PUBLISHED per path (`published_path_key`) menjadi unique class PUBLISHED per versi; tambahkan unique versi PUBLISHED per Program pada `curriculum_versions` (K-32). Nama fisik `programs` dikonfirmasi pemilik proyek pada 2026-11-22; catatan perubahan ada di Bagian J.
2. `modules`: ganti `active_skill_key` menjadi unique aktif `(curriculum_version_id, position)`; pertahankan `primary_skill_id` dan relasi ke `path_skills` melalui Career Path versi.
3. `lessons`, `lesson_resources`, `lesson_progress`, and `lesson_reflections` must preserve version ownership: Modules belong to `curriculum_versions`, lessons belong to Modules, and participants remain enrolled through `class_id`. Target child progress/roadmap records bind `(enrollment_id,class_id)` to `enrollments`, `(class_id,curriculum_version_id)` to `classes`, and `(module_id,curriculum_version_id)` to `modules`; lesson records reference their module. Keep unique progress/reflection keys per enrollment and lesson. This prevents cross-Program progress while preserving K-39 ownership. Detail keys/FKs in a separately reviewed migration design; server checks remain mandatory.
4. `enrollments`: tambah `attempt_no INT UNSIGNED NOT NULL` dengan positive CHECK, ganti unique `(user_id,class_id)` menjadi `(user_id,class_id,attempt_no)`; tambah `archived_at`, `archived_by`, `archive_reason` dengan conditional CHECK. K-09 reason wajib untuk Admin dan self-archive; trim/nonblank, panjang maksimum masih terbuka. Rincian owner disetujui dicatat di Bagian J.
5. `project_progress.current_attempt_no` dan `submissions.attempt_no` ditargetkan `BIGINT UNSIGNED`; `project_progress.max_attempts` nullable tanpa default 4 dan CHECK disesuaikan. Kebutuhan ini mengikuti K-42 dan hanya boleh dirilis melalui migration forward-only baru.
6. Tabel author dan tahap moderasi (rekomendasi mentor, persetujuan admin).
7. Tidak diperlukan: tabel submission/review baru (sudah ada), tabel attempt quiz baru (sudah ada), kolom `is_locked`, tabel riwayat refleksi, scheduler.
8. Migration 0001–0008 tidak diedit. Schema contract, verifier, dan fixture (`violations.data.js`) diperbarui dalam rangkaian yang sama.

## D. Perubahan API yang dibutuhkan

- `POST /api/enrollments` memakai `programId`; `GET /api/roadmap` additive.
- Baru: `GET /api/learning-programs`, `GET /api/learning-programs/[slug]`, `GET /api/learning/lessons/[lessonId]`, `POST .../progress` (`START` saja sampai kriteria disetujui), `PUT .../reflection`.
- Baru, setelah rubrik dan kebijakan final: alur quiz attempt/answers/complete, submission project, review, penugasan penilai, archive enrollment, moderasi dua tahap.
- Endpoint quiz module dan submission **belum ada**, jadi resume, randomisasi, hasil terbaik, idempotency, dan serializer tanpa kunci jawaban adalah kebutuhan implementasi baru.
- Error tetap `{ success:false, message }`; `code` stabil boleh ditambah. Respons lesson, progres, quiz, dan enrollment private/no-store.

## E. Temuan audit yang mengubah asumsi lama

Dokumen sumber Phase 2 yang merekam rancangan 48 modul—`CURRICULUM_MAPPING_SUMMARY.md`, `CURRICULUM_SPECIFICATION.md`, dan tiga outline Career Path—dipertahankan sebagai sumber historis/editorial, bukan sebagai keputusan yang mengesampingkan K-02. Angka 16/48 di sana bukan baseline aktif; outline tersebut juga bukan konten siap publish.

- Hipotesis "48 dan 50 beda satuan hitung" **tidak didukung bukti**; keduanya angka module dan selisihnya nyata (K-02).
- Roadmap lama disusun sekali saat enrollment lewat prasyarat dan priority, tidak otomatis sama dengan `modules.position` (K-16).
- Schema sudah punya submission, review, `review_assignments`, dan `quiz_attempts` dengan guard satu attempt aktif; yang belum ada adalah service-nya.
- Nama status schema dipertahankan (K-22).
- `path_skills` hanya 6/5/5 sehingga skill berulang antar module (20/15/15) memang perlu, dan mengganti `active_skill_key` wajib.
- Pool koneksi tidak menetapkan timezone; kolom `DATETIME` tanpa zona; kode mencampur `UTC_TIMESTAMP()` dan `CURRENT_TIMESTAMP` (K-26).
- `users.role` enum tunggal (USER, MENTOR, ADMIN); pengecekan `user_id` berbeda tetap wajib.
- Tidak ditemukan kalender kerja, scheduler, atau pengiriman pengingat: kebutuhan baru bila nanti dipakai (pilot tidak membutuhkannya).

## F. Blocker (bukan keputusan; harus datang dari pihak lain)

1. **Lesson Content Specification Program 01**: 25 lesson masih berupa judul; sumber materi dan kriteria completion belum tersedia. Jangan mengarang isi atau menyatakan lesson siap terbit hanya dari judul.
2. **Completion criteria per lesson** (bagian dari spesifikasi di atas).
3. **RESOLVED BY K-41 — publication validation untuk lesson tanpa completion criteria:** blocker sebelumnya dicatat karena K-04 hanya mengatur urutan dan K-12 belum menetapkan syarat publication. K-41 sekarang mewajibkan completion criteria terstruktur dan server-verifiable untuk setiap required lesson sebelum Curriculum Version dapat dipublikasikan. Riwayat blocker dipertahankan; aturan aktif ada di K-41.
4. **RESOLVED BY K-42 — representasi nomor submission tanpa batas:** blocker sebelumnya dicatat karena migration memakai `TINYINT UNSIGNED`. K-42 menetapkan tipe dan mekanisme target, sementara migration `0001`–`0008` tetap immutable. Riwayat blocker dipertahankan; desain forward-only masa depan tetap memerlukan persetujuan implementasi terpisah.
5. **Brief dan rincian rubrik Final Project per Program**, termasuk nama criterion, bobot, minimum criterion, serta aturan khusus apakah proyek membutuhkan file dan tautan sekaligus. Passing score 75/100 dan default minimal satu artefak sudah diputuskan.
6. Konfirmasi nilai awal yang masih tercantum di bagian B.
7. Verifikasi dengan data nyata: database development kosong, sehingga perilaku roadmap, konkurensi, dan SLA belum dapat dibuktikan.

## G. Urutan kerja berikutnya

1. Tinjau dan setujui dokumen desain; K-41 dan K-42 sudah diputuskan, bukan lagi blocker keputusan.
2. Sediakan spesifikasi lesson Program 01, completion criteria tervalidasi, serta brief dan rubrik project yang disetujui.
3. Rekonsiliasi PRD draft dengan pemilik PRD; jangan mengubah status draft atau requirement tanpa persetujuan.
4. Setelah review dokumentasi, rencanakan migration forward-only dan implementasi hanya dengan persetujuan terpisah; migration `0001`–`0008` tetap immutable.

## H. Batas

Dokumen ini hanya mencatat keputusan. Tidak ada route, schema, migration, seed, atau konfigurasi yang diubah.

K-33 — Idempotensi Enrollment pada Program yang Mengalami Version Rollover

Jika peserta memiliki enrollment ACTIVE pada suatu Program, request enrollment untuk programId yang sama harus mengembalikan enrollment aktif tersebut (existing: true), meskipun enrollment terikat pada curriculum version dan class yang sudah berstatus ARCHIVED. Sistem tidak boleh memindahkan peserta secara otomatis ke versi terbaru atau membuat enrollment baru. Peserta harus menyelesaikan atau mengarsipkan enrollment aktif terlebih dahulu sebelum dapat melakukan enrollment baru pada versi terbaru. Aturan satu enrollment ACTIVE global tetap berlaku. Setelah enrollment lama berstatus COMPLETED atau ARCHIVED, enrollment baru menggunakan versi dan class terbaru yang sama-sama PUBLISHED. Metadata hasNewerVersion boleh ditambahkan sebagai informasi opsional, bukan syarat bisnis.

K-34 — Publikasi Curriculum Version dan Class secara Atomik

Publikasi curriculum version baru dan class yang terhubung harus dilakukan dalam satu transaksi database. Sebelum transaksi, versi baru harus DRAFT, class baru harus telah memenuhi seluruh persyaratan moderasi dan validasi publikasi, serta belum PUBLISHED. Dalam transaksi, sistem mengunci baris Program terkait, mengarsipkan versi lama yang PUBLISHED terlebih dahulu jika ada, lalu mengubah versi baru dan class barunya menjadi PUBLISHED. Jika salah satu langkah gagal, seluruh transaksi harus di-rollback sehingga versi lama tetap PUBLISHED dan versi baru tidak terbit. Proses enrollment harus menggunakan urutan locking yang konsisten terhadap baris Program agar tidak membaca keadaan publikasi di tengah transisi. Constraint K-32 dan unique class per versi tetap menjadi perlindungan integritas database.

### Final Project dan relasi versi kurikulum (Stage 14)

| ID | Keputusan | Aturan final |
|---|---|---|
| K-35 | Final Project submission eligibility (Gate A) | Brief Final Project dapat dilihat peserta ketika Module 05 terbuka. Gate A hanya memeriksa enrollment/hak akses peserta, seluruh lesson wajib Module 05, dan seluruh evaluasi pembelajaran wajib Module 05 (jika ada). Gate A tidak membaca atau bergantung pada status `project_progress`, `submissions`, atau `reviews`. Secara terpisah, Submission Lifecycle Validation memeriksa aturan lifecycle berdasarkan K-20–K-23, termasuk status proyek yang mengizinkan submission, submission terbuka, attempt number, dan transisi; validasi ini bukan Gate A. Mentor review adalah tahap pasca-submission. Server menolak prasyarat yang gagal dengan respons informatif; frontend bukan pengaman akses. Gate B/penyelesaian Program mengikuti K-40. |
| K-36 | Passing score Final Project | Passing score adalah 75/100. Nilai akhir minimal 75.00 dapat memenuhi APPROVED; di bawah 75.00 menghasilkan REVISION. Nilai 75 menggantikan usulan 70. Nilai harus konsisten dengan `approve_threshold`; kriteria wajib tetap memiliki hard gate tersendiri. |
| K-37 | Mekanisme penilaian rubrik | Setiap criterion memiliki `weight`, `is_mandatory`, dan `min_score`. Total weight per versi rubrik tepat 100%; setiap weight >0 dan <=100; `is_mandatory` boolean; `min_score` wajib 1–100 jika mandatory dan NULL jika tidak. Mentor memberi skor 0–100 untuk setiap criterion; semua criterion harus dinilai. Server menghitung `SUM(score_i × weight_i / 100)` dalam desimal dan membulatkan dua desimal dengan ROUND_HALF_UP sebelum membandingkan terhadap 75.00. APPROVED hanya bila total >=75.00 dan setiap criterion wajib mencapai minimum; selain itu REVISION. Bobot, nama, dan minimum spesifik 10 Program belum ditentukan. Rubrik yang sudah dipakai harus immutable secara historis sehingga revisi rubrik tidak mengubah penilaian lama. |
| K-38 | Artefak submission | Submission wajib berisi minimal satu dari `file_id` atau `link_url`; keduanya boleh disertakan. Server menolak jika keduanya tidak tersedia. Database target memiliki CHECK `file_id IS NOT NULL OR link_url IS NOT NULL`; server juga menolak string kosong/spasi, melakukan trim pada URL, dan hanya mengizinkan HTTP/HTTPS. `file_id` harus menunjuk unggahan yang selesai dan dimiliki peserta terautentikasi. Catatan/deskripsi tambahan saja tidak cukup. Default global adalah salah satu artefak; proyek boleh mensyaratkan file dan tautan sekaligus. |
| K-39 | Relasi Program, Curriculum Version, Class | Target relasi: `career_paths (1) -> programs (N) -> curriculum_versions (N)`, satu versi dipasangkan dengan tepat satu class saat terbit (draft boleh tanpa class), `curriculum_versions (1) -> modules (N) -> lessons (N)`. Maksimal satu versi PUBLISHED per Program. Class memiliki `curriculum_version_id` unik; modul dimiliki versi kurikulum, bukan langsung Class. Sebelum publikasi pasangan class tersedia dan tervalidasi; publikasi atomik sesuai K-32/K-34. Tetap jaga integritas primary skill ke `path_skills`; beberapa modul boleh memakai primary skill yang sama. Enrollment tetap memakai `class_id`, yang mengikat peserta ke versi. Versi/class lama tetap dapat dibaca oleh enrollment terkait sesuai K-10/K-33. |
| K-40 | Final Project menggantikan rancangan 12 Milestone | Rancangan 12 Milestone adalah artefak historis Phase 2.3 dan bukan MVP; jangan membuat fitur/schema/API/service milestone. Setiap Program memiliki satu Final Project pada Module 05, total target 10 mengikuti distribusi K-02. Program 01 memakai “Responsive Website” yang sudah terdokumentasikan; nama/spec Program 02–10 tidak dikarang. Gate penyelesaian Program mensyaratkan seluruh lesson wajib dan evaluasi pembelajaran wajib pada Module 01–05 selesai, Final Project verdict APPROVED, serta prasyarat Program lain yang disepakati. REVISION berarti Final Project belum lulus, tetapi tidak menghapus atau mereset progress lesson/quiz yang telah selesai; peserta dapat memperbaiki dan submit ulang sesuai K-20/K-23. Persetujuan Final Project saja juga tidak cukup. Dokumen historis milestone dipertahankan dan ditandai sebagai rancangan yang digantikan. |

### Persyaratan publication dan representasi submission

| ID | Keputusan | Aturan final |
|---|---|---|
| K-41 | Lesson Completion Criteria sebagai persyaratan publikasi kurikulum | Setiap required lesson dalam Curriculum Version harus memiliki completion criteria yang terstruktur dan dapat divalidasi server. Pada proses publication, server wajib memvalidasi seluruh required lesson. Jika ada criteria yang tidak ada atau tidak valid, publication ditolak dan Curriculum Version tetap `DRAFT`. Berlaku untuk semua Program. K-41 memperkuat K-12: K-12 mengatur validasi penyelesaian lesson; K-41 mengatur publication gate. K-04 tetap hanya mengatur urutan berdasarkan `position`. Judul dan urutan tidak cukup. Jangan mengarang criteria; jangan menambah status lesson atau kolom database yang belum disetujui. |
| K-42 | Representasi nomor attempt submission tanpa batas bisnis | `project_progress.current_attempt_no` dan `submissions.attempt_no` pada target desain menggunakan `BIGINT UNSIGNED`. `project_progress.max_attempts` nullable tanpa default 4; `NULL` berarti tanpa batas bisnis, nilai numerik tetap divalidasi server. Alokasi server mengunci `project_progress`, meng-increment counter dan memasukkan submission dalam satu transaction. Pertahankan unique `(project_progress_id, attempt_no)` dan guard satu open submission per project progress. Nomor tidak boleh di-reset, diturunkan, atau digunakan ulang; submission setelah project `APPROVED` dilarang dan `REVISION` mempertahankan riwayat/progres. Overflow atau kegagalan insert harus memicu rollback eksplisit seluruh transaksi; tidak boleh terjadi wraparound atau partial state. Unlimited tidak berarti kapasitas numerik tak terbatas. Migration `0001`–`0008` tetap immutable; jika implementasi kelak disetujui, perubahan hanya melalui forward-only migration baru. Tidak diperlukan tabel submission baru. |

## I. Simulated Product Owner Decisions — P9 (asumsi proyek)

Keputusan P9-D01–P9-D14 di bawah adalah **Simulated Product Owner Decisions / Assumed Product Policy for Competition Project**. Proyek ini tidak menetapkan Owner eksternal dan tidak ada persetujuan dari stakeholder eksternal. Asumsi ini dapat ditinjau kembali, tidak mengubah status PRD `0.2.2-draft`, dan tidak menyatakan KPI telah diimplementasikan. **P9 tetap OPEN untuk technical validation dan implementasi.** K-01–K-42 tetap tidak berubah; tidak ada K-43/K-44. Rincian, alasan, dampak, dependensi dan verifikasi ada di [P9_SIMULATED_PRODUCT_OWNER_DECISIONS.md](P9_SIMULATED_PRODUCT_OWNER_DECISIONS.md); pemetaan PRD ada di [PRD.md](../../../PRD.md) §5, §14.7, dan §16.7.

| ID | Keputusan simulasi | Alasan | Dampak / dependency / status |
|---|---|---|---|
| P9-D01 | C — KPI-05 adalah end-to-end TAT dengan metrik pendukung; process KPI, bukan ukuran tunggal kinerja mentor. | TAT menjelaskan outcome keseluruhan; metrik tahap membantu mendiagnosis sumber keterlambatan. | Menetapkan tujuan KPI; bergantung pada timestamp dan event validasi teknis. |
| P9-D02 | C — Completed TAT dan backlog dilaporkan terpisah. | Item tanpa endpoint FINAL tidak boleh diberi durasi selesai. | Hanya keputusan FINAL valid masuk completed TAT; backlog tetap memperlihatkan item yang belum selesai. |
| P9-D03 | B — Akhir TAT adalah timestamp keputusan FINAL pertama yang valid. | Endpoint harus mewakili penyelesaian pertama dan tidak berubah diam-diam. | `reviews.reviewed_at` hanya boleh digunakan setelah semantik diverifikasi; koreksi FINAL tetap P3. |
| P9-D04 | B — Kalender operasional `Asia/Jakarta`, Senin–Jumat, 09.00–12.00 dan 13.00–17.00, 420 menit per hari, kalender berversi. | Jam kerja eksplisit membuat waktu proses konsisten dan dapat direproduksi. | Asumsi kebijakan proyek, bukan kalender organisasi terbukti; berbeda dari SLA K-25/K-26. |
| P9-D05 | C — Agregasi bulanan: median utama, rata-rata pelengkap, `n` wajib. | Median dan rata-rata memberi ringkasan komplementer; `n` memberi konteks sampel. | Populasi sama; `n=0` ditampilkan sebagai tidak tersedia; target numerik ditunda. |
| P9-D06 | C — Completion cohort dan submission cohort sama-sama dilaporkan dengan definisi terpisah. | Cohort selesai dan cohort masuk menjawab pertanyaan periode yang berbeda. | Outstanding tetap outstanding; membutuhkan event FINAL dan `submitted_at` yang dapat dipercaya. |
| P9-D07 | B — Baseline sebelum target. | Target ditunda sampai terkumpul observasi yang bisa direproduksi. | Asumsi awal 3 bulan atau 30 completed submissions, mana yang lebih lambat; dapat diperpanjang sampai 6 bulan; bukan target/kecukupan statistik resmi. |
| P9-D08 | C — Pisahkan submission backlog dari project follow-up backlog. | Setelah FINAL REVISION, K-23 menutup submission dan memindahkan tindakan berikutnya ke peserta/project. | Unit hitung tidak boleh dicampur; project follow-up terkait FINAL REVISION/K-23. |
| P9-D09 | A — Pertahankan tiga kategori backlog: `UNASSIGNED_QUEUE`, `WAITING_FOR_MENTOR`, `PENDING_PARTICIPANT_ACTION`. | Kategori menunjukkan pihak yang memiliki tindakan berikut dan menjaga klasifikasi status yang benar. | Definisi mengikuti status dan assignment efektif; kategori eksklusif, exception tidak dipaksakan ke kategori. |
| P9-D10 | C — Snapshot tersimpan akhir bulan 23.59 WIB, koreksi melalui revisi berversi dan audit trail. | Penyimpanan versi dan jejak koreksi menjaga reproduksibilitas historis. | Memerlukan design/storage; jangan mengklaim tersedia sebelum verifikasi. |
| P9-D11 | A — Age band 0–5, 6–10, 11–15, >15 hari operasional. | Kelas usia memberi ringkasan tanpa otomatis menjadi ambang layanan. | Menggunakan kalender P9; klasifikasi analitis, bukan SLA/target/escalation. |
| P9-D12 | A — Pisahkan Mentor Queue Time dan Mentor Review Execution Duration. | Waktu antre sebelum review berbeda dari lama status review; keduanya bukan TAT. | Atribusi durasi IN_REVIEW saat pergantian mentor masih OPEN; tanpa histori event, laporkan process-level dan jangan mengarang alokasi individual. |
| P9-D13 | A — Analisis semua kebutuhan data dalam technical design. | Semantik dan kelengkapan data harus diperiksa sebelum metrik dapat dijalankan. | FINAL pertama, first IN_REVIEW, assignment/reassignment history, status intervals, snapshot, kalender berversi, audit trail dan unit backlog belum diasumsikan tersedia. |
| P9-D14 | A — Lanjut ke technical design setelah dokumentasi direkonsiliasi. | Memisahkan keputusan kebijakan dari persetujuan untuk implementasi. | Tidak memberi izin implementasi; P3/P7 tetap OPEN dan dependency-nya harus dipertahankan. |

### Batas dan rekonsiliasi terhadap keputusan final

- P9-D04 adalah kalender untuk KPI TAT dan **tidak mengubah K-25/K-26**. SLA tetap Senin–Jumat WIB tanpa kalender hari libur, tanggal pengiriman tidak dihitung, overdue mulai pukul 00.00 WIB pada hari kerja N+1, berhenti saat `IN_REVIEW`, N=5 provisional, dihitung dinamis saat dibaca tanpa scheduler; `due_at` bukan sumber kebenaran SLA. Timestamp baru tetap memakai konvensi UTC eksplisit sebagaimana K-26.
- K-23 tetap mengatur siklus submission: FINAL `REVISION` membuat submission `REVIEWED` dan project `REVISION_REQUESTED`; submission berikutnya adalah siklus baru; perubahan status transaksional. P9 tidak mengaktifkan kembali submission lama.
- K-24 tetap mengatur reassignment: status tidak berubah, Admin bukan reviewer, review DRAFT lama menjadi SUPERSEDED, dan FINAL tidak otomatis disupersede. Koreksi FINAL khusus mengikuti P3.
- P3 dan P7 tetap OPEN. P9 tidak menambahkan kebijakan koreksi FINAL, reminder, escalation, channel, atau scheduler.
- Stage 5 Audit membuktikan kolom schema yang diperiksa, bukan semantik runtime: `submissions.submitted_at`, `reviews.reviewed_at`, dan assignment timestamps ditemukan; FINAL pertama, first `IN_REVIEW`, interval histori, snapshot, kalender berversi dan audit koreksi belum terverifikasi. Tabel e-learning yang diperiksa memiliki nol baris. Rincian klasifikasi data gap tersedia di laporan rekonsiliasi P9.

## J. Catatan Rekonsiliasi Pemilik Proyek

### Addendum Project Owner — 2026-11-22 (Sprint 5B-B2)

Project Owner menetapkan rincian K-06 dan K-09 sebagai keputusan yang disetujui. K-06 `enrollments.attempt_no` memakai `INT UNSIGNED NOT NULL`, nilai positif, dan `UNIQUE(user_id,class_id,attempt_no)`; allocation harus transaction-safe dengan `SELECT ... FOR UPDATE`, preserve `active_user_key`, dan gagal terkontrol pada duplicate/overflow tanpa partial state. Backfill memerlukan preflight dan mapping deterministik. Ini tidak mengubah K-42 yang tetap `BIGINT UNSIGNED` untuk `project_progress.current_attempt_no` dan `submissions.attempt_no`.

K-09 mewajibkan `archive_reason` baik untuk Admin maupun self-archive. Reason di-trim dan tidak boleh kosong setelah trim. Pemeriksaan sumber menemukan `status_history.reason VARCHAR(500)` dan field audit reason dengan batas berbeda, tetapi tidak menemukan satu konvensi validasi trim/minimum/maksimum yang konsisten. Karena itu batas panjang reason tetap `NOT VERIFIED` dan perlu keputusan teknis sebelum DDL. Metadata archive tetap all-or-none menurut status, `archived_by` merujuk `users`, dan perubahan status/metadata satu transaksi. Keputusan ini tidak mengubah K-01–K-42 lain. Status: DECIDED; target design DESIGNED sebagian; belum IMPLEMENTED atau TESTED terhadap schema aplikasi.

| Tanggal | Keputusan pemilik proyek | Dampak | Jejak perubahan |
|---|---|---|---|
| 2026-11-22 | Nama tabel fisik canonical untuk entitas Program adalah `programs`. | Gunakan `programs` sebagai tabel induk pada desain fisik, FK, unique key, index, schema contract, dan migration baru. API path `/api/learning-programs` tetap merupakan nama endpoint dan tidak menentukan nama tabel. | Instruksi pemilik proyek dalam percakapan Sprint 5A. Referensi lama `learning_programs` pada Bagian C diganti dengan `programs`; K-01–K-42 tidak diubah. |

Baris keputusan nama tabel menyelesaikan hanya konflik nama fisik Program; ini bukan K-43. Addendum Sprint 5B-B2 di atas secara terpisah memperbarui rincian K-06 dan K-09 atas instruksi Project Owner. Tidak ada perubahan pada keputusan K-01–K-42 lainnya. Pilihan nama tabel tidak menyetujui title snapshot Option B, rollout, konten, completion criteria, rubric spesifik Program, atau implementasi/migration.

### Ratifikasi Project Owner — 2026-11-22 (Sprint 5B-I)

Project Owner menyetujui rekomendasi PO-H01 sampai PO-H10 dalam instruksi Sprint 5B-I tanggal 2026-11-22. Catatan ini meratifikasi keputusan produk di bawah; ia bukan izin implementasi aplikasi, DDL, backfill, migration, atau schema freeze. Keputusan PO-H tidak membuat K-43 dan tidak mengubah makna K-01 sampai K-42.

| ID | Keputusan yang diratifikasi | Batas / dependensi yang tetap terbuka |
|---|---|---|
| PO-H01 | Slug Program unik global, dinormalisasi lowercase dan URL-safe. Slug boleh diedit selama Program DRAFT dan immutable sesudah Program dipublikasikan. Perubahan setelah publikasi memerlukan kebijakan alias/redirect tersendiri. | Kebijakan alias/redirect belum disetujui atau diimplementasikan. Panjang/collation/physical type tetap perlu technical review. |
| PO-H02 | `programs.title` wajib dan `description` opsional. Tidak ada status publikasi Program terpisah. Ketersediaan katalog diturunkan dari adanya CurriculumVersion PUBLISHED yang memenuhi kebijakan publikasi. Tidak menambah kategori, thumbnail, atau status tanpa keputusan baru. | Physical type, panjang, collation dan field list penuh tetap perlu technical review. |
| PO-H03 | Nomor CurriculumVersion adalah bilangan positif `INT UNSIGNED`, unik per Program, dialokasikan dalam transaksi dengan lock row Program, tidak boleh digunakan ulang, dan gaps diperbolehkan. | Constraint fisik, kondisi overflow dan test transaksi masih perlu review/validasi. Terpisah dari K-06 `INT UNSIGNED` dan K-42 `BIGINT UNSIGNED`. |
| PO-H04 | Status Version adalah `DRAFT`, `PUBLISHED`, `ARCHIVED`. Publikasi Version dan Class pasangannya atomik. Saat Version baru dipublikasikan, Version PUBLISHED sebelumnya diarsipkan dalam transaksi yang sama. Status Class tetap terpisah dan Class lama tidak otomatis diarsipkan karena Version-nya diarsipkan. K-32 dan K-39 tetap berlaku. Publikasi tidak aktif selama K-41 BLOCKED. | Transition/service implementation dan isolasi race masih belum diuji; keputusan ini tidak menyelesaikan K-41. |
| PO-H05 | CurriculumVersion memiliki title snapshot tetap pada saat publikasi dan tidak berubah setelah Published. Program title adalah nama terkini di katalog. Historical Enrollment menampilkan title snapshot Version yang diikuti. Data historis tidak boleh diisi dengan tebakan atau nama Program terbaru. | Definisi field fisik dan pemetaan snapshot historis berdasarkan bukti tetap pending; Option B kini disetujui untuk desain target. |
| PO-H06 | Lesson mempunyai stable `BIGINT UNSIGNED` ID, dimiliki Module, dan position positif yang unik di dalam Module. Untuk pilot semua Lesson wajib diselesaikan; requiredness harus eksplisit sebelum publikasi tanpa default implisit. Lesson mengikuti lifecycle CurriculumVersion, tanpa lifecycle publication independen untuk pilot. Urutan akses mengikuti K-14; Lesson berikutnya menunggu Lesson sebelumnya COMPLETED. Perubahan pada Version Published dilakukan melalui Version baru. | Content schema dan materi tidak diputuskan. Requiredness ini tidak menutup K-41; criteria, evidence, validator dan publication validation tetap belum disetujui. |
| PO-H07 | LessonResource mendukung File milik/dikelola sistem atau URL HTTP/HTTPS valid. Satu resource memiliki tepat satu locator. URL eksternal dibuka sebagai external link; tidak ada server-side preview, proxy atau URL fetching. Resource hanya ditampilkan jika pengguna berhak atas Lesson dan tidak boleh bocor dari Lesson terkunci. File ownership dan access-ready status harus diperiksa. Tidak ada mapping Material/File lama yang diasumsikan. | Physical locator fields, resource ID/order dan constraint types masih perlu technical review; legacy mapping pending. |
| PO-H08 | Project Owner menegaskan kembali seluruh semantik K-13: satu Reflection per Enrollment/Lesson, tanpa score, plain text bukan HTML, trim 20–2.000 karakter dengan batas configurable, boleh ditulis setelah Lesson dimulai, editable saat Enrollment ACTIVE, read-only setelah COMPLETED/ARCHIVED, jawaban terbaru aktif, tanpa revision-history table, dan tidak wajib untuk setiap Lesson. | Ratifikasi ini tidak memilih physical PK, column name, SQL type, nullability/default, charset, atau timestamp DDL di luar semantik K-13. Detail fisik tetap technical review. |
| PO-H09 | LessonProgress mempunyai stable `BIGINT UNSIGNED` ID dan satu record per Enrollment/Lesson, mempertahankan tuple Enrollment/Class/CurriculumVersion/Module/Lesson. Status dan progress timestamp hanya ditentukan server. Tidak menyimpan `is_locked` atau menerima klaim completion client; evidence fields menunggu K-41. Lesson COMPLETED tetap COMPLETED ketika dibuka kembali; pembukaan kembali hanya selama Enrollment ACTIVE sesuai K-14. | Nama/status vocabulary, timestamp fields/defaults dan exact keys belum ditetapkan; K-41 tetap blocker untuk evidence/completion semantics. |
| PO-H10 | Gunakan owner-approved mapping ledger berbasis immutable source IDs. Data ambiguous, orphan, atau tanpa bukti dikarantina. Tidak ada heuristic mapping, auto-select Version terbaru, atau penghapusan/penimpaan data legacy. Data belum terselesaikan dipertahankan sampai keputusan Owner. Hanya data yang mapping-nya tervalidasi dan memenuhi semua constraint dapat dipertimbangkan migrasinya. | Ledger design, source-data preflight, quarantine report, approval tiap exception dan migrasi tetap pekerjaan terpisah; keputusan ini bukan otorisasi migrasi/backfill. |

K-41 tetap BLOCKED sebagai publication gate: setiap required Lesson harus memiliki structured server-verifiable completion criteria; publication ditolak bila criteria hilang/tidak valid dan Version tetap DRAFT; completion hanya oleh server. PO-H06 menetapkan seluruh Lesson pilot wajib tetapi tidak menetapkan vocabulary criteria, evidence, validator schema/implementation, invalid/missing reason codes, retry policy, aggregation, atau rincian integrasi K-14/K-15. Tidak ada completion criteria atau evidence yang dikarang.

Addendum ini bersumber dari persetujuan eksplisit Project Owner yang disampaikan dalam instruksi Sprint 5B-I pada 2026-11-22. Perubahan dokumentasi dan referensi silang dicatat dalam `SPRINT_5B_I_OWNER_DECISION_RATIFICATION_REPORT.md`. K-01–K-42 tetap tidak berubah.
## K. Addendum Keputusan Pemilik Produk — Phase 02 (2026-11-30)

Addendum ini mempertahankan seluruh catatan K-01 sampai K-42 di atas sebagai histori. Keputusan berikut merupakan keputusan terbaru pemilik produk untuk domain Program dan menggantikan hanya bagian yang disebutkan secara eksplisit. Tidak ada perubahan implementasi atau database yang diotorisasi.

### K-05 — enrollment aktif per program (SUPERSEDED untuk domain Program)

- **Keputusan sebelumnya:** K-05 membatasi satu enrollment ACTIVE per user secara global.
- **Keputusan terbaru:** seorang user boleh mengikuti beberapa Program sekaligus. Untuk Program yang sama, hanya satu enrollment aktif yang boleh dimiliki user pada satu waktu. Target constraint harus menjamin keunikan enrollment aktif per `(user_id, program_id)`, bukan global per user.
- **Alasan:** pemilik produk secara eksplisit menyetujui multi-enrollment lintas Program, sambil tetap melarang duplikasi enrollment aktif pada Program yang sama.
- **Dampak/status:** aturan global lama berstatus **SUPERSEDED hanya untuk enrollment Program**. Perilaku enrollment legacy yang terhubung ke Class/Career Path tetap tunduk pada keputusan dan migrasi kompatibilitas terpisah; jangan mengubah legacy constraint sebagai efek samping Phase 02. K-06 tetap berlaku untuk re-enrollment setelah status terminal dan penggunaan `attempt_no`; alokasi fisik/constraint untuk enrollment Program memerlukan desain khusus dan tidak ditetapkan oleh amendemen ini.

### K-31 — pengungkapan jawaban quiz (SUPERSEDED)

- **Keputusan sebelumnya:** K-31 membatasi answer key sampai syarat attempt terbaik lulus terpenuhi.
- **Keputusan terbaru:** setelah peserta menyelesaikan dan submit quiz serta attempt berhasil disimpan oleh server, respons boleh menampilkan answer key, jawaban benar, indikator benar/salah per jawaban, dan pembahasan. Ini berlaku walaupun nilai attempt tidak lulus.
- **Alasan:** arahan terbaru pemilik produk menetapkan umpan balik lengkap pasca-submit sebagai perilaku belajar.
- **Dampak/status:** aturan K-31 sebelumnya berstatus **SUPERSEDED**. Sebelum submit dan persistensi sukses, jawaban benar, indikator benar/salah, dan pembahasan tidak boleh dikirim ke client. Respons hasil harus berasal dari attempt tersimpan; kegagalan persistensi tidak boleh membuka kunci jawaban.

### K-40 — Final Project sebagai syarat penyelesaian (CONFIRMED)

- **Keputusan sebelumnya:** program belum selesai sebelum Final Project berstatus `APPROVED`.
- **Keputusan terbaru:** keputusan tersebut dipertahankan. Materi dan quiz selesai saja belum cukup. `APPROVED` tetap wajib untuk status selesai dan klaim sertifikat.
- **Alasan:** pemilik produk secara eksplisit mempertahankan K-40.
- **Dampak/status:** K-40 tetap **ACTIVE**, tidak superseded. UI/API harus membedakan `learning_progress` (materi + quiz) dari status penyelesaian akhir. Untuk satu indikator progress sertifikat, Phase 02 merencanakan satu komponen biner wajib untuk project: denominator Program 01 adalah 25 materi + 5 quiz + 1 persetujuan project = 31; 100% hanya saat project `APPROVED`. Mekanisme/rubrik project mengikuti keputusan dan domain proyek yang ada, belum diubah oleh addendum ini.

Addendum dicatat atas instruksi eksplisit pemilik pada 2026-11-30. Seluruh keputusan lama yang tidak disebut di sini tetap berlaku. Addendum ini adalah rekonsiliasi dokumentasi Phase 02, bukan implementasi, perubahan schema, maupun persetujuan memulai Phase 03.
