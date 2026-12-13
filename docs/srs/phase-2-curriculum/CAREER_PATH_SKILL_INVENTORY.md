# Inventaris Aktual Career Path dan Skill

**Sumber:** query SELECT ke `bakatkita_dev` pada 1 November 2026, seed `bakatkita-db/db/seeds/seed-career-paths.js`, migration 0002. Tidak ada database write.

| Career Path ID | Nama | Slug | Skill ID | Nama skill | Jenis | Target level | Bobot | Prerequisite aktual |
|---:|---|---|---:|---|---|---:|---:|---|
| 1 | Web Developer (Frontend) | `web-developer-frontend` | 1 | HTML & CSS | CORE | 2 | 2.00 | — |
| 1 | Web Developer (Frontend) | `web-developer-frontend` | 2 | JavaScript | CORE | 2 | 2.00 | — |
| 1 | Web Developer (Frontend) | `web-developer-frontend` | 3 | Framework React | CORE | 2 | 2.00 | — |
| 1 | Web Developer (Frontend) | `web-developer-frontend` | 4 | REST API & database dasar | CORE | 2 | 2.00 | — |
| 1 | Web Developer (Frontend) | `web-developer-frontend` | 5 | Git & GitHub | SUPPORT | 1 | 1.00 | — |
| 1 | Web Developer (Frontend) | `web-developer-frontend` | 6 | Deployment | SUPPORT | 1 | 1.00 | — |
| 2 | UI/UX Designer | `ui-ux-designer` | 7 | Riset pengguna | CORE | 2 | 2.00 | — |
| 2 | UI/UX Designer | `ui-ux-designer` | 8 | Wireframing | CORE | 2 | 2.00 | — |
| 2 | UI/UX Designer | `ui-ux-designer` | 9 | Prototyping Figma | CORE | 2 | 2.00 | — |
| 2 | UI/UX Designer | `ui-ux-designer` | 10 | Visual design & design system | CORE | 2 | 2.00 | — |
| 2 | UI/UX Designer | `ui-ux-designer` | 11 | Usability testing | SUPPORT | 1 | 1.00 | — |
| 3 | Data Analyst | `data-analyst` | 12 | Spreadsheet | CORE | 2 | 2.00 | — |
| 3 | Data Analyst | `data-analyst` | 13 | SQL | CORE | 2 | 2.00 | — |
| 3 | Data Analyst | `data-analyst` | 14 | Statistik dasar | CORE | 2 | 2.00 | — |
| 3 | Data Analyst | `data-analyst` | 15 | Visualisasi data | CORE | 2 | 2.00 | — |
| 3 | Data Analyst | `data-analyst` | 16 | Data cleaning & storytelling | SUPPORT | 1 | 1.00 | — |

## Rekonsiliasi

- Data aktual sesuai baseline: Data Analyst 5, UI/UX Designer 5, Web Developer (Frontend) 6; total **16 relasi path-skill**.
- ID path dan skill di atas adalah ID hasil query development saat audit, bukan ID yang boleh dipatok pada seed lintas lingkungan. Seed harus mengacu slug/nama unik, lalu mengambil ID dari DB.
- `skill_prerequisites` tidak memiliki relasi untuk 16 skill tersebut (hasil LEFT JOIN seluruhnya kosong). Urutan/prerequisite pada kurikulum Phase 2 karenanya adalah **usulan pembelajaran**, bukan keadaan database.
- Target/bobot saat ini cocok dengan isi seed: CORE target 2 weight 2; SUPPORT target 1 weight 1. Mempertahankan/mengubah angka tersebut tetap perlu approval pemilik produk bila jadi policy.
- Tidak ditemukan ID/nama skill tambahan dalam rancangan; module codes di dokumen kurikulum hanya kode editorial usulan, bukan key database.

