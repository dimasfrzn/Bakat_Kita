# Phase 04.1 — Gate 4 Read-Only Migration Preflight Report

## 1. Tujuan, status, dan kesimpulan

| Field | Value |
|---|---|
| Versi | 1.0 |
| Tanggal | 2026-12-02 |
| Target yang diminta | `bakatkita_dev` |
| Target terhubung | Tidak ada koneksi dibuat |
| Status preflight | `BLOCKED — READ-ONLY ACCESS NOT GUARANTEED` |

Preflight berhenti sebelum koneksi database. Konfigurasi lokal yang tersedia menggunakan `DB_USER=root`, `DB_PASSWORD` tidak diatur, dan tidak menunjukkan akun khusus read-only. Hak efektif akun tersebut tidak diperiksa karena hal itu memerlukan koneksi. Dengan demikian, akses baca-saja tidak dapat dijamin dan syarat stop dalam otorisasi berlaku.

**Rekomendasi:** target belum dapat dinyatakan siap untuk migration review. Tidak ada klaim tentang keadaan aktual `bakatkita_dev`, server, ledger, schema, indexes, atau data. Laporan ini mencatat alasan berhenti dan bukti repository yang dapat dikumpulkan tanpa koneksi.

## 2. Otorisasi dan identitas target

PO mengotorisasi read-only preflight untuk `bakatkita_dev`, namun melarang semua DDL/DML dan eksekusi migration. Tidak ada koneksi yang dibuat.

| Item | Observasi | Disposition |
|---|---|---|
| Target pada konfigurasi lokal | `DB_NAME=bakatkita_dev` | `PASS — CONFIGURATION ONLY` |
| Host/port konfigurasi | `127.0.0.1:3306` | `PASS — CONFIGURATION ONLY` |
| Akun konfigurasi | `DB_USER=root`; `DB_PASSWORD` tidak diatur | `BLOCKED — READ-ONLY GRANTS UNVERIFIED` |
| Nama database aktual | Tidak diperoleh; tidak ada koneksi | `BLOCKED` |
| Identitas koneksi aktual | Tidak ada sesi database | `BLOCKED` |
| Versi server aktual | Tidak diperoleh | `BLOCKED` |
| Engine aktual `classes`/`enrollments` | Tidak diperoleh | `BLOCKED` |

Nilai konfigurasi di atas berasal dari file environment lokal dan tidak membuktikan target yang sedang berjalan. Tidak ada password, token, atau secret yang dicatat dalam laporan.

## 3. Metode dan bukti yang dikumpulkan

Pemeriksaan dibatasi pada pembacaan file repository dan konfigurasi lokal yang disanitasi. Tidak ada query SQL, koneksi driver, CLI database, runner migration, preflight script, atau perintah yang dapat mengubah database yang dijalankan.

Sumber statis yang dibaca:

- `bakatkita-db/db/migrations/0001–0011`, termasuk migration baru `0011_parent_candidate_keys.sql`.
- `bakatkita-db/db/lib.js` dan `bakatkita-db/db/migrate.js` untuk format penamaan, urutan, checksum, dan perilaku runner.
- `bakatkita-db/db/contract/schema-contract.json` dan `target-schema-contract.json`.
- `docs/phase-04/PHASE_04_1_PARENT_CANDIDATE_KEY_MIGRATION_SPEC.md`.
- `docs/phase-04/PHASE_04_1_MIGRATION_PLAN.md` dan `PHASE_04_1_OPERATIONAL_REVIEW.md` untuk bukti historis kesiapan operasional.

`schema-contract.json` mendeskripsikan snapshot terisolasi MySQL 8.4.3 setelah migration 0001–0010; contract tersebut bukan bukti keadaan target live. `target-schema-contract.json` adalah desain dengan status `DESIGNED_WITH_OPEN_ITEMS` / `PENDING_IMPLEMENTATION`, bukan schema terpasang.

## 4. Pemeriksaan migration ledger

Repository berisi urutan migration bernomor `0001–0011`; migration `0011_parent_candidate_keys.sql` ada sebagai file, dan secara lokal mendefinisikan dua unique key PO-PS-01. Itu hanya fakta repository.

| Pemeriksaan | Hasil | Disposition |
|---|---|---|
| Ledger target dapat dibaca | Tidak; tidak ada koneksi | `BLOCKED` |
| `0001–0010` ada dan berstatus `APPLIED` | Tidak dapat diverifikasi terhadap target | `BLOCKED` |
| Nama/checksum ledger cocok dengan file repository | Tidak diperiksa | `BLOCKED` |
| Gap, status `FAILED`/`RUNNING`, atau mismatch | Tidak diketahui | `BLOCKED` |
| Status `0011` di ledger | Tidak diketahui; tidak mengasumsikan absent | `BLOCKED` |

Tidak ada perubahan atau perbaikan ledger. Migration `0011` **TIDAK dieksekusi**.

## 5. Schema aktual, index, dan collision

Tidak ada definisi aktual dari database target yang dibaca. Informasi di bawah adalah bukti historis/static repository saja, bukan hasil preflight target.

| Pemeriksaan target | Status |
|---|---|
| Keberadaan kolom, tipe, signedness, nullability, dan engine pada `classes`/`enrollments` | `BLOCKED — NOT INSPECTED` |
| PK, unique keys, indexes, dan foreign keys aktual | `BLOCKED — NOT INSPECTED` |
| Collision target untuk `uq_classes_id_curriculum_version` | `BLOCKED — NOT INSPECTED` |
| Collision target untuk `uq_enrollments_id_class_curriculum_version` | `BLOCKED — NOT INSPECTED` |
| Exact ordered unique tuple telah ada di target dengan nama lain | `BLOCKED — NOT INSPECTED` |

Migration repository `0009` secara statis mendefinisikan kolom terkait sebagai `BIGINT UNSIGNED`; `curriculum_version_id` nullable pada tabel terkait. Migration 0009 juga memiliki unique key lain dengan tuple berbeda/lebar. Pemeriksaan nama dalam deklarasi checked-in tidak menggantikan pencarian object pada target.

## 6. Feasibility data

Tidak ada query agregat atau pemeriksaan data dijalankan.

| Pemeriksaan | Hasil | Disposition |
|---|---|---|
| Duplikasi `(id, curriculum_version_id)` pada `classes` | Tidak diketahui | `BLOCKED — NOT QUERIED` |
| Duplikasi `(id, class_id, curriculum_version_id)` pada `enrollments` | Tidak diketahui | `BLOCKED — NOT QUERIED` |
| Distribusi NULL `curriculum_version_id` | Tidak diketahui | `BLOCKED — NOT QUERIED` |
| Relasi orphan/tidak konsisten | Tidak diketahui | `BLOCKED — NOT QUERIED` |
| Row counts dan ukuran aktual tabel | Tidak diketahui | `BLOCKED — NOT QUERIED` |

Keberadaan `id` sebagai PK dalam migration source tidak digunakan untuk menyimpulkan hasil aktual target.

## 7. Backup, operasi, dan recovery

Migration Plan §7 serta Operational Review menyatakan backup/restore readiness target, bukti restore verification, owner, retention/recovery objectives, dan approval belum ditetapkan atau belum diverifikasi. Migration Plan §8 mensyaratkan stop dan rekonsiliasi untuk partial DDL; ia tidak membuktikan target-specific recovery capability.

| Area | Bukti yang tersedia | Disposition |
|---|---|---|
| Backup target dan recency | Tidak ada bukti target yang dikumpulkan | `UNKNOWN / OPEN` |
| Restore verification/acceptance | Belum tersedia dalam bukti yang dibaca | `OPEN / NOT VERIFIED` |
| Backup/restore owner dan approver | Belum ditetapkan dalam bukti yang dibaca | `OPEN` |
| Maintenance window | Tidak ada bukti | `UNKNOWN / OPEN` |
| Resource, lock, dan table rebuild impact target | Tidak diukur | `UNKNOWN / OPEN` |
| Prosedur recovery partial DDL pada target | Kerangka statis ada; target-specific procedure/evidence tidak ada | `OPEN / NOT VERIFIED` |

Tidak ada backup atau restore operation yang dimulai.

## 8. Ringkasan disposition per pemeriksaan

| Check | Disposition | Dasar |
|---|---|---|
| C1 — Akses read-only terjamin | `FAIL / STOP` | Akun konfigurasi `root`; hak read-only tidak dapat dijamin tanpa koneksi/grant evidence. |
| C2 — Target identity aktual | `BLOCKED` | Tidak ada koneksi; hanya konfigurasi target yang diketahui. |
| C3 — Server version/engine | `BLOCKED` | Memerlukan inspeksi target yang tidak dilakukan. |
| C4 — Migration ledger dan checksum | `BLOCKED` | Ledger tidak dibaca. |
| C5 — Schema/index/FK dan nama collision | `BLOCKED` | Schema target tidak dibaca. |
| C6 — Data feasibility | `BLOCKED` | Query data tidak dijalankan. |
| C7 — Backup/recovery/operational readiness | `OPEN / NOT VERIFIED` | Bukti operasional target tidak tersedia; catatan statis menandai gap. |
| C8 — Migration 0011 execution | `NOT PERFORMED` | Eksekusi dilarang oleh otorisasi. |

**Overall:** `BLOCKED — PREFLIGHT NOT COMPLETED`. Tidak ada hasil PASS untuk keadaan database aktual.

## 9. Batas cakupan dan operasi

- Tidak ada koneksi database atau query yang dilakukan.
- Tidak ada DDL/DML, perubahan schema/data/ledger, atau perbaikan.
- Migration `0011_parent_candidate_keys.sql` tidak dieksekusi.
- Tidak ada test, build, deployment, atau operasi Git.
- Laporan ini tidak menyatakan database target siap, tidak mengubah Gate, dan tidak memberi otorisasi eksekusi.

Preflight dapat dipertimbangkan kembali hanya setelah tersedia metode/identitas koneksi yang hak bacanya dapat dijamin, lalu otorisasi yang berlaku mengizinkan inspeksi. Jangan gunakan akun konfigurasi saat ini untuk melanjutkan berdasarkan laporan ini.
