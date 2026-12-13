# Kontrak API Kurikulum — Usulan

**Status terhadap keputusan terbaru:** Dokumen ini adalah proposal historis Phase 2.3, bukan kontrak API aktif. Asumsi 16 modul per Career Path (48 modul total), 16 roadmap items tetap per enrollment, dan `moduleCount` tetap berasal dari baseline lama dan telah digantikan K-02. Gunakan `DECISION_LOG.md` K-01–K-42 dan `API_DESIGN_PROPOSAL.md` sebagai acuan API aktif serta `DATABASE_DESIGN_PROPOSAL.md` sebagai acuan database aktif. K-41 menetapkan publication validation dan K-42 menetapkan representasi attempt untuk desain target; isi historis di bawah ini bukan bukti implementasi.

**Status:** kontrak usulan Phase 2.3; route yang disebut sebagai proposed belum tentu tersedia dan tidak dianggap telah diimplementasikan. Perubahan aktual wajib disetujui dan diuji. Semua endpoint peserta memerlukan session valid melalui requireUser() dan cakupan data berdasarkan owner.

## 1. Konvensi

- Session valid memberi userId dari server; client tidak mengirim atau menentukan userId pemilik data.
- Role USER untuk endpoint peserta. Mentor VERIFIED untuk review submission milik kelas yang di-review; ADMIN untuk moderasi/koreksi sesuai route terpisah.
- Error envelope yang diusulkan: { error: { code, message, details? } }. Kode status: 400 payload invalid/state invalid; 401 tidak ada session; 403 role tidak sesuai; 404 resource tidak ada atau bukan milik caller; 409 konflik state, uniqueness, idempotency atau version; 422 aturan bisnis belum terpenuhi; 429 Too Many Requests untuk cooldown assessment 168 jam atau rate limit; 500 kegagalan tak terduga.
- Semua write multi-record menggunakan transaction. Retry aman: operasi create memakai uniqueness/lock/idempotency dan memulangkan resource yang sudah dibuat ketika operasi berulang aman. API tidak membocorkan answer key assessment aktif.
- Route di tabel “Existing” terkonfirmasi dalam inventaris Phase 1/2. Perilaku sekarang bukan jaminan kontrak baru.

## 2. Endpoint yang sudah ada

| Method/route | Kondisi terverifikasi | Konsekuensi untuk kontrak target |
|---|---|---|
| POST /api/skill-assessment/attempts | Existing; body menerima careerPathId + skillId; attempt row scoped user/path, question snapshots menentukan satu skill; unique constraint membatasi satu attempt terbuka per user/path. Skill lain saat ada attempt terbuka mendapat 409 Conflict. | Attempt baru 201; resume skill sama 200 lalu detail dibaca via GET attempt. Retake cooldown dicek untuk user/path/skill. |
| GET /api/skill-assessment/attempts/{attemptId} | Existing; memuat snapshot/selected answers dan memeriksa ownership | Pertahankan payload resume; answer key tetap privat sebelum selesai. |
| GET /api/skill-assessment/status?careerPathId=&skillId= | Existing; open attempt, latest result, cooldown per user/path/skill | Client perlu agregasi semua 5/6 skill untuk status path; error/partial failure ditangani. |
| PATCH /api/skill-assessment/attempts/{attemptId}/answers | Existing; menyimpan pilihan dengan ownership/status checks | Ownership attempt, hanya opsi milik soal snapshot, upsert idempotent per question, attempt IN_PROGRESS, answer immutable setelah complete. |
| POST /api/skill-assessment/attempts/[attemptId]/complete | Existing; requireUser USER + ownership; validasi 8 jawaban satu skill, insert satu skill result; repeated completion mengembalikan saved result. | Pertahankan response/data dan answer-key privacy; seluruh result skill path menjadi gate enrollment. |
| POST /api/enrollments | Existing; requireUser USER; menuntut result semua path skills, memilih class PUBLISHED, membuat enrollment/roadmap/progress dalam transaction. Kini memprioritaskan modules dengan skill prerequisite/priority. | Pertahankan gate, ubah urutan roadmap ke modules.position dan pastikan 16 modules dapat dipilih setelah schema constraint direvisi. |
| GET /api/roadmap | Existing; satu roadmap active dari enrollment milik user | Sertakan position tetap, item modul, materi/progres dan metrics per skill yang dapat dijelaskan. Jangan expose user lain. |
| GET /api/skill-gaps?careerPathId= | Existing; latest assessment + completed primary-skill module evidence; gap dan priority sesuai formula | Batasi ke path user/enrollment atau path valid. Jangan memberi mastery dari secondary tags. |
| GET /api/career-paths | Existing; daftar path aktif | Jangan menyatakan modul/kelas tersedia dari katalog dokumen. |

Model terverifikasi: setiap attempt mewakili satu skill melalui seluruh question snapshots (attempt table tidak memiliki skill_id); satu attempt IN_PROGRESS per user/path pada saat yang sama; cooldown per user/path/skill dari completed_at + 168 jam. GET/PATCH/complete mengikat semua operasi ke owner. Assessment path adalah beberapa attempt skill serial, bukan satu aggregate attempt.

## 3. Kontrak usulan atau endpoint existing yang perlu diselaraskan

### A. Mulai atau resume assessment

**Route existing:** POST /api/skill-assessment/attempts.
**Body:** { careerPathId: number, skillId: number }.
Server memverifikasi skill adalah path_skills path aktif dan user adalah peserta. Attempt baru mengambil 8 soal valid dari satu skill dan menyimpan seluruh snapshot. Jika ada attempt IN_PROGRESS pada path yang sama, skill yang sama meresume attempt itu; permintaan skill berbeda saat attempt masih terbuka ditolak 409 Conflict sampai attempt terbuka diselesaikan. Jawaban benar hanya ada pada data server.

**Perilaku actual:** attempt baru 201 dengan attemptId, totalQuestions, careerPath dan skill. Resume skill sama mengembalikan 200 dan attemptId; frontend kemudian GET /api/skill-assessment/attempts/{attemptId} untuk memuat snapshot/selected answers. Attempt terbuka untuk skill berbeda pada path sama ditolak 409. Cooldown assessment 168 jam yang masih aktif ditolak 429 Too Many Requests; bank kurang dari 8 soal valid ditolak 409. Jangan sertakan is_correct pada soal yang dikirim ke client.

### B. Status agregat semua skill path

**Usulan extension pada endpoint existing:** GET /api/skill-assessment/status?careerPathId={id} dengan skillId opsional untuk agregasi 5/6 skill. Saat ini skillId wajib; mode aggregate belum tersedia.
Mode existing memerlukan careerPathId dan skillId. Data memuat openAttempt pada scope path (skill-nya diturunkan dari snapshot), latestResult dan cooldown untuk skill yang diminta. Cooldown adalah 168 jam per user/path/skill. Mode aggregate yang menerima careerPathId saja adalah usulan, belum ada.

### Standar konten quiz dan materi

Aturan kanonik: 3–4 materi per modul; tepat satu quiz per modul; minimal 10 soal aktif per quiz bank; tepat empat opsi per soal; tepat satu jawaban benar. Passing percentage, questions per attempt, timer, retake, feedback dan answer-key disclosure tetap PENDING_APPROVAL; nilai default DB 70 bukan policy.

### C. Menyimpan jawaban

**Route existing:** PATCH /api/skill-assessment/attempts/{attemptId}/answers.
Body: { answers: [{ questionId, optionId }] }. Validasi batch nonempty, tidak ada duplicate questionId, semua question anggota snapshot attempt, option anggota question snapshot, attempt milik user dan IN_PROGRESS. Upsert per question dalam transaction; request identik aman diulang. Response { saved: count, attemptId, updatedAt }. Tidak mengirim benar/salah saat masih berlangsung. Unknown/wrong-owner attempt memberi 404.

### D. Menyelesaikan assessment

**Route existing:** POST /api/skill-assessment/attempts/{attemptId}/complete.
Handler saat ini menerima body kosong. Ia memvalidasi tepat 8 snapshot answers yang terisi untuk satu skill, menghitung benar dari option snapshot, menyimpan satu result serta attempt COMPLETED secara transaction. Response aktual: { success, alreadyCompleted: false, data: [{ skillId, correctCount, totalCount, score, level }] }; retry mengembalikan { success, alreadyCompleted: true, data: [...] }. Soal belum lengkap menghasilkan 400, bukan 422. Kunci jawaban tidak dikirim.

### E. Enrollment

**Route existing:** POST /api/enrollments.
Body: { careerPathId }. USER. Validasi seluruh skill path mempunyai completed assessment yang memenuhi aturan retake, tidak ada active enrollment lain untuk user (constraint aktual satu active enrollment/user), published class tepat satu, dan 16 modules active valid. Transaction membuat enrollment, roadmap, 16 roadmap_items posisi 1–16 dan module_progress; jangan urutkan menurut priority. Race duplicate: 409 ACTIVE_ENROLLMENT_EXISTS atau return enrollment existing jika request sama/idempotent.

Response actual 201 { success, existing: false, data: { enrollmentId, roadmapId, status: ACTIVE, moduleCount } }; retry existing mengembalikan data existing. Assessment kurang, class unavailable atau tidak ada module saat ini mendapat 409; pertahankan format existing kecuali kontrak perubahan disetujui.

### F. Skill gap

**Route existing:** GET /api/skill-gaps?careerPathId={id}.
USER; data hanya path yang terkait enrollment/assessment user. Response per skill: { skillId, name, classification, targetLevel, assessmentLevel|null, approvedModuleEvidenceLevel|null, effectiveLevel, gap, weight, priority }. Formula gap=max(target-effective,0); priority=gap×weight. effective=max(assessment,evidence). Jangan anggap completed module secondary skill sebagai evidence. Nilai approvedModuleEvidenceLevel masih menunggu keputusan.

### G. Roadmap dan progress

**Route existing:** GET /api/roadmap.
Mengembalikan enrollment/roadmap milik user, modules dalam position order. roadmap_items.gap, priority dan mastered masih unresolved. Alternatif yang ditinjau: representasikan primary skill saja; expose ringkasan scalar bersama gap per-skill; atau jangan tampilkan scalar sampai didefinisikan. mastered bisa display-only atau memiliki efek availability/completion; jangan pilih dulu. Tak satu pun mengubah posisi atau sort module.

**Usulan write:** PUT /api/module-progress/{moduleProgressId}/materials/{materialId}. Body { completed: true }. Ownership melalui enrollment→progress→module/material; hanya materi modul tersebut. Idempotent insert/upsert, 404 bila bukan pemilik.

**Usulan write:** POST /api/module-progress/{moduleProgressId}/complete. Memeriksa semua materi wajib, quiz PASSED dan aktivitas lain yang eksplisit wajib. Non-milestone project tidak memerlukan mentor approval untuk menyelesaikan path dan record-nya saja tidak memblokirnya. Empat milestone/path wajib disubmit dan approved sebagai gate completion path; milestone approval diperiksa pada endpoint completion path. Jika kebutuhan module belum selesai, return 422 MODULE_REQUIREMENTS_INCOMPLETE.

### H. Pengiriman dan review project

**Route proposed:** POST /api/projects/{projectId}/submissions. USER, body { linkUrl?, fileId?, note? }. Wajib untuk 4 milestone/path; non-milestone submission dapat menjadi latihan opsional atau aktivitas yang hanya diwajibkan eksplisit oleh modul, tanpa mentor approval wajib untuk path completion. Verifikasi owner/project enrollment dan rubric untuk milestone. Submission milestone mengikat rubric version. Limit retake belum ditetapkan.

**Route proposed:** GET /api/submissions/{submissionId}. USER owner atau mentor/admin berwenang. Return status, artifact, rubric version, history review dan feedback. Ownership mismatch disamarkan 404.

**Route proposed:** POST /api/mentor/submissions/{submissionId}/reviews. MENTOR VERIFIED dengan assignment. Body { scores: [{ criterionId, score 0..100, comment? }], feedback, verdict? }. Server memvalidasi semua criteria tepat satu kali, rubric terikat, total tertimbang. Verdict dihitung: >=75 APPROVED, selain itu REVISION. Simpan review/score dan status secara atomik; audit trail baru, bukan overwrite. Role/assignment mismatch 403/404.

**Route proposed:** POST /api/submissions/{submissionId}/resubmit. USER owner, body seperti submission baru. Membuat nomor attempt berikut dan mempertahankan submission/review lama. Jangan enforce max sebelum kebijakan disahkan.

### I. Path completion dan certificate eligibility

**Route proposed:** GET /api/enrollments/{enrollmentId}/completion. USER pemilik atau ADMIN. Return { eligible, completedModules, totalModules:16, approvedMilestones, totalMilestones:4, missingRequirements }. Eligible hanya jika semua module selesai, empat milestone path approved, dan seluruh materials/quiz/aktivitas lain yang eksplisit wajib selesai; non-milestone project record tidak otomatis blocker.

**Route proposed/internal:** POST /api/enrollments/{enrollmentId}/certificate. USER pemilik atau sistem; idempotent. Periksa ulang eligibility dalam transaction/locking dan terbitkan satu certificate ISSUED. Return existing certificate pada retry. Ineligible = 422 COMPLETION_REQUIREMENTS_INCOMPLETE. Urutan enrollment COMPLETED versus issuance harus diselaraskan dengan PRD OD-17.

## 4. Ownership dan keamanan

- Semua handler peserta memanggil requireUser(); tidak menerima owner id dari body sebagai authorization.
- Query memakai userId session sebagai filter attempt.user_id dan enrollment.user_id.
- Mentor hanya membaca submission dengan assignment/kelas valid dan role VERIFIED.
- Kunci jawaban snapshot tidak dikirim untuk attempt aktif; perhitungan benar hanya server-side saat completion.
- FK membantu konsistensi relasi, bukan authorization.
- Mapping moduleProgressId ke user dilakukan lewat query terikat enrollment, bukan cek ID global terpisah lalu update.

## 5. Di luar kontrak dan dependency

Tidak termasuk class authoring/moderation, CRUD mentor content, PDF certificate, reminder/SLA, atau admin analytics. Batas revisi project, quiz pass/retake, module evidence level, scalar roadmap fields dan event PATH_DONE tetap perlu diputuskan. Aturan milestone-only untuk path completion sudah APPROVED.
Konflik PRD yang harus tetap terlihat: FR-SA-007 saat ini membolehkan skip; OD-01 masih mencatat 15 versus 16 modul; FR-CLS-004 membatasi satu module aktif per primary skill per class dan memakai bobot rubrik 30/40/15/15; FR-LRN-005 menjadikan seluruh module project APPROVED. Phase 2.3 mensyaratkan assessment wajib, 16 modul/path, rubric milestone 20/25/25/20/10 dan hanya empat milestone/path yang wajib mentor-approved. PRD tidak diubah dalam tahap dokumentasi ini.

## 6. Referensi

Endpoint aktual: docs/srs/phase-1-audit/API_INVENTORY.md dan docs/srs/phase-2-curriculum/CURRICULUM_API_IMPACT.md. Schema: migrations 0002–0008. Kebijakan: [BUSINESS_RULES.md](BUSINESS_RULES.md); model: [DATABASE_TECHNICAL_DESIGN.md](DATABASE_TECHNICAL_DESIGN.md). Route proposed bukan bukti implementasi.

