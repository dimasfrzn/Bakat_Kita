# Technical & Editorial QA — Program 01 S3-M6

## 1. Informasi Dokumen

| Field | Nilai |
|---|---|
| Dokumen yang diperiksa | `docs/phase-04/PHASE_04_1_PROGRAM_01_S3_M6_FULL_LESSON_CONTENT.md` |
| Versi yang diperiksa | 1.0 |
| Status materi saat diperiksa | `DRAFT — FOR PO REVIEW` |
| Lesson | S3-M6 — Gambar Responsif dan Pencegahan Overflow |
| Lesson ID | `html-css-fundamentals-s3-m6` |
| Tanggal QA | 2026-12-02 |
| Otorisasi | PO mengotorisasi QA pada 2026-12-02. |
| Verdict | `PASS WITH MINOR FINDINGS` |

Laporan ini mencatat hasil pemeriksaan. QA tidak mengubah isi materi, menyetujui status konten, atau memberi persetujuan publikasi.

## 2. Scope QA

Pemeriksaan mencakup kepatuhan terhadap baseline PO, ketepatan penjelasan gambar/kontainer/overflow, CSS `img { max-width: 100%; height: auto; }`, konsistensi kode dan angka demonstrasi, dukungan untuk kedua Learning Objectives, kelengkapan tiga latihan, kualitas editorial, serta governance dan batas validasi.

Pemeriksaan materi bersifat read-only. File Full Lesson Content tidak diedit.

## 3. Baseline Keputusan PO dan Sumber

Baseline utama adalah `docs/phase-04/PHASE_04_1_PROGRAM_01_S3_M6_PROPOSAL_REVIEW.md` versi 1.1, yang mencatat scope, kedua Learning Objectives, empat judul/urutan section, tiga prasyarat, arah contoh/latihan, dan kebijakan sementara video wajib. Otorisasi authoring S3-M6 bertanggal 2026-12-02 secara eksplisit menetapkan teknik utama `max-width: 100%` dan `height: auto`, serta demonstrasi 800px/600px/300px. Keputusan S3-M6 diutamakan atas rekomendasi umum.

TF08 (`PHASE_04_1_PROGRAM_01_CONTENT_STANDARD_AND_PILOT.md`) dan TF09 Revision 0.2 (`PHASE_04_1_PROGRAM_01_PILOT_REVIEW_AND_STANDARD_REFINEMENT.md`) diperiksa sebagai standar dan governance umum. TF09-PO-01 menetapkan kerangka konseptual tujuh komponen konten; laporan ini tidak memperlakukan rekomendasi umum sebagai keputusan spesifik S3-M6.

## 4. Metodologi

- Membaca langsung Full Lesson Content v1.0, proposal S3-M6 v1.1, serta bagian standar/governance TF08 dan TF09 yang relevan.
- Membandingkan dua objective, empat judul section, prasyarat, scope, demonstrasi, latihan, kunci jawaban, dan video dengan keputusan PO.
- Menelusuri dukungan tiap objective melalui materi, demonstrasi, latihan, kunci jawaban, dan evaluasi mandiri.
- Memeriksa kode secara statis dan menghitung konsistensi selisih lebar: 800−600 = 200px dan 800−300 = 500px.
- Memeriksa pernyataan status, keterbatasan, Gate, dan K-41 di dokumen.

Tidak dilakukan browser rendering, runtime execution, HTML/CSS validator, pengujian peserta, atau validasi SME.

## 5. Hasil Technical Review

| Area | Hasil |
|---|---|
| Ukuran gambar dan ruang kontainer | Penjelasan konsisten: gambar berukuran asli 800px dapat melampaui kontainer 600px atau 300px bila tidak dibatasi. |
| Overflow pada viewport sempit | Dijelaskan secara bersyarat dan tepat: bagian gambar yang melewati kontainer dapat melampaui viewport ketika ruang tampilan sama sempitnya. Naskah tidak menyatakan semua overflow halaman berasal dari gambar. |
| `max-width: 100%` | Dijelaskan sebagai batas lebar maksimum terhadap ruang kontainer; contoh 800px dalam kontainer 300px mengharapkan lebar tidak lebih dari 300px. |
| `height: auto` | Dijelaskan sebagai penyesuaian tinggi saat lebar berubah agar proporsi gambar tetap terjaga, tanpa pembahasan matematika aspect ratio. |
| Selector `img` | Digunakan langsung sebagaimana keputusan PO. |
| Struktur HTML | `<div class="container">` dibuka/ditutup dengan benar; `<img>` adalah elemen void dan digunakan tanpa closing tag. Placeholder `gambar.jpg` diberi label ilustratif. |
| Sintaks CSS | Deklarasi dan tanda baca CSS benar secara inspeksi statis. CSS kondisi A, B, dan C dipisahkan; aturan penyesuaian tidak bercampur dengan kondisi sebelum penyesuaian. |
| Angka demonstrasi | Konsisten: 800px vs 600px menghasilkan selisih 200px; 800px vs 300px menghasilkan selisih 500px; kondisi C membatasi lebar gambar hingga ruang 300px. |
| Batas scope | Tidak ditemukan pengajaran art direction, `srcset`/`sizes`, optimasi/kompresi, lazy loading, `object-fit`, cropping, pendalaman aspect ratio, Flexbox, Grid, Media Query, framework, atau pengujian lintas-browser. |

Penjelasan dan kode mendukung hasil yang diharapkan pada model kontainer yang dinyatakan. Hasil aktual browser tidak diverifikasi.

## 6. Hasil Learning Alignment

| Learning Objective | Materi | Contoh | Latihan, kunci, evaluasi mandiri | Hasil |
|---|---|---|---|---|
| LO 1 — Menjelaskan bagaimana gambar yang ukurannya melebihi ruang kontainer yang tersedia dapat menyebabkan overflow pada viewport sempit. | Sections 1–2 menjelaskan ukuran gambar/kontainer, kondisi 600px dan 300px, serta cara mendiagnosis penyebab. | Kondisi A dan B membandingkan gambar 800px pada kontainer 600px/300px dan menghubungkannya dengan viewport sempit. | Latihan Mandiri 1 meminta identifikasi penyebab dan selisih ukuran; contoh/kunci menjelaskan hubungan ukuran dengan overflow; evaluasi mandiri memeriksa penyebutan angka serta sebab. Latihan 3 juga memeriksa rantai sebab-akibat setelah penyesuaian. | Didukung dan diukur. |
| LO 2 — Diberikan kondisi halaman dengan ruang kontainer yang berubah, memilih pendekatan dasar untuk menyesuaikan ukuran gambar dengan ruang yang tersedia serta menjelaskan hubungannya dengan pencegahan overflow. | Sections 3–4 mengajarkan dua deklarasi yang disetujui dan pola diagnosis/pemilihan. | Kondisi C menunjukkan hasil yang diharapkan pada kontainer 300px. | Latihan Mandiri 2 meminta memilih dan menjelaskan kedua deklarasi; kunci mengaitkan `max-width` dengan lebar kontainer dan `height: auto` dengan penyesuaian tinggi. Latihan 3 meminta penjelasan hubungan pendekatan dengan pencegahan overflow; kunci dan evaluasi memeriksa hubungan tersebut. | Didukung dan diukur. |

Redaksi dua Learning Objectives cocok dengan baseline. Tidak ada objective tambahan.

## 7. Hasil Exercise and Answer Review

| Latihan | Kelengkapan | Review kebenaran dan kesesuaian | Hasil |
|---|---|---|---|
| 1 — Mengidentifikasi Penyebab Overflow | Instruksi, kasus, contoh jawaban, kunci jawaban, evaluasi mandiri tersedia. | Kasus 800px/600px menghasilkan 200px; jawaban menyebut gambar tanpa pembatasan dapat melampaui kontainer dan ruang viewport. Sesuai LO 1. | Lulus review statis. |
| 2 — Memilih Pendekatan Dasar | Instruksi, kasus, contoh jawaban, kunci jawaban, evaluasi mandiri tersedia. | Memilih `max-width: 100%` dan `height: auto` sesuai teknik yang disetujui. Kasus 800px/300px konsisten. Sesuai LO 2. | Lulus review statis. |
| 3 — Menjelaskan Hubungan dengan Pencegahan Overflow | Instruksi, kasus, contoh jawaban, kunci jawaban, evaluasi mandiri tersedia. | Menjelaskan ruang menyempit, pembatasan lebar, tidak melampaui kontainer karena lebar, dan tinggi yang menyesuaikan. Tidak mengklaim memperbaiki semua overflow. | Lulus review statis. |

Jumlah latihan mandiri tepat tiga. Tidak ditemukan penggunaan konsep di luar prasyarat atau scope yang disetujui.

## 8. Hasil Editorial Review

- Bahasa Indonesia mudah diikuti dan istilah teknis utama digunakan konsisten: gambar, kontainer, viewport, overflow, lebar, tinggi, selector, dan deklarasi.
- Penomoran bagian 1–18 berurutan; empat section inti mempertahankan judul dan urutan yang disetujui.
- Tabel, snippet kode, kunci jawaban, dan evaluasi mandiri secara umum selaras.
- Pengulangan ukuran 800px/600px/300px digunakan untuk demonstrasi bertahap; tidak mengubah makna atau keputusan.
- Tidak ada perubahan atau koreksi editorial yang dilakukan dalam tugas QA.

Catatan terminologi minor yang memengaruhi jejak persetujuan dijelaskan pada finding F01.

## 9. Hasil Governance Review

| Pemeriksaan | Hasil |
|---|---|
| Status dokumen | Tetap `DRAFT — FOR PO REVIEW`; QA tidak mengubahnya. |
| Source content status | Dicatat sebagai `PROPOSED`; tidak ada perubahan status sumber. |
| Klaim SME / learner testing | Tidak diklaim telah dilakukan; keduanya masih OPEN. |
| Browser/runtime validation | Tidak diklaim; tidak dilakukan. |
| Video | `video1.mp4` dicatat wajib menurut arahan sementara Program 01; verifikasi ketersediaan, isi/relevansi, kelayakan, hak, dan aksesibilitas tetap OPEN. Tidak ada klaim kecocokan. |
| Gate 1–6 | Gate 1 `APPROVED`; Gate 2 `OPEN`; Gate 3 `BLOCKED`; Gate 4 `BLOCKED`; Gate 5 `BLOCKED`; Gate 6 `NOT STARTED`. Tidak berubah. |
| K-41 | `NOT YET IMPLEMENTED`; tidak berubah. |
| Persetujuan publikasi / implementasi | Tidak diklaim. |

## 10. Findings

### S3M6-QA-F01 — MINOR — Keterlacakan keputusan teknik CSS

- **Lokasi:** Proposal S3-M6 v1.1 §12 dan Change Log v1.1; Full Lesson Content §3 dan §17.
- **Deskripsi:** Proposal v1.1 masih mencatat teknik/properti CSS sebagai OPEN, sedangkan Full Lesson menyebut `max-width: 100%` dan `height: auto` sebagai teknik yang disetujui. Otorisasi authoring PO tertanggal 2026-12-02 secara eksplisit memberikan kedua deklarasi tersebut, sehingga materi mengikuti arahan langsung PO; namun, perbedaan status dalam proposal dan catatan materi menyisakan celah keterlacakan dokumen.
- **Bukti:** Proposal §12 menyebut “Teknik/properti CSS dasar yang akan diajarkan” masih OPEN. Full Lesson §3 menyebut teknik utama tersebut telah disetujui dan mengutip deklarasinya.
- **Dampak:** Reviewer yang hanya memakai proposal v1.1 dapat mengira materi menambahkan teknik yang belum diputuskan; persetujuan langsung memang ada pada otorisasi authoring, tetapi belum direkonsiliasi dalam proposal kanonis.
- **Rekomendasi:** Pada langkah dokumentasi yang diotorisasi terpisah, catat keputusan teknik CSS pada proposal/decision record kanonis. Finding ini tidak membatalkan arahan PO yang diberikan dan tidak mengubah isi Lesson dalam QA ini.

### S3M6-QA-I01 — INFORMATIONAL — Tidak ada validasi rendering/runtime

- **Lokasi:** Full Lesson Content §§11, 16–17.
- **Deskripsi:** Keluaran demonstrasi adalah hasil yang diharapkan dari inspeksi kode dan penjelasan; browser rendering, runtime, HTML/CSS validator, learner testing, dan validasi SME tidak dilakukan.
- **Bukti:** Dokumen secara eksplisit menyatakan pemeriksaan statis dan tidak mengklaim hasil rendering atau validasi tersebut.
- **Dampak:** Kebenaran konseptual dan konsistensi sumber telah diperiksa secara statis; perilaku aktual di browser dan pemahaman peserta belum terbukti.
- **Rekomendasi:** Pertahankan batas klaim ini. Lakukan pengujian atau validasi terpisah hanya melalui proses yang diotorisasi dan catat hasil aktualnya.

### S3M6-QA-I02 — INFORMATIONAL — Placeholder gambar dan dimensi demonstrasi

- **Lokasi:** Full Lesson Content §11.
- **Deskripsi:** `gambar.jpg` adalah placeholder yang tidak tersedia/terverifikasi dalam pemeriksaan ini, sedangkan ukuran asli 800px adalah kondisi yang ditetapkan untuk demonstrasi.
- **Bukti:** Materi menyebut placeholder dan menyatakan ketersediaan aset tidak diperiksa; demonstrasi mengasumsikan gambar berukuran asli 800px.
- **Dampak:** Kode dan penalaran ukuran konsisten dengan baseline, tetapi hasil visual contoh tidak dapat direproduksi dengan aset tertentu sebelum aset yang sesuai disediakan.
- **Rekomendasi:** Pertahankan status placeholder dan verifikasi/siapkan aset demonstrasi 800px sebelum penggunaan yang memerlukan hasil visual aktual. Ini bukan klaim bahwa file sudah tersedia.

### S3M6-QA-I03 — INFORMATIONAL — Resource video wajib belum diverifikasi

- **Lokasi:** Full Lesson Content §§13 dan 17.
- **Deskripsi:** `video1.mp4` wajib menurut arahan sementara PO Program 01, tetapi ketersediaan, isi/relevansi S3-M6, kelayakan, hak penggunaan, dan aksesibilitas masih OPEN.
- **Bukti:** Materi mencatat setiap item tersebut sebagai `OPEN — NOT VERIFIED` dan menyatakan persyaratan publikasi belum terpenuhi.
- **Dampak:** Kepatuhan pembelajaran terhadap kebijakan video dan kesiapan publikasi belum dapat dipastikan.
- **Rekomendasi:** Jangan menyatakan persyaratan publikasi terpenuhi sebelum seluruh verifikasi selesai dan dicatat.

**Ringkasan severity:** 0 Critical, 0 Major, 1 Minor, 3 Informational.

## 11. Verdict

**`PASS WITH MINOR FINDINGS`**

Draft secara teknis dan instruksional konsisten dengan keputusan PO, mendukung kedua Learning Objectives melalui materi, demonstrasi, tiga latihan, kunci, dan evaluasi mandiri, serta mempertahankan status governance. Finding minor adalah celah keterlacakan dokumenter antara proposal v1.1 yang masih menandai detail teknik CSS OPEN dan otorisasi authoring PO yang telah menetapkan teknik tersebut. Finding informational mencatat batas validasi statis, placeholder aset, dan video wajib yang belum diverifikasi. Tidak ada finding Critical atau Major yang teridentifikasi.

Verdict ini adalah hasil QA terhadap draft, bukan keputusan PO, persetujuan final konten, atau persetujuan publikasi.

## 12. Keterbatasan Pemeriksaan

- Pemeriksaan kode bersifat statis; tidak ada HTML/CSS validator, browser rendering, atau runtime execution.
- Tidak dilakukan learner testing atau validasi SME.
- Aset `gambar.jpg` dan media `video1.mp4` tidak dibuka atau diverifikasi.
- Hasil viewport dijelaskan sebagai hasil yang diharapkan berdasarkan ukuran yang ditetapkan, bukan hasil uji browser.
- Tidak dilakukan pemeriksaan database, build, deployment, atau perubahan sistem.

## 13. Change Log

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 2026-12-02 | Laporan Technical & Editorial QA S3-M6 dibuat berdasarkan Full Lesson Content v1.0, proposal S3-M6 v1.1, TF08, dan TF09 Revision 0.2. Materi dan dokumen baseline tidak diubah. |
