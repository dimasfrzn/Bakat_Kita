# Ringkasan Phase 2 — Curriculum Mapping

> **Status: HISTORICAL / SUPERSEDED.** Ringkasan ini merekam rancangan 48 modul Phase 2, bukan kurikulum atau keputusan aktif. Target 16 modul/path telah digantikan oleh `DECISION_LOG.md` K-02; gunakan Decision Log dan proposal database/API aktif untuk keputusan terbaru. Isi mapping dipertahankan sebagai rekam editorial.

## Baseline produk

- Career Discovery **opsional**; peserta dapat memilih Career Path mandiri dan tidak memerlukan hasil Discovery untuk enrollment.
- Skill Assessment **wajib** sebelum enrollment. Setiap skill memakai delapan soal penuh dalam attempt skill tersebut.
- Tiga Career Path, masing-masing target **16 modul**, total rancangan **48 modul**.

## Data aktual yang dipakai

- Web Developer (Frontend), path ID 1: skill IDs 1–6, enam relasi.
- UI/UX Designer, path ID 2: skill IDs 7–11, lima relasi.
- Data Analyst, path ID 3: skill IDs 12–16, lima relasi.
- Total 16 relasi aktual. Nama, target, bobot dan prerequisite ada di [Inventaris Career Path/Skill](CAREER_PATH_SKILL_INVENTORY.md).
- Database tidak mempunyai prerequisite untuk 16 skill tersebut; dependency kurikulum adalah usulan.

## Rancangan 48 modul

| Career Path | Jumlah | Dokumen |
|---|---:|---|
| Data Analyst | 16 | [Kurikulum Data Analyst](DATA_ANALYST_CURRICULUM.md) |
| UI/UX Designer | 16 | [Kurikulum UI/UX Designer](UI_UX_DESIGNER_CURRICULUM.md) |
| Web Developer (Frontend) | 16 | [Kurikulum Web Developer](WEB_DEVELOPER_CURRICULUM.md) |
| **Total** | **48** | — |

Ketiga dokumen kurikulum mencantumkan module number/code/title, path, skill aktual, tujuan/outcome, level, estimated duration, prerequisite module, materi, latihan praktik, quiz/evaluasi, project relevan dan completion criteria. Semua isi kurikulum adalah proposal untuk review, bukan konten siap publish.

## Temuan schema dan API

Skema saat ini **tidak cukup** menampung rancangan 16 modul/path: `modules.primary_skill_id` hanya satu skill; generated unique key `uqg_modules_1` hanya mengizinkan satu modul aktif per skill/class. Path aktual memiliki 5 atau 6 skills. Tidak ada `module_skills` atau `module_prerequisites`; `roadmap_items` hanya menyimpan scalar gap/priority, dan API Skill Gap/Roadmap membaca primary skill. Diperlukan rancangan perubahan schema dan dampak API; lihat [Database impact](CURRICULUM_DATABASE_IMPACT.md) serta [API impact](CURRICULUM_API_IMPACT.md).

DB development saat pemeriksaan memiliki 0 classes, modules, materials, quizzes, projects, enrollments dan roadmaps. Kurikulum belum disimpan atau di-seed.

## Open decisions prioritas

1. Multi-skill per modul, skill yang dapat berulang antar modul, dan arti `primary_skill_id`.
2. Urutan linear/bercabang dan sumber prerequisite.
3. Agregasi skill gap/priority pada module multi-skill dan aturan level setelah completion.
4. Jumlah/standar materi, quiz, pass/retry, project wajib, rubric/mentor review, completion module/path dan certificate.
5. Sinkronisasi PRD dengan assessment wajib, 8 soal penuh, 16 modul/path, Career Discovery opsional.

Daftar lengkap: [Phase 2 Open Decisions](PHASE_2_OPEN_DECISIONS.md).

## Batas pekerjaan

Hanya dokumen Markdown di `docs/srs/phase-2-curriculum/` dibuat. Tidak ada source, API, PRD, schema, migration, seed, package, konfigurasi, atau data database yang diubah. Tidak ada implementasi atau seed kurikulum.

