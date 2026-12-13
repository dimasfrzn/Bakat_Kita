# Phase 2 Open Decision Register

> **Status: HISTORICAL / SUPERSEDED.** Register ini merekam isu terbuka pada baseline Phase 2 lama. Target 16 Modules per Career Path / 48 Modules telah digantikan oleh `DECISION_LOG.md` K-02 (50 Modules); keputusan aktif dan sumber kebenaran saat ini ada di `DECISION_LOG.md` K-01–K-42. K-41/K-42 menyelesaikan sebagian isu desain yang dicatat kemudian; isi register di bawah dipertahankan sebagai rekam historis dan bukan daftar keputusan aktif.

Baseline yang **sudah ditetapkan dalam prompt Phase 2**: Career Discovery opsional; peserta memilih path mandiri; skill assessment wajib sebelum enrollment; 8 soal penuh untuk setiap skill; target 16 modul untuk setiap path (48 total). Keputusan itu diperlakukan sebagai baseline Phase 2, bukan diubah oleh draft PRD.

| ID | Keputusan terbuka | Bukti/fakta | Rekomendasi untuk ditinjau (bukan keputusan) |
|---|---|---|---|
| OD-P2-01 | Apakah satu modul boleh memetakan banyak skill? | Produk mengizinkan multi-skill; DB hanya `primary_skill_id` | Tambah bridge `module_skills`; pertahankan primary skill sebagai label prioritas bila perlu |
| OD-P2-02 | Apakah skill yang sama boleh muncul pada beberapa modul? | 16 modul/path melampaui 5/6 skill; unique generated module primary skill saat ini mencegah duplikasi | Longgarkan uniqueness berdasarkan kelas/skill; ganti dengan unique posisi (atau code) per kelas |
| OD-P2-03 | Urutan 16 modul: linear atau bercabang? | Tidak ada `module_prerequisites`; actual `skill_prerequisites` kosong | Pilih graph modul eksplisit jika ingin cabang; jika linear, posisi dapat menjadi gate, namun perlu menentukan cara roadmap memprioritaskan |
| OD-P2-04 | Prerequisite kurikulum final per modul | Seed DB tidak menyimpan prerequisite skill | Review dependency dalam curricula, validasi acyclic dan akses pengguna |
| OD-P2-05 | Target level per skill | Actual CORE=2, SUPPORT=1; 0–3 level dari PRD | Pertahankan mapping seed sebagai draft sampai owner/content reviewer menyetujui target kompetensi |
| OD-P2-06 | Bobot tiap skill | Actual CORE=2.00, SUPPORT=1.00 | Confirm bobot mencerminkan business priority; jangan ganti di dokumen seed |
| OD-P2-07 | Cara mengagregasi skill gap ke modul multi-skill | `roadmap_items` hanya satu gap/priority per modul; helper menghitung gap skill per skill | Tentukan max/sum/weighted/priority per skill set; jangan mengubah formula gap skill `max(target-effective,0)` dan priority `gap*weight` tanpa persetujuan |
| OD-P2-08 | Apakah status module COMPLETED menaikkan effective level untuk semua mapped skills? | API saat ini memberi level via satu `primary_skill_id`; DB belum ada module skill relation | Definisikan mastery mapping, evidence/assessment yang diterima, serta perilaku module skill secondary |
| OD-P2-09 | Durasi final per modul/path | Tidak ada durasi kolom module atau target di PRD yang diperiksa | Estimasi durasi kurikulum ditinjau mentor/pemilik konten, lalu putuskan apakah penyimpanan diperlukan |
| OD-P2-10 | Jumlah dan tipe materi per modul | PRD draft meminta 3–4 materi/modul; DB table tersedia tetapi data aktual 0 | Konfirmasi minimum 3–4; standar format, durasi, caption/transkrip dan lisensi |
| OD-P2-11 | Quiz: jumlah per modul, soal per attempt, time limit, passing score, retake | Schema satu quiz/module, `questions_per_attempt` required; seed setting pass 70; tidak ada quiz actual | Tetapkan apakah 1 quiz/module dan min 10 soal bank sesuai PRD; aturan nilai dan retry harus konsisten dengan setting/kolom snapshot |
| OD-P2-12 | Project wajib/opsional, jumlah dan hubungan terhadap mastered module | Schema project/rubric tersedia; PRD memiliki perbedaan aturan project pada mastered module | Tegaskan project wajib untuk lulus module/path/certificate dan aturan mastered vs exemption |
| OD-P2-13 | Completion criteria module | PRD draft: materi, quiz PASSED, project APPROVED (materi/quiz bisa opsional untuk mastered); tidak ada API implementasi | Ratifikasi urutan dan kondisi completion; jangan mulai progress logic sebelum kriterianya final |
| OD-P2-14 | Mentor memvalidasi project dan rubric | Role/table ada, route/workflow mentor tidak ada | Tentukan kualifikasi/verifikasi reviewer, feedback, SLA, revisi dan fallback |
| OD-P2-15 | Syarat Career Path selesai dan sertifikat | PRD draft mencakup semua module completion plus certificate; implementation/API absent | Sahkan apakah seluruh project wajib, bagaimana revisi dan kapan certificate terbit |
| OD-P2-16 | Roadmap ranking/tie-break ketika modul multi-skill | Existing helper orders by skill prerequisites and scalar priority then position; policy status | Definisikan aggregate priority, readiness, stable tie-break, apakah boleh melewati module mastered |
| OD-P2-17 | Path skill prerequisite vs module prerequisite | Schema `skill_prerequisites` tersedia namun tidak ada link module | Putuskan satu source of truth atau aturan pemetaan antar keduanya; hindari dua graph berbeda |
| OD-P2-18 | `primary_skill_id` status setelah junction ditambah | Enrollment, skill gap dan roadmap queries bergantung kolom ini | Keep as required primary facet atau migrate semua queries to bridge; perlu compatibility dan backfill policy |
| OD-P2-19 | Assessment completion attempt identity | API memiliki attempt per skill; baseline menyebut assessment seluruh skills | Putuskan apakah path assessment adalah kumpulan attempt independen atau aggregate/path attempt; snapshot/retake/cooldown semantics |
| OD-P2-20 | Content approval dan hak penggunaan | Fixture assessment berlabel demo/review manusia; kurikulum belum approved | Tetapkan subject expert, editorial QA, accessibility, source/licensing dan publishing state |
| OD-P2-21 | Retake 8 soal per skill sebagai aturan path-wide | Kode sekarang menerapkan cooldown 168 jam per user/path/skill; baseline wajib semua skill namun tidak menyatakan cooldown lintas path attempt | Confirm apakah satu skill dapat diulang sementara skill lain selesai dan kapan seluruh path dianggap siap enrollment |

## Konflik PRD yang harus direkonsiliasi

- **Assessment mandatory:** baseline Phase 2 ini mewajibkan assessment seluruh skill sebelum enrollment. PRD `FR-SA-007` saat ini menyebut assessment dapat dilewati dan roadmap dibuat dengan level 0. Revisi PRD diperlukan; jangan menafsirkan skip sebagai kebijakan saat ini.
- **Jumlah modul:** PRD OD-01 menyimpan konflik sumber 15/16; keputusan Phase 2 menetapkan 16 per path, total 48. Perbarui baseline PRD melalui approval formal nanti.
- **Assessment question count:** PRD OD-05 mencatat proposal 5 dari minimal 8; Phase 2 menetapkan 8 penuh per skill. Database saat ini punya 8 aktif per skill dan endpoint memakai `QUESTIONS_PER_SKILL`; pastikan PRD disinkronkan.
- **Career Discovery optional:** sesuai baseline Phase 2 dan PRD journey opsional; pemilihan path mandiri harus tersedia.
- **Satu modul satu skill:** tidak boleh diasumsikan. Schema saat ini memaksakan satu `primary_skill_id` serta unique satu modul per skill/kelas; perlu revisi schema/API untuk rancangan 16 modul.

