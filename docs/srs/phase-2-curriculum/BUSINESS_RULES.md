# Aturan Bisnis Kurikulum dan Belajar

**Status terhadap keputusan terbaru:** Dokumen ini dipertahankan sebagai proposal historis Phase 2.3, bukan kontrak aktif. Baseline 16 modul per Career Path, 48 module assignments, dan rancangan 12 Milestone di bawah telah digantikan oleh `DECISION_LOG.md` K-01–K-42. K-41 kini menetapkan publication gate completion criteria; gunakan Decision Log dan `DATABASE_DESIGN_PROPOSAL.md` / `API_DESIGN_PROPOSAL.md` untuk rancangan aktif. Target 50 modul adalah baseline perencanaan saja, bukan constraint atau jumlah minimum publication. Catatan ini hanya memperjelas status dokumen dan tidak mengubah PRD.

**Status:** kontrak Phase 2.3 untuk review; bukan perubahan PRD atau kode.
**Status PRD:** v0.2.2-draft belum disetujui. `APPROVED` menandai keputusan pemilik dalam prompt Phase 2.3; tidak berarti telah disahkan ke PRD.

## 1. Keputusan APPROVED

### Pilihan jalur dan assessment

1. Career Discovery/RIASEC opsional. Peserta dapat memilih Career Path secara mandiri.
2. Skill Assessment wajib selesai untuk semua skill Career Path sebelum enrollment dan roadmap aktif. Ini mengubah PRD FR-SA-007 yang saat ini membolehkan skip.
3. Attempt memiliki 8 soal penuh untuk setiap skill path yang dinilai.
4. Attempt mengambil snapshot teks soal, semua teks opsi, serta urutan soal dan opsi saat mulai. Snapshot tidak berubah selama attempt.
5. Skor per skill = correct_count / total_count × 100 tanpa pembulatan sebelum level mapping.
6. Mapping: 0–24% level 0; 25–49% level 1; 50–74% level 2; 75–100% level 3. Dengan 8 soal, 0–1 benar = level 0; 2–3 = level 1; 4–5 = level 2; 6–8 = level 3.
7. Retake skill tersedia setelah cooldown 168 jam sejak completed_at. Cooldown aktif menghasilkan HTTP 429 Too Many Requests. Permintaan skill berbeda saat ada attempt IN_PROGRESS pada path yang sama menghasilkan HTTP 409 Conflict; resume attempt untuk skill yang sama tetap diperbolehkan. Penegakan mengikuti helper aktual per user/path/skill; seluruh skill harus sudah punya assessment selesai sebelum enrollment.
8. Skill gap = max(target level − effective level, 0). Skill priority = gap × path_skills.weight.
9. Effective level memakai nilai maksimum antara hasil assessment dan evidence dari modul selesai yang mengajarkan skill sebagai primary_skill. Secondary tags tidak memberi mastery otomatis.
10. Kurikulum setiap path memiliki 16 modul dan roadmap linear. Urutannya modules.position; gap/priority tidak boleh mengurutkan ulang modul.
11. Tepat empat milestone project per path (12 total lintas tiga path) wajib disubmit dan mendapat mentor approval untuk path completion. Penempatan modul milestone tetap PENDING_APPROVAL.
12. Rubrik milestone: skor total minimum 75/100 untuk approved; bobot tepat 20+25+25+20+10=100.
13. Mentor feedback dan revision history submission dipertahankan; jangan menimpa riwayat review.
**Primary-skill decision:** seluruh 48 module assignments APPROVED sesuai Phase 2.1 dan tabel spesifikasi; supporting skill tetap editorial context dan tidak otomatis menerima mastery. Numeric module levels tetap proposal baseline berstatus PENDING_FINAL_APPROVAL; angka tidak diubah dalam koreksi ini.
14. Completion path dan certificate eligibility mensyaratkan seluruh 16 modul selesai, empat milestone path approved, semua materi/quiz dan aktivitas belajar lain yang eksplisit wajib selesai. Non-milestone project submission/approval bukan syarat otomatis path completion; project record non-milestone saja tidak boleh memblokirnya.

### Completion modul

- Modul selesai hanya setelah seluruh materi wajib ditandai selesai, quiz berstatus PASSED, dan aktivitas belajar lain yang eksplisit wajib selesai. Submission/approval mentor untuk project hanya diwajibkan bagi empat milestone path; non-milestone practice dapat menjadi aktivitas wajib bila didefinisikan jelas, tetapi bukan submission milestone.
- Ketika selesai, modul berikutnya dalam urutan linear dapat dibuka.
- Status mastery per modul boleh menjadi evidence hanya untuk primary_skill_id modul tersebut; tidak mengubah secondary skills.
- Konten yang telah digunakan attempt/submission tidak diedit/dihapus; buat versi baru atau nonaktifkan untuk penggunaan baru sesuai PRD FR-CLS-008.

## 2. Keputusan PENDING_APPROVAL dan NEEDS_VERIFICATION

| Aturan | Status | Alasan |
|---|---|---|
| Level yang diberikan oleh evidence modul selesai | NEEDS_VERIFICATION | Aturan evidence primary-skill disetujui, tetapi kode saat ini memakai target_level; kontrak Phase 2.3 belum menyebut angka evidence tersebut secara eksplisit. |
| Level numerik 48 modul | PENDING_FINAL_APPROVAL | Proposal baseline dipertahankan tanpa perubahan angka; bukan level produksi dan tidak menggantikan label editorial. |
| Penempatan empat milestone per path | PENDING_APPROVAL | WD-03/12/15/16; UX-05/10/15/16; DA-03/11/15/16. Aturan hanya empat submission mentor wajib sudah APPROVED. |
| Apakah non-milestone practice tertentu menjadi aktivitas wajib modul | PENDING_APPROVAL per modul | Harus eksplisit dalam definisi modul; non-milestone project record tidak otomatis memblokir path completion. |
| Pass threshold dan aturan quiz retake/time limit | PENDING_APPROVAL | Default database 70 bukan persetujuan threshold produk. |
| Maksimum revisi proyek | PENDING_APPROVAL | Jangan memilih 3 dari seed setting atau 4 dari default kolom schema secara diam-diam. |
| Jadwal/SLA review, reminder, dan kalender hari kerja | PENDING_APPROVAL | PRD OD terbuka; bukan ditetapkan kontrak ini. |
| Kondisi event PATH_DONE dan urutan sertifikat/badge | PENDING_APPROVAL | PRD mencatat OD-17. |
| Makna roadmap_items.gap, priority, mastered | NEEDS_VERIFICATION | Kolom scalar tidak menetapkan representasi gap per skill atau efek mastered pada availability/completion; jangan pilih agregasi/gate. |

## 3. Rejected untuk arsitektur kurikulum ini

- **Aggregate priority multi-skill untuk mengurutkan module roadmap: REJECTED.** Tidak membentuk ranking modul dari priority skill. Urutan posisi bersifat linear.
- **Module prerequisite graph: REJECTED.** Tidak membuat relasi module-to-module atau cabang. Prerequisite draft dalam kurikulum perlu direkonsiliasi sebagai rekomendasi belajar, bukan gate backend. Ini berbeda dari PRD FR-CLS-005 yang mensyaratkan graph prerequisite acyclic; pemilik PRD perlu mengubah/reword requirement.
- **Pemetaan secondary skill menjadi mastery otomatis: REJECTED.** Hanya primary skill mendapat evidence completion.
- **Menganggap semua module memiliki skill utama unik: REJECTED.** 16 modul per path melampaui jumlah 5/6 skill; skill utama dapat berulang setelah unique constraint skema direvisi.

## 4. Model assessment yang diverifikasi dan kontrak project

Implementasi aktual memakai attempt row per satu skill, tetapi attempt table tidak mempunyai skill_id: skill-nya dikenali dari question snapshots dan result. POST attempt menerima careerPathId + skillId dan membuat snapshot tepat satu skill. Constraint unik generated pada (career_path_id, open_user_key) mengizinkan hanya satu attempt IN_PROGRESS per user/path; request untuk skill lain saat ada attempt terbuka mendapat 409. GET attempt memeriksa kepemilikan dan memuat snapshot/selected answers. Completion memvalidasi delapan soal dari satu skill, membuat satu result untuk skill itu, dan retry completion mengembalikan hasil yang tersimpan. Retake cooldown mencari completed result terakhir per user/path/skill lalu menerapkan 168 jam dari completed_at. Dengan demikian, assessment path secara produk adalah rangkaian attempt skill yang diselesaikan satu per satu; semua skill harus memiliki result sebelum enrollment. Tidak ada satu aggregate path attempt yang memuat seluruh skill.

Model ini ditegakkan oleh gabungan schema dan handler; schema sendiri tidak mengikat setiap attempt ke satu skill karena skill_id ada di snapshots, dan invariant satu skill/attempt dijaga handler completion. Tidak ada perubahan implementasi pada tahap dokumentasi ini.

Aturan konten quiz yang diselaraskan: 3–4 materi per modul; tepat satu quiz per modul; minimal 10 soal aktif per quiz bank; tepat empat opsi per soal; tepat satu opsi benar. Quiz passing percentage, questions per attempt, timer, retake, feedback dan disclosure answer key tetap PENDING_APPROVAL. Default DB 70 bukan keputusan produk.

Hanya empat project milestone di setiap path (12 total) yang wajib dikirim dan dinilai mentor untuk path completion. Setiap milestone memakai rubrik lima kriteria berbobot 20%, 25%, 25%, 20%, 10%; jumlah wajib 100%. Review total dihitung sebagai jumlah nilai kriteria × bobot / 100. Nilai minimal 75/100 menghasilkan verdict APPROVED; nilai di bawah 75 menghasilkan REVISION. Submission dan review history immutable/traceable. Non-milestone project exercise tidak wajib menjadi submission mentor dan record project non-milestone tidak otomatis menghalangi completion; praktik lain hanya wajib jika secara eksplisit ditentukan pada modul. Batas jumlah revisi belum disahkan.

Masing-masing kriteria harus dinilai 0–100 sesuai rubrik aktif yang terikat pada submission. Identitas versi rubrik dan semua skor/feedback disimpan untuk audit. Submission baru membuat attempt/revision baru; review lama tetap dapat ditelusuri. Batas jumlah submission/revisi tidak ditetapkan di sini.

## 5. Konflik PRD yang wajib direkonsiliasi

- PRD FR-SA-007 mengizinkan skip assessment; Phase 2.3 menetapkan assessment wajib.
- PRD OD-01 / FR-CLS-004 masih mengandung 15/16 modul dan “satu skill aktif hanya satu modul”; Phase 2.3 menetapkan 16 per path.
- PRD FR-CLS-005 menyebut graph prasyarat tanpa siklus; rancangan ini menolak module prerequisite graph dan memilih position linear.
- PRD FR-LRN-004/005 mengatur module completion dan pengecualian untuk modul mastered. Kontrak completion wajib diharmonisasi dengan empat milestone dan aturan project.
- PRD FR-LRN-005 mengharuskan project APPROVED di setiap modul dan FR-CLS-004 meminta project/rubrik per modul. Keputusan terbaru membatasi submission mentor wajib untuk path completion hanya ke empat milestone/path; PRD perlu direvisi agar record project non-milestone tidak menjadi blocker.
- PRD FR-CLS-004 mencatat default rubrik 30/40/15/15 (empat bobot), sedangkan Phase 2.3 menetapkan lima kriteria 20/25/25/20/10. Kontrak Phase 2.3 berlaku untuk rancangan ini; PRD dan rubric seed perlu diperbarui setelah review.
- PRD menyebut default review.max_revisions=3, sedangkan schema project_progress.max_attempts default 4. Keduanya bukan keputusan untuk menetapkan batas baru.
- PRD menyebut pass quiz default 70 dan review threshold default 75; hanya threshold project 75/100 yang diputuskan kontrak Phase 2.3.

## 6. Sumber

PRD §§6.2, FR-SA-004–009, FR-LRN-004–009, FR-MEN-006–007, FR-CLS-004–005, FR-CERT-001 dan OD-01/04/05/09/10/12/13/17; helper assessment aktual; migrations 0002–0008; dan kurikulum Phase 2. Lihat juga [spesifikasi kurikulum](CURRICULUM_SPECIFICATION.md) serta [analisis dampak database Phase 2](CURRICULUM_DATABASE_IMPACT.md). Sumber REV/ATR yang dirujuk PRD tidak ada sebagai file aktual di direktori project yang diperiksa.

