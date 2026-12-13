# Phase 2.3 Remaining Design Review

> **Status:** historical Phase 2.3 read-only analysis. Keputusan baru dalam dokumen ini berstatus PROPOSED/PENDING_APPROVAL, bukan keputusan aktif. Untuk keputusan aktif gunakan `DECISION_LOG.md` K-01–K-42 dan proposal database/API terbaru. K-41/K-42 disetujui setelah review ini; keputusan APPROVED pada saat review itu hanya konteks historis. Tidak ada source, PRD, schema, migration, seed, atau data yang diubah.

## 1. Ringkasan

| Area | Rekomendasi | Status |
|---|---|---|
| Milestone authority | Persistent, versioned curriculum metadata sebagai runtime source of truth. Manifest adalah versioned authoring input; identity table menghubungkan editorial code ke module row. Metadata PUBLISHED immutable. | PROPOSED / PENDING_APPROVAL |
| Arti module level | Tingkat outcome yang diajarkan, bukan proficiency atau mastery yang otomatis didapat. | PROPOSED / PENDING_APPROVAL |
| Module evidence | Completion/level tidak otomatis menambah mastery; perlu aturan evidence per primary skill dan outcome. | PROPOSED / PENDING_APPROVAL |
| Quiz/project policy | Rekomendasi di §6, bukan approval atau perubahan default. | PROPOSED / PENDING_APPROVAL |
| PRD/database | Revisi requirement/AC dan migration tambahan perlu desain; PRD tidak diubah, migration tidak dibuat. | BLOCKED UNTIL APPROVAL |

## 2. Keputusan APPROVED yang dipertahankan

- 48 primary-skill mapping Phase 2.1 tidak berubah.
- 16 modul per path; roadmap linear `modules.position`; skill gap/priority tidak mengurutkan ulang.
- Skill Assessment 8 soal per skill, snapshot immutable pertanyaan/semua opsi/urutan, scoring dan mapping level sesuai Phase 2.3. Wajib sebelum enrollment/roadmap berdasarkan keputusan Phase 2.3; PRD perlu diselaraskan.
- Cooldown 168 jam = HTTP 429; attempt terbuka untuk skill lain pada path sama = HTTP 409; resume skill sama diperbolehkan.
- Empat milestone/path (12 total) wajib submission + mentor approval untuk path completion; penempatan masih PENDING_APPROVAL.
- Completion/certificate: semua 16 modul, 4 milestone approved, semua materi/quiz/aktivitas eksplisit wajib.
- Supporting skill tidak memberi mastery otomatis.
- Quiz: 3-4 materi, satu quiz/module, minimal 10 soal aktif/bank, 4 opsi/soal, tepat 1 benar.

## 3. Milestone source of truth

### Perbandingan

| Pendekatan | Backend runtime | Seed idempotency | Versioning | Ownership/audit | Rollback |
|---|---|---|---|---|---|
| Versioned manifest saja | Backend perlu membaca artifact release sama dengan class; rawan drift antara deploy dan DB atau editor class. | Baik dengan editorial code, tetapi modules tidak menyimpan code dan perlu ID mapping. | Source control bagus; versi harus terikat ke class/enrollment untuk histori. | Approval actor/workflow perlu disimpan terpisah. | Revert code tidak boleh mengubah histori; pemilihan versi lama harus eksplisit. |
| Companion `curriculum_module_identity` saja | Memberi code-to-module, tidak menyatakan milestone atau versi yang aktif. | Sangat baik: unique code/module mencegah title atau dev ID jadi key. | Identity saja tidak punya approval/published lifecycle. | Bisa mengikat module/class, approval perlu metadata lain. | RESTRICT; jangan reassign code yang telah digunakan. |
| Persistent milestone metadata | Backend membaca milestone dari curriculum version/class yang diikuti peserta. | Perlu identity stabil; seed dapat resolve editorial code dan memvalidasi relasi. | Baik bila terikat immutable curriculum version/class. | Dapat menyimpan approver, timestamp, lifecycle dan membatasi editor. | Simpan versi lama; rollback memilih versi lama untuk enrollment baru, jangan hapus data historis. |

### Rekomendasi

**PROPOSED:** jadikan persistent, versioned curriculum registry sebagai runtime source of truth. Registry memuat approved curriculum version/class/path, identity code per module dan milestone sequence. `curriculum_module_identity` menjadi mekanisme identity/seed di registry, bukan sumber kebenaran milestone terpisah. Versioned manifest adalah authoring artifact yang direview lalu diimpor; runtime membaca metadata persistent agar semua instance/backend memakai keputusan sama.

Alasan: completion, mentor review dan certificate adalah business gate yang perlu konsisten dan dapat diaudit. Versi terikat ke class menjaga enrollment/submission lama tetap pada kurikulum asal. Seed upsert lewat editorial code dan harus fail closed jika version, module, path/class, primary skill, milestone sequence atau content revision tidak cocok.

Sketsa konsep (bukan migration): `curriculum_versions` berisi version code, career_path/class, status DRAFT/APPROVED/PUBLISHED/RETIRED, approver/publisher/time dan manifest checksum; `curriculum_module_identity` berisi versioned editorial code + module_id; milestone relation berisi version, module identity, sequence 1..4 dan approval actor/time. Unique per version/code, version/module, version/milestone sequence; FK RESTRICT/composite class binding. Publish guard memastikan tepat 4 milestone, sequence 1..4 lengkap, dan semua modules aktif pada class/path/version. Constraint row saja tidak dapat menjamin tepat 4 child rows.

Schema final, owner/approver roles dan workflow **PENDING_APPROVAL**. Saat ini tidak ada module code/version/milestone table. Published version immutable; koreksi membuat versi baru. Rollback enrollment baru dengan mengarsipkan class/version aktif dan mengaktifkan versi sebelumnya sesuai unique satu published class/path. Enrollment lama/progress/submission/review/certificate tetap pada versi lama. Setelah dipakai, drop/down bukan rollback aman; gunakan forward repair/recovery.

## 4. Module learning level versus proficiency

| Konsep | Definisi | Sumber |
|---|---|---|
| Numeric module learning level | Kedalaman outcome yang diajarkan untuk primary skill; baseline 48 nilai masih PENDING_FINAL_APPROVAL. | Curriculum; bukan bukti learner menguasai. |
| Assessment proficiency level | Estimasi peserta dari 8 soal/skill, score + mapping 0-3. | `skill_assessment_results.level`; keputusan Phase 2.3. Dapat melebihi target. |
| Approved module completion evidence level | Kredit evidence setelah outcome/kriteria module tertentu selesai. | Belum didefinisikan; NEEDS_VERIFICATION/PENDING_APPROVAL. |
| Effective skill level | Level peserta untuk menghitung gap. | Usulan `max(assessment_level, approved_module_evidence_level)`; NULL evidence diabaikan (baseline 0). |
| Gap/priority | Kebutuhan sampai target. | APPROVED: `max(target-effective,0)` dan `gap * path_skills.weight`; tidak reorder roadmap. |

Menyelesaikan module learning level 2 **tidak otomatis** memberi evidence level 2. Learning level adalah desain outcome; completion status menyatakan workflow selesai, belum tentu kompetensi terbukti. Jangan diam-diam menaikkan mastery tanpa aturan.

**PROPOSED:** konsepkan/simpan `module_learning_level` dan `approved_evidence_level` terpisah. Evidence hanya muncul bila outcome, quiz/praktik wajib dan demonstrasi primary skill memiliki kriteria approved. Mentor approval hanya bukti jika rubric benar-benar menilai skill/outcome itu; bukan evidence otomatis untuk seluruh skill atau secondary tags. Sampai aturan diputuskan, evidence NULL/0. Evidence dibatasi target (CORE <=2, SUPPORT <=1). Assessment score 0-3 tetap tanpa clamp; jika di atas target, gap 0.

**Conflict:** dokumen saat ini membatasi numeric module level agar <= target. Itu dapat mencampur complexity dengan proficiency. Pemilik perlu menetapkan apakah ceiling berlaku untuk learning level atau evidence level. Jangan ubah 48 angka/aturan lama diam-diam; sampai ada keputusan, ceiling hanya validasi baseline proposal, bukan runtime mastery.

## 5. Pedagogical review untuk seluruh 48 baseline levels

Benchmark editorial resmi yang sudah dicatat: The Odin Project (HTML/CSS, JavaScript, React, database/Node dan proyek berurutan); Google UX (riset, wireframe/prototype, usability test dan iterasi); IBM Data Analyst (spreadsheet, SQL, analisis/visualisasi dan capstone); Meta Front-End (HTML/CSS/JavaScript, React, GitHub dan proyek). Hanya referensi editorial, tidak mengubah mapping atau klaim afiliasi/kesetaraan. Detail link pada CURRICULUM_SPECIFICATION.md.

### Web Developer (Frontend)

| ID | Primary skill | Baseline | Review outcome/urutan |
|---|---|---:|---|
| WD-01 | HTML & CSS | 1 | Struktur HTML adalah fondasi awal. |
| WD-02 | HTML & CSS | 1 | Styling menguatkan fondasi. |
| WD-03 | HTML & CSS | 2 | Responsive layout menerapkan constraint lebih kompleks. |
| WD-04 | JavaScript | 1 | Fundamental/data sebelum interaksi. |
| WD-05 | JavaScript | 1 | DOM/event/form memberi praktik dasar. |
| WD-06 | JavaScript | 2 | Async/HTTP menambah reasoning API. |
| WD-07 | Framework React | 1 | Komponen/props sebagai entry point. |
| WD-08 | Framework React | 2 | State/form/effect menambah kompleksitas. |
| WD-09 | Framework React | 2 | Navigation/form integratif; SME cek overlap WD-08. |
| WD-10 | REST API & database dasar | 1 | Konsumsi API sebelum persistence. |
| WD-11 | REST API & database dasar | 2 | Persistence/relasi menaikkan kompleksitas. |
| WD-12 | Git & GitHub | 1 | Sesuai SUPPORT, tetapi posisi 12 terlambat untuk workflow version control; review pengenalan Git lebih awal tanpa mengganti mapping. |
| WD-13 | JavaScript | 2 | Debugging memperkuat skill; outcome perlu menilai diagnosis. |
| WD-14 | Deployment | 1 | Sesuai target SUPPORT; editorial Advanced bukan proficiency level. |
| WD-15 | Framework React | 2 | Integrasi frontend/API memadukan kompetensi. |
| WD-16 | Deployment | 1 | Capstone/release sesuai target support; bedakan level skill dari kompleksitas capstone. |

### UI/UX Designer

| ID | Primary skill | Baseline | Review outcome/urutan |
|---|---|---:|---|
| UX-01 | Riset pengguna | 1 | Konteks/problem mendahului riset. |
| UX-02 | Riset pengguna | 1 | Interview plan menerapkan metode dasar. |
| UX-03 | Riset pengguna | 2 | Sintesis adalah lompatan collection ke analysis. |
| UX-04 | Wireframing | 1 | IA/alur menyiapkan struktur. |
| UX-05 | Wireframing | 1 | Sketsa low-fidelity sebagai penerapan dasar. |
| UX-06 | Wireframing | 2 | Responsive/state variations menambah constraint. |
| UX-07 | Visual design & design system | 1 | Hirarki/typography adalah fondasi visual. |
| UX-08 | Visual design & design system | 2 | Komponen/sistem memerlukan konsistensi. |
| UX-09 | Prototyping Figma | 1 | Layout/komponen dasar. |
| UX-10 | Prototyping Figma | 2 | Clickable flow merangkai komponen. |
| UX-11 | Usability testing | 1 | Test design pada ceiling SUPPORT. |
| UX-12 | Usability testing | 1 | Facilitation menambah praktik, tetapi target SUPPORT 1. |
| UX-13 | Usability testing | 1 | Analysis lebih maju namun baseline sama pada ceiling 1. |
| UX-14 | Prototyping Figma | 2 | Iterasi berdasar test masuk akal setelah UX-11..13. |
| UX-15 | Prototyping Figma | 2 | Case study menyatukan proses; milestone pending. |
| UX-16 | Visual design & design system | 2 | Handoff/rationale menerapkan sistem ke tim. |

### Data Analyst

| ID | Primary skill | Baseline | Review outcome/urutan |
|---|---|---:|---|
| DA-01 | Spreadsheet | 1 | Menata data sebagai persiapan. |
| DA-02 | Spreadsheet | 2 | Formula ringkasan menaikkan penggunaan analitik. |
| DA-03 | Data cleaning & storytelling | 1 | Cleaning awal sesuai SUPPORT; mapping tetap APPROVED. |
| DA-04 | SQL | 1 | Tabel/relasi sebelum query. |
| DA-05 | SQL | 1 | Filter/sort/agregasi ialah query dasar. |
| DA-06 | SQL | 2 | Join/cardinality perlu reasoning lebih tinggi. |
| DA-07 | Statistik dasar | 1 | Deskriptif mendahului perbandingan. |
| DA-08 | Statistik dasar | 1 | Variasi/ketidakpastian menambah interpretasi; baseline tetap. |
| DA-09 | Statistik dasar | 2 | Business question menjadi desain analisis. |
| DA-10 | Visualisasi data | 1 | Pemilihan chart adalah fondasi komunikasi. |
| DA-11 | Visualisasi data | 2 | Dashboard mengintegrasikan visual. |
| DA-12 | Data cleaning & storytelling | 1 | Pola/insight tidak otomatis menaikkan evidence. |
| DA-13 | Data cleaning & storytelling | 1 | ETL/validasi berlabel Advanced, support ceiling tetap 1. |
| DA-14 | Visualisasi data | 2 | Dashboard keputusan memperluas skill visual. |
| DA-15 | Data cleaning & storytelling | 1 | Laporan terpadu tetap target SUPPORT. |
| DA-16 | Data cleaning & storytelling | 1 | Capstone level1 tidak berarti seluruh capstone dasar. |

Tidak ada angka yang diusulkan untuk diganti sekarang; alasan cukup untuk mengganti nilai belum ada sebelum definisi level diputuskan. Semua angka tetap PENDING_FINAL_APPROVAL. PROPOSED follow-up SME: definisi level; overlap WD-08/09; posisi Git WD-12; subprogress usability UX-11..13; SUPPORT cleaning outcomes DA-03/12/13/15/16; dan beda complexity capstone vs skill level. Setiap perubahan mendatang butuh rationale per ID dan approval terpisah. Primary mapping tidak berubah.

## 6. Quiz dan project policy

Rekomendasi baru PROPOSED/PENDING_APPROVAL. PRD draft/schema default bukan product approval.

| Policy | Existing source | Rekomendasi | Status |
|---|---|---|---|
| Quiz pass | PRD FR-LRN-011 dan DB default menyebut 70%; precedence OD-12 terbuka. | Pertahankan 70% sebagai kandidat; owner putuskan global/per-quiz override. | PROPOSED/PENDING_APPROVAL |
| Questions/attempt | Bank minimum 10 aktif; jumlah attempt belum final. | 10 soal/attempt dari bank >=10, snapshot soal/opsi; bank lebih besar bila variasi dibutuhkan. | PROPOSED/PENDING_APPROVAL |
| Timer | Schema time_limit/deadline ada, policy belum final. | No timer awal (NULL); aksesibel; jika timer dipilih, snapshot deadline pada attempt. | PROPOSED/PENDING_APPROVAL |
| Quiz retake | PRD FR-LRN-010: maksimal 3 per hari kalender WIB; started attempt dihitung; kelulusan yang sudah diraih tidak hilang. | Pertahankan 3/day; tidak tambah cooldown antar hari. Sahkan reset/timezone edge cases. | Draft PRD rule; precedence OD-12 pending |
| Feedback | FR-LRN-012 minta hasil per soal, schema tidak punya explanation (GAP-05). | Score/correctness setelah attempt terminal; rationale hanya bila konten/schema disetujui. | PROPOSED; explanation PENDING_APPROVAL |
| Answer-key disclosure | Belum final. | Jangan expose saat IN_PROGRESS; tampilkan jawaban/rationale hanya setelah attempt selesai. | PROPOSED/PENDING_APPROVAL |
| Revision cap | FR-MEN-003: 1 submit + 3 revisi (`max_attempts=4`); precedence setting/schema OD-12. | Maks 4 total submission; enforce setelah owner putuskan precedence setting vs snapshot per-row. | PROPOSED/PENDING_APPROVAL |
| Mentor SLA | FR-MEN-004: 3 hari kerja WIB; kalender libur OD-10. | 3 hari kerja dari submitted_at; tetapkan Mon-Fri WIB/libur nasional sebelum enforce. | Draft PRD rule; kalender PENDING_APPROVAL |
| PATH_DONE/certificate | OD-17 unresolved; PRD menyebut enrollment complete lalu certificate. | Gate check; ubah enrollment COMPLETED + insert ISSUED certificate atomik/idempotent; emit event sesudah commit dengan certificate reference. Async event perlu outbox/retry idempotent. | PROPOSED/PENDING_APPROVAL |

## 7. Dependencies

Owner perlu mengesahkan version registry/milestone lifecycle; definisi learning level/evidence; 48 level baseline dan 12 placements; quiz, revision, SLA dan OD-17; PRD/AC termasuk roadmap-to-all-skill-results. Setelah itu review migration final. Migration/seed execution tetap memerlukan approval terpisah.
