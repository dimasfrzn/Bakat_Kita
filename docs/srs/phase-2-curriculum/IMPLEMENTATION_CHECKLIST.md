# Implementation Checklist — Phase 2.3 Curriculum

**Status terhadap keputusan terbaru:** Checklist ini adalah artefak historis Phase 2.3 dan bukan checklist implementasi aktif. Target 16 modul per Career Path, pemetaan 48 modul, 12 Milestone, serta fase/gate yang bergantung pada rancangan tersebut telah digantikan oleh `DECISION_LOG.md` K-01–K-42, termasuk baseline K-02 (50 Modules), Final Project per Program (K-40), publication gate (K-41), dan representasi attempt target (K-42). Status DONE/BLOCKED di bawah hanya merekam kondisi checklist Phase 2.3 saat dibuat, bukan implementasi aktual atau status fitur terkini. Jangan menjalankan atau menandai langkahnya berdasarkan dokumen ini; checklist implementasi aktif memerlukan review tersendiri. Catatan ini tidak memberi izin implementasi.

**Status awal:** dokumentasi Phase 2.3 disiapkan untuk review. Tidak ada aplikasi, schema, seed atau data yang diimplementasikan pada pembuatan checklist ini.

Status yang diizinkan: DONE hanya untuk langkah yang telah dijalankan dan punya bukti; IN_PROGRESS untuk pekerjaan yang benar sedang berlangsung; BLOCKED hanya bila dependency mencegah langkah; NOT_STARTED untuk langkah belum dimulai. Semua pekerjaan implementasi di bawah tetap NOT_STARTED sampai approval dokumentasi dan pekerjaan aktual dimulai.

| Fase | Pekerjaan / acceptance criteria | Dependency | Status |
|---|---|---|---|
| 0. Source baseline | Baca PRD, migrations 0001–0008, schema contract, Phase 1/2 docs dan kurikulum 48 modul. Catat konflik dan jangan overwrite sumber lama. | Tidak ada | DONE — dokumentasi diaudit; verifikasi skema tercatat pada dokumen teknis. |
| 1. Review dan sign-off | Primary-skill mapping Phase 2.1 tetap APPROVED; milestone submission rule (4/path) dan roadmap linear tetap APPROVED. Revisi PRD, review level numerik dan milestone placements yang pending; putuskan roadmap scalar fields serta module evidence level. | Fase 0 | NOT_STARTED |
| 2. Curriculum mapping dan levels | Verifikasi seluruh 48 primary-skill assignment terhadap mapping APPROVED di spesifikasi; jangan minta persetujuan ulang. Tinjau level numerik baseline PENDING_FINAL_APPROVAL, editorial labels, dan 4 milestone placements/path PENDING_APPROVAL. AC: 48 code unik, primary mapping persis, level valid terhadap target dan nondecreasing per skill, 4 placement per path. | Fase 1 | NOT_STARTED |
| 3. Detail migration | Rancang ganti uqg_modules_1 dengan active-position uniqueness serta companion curriculum_module_identity untuk code→module row yang idempotent; cek FK/preflight/rollback. Migration baru belum dibuat. AC: fresh/upgrade, identity collision tests, migrations 0001–0008 immutable, verify/guard lulus. | Fase 1–2 | NOT_STARTED |
| 4. Authoring content specification | Terapkan canonical rule: 3–4 materials/module, tepat 1 quiz/module, minimal 10 soal aktif/bank, tepat 4 opsi/question, tepat 1 correct. Passing percent, questions per attempt, timer, retake, feedback/key disclosure menunggu approval. AC: owner/reviewer dan konten tervalidasi sebelum publish. | Fase 2 | NOT_STARTED |
| 5. Idempotent demo seed | Buat seed/manifest stable-code berdasarkan actual path_skills, tidak membuat path/skill duplicate, seeded class memiliki mentor owner yang sesuai, 16 modul berposisi 1–16, konten lolos moderation guards. AC: seed dapat dijalankan berulang tanpa duplikasi atau mengubah record yang sudah dipakai; pre/post diff direview. | Fase 3–4 | NOT_STARTED |
| 6. Skill assessment contract hardening | Pertahankan model aktual: attempt record path-scoped tetapi request memilih satu skill; snapshots/handler memastikan satu skill/attempt; satu attempt terbuka per user/path; retake cooldown per user/path/skill dari completed_at + 168h. AC: 8 snapshot Q + seluruh opsi/skill, serial attempts, owner checks, lengkap sebelum complete, answer key privat, idempotent scoring; seluruh 5/6 result sebelum enrollment. | Fase 1 | NOT_STARTED |
| 7. Skill gap service | Hitung effective=max(assessment, approved primary-skill evidence), gap dan priority per skill. Secondary tags tidak memberi mastery. Definisikan bagaimana roadmap_items.gap/priority/mastered dipakai; alternatif tetap terbuka. AC: formula boundary tests, hanya data user aktif, tanpa aggregate ranking module. | Fase 1–2, 6 | NOT_STARTED |
| 8. Enrollment dan roadmap | Transaction enrollment/roadmap/progress; class PUBLISHED, satu enrollment aktif/user, seluruh result skill; semua 16 modules memakai position linear. AC: retry/concurrency idempotent, no priority reordering, ownership; scalar gap/priority/mastered tidak diberi semantik sebelum keputusan. | Fase 3, 5–7 | NOT_STARTED |
| 9. Module learning and quiz | Implement material completion, quiz attempt/status/result sesuai kebijakan approved. AC: incomplete material/quiz/pass criteria menahan completion; question selection snapshot aman; retake mengikuti aturan yang disetujui. | Fase 4–5, 8 | NOT_STARTED |
| 10. Project, mentor review, revisions | Hanya 4 milestone/path (12 total) wajib submission dan mentor approval untuk completion. Rubric 20/25/25/20/10=100, pass 75; immutable submission/review history. Non-milestone project/practice tidak otomatis memblokir path completion; hanya aktivitas eksplisit wajib. Tetapkan revisi/SLA. | Fase 1, 5, 9 | NOT_STARTED |
| 11. Path completion/certificate | Syarat: semua 16 module COMPLETED, 4 milestone terpilih approved, seluruh materials/quizzes/aktivitas eksplisit wajib selesai. Non-milestone project record bukan blocker otomatis. Sertifikat mengikuti syarat sama. AC: tidak eligible bila ada kewajiban; no project-approval gate untuk semua non-milestone. | Fase 1, 8–10 | NOT_STARTED |
| 12. UI integration and E2E | Hubungkan assessment, gap, enrollment, roadmap, modul, project, feedback, certificate ke UI dengan loading/error/empty/disabled; jangan tunjukkan mock sebagai persisted data. AC: satu E2E per path, refresh/resume, ownership denial, concurrency/retry, lint/test/build dan manual browser check tercatat. | Fase 6–11 | NOT_STARTED |

## Gate kesiapan migration dan seed (terpisah dari implementasi fitur)

| Workstream | Kegiatan dan bukti minimum | Boleh dimulai sebelum approval konten final? | Gate/status |
|---|---|---:|---|
| A. Migration design preparation | Desain unique posisi aktif, identity/milestone registry, composite FK candidate, fresh/upgrade dan rollback tercatat di PHASE_2_3_REMAINING_DESIGN_REVIEW.md dan PHASE_2_3_DATABASE_PREFLIGHT_DESIGN.md; tidak membuat migration. | Ya | DONE - dokumentasi desain saja |
| B. Schema impact review | Review migration 0001-0008, schema contract, FK/unique dan migration runner; catat impact/risk pada PHASE_2_3_DATABASE_PREFLIGHT_DESIGN.md. Ini bukan verifikasi data live. | Ya | DONE - read-only schema review |
| C. Migration preflight | SELECT-only preflight query dan kriteria pemeriksaan disiapkan pada PHASE_2_3_DATABASE_PREFLIGHT_DESIGN.md; query tidak dijalankan dan tidak ada schema/data write. | Ya | DONE - query design only; live preflight NOT_RUN |
| D. Content and curriculum approval | Sahkan alignment PRD, 48 level baseline, 12 milestone placements, quiz policy, rubric/conflict resolution, dan konten/identity manifest yang bergantung pada curriculum. | Ya; wajib selesai sebelum execution | BLOCKED - approval final belum lengkap |
| E. Migration execution | Jalankan migration baru hanya setelah design, schema impact, preflight, dan seluruh approval wajib dicatat; migration lama 0001-0008 tetap immutable. | Tidak | BLOCKED - menunggu A-D dan otorisasi execution |
| F. Seed execution | Jalankan seed idempotent hanya setelah migration lulus dan approval kurikulum/konten untuk semua record yang akan dipublikasikan lengkap. | Tidak | BLOCKED - menunggu E dan D |
| G. Post-migration validation | Jalankan schema verifier, constraint/FK checks, seed rerun diff, count/identity/content checks dan regression test setelah execution; catat hasil aktual. | Tidak; sesudah migration | BLOCKED - menunggu E (dan F untuk validasi seed) |

Dokumentasi A-C selesai dan dapat dilakukan sebelum konten final disetujui; ini tidak berarti query live/preflight database sudah dijalankan dan tidak mengizinkan perubahan schema/data. D harus mencatat status dan pemilik approval, bukan mengasumsikannya selesai. E dan F tetap BLOCKED sampai approval prasyarat lengkap; jangan menandai siap implementasi selama masih ada approval wajib yang pending. G hanya dapat dijalankan setelah migration (dan validasi seed setelah seed).

## Approval gate sebelum migration atau seed

Artefak desain/review/preflight (A-C) telah disiapkan dalam review read-only ini; query live masih NOT_RUN. Persiapan A-C dapat dilakukan sambil approval konten berjalan. Jangan jalankan migration atau seed (E-F) sebelum semua keputusan pending yang menjadi prasyarat dicatat sebagai approved. Baseline approved tetap berlaku dan tidak perlu disetujui ulang.
- PRD mengganti FR-SA-007 skip dengan assessment wajib dan menetapkan 8 penuh soal per skill.
- PRD menetapkan 16 modul/path dan menyelaraskan FR-CLS-004 unique skill. Bedakan FR-CLS-005 acyclic `skill_prerequisites` (FR-SA-002/T20 tetap berlaku) dari module ordering: roadmap linear tidak menggunakan skill edges untuk sort/gate.
- Numeric module levels baseline PENDING_FINAL_APPROVAL dan milestone placement approval; mapping 48 primary skills sudah APPROVED, verifikasi persis tanpa sign-off ulang.
- PRD diselaraskan dengan aturan approved: hanya empat milestone/path (12 total) butuh mentor submission+approval; non-milestone record tidak otomatis blocker. Semua module/material/quiz/aktivitas eksplisit wajib tetap menjadi syarat completion.
- Quiz pass score, questions per attempt, retake/timer; project revision cap dan SLA; PATH_DONE/certificate order.
- Stable editorial identity proposal melalui companion mapping table: persetujuan design/FK/rollback terpisah sebelum migration.

## Sumber implementasi yang sudah ada

- Route/API/logic: app/api/enrollments, app/api/roadmap, app/api/skill-gaps, app/api/skill-assessment; lib/skill-assessment.
- Migrations: bakatkita-db/db/migrations/0001–0008 dan bakatkita-db/db/contract/schema-contract.json.
- Seed reference: bakatkita-db/db/migrations/0007_seed_referensi.sql serta career path/skill seeds.
- Business/content source: PRD.md dan docs/srs/phase-1-audit plus docs/srs/phase-2-curriculum.

Periksa route dan schema aktual sekali lagi pada tiap implementasi fase; daftar ini tidak menggantikan code review.

## Bukti yang harus dilampirkan saat checklist diperbarui

- Migration: migration file, fresh/upgrade test, immutability guard, schema verifier.
- Seed: rerun diff, foreign key/referential checks, content count and editorial approval.
- Endpoint: auth/ownership tests, validation/errors, transaction/idempotency and concurrency tests.
- UI: target browser widths, loading/error/empty/resume behavior and actual network response.
- E2E: database environment and test user IDs/record IDs without credentials, plus cleanup policy that preserves protected user data.
- Lint/build/test: exact command and actual exit status. Jangan menandai DONE karena UI render saja.

## Catatan verifikasi saat checklist dibuat

Read-only schema verifier npm.cmd --prefix bakatkita-db run db:verify berhasil: MySQL 8.4.3, bakatkita_dev, schema sesuai kontrak. Upaya npm.cmd run db:verify dari root gagal karena script hanya ada di package bakatkita-db; perintah yang benar berhasil. Ini bukan uji fitur kurikulum dan tidak berarti fungsi assessment/enrollment/roadmap teruji end-to-end.

