# Phase 04.1 — Program 01 S3-M6: Gambar Responsif dan Pencegahan Overflow

## 1. Informasi Dokumen

| Field | Nilai |
|---|---|
| Versi dokumen | 1.0 |
| Status dokumen | `DRAFT — FOR PO REVIEW` |
| Tanggal | 2026-12-02 |
| Program | Program 01 — HTML & CSS Fundamentals |
| Lesson ID | `html-css-fundamentals-s3-m6` |
| Judul Lesson | Gambar Responsif dan Pencegahan Overflow |
| Tujuan dokumen | Menyediakan draft lengkap konten tertulis berdasarkan desain instruksional S3-M6 yang disetujui PO. |

Dokumen ini adalah draft konten untuk ditinjau. Dokumen ini tidak menyatakan validasi SME, learner testing, browser rendering, HTML/CSS runtime validation, persetujuan final konten, persetujuan publikasi, atau otorisasi implementasi.

## 2. Identitas Lesson dan Metadata Sumber

Metadata berikut mengikuti `data/curriculum/learning_roadmap.json`. Penulisan materi ini tidak mengubah nilai sumber.

| Field sumber | Nilai |
|---|---|
| Program | Program 01 — HTML & CSS Fundamentals |
| Stage | Stage 3 — Layout & Responsive (`html-css-fundamentals-s3`) |
| Lesson ID | `html-css-fundamentals-s3-m6` |
| Judul sumber | Gambar Responsif dan Pencegahan Overflow |
| Source order | 5 |
| Type | `material` |
| Requiredness | `required` |
| Source content status | `PROPOSED` |
| Source description | `Memilih cara menyajikan gambar pada ruang yang berubah dan mendiagnosis overflow pada viewport sempit.` |
| Referensi resource | `video1.mp4` — nama file dari metadata; ketersediaan dan kesesuaian untuk Lesson ini belum diverifikasi. |

Kelulusan Stage 2 adalah dependency sistem pada metadata kurikulum, bukan prasyarat khusus materi ini. S3-M4 bukan prasyarat formal. Status `PROPOSED` adalah nilai status konten sumber dan tidak berubah karena dokumen draft ini dibuat.

## 3. Baseline Keputusan PO

Proposal S3-M6 v1.1 diterima sebagai baseline desain instruksional. PO mengotorisasi full Lesson content authoring pada 2026-12-02. Baseline tersebut menetapkan scope, dua Learning Objectives, empat judul dan urutan section, tiga prasyarat, arah contoh/latihan, serta kebijakan video sementara Program 01.

Teknik CSS utama yang disetujui untuk materi ini adalah:

```css
img {
  max-width: 100%;
  height: auto;
}
```

`max-width: 100%` membatasi lebar gambar agar tidak melebihi lebar ruang kontainer yang tersedia. `height: auto` menyesuaikan tinggi ketika lebar gambar dibatasi sehingga proporsi gambar tetap terjaga. Selector `img` digunakan secara langsung. Tidak ada teknik lain yang ditambahkan sebagai solusi utama.

PO juga menyetujui demonstrasi tiga kondisi dengan gambar asli selebar 800px: kontainer 600px tanpa penyesuaian, kontainer 300px tanpa penyesuaian, dan kontainer 300px dengan aturan CSS di atas. `gambar.jpg` adalah placeholder ilustratif dan bukan pernyataan bahwa aset tersebut tersedia.

Video pembelajaran wajib menggunakan `video1.mp4`, dengan materi tertulis sebagai pendamping. Relevansi, kelayakan, ketersediaan, hak penggunaan, dan aksesibilitas video masih OPEN sampai diverifikasi. Kebijakan wajib ini merupakan arahan sementara Program 01 sampai ada keputusan PO baru.

Keputusan desain ini bukan persetujuan final atas konten, validasi SME, learner testing, persetujuan publikasi, atau otorisasi implementasi.

### Sumber baseline

| Sumber | Penggunaan |
|---|---|
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S3_M6_PROPOSAL_REVIEW.md` — v1.1 | Accepted as instructional design baseline; keputusan PO khusus S3-M6 diutamakan atas rekomendasi umum. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_CONTENT_STANDARD_AND_PILOT.md` — TF08 | Struktur konten dan pola authoring Program 01. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_PILOT_REVIEW_AND_STANDARD_REFINEMENT.md` — TF09 Revision 0.2 | Struktur tujuh komponen TF09-PO-01 dan governance umum. Kebijakan video wajib terbaru untuk Program 01 mengikuti keputusan PO S3-M6 yang dicatat pada baseline v1.1. |
| `data/curriculum/learning_roadmap.json` | Metadata sumber yang dicatat pada §2; tidak diubah. |

## 4. Learning Objectives

Redaksi berikut disetujui PO dan dipertahankan persis:

1. "Menjelaskan bagaimana gambar yang ukurannya melebihi ruang kontainer yang tersedia dapat menyebabkan overflow pada viewport sempit."
2. "Diberikan kondisi halaman dengan ruang kontainer yang berubah, memilih pendekatan dasar untuk menyesuaikan ukuran gambar dengan ruang yang tersedia serta menjelaskan hubungannya dengan pencegahan overflow."

Penjelasan, demonstrasi, tiga latihan mandiri, jawaban, dan evaluasi mandiri di dokumen ini diarahkan untuk mendukung kedua objective tersebut. Tidak ada Learning Objective tambahan.

## 5. Prasyarat

Prasyarat yang disetujui PO:

1. Memahami dasar penerapan CSS pada elemen HTML, termasuk selector, property, dan value.
2. Mengenali elemen gambar HTML (`<img>`) dan fungsi dasarnya dalam menampilkan gambar pada halaman web.
3. Memahami konsep dasar ukuran elemen dan ruang kontainer pada halaman web.

Kelulusan Stage 2 tetap dependency sistem, bukan prasyarat khusus materi. S3-M4 bukan prasyarat formal.

## 6. Gambaran Umum Pembelajaran

Gambar dapat memiliki ukuran asli yang lebih besar daripada ruang yang disediakan halaman. Jika lebar gambar tidak dibatasi, gambar dapat melewati tepi kontainer. Ketika ruang halaman menyempit, bagian gambar yang melampaui kontainer menjadi lebih besar dan dapat menyebabkan overflow pada viewport.

Dalam Lesson ini, Anda akan menghubungkan ukuran gambar dengan ruang kontainer, mengenali kasus gambar yang melampaui ruang, lalu menggunakan satu pendekatan CSS dasar untuk membatasi lebar gambar. Anda juga akan melihat mengapa tinggi otomatis membantu menjaga proporsi ketika lebar gambar menyesuaikan kontainer.

Contoh dan latihan memakai ukuran sederhana agar perubahan mudah dibandingkan. Nilai 800px, 600px, dan 300px adalah kondisi demonstrasi yang ditetapkan untuk Lesson, bukan hasil pengukuran browser atau aset yang diperiksa.

## 7. Section 1 — Gambar dan Ruang yang Tersedia

### Ukuran gambar dan kontainer

Gambar memiliki ukuran saat ditampilkan. Kontainer adalah ruang pada halaman yang menampung gambar. Jika lebar tampilan gambar lebih besar daripada lebar ruang kontainer, gambar dapat terlihat melewati tepi ruang tersebut.

Bayangkan sebuah gambar dengan lebar asli 800px di dalam kontainer selebar 600px. Tanpa aturan yang membatasi lebar gambar, gambar tetap dapat ditampilkan selebar ukuran aslinya. Selisih 200px berada di luar lebar kontainer. Jika ruang kontainer berubah, hubungan antara lebar gambar dan ruang yang tersedia juga perlu diperhatikan.

Ukuran kontainer tidak selalu sama pada semua kondisi halaman. Area kontainer yang lebih sempit menyediakan lebih sedikit ruang untuk gambar. Karena itu, sebuah gambar yang muat pada area lebar dapat melampaui area yang sama ketika ruang menyempit.

### Istilah penting

- **Gambar** adalah konten visual yang ditampilkan oleh elemen HTML `<img>`.
- **Kontainer** adalah ruang yang menampung elemen gambar pada contoh ini.
- **Viewport** adalah area halaman yang sedang terlihat pada layar.
- **Overflow** terjadi ketika konten melampaui ruang yang disediakan. Dalam Lesson ini, perhatian diarahkan pada gambar yang melampaui kontainer dan dapat melewati area viewport yang sempit.

Istilah-istilah ini menjelaskan hubungan yang akan diperiksa pada contoh berikutnya. Fokusnya tetap satu gambar dan ruang kontainernya.

### Cek pemahaman

Jika gambar berukuran 800px ditempatkan pada ruang kontainer selebar 600px tanpa penyesuaian, apakah lebar gambar dapat melampaui kontainer?

**Jawaban:** Ya. Gambar lebih lebar daripada ruang yang tersedia, sehingga dapat melewati tepi kontainer.

## 8. Section 2 — Mengenali Gambar yang Melampaui Kontainer

Untuk mengenali penyebab overflow, bandingkan lebar gambar dengan lebar kontainer. Pada contoh Lesson, gambar yang sama memiliki lebar asli 800px.

### Kondisi A: kontainer 600px

Kontainer menyediakan lebar 600px, sedangkan gambar tetap 800px karena belum ada aturan penyesuaian. Gambar melampaui kontainer selebar 200px. Jika ruang tampilan yang tersedia juga 600px, bagian yang melampaui kontainer dapat keluar dari viewport.

Pada tahap ini, penyebabnya adalah lebar gambar yang lebih besar daripada ruang kontainer. Belum ada aturan CSS yang membatasi lebar gambar.

### Kondisi B: kontainer menyempit menjadi 300px

Gambar masih memiliki lebar 800px, sementara kontainer kini hanya selebar 300px. Gambar melampaui kontainer selebar 500px. Masalah lebih terlihat karena perbedaan antara ukuran gambar dan ruang yang tersedia semakin besar.

Jika viewport sempit menyediakan ruang 300px, bagian gambar yang melewati kontainer dapat menyebabkan halaman melampaui area yang terlihat. Diagnosis tetap berpusat pada gambar yang lebih lebar daripada kontainer, bukan pada perubahan layout lain.

### Cara mendiagnosis

Saat memeriksa kasus, lakukan langkah berikut:

1. Tentukan lebar ruang kontainer yang tersedia pada kasus.
2. Periksa apakah gambar masih menggunakan lebar yang lebih besar daripada ruang tersebut.
3. Hubungkan bagian yang melampaui tepi kontainer dengan overflow yang tampak pada viewport sempit.
4. Jelaskan penyebabnya sebelum memilih pendekatan penyesuaian.

Diagnosis yang baik menyebutkan hubungan ukuran, bukan hanya mengatakan bahwa halaman “terlalu lebar”.

### Cek pemahaman

Gambar 800px berada dalam kontainer 300px tanpa aturan penyesuaian. Apa penyebab gambar melampaui kontainer?

**Jawaban:** Lebar gambar 800px lebih besar daripada lebar kontainer 300px. Karena lebarnya tidak dibatasi, gambar dapat melampaui ruang yang tersedia.

## 9. Section 3 — Memilih Cara Menyesuaikan Gambar

Untuk contoh sederhana ini, gunakan aturan CSS berikut:

```css
img {
  max-width: 100%;
  height: auto;
}
```

### Membaca aturan CSS

Selector `img` memilih elemen gambar. Aturan ini diterapkan langsung pada elemen gambar dalam contoh.

Deklarasi `max-width: 100%` membatasi lebar gambar sampai maksimum 100% dari lebar ruang kontainer yang tersedia. Aturan ini tidak memaksa gambar kecil menjadi lebih besar; pada contoh, gambar 800px menyusut saat kontainernya lebih sempit daripada ukuran gambar.

Deklarasi `height: auto` membuat tinggi mengikuti lebar gambar yang digunakan. Dengan begitu, gambar menyesuaikan ruang tanpa ditarik atau ditekan secara tidak proporsional. Kita tidak perlu menghitung rasio gambar untuk memahami fungsi dasar aturan ini.

### Hubungan dengan pencegahan overflow

Jika gambar tidak lebih lebar daripada kontainer, gambar tidak melewati tepi kontainer karena ukuran lebarnya. Pada kontainer 300px, gambar 800px dibatasi agar lebarnya mengikuti ruang kontainer. Tinggi otomatis menyesuaikan dengan lebarnya.

Aturan ini membahas penyebab yang sedang dipelajari, yaitu gambar yang melebihi lebar kontainer. Aturan ini tidak dimaksudkan untuk memperbaiki semua jenis overflow pada halaman.

### Cek pemahaman

Dalam aturan tersebut, deklarasi mana yang membatasi lebar gambar dan deklarasi mana yang menyesuaikan tingginya?

**Jawaban:** `max-width: 100%` membatasi lebar maksimum terhadap ruang kontainer. `height: auto` menyesuaikan tinggi ketika lebar berubah.

## 10. Section 4 — Latihan Diagnosis dan Pemilihan Pendekatan

Gunakan pola berpikir berikut saat menghadapi kasus:

1. **Amati ruang:** berapa lebar ruang kontainer yang tersedia?
2. **Bandingkan ukuran:** apakah lebar gambar lebih besar daripada ruang itu?
3. **Jelaskan masalah:** jika gambar melewati tepi kontainer, jelaskan bagaimana hal tersebut dapat menyebabkan overflow pada viewport sempit.
4. **Pilih pendekatan:** untuk kasus Lesson ini, pilih batas lebar `max-width: 100%` agar gambar tidak lebih lebar daripada ruang kontainer.
5. **Periksa hasil yang diharapkan:** `height: auto` menjaga tinggi menyesuaikan ketika lebar gambar berubah.

Pola ini membantu Anda menjelaskan sebab dan memilih pendekatan, bukan sekadar menyalin deklarasi. Tiga latihan mandiri pada §12 meminta Anda menerapkan pola ini pada kasus terpisah.

## 11. Contoh dan Demonstrasi Kode

Ketiga kondisi berikut menggunakan struktur HTML yang sama dan placeholder gambar yang sama:

```html
<div class="container">
  <img src="gambar.jpg" alt="Ilustrasi demonstrasi">
</div>
```

`gambar.jpg` hanya placeholder ilustratif; ketersediaan aset ini tidak diperiksa. Untuk membandingkan kondisi, anggap ruang kontainer yang disebut pada tiap contoh adalah ruang konten yang tersedia. Contoh berikut adalah penjelasan konseptual dan bukan hasil browser rendering.

### Kondisi A — Kontainer 600px, tanpa penyesuaian

**CSS kondisi:**

```css
.container {
  width: 600px;
}
```

1. **Kondisi awal:** gambar memiliki lebar asli 800px dan kontainer menyediakan lebar 600px.
2. **Masalah yang terlihat:** gambar melampaui kontainer selebar 200px.
3. **Penyebab:** tidak ada aturan yang membatasi lebar gambar; gambar tetap lebih lebar daripada ruang kontainer.
4. **Pendekatan yang dipilih:** pada kondisi awal ini belum ada penyesuaian. Kondisi ini menjadi pembanding.
5. **Hasil yang diharapkan:** gambar tampak melampaui tepi kontainer. Jika area viewport yang tersedia sama sempitnya dengan kontainer, bagian yang melampaui juga dapat keluar dari viewport.

CSS kondisi A hanya menetapkan lebar kontainer. Tidak ada selector atau deklarasi gambar pada kondisi sebelum penyesuaian.

### Kondisi B — Kontainer 300px, tanpa penyesuaian

**CSS kondisi:**

```css
.container {
  width: 300px;
}
```

1. **Kondisi awal:** gambar yang sama tetap 800px, sedangkan kontainer menyempit menjadi 300px.
2. **Masalah yang terlihat:** gambar melampaui kontainer selebar 500px; bagian yang melewati tepi lebih besar daripada pada kondisi A.
3. **Penyebab:** lebar gambar tetap 800px dan tidak dibatasi meskipun ruang kontainer berkurang.
4. **Pendekatan yang dipilih:** kondisi ini tetap tanpa penyesuaian agar penyebab overflow dapat diamati.
5. **Hasil yang diharapkan:** gambar jauh lebih lebar daripada kontainer. Pada viewport sempit dengan ruang yang sama, bagian tersebut dapat melewati area yang terlihat.

CSS kondisi B adalah aturan terpisah untuk demonstrasi sebelum penyesuaian; aturan ini tidak digabungkan dengan CSS kondisi A.

### Kondisi C — Kontainer 300px, dengan penyesuaian

**CSS kondisi:**

```css
.container {
  width: 300px;
}

img {
  max-width: 100%;
  height: auto;
}
```

1. **Kondisi awal:** gambar 800px berada pada kontainer selebar 300px.
2. **Masalah yang terlihat sebelum penyesuaian:** pada kondisi B, gambar melampaui kontainer selebar 500px.
3. **Penyebab:** ukuran gambar lebih besar daripada ruang kontainer.
4. **Pendekatan yang dipilih:** selector `img` memakai `max-width: 100%` dan `height: auto`.
5. **Hasil yang diharapkan:** lebar gambar dibatasi sampai ruang kontainer, sehingga dalam contoh ini lebarnya menyesuaikan menjadi paling banyak 300px. Tinggi ikut menyesuaikan dan proporsi gambar tetap terjaga. Gambar tidak lagi melampaui kontainer karena lebarnya.

CSS kondisi C berdiri sendiri. Aturan penyesuaian tidak dicampur dengan contoh sebelum penyesuaian, sehingga deklarasi tidak saling bertentangan.

## 12. Latihan Mandiri, Jawaban, dan Evaluasi

Kerjakan setiap latihan sebelum membaca contoh dan kunci jawaban. Semua kasus memakai satu gambar dengan lebar asli 800px, kecuali dinyatakan lain. Anggap ukuran kontainer yang disebut adalah ruang yang tersedia. Latihan ini untuk belajar mandiri, bukan Quiz atau penilaian berstatus lulus/gagal.

### Latihan Mandiri 1 — Mengidentifikasi Penyebab Overflow

**Instruksi:** Baca kasus berikut. Sebutkan ukuran gambar dan kontainer, lalu jelaskan penyebab gambar melampaui ruang dan hubungannya dengan overflow pada viewport sempit.

**Kasus:** Gambar 800px berada dalam kontainer 600px tanpa aturan CSS yang membatasi lebar gambar. Ruang viewport yang tersedia pada kasus ini juga 600px.

**Contoh jawaban:** Gambar lebih lebar 200px daripada kontainer. Karena lebarnya tidak dibatasi, gambar melewati tepi kontainer dan bagian tersebut melampaui ruang viewport yang tersedia.

**Kunci jawaban:** Gambar 800px lebih lebar daripada kontainer dan viewport 600px. Selisihnya 200px. Gambar yang tidak dibatasi dapat keluar dari ruang kontainer dan menyebabkan overflow pada viewport sempit.

**Evaluasi mandiri:** Jawaban Anda tepat jika menyebut lebar gambar 800px, ruang 600px, dan menjelaskan bahwa gambar yang lebih lebar tanpa penyesuaian melampaui kontainer/viewport. Jika hanya menyebut “halaman overflow” tanpa menjelaskan perbandingan ukuran, tinjau kembali Section 2.

### Latihan Mandiri 2 — Memilih Pendekatan Dasar

**Instruksi:** Pilih deklarasi yang sesuai untuk membuat gambar menyesuaikan lebar ruang kontainer. Tuliskan kedua deklarasi dan jelaskan fungsi singkat masing-masing.

**Kasus:** Gambar asli 800px berada dalam kontainer yang menyempit menjadi 300px. Gambar perlu muat di ruang tersebut.

**Contoh jawaban:** Saya memilih `max-width: 100%` untuk membatasi lebar gambar agar tidak melebihi kontainer, dan `height: auto` agar tinggi menyesuaikan ketika lebar gambar berubah.

**Kunci jawaban:** Gunakan deklarasi berikut di dalam selector `img`:

```css
max-width: 100%;
height: auto;
```

Pada kondisi yang diberikan, lebar maksimum gambar mengikuti ruang kontainer 300px. Tinggi menyesuaikan otomatis.

**Evaluasi mandiri:** Jawaban Anda tepat jika memuat kedua deklarasi, menghubungkan `max-width: 100%` dengan pembatasan lebar terhadap kontainer, dan menghubungkan `height: auto` dengan penyesuaian tinggi. Jika Anda memilih properti atau teknik lain, kembali ke teknik utama di Section 3.

### Latihan Mandiri 3 — Menjelaskan Hubungan dengan Pencegahan Overflow

**Instruksi:** Jelaskan dengan kalimat Anda sendiri mengapa aturan pada Latihan Mandiri 2 membantu mencegah gambar melampaui kontainer saat ruang menyempit. Sebutkan fungsi kedua deklarasi.

**Kasus:** Gambar yang sama berpindah dari ruang 600px ke ruang 300px. Sebelum penyesuaian, gambar tetap 800px.

**Contoh jawaban:** Ketika kontainer menyempit, `max-width: 100%` membatasi lebar gambar agar mengikuti ruang yang tersedia. Karena gambar tidak lebih lebar daripada kontainer, gambar tidak melampaui tepinya. `height: auto` menyesuaikan tinggi dan menjaga proporsi gambar.

**Kunci jawaban:** `max-width: 100%` membuat lebar maksimum gambar mengikuti lebar kontainer, sehingga gambar 800px menyesuaikan diri ketika ruang menjadi 300px. Ini membantu mencegah overflow yang disebabkan gambar terlalu lebar. `height: auto` menyesuaikan tinggi saat lebar berubah sehingga proporsi tetap terjaga.

**Evaluasi mandiri:** Jawaban Anda tepat jika menjelaskan rantai sebab-akibat: ruang menyempit, lebar gambar dibatasi terhadap kontainer, gambar tidak melewati tepi karena lebarnya, dan tinggi menyesuaikan otomatis. Jangan menyatakan aturan ini memperbaiki semua jenis overflow halaman.

## 13. Supporting Resources dan Status Video

| Resource | Status | Penanganan dalam pembelajaran |
|---|---|---|
| `video1.mp4` | Wajib sebagai video pembelajaran berdasarkan arahan sementara PO Program 01; ketersediaan, isi/relevansi, kelayakan, hak penggunaan, dan aksesibilitas `OPEN — NOT VERIFIED`. | Video harus menjadi bagian pembelajaran mahasiswa setelah verifikasi. Materi tertulis ini menjadi pendamping dan tetap disusun agar dapat dipahami secara mandiri. Nama file tidak membuktikan bahwa video sesuai dengan S3-M6. |

Sampai seluruh verifikasi selesai, jangan menganggap persyaratan publikasi terpenuhi. Jika video tidak tersedia atau tidak sesuai, catat sebagai OPEN untuk keputusan PO berikutnya. Tidak ada file media yang dibuka atau diuji untuk authoring ini.

## 14. Ringkasan Pembelajaran

Gambar dapat melampaui ruang ketika lebarnya lebih besar daripada kontainer. Masalah lebih mudah terlihat saat ruang kontainer menyempit, khususnya ketika gambar tetap menggunakan ukuran yang lebih besar.

Untuk contoh dasar ini, `max-width: 100%` membatasi lebar gambar terhadap kontainer. `height: auto` menyesuaikan tinggi saat lebar gambar berubah dan menjaga proporsinya. Dengan menghubungkan ukuran gambar, lebar kontainer, dan hasil penyesuaian, Anda dapat menjelaskan bagaimana pendekatan tersebut membantu mencegah overflow yang disebabkan gambar terlalu lebar.

## 15. Evaluasi Ketercapaian Learning Objectives

Gunakan daftar berikut untuk mengecek pemahaman setelah membaca materi dan mengerjakan latihan. Ini adalah evaluasi mandiri, bukan validator atau aturan penyelesaian Lesson.

| Learning Objective | Bukti pemahaman yang dapat diperiksa sendiri |
|---|---|
| LO 1 — Menjelaskan bagaimana gambar yang ukurannya melebihi ruang kontainer yang tersedia dapat menyebabkan overflow pada viewport sempit. | Saya dapat membandingkan lebar gambar dengan ruang kontainer dan menjelaskan bagaimana bagian gambar yang melewati tepi dapat menyebabkan overflow pada viewport sempit. |
| LO 2 — Diberikan kondisi halaman dengan ruang kontainer yang berubah, memilih pendekatan dasar untuk menyesuaikan ukuran gambar dengan ruang yang tersedia serta menjelaskan hubungannya dengan pencegahan overflow. | Saya dapat memilih `max-width: 100%` dan `height: auto`, menjelaskan fungsi keduanya, dan menghubungkan batas lebar gambar dengan pencegahan overflow yang disebabkan gambar terlalu lebar. |

Jika salah satu penjelasan belum dapat diberikan, ulangi bagian terkait dan kerjakan kembali latihan yang mengukur objective tersebut. Tidak ada skor kelulusan atau kriteria completion sistem yang ditetapkan di sini.

## 16. Editorial dan Technical Review Checklist

Pemeriksaan statis terhadap draft ini:

| Pemeriksaan | Hasil |
|---|---|
| Dua Learning Objectives dipertahankan dengan redaksi yang disetujui | Diperiksa; sama persis dengan baseline PO. |
| Empat judul inti dan urutannya dipertahankan | Diperiksa; sesuai baseline PO. |
| Tiga prasyarat, batas scope, dan materi di luar scope tercatat | Diperiksa terhadap proposal S3-M6 v1.1. |
| Struktur HTML menggunakan `<div>` kontainer dan elemen `<img>` dengan tag yang benar | Diperiksa secara statis. |
| Aturan CSS memakai selector langsung `img` dan deklarasi `max-width: 100%` serta `height: auto` | Diperiksa secara statis; tidak ada teknik alternatif sebagai solusi utama. |
| Tiga kondisi demonstrasi memakai gambar yang sama dan angka 800px, 600px, serta 300px konsisten | Diperiksa secara tekstual; hasil yang disebut adalah hasil yang diharapkan, bukan hasil rendering. |
| Tiga latihan mandiri masing-masing memiliki instruksi, kasus, contoh jawaban, kunci, dan evaluasi mandiri | Diperiksa. |
| Jawaban mendukung Learning Objectives dan sesuai dengan penjelasan | Diperiksa secara konsistensi internal. |
| Placeholder `gambar.jpg` ditandai sebagai ilustratif | Diperiksa; ketersediaan aset tidak diklaim. |
| Kebijakan video wajib dan seluruh item verifikasi OPEN dicatat | Diperiksa; tidak ada klaim video sudah sesuai atau tersedia. |

Pemeriksaan ini bersifat editorial dan statis. Tidak dilakukan browser rendering, HTML/CSS runtime validation, pengujian peserta, atau validasi SME.

## 17. Batasan, Asumsi, dan Hal yang Masih OPEN

### Batasan dan asumsi

- Demonstrasi menganggap lebar kontainer yang disebut adalah ruang konten yang tersedia dan memakai gambar berukuran asli 800px sesuai keputusan PO.
- `gambar.jpg` adalah placeholder; file atau konten gambarnya tidak diverifikasi.
- Contoh menerangkan hubungan lebar gambar dengan ruang kontainer secara konseptual. Tidak ada hasil browser yang diklaim.
- Teknik CSS utama terbatas pada `max-width: 100%` dan `height: auto` sesuai baseline PO.
- Source content status tetap `PROPOSED`; dokumen ini tidak mengubah JSON.

### Hal yang masih OPEN

1. Ketersediaan file `video1.mp4`.
2. Isi dan relevansi video terhadap S3-M6.
3. Kelayakan video untuk digunakan dalam pembelajaran.
4. Hak penggunaan video.
5. Aksesibilitas video.
6. Validasi SME, learner testing, dan review final PO atas isi lengkap.
7. Kesiapan publikasi; persyaratan video wajib belum terpenuhi sebelum semua pemeriksaan terkait ditutup.
8. Implementasi, perubahan database, relasi fisik Lesson-to-Module, dan perilaku K-41 tidak termasuk dalam otorisasi authoring ini.

## 18. Governance dan Change Log

Status dokumen tetap `DRAFT — FOR PO REVIEW`. Baseline desain instruksional dan teknik CSS yang diikuti dicatat dari keputusan PO 2026-12-02. Draft ini bukan persetujuan konten final atau publikasi, tidak mengklaim validasi SME atau learner testing, dan tidak mengubah source status `PROPOSED`.

| Gate / item | Status dipertahankan |
|---|---|
| Gate 1 | `APPROVED` |
| Gate 2 | `OPEN` |
| Gate 3 | `BLOCKED` |
| Gate 4 | `BLOCKED` |
| Gate 5 | `BLOCKED` |
| Gate 6 | `NOT STARTED` |
| K-41 | `NOT YET IMPLEMENTED` |

Authoring draft ini tidak mengubah Gate, K-41, database, schema, source code, atau status publikasi.

### Change Log

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 2026-12-02 | Full Lesson content S3-M6 disusun sebagai draft berdasarkan proposal v1.1 dan keputusan PO. Status `DRAFT — FOR PO REVIEW`; video wajib dan seluruh verifikasinya tetap dicatat sesuai batas governance. |
