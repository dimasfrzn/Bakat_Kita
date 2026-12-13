# Phase 04.1 — Program 01 S2-M6: Reset CSS dan Strategi Nilai Awal

## 1. Informasi Dokumen

| Field | Nilai |
|---|---|
| Document ID | `PHASE_04_1_PROGRAM_01_S2_M6_FULL_LESSON_CONTENT` |
| Versi dokumen | 1.2 |
| Tanggal | 2026-12-02 |
| Status | `DRAFT — FOR PO REVIEW` |
| Program | Program 01 — HTML & CSS Fundamentals |
| Lesson ID | `html-css-fundamentals-s2-m6` |
| Judul sumber | Reset CSS dan Strategi Nilai Awal |
| Stage | Stage 2 — Dasar CSS (`html-css-fundamentals-s2`) |
| Urutan dalam Stage | 5 |
| Type | `material` |
| Status sumber | `required` |
| Status konten sumber | `PROPOSED` |
| Deskripsi sumber | Menjelaskan tujuan reset/normalisasi dasar dan memilih nilai awal yang konsisten untuk style lintas browser. |
| Referensi resource sumber | `video1.mp4` — nama file pada JSON; ketersediaan dan kesesuaiannya untuk Lesson ini belum diverifikasi. |

Identitas dan metadata di atas mengikuti `data/curriculum/learning_roadmap.json` dan tidak diubah oleh dokumen ini. Status `required` menyatakan requiredness pada sumber, bukan persetujuan konten. `PROPOSED` adalah status konten sumber, bukan status dokumen ini atau persetujuan PO.

Dokumen ini adalah materi lengkap yang disusun untuk tinjauan PO. Redaksi penjelasan, contoh, latihan, jawaban, dan cek mandiri berstatus `PROPOSED — FOR PO REVIEW`, kecuali Learning Objectives, judul section, prasyarat, dan batas scope yang secara eksplisit dipertahankan dari keputusan PO. Dokumen ini tidak menyatakan persetujuan final, validasi SME, pengujian peserta, persetujuan publikasi, implementasi, atau keadaan database tertentu.

### 1.1 Sumber dan batas bukti

| Sumber | Penggunaan dan batas bukti |
|---|---|
| `data/curriculum/learning_roadmap.json` | Identitas sumber S2-M6: ID, judul, Stage, urutan, deskripsi, type, status, content status, dan nama resource. Ini bukan bukti ketersediaan video atau implementasi. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_CONTENT_STANDARD_AND_PILOT.md` (TF08) | Struktur tujuh komponen inti dan elemen pendukung authoring. Panduan yang masih berstatus proposed/open tetap diperlakukan sebagai panduan, bukan keputusan baru. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_PILOT_REVIEW_AND_STANDARD_REFINEMENT.md` (TF09 rev0.2) | TF09-PO-01 dan batas governance: tujuh komponen inti, sumber opsional, Gate/K-41, dan batas authoring. Keputusan instruksional khusus Lesson lain tidak diwariskan ke S2-M6. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M1_PILOT_CONTENT_AUTHORING_AND_TECHNICAL_REVIEW.md` (TF10) | Tidak ditemukan pada path yang diminta saat pemeriksaan terarah; isi TF10 tidak diklaim telah diperiksa langsung. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M2_FULL_LESSON_CONTENT.md` (TF13) | Referensi format dan gaya penjelasan untuk peserta. Keputusan dan scope S1-M2 tidak dipindahkan ke S2-M6. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M3_FULL_LESSON_CONTENT.md` (TF15 v1.7) | Referensi struktur lesson yang disetujui final PO dan batas status konten. Keputusan khusus S1-M3 tidak dipindahkan ke S2-M6. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_CONTENT_READINESS_ASSESSMENT.md` (v1.1) | Menyatakan S2-M6 berstatus `PROPOSED` dan full Lesson body belum ditemukan pada cakupan assessment tersebut. Ini adalah catatan readiness terdahulu, bukan pengganti keputusan yang tercantum dalam brief authoring ini. |

**Keterbatasan sumber:** TF10 tidak tersedia pada path yang diwajibkan dan karenanya tidak digunakan sebagai bukti langsung. TF08, TF09, TF13, TF15 v1.7, readiness v1.1, dan entry JSON S2-M6 diperiksa. Tidak ada sumber yang diubah.

### 1.2 Batas keputusan PO yang dipertahankan

Scope, tiga Learning Objectives, tiga judul section, batas konsep/contoh, dan tiga prasyarat berikut disalin dari brief keputusan PO untuk S2-M6. Tidak ada objective atau judul section baru yang ditambahkan. Isi rinci yang dibuat pada dokumen ini tetap diusulkan untuk review.

## 2. Tujuan Pembelajaran

Redaksi berikut dipertahankan persis sesuai keputusan PO:

1. **LO-1** — Menjelaskan tujuan penggunaan reset CSS dan normalisasi dasar dalam mengurangi ketidakkonsistenan tampilan awal elemen HTML antar-browser.
2. **LO-2** — Mengidentifikasi perbedaan nilai gaya awal (*default styles*) pada elemen HTML yang dapat memengaruhi konsistensi tampilan halaman web.
3. **LO-3** — Diberikan kebutuhan styling dasar pada halaman web, memilih nilai awal CSS sederhana yang konsisten sebagai dasar untuk penataan tampilan halaman.

## 3. Prasyarat

Prasyarat yang disetujui PO:

1. Memahami struktur dasar dokumen HTML dan beberapa elemen HTML umum, seperti heading, paragraf, dan daftar.
2. Memahami dasar penulisan CSS, termasuk selector, property, dan value, serta cara menerapkan aturan CSS pada elemen HTML.
3. Memahami fungsi dasar properti `margin` dan `padding` untuk mengatur jarak elemen dalam halaman web.

Materi ini tidak mengharuskan penggunaan framework atau library reset, maupun pengetahuan tentang konfigurasi CSS tingkat lanjut.

## 4. Gambaran Umum

Saat browser menampilkan dokumen HTML, elemen seperti heading, paragraf, dan daftar dapat memiliki gaya awal meskipun penulis belum menambahkan aturan CSS untuk mengaturnya. Gaya tersebut membantu halaman tetap dapat dibaca, tetapi nilai atau tampilannya dapat berbeda antar-browser. Perbedaan itu dapat membuat jarak atau tampilan awal halaman tidak sepenuhnya konsisten.

Pada Lesson ini, Anda akan mempelajari tujuan reset CSS dan normalisasi dasar, lalu mencoba memilih beberapa nilai awal sederhana untuk halaman yang memuat heading, paragraf, dan daftar. Reset atau normalisasi berfungsi sebagai dasar untuk mulai menata halaman; keduanya tidak menggantikan keputusan desain yang sesuai kebutuhan halaman.

## 5. Panduan Belajar

1. Mulailah dengan membedakan gaya awal browser dari aturan CSS yang ditulis oleh pembuat halaman.
2. Pada contoh, gunakan potongan HTML yang sama untuk membandingkan halaman tanpa aturan tambahan, aturan reset sederhana, dan nilai awal yang dipilih.
3. Jangan menganggap ilustrasi tersebut sebagai hasil perbandingan atau pengujian browser tertentu. Perhatikan tujuan setiap aturan CSS dan nilai yang ditetapkan.
4. Kerjakan latihan sebelum membaca jawaban. Jawaban CSS yang berbeda dapat diterima jika memenuhi kebutuhan yang diberikan dan alasannya jelas.

Materi ini dapat dipelajari secara mandiri dari penjelasan dan contoh yang tersedia. Anda tidak perlu memasang library, membuka situs tertentu, atau menggunakan video.

## 6. Materi Pembelajaran Inti

### 6.1 Gaya awal browser

Browser menerapkan gaya awal pada elemen HTML agar dokumen memiliki tampilan dasar. Gaya ini sering disebut *default styles* atau gaya bawaan. Misalnya, heading dapat tampak lebih menonjol daripada paragraf, dan daftar dapat memiliki penanda serta jarak tertentu.

Gaya awal bukan aturan yang ditulis di stylesheet halaman Anda. Browser menyediakan aturan dasarnya sendiri. Karena browser dapat menggunakan nilai awal yang tidak sepenuhnya sama, halaman tanpa aturan CSS yang dipilih penulis dapat menunjukkan perbedaan tampilan. Perbedaan yang dibahas di sini bersifat konseptual; materi ini tidak mengukur atau membandingkan browser tertentu.

Jika halaman mengandalkan seluruh gaya awal tersebut, jarak, penanda daftar, atau gaya teks yang terlihat dapat berbeda. Hal itu tidak selalu membuat halaman salah, tetapi mungkin tidak sesuai dengan tampilan konsisten yang diinginkan.

### 6.2 Tujuan reset CSS dan normalisasi

**Reset CSS** adalah pendekatan untuk menghapus atau mengatur ulang sebagian gaya awal agar penulis memiliki titik mulai yang lebih terkendali. Reset sederhana dapat menargetkan beberapa elemen yang digunakan halaman. Reset yang terlalu luas dapat menghilangkan jarak atau penanda yang membantu pembaca, sehingga nilai yang dibutuhkan perlu ditetapkan kembali.

**Normalisasi CSS** adalah pendekatan untuk mengurangi ketidakkonsistenan gaya awal sambil mempertahankan gaya bawaan yang masih berguna. Tujuannya bukan selalu membuat semua nilai menjadi nol. Normalisasi dan reset sama-sama dapat membantu menyediakan dasar yang lebih konsisten, tetapi memulai dari kondisi yang berbeda.

Secara konseptual:

| Pendekatan | Titik awal | Tujuan umum |
|---|---|---|
| Reset | Menghapus atau meratakan sebagian gaya awal yang dipilih. | Memberi penulis kendali awal yang lebih besar; nilai yang diperlukan ditentukan kembali. |
| Normalisasi | Mempertahankan gaya awal yang berguna sambil menyelaraskan sebagian perbedaan. | Mengurangi ketidakkonsistenan tanpa menghapus semua gaya bawaan. |

Pilihan bergantung pada kebutuhan halaman dan cara penulis ingin memulai styling. Lesson ini tidak mewajibkan salah satu pendekatan sebagai satu-satunya standar, tidak membahas library tertentu, dan tidak menyediakan template reset universal.

### 6.3 Memilih nilai awal sederhana

Setelah memilih cara menangani gaya awal, penulis dapat menetapkan nilai CSS sederhana untuk kebutuhan halaman. Contohnya, `font-family` menentukan daftar keluarga huruf yang diutamakan; `margin` mengatur jarak luar elemen; dan `padding` mengatur ruang di bagian dalam elemen.

Nilai awal adalah titik mulai, bukan hasil desain yang tidak boleh diubah. Pilih nilai berdasarkan kebutuhan yang dapat dijelaskan, seperti menjaga teks mudah dibaca, memberi jarak antarbagian, atau mempertahankan indentasi daftar. Aturan CSS yang ditulis secara eksplisit membantu penulis menyatakan pilihan tersebut, tetapi tidak menjamin hasil piksel identik pada semua perangkat atau browser.

## 7. Section 1 — Memahami Perbedaan Gaya Awal Antar-Browser

**Tujuan bagian:** memahami apa yang dimaksud dengan gaya awal, mengapa tampilannya dapat berbeda, dan bagaimana perbedaan tersebut berhubungan dengan konsistensi halaman.

### Penjelasan

Ketika HTML berisi `<h1>`, `<p>`, `<ul>`, dan `<li>` tetapi tidak memiliki aturan CSS untuk elemen-elemen itu, browser tetap menampilkan dokumen dengan gaya dasar. Heading dapat diberi ukuran atau jarak yang membuatnya tampak seperti judul, paragraf dapat memiliki jarak, dan daftar dapat memiliki penanda serta indentasi.

Gaya tersebut berasal dari aturan bawaan browser. Nilai detailnya tidak harus sama pada setiap browser. Karena itu, pembuat halaman yang mengandalkan seluruh gaya awal dapat melihat perbedaan pada jarak atau tampilan elemen. Perbedaan ini menjadi relevan ketika halaman memerlukan tampilan awal yang lebih konsisten.

Perhatikan HTML yang akan digunakan pada contoh:

```html
<h1>Kegiatan Belajar Kelompok</h1>
<p>Perlengkapan yang perlu disiapkan:</p>
<ul>
  <li>Buku catatan</li>
  <li>Alat tulis</li>
</ul>
```

HTML itu menentukan elemen dan isi yang akan ditampilkan. Tanpa aturan CSS tambahan, browser memakai gaya awalnya. Kode ini menjadi konteks yang sama untuk tiga kondisi pada bagian contoh; tidak ada klaim mengenai hasil browser tertentu.

### Inti bagian

Gaya awal membuat elemen HTML memiliki tampilan dasar. Nilainya dapat berbeda antar-browser, sehingga halaman yang hanya mengandalkan gaya tersebut dapat memiliki ketidakkonsistenan tampilan.

**Transisi:** Untuk mengelola perbedaan gaya awal, penulis dapat memilih pendekatan reset atau normalisasi.

## 8. Section 2 — Memahami Reset CSS dan Normalisasi

**Tujuan bagian:** memahami tujuan kedua pendekatan dan memilihnya sebagai dasar styling sesuai kebutuhan, tanpa menganggap salah satunya wajib untuk semua halaman.

### Penjelasan

Reset mengatur ulang gaya awal yang dipilih. Contoh pada bagian berikut hanya menyasar beberapa elemen yang digunakan dalam dokumen, bukan seluruh elemen HTML. Setelah gaya tertentu direset, penulis mungkin perlu menetapkan kembali jarak atau indentasi yang diinginkan.

Normalisasi berusaha meredakan sebagian perbedaan sambil tetap memakai gaya awal yang berguna. Untuk kebutuhan sederhana, pendekatan ini dapat dipilih ketika penulis ingin mempertahankan dasar tampilan yang sudah membantu pembacaan. Lesson ini menjelaskan perbedaan tujuan tersebut secara konseptual; contoh tidak menggunakan library atau template pihak ketiga.

Gunakan reset saat ingin menghapus atau meratakan sebagian gaya awal lalu menentukan nilai yang diperlukan sendiri. Pertimbangkan normalisasi saat ingin mengurangi perbedaan tetapi tetap mempertahankan gaya bawaan yang berguna. Pilihan sebaiknya mengikuti kebutuhan halaman, bukan kebiasaan yang dianggap universal.

### Inti bagian

Reset memulai dengan menghapus atau meratakan sebagian gaya yang dipilih. Normalisasi mencoba mengurangi perbedaan sambil mempertahankan gaya bawaan yang berguna. Keduanya dapat menjadi dasar styling, tetapi memiliki tujuan pendekatan yang berbeda.

**Transisi:** Setelah memahami pilihan pendekatan, kita akan menentukan beberapa nilai awal yang memenuhi kebutuhan tampilan dasar.

## 9. Section 3 — Memilih Nilai Awal CSS yang Konsisten

**Tujuan bagian:** memilih nilai CSS dasar untuk kebutuhan halaman dan memahami bahwa pilihan tersebut dapat disesuaikan.

### Penjelasan

Nilai awal yang konsisten adalah nilai yang dipilih secara sengaja untuk elemen yang relevan, agar penulis memiliki titik mulai yang dapat dipahami dan diubah. Contohnya, penulis dapat memilih keluarga huruf sans-serif untuk teks, jarak setelah heading dan paragraf, serta indentasi untuk daftar.

Properti CSS mengatur aspek tampilan tertentu. Dalam contoh Lesson ini, `font-family` menyatakan keluarga huruf yang diutamakan; `margin` memberi jarak luar; dan `padding` memberi ruang dalam elemen. Angka seperti `16px` dan `24px` adalah nilai contoh untuk kebutuhan latihan, bukan nilai wajib atau standar universal.

Nilai dapat disesuaikan bila kebutuhan halaman berubah. Konsistensi berarti pilihan ditentukan dengan alasan dan digunakan secara teratur pada bagian yang relevan, bukan berarti semua elemen harus memakai nilai yang sama.

### Inti bagian

Pilih nilai awal CSS sederhana berdasarkan kebutuhan halaman. Jelaskan alasan pilihan, terapkan pada elemen yang sesuai, lalu sesuaikan bila diperlukan. Aturan eksplisit membantu mengurangi ketergantungan pada gaya awal, tetapi tidak menjamin tampilan lintas browser sepenuhnya sama.

## 10. Contoh Bertahap

Ketiga kondisi berikut memakai HTML yang sama. Perbedaan yang ditunjukkan menjelaskan cara berpikir tentang aturan CSS, bukan hasil rendering aktual.

### Kondisi 1 — Tanpa aturan reset tambahan

HTML pada Section 1 ditampilkan tanpa aturan CSS tambahan untuk heading, paragraf, dan daftar. Browser memakai gaya awalnya. Heading mungkin tampil lebih menonjol, sedangkan paragraf dan daftar dapat memiliki jarak atau indentasi bawaan.

Karena nilai awal dapat berbeda antar-browser, jangan menganggap satu tampilan tertentu sebagai hasil yang pasti. Jika tampilan persis dibutuhkan, penulis harus menentukan nilai yang diinginkan dan memeriksa hasilnya secara terpisah.

### Kondisi 2 — Reset sederhana untuk elemen terpilih

Berikut contoh konseptual yang mengatur ulang sebagian jarak pada elemen yang dipakai. Aturan ini tidak mereset seluruh elemen HTML dan bukan template yang wajib digunakan.

```css
h1,
p,
ul {
  margin: 0;
}

ul {
  padding: 0;
}
```

Aturan tersebut menghapus margin pada heading, paragraf, dan daftar, serta menghapus padding daftar. Sebagai akibatnya, jarak bawaan berkurang dan indentasi daftar dapat hilang. Reset memberi titik awal yang lebih rata, tetapi penulis harus menambahkan kembali jarak atau indentasi yang dibutuhkan agar isi tetap mudah dibaca.

### Kondisi 3 — Nilai awal yang dipilih untuk kebutuhan halaman

Contoh berikut menambahkan nilai awal sederhana pada konten yang sama. Nilai dan pemilihan keluarga huruf merupakan usulan ilustratif untuk latihan, bukan keputusan bahwa semua halaman harus memakainya.

```css
body {
  font-family: Arial, sans-serif;
}

h1 {
  margin: 0 0 16px;
}

p {
  margin: 0 0 12px;
}

ul {
  margin: 0 0 12px;
  padding: 0 0 0 24px;
}

li {
  margin: 0 0 8px;
}
```

Di sini penulis memilih keluarga huruf untuk teks, memberi jarak setelah heading dan paragraf, mempertahankan indentasi daftar, dan memberi jarak antarbutir. Nilai tersebut menunjukkan cara membuat titik awal yang dinyatakan secara eksplisit. Penulis dapat memilih nilai berbeda jika kebutuhan halaman menghendakinya.

### Membandingkan tiga kondisi

| Kondisi | Yang ditentukan penulis | Hal yang perlu dipahami |
|---|---|---|
| Tanpa aturan tambahan | Tidak ada nilai CSS tambahan untuk elemen contoh. | Tampilan mengikuti gaya awal browser; detailnya dapat berbeda. |
| Reset sederhana | Sebagian margin dan padding elemen terpilih dibuat nol. | Sebagian jarak atau indentasi bawaan hilang dan mungkin perlu ditentukan kembali. |
| Nilai awal terpilih | Keluarga huruf dan jarak ditetapkan sesuai kebutuhan. | Aturan memberikan dasar yang eksplisit; nilainya tetap dapat diubah. |

## 11. Latihan Mandiri

Latihan ini mencakup ketiga tujuan pembelajaran. Gunakan kebutuhan berikut: sebuah halaman informasi kelas memakai heading, paragraf, dan daftar perlengkapan. Halaman sebaiknya memiliki jarak yang mudah dibaca dan indentasi daftar yang terlihat. Anda tidak diminta membandingkan browser atau menjalankan kode.

### Petunjuk

Jawab semua bagian dengan kalimat singkat. Untuk bagian CSS, gunakan properti yang telah dipelajari dan jelaskan alasan pilihan Anda. Nilai yang sama dengan contoh bukan satu-satunya jawaban yang dapat diterima.

### Tugas

1. Jika halaman HTML ditampilkan tanpa aturan CSS tambahan, jelaskan satu perbedaan gaya awal yang mungkin terlihat pada heading, paragraf, atau daftar. Jelaskan bagaimana ketergantungan pada gaya awal dapat memengaruhi konsistensi.
2. Untuk memulai dengan meratakan beberapa margin dan padding lalu menentukan jarak sendiri, pendekatan mana yang lebih sesuai: reset atau normalisasi? Jika tujuan Anda mempertahankan gaya bawaan yang berguna sambil mengurangi sebagian perbedaan, pendekatan mana yang lebih sesuai? Jelaskan perbedaan tujuan keduanya.
3. Usulkan nilai awal CSS untuk keluarga huruf teks, jarak setelah heading dan paragraf, serta indentasi daftar. Gunakan `font-family`, `margin`, dan `padding` pada elemen yang sesuai. Jelaskan bagaimana pilihan Anda memenuhi kebutuhan halaman.

## 12. Jawaban yang Diharapkan dan Penjelasan

Jawaban berikut adalah salah satu contoh yang dapat diterima. Nilai CSS lain dapat diterima jika sintaksnya sesuai kebutuhan, konsisten, dan disertai alasan.

### Jawaban tugas 1

Heading dapat tampak lebih besar atau lebih menonjol daripada paragraf, dan daftar dapat memiliki penanda atau indentasi awal. Nilai gaya awal tersebut dapat berbeda antar-browser. Jika halaman hanya mengandalkan nilai awal, jarak atau tampilan yang diperoleh tidak sepenuhnya ditentukan oleh penulis sehingga konsistensinya dapat terpengaruh.

**Alasan:** LO-2 meminta peserta mengidentifikasi perbedaan gaya awal yang dapat memengaruhi konsistensi. Jawaban tidak perlu menyebut browser atau nilai spesifik yang belum diuji.

### Jawaban tugas 2

Reset lebih sesuai untuk tujuan pertama karena sebagian gaya dipilih untuk dihapus atau diratakan sebelum penulis menentukan jarak sendiri. Normalisasi lebih sesuai untuk tujuan kedua karena pendekatan ini berusaha mengurangi sebagian perbedaan sambil mempertahankan gaya awal yang masih berguna.

**Alasan:** Reset dan normalisasi sama-sama dapat mendukung konsistensi, tetapi tidak berarti hal yang sama. Jawaban membedakan titik awal serta tujuan keduanya tanpa menetapkan satu pendekatan sebagai standar wajib.

### Jawaban tugas 3

Salah satu jawaban yang mungkin:

```css
body {
  font-family: Arial, sans-serif;
}

h1 {
  margin: 0 0 16px;
}

p {
  margin: 0 0 12px;
}

ul {
  margin: 0 0 12px;
  padding: 0 0 0 24px;
}
```

Pilihan ini menyatakan keluarga huruf teks, memberi ruang setelah heading dan paragraf, serta memberi indentasi daftar. Angka merupakan nilai awal ilustratif; jawaban lain dapat dipilih bila memenuhi kebutuhan dan dijelaskan. Penulis dapat mengubah nilai ini ketika kebutuhan halaman berubah.

**Alasan:** LO-3 dinilai melalui pemilihan nilai awal CSS sederhana yang berhubungan dengan kebutuhan halaman. Fokusnya adalah kesesuaian dan alasan, bukan menyalin angka contoh secara wajib.

### Cek mandiri

Sebelum melanjutkan, periksa jawaban Anda:

1. Apakah Anda membedakan gaya awal browser dari aturan CSS yang ditulis untuk halaman?
   - **Jawaban yang diharapkan:** Ya. Gaya awal disediakan oleh browser, sedangkan aturan CSS yang ditulis untuk halaman menyatakan pilihan penulis. Nilai gaya awal dapat berbeda antar-browser, tetapi tidak berarti semua browser selalu berbeda.
   - **Penjelasan:** Membedakan sumber gaya membantu mengenali bagian tampilan yang berasal dari nilai awal dan bagian yang ditentukan secara eksplisit oleh penulis.
2. Apakah Anda menjelaskan perbedaan tujuan reset dan normalisasi?
   - **Jawaban yang diharapkan:** Ya. Reset menghapus atau meratakan sebagian gaya awal yang dipilih; normalisasi berusaha mengurangi ketidakkonsistenan sambil mempertahankan gaya bawaan yang berguna.
   - **Penjelasan:** Kedua pendekatan dapat menjadi dasar styling, tetapi titik awal dan tujuannya tidak sama.
3. Apakah nilai awal yang Anda pilih memenuhi kebutuhan halaman dan dapat Anda jelaskan?
   - **Jawaban yang diharapkan:** Jawab “ya” jika, misalnya, `font-family` dipilih untuk teks, `margin` untuk jarak luar, dan `padding` untuk ruang dalam sesuai kebutuhan halaman dan alasannya dapat dijelaskan. Jika belum, sesuaikan nilai atau jelaskan kembali hubungannya dengan kebutuhan.
   - **Penjelasan:** Nilai awal adalah titik mulai yang dapat dipilih sesuai kebutuhan, bukan angka atau standar wajib yang berlaku untuk semua halaman.

Jika semua jawaban “ya”, Anda telah memeriksa ketiga gagasan utama Lesson ini. Cek ini adalah refleksi belajar mandiri, bukan penilaian otomatis atau validator penyelesaian.

## 13. Ringkasan

Gaya awal browser memberi elemen HTML tampilan dasar, tetapi nilainya dapat berbeda dan memengaruhi konsistensi halaman. Reset menghapus atau meratakan sebagian gaya awal yang dipilih, sedangkan normalisasi berusaha mengurangi perbedaan sambil mempertahankan gaya bawaan yang berguna. Setelah menentukan pendekatan, penulis dapat memilih nilai awal sederhana seperti keluarga huruf, margin, dan padding untuk memenuhi kebutuhan halaman. Nilai tersebut adalah titik mulai yang dapat disesuaikan, bukan standar tunggal untuk semua halaman.

## 14. Sumber Belajar Pendukung

Lesson ini dirancang agar dapat dipelajari secara mandiri tanpa video atau sumber eksternal.

| Resource | Status |
|---|---|
| `video1.mp4` | Hanya nama file yang tercantum dalam source JSON. Ketersediaan, isi, relevansi untuk S2-M6, hak penggunaan, locator, dan kelayakannya belum diverifikasi. Video opsional dan bukan prasyarat belajar. |

Tidak ada URL atau resource lain yang diklaim tersedia atau disetujui.

## 15. Tinjauan Editorial dan Konten

Pemeriksaan berikut bersifat statis dan terarah pada naskah ini. Seluruh isi learner-facing, CSS, latihan, jawaban, dan checklist editorial tetap `PROPOSED — FOR PO REVIEW`.

| Dimensi tinjauan | Catatan pemeriksaan statis |
|---|---|
| Kesesuaian tujuan | Tiga LO dipertahankan persis. Penjelasan, contoh, latihan, dan jawaban dipetakan pada perbedaan gaya awal, tujuan reset/normalisasi, serta pemilihan nilai awal. |
| Ketepatan konsep | Reset dan normalisasi dijelaskan secara konseptual dan dibedakan. Tidak ada klaim hasil lintas-browser yang diuji. |
| Batas scope | Tidak membahas library reset, reset seluruh elemen, Box Model mendalam, framework, design system, atau teknik pengujian kompatibilitas. |
| Contoh CSS | Hanya menggunakan `font-family`, `margin`, dan `padding` untuk menunjukkan nilai awal pada elemen yang ditentukan. Kode merupakan contoh instruksional, belum dijalankan. |
| Urutan instruksional | Bagian bergerak dari variasi gaya awal, tujuan reset/normalisasi, ke pemilihan nilai sederhana, kemudian latihan. |
| Kemandirian belajar | Penjelasan dan jawaban tersedia di dokumen; video atau resource eksternal tidak dibutuhkan. |
| Resource | `video1.mp4` tetap belum diverifikasi dan hanya opsional. |
| Status review | PO belum memberikan persetujuan final atas materi lengkap ini. Tidak ada SME yang ditunjuk atau dikonfirmasi. |

Tidak dilakukan validasi SME, learner testing, rendering browser, pengujian lintas-browser, eksekusi CSS, atau pemeriksaan runtime. Pemeriksaan ini tidak menyatakan kesiapan publikasi.

### Batas tata kelola

`required` pada source JSON adalah status requiredness, bukan persetujuan editorial. Persetujuan editorial dan publikasi merupakan hal berbeda. `Published` tetap merupakan status yang diwarisi dari CurriculumVersion; dokumen ini tidak meminta atau menyatakan publikasi. Authoring ini tidak menetapkan pemetaan Quiz/Project, completion criteria, validator K-41, atau perubahan implementasi.

### Keputusan PO — Penerimaan sebagai Baseline Konten

| Field | Keputusan |
|---|---|
| Decision | `OPTION A — ACCEPT AS CONTENT BASELINE` |
| Decision date | `2026-12-02` |
| Accepted baseline | S2-M6 Full Lesson Content versi `1.0`: `html-css-fundamentals-s2-m6` — Reset CSS dan Strategi Nilai Awal |

PO menerima versi 1.0 sebagai baseline konten S2-M6. Penerimaan ini menetapkan baseline konten untuk tinjauan dan pekerjaan berikutnya, bukan persetujuan final atas materi. Versi dokumen 1.2 tetap berstatus `DRAFT — FOR PO REVIEW`. Penerimaan baseline tidak menyatakan validasi SME, learner testing, browser rendering, cross-browser testing, CSS runtime validation, persetujuan publikasi, atau otorisasi implementasi. Materi learner-facing tidak berubah.

## 16. Keputusan Terbuka dan Keterbatasan

- Redaksi final seluruh penjelasan, contoh, latihan, dan jawaban masih memerlukan tinjauan PO; detailnya belum memperoleh persetujuan final.
- Nilai CSS ilustratif pada contoh (termasuk keluarga huruf dan angka jarak) merupakan pilihan authoring `PROPOSED — FOR PO REVIEW`, bukan nilai yang ditetapkan PO sebagai standar.
- Kedalaman dan redaksi penjelasan konseptual tentang reset serta normalisasi dapat ditinjau PO/SME; tidak ada SME yang ditunjuk atau divalidasi.
- `video1.mp4` belum diverifikasi. Video tidak diperlukan untuk mempelajari Lesson ini dan hanya dapat digunakan sebagai resource opsional setelah verifikasi ketersediaan, kesesuaian, hak penggunaan, dan locator.
- TF10 pada path yang diminta tidak ditemukan saat pemeriksaan; karena itu dokumen ini tidak mengklaim telah meninjau TF10 secara langsung.
- Tidak ada keputusan tentang validasi peserta, hasil rendering browser, persetujuan publikasi, implementasi, atau relasi fisik Lesson-to-Module.

### Gate dan K-41

| Item | Status |
|---|---|
| Gate 1 | `APPROVED` |
| Gate 2 | `OPEN` |
| Gate 3 | `BLOCKED` |
| Gate 4 | `BLOCKED` |
| Gate 5 | `BLOCKED` |
| Gate 6 | `NOT STARTED` |
| K-41 | `NOT YET IMPLEMENTED` |

Penyusunan dokumen S2-M6 ini tidak mengubah status Gate atau K-41.

## 17. Change Log

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 2026-12-02 | Full Lesson Content S2-M6 disusun sebagai `DRAFT — FOR PO REVIEW` berdasarkan scope, Learning Objectives, outline, dan prasyarat yang disetujui PO. |
| 1.1 | 2026-12-02 | Mencatat keputusan PO `OPTION A — ACCEPT AS CONTENT BASELINE` atas versi 1.0. Status tetap `DRAFT — FOR PO REVIEW`; materi learner-facing tidak berubah. |
| 1.2 | 2026-12-02 | Melengkapi jawaban yang diharapkan dan penjelasan untuk tiga pertanyaan cek mandiri §12 berdasarkan temuan S2M6-QA-F01. |
