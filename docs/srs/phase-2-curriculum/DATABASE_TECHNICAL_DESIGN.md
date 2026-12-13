# Rancangan Teknis Database Kurikulum

**Status terhadap keputusan terbaru:** Ini adalah proposal desain historis Phase 2.3, bukan rancangan schema aktif untuk implementasi. Asumsi 16 modul per Career Path, 48 mapping, 12 Milestone, dan constraint/seed yang diturunkan dari angka tersebut tidak berlaku sebagai target terbaru. Gunakan `DECISION_LOG.md` K-01–K-42 dan `DATABASE_DESIGN_PROPOSAL.md` sebagai acuan database aktif, serta `API_DESIGN_PROPOSAL.md` sebagai acuan API aktif. K-41/K-42 belum diimplementasikan; seluruh saran historis di dokumen ini tetap memerlukan review dan approval sebelum implementasi.

**Jenis:** desain usulan read-only Phase 2.3. Tidak ada migration atau write database dijalankan. Migrations 0001–0008 tetap immutable.

## 1. Verifikasi aktual

Read-only check npm.cmd --prefix bakatkita-db run db:verify sukses pada MySQL 8.4.3 / bakatkita_dev: 53 tabel, 90 FK, 34 FK komposit, 64 unique (16 generated), 12 CHECK, 42 app guards. Schema sesuai schema contract. Audit data Phase 2 mencatat tidak ada class, module, material, quiz, project, enrollment atau roadmap; ada tiga career paths, 16 skills, 16 path_skills, 128 soal assessment aktif dan 512 opsi. Data konten tidak dibuat pada tahap ini.

### Tabel inti dan relasi aktual

| Domain | Tabel dan fakta relevan |
|---|---|
| Path/skill | career_paths; skills; path_skills(career_path_id, skill_id, classification, target_level, weight); skill_prerequisites. Path-skill menentukan skill valid, target dan bobot. |
| Kelas/modul | classes memiliki career_path_id, mentor owner, status dan satu PUBLISHED/path melalui generated unique. modules berisi class_id, career_path_id, satu primary_skill_id, title, summary, position dan is_active. FK komposit memastikan module/class/path dan primary skill/path konsisten. |
| Batas module saat ini | uqg_modules_1 unik untuk (class_id, primary_skill_id) hanya saat aktif. Artinya satu skill utama hanya boleh pada satu modul aktif per kelas. Ini tidak cukup untuk 16 modul/path atas 5/6 skill. |
| Materi/quiz | materials(module_id, position, material_type, file/text/url). Satu quizzes/module; menyimpan pass_percent dan questions_per_attempt. quiz_questions dan quiz_question_options; generated unique pada correct_key membatasi maksimal satu opsi benar per soal, validasi minimal tepat satu tetap perlu service/moderation. |
| Project/rubrik | Satu projects/module. rubrics memiliki versi dan current flag; rubric_criteria memuat weight_percent. Constraint total 100 perlu validasi transaksi/service; FK tidak menjumlahkan bobot. Schema tidak memiliki atribut milestone; status milestone perlu manifest identity atau metadata yang disetujui. Empat milestone/path (12 total) memakai bobot 20/25/25/20/10 dan threshold 75; penempatan masih PENDING_APPROVAL. |
| Assessment | skill_questions/options; skill_assessment_attempts memiliki user_id/path_id/questions_per_skill tetapi tidak skill_id; answers dan results; migration 0008 snapshot menyimpan skill_id pada setiap question snapshot. Handler memulai satu attempt untuk careerPathId+skillId, memvalidasi tepat 8 soal satu skill saat complete, dan menyimpan satu result skill. Unique generated (career_path_id, open_user_key) membatasi satu IN_PROGRESS per user/path. Cooldown query memakai user/path/skill dari completed result terakhir dan completed_at + 168 jam. Assessment path adalah rangkaian attempt skill satu per satu; seluruh result path wajib tersedia sebelum enrollment. |
| Enrollment/roadmap | satu active enrollment per user (generated unique); roadmaps satu active/enrollment; roadmap_items mempunyai unique module dan position per roadmap, serta scalar gap, priority, mastered. |
| Progres/review | module_progress satu per enrollment/module; material_progress; quiz_attempts/answers; project_progress dan submissions dengan attempt_no; review_assignments, reviews, review_scores menyimpan versi rubrik/feedback dan skor. |
| Sertifikat | certificates terkait enrollment dengan satu issued aktif/enrollment dan snapshot nama/path/mentor/completion. Aturan eligibility harus dijaga oleh service, bukan mengandalkan tabel saja. |

Detail lengkap tersedia dalam migrations 0001–0008, terutama 0002 (path/skill), 0003 (kelas/konten), 0004 (assessment/enrollment/roadmap), 0005 (progress/review), 0006 (sertifikat), 0007 (reference settings/seed), 0008 (assessment snapshots).

## 2. ER konseptual target

    career_path ─ path_skills ─ skill
          │             │
          └── class ─ modules(primary_skill_id)
                             ├── materials
                             ├── quiz ─ questions ─ options
                             └── project ─ rubric versions ─ criteria
    user ─ assessment_attempt(path) ─ question snapshots ─ option snapshots
      │                   └── answers/results per path skill
      └── enrollment ─ roadmap ─ roadmap_items(position → module)
                          └── module_progress ─ material/quiz/project progress
                                                 └── submissions → reviews/scores

Diagram target mempertahankan satu primary skill per module. Ia tidak menambahkan relasi module-skill sekunder untuk mastery atau ranking roadmap.

## 3. Migration tambahan yang diusulkan (belum diterapkan)

### Tujuan

Membuka kemampuan memiliki 16 modul aktif pada satu class meskipun hanya 5/6 primary skills. Migration 0003 memiliki generated key active_skill_key = IF(is_active, primary_skill_id, NULL) dan unique (class_id, active_skill_key), sehingga pembuatan modul berulang untuk skill yang sama ditolak.

### Perubahan minimum

1. Jangan mengedit migrations 0001–0008.
2. Migration berikutnya (nomor/file ditetapkan setelah memeriksa migration ledger terkini) menghapus unique generated uqg_modules_1.
3. Tambahkan generated nullable key, misalnya active_position_key = IF(is_active=1, position, NULL) dengan unique (class_id, active_position_key). Ini mencegah dua modul aktif memakai posisi sama dan memungkinkan inactive historical rows tetap memiliki posisi yang sama.
4. Pertahankan modules.primary_skill_id NOT NULL, FK komposit ke path_skills, FK class/path, serta roadmap/module progress foreign keys.
5. Sebelum migrasi, pastikan tidak ada kelas/modul aktif dengan posisi duplikat; dry-run query dan backup sesuai SOP. Tidak ada data module saat audit, tetapi preflight tetap wajib pada setiap environment.
6. Test up/down/rollback strategy. Desain tidak menghapus atau memindah data; rollback hanya aman jika tidak ada dua modul aktif dengan skill utama sama yang dibuat setelah migrasi. Jangan menjalankan rollback destruktif di production.

Unique posisi dipilih untuk mendukung linear position order dan bukan karena jumlah konten telah dimuat. Penggunaan code stabil belum didukung kolom database; jangan menambah module_code tanpa kebutuhan terverifikasi.

### Apakah perlu migration snapshot assessment baru?

Tidak tampak perlu untuk kebutuhan snapshot Skill Assessment: migration 0008 sudah menyimpan text pertanyaan, semua opsi, posisi, source IDs dan answer key privat per attempt. Endpoint harus menyembunyikan is_correct sampai attempt selesai; migration tidak menjamin kerahasiaan response API.

Ada penguatan integritas yang layak dipertimbangkan dalam migration baru yang sama atau terpisah: tambahkan composite FK dari skill_assessment_answers(attempt_id, skill_question_id, selected_option_id) ke skill_assessment_option_snapshots(attempt_id, skill_question_id, source_option_id), memanfaatkan unique key uq_saos_source_option. Ini memastikan opsi jawaban memang berada di snapshot attempt yang dipilih, bukan hanya opsi milik pertanyaan sumber. NULL selection tetap diizinkan sebelum dijawab. Preflight dan uji FK perlu dilakukan sebelum migration; jangan mengganti/drop FK source-option yang sudah ada tanpa analisis kompatibilitas. Ini usulan, bukan kebutuhan snapshot text tambahan.

### Perubahan yang tidak diusulkan

- Tidak membuat module_skills, module_prerequisites atau roadmap_item_skills.
- Tidak mengubah path_skills, skill_prerequisites, target/weight, atau skema assessment.
- Tidak mengubah schema/API Career Discovery.
- Tidak mengubah migration 0001–0008.
- Tidak mengusulkan material/quiz/project/submission table baru: relasi dasar yang dibutuhkan sudah ada.

## 4. Integritas dan transaksi

- Path skill primary harus menjadi anggota path kelas melalui FK yang ada.
- Canonical content rule: 3–4 materials/module; tepat satu quiz/module; minimal 10 soal aktif/quiz bank; tepat empat options/soal; tepat satu correct option/soal. Passing percentage, questions per attempt, timer, retake, feedback dan key disclosure tetap PENDING_APPROVAL; default DB 70 bukan product approval.
- Setiap module aktif tetap mempunyai content records sesuai moderation schema (materi, satu quiz, project/rubric); ini tidak berarti semua project perlu submission dan mentor approval untuk path completion.
- Quiz question perlu tepat empat opsi dan satu benar; unique generated key hanya menghalangi lebih dari satu jawaban benar, bukan memaksa ada satu.
- Rubric criteria perlu total bobot 100; validasi sebelum publish/review.
- Roadmap harus berisi semua module aktif tepat sekali, posisi unik dan berurutan, sejalan dengan modules.position. Jangan sort berdasarkan priority.
- Enrollment + roadmap + roadmap_items + module_progress harus atomik; retry harus idempotent atau mengembalikan enrollment aktif yang sama. Constraint active_user_key memberi proteksi konkurensi.
- Hanya empat milestone/path (12 total) wajib disubmit dan mentor-approved untuk path completion. Completion/certificate memerlukan 16 module progress COMPLETED, semua 12 milestone approved, dan semua materials, quizzes, serta aktivitas belajar lain yang eksplisit wajib selesai. Kontrak ini mengganti asumsi PRD semua project harus APPROVED.
- Non-milestone practice dapat menjadi aktivitas wajib jika dikonfigurasi eksplisit; project record non-milestone saja tidak otomatis menghalangi path completion dan tidak memerlukan mentor-reviewed submission.
- Milestone submission harus mengikat project_progress, project dan rubric version yang sesuai; review score harus merujuk rubric criterion terkait. Pertahankan submission/review historis secara immutable/traceable.
- Semua SELECT/UPDATE/INSERT domain peserta harus menegakkan user/enrollment ownership server-side; constraints membantu integritas lintas tabel, bukan authorization.
- Jangan kirim kolom is_correct pada options snapshot saat attempt IN_PROGRESS.

## 5. Seed dan stable identity

Seed final menggunakan career_path/skills/path_skills aktual, tanpa membuat matriks skill kedua. Primary skill 48 modul APPROVED sesuai mapping Phase 2.1; hanya primary skill menerima evidence mastery. Supporting skills tetap konteks editorial.

### Strategi identitas modul idempotent — proposal terpisah

Schema modules tidak memiliki editorial code/natural key; development IDs dan title bukan identity yang stabil. Proposal terverifikasi terhadap schema aktual: seed manifest versioned memakai editorial code WD/UX/DA sebagai source key dan companion table terpisah, misalnya curriculum_module_identity(editorial_code PRIMARY KEY, module_id UNIQUE FK RESTRICT, created_at). Seed transaction mencari editorial_code di tabel ini; jika belum ada, resolve path/class, insert module dan identity row bersama-sama; jika sudah ada, gunakan module_id terpetakan serta cek path/class, approved primary_skill_id dan content revision. Tidak memakai development DB IDs sebagai seed constants dan title hanya integrity assertion. Jangan alihkan code terpakai ke row lain; perubahan isi mempertahankan identity, perubahan identitas kurikulum memakai code/version baru. Table memerlukan migration baru dan merupakan proposal design terpisah untuk review FK, ownership, migration/rollback; tidak ada migration yang dibuat.
Manifest yang sama memuat status milestone per editorial code setelah placement disetujui; karena milestone placements masih pending, belum ada flag yang ditanam di database. Jika authoring mentor/admin perlu mendefinisikan milestone secara dinamis, persistent metadata untuk milestone memerlukan design terpisah.


Seed kelas hanya dapat menunjuk mentor_profiles valid dan PUBLISHED tetap satu per path. Seed material/quiz/project/rubric harus upsert melalui stable identity/parent keys dan tidak mengubah konten yang telah dipakai attempt/submission. Konten yang digunakan harus versi baru, sesuai PRD FR-CLS-008. Quiz canonical rule: 3–4 materi/modul; tepat 1 quiz/modul; sekurangnya 10 soal aktif/bank; tepat 4 opsi/soal; tepat 1 opsi benar/soal. Soal demo assessment remediated terpisah dari quiz bank modul.

## 6. Batasan dan pertanyaan sebelum migration

- Numeric module levels tetap proposal baseline PENDING_FINAL_APPROVAL tanpa perubahan angka; milestone placements tetap PENDING_APPROVAL; primary-skill mapping 48 modul sudah APPROVED. CORE target=2/weight=2.00; SUPPORT target=1/weight=1.00. Usulan level tidak melebihi target skill dan nondecreasing per primary skill dalam urutan module.
- FR-CLS-005 mensyaratkan graph prasyarat acyclic, sedangkan keputusan Phase 2.3 menolak module prerequisite graph dan memilih urutan linear. Sinkronkan requirement sebelum publish validator dibangun.
- Hanya empat milestone/path (12 total) memerlukan submission dan mentor approval untuk path completion; placements masih PENDING_APPROVAL. Non-milestone project record tidak otomatis memblokir path completion. Completion service harus membedakan milestone dari latihan non-milestone.
- roadmap_items.gap/priority/mastered belum memiliki makna final. Alternatifnya: primary skill gap/priority, ringkasan scalar dengan rincian skill terpisah, atau tidak ditampilkan; mastered dapat display-only atau mempengaruhi availability/completion. Jangan memilih tanpa approval; tidak ada opsi yang mengubah urutan position.
- PRD jumlah modul dan assessment mandatory belum diselaraskan.
- Tidak ada migration yang dibuat atau diterapkan oleh dokumen ini.

## 7. Sumber

PRD §§6.2, 9.5, 9.8, 9.9, 9.10, 9.12, 15–17; migrations 0001–0008; schema contract; [dampak DB Phase 2](CURRICULUM_DATABASE_IMPACT.md); [pemetaan skill-modul](SKILL_MODULE_MAPPING.md); dan [aturan bisnis Phase 2.3](BUSINESS_RULES.md). REV/ATR asli yang dirujuk PRD tidak ditemukan dalam repository untuk verifikasi langsung.

