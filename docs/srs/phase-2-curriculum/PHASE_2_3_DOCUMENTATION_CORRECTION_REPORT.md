# Phase 2.3 Documentation Correction and Implementation Readiness

> **Status:** laporan historis koreksi dokumentasi Phase 2.3; bukan keputusan aktif atau izin implementasi. Keputusan aktif ada di `DECISION_LOG.md` K-01–K-42; K-41/K-42 ditambahkan setelah koreksi ini dan tidak mengubah catatan historis di bawah. Laporan ini tidak mengubah PRD, source aplikasi, schema, database, migration, atau seed.

## 1. Cakupan

Lima dokumen kontrak Phase 2.3 ditinjau dan diperbarui:

- [CURRICULUM_SPECIFICATION.md](CURRICULUM_SPECIFICATION.md)
- [BUSINESS_RULES.md](BUSINESS_RULES.md)
- [DATABASE_TECHNICAL_DESIGN.md](DATABASE_TECHNICAL_DESIGN.md)
- [API_CONTRACT.md](API_CONTRACT.md)
- [IMPLEMENTATION_CHECKLIST.md](IMPLEMENTATION_CHECKLIST.md)

Dokumen ini adalah laporan baru. PRD dan source Phase 1/2 menjadi referensi, bukan target edit.

## 2. Koreksi yang dilakukan

1. **HTTP assessment errors:** cooldown retake 168 jam = HTTP 429 Too Many Requests. Skill berbeda saat ada attempt IN_PROGRESS pada user/path = HTTP 409 Conflict. Resume attempt untuk skill sama tetap diperbolehkan. Global mapping API sekarang tidak menggolongkan cooldown sebagai 409.
2. **Gate implementasi:** checklist memisahkan migration design preparation, schema impact review, migration preflight, content/curriculum approval, migration execution, seed execution, dan post-migration validation. A-C dapat dipersiapkan sebelum approval konten final. E-F tetap BLOCKED sampai approval prasyarat selesai; validasi G menunggu migration dan, untuk cek seed, seed.
3. **Kurikulum:** 48 primary-skill mappings yang telah disetujui tetap dipertahankan. Semua 48 angka level baseline dipertahankan apa adanya dan kini berstatus PENDING_FINAL_APPROVAL. Milestone placements tetap PENDING_APPROVAL.
4. **Benchmark editorial:** bagian kurikulum mengacu ke halaman resmi The Odin Project, Google UX Design Certificate, serta halaman program IBM Data Analyst dan Meta Front-End Developer di Coursera. Benchmark hanya bahan editorial untuk urutan belajar/praktik/proyek; tidak menyatakan afiliasi, lisensi, endorsement, atau kesetaraan sertifikasi.
5. **Konsistensi:** aturan snapshot/serial attempt, cooldown, quiz dan materi, empat milestone per path, approval project non-milestone, completion/certificate, roadmap linear, identity manifest, dan batas constraint database dicocokkan lintas dokumen.

## 3. Keputusan yang disepakati dan dipertahankan

- Career Discovery/RIASEC opsional; Skill Assessment wajib untuk semua skill path sebelum enrollment/roadmap aktif (keputusan Phase 2.3, masih perlu diselaraskan dengan PRD).
- Delapan soal per skill, snapshot teks pertanyaan/semua opsi/urutan, serta scoring dan pemetaan level sesuai BUSINESS_RULES.
- Path memiliki 16 modul, roadmap linear menurut `modules.position`; skill gap/priority tidak mengubah urutan.
- Mapping primary skill 48 modul APPROVED. CORE target/weight = 2/2.00; SUPPORT = 1/1.00. Supporting skill tidak memberi mastery otomatis.
- Hanya empat milestone per path (12 total) yang butuh submission dan mentor approval untuk path completion. Non-milestone project record tidak otomatis menjadi completion gate.
- Completion/certificate eligibility mensyaratkan semua 16 modul, 4 milestone terpilih yang approved, serta materi, quiz, dan aktivitas lain yang secara eksplisit wajib.
- Quiz: 3-4 materi/modul; satu quiz/modul; minimal 10 soal aktif/bank; empat opsi/soal; tepat satu jawaban benar.

## 4. Keputusan dan approval yang masih pending

- **PENDING_FINAL_APPROVAL:** 48 numeric module levels sebagai proposal baseline. Tidak ada angka yang diubah pada koreksi ini.
- **PENDING_APPROVAL:** posisi 12 milestone project di dalam modul.
- **PENDING_APPROVAL:** quiz pass threshold, jumlah soal per attempt, timer, retake, feedback, dan kapan answer key boleh terlihat. Default schema 70 bukan approval produk.
- **PENDING_APPROVAL / NEEDS_VERIFICATION:** level evidence dari modul selesai; makna `roadmap_items.gap`, `priority`, `mastered`; aktivitas non-milestone yang wajib per modul; revisi submission dan SLA review; event `PATH_DONE` dan urutan penerbitan certificate/badge.
- **PRD alignment:** FR-SA-007 masih mengizinkan assessment dilewati; OD-01 dan FR-CLS-004 berselisih tentang 15/16 modul serta satu modul per skill; FR-CLS-004 memakai bobot rubrik lama; FR-CLS-005 meminta graph prerequisite sementara rancangan Phase 2.3 memakai roadmap linear tanpa module prerequisite graph; FR-LRN-005 mensyaratkan project approved di setiap modul. PRD belum diubah.
- **Migration design approval:** perubahan uniqueness module, companion identity table, dan penguatan composite FK assessment snapshot perlu final design/impact/rollback review. Tidak ada migration dibuat.

## 5. Risiko dan dependency sebelum migration

- Unique aktif saat ini pada `(class_id, primary_skill_id)` bertentangan dengan 16 modul/path dan pengulangan primary skill. Perubahan constraint harus mempertahankan FK/ownership dan punya strategi rollback yang valid.
- `modules` tidak memiliki editorial natural key. Idempotensi seed butuh identity strategy yang disetujui; jangan memakai development IDs atau judul sebagai identitas stabil.
- Schema tidak menyimpan flag milestone. Penempatan milestone tetap pending; jangan menanam marker ke seed sebelum disetujui.
- Composite FK answer ke opsi snapshot adalah penguatan integritas yang diusulkan, bukan kebutuhan migrasi yang telah disetujui; analisis dampak FK yang ada dan data preflight diperlukan.
- Seed PUBLISHED harus memiliki mentor/class valid serta konten yang lolos aturan dan approval. Audit sebelumnya mencatat belum ada konten kelas; isi tidak boleh dianggap tersedia.
- Migration execution dan seed execution berisiko mengunci keputusan konten/PRD jika dilakukan sebelum approval. Keduanya tetap BLOCKED.

## 6. Checklist kesiapan implementasi

| Area | Kesiapan saat ini | Syarat berikutnya |
|---|---|---|
| Dokumentasi kontrak lintas dokumen | Dikoreksi; siap untuk review dokumen | Tinjau laporan dan kelima kontrak |
| A-C: desain, impact review, preflight | Dapat dimulai; belum dijalankan sebagai workstream baru pada koreksi ini | Catat desain, hasil schema impact, query/checklist preflight tanpa write |
| D: approval kurikulum/konten dan PRD | Belum lengkap | Sahkan level, milestone placements, kebijakan quiz, keputusan terbuka dan harmonisasi PRD |
| E: migration execution | **BLOCKED** | A-C lengkap, D approved, migration plan/rollback disetujui, izin eksekusi tersedia |
| F: seed execution | **BLOCKED** | E tervalidasi dan konten/manifest untuk data yang dipublish approved |
| G: post-migration validation | Belum dapat dimulai | Jalankan setelah E; validasi seed setelah F |
| Implementasi aplikasi/E2E | Belum dinyatakan siap | Migration/seed dan kontrak API disahkan, lalu implementasi dan test nyata |

**Status akhir:** proyek belum siap untuk migration execution, seed execution, atau klaim siap implementasi fitur karena approval wajib masih terbuka. Persiapan dokumentasi/desain dan pemeriksaan read-only dapat berjalan lebih dulu.

## 7. Validasi dokumentasi

Pemeriksaan lintas dokumen memastikan: 48 baris kurikulum; mapping primary skill berstatus APPROVED; 48 level numerik berstatus PENDING_FINAL_APPROVAL; level berada di bawah/hingga target skill dan monoton nondecreasing per primary skill; 12 milestone placements tetap pending; tidak ada konflik 409/429 pada cooldown versus attempt terbuka; serta workstream A-G dan gate BLOCKED tercantum. Tidak dijalankan lint/build aplikasi, migration, seed, atau operasi tulis database.

## Referensi benchmark editorial

- [The Odin Project - Full Stack JavaScript](https://www.theodinproject.com/paths/2)
- [Google UX Design Certificate](https://grow.google/certificates/ux-design/)
- [IBM Data Analyst Professional Certificate](https://www.coursera.org/professional-certificates/ibm-data-analyst)
- [Meta Front-End Developer Professional Certificate](https://www.coursera.org/professional-certificates/meta-front-end-developer)

Referensi ini untuk observasi desain pembelajaran saja, bukan klaim afiliasi atau kesetaraan.
