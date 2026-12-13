# Phase 04.1 — Program 01 S3-M6 Proposal Review

## 1. Informasi Dokumen

| Field | Value |
|---|---|
| Status | `DRAFT — FOR PO REVIEW` |
| Versi | 1.2 |
| Tanggal dibuat | 2026-12-02 |
| Terakhir diperbarui | 2026-12-02 |
| Program | Program 01 — HTML & CSS Fundamentals |
| Tujuan | Menyajikan analisis berbasis sumber untuk keputusan PO tentang kelayakan, ruang lingkup, dan batas pembelajaran S3-M6 sebelum perencanaan atau authoring konten lengkap. |
| Batas | Proposal ini mencatat keputusan PO atas scope desain S3-M6. Dokumen ini bukan full Lesson content, persetujuan konten final, atau otorisasi publikasi/implementasi. |

Keputusan PO yang telah dicatat dibedakan dari detail teknis dan authoring yang masih `OPEN` atau `PROPOSED — FOR PO REVIEW`. Fakta sumber tetap dibedakan dari keputusan dan rekomendasi.

## 2. Identitas dan Scope Sumber

Nilai berikut disalin dari entry Program 01 pada `data/curriculum/learning_roadmap.json`.

| Field | Nilai sumber | Klasifikasi |
|---|---|---|
| Lesson ID | `html-css-fundamentals-s3-m6` | VERIFIED SOURCE FACT |
| Judul | `Gambar Responsif dan Pencegahan Overflow` | VERIFIED SOURCE FACT |
| Program | Program 01 — `HTML & CSS Fundamentals` | VERIFIED SOURCE FACT |
| Stage | Stage 3 — `Layout & Responsive`; Stage ID `html-css-fundamentals-s3`; level `Intermediate` | VERIFIED SOURCE FACT |
| Tujuan Stage | `Membangun layout modern dan halaman yang responsif.` | VERIFIED SOURCE FACT; tujuan Stage, bukan objective S3-M6 |
| Urutan sumber | `5` | VERIFIED SOURCE FACT |
| Type | `material` | VERIFIED SOURCE FACT |
| Requiredness | `required` | VERIFIED SOURCE FACT; bukan bukti konten disetujui atau lengkap |
| Content status | `PROPOSED` | VERIFIED SOURCE FACT; bukan persetujuan PO atas proposal ini |
| Deskripsi sumber | `Memilih cara menyajikan gambar pada ruang yang berubah dan mendiagnosis overflow pada viewport sempit.` | VERIFIED SOURCE FACT |
| Referensi resource | `video1.mp4` (`video_file`) | VERIFIED SOURCE FACT hanya sebagai nama file; ketersediaan dan kesesuaian tidak diverifikasi |
| Progression Stage | `requires_passing_stage: 2` | VERIFIED SOURCE FACT; menyatakan dependency Stage pada sumber, bukan prasyarat rinci per Lesson |

Pada Stage 3, entry materi memiliki urutan 1–5 untuk S3-M1, S3-M2, S3-M3, S3-M4, dan S3-M6; quiz Stage terpisah memakai ID `html-css-fundamentals-s3-m5` dan `order: 5`. Nilai urutan ini dipertahankan sebagaimana JSON. Proposal ini tidak menyimpulkan relasi fisik Lesson-to-Module atau aturan progression di antara Lesson dari nomor tersebut.

### Keputusan PO S3-M6 — 2026-12-02

Keputusan berikut disetujui PO pada 2026-12-02 dan dicatat di sini tanpa membuat ID keputusan:

1. **Scope pembelajaran disetujui:** memahami hubungan ukuran gambar dengan ruang kontainer yang tersedia; mengidentifikasi gambar yang melebihi ruang tersedia dan menyebabkan overflow pada viewport sempit; memilih pendekatan dasar agar gambar menyesuaikan ruang yang tersedia; dan memahami hubungan penyesuaian ukuran gambar dengan pencegahan overflow.
2. **Materi di luar scope disetujui:** art direction, `srcset`, `sizes`, optimasi gambar, kompresi, lazy loading, `object-fit`, cropping, pendalaman aspect ratio, Flexbox, Grid, Media Query, framework, dan pengujian lintas-browser.
3. **Learning Objectives disetujui dengan redaksi persis** sebagaimana tercantum pada §6.
4. **Struktur empat section disetujui** sebagaimana judul dan urutan pada §8.
5. **Tiga prasyarat disetujui** sebagaimana tercantum pada §9. Kelulusan Stage 2 tetap dependency sistem dari metadata sumber, bukan prasyarat khusus materi; S3-M4 bukan prasyarat formal.
6. **Jenis contoh dan latihan disetujui** sebagaimana dicatat pada §10. Detail learner-facing, kode, jawaban, dan evaluasi tetap belum di-author.
7. **Kebijakan video sementara disetujui untuk seluruh video pembelajaran Program 01:** `video1.mp4` wajib menjadi bagian pembelajaran, dengan materi tertulis sebagai pendamping. Relevansi, kelayakan, ketersediaan, dan aksesibilitas harus diverifikasi sebelum publikasi. Nama file saja tidak membuktikan kesesuaian. Jika video belum terverifikasi atau tidak sesuai, statusnya tetap OPEN dan persyaratan publikasi belum terpenuhi. Arahan ini berlaku sampai ada keputusan PO baru.

Keputusan tersebut menetapkan baseline desain instruksional, bukan redaksi atau isi lengkap Lesson, validasi SME, learner testing, persetujuan publikasi, maupun otorisasi implementasi. Metadata sumber pada §2 tetap persis seperti JSON.

### Keputusan PO tambahan — Teknik CSS dan demonstrasi, 2026-12-02

Setelah proposal versi 1.1, PO secara eksplisit menyetujui teknik CSS dasar berikut untuk S3-M6:

```css
img {
  max-width: 100%;
  height: auto;
}
```

Keputusan tersebut mencakup penggunaan selector langsung `img`, deklarasi `max-width: 100%`, dan deklarasi `height: auto`. Demonstrasi yang disetujui menggunakan gambar dengan ukuran asli 800px:

- Kontainer 600px tanpa penyesuaian: gambar melampaui ruang kontainer sebesar 200px.
- Kontainer 300px tanpa penyesuaian: gambar melampaui ruang kontainer sebesar 500px.
- Kontainer 300px dengan CSS yang disetujui: lebar gambar dibatasi maksimal 300px dan tinggi menyesuaikan secara otomatis.

Keputusan CSS dan demonstrasi ini dicatat sebagai keputusan PO yang dibuat setelah baseline proposal v1.1; bukan keputusan yang telah tercatat pada versi sebelumnya. Keputusan ini tidak mengubah batas scope lainnya atau menyetujui isi lengkap Lesson, validasi SME, learner testing, publikasi, maupun implementasi.

## 3. Sumber dan Bukti yang Diperiksa

| Sumber | Pemeriksaan dan batas bukti |
|---|---|
| `data/curriculum/learning_roadmap.json` | Entry lengkap Program 01 S3-M6, objek Stage 3 beserta seluruh entry materi dan quiz, dan metadata Program/Stage diperiksa langsung. JSON adalah bukti nilai sumber, bukan bukti keputusan PO atau keadaan database. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_CONTENT_STANDARD_AND_PILOT.md` (TF08) | Struktur standar konten, gap map Stage 3, kebijakan resource, dan batas authoring/implementasi diperiksa langsung. Rekomendasi yang berstatus proposed/open di sana tidak diperlakukan sebagai keputusan baru. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_PILOT_REVIEW_AND_STANDARD_REFINEMENT.md` (TF09 Revision 0.2) | Keputusan baseline TF09-PO-01 sampai TF09-PO-07, prinsip standar, keputusan video opsional, dan Gate/K-41 diperiksa langsung. Keputusan khusus S1-M1 tidak diwariskan sebagai scope S3-M6. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_PILOT_CONTENT_AUTHORING_AND_TECHNICAL_REVIEW.md` (TF10) | Pilot S1-M1, keputusan TF10-PO-01, status baseline pilot, batas authoring, dan governance diperiksa langsung. Dokumen menetapkan CSS dikecualikan dari S1-M1 dan dikenalkan pada Lesson berikutnya, tetapi tidak menetapkan scope S3-M6. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M2_FULL_LESSON_CONTENT.md` | Draft S1-M2 diperiksa untuk melihat pengenalan HTML image dan CSS dasar. Statusnya `DRAFT — FOR PO REVIEW`; isi dan keputusan khusus S1-M2 bukan keputusan S3-M6. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M3_FULL_LESSON_CONTENT.md` (TF15 v1.7) | Konten S1-M3 final-approved diperiksa sebagai konteks pembelajaran HTML terdahulu. Cakupannya daftar dan tabel; keputusan khusus S1-M3 tidak diwariskan. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_CONTENT_READINESS_ASSESSMENT.md` (v1.1) | Bagian S3 dan keseluruhan kesimpulan readiness diperiksa langsung. Dokumen menyebut S3-M1 sampai S3-M6 `NOT READY`, tidak menemukan body S3-M6 pada cakupan assessment, dan merekomendasikan keputusan atas proposal sebelum draft dibuat. |
| Keputusan PO yang dicatat dalam review ini | Arahan PO bertanggal 2026-12-02 untuk scope, Learning Objectives, struktur, prasyarat, contoh/latihan, dan kebijakan video sementara. Ini adalah keputusan desain untuk S3-M6, bukan perubahan source JSON atau catatan SME. |

Pencarian file `docs/phase-04` menemukan dokumen lesson S1-M2, S1-M3, dan S2-M6, tetapi tidak menemukan dokumen lesson S3-M1, S3-M2, S3-M3, S3-M4, atau S3-M6. Karena itu, rincian pembelajaran Stage 3 di bagian berikut bersumber dari metadata JSON dan catatan readiness, bukan inspeksi body lesson Stage 3. Tidak ada dokumen S3 yang dinyatakan telah diperiksa bila tidak ditemukan.

## 4. Source Intent

### VERIFIED SOURCE FACTS

Deskripsi sumber secara eksplisit menyebut dua pekerjaan belajar: memilih cara menyajikan gambar ketika ruang yang tersedia berubah, dan mendiagnosis overflow pada viewport sempit. Judul menempatkan topik pada gambar responsif dan pencegahan overflow. Stage 3 memiliki tujuan umum membangun layout modern dan halaman responsif.

PO telah memperjelas source intent menjadi scope yang disetujui: fokus pada hubungan ukuran gambar dengan ruang kontainer; mengenali gambar yang melebihi ruang dan menyebabkan overflow pada viewport sempit; memilih pendekatan dasar untuk menyesuaikan ukuran gambar; dan menjelaskan hubungannya dengan pencegahan overflow. Teknik CSS dasar dan demonstrasi yang kemudian disetujui PO dicatat pada §2. Uraian learner-facing dan rincian authoring lainnya tetap OPEN.

### REASONABLE INFERENCES

- Peserta perlu menghubungkan ukuran gambar yang dirender dengan lebar ruang atau kontainer yang tersedia.
- Peserta perlu mengenali gambar yang melebihi ruang tersedia dan menyebabkan overflow pada viewport sempit; hubungan ini telah ditegaskan dalam keputusan PO.
- Peserta perlu memilih pendekatan dasar untuk menyesuaikan ukuran gambar. Teknik CSS dasar berupa selector langsung `img` dengan `max-width: 100%` dan `height: auto` telah disetujui PO pada 2 Desember 2026 dan dicatat pada §2. Detail penerapan dalam penjelasan learner-facing tetap menjadi bagian dari tahap authoring.

Interpretasi umum mengenai ukuran dan ruang berasal dari source intent. Batas scope di atas merupakan keputusan PO 2026-12-02. Teknik CSS yang secara eksplisit disetujui PO setelah proposal v1.1 dicatat pada §2; tidak ada teknik tambahan yang disimpulkan sebagai keputusan.

## 5. Hubungan dengan Lesson Stage 3

| Lesson | VERIFIED SOURCE FACTS | Batas/implikasi untuk proposal S3-M6 |
|---|---|---|
| S3-M1 — Display, Position, dan Flow | Urutan 1; deskripsi: `Block, inline, position relative/absolute/fixed.` | Hindari mengajarkan ulang model display atau positioning. Hubungan posisi gambar dengan layout hanya boleh disebut bila benar-benar diperlukan dan disetujui. |
| S3-M2 — Flexbox | Urutan 2; deskripsi membahas layout satu dimensi dengan flex container dan item. | Jangan menjadikan flex container, alignment, wrapping, atau pola layout flex sebagai bagian dari solusi inti. |
| S3-M3 — CSS Grid | Urutan 3; deskripsi membahas layout dua dimensi dengan grid. | Jangan mengajarkan grid atau menjadikan perancangan grid sebagai prasyarat/latihan S3-M6. |
| S3-M4 — Responsive Design & Media Query | Urutan 4; deskripsi secara eksplisit menyebut mobile-first, viewport meta, dan breakpoint. | S3-M6 dapat menggunakan konteks layar sempit yang sudah disebut sumbernya, tetapi tidak perlu mengulang strategi mobile-first, viewport meta, atau mengajarkan breakpoint/media query. Ketergantungan penguasaan S3-M4 belum diputuskan. |
| S3-M6 — Gambar Responsif dan Pencegahan Overflow | Urutan 5; deskripsi membahas pemilihan cara menyajikan gambar pada ruang berubah dan diagnosis overflow pada viewport sempit. | Proposal membatasi fokus pada ukuran gambar terhadap ruang yang tersedia dan diagnosis overflow terkait, sesuai deskripsi. |

### Batas bukti

TF08 dan Content Readiness Assessment v1.1 menyatakan bahwa body S3-M1–M4 tidak ditemukan pada cakupan pemeriksaannya; pencarian file Phase 04.1 saat ini juga tidak menemukan dokumen lesson Stage 3 tersebut. Maka, tabel di atas membedakan metadata yang terverifikasi dari potensi duplikasi yang perlu diperiksa kembali saat lesson terkait tersedia. Tidak ada klaim tentang rincian aktual atau persetujuan isi Lesson S3-M1–M4.

## 6. Scope dan Learning Objectives yang Disetujui PO

### Scope pembelajaran

PO menyetujui scope berikut pada 2026-12-02:

1. Memahami hubungan ukuran gambar dengan ruang kontainer yang tersedia.
2. Mengidentifikasi gambar yang melebihi ruang tersedia dan menyebabkan overflow pada viewport sempit.
3. Memilih pendekatan dasar agar gambar menyesuaikan ruang yang tersedia.
4. Memahami hubungan penyesuaian ukuran gambar dengan pencegahan overflow.

### Learning Objectives

Redaksi berikut disetujui PO dan harus dipertahankan persis:

1. "Menjelaskan bagaimana gambar yang ukurannya melebihi ruang kontainer yang tersedia dapat menyebabkan overflow pada viewport sempit."
2. "Diberikan kondisi halaman dengan ruang kontainer yang berubah, memilih pendekatan dasar untuk menyesuaikan ukuran gambar dengan ruang yang tersedia serta menjelaskan hubungannya dengan pencegahan overflow."

Objective tersebut tidak menentukan properti CSS, tetapi PO telah menyetujui teknik dan demonstrasi dasar yang dicatat pada §2. Cara mempertahankan proporsi dijelaskan oleh `height: auto` pada tingkat dasar sesuai keputusan tersebut; rincian learner-facing, contoh jawaban, dan kriteria penilaian tetap OPEN atau `PROPOSED — FOR PO REVIEW` sesuai tahap authoring selanjutnya.

## 7. Materi di Luar Scope

PO menetapkan materi berikut tetap di luar scope S3-M6 pada 2026-12-02:

- Art direction.
- `srcset` dan `sizes`.
- Optimasi gambar dan kompresi.
- Lazy loading.
- `object-fit` dan cropping.
- Pendalaman aspect ratio.
- Flexbox dan Grid.
- Media Query.
- Framework.
- Pengujian lintas-browser.

Daftar ini adalah batas scope yang disetujui PO. Materi lain yang tidak tercakup dalam scope pembelajaran §6 tidak otomatis disetujui; penambahannya memerlukan keputusan PO yang terpisah.

## 8. Struktur Materi yang Disetujui PO

PO menyetujui empat section berikut dalam urutan ini pada 2026-12-02:

1. **Section 1 — Gambar dan Ruang yang Tersedia**
2. **Section 2 — Mengenali Gambar yang Melampaui Kontainer**
3. **Section 3 — Memilih Cara Menyesuaikan Gambar**
4. **Section 4 — Latihan Diagnosis dan Pemilihan Pendekatan**

Urutan dan judul tersebut merupakan baseline struktur instruksional yang disetujui. Rincian penjelasan per section, transisi, urutan demonstrasi, dan teks pembelajaran tetap OPEN sampai tahap authoring dan review.

## 9. Prasyarat yang Disetujui PO

PO menyetujui tiga prasyarat pembelajaran berikut pada 2026-12-02:

1. Memahami dasar penerapan CSS pada elemen HTML, termasuk selector, property, dan value.
2. Mengenali elemen gambar HTML (`<img>`) dan fungsi dasarnya dalam menampilkan gambar pada halaman web.
3. Memahami konsep dasar ukuran elemen dan ruang kontainer pada halaman web.

Kelulusan Stage 2 pada JSON tetap merupakan dependency sistem, bukan prasyarat khusus materi. S3-M4 tidak menjadi prasyarat formal. Ketentuan tersebut tidak menciptakan aturan progression baru atau mengubah metadata sumber.

## 10. Contoh dan Latihan yang Disetujui

PO menyetujui arah contoh pembelajaran berikut pada 2026-12-02:

- Gambar dengan ukuran lebih besar daripada kontainernya.
- Ilustrasi kondisi gambar ketika ruang kontainer menyempit.
- Perbandingan pendekatan dasar sebelum dan sesudah penyesuaian gambar.

PO menyetujui arah latihan mandiri berikut:

1. Mengidentifikasi penyebab overflow dari kasus gambar.
2. Memilih pendekatan dasar untuk menyesuaikan gambar dengan ruang kontainer.
3. Menjelaskan mengapa pendekatan tersebut membantu mencegah overflow.

Setiap latihan yang kelak dibuat harus mencakup instruksi, contoh jawaban, kunci jawaban, dan penjelasan evaluasi mandiri. Arah contoh dan latihan, serta teknik CSS dan demonstrasi pada §2 sudah disetujui; asset final, naskah instruksi, contoh/kunci jawaban, evaluasi mandiri, dan tingkat kesulitan tetap OPEN. Latihan ini bukan Quiz, Project, aturan penyelesaian, bukti K-41, atau validator.

## 11. Implikasi Content Standard dan Resource Assessment

TF09-PO-01 menyetujui struktur konseptual tujuh komponen inti: Learning Objectives, Core Learning Content, Instructional Material Sections, Examples, Practice/Learning Activities, Supporting Resources, serta Editorial and Content Review. Komponen tersebut adalah kerangka untuk authoring selanjutnya; keputusan itu tidak menyetujui isi berikut untuk S3-M6.

| Komponen | Implikasi bagi S3-M6 | Status |
|---|---|---|
| Learning Objectives | Dua objective pada §6 menggunakan wording yang disetujui PO. | Wording dan jumlah disetujui; alignment rinci dengan konten/latihan dan evaluasi OPEN |
| Core Learning Content | Jelaskan hubungan gambar, ruang kontainer, dan overflow sesuai scope serta dua objective yang disetujui; gunakan teknik CSS dasar dan demonstrasi yang dicatat pada §2. | Scope dan teknik/demonstrasi dasar disetujui; uraian learner-facing terperinci OPEN |
| Instructional Material Sections | Gunakan empat judul dan urutan yang disetujui pada §8. | Struktur disetujui; detail section dan sequence internal OPEN |
| Examples | Gambar lebih besar dari kontainer, ilustrasi kontainer menyempit, dan perbandingan sebelum/sesudah pendekatan dasar menggunakan demonstrasi yang dicatat pada §2. | Arah contoh, teknik, dan angka demonstrasi disetujui; asset final dan teks penjelas learner-facing OPEN |
| Practice / Learning Activities | Tiga arah latihan mandiri yang dicatat pada §10; setiap latihan perlu instruksi, contoh jawaban, kunci, dan penjelasan evaluasi mandiri. | Arah dan komponen minimum disetujui; detail learner-facing OPEN |
| Supporting Resources | `video1.mp4` wajib menjadi bagian pembelajaran; materi tertulis harus tersedia sebagai pendamping video. | Kebijakan sementara Program 01 disetujui; verifikasi video OPEN dan harus selesai sebelum publikasi |
| Editorial and Content Review | Review teknis/editorial diperlukan pada materi yang kelak dibuat sesuai alur konseptual TF09-PO-07. | Bukti review khusus S3-M6 belum ada; peran operasional/SME tidak disimpulkan |

### Resource

JSON mencantumkan `video1.mp4`; ini hanya nama file. TF09-PO-06 sebelumnya menetapkan video sebagai resource opsional. Arahan PO terbaru pada 2026-12-02 menetapkan kebijakan sementara bahwa `video1.mp4` wajib untuk video pembelajaran Program 01 sampai ada keputusan PO baru; materi tertulis tetap menjadi pendamping. Catatan ini tidak mengubah dokumen TF09 atau membuktikan keberadaan file maupun kesesuaiannya untuk S3-M6.

Relevansi isi, kelayakan, ketersediaan, dan aksesibilitas video harus diverifikasi sebelum publikasi. Jika salah satunya belum terverifikasi atau video tidak sesuai, statusnya tetap OPEN dan persyaratan publikasi belum terpenuhi. Tidak ada klaim bahwa isi video telah diperiksa atau sesuai dengan lesson ini.

## 12. Hal yang Masih OPEN

Keputusan PO pada §2 menyelesaikan arah scope, wording dua objective, judul/urutan empat section, tiga prasyarat, jenis contoh/latihan, serta kebijakan video sementara. Hal berikut tetap OPEN dan tidak berubah menjadi keputusan hanya karena dicatat di proposal:

1. Perincian uraian learner-facing yang menjelaskan hubungan ukuran gambar dan ruang kontainer tanpa masuk ke materi di luar scope. Selector `img`, `max-width: 100%`, `height: auto`, dan demonstrasi 800px/600px/300px telah disetujui dan dicatat pada §2.
2. Asset gambar, cuplikan final, teks learner-facing, contoh jawaban, kunci jawaban, dan penjelasan evaluasi mandiri untuk setiap latihan.
3. Verifikasi isi dan relevansi `video1.mp4` khusus S3-M6, kelayakan, ketersediaan/akses, hak penggunaan, dan aksesibilitas. Sampai verifikasi selesai, video wajib belum dapat dianggap memenuhi syarat publikasi.
4. Ketersediaan dan penunjukan SME serta validasi teknis/instruksional; tidak ada validasi SME yang diklaim.
5. Editorial review atas materi lengkap, persetujuan konten final, kesiapan/persetujuan publikasi, dan otorisasi implementasi.
6. Setiap tambahan scope yang tidak tercantum dalam §6 atau materi yang dikecualikan pada §7 memerlukan keputusan PO baru.

Tidak ada keputusan tentang Quiz/Project mapping, kriteria penyelesaian, K-41, validator, relasi fisik Lesson-to-Module, atau Gate transition dalam proposal ini.

## 13. Keterbatasan Analisis

- Analisis kurikulum memakai nilai repository yang dibaca langsung; tidak ada database, seeder, atau representasi runtime yang diperiksa.
- Lesson body S3-M1–M4 dan S3-M6 tidak ditemukan pada file Phase 04.1 yang diperiksa. Analisis overlap Stage 3 karena itu menggunakan deskripsi JSON dan Content Readiness Assessment, bukan konten lengkap.
- Teknik CSS dan demonstrasi dasar yang disetujui PO dicatat pada §2. Detail implementasi tambahan di luar keputusan tersebut tidak disimpulkan atau disetujui.
- `video1.mp4` tidak diperiksa sebagai media. Kebijakan wajib telah dicatat, tetapi tidak ada klaim video tersedia, dapat diakses, atau relevan.
- Tidak dilakukan SME validation, learner testing, browser rendering, HTML/CSS validation, atau evaluasi pengajaran.
- Proposal ini tidak menentukan status implementasi, relasi fisik Lesson-to-Module, Gate transition, K-41 criterion, atau validator.

## 14. Governance dan Change Log

Proposal ini mencatat keputusan PO desain instruksional bertanggal 2026-12-02, namun bukan full Lesson content, persetujuan final materi, validasi SME, learner testing, persetujuan publikasi, atau otorisasi implementasi. Status konten sumber S3-M6 tetap `PROPOSED`; metadata sumber tidak diubah. Kebijakan video wajib adalah arahan sementara tingkat Program 01 hingga keputusan PO baru; verifikasi media tetap OPEN. Gate, K-41, schema, database, dan relasi fisik tidak ditetapkan atau diubah oleh proposal ini.

| Gate / item | Status governance yang dipertahankan |
|---|---|
| Gate 1 | `APPROVED` |
| Gate 2 | `OPEN` |
| Gate 3 | `BLOCKED` |
| Gate 4 | `BLOCKED` |
| Gate 5 | `BLOCKED` |
| Gate 6 | `NOT STARTED` |
| K-41 | `NOT YET IMPLEMENTED` |

### Change Log

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 2026-12-02 | Dokumen proposal review S3-M6 dibuat dari sumber kurikulum dan dokumen Program 01 yang diperiksa; seluruh objective, outline, scope, dan rekomendasi tetap `PROPOSED — FOR PO REVIEW`. |
| 1.1 | 2026-12-02 | Mencatat keputusan PO atas scope, dua Learning Objectives, empat section, prasyarat, arah contoh/latihan, dan kebijakan video sementara Program 01. Teknik CSS, detail konten, serta verifikasi video tetap OPEN; status dokumen tetap DRAFT dan metadata sumber tidak berubah. |
| 1.2 | 2026-12-02 | Mencatat keputusan PO yang dibuat setelah proposal v1.1 tentang selector `img`, `max-width: 100%`, `height: auto`, dan demonstrasi gambar 800px pada kontainer 600px/300px; memperbarui status keputusan CSS terkait tanpa mengubah keputusan OPEN lainnya atau metadata sumber. |

## 15. Targeted Consistency Check

Pemeriksaan terarah setelah revisi memastikan keputusan PO 2026-12-02 tercatat konsisten pada scope, wording LO, section, prasyarat, contoh/latihan, kebijakan video, serta keputusan CSS tambahan yang dibuat setelah proposal v1.1; source metadata dan deskripsi tetap sama; detail learner-facing dan authoring yang belum disetujui tetap OPEN; video tidak dinyatakan telah diverifikasi; status dokumen tetap `DRAFT — FOR PO REVIEW`; serta Gate dan K-41 tidak berubah.
