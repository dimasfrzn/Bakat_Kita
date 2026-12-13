# S3-M6 QA Finding Resolution

## 1. Identitas

| Field | Nilai |
|---|---|
| Lesson | S3-M6 — Gambar Responsif dan Pencegahan Overflow |
| Lesson ID | `html-css-fundamentals-s3-m6` |
| Tanggal pencatatan | 2026-12-02 |
| Dokumen terkait | Proposal Review v1.2; Full Lesson Content v1.0 |
| Status resolusi | Resolusi dokumenter terbatas |

## 2. Referensi QA

Resolusi ini menindaklanjuti `S3M6-QA-F01 — MINOR — Keterlacakan keputusan teknik CSS` pada `docs/phase-04/PHASE_04_1_PROGRAM_01_S3_M6_TECHNICAL_EDITORIAL_QA_REPORT.md` versi 1.0. Verdict QA asli tetap **`PASS WITH MINOR FINDINGS`** dan tidak diubah secara retrospektif.

## 3. Resolusi F01

**`S3M6-QA-F01 — RESOLVED`**

Dasar penyelesaian: proposal S3-M6 diperbarui menjadi versi 1.2 untuk merekonsiliasi catatan keputusan dengan persetujuan PO tanggal 2 Desember 2026. Catatan baru menjelaskan bahwa, setelah proposal v1.1, PO secara eksplisit menyetujui:

- Selector langsung `img`.
- `max-width: 100%`.
- `height: auto`.
- Aturan CSS `img { max-width: 100%; height: auto; }`.
- Demonstrasi gambar asli 800px: overflow 200px dalam kontainer 600px; overflow 500px dalam kontainer 300px; dan dalam kontainer 300px dengan aturan yang disetujui, lebar gambar dibatasi maksimal 300px sementara tinggi menyesuaikan otomatis.

Proposal v1.2 memperbarui bagian keputusan yang sebelumnya menandai teknik CSS tersebut OPEN dan mencatat keputusan ini secara kronologis setelah v1.1. Catatan v1.1 dipertahankan sebagai riwayat yang benar untuk versi tersebut.

Penyelesaian ini bersifat dokumenter. Isi dan substansi Full Lesson Content v1.0 tidak diubah. Resolusi F01 bukan persetujuan publikasi, persetujuan final konten, otorisasi implementasi, validasi SME, atau learner testing.

## 4. Temuan Informasional yang Tetap OPEN

- **`S3M6-QA-I01 — OPEN — INFORMATIONAL`:** rendering browser, runtime validation, HTML/CSS validator, learner testing, dan validasi SME belum dilakukan.
- **`S3M6-QA-I02 — OPEN — INFORMATIONAL`:** placeholder `gambar.jpg` dan asumsi dimensi demonstrasi 800px belum diverifikasi sebagai aset aktual.
- **`S3M6-QA-I03 — OPEN — INFORMATIONAL`:** ketersediaan, relevansi/kesesuaian untuk S3-M6, hak penggunaan, dan aksesibilitas `video1.mp4` belum diverifikasi.

## 5. Status dan Batas Governance

- Proposal S3-M6: v1.2, `DRAFT — FOR PO REVIEW`.
- Full Lesson Content: v1.0, tidak diubah oleh resolusi ini.
- QA Report v1.0: verdict tetap `PASS WITH MINOR FINDINGS`.
- Status source Lesson tetap `PROPOSED`; metadata sumber tidak diubah.
- Gate 1: `APPROVED`.
- Gate 2: `OPEN`.
- Gate 3: `BLOCKED`.
- Gate 4: `BLOCKED`.
- Gate 5: `BLOCKED`.
- Gate 6: `NOT STARTED`.
- K-41: `NOT YET IMPLEMENTED`.

Resolusi F01 hanya menutup ketidaksesuaian keterlacakan dokumenter. Persyaratan publikasi belum dianggap terpenuhi, dan tidak ada klaim validasi atau persetujuan selain keputusan PO yang disebutkan di atas.

## 6. Change Log

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 2026-12-02 | Laporan resolusi dibuat untuk mencatat penutupan dokumenter S3M6-QA-F01 dan mempertahankan status temuan informasional serta verdict QA asli. |
