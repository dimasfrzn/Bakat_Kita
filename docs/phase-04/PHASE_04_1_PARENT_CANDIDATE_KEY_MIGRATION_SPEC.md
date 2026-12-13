# Phase 04.1 — Parent Candidate-Key Migration Specification

## 1. Tujuan, status, dan batas otorisasi

| Field | Value |
|---|---|
| Versi | 1.0 |
| Tanggal | 2026-12-02 |
| Status | `DRAFT — FOR TECHNICAL REVIEW` |
| Cakupan | Spesifikasi desain untuk dua parent candidate key PO-PS-01 |

Dokumen ini menyiapkan rancangan teknis untuk dua unique key pada `classes` dan `enrollments`. Keputusan PO-PS-01 tanggal 2026-12-02 menyetujui tuple dan urutan kolom persis seperti dicatat di bawah. Persetujuan tersebut adalah keputusan desain; bukan persetujuan DDL, pembuatan migration, eksekusi migration, perubahan schema target, atau implementasi.

Tidak ada migration atau file SQL/DDL yang dibuat dalam tugas ini. Pemeriksaan hanya membaca sumber repository. Tidak ada koneksi, inspeksi database live, preflight, tes, atau build.

## 2. Keputusan PO dan baseline migration

PO-PS-01 menyetujui parent tuple persis berikut:

1. `classes`: `(id, curriculum_version_id)`.
2. `enrollments`: `(id, class_id, curriculum_version_id)`.

Urutan kolom adalah bagian dari keputusan. Tuple yang lebih lebar, berbeda urutan, atau hanya non-unique tidak menggantikannya.

Baseline yang dibaca secara statis adalah migration `0001` sampai `0010` di `bakatkita-db/db/migrations/`. Migration `0001–0010` tetap tidak boleh diubah. `schema-contract.json` menyatakan snapshot untuk cakupan `current_migrations_0001_0010` dan asal MySQL 8.4.3 terisolasi; `target-schema-contract.json` berstatus desain dengan item terbuka/pending implementation. Keduanya merupakan bukti repository, bukan bukti keadaan database target saat ini.

Migration terakhir yang ada adalah `0010_program_integrity_hardening.sql`. Runner mengharuskan nama `NNNN_lowercase_name.sql`, nomor berurutan tanpa celah, dan checksum migration yang telah diterapkan tidak boleh berubah. Jika kelak diotorisasi, nomor berikut yang secara urutan dapat dipertimbangkan adalah `0011`; nama file final masih menunggu review dan otorisasi migration tersendiri.

## 3. Deklarasi key yang diusulkan

Nama berikut adalah usulan mengikuti pola repository `uq_<table>_<scope>`. Deklarasi ini menjelaskan desain saja dan bukan file SQL siap-eksekusi.

| Tabel | Kolom berurutan yang disetujui | Nama key yang diusulkan | Hubungan ke PK | Kegunaan relasional |
|---|---|---|---|---|
| `classes` | `(id, curriculum_version_id)` | `uq_classes_id_curriculum_version` | `id` sudah merupakan PK tersendiri. Unique composite ini menambahkan candidate key atas identitas Class bersama versi kurikulum. | Parent key untuk relasi masa depan yang perlu merujuk pasangan Class ID dan Curriculum Version secara tepat. |
| `enrollments` | `(id, class_id, curriculum_version_id)` | `uq_enrollments_id_class_curriculum_version` | `id` sudah merupakan PK tersendiri. Unique composite ini menambahkan candidate key atas Enrollment, Class, dan versi kurikulum yang terkait. | Parent key untuk relasi masa depan yang perlu merujuk Enrollment dengan pasangan Class/Version yang sama. |

Usulan bentuk deklarasi:

```sql
UNIQUE KEY uq_classes_id_curriculum_version (id, curriculum_version_id)
UNIQUE KEY uq_enrollments_id_class_curriculum_version (id, class_id, curriculum_version_id)
```

PK `id` sudah menjamin keunikan setiap baris, sehingga unique composite secara logis redundan untuk mencegah duplikasi baris. Composite key tetap diperlukan sebagai candidate key berurutan yang persis untuk rancangan FK parent di masa depan. FK anak tidak termasuk dalam package ini dan tidak boleh diasumsikan telah disetujui.

## 4. Dependency dan pemetaan FK masa depan

- `classes (id, curriculum_version_id)` dapat menjadi parent bagi relasi yang perlu memastikan bahwa Class yang dirujuk memang terkait dengan Curriculum Version yang sama.
- `enrollments (id, class_id, curriculum_version_id)` dapat menjadi parent bagi relasi yang perlu memastikan bahwa Enrollment, Class, dan Curriculum Version cocok sebagai satu tuple.
- Key ini mendukung dependency relasional berurutan pada desain Program; key tidak dengan sendirinya membuat tabel/kolom anak atau menyetujui FK tertentu.
- Setiap rancangan FK anak, nama constraint, aksi referensial, migration order lintas fitur, dan implementasinya memerlukan desain serta otorisasi tersendiri.

Migration key ini, bila kelak disetujui dan dibuat, harus mendahului migration yang membuat FK anak yang memakai tuple tersebut.

## 5. Pemeriksaan nama dan collision

Pemeriksaan statis terhadap deklarasi migration `0001–0010` serta current dan target schema contracts tidak menemukan nama usulan atau unique key dengan tuple persis yang disetujui. Ini hanya menyatakan tidak ada deklarasi tersebut pada sumber repository yang diperiksa; ini bukan klaim tentang schema live atau target tertentu.

Key yang ada tidak menggantikan tuple PO-PS-01. Pada `classes` terdapat key lebih lebar yang menyertakan `program_id`, dan key lain atas `curriculum_version_id`; keduanya bukan tuple persis `(id, curriculum_version_id)`. Pada `enrollments`, key yang lebih lebar menyertakan `program_id` di antara `class_id` dan `curriculum_version_id`, sehingga bukan tuple persis `(id, class_id, curriculum_version_id)`.

Nama `uq_classes_id_curriculum_version` dan `uq_enrollments_id_class_curriculum_version` belum diverifikasi bebas collision pada target database mana pun. Panjang nama yang diusulkan berada di bawah batas identifier MySQL 64 karakter, namun pemeriksaan nama object dan kompatibilitas target tetap menjadi preflight wajib. Nama final berstatus **PROPOSED — PENDING TARGET-SPECIFIC COLLISION CHECK AND AUTHORIZATION**.

## 6. Kompatibilitas dan dampak yang diharapkan

Migration repository menargetkan MySQL 8.4.x dan schema contract merujuk MySQL 8.4.3. InnoDB/MySQL mendukung unique composite secondary index dengan beberapa kolom; desain ini memakai tipe kolom yang sudah didefinisikan pada baseline migration, yaitu `BIGINT UNSIGNED` untuk `id`, `class_id`, dan `curriculum_version_id`. Ini adalah penilaian kompatibilitas statis, bukan hasil pengujian pada target.

`curriculum_version_id` dapat `NULL` untuk baris legacy sesuai desain tabel yang ada. MySQL unique index mengizinkan lebih dari satu tuple yang mengandung `NULL`; karena itu perlakuan terhadap baris legacy tetap kompatibel dengan nullable state yang ada. Baris Program yang berisi pasangan Program/Version tunduk pada constraint integritas yang sudah didefinisikan. Distribusi data aktual dan feasibility pembuatan index pada target belum diverifikasi.

Dampak desain yang diharapkan hanya dua unique secondary indexes. Tidak ada perubahan kolom, nilai baris, status, atau backfill yang direncanakan. Operasi `ALTER TABLE` dapat menggunakan resource, lock, atau table rebuild bergantung kondisi engine, versi, ukuran tabel, dan konfigurasi target; dampak operasional nol tidak diasumsikan.

## 7. Strategi dan urutan migration yang diusulkan

Jika dan hanya jika authoring serta execution mendapat otorisasi terpisah:

1. Siapkan satu migration baru setelah `0010`, dengan nomor berurutan berikutnya (kandidat `0011`; nama final belum diputuskan).
2. Tambahkan unique key `classes` dengan urutan `(id, curriculum_version_id)`.
3. Tambahkan unique key `enrollments` dengan urutan `(id, class_id, curriculum_version_id)`.
4. Jangan menyisipkan perubahan ke migration `0001–0010`, mengubah key yang telah ada, membuat FK anak, atau melakukan perubahan data dalam migration ini.
5. Tinjau urutan statement dan konsekuensi partial DDL sebelum persetujuan execution. Urutan di atas adalah usulan pengelompokan, bukan keputusan statement final.

Rancangan mengikuti strategi additive dan forward-only pada Phase 04.1 Migration Plan. MySQL tidak menjamin atomicity transaksional untuk keseluruhan rangkaian multi-statement DDL. Keberhasilan statement pertama tidak berarti statement kedua pasti diterapkan atau dapat di-rollback bersama.

## 8. Preflight dan acceptance criteria (belum dijalankan)

Semua pemeriksaan berikut adalah prasyarat sebelum authoring final atau execution yang diotorisasi; tidak satu pun dilakukan sebagai bagian tugas ini.

### Preflight wajib

- Tetapkan identitas target dan kewenangan operator; jangan mengandalkan schema contracts sebagai bukti target live.
- Pastikan baseline target dan migration ledger konsisten sampai `0010`, tanpa gap, kegagalan, checksum mismatch, atau keadaan migration yang tidak diketahui.
- Periksa tipe, signedness, nullability, engine, dan keberadaan aktual setiap kolom pada kedua tabel.
- Periksa nama constraint/index pada target untuk collision, termasuk object yang tidak tercatat dalam repository.
- Periksa duplicate/conflicting data terhadap kedua tuple dan perlakuan NULL sebelum membuat unique index.
- Tinjau ukuran tabel, rencana execution, lock/rebuild, kapasitas resource, durasi, observability, maintenance window, backup/restore readiness, dan pemilik recovery.
- Setujui nama final, urutan statement, serta strategi untuk berhenti dan merekonsiliasi partial state.
- Dapatkan otorisasi terpisah untuk authoring migration dan otorisasi terpisah untuk execution.

### Kriteria penerimaan yang diusulkan

- Hanya dua key dengan nama final yang telah disetujui terbentuk pada target.
- Kolom dan urutannya persis seperti PO-PS-01; tidak ada tuple pengganti yang lebih lebar atau berbeda urutan.
- Definisi aktual, engine, dan indeks diverifikasi terhadap spesifikasi oleh reviewer yang ditunjuk.
- Tidak ada perubahan data atau objek lain di luar scope yang diotorisasi.
- Migration ledger, checksum, status, serta bukti verifikasi cocok dan dicatat.
- Hasil dievaluasi terhadap recovery plan; penerimaan execution tidak dengan sendirinya menyetujui FK anak atau transisi Gate.

## 9. Stop conditions dan recovery

Hentikan sebelum execution apabila target, baseline, kolom, nama, data, backup/recovery, atau otorisasi tidak dapat dipastikan. Hentikan setelah error, interruption, ketidakcocokan ledger/schema, collision, duplicate tuple, atau bukti partial DDL.

Jangan mengasumsikan seluruh DDL atomik atau melakukan blind retry. Runner mencatat status `RUNNING` sebelum menjalankan migration dan menandai kegagalan; pada kegagalan, statement sebelumnya mungkin sudah berjalan. Karena itu:

1. Jangan mengubah atau menghapus migration yang sudah diterapkan, dan jangan mengubah `0001–0010`.
2. Jangan rerun, mengedit ledger secara manual, atau menghapus object untuk memaksa kelanjutan.
3. Dalam otorisasi recovery terpisah, kumpulkan keadaan schema aktual, ledger, log, dan hasil statement; klasifikasikan apakah belum berjalan, berhasil sebagian, atau tidak diketahui.
4. Lanjutkan hanya dengan rencana forward repair/reconciliation yang ditinjau dan disetujui, atau eskalasi ke pemilik recovery/restore jika konsistensi atau integritas tidak dapat dibuktikan.

Tidak ada prosedur recovery yang dieksekusi atau dijamin oleh spesifikasi ini.

## 10. Batas otorisasi dan item terbuka

**Disetujui PO sebagai desain:** hanya dua tuple PO-PS-01 dan urutan kolom persisnya.

**Masih terbuka / belum diverifikasi:** nama final dan collision pada target; target-specific schema/data feasibility; kondisi duplicate/NULL aktual; ukuran dan dampak operasional; statement order final; migration filename final; detailed recovery ownership; migration authoring; execution; physical schema acceptance; serta FK anak.

Dokumen ini tidak membuat atau menjalankan migration/DDL, tidak terhubung ke database, tidak melakukan preflight, tidak mengubah source/seed/schema contract, dan tidak menyatakan implementasi atau Gate telah berubah. Setiap tahap tersebut memerlukan review dan otorisasi terpisah.

## 11. Referensi

- `docs/phase-04/PHASE_04_1_PHYSICAL_SCHEMA_PO_DECISION_RECORD.md` — PO-PS-01 dan batas bahwa persetujuan adalah desain, bukan otorisasi migration.
- `docs/phase-04/PHASE_04_1_PROGRAM_CATALOG_ENROLLMENT_PHYSICAL_SCHEMA.md` — baseline tabel, key saat ini, dan bukti statis PO-PS-01.
- `docs/phase-04/PHASE_04_1_MIGRATION_PLAN.md` — strategi forward-only, preflight, partial DDL, dan recovery.
- `bakatkita-db/db/migrations/0001_domain_a_akun_sistem.sql` sampai `0010_program_integrity_hardening.sql` — deklarasi migration yang diperiksa secara statis.
- `bakatkita-db/db/contract/schema-contract.json` dan `bakatkita-db/db/contract/target-schema-contract.json` — contract repository; bukan inspeksi target live.
- `bakatkita-db/db/lib.js` dan `bakatkita-db/db/migrate.js` — format/urutan migration, checksum, dan perilaku runner yang dibaca secara statis.
