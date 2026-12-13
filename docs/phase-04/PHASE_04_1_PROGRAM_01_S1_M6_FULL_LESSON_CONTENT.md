# Phase 04.1 — Program 01 S1-M6: Metadata Dokumen HTML

## 1. Document Information

| Field | Value |
|---|---|
| Document ID | `PHASE_04_1_PROGRAM_01_S1_M6_FULL_LESSON_CONTENT` |
| Document version | 1.4 |
| Date | 2026-12-02 |
| Status | `APPROVED — FINAL CONTENT (PO)` |
| Program | Program 01 — HTML & CSS Fundamentals |
| Lesson ID | `html-css-fundamentals-s1-m6` |

Dokumen ini telah memperoleh persetujuan final konten dari PO. Persetujuan ini tidak menyatakan validasi SME, learner testing, browser rendering, HTML validation, persetujuan publikasi, otorisasi implementasi, atau perubahan pada sumber curriculum.

## 2. Lesson Identity and Scope

| Field | Value |
|---|---|
| Source title | Metadata Dokumen HTML |
| Stage | Stage 1 — Dasar HTML (`html-css-fundamentals-s1`) |
| Stage-local order | 5 |
| Lesson type | `material` |
| Source status | `required` |
| Source content status | `PROPOSED` |
| Source description | Menjelaskan fungsi metadata umum di bagian `head` dan membedakan metadata dokumen dari konten yang tampil di halaman. |
| Source resource reference | `video1.mp4` (nama file dalam JSON; ketersediaan dan kesesuaian belum diverifikasi) |

Identitas dan deskripsi di atas disalin dari `data/curriculum/learning_roadmap.json` dan tidak diubah. Status sumber `required` menunjukkan requiredness, bukan persetujuan konten.

### Source references

| Source | Use in this draft |
|---|---|
| `data/curriculum/learning_roadmap.json` | Verifikasi ID, judul, Stage, urutan, deskripsi, type, required status, proposal status, dan nama resource S1-M6. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_PILOT_CONTENT_AUTHORING_AND_TECHNICAL_REVIEW.md` (TF10) | Batas dan contoh pengantar S1-M1, termasuk struktur dokumen, `<head>`, `<body>`, `<meta charset>`, dan `<title>`. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M2_FULL_LESSON_CONTENT.md` (TF13) | Batas scope S1-M2: teks, link, gambar, lalu introductory CSS; tidak diwariskan ke S1-M6. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M3_FULL_LESSON_CONTENT.md` (TF15 v1.7) | Batas scope S1-M3: list dan tabel. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_CONTENT_STANDARD_AND_PILOT.md` (TF08) | Format authoring dan sepuluh dimensi editorial yang digunakan sebagai pemeriksaan, bukan ambang numeric. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_PILOT_REVIEW_AND_STANDARD_REFINEMENT.md` (TF09 rev0.2) | Tujuh komponen inti, elemen pendukung, optional-video policy, dan batas prerequisite/PO decisions. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_CONTENT_READINESS_ASSESSMENT.md` (v1.1) | Temuan readiness sebelumnya: S1-M6 berstatus PROPOSED dan full Lesson body belum ditemukan sebelum authoring ini. |

File S1-M1 dengan nama khusus yang disebut dalam prompt tidak ditemukan pada path tersebut; TF10 di atas adalah dokumen pilot S1-M1 yang tersedia dan diperiksa.

### Baseline keputusan PO dan riwayat persetujuan konten

Brief authoring yang diberikan PO menyetujui scope terbatas, dua Learning Objectives, tiga section berikut urutannya, dan tiga prasyarat yang direkam pada dokumen ini. Brief tidak mencantumkan decision ID atau tanggal keputusan; dokumen ini tidak membuatnya. Pada saat brief diberikan, persetujuan atas arah dan struktur tersebut belum merupakan persetujuan final atas redaksi lesson body. Setelah itu, PO secara eksplisit memutuskan `APPROVE FINAL CONTENT` pada 2026-12-02 dan menyetujui versi 1.1 sebagai baseline konten final.

Scope hanya mencakup fungsi metadata umum di dalam `<head>` dan perbedaan metadata dokumen dengan konten yang ditampilkan pada halaman web. CSS, SEO, kategori metadata baru, dan konfigurasi lanjutan berada di luar scope ini.

## 3. Learning Objectives

Learning Objectives berikut disalin persis dari keputusan PO:

1. **LO-1** — “Menjelaskan fungsi metadata dalam elemen `<head>` sebagai informasi yang menjelaskan dokumen HTML.”
2. **LO-2** — “Diberikan beberapa contoh informasi dalam dokumen HTML, membedakan informasi yang berperan sebagai metadata dokumen dengan konten yang ditampilkan pada halaman web.”

## 4. Prerequisites

Sebelum mempelajari Lesson ini, peserta diharapkan:

1. Memahami struktur dasar dokumen HTML.
2. Memahami fungsi umum `<head>` dan `<body>`.
3. Memahami perbedaan informasi yang termasuk dalam dokumen dengan konten yang ditampilkan pada halaman.

Prasyarat ini berasal dari keputusan PO untuk S1-M6. Dokumen ini tidak menambahkan kebutuhan CSS, SEO, HTML lanjutan, editor tertentu, sistem operasi, atau setup pengembangan.

## 5. Lesson Overview and Learner Guidance

Dokumen HTML dapat memuat informasi yang menjelaskan dokumen dan konten yang ditampilkan kepada pengunjung. Pada Lesson ini, Anda akan memahami fungsi metadata umum di dalam `<head>`, lalu membedakannya dari teks halaman yang berada di `<body>`.

Setelah mempelajari Lesson ini, Anda diharapkan mampu:

- Menjelaskan fungsi metadata di dalam `<head>` sebagai informasi tentang dokumen HTML.
- Membedakan contoh metadata dokumen dari contoh konten yang ditampilkan pada halaman.

Baca bagian secara berurutan. Perhatikan letak dan peran informasi pada contoh, lalu kerjakan latihan sebelum melihat kunci jawaban. Contoh `<title>` dan `<meta charset>` digunakan sebagai pengingat singkat atas materi S1-M1; keduanya tidak membuka pembahasan kategori metadata baru.

## 6. Core Learning Content

Dalam Lesson ini, **metadata dokumen** berarti informasi yang menyertai dan menjelaskan dokumen HTML. Metadata yang dibahas berada di dalam elemen `<head>`. Fungsinya berbeda dari konten halaman, seperti heading atau paragraf di dalam `<body>`, yang ditampilkan sebagai isi halaman.

Letak dalam dokumen membantu membaca perbedaan tersebut, tetapi jangan menyimpulkan bahwa setiap elemen di dalam `<head>` otomatis merupakan metadata yang dibahas di sini. Contoh Lesson dibatasi pada `<title>` dan `<meta charset>` yang sudah diperkenalkan di S1-M1. Contoh-contoh itu membantu mengingat peran informasi dokumen; Lesson ini tidak mengajarkan daftar atau taksonomi jenis metadata.

Metadata tidak selalu berarti informasi yang tidak pernah tampak di antarmuka browser. Sebagai contoh yang sudah dikenal, isi `<title>` biasanya dapat terlihat pada tab browser, tetapi bukan sebagai teks biasa di area konten halaman. Sebaliknya, heading dan paragraf pada `<body>` merupakan konten halaman.

## 7. Section 1 — Memahami Metadata Dokumen HTML

### Tujuan bagian

Memahami arti metadata dalam batas Lesson ini dan menjelaskan fungsi umumnya.

### Penjelasan

Sebuah dokumen HTML memuat lebih dari teks yang dibaca pengunjung pada halaman. Dokumen juga dapat menyertakan informasi yang menerangkan dokumen itu sendiri. Informasi seperti ini disebut metadata dalam konteks Lesson ini.

Metadata membantu menjelaskan atau memberi informasi tentang dokumen. Metadata ditempatkan pada bagian dokumen yang sesuai, bukan diperlakukan sebagai kalimat isi halaman. Kita sudah melihat contoh sederhana di S1-M1: judul dokumen dan informasi charset. Di sini kita mengingat kembali perannya, bukan mempelajari jenis metadata baru.

### Inti bagian

Metadata menjelaskan dokumen HTML; konten halaman menyampaikan isi yang ditampilkan kepada pengunjung.

**Transisi:** Setelah memahami fungsi umumnya, bagian berikutnya mengingat kembali lokasi metadata yang dibahas dalam dokumen.

## 8. Section 2 — Mengenali Metadata dalam Elemen `<head>`

### Tujuan bagian

Menghubungkan metadata yang sudah dikenal dengan elemen `<head>`.

### Penjelasan

Elemen `<head>` adalah bagian dokumen tempat informasi tentang dokumen dapat ditulis. S1-M1 telah memperkenalkan `<title>` dan `<meta charset="UTF-8">` di bagian ini. Keduanya menjadi pengingat untuk melihat informasi dokumen dalam konteks yang tepat.

Elemen `<body>` memiliki peran berbeda: di situlah contoh Lesson meletakkan konten halaman, seperti `<h1>` dan `<p>`. Perbedaan ini membantu kita membedakan informasi dokumen dari teks yang menjadi isi halaman. Penjelasan ini tidak berarti semua hal yang mungkin berada dalam `<head>` merupakan topik atau metadata yang dicakup Lesson.

### Inti bagian

Untuk scope yang dipelajari, kenali informasi dokumen yang dicontohkan di `<head>` dan bedakan letaknya dari konten halaman di `<body>`.

**Transisi:** Berikutnya, kita bandingkan contoh-contoh informasi agar perbedaan perannya terlihat jelas.

## 9. Section 3 — Membedakan Metadata dan Konten Halaman

### Tujuan bagian

Membedakan metadata dokumen dan konten halaman berdasarkan peran serta konteksnya.

### Penjelasan

Satu kata atau gagasan dapat muncul pada metadata maupun sebagai konten halaman, tetapi perannya ditentukan oleh tempat dan cara penggunaannya. Misalnya, judul dokumen pada `<title>` menjelaskan dokumen dan biasanya terlihat pada tab browser. Judul yang ditulis dengan `<h1>` di `<body>` adalah bagian dari konten halaman.

Saat mengklasifikasikan contoh, tanyakan: apakah informasi ini menjelaskan dokumen di dalam `<head>`, atau menyampaikan isi halaman di dalam `<body>`? Jangan hanya melihat kata-katanya; perhatikan peran yang ditunjukkan oleh contoh HTML.

### Inti bagian

Metadata menjelaskan dokumen; heading dan paragraf di `<body>` merupakan konten halaman. Teks pada tab browser tidak sama dengan teks biasa di area konten halaman.

**Transisi:** Contoh terpandu berikut menerapkan pembedaan ini pada satu dokumen sederhana.

## 10. Examples

Contoh berikut menggunakan struktur yang sudah dikenali dari S1-M1. Tujuan pengulangan ini adalah membandingkan peran informasi di `<head>` dengan konten di `<body>`.

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8">
    <title>Catatan Kelas</title>
  </head>
  <body>
    <h1>Catatan Kelas</h1>
    <p>Hari ini kita belajar HTML.</p>
  </body>
</html>
```

| Bagian contoh | Peran dalam Lesson |
|---|---|
| `<meta charset="UTF-8">` | Informasi charset yang telah dikenalkan di S1-M1; berada di `<head>`, bukan sebagai teks konten halaman. |
| `<title>Catatan Kelas</title>` | Judul dokumen di `<head>`. Browser biasanya menampilkan judul ini pada tab atau antarmukanya, bukan sebagai paragraf biasa di halaman. |
| `<h1>Catatan Kelas</h1>` | Heading yang menjadi bagian konten halaman di `<body>`. Kata-katanya sama dengan judul dokumen, tetapi perannya berbeda. |
| `<p>Hari ini kita belajar HTML.</p>` | Paragraf yang menjadi konten halaman di `<body>`. |

Contoh ini tidak menyatakan bahwa metadata selalu tidak terlihat di antarmuka browser. Contoh hanya membedakan judul dokumen dari teks yang ditulis sebagai konten halaman.

## 11. Practice / Learning Activities

### Latihan Mandiri — Metadata atau Konten Halaman?

Perhatikan potongan dokumen berikut. Untuk setiap butir pada tabel:

1. Pilih **metadata dokumen** atau **konten halaman**.
2. Tulis alasan singkat berdasarkan letak dan perannya.

```html
<head>
  <meta charset="UTF-8">
  <title>Pengumuman Kegiatan</title>
</head>
<body>
  <h1>Pengumuman Kegiatan</h1>
  <p>Kegiatan dimulai pukul sembilan.</p>
</body>
```

| Butir | Klasifikasi Anda | Alasan Anda |
|---|---|---|
| Informasi charset pada `<meta charset="UTF-8">` |  |  |
| Teks “Pengumuman Kegiatan” di dalam `<title>` |  |  |
| Teks heading “Pengumuman Kegiatan” di dalam `<h1>` |  |  |
| Kalimat di dalam `<p>` |  |  |

Coba isi tabel tanpa melihat bagian berikutnya, lalu bandingkan jawaban dan alasan Anda dengan kunci.

## 12. Answer Key and Explanations

| Butir | Klasifikasi yang diharapkan | Penjelasan |
|---|---|---|
| Informasi charset pada `<meta charset="UTF-8">` | Metadata dokumen | Contoh ini berada di `<head>` dan menyampaikan informasi charset dokumen, bukan kalimat isi halaman. Ini adalah contoh yang sudah dikenalkan di S1-M1. |
| Teks “Pengumuman Kegiatan” di dalam `<title>` | Metadata dokumen | Teks tersebut menjadi judul dokumen di `<head>`. Browser biasanya menampilkannya pada tab atau antarmuka browser, bukan sebagai isi biasa di area halaman. |
| Teks heading “Pengumuman Kegiatan” di dalam `<h1>` | Konten halaman | `<h1>` berada di `<body>` dan menandai heading yang menjadi bagian isi halaman. Walaupun katanya sama dengan `<title>`, perannya berbeda. |
| Kalimat di dalam `<p>` | Konten halaman | Paragraf berada di `<body>` dan menyampaikan isi halaman kepada pengunjung. |

## 13. Self-Check

Jawab pertanyaan berikut untuk memeriksa pemahaman Anda. Cek ini untuk refleksi belajar mandiri; bukan penilaian otomatis atau bukti penyelesaian Lesson.

1. Apa fungsi metadata dalam konteks Lesson ini?
2. Di bagian dokumen mana contoh `<title>` dan `<meta charset>` ditempatkan?
3. Mengapa teks yang sama pada `<title>` dan `<h1>` dapat memiliki peran berbeda?

**Jawaban dan penjelasan:**

1. Metadata memberikan informasi yang menjelaskan dokumen HTML. Ini sesuai LO-1.
2. Kedua contoh berada di `<head>`; isinya menjelaskan dokumen, bukan kalimat biasa di `<body>`.
3. Karena peran dan letaknya berbeda: `<title>` adalah judul dokumen di `<head>`, sedangkan `<h1>` adalah heading konten halaman di `<body>`. Ini menerapkan LO-2.

## 14. Supporting Resources

Lesson ini dirancang agar dapat dipelajari dari isi dokumen tanpa video atau sumber eksternal.

| Resource | Status |
|---|---|
| `video1.mp4` | Nama file tercantum pada source JSON. Ketersediaan, isi, relevansi untuk S1-M6, hak penggunaan, dan kelayakan belum diverifikasi. Video bersifat opsional dan bukan prasyarat belajar. |

Tidak ada URL resource yang ditambahkan atau diklaim tersedia.

## 15. Lesson Summary

Metadata adalah informasi yang menjelaskan dokumen HTML. Dalam scope Lesson ini, metadata yang dikenali berada di `<head>`, sedangkan konten seperti heading dan paragraf berada di `<body>` dan ditampilkan sebagai isi halaman. Perhatikan peran informasi, bukan hanya teks yang digunakan: judul dokumen dan heading halaman dapat memuat kata yang sama tetapi memiliki fungsi berbeda.

## 16. Editorial and Content Review

### Pemeriksaan editorial statis atas dokumen konten final yang disetujui PO

| Dimensi TF08 | Pemeriksaan terbatas pada materi |
|---|---|
| Accuracy | Contoh dibatasi pada `<title>`, `<meta charset>`, `<h1>`, dan `<p>`; tidak menyatakan semua isi `<head>` adalah metadata. Belum divalidasi SME atau HTML validator. |
| Completeness | Baseline konten versi 1.1 mencakup dua LO, tiga section, contoh, latihan, kunci, self-check, resource policy, dan summary; PO telah menyetujui baseline ini sebagai final content. |
| Clarity | Bahasa ditujukan kepada pemula dan menggunakan perbedaan `<head>`/`<body>` yang telah dikenalkan. |
| Learning progression | Urutan bergerak dari fungsi metadata, lokasi contoh, lalu klasifikasi metadata vs konten. |
| Practical relevance | Latihan meminta peserta mengklasifikasikan informasi dalam potongan HTML. |
| Consistency | Contoh, latihan, jawaban, dan dua LO menggunakan pembedaan peran yang sama. |
| Resource validity | `video1.mp4` tetap tidak terverifikasi dan tidak dibutuhkan untuk memahami draft. |
| Editorial readiness | Final content approval PO tercatat untuk baseline versi 1.1; persetujuan ini tidak mencakup validasi atau persetujuan publikasi. |
| Accessibility | Tabel latihan memiliki header dan instruksi teks; belum dilakukan pengujian aksesibilitas. |
| Maintainability | Identitas sumber, status, dan batas keputusan dicatat; tidak ada metadata sumber yang diubah. |

Ini adalah pemeriksaan statis terbatas selama authoring. Tidak ada SME yang ditunjuk atau dikonfirmasi untuk materi ini. Tidak dilakukan learner testing, browser rendering, HTML validation, atau runtime testing.

### Batas tata kelola

Urutan editorial konseptual yang telah disetujui adalah `Draft → In Review → Changes Required (when needed) → Approved → Published`. PO telah menyetujui final content untuk dokumen ini; `Published` tetap diwarisi dari CurriculumVersion dan tidak disetujui di sini. Status `required` pada sumber tidak sama dengan persetujuan konten. Bagian Editorial and Content Review mencatat batas persetujuan, bukan menciptakan authorized actor, tanda tangan, atau status publikasi terpisah.

### PO Decision — Acceptance as Content Baseline

| Field | Decision |
|---|---|
| Decision | `OPTION A — ACCEPT AS CONTENT BASELINE` |
| Decision date | `2026-12-02` |
| Accepted baseline | S1-M6 Full Lesson Content, version `1.0`: `html-css-fundamentals-s1-m6` — Metadata Dokumen HTML |

PO menerima versi 1.0 sebagai baseline konten S1-M6. Keputusan penerimaan baseline tersebut merupakan keputusan historis dan tidak mengubah materi learner-facing maupun status Gate dan K-41.

### PO Decision — Final Content Approval

| Field | Decision |
|---|---|
| Decision | `APPROVE FINAL CONTENT` |
| Decision date | `2026-12-02` |
| Approved final-content baseline | S1-M6 Full Lesson Content, version `1.1`: `html-css-fundamentals-s1-m6` — Metadata Dokumen HTML |
| Supporting QA report | `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M6_TECHNICAL_EDITORIAL_QA_REPORT.md` |
| QA verdict | `PASS` — 0 Critical, 0 Major, 0 Minor, 1 Informational |

PO menyetujui versi 1.1 sebagai baseline konten final. Satu temuan Informational pada laporan QA berkaitan dengan validasi yang belum dilakukan dan bukan merupakan cacat konten. Persetujuan final konten tidak menyatakan SME validation, learner testing, browser rendering, HTML validation, publication approval, implementation authorization, atau otorisasi database maupun migration. Persetujuan ini tidak mengubah status Gate atau K-41. Versi dokumen 1.2 mencatat keputusan PO ini; substansi materi learner-facing tetap sama.

## 17. Open Decisions and Limitations

- Keputusan PO atas final content approval telah dicatat pada 2026-12-02 untuk baseline versi 1.1. Tidak ada keputusan publikasi, implementasi, SME validation, learner testing, browser rendering, atau HTML validation.
- Jenis atau contoh metadata lain di luar `<title>` dan `<meta charset>` yang sudah diperkenalkan di S1-M1 tidak termasuk scope authoring ini; perlu keputusan PO tersendiri sebelum ditambahkan.
- Tidak ditetapkan completion criteria K-41, pemetaan Quiz/Project, validator, perilaku penyimpanan, atau bukti penyelesaian. K-41 tetap `NOT YET IMPLEMENTED`.
- Prasyarat yang tercantum mengikuti keputusan PO untuk S1-M6; dokumen ini tidak menyatakan bahwa urutan Stage menjadi mandatory progression rule sistem.
- Nama `video1.mp4` tidak membuktikan resource tersedia, relevan, berlisensi, atau disetujui.
- Tidak ada source metadata atau curriculum JSON yang diubah.

### Gate and K-41 preservation

| Gate / item | Status |
|---|---|
| Gate 1 | `APPROVED` |
| Gate 2 | `OPEN` |
| Gate 3 | `BLOCKED` |
| Gate 4 | `BLOCKED` |
| Gate 5 | `BLOCKED` |
| Gate 6 | `NOT STARTED` |
| K-41 | `NOT YET IMPLEMENTED` |

Persetujuan final konten PO tidak mengubah Gate atau status K-41.

## 18. Change Log

| Version | Date | Change |
|---|---|---|
| 1.0 | 2026-12-02 | Draft full Lesson S1-M6 dibuat sesuai scope, objectives, sections, dan prerequisites yang disetujui PO untuk authoring; belum merupakan final content approval. |
| 1.1 | 2026-12-02 | Mencatat keputusan PO `OPTION A — ACCEPT AS CONTENT BASELINE` atas versi 1.0. Status dokumen tetap `DRAFT — FOR PO REVIEW`; materi learner-facing tidak berubah. |
| 1.2 | 2026-12-02 | Mencatat keputusan PO `APPROVE FINAL CONTENT` atas baseline versi 1.1, merujuk laporan QA `PASS` dengan satu temuan Informational tentang validasi yang belum dilakukan; status menjadi `APPROVED — FINAL CONTENT (PO)` dan materi learner-facing tidak berubah. |
| 1.3 | 2026-12-02 | Memperjelas urutan historis antara brief authoring dan persetujuan final PO, serta menyesuaikan heading pemeriksaan editorial statis; status persetujuan dan substansi materi tidak berubah. |
| 1.4 | 2026-12-02 | Menyelaraskan tiga istilah administratif pada heading dan teks pemeriksaan editorial; keputusan, status, dan substansi materi tidak berubah. |
