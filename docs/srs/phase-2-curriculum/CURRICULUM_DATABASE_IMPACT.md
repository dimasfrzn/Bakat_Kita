# Curriculum Database Impact Analysis

> **Status: HISTORICAL READ-ONLY ANALYSIS.** Rekomendasi pada dokumen ini menilai baseline Phase 2 lama, termasuk 16 modul/path; keputusan aktif ada di `DECISION_LOG.md` K-01–K-42 dan `DATABASE_DESIGN_PROPOSAL.md`. K-41/K-42 adalah keputusan desain terbaru; temuan schema adalah snapshot audit, bukan rancangan database terbaru atau bukti implementasi keputusan tersebut.

Read-only audit terhadap MySQL `bakatkita_dev`, migrations 0001–0008, schema contract, seeds dan API. Tidak ada migration yang dibuat/dijalankan.

| Kebutuhan | Struktur saat ini | Kecukupan | Rekomendasi |
|---|---|---|---|
| 16 modul/path | `modules` memiliki `class_id`, `career_path_id`, `primary_skill_id`; FK path-skill; unique generated `(class_id, primary_skill_id)` aktif | **Tidak memadai** untuk 16 modul dengan 5 atau 6 skill: unique key mengizinkan hanya satu modul aktif per skill dalam sebuah kelas. DB belum berisi classes/modules | Sebelum implementasi, desain migration yang memungkinkan skill berulang pada modul; evaluasi drop/ubah `uqg_modules_1` dan pengganti uniqueness yang benar (contoh `(class_id,position)`) |
| Relasi modul ke satu skill | `modules.primary_skill_id NOT NULL` | Memadai untuk tepat satu skill per module | Dapat dipertahankan sebagai skill utama untuk backward compatibility, bila pemilik mendefinisikan konsepnya |
| Modul ke beberapa skill | Tidak ada `module_skills` | **Tidak didukung**; module hanya primary skill | Disarankan junction `module_skills` berisi module/path/class/skill dengan FK komposit memastikan path/class/skill konsisten. Pertahankan primary skill atau migrasi pembacaan API setelah kontrak diputuskan |
| Modul dengan skill sama berulang | unique aktif per class+primary_skill mencegah duplikasi skill | **Tidak didukung** | Perlu migration untuk mengganti unique key; tentukan apakah satu modul boleh mengulang skill dan apa aturan inactive modules |
| Module prerequisite | Hanya `skill_prerequisites(career_path_id, skill_id, prerequisite_skill_id)` | Tidak menyimpan hubungan langsung modul→modul; actual `skill_prerequisites` kosong | Untuk graf eksplisit/cabang, usulkan `module_prerequisites` dengan FK komposit ke module dalam kelas yang sama dan validasi acyclic di aplikasi. Alternatif: urutan linear memakai `position`, tanpa hubungan prerequisite tersimpan, setelah keputusan produk |
| Materi | `materials` terkait satu `module_id`, `position`, type TEXT/VIDEO_LINK/FILE | Struktur cukup untuk item materi dasar; tidak mengatur jumlah/kelengkapan/sequence completion secara lengkap | Konten butuh data authoring; aturan material count, akses dan completion tetap aplikasi. File type bergantung `files`/storage yang belum terintegrasi |
| Quiz | Satu `quizzes` per module (UNIQUE module), `pass_percent`, `questions_per_attempt`; questions/options | Struktur mendukung quiz single per module dan pilihan; database aktual 0 | Memadai untuk baseline sederhana satu quiz, tetapi content absent. Needs keputusan jumlah soal per attempt/time limit, explanation, retry rules. Jika multi quiz/module perlu ubah schema |
| Project | projects terkait module; rubrics/rubric criteria | Struktur dasar project/rubric ada; database aktual 0 | Alur upload/review belum tersedia. Putuskan project mandatory/mastered/completion |
| Personalized roadmap | `roadmaps`, `roadmap_items` dengan scalar `gap`, `priority`, `mastered`; assessment attempt nullable | Mendukung roadmap snapshot dasar; tak mendukung representasi langsung multi-skill coverage per module | Perlu kontrak agregasi gap/prioritas module bila multi-skill; simpan snapshot terjelaskan (atau tabel snapshot skill per item) jika hasil harus dapat diaudit |
| Module progress | satu row per enrollment/module; status/is_mastered | Cukup melacak satu status per modul, bukan per skill yang dicapai dalam modul multi-skill | Jika modul multi-skill, tentukan apakah penyelesaian modul otomatis memberi level target untuk setiap mapped skill atau perlu penilaian terpisah |
| 8 soal/skill assessment | question/options; attempts/answers/results; migration 0008 snapshots | Mendukung 8 pilihan soal per attempt pada route per-skill; seed 8/skill aktif; snapshot tersedia | Tetap pastikan kontrak bahwa setiap skill diselesaikan sebagai satu assessment dengan semua 8 soal; jangan ubah formula/level |

## Formula dan aturan yang sudah ada

- `QUESTIONS_PER_SKILL = 8`. Skor skill aktual = `correct_count / total_count × 100`, tanpa rounding sebelum level mapping. Range: 0–24 → level 0; 25–49 → level 1; 50–74 → level 2; 75–100 → level 3.
- `effectiveLevel = max(assessmentLevel, moduleLevel)`. Jika tidak ada result/progress, helper API memperlakukan keduanya sebagai 0.
- `gap = max(targetLevel - effectiveLevel, 0)` dan `priority = gap × weight`.
- Actual `path_skills`: CORE target 2 weight 2.00, SUPPORT target 1 weight 1.00. Actual prerequisite edges kosong.
- Roadmap helper memprioritaskan `priority` menurun, lalu module position dan ID menaik di antara modul yang prerequisite skill-nya siap.
- Retake helper memakai 168 jam setelah `completed_at`, dan API lookup per user/path/skill.

Formula di atas dicatat dari kode aktual dan tidak diubah dalam rancangan Phase 2.

## Bentuk relasi yang perlu ditinjau (bukan migration final)

```text
classes 1---N modules
modules N---M skills melalui module_skills
modules N---M modules melalui module_prerequisites (opsional bila branching dipilih)
modules 1---N materials
modules 1---0..1 quizzes (sesuai unique saat ini)
modules 1---N projects (konfirmasi cardinality)
enrollment 1---1 roadmap 1---N roadmap_items 1---1 module_progress
```

Rancangan bridge harus menutup konsistensi: modul harus dari kelas/path yang sama dengan skill yang terpetakan. FK komposit yang tersedia pada `classes(id,career_path_id)`, `modules(id,class_id)`, dan `path_skills(career_path_id,skill_id)` memberi pola, tetapi PK/unique tambahan yang diperlukan harus ditinjau saat merancang migration. Jangan membuat migration sampai data model dan backfill strategi disetujui.

## Efek terhadap integritas

- Migration 0001–0008 tidak boleh diedit; bila desain final membutuhkan relasi/kunci tambahan, gunakan migration baru setelah approval dan test kontrak.
- `module_skills` tidak boleh menghasilkan skill yang bukan bagian path. Test integrasi wajib memverifikasi mismatch class/path/skill ditolak.
- Graph `module_prerequisites` perlu diuji acyclic pada save/publish, sebab FK tidak mencegah siklus.
- Pergeseran dari primary skill ke multi-skill mengubah arti data lama dan query. Backfill harus menghubungkan primary skill yang ada ke junction, tanpa menghapus data. Belum ada row modules aktual sehingga belum ada backfill konten saat ini, tetapi migration harus aman untuk lingkungan masa depan.

