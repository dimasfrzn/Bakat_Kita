# Phase 04.1 — Program 01 S1-M3: List dan Tabel

## 1. Metadata and Lesson Identity

**Document ID:** `PHASE_04_1_PROGRAM_01_S1_M3_FULL_LESSON_CONTENT`  
**Document version:** 1.7  
**Revision date:** 2026-12-02  
**Status:** `APPROVED — FINAL CONTENT (PO)`  
**PO decision:** `APPROVE FINAL CONTENT`  
**PO decision date:** 2026-12-02  
**Approved content:** TF15 S1-M3 Full Lesson Content v1.5  
**Lesson ID:** `html-css-fundamentals-s1-m3`  
**Program:** Program 01 — HTML & CSS Fundamentals  
**Stage:** Stage 1 — Dasar HTML (`html-css-fundamentals-s1`)  
**Stage-local order:** 3  
**Lesson type:** `material`  
**Required:** `true` (`status: required`)  
**Source title:** List dan Tabel  
**Source description:** Membuat ordered/unordered list dan tabel data.

Source identity and metadata are reproduced for reference and are not changed by this document. Required status is not content approval or publication readiness.

Dokumen ini memuat materi lengkap S1-M3. PO menyetujui TF15 v1.5 sebagai konten final pada 2026-12-02. Persetujuan ini tidak menyatakan bahwa materi telah divalidasi SME, disetujui untuk publikasi, telah diimplementasikan, mencerminkan keadaan database tertentu, atau memiliki relasi fisik Lesson-to-Module.

## 2. Dasar Sumber dan Keputusan yang Disetujui

### Sumber yang ditinjau

| Sumber | Penggunaan dan batas bukti |
|---|---|
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M3_INSTRUCTIONAL_CONTENT_OUTLINE.md` — TF14 version 1.1 | Baseline desain instruksional S1-M3 yang mengendalikan urutan bagian, elemen, aturan, konteks contoh, persyaratan latihan, prasyarat, dan ketentuan sumber belajar. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M3_LEARNING_OBJECTIVES_REVIEW.md` | Analisis dan baseline redaksi tujuan pembelajaran. Persetujuan PO yang lebih baru dicatat di TF14 dan mengendalikan dokumen ini. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_CONTENT_STANDARD_AND_PILOT.md` — TF08 | Standar konten tujuh komponen dan pembedaan antara materi untuk peserta dan tinjauan editorial. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_PILOT_REVIEW_AND_STANDARD_REFINEMENT.md` — TF09 Revision 0.2 | Approved content-standard decisions and governance boundaries. S1-M1-specific instructional decisions are not transferred to S1-M3. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_PILOT_CONTENT_AUTHORING_AND_TECHNICAL_REVIEW.md` — TF10 | Accepted S1-M1 pilot baseline and Gate/K-41 governance context. TF10-PO-01 does not add CSS to S1-M3. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M2_FULL_LESSON_CONTENT.md` — TF13 | Referensi bahasa Indonesia untuk peserta, contoh, latihan, cek mandiri, dan catatan editorial. Konten dan keputusan S1-M2 tidak digunakan ulang sebagai cakupan S1-M3. |

All six required source documents were present and reviewed. TF14 version 1.1 controls where older references differ.

### Tujuan Pembelajaran yang Disetujui

Berikut dua tujuan pembelajaran yang disetujui. Redaksinya disalin persis dan tidak diparafrasekan, digabungkan, dipecah, atau diperluas.

1. Diberi sekumpulan item dan informasi apakah urutannya penting, memilih jenis list yang sesuai lalu menyusunnya sebagai ordered list atau unordered list HTML dengan struktur item yang tepat.
2. Diberi kumpulan data sederhana dengan informasi baris dan kolom, menyusun tabel HTML sederhana yang menempatkan informasi tersebut pada baris dan sel yang sesuai.

### Baseline materi yang diterima PO

- Empat bagian instruksional berikut mempertahankan judul dan urutan yang persis disetujui.
- Elemen HTML instruksional yang digunakan hanya `<ol>`, `<ul>`, `<li>`, `<table>`, `<tr>`, `<th>`, dan `<td>`.
- Gunakan `<ol>` ketika urutan penting, `<ul>` ketika urutan tidak penting, dan `<li>` untuk setiap butir. Ajarkan satu tingkat daftar saja.
- Gunakan `<table>` sebagai pembungkus tabel, `<tr>` untuk setiap baris, tepat satu baris judul dengan `<th>`, dan baris data dengan `<td>`. Setiap baris memiliki dua sel sesuai dua kolom kumpulan data yang disetujui. Tidak ada sel gabungan atau struktur tabel kompleks.
- Gunakan contoh yang disetujui: langkah mengumpulkan tugas; perlengkapan untuk kegiatan belajar kelompok; dan satu kumpulan data kehadiran kelompok dengan `Nama`, `Kehadiran`, serta dua atau tiga catatan peserta fiktif. Gunakan kembali kumpulan data tabel yang sama di bagian 3 dan 4. Nilai fiktif adalah contoh ilustratif, bukan keputusan PO baru.
- Sertakan tepat dua latihan mandiri seperti dijelaskan di bagian 11 dan 12. Masing-masing mencakup instruksi, contoh jawaban, kunci jawaban lengkap, dan penjelasan cek mandiri singkat.
- Prasyarat dan ketentuan sumber belajar yang disetujui tercantum di bagian 5 dan 14.
- Tidak ada instruksi CSS atau JavaScript.

PO menyetujui seluruh konten TF15 v1.5 sebagai konten final S1-M3 pada 2026-12-02. Persetujuan konten ini tidak merupakan validasi SME, persetujuan publikasi, atau otorisasi implementasi. PO juga menyetujui standar terminologi editorial untuk TF15 melalui TF18 pada 2026-12-02; dokumen ini mencatat penerapannya.

## 3. Gambaran Umum

Dalam pelajaran ini, Anda akan belajar memilih dan membuat daftar HTML sesuai apakah urutan butir penting. Anda juga akan membaca kumpulan data sederhana dalam baris dan kolom, lalu menyusunnya menjadi tabel HTML. Contoh dan latihan menggunakan struktur HTML sederhana yang dapat dipelajari langsung dari materi ini.

## 4. Tujuan Pembelajaran yang Disetujui

Setelah mempelajari pelajaran ini, peserta diharapkan mampu:

1. Diberi sekumpulan item dan informasi apakah urutannya penting, memilih jenis list yang sesuai lalu menyusunnya sebagai ordered list atau unordered list HTML dengan struktur item yang tepat.
2. Diberi kumpulan data sederhana dengan informasi baris dan kolom, menyusun tabel HTML sederhana yang menempatkan informasi tersebut pada baris dan sel yang sesuai.

Wording di atas mengikuti keputusan PO. Semua penjelasan, contoh, dan latihan pada materi ini disusun agar mendukung salah satu atau kedua tujuan pembelajaran tersebut.

## 5. Prasyarat

Sebelum mempelajari pelajaran ini, peserta diharapkan:

- Memahami fungsi elemen dan tag HTML.
- Mengenali tag pembuka dan tag penutup.
- Memahami bahwa elemen dapat ditempatkan di dalam elemen lain.
- Mengenali teks sederhana di dalam HTML.
- Tidak perlu memiliki pengalaman membuat daftar atau tabel sebelumnya.

Prasyarat ini tidak mengharuskan sistem memeriksa atau mewajibkan peserta mengikuti urutan pelajaran sebelumnya. Tidak diperlukan sistem operasi, editor, instalasi perangkat lunak, konfigurasi peramban, atau latar belakang pemrograman tertentu.

## 6. Panduan Belajar

1. Pelajari bagian daftar terlebih dahulu. Perhatikan apakah urutan butir penting sebelum memilih jenis daftar.
2. Ikuti contoh langkah pengumpulan tugas dan perlengkapan kegiatan belajar kelompok. Periksa hubungan elemen daftar dengan setiap butirnya.
3. Pada bagian tabel, baca data yang sama dalam baris dan kolom sebelum melihat bentuk HTML-nya.
4. Perhatikan bagaimana judul kolom dan setiap nilai data dipetakan ke sel pada baris yang sesuai.
5. Kerjakan tepat dua latihan mandiri sebelum membaca kunci jawaban.
6. Gunakan penjelasan cek mandiri untuk menemukan bagian yang perlu diperbaiki. Cek ini adalah latihan belajar dan tidak mencatat penyelesaian pelajaran pada sistem.

Kode pada pelajaran ini adalah contoh untuk dibaca. Anda tidak diminta menjalankan kode atau memasang perangkat lunak.

## 7. Section 1 — Fungsi List dan Pemilihan Jenisnya

### Mengapa menggunakan daftar?

Daftar mengelompokkan beberapa butir yang berkaitan agar mudah dibaca. Jenis daftar dipilih berdasarkan apakah urutan butir memiliki arti.

- Gunakan **daftar berurutan (`<ol>`)** ketika urutan atau langkah perlu diikuti. Misalnya, langkah mengumpulkan tugas perlu dilakukan berurutan agar tugas dapat dikirim dengan benar.
- Gunakan **daftar tidak berurutan (`<ul>`)** ketika butir merupakan kumpulan perlengkapan dan tidak ada urutan khusus yang harus diikuti. Perlengkapan untuk kegiatan belajar kelompok dapat disiapkan tanpa urutan tertentu.

Kedua jenis daftar sama-sama mengelompokkan butir. Perbedaannya adalah apakah urutannya penting bagi maksud informasi.

### Contoh A — Langkah mengumpulkan tugas

Pertimbangkan tiga langkah berikut: membuka petunjuk pengumpulan, menyiapkan berkas tugas, lalu mengirim berkas sesuai petunjuk. Karena langkah-langkah ini memiliki urutan, contoh tersebut memerlukan daftar berurutan. Kode HTML-nya ditunjukkan pada bagian 8.

### Contoh B — Perlengkapan kegiatan belajar kelompok

Pertimbangkan perlengkapan seperti kertas catatan, alat tulis, dan kartu ide untuk kegiatan belajar kelompok. Tidak ada urutan khusus untuk menyiapkan perlengkapan tersebut, sehingga contoh ini menggunakan daftar tidak berurutan. Kode HTML-nya juga ditunjukkan pada bagian 8.

Contoh butir dan kalimat pada kedua contoh ini merupakan materi ilustratif dalam konten final yang disetujui PO; konteks daftar berurutan dan daftar tidak berurutan mengikuti keputusan PO.

### Cek pemahaman

1. Dalam langkah pengumpulan tugas, apakah urutan butir memiliki arti?
2. Dalam daftar perlengkapan kegiatan belajar kelompok, apakah urutan butir harus diikuti?
3. Jenis daftar mana yang sesuai untuk setiap contoh?

**Jawaban yang diharapkan:** Urutan langkah pengumpulan tugas penting, sehingga pilih daftar berurutan. Urutan perlengkapan tidak penting, sehingga pilih daftar tidak berurutan.

**Hubungan dengan tujuan pembelajaran:** Bagian ini mendukung Tujuan Pembelajaran 1 dengan membantu peserta menentukan apakah urutan penting sebelum memilih jenis daftar.

## 8. Section 2 — Struktur dan Penyusunan List HTML

### Elemen daftar dan butir

HTML menggunakan elemen daftar untuk membungkus butir-butir yang menjadi satu kelompok:

- `<ol>` membungkus daftar yang urutannya penting.
- `<ul>` membungkus daftar yang urutannya tidak penting.
- `<li>` menandai setiap butir di dalam `<ol>` atau `<ul>`.

Setiap butir ditulis satu kali di dalam elemen daftar yang sesuai. Pada pelajaran ini, daftar memiliki satu tingkat saja; satu butir tidak berisi daftar lain.

### Contoh A — Daftar berurutan: langkah mengumpulkan tugas

Urutan langkah pada kode sesuai urutan yang perlu diikuti: membuka petunjuk, menyiapkan berkas, lalu mengirim berkas.

```html
<ol>
  <li>Buka petunjuk pengumpulan tugas.</li>
  <li>Siapkan berkas tugas.</li>
  <li>Kirim berkas sesuai petunjuk.</li>
</ol>
```

Elemen `<ol>` membungkus seluruh daftar. Setiap `<li>` berisi satu langkah. Karena urutan penting, contoh menggunakan `<ol>`.

### Contoh B — Daftar tidak berurutan: perlengkapan kegiatan belajar kelompok

Perlengkapan berikut dapat disiapkan dalam urutan apa pun.

```html
<ul>
  <li>Kertas catatan</li>
  <li>Alat tulis</li>
  <li>Kartu ide</li>
</ul>
```

Elemen `<ul>` membungkus seluruh daftar. Setiap `<li>` berisi satu perlengkapan. Karena tidak ada urutan yang harus diikuti, contoh menggunakan `<ul>`.

### Cek pemahaman

- Apakah jenis daftar cocok dengan informasi tentang urutan?
- Apakah setiap butir memakai `<li>`?
- Apakah setiap `<li>` berada di dalam `<ol>` atau `<ul>` yang sesuai?
- Apakah daftar hanya memiliki satu tingkat?

**Hubungan dengan tujuan pembelajaran:** Bagian ini mengajarkan penyusunan daftar berurutan atau tidak berurutan dengan struktur butir yang tepat sesuai Tujuan Pembelajaran 1.

## 9. Section 3 — Memahami Data dalam Baris dan Kolom

Sebelum mengubah data menjadi HTML, perhatikan bagaimana data disusun dalam baris dan kolom. Satu kolom menunjukkan jenis informasi yang dicatat. Satu baris berisi nilai-nilai yang berkaitan untuk satu catatan.

Tabel berikut adalah satu kumpulan data kelompok belajar. Nama dan status kehadiran di setiap baris merupakan satu catatan peserta.

| Nama | Kehadiran |
|---|---|
| Ayu | Hadir |
| Bima | Izin |
| Citra | Hadir |

Nama peserta dan nilai kehadiran di atas adalah data fiktif ilustratif yang termasuk dalam konten final yang disetujui PO, bukan data nyata. Kumpulan data dan kolom `Nama` serta `Kehadiran` dipertahankan sama saat dibuat menjadi tabel HTML pada bagian 10.

### Membaca baris dan kolom

- Kumpulan data memiliki dua kolom: `Nama` dan `Kehadiran`.
- Baris judul memperkenalkan kedua kolom.
- Setiap baris data menggambarkan satu peserta dan memiliki satu nilai untuk setiap kolom.
- Karena kumpulan data memiliki dua kolom, setiap baris tabel akan memiliki dua sel.

**Hubungan dengan tujuan pembelajaran:** Bagian ini mendukung Tujuan Pembelajaran 2 dengan membantu peserta mengenali data yang perlu ditempatkan pada baris dan kolom sebelum membuat tabel HTML.

## 10. Section 4 — Struktur dan Penyusunan Tabel HTML Sederhana

### Elemen tabel

Gunakan elemen berikut untuk menyusun kumpulan data sederhana:

- `<table>` membungkus seluruh tabel.
- `<tr>` membungkus satu baris.
- Tepat satu baris judul menggunakan `<th>`.
- Baris data menggunakan `<td>` untuk nilai-nilainya.
- Setiap baris memiliki jumlah sel yang sama dengan jumlah kolom kumpulan data. Kumpulan data pada bagian 9 memiliki dua kolom, jadi setiap baris memiliki dua sel.

### Mengubah kumpulan data menjadi tabel

Gunakan kembali kumpulan data kelompok belajar yang sama dari bagian 9. Baris judul menjadi satu `<tr>` dengan dua `<th>`. Setiap peserta menjadi satu `<tr>` data dengan dua `<td>`.

```html
<table>
  <tr>
    <th>Nama</th>
    <th>Kehadiran</th>
  </tr>
  <tr>
    <td>Ayu</td>
    <td>Hadir</td>
  </tr>
  <tr>
    <td>Bima</td>
    <td>Izin</td>
  </tr>
  <tr>
    <td>Citra</td>
    <td>Hadir</td>
  </tr>
</table>
```

### Pemetaan data ke sel

| Nilai pada kumpulan data bagian 9 | Lokasi pada HTML |
|---|---|
| `Nama` pada kolom judul | `<th>Nama</th>` di baris judul |
| `Kehadiran` pada kolom judul | `<th>Kehadiran</th>` di baris judul |
| `Ayu` | Sel `<td>` pertama pada baris data Ayu |
| `Hadir` untuk Ayu | Sel `<td>` kedua pada baris data Ayu |
| `Bima` | Sel `<td>` pertama pada baris data Bima |
| `Izin` untuk Bima | Sel `<td>` kedua pada baris data Bima |
| `Citra` | Sel `<td>` pertama pada baris data Citra |
| `Hadir` untuk Citra | Sel `<td>` kedua pada baris data Citra |

Setiap baris data mengikuti urutan kolom: nama terlebih dahulu, lalu kehadiran. Tidak ada sel yang digabung dan tidak ada struktur tabel kompleks.

### Cek pemahaman

1. Elemen mana yang membungkus seluruh tabel?
2. Elemen mana yang membungkus setiap baris?
3. Berapa banyak sel yang harus ada dalam setiap baris untuk kumpulan data ini?
4. Elemen apa yang digunakan pada satu baris judul dan apa yang digunakan pada baris data?

**Jawaban yang diharapkan:** `<table>` membungkus tabel; `<tr>` membungkus setiap baris; setiap baris memiliki dua sel karena ada dua kolom; satu baris judul menggunakan `<th>` dan baris data menggunakan `<td>`.

**Hubungan dengan tujuan pembelajaran:** Bagian ini mendukung Tujuan Pembelajaran 2 dengan memodelkan penempatan kumpulan data yang sama ke baris dan sel pada tabel HTML.

## 11. Latihan Mandiri 1 — Daftar

Latihan ini menguji pemilihan jenis daftar dan penyusunan butir. Kerjakan kedua bagian sebagai satu latihan mandiri daftar.

### Petunjuk

Untuk setiap kumpulan butir:

1. Tentukan apakah urutannya penting.
2. Pilih `<ol>` atau `<ul>`.
3. Tulis struktur HTML daftar.
4. Gunakan `<li>` tepat satu kali untuk setiap butir.
5. Gunakan satu tingkat daftar saja.

**Bagian A — Langkah mengumpulkan tugas.** Urutan langkah penting. Susun butir berikut menjadi urutan yang tepat, lalu buat daftar HTML:

- Kirim berkas sesuai petunjuk.
- Siapkan berkas tugas.
- Buka petunjuk pengumpulan tugas.

**Bagian B — Perlengkapan kegiatan belajar kelompok.** Perlengkapan dapat disiapkan dalam urutan apa pun. Buat daftar HTML dari butir berikut:

- Kartu ide.
- Kertas catatan.
- Alat tulis.

### Contoh jawaban

Jika butir merupakan langkah yang urutannya penting, jawaban dapat menggunakan `<ol>` dengan satu `<li>` untuk setiap langkah:

```html
<ol>
  <li>Buka petunjuk kegiatan.</li>
  <li>Mulai kegiatan.</li>
</ol>
```

Contoh ini memperlihatkan bentuk daftar saja. Gunakan data pada Bagian A dan B untuk jawaban latihan.

### Kunci jawaban

**Bagian A:** Urutan penting, sehingga gunakan `<ol>`. Setiap butir dari tugas ditulis satu kali dalam urutan langkah yang tepat.

```html
<ol>
  <li>Buka petunjuk pengumpulan tugas.</li>
  <li>Siapkan berkas tugas.</li>
  <li>Kirim berkas sesuai petunjuk.</li>
</ol>
```

**Bagian B:** Urutan tidak penting, sehingga gunakan `<ul>`. Setiap perlengkapan ditulis satu kali.

```html
<ul>
  <li>Kartu ide</li>
  <li>Kertas catatan</li>
  <li>Alat tulis</li>
</ul>
```

Urutan butir pada Bagian B dapat berbeda selama seluruh butir ditulis satu kali dengan `<li>` di dalam `<ul>`.

### Cek mandiri

- Apakah saya memilih `<ol>` untuk daftar langkah yang urutannya penting dan `<ul>` untuk daftar perlengkapan yang tidak memerlukan urutan?
- Apakah setiap butir memiliki satu `<li>` dan berada di dalam daftar yang sesuai?
- Apakah setiap daftar hanya memiliki satu tingkat?

Jika satu jawaban belum sesuai, periksa kembali informasi tentang urutan dan cocokkan jumlah `<li>` dengan jumlah butir yang diberikan.

## 12. Latihan Mandiri 2 — Tabel

### Petunjuk

Gunakan kumpulan data kelompok belajar yang sama seperti pada bagian 9 dan 10:

| Nama | Kehadiran |
|---|---|
| Ayu | Hadir |
| Bima | Izin |
| Citra | Hadir |

Data fiktif ini hanya contoh belajar. Pertahankan nilai dan urutannya saat membuat tabel.

1. Identifikasi dua kolom dan setiap baris data.
2. Buat satu baris judul menggunakan `<th>`.
3. Buat satu baris data untuk setiap peserta menggunakan `<td>`.
4. Gunakan `<tr>` untuk setiap baris dan `<table>` untuk membungkus seluruh tabel.
5. Pastikan setiap baris memiliki dua sel, sama dengan jumlah kolom kumpulan data.

### Contoh jawaban

Contoh pemetaan untuk Ayu: nilai `Ayu` menempati sel data pertama dan nilai `Hadir` menempati sel data kedua pada baris yang sama. Baris itu dibungkus oleh `<tr>` dan memiliki dua `<td>`. Judul kolom `Nama` dan `Kehadiran` ditempatkan pada satu baris judul dengan dua `<th>` di dalam tabel yang dibungkus oleh `<table>`.

```html
<table>
  <tr>
    <th>Nama</th>
    <th>Kehadiran</th>
  </tr>
  <tr>
    <td>Ayu</td>
    <td>Hadir</td>
  </tr>
  <tr>
    <td>Bima</td>
    <td>Izin</td>
  </tr>
  <tr>
    <td>Citra</td>
    <td>Hadir</td>
  </tr>
</table>
```

### Kunci jawaban

```html
<table>
  <tr>
    <th>Nama</th>
    <th>Kehadiran</th>
  </tr>
  <tr>
    <td>Ayu</td>
    <td>Hadir</td>
  </tr>
  <tr>
    <td>Bima</td>
    <td>Izin</td>
  </tr>
  <tr>
    <td>Citra</td>
    <td>Hadir</td>
  </tr>
</table>
```

### Cek mandiri

- Apakah seluruh tabel berada di dalam `<table>`?
- Apakah setiap baris dibungkus oleh `<tr>`?
- Apakah hanya ada satu baris judul dan apakah baris itu menggunakan `<th>`?
- Apakah baris data menggunakan `<td>`?
- Apakah setiap baris memiliki dua sel dan semua nilai sama dengan kumpulan data?

Jika ada nilai yang salah tempat atau jumlah sel berbeda, cocokkan lagi setiap baris dengan dua kolom kumpulan data: `Nama`, lalu `Kehadiran`.

## 13. Ringkasan

Gunakan daftar berurutan ketika urutan butir penting dan daftar tidak berurutan ketika tidak ada urutan khusus. Setiap butir ditulis dengan `<li>` di dalam daftar yang sesuai. Untuk tabel data sederhana, gunakan `<table>` sebagai pembungkus, `<tr>` untuk setiap baris, satu baris judul dengan `<th>`, dan `<td>` untuk nilai pada baris data. Jumlah sel pada setiap baris mengikuti jumlah kolom kumpulan data.

## 14. Sumber Belajar Pendukung

Pelajaran ini dirancang agar dapat dipelajari dari penjelasan, contoh, dan latihan di dalam dokumen tanpa video atau sumber belajar eksternal.

`video1.mp4` belum diverifikasi dan bukan sumber belajar wajib. Video hanya dapat ditambahkan sebagai sumber belajar pendukung opsional setelah ketersediaan dan kesesuaiannya diperiksa. Tidak ada URL atau file sumber belajar yang diklaim tersedia dalam dokumen ini.

## 15. Tinjauan Editorial dan Teknis

Pemeriksaan statis terhadap dokumen ini mencakup:

| Pemeriksaan | Hasil pemeriksaan dokumen |
|---|---|
| Kedua tujuan pembelajaran sama persis dengan redaksi yang disetujui. | Diperiksa terhadap TF14 v1.1. |
| Empat judul section dan urutannya sesuai dengan TF14 v1.1. | Diperiksa. |
| Hanya elemen inti yang disetujui muncul sebagai instruksi HTML. | `<ol>`, `<ul>`, `<li>`, `<table>`, `<tr>`, `<th>`, `<td>`. |
| Daftar berurutan dan tidak berurutan sesuai dengan aturan urutan; setiap butir memakai `<li>`; tidak ada daftar bertingkat. | Diperiksa pada contoh dan kunci jawaban. |
| Tabel menggunakan satu baris judul `<th>`, baris data `<td>`, dan setiap baris memiliki dua sel. | Diperiksa secara statis. |
| Kumpulan data `Nama` / `Kehadiran` dan semua nilai tetap sama dari pengantar baris/kolom ke tabel HTML dan latihan. | Diperiksa secara statis. |
| Dua latihan memiliki petunjuk, contoh jawaban, kunci jawaban, dan penjelasan cek mandiri. | Termuat dalam konten final yang disetujui PO; pemeriksaan pada tabel ini bersifat statis. |
| Tidak ada CSS, JavaScript, pemetaan Quiz/Project, atau perilaku penyelesaian. | Diperiksa dalam dokumen ini. |

Pemeriksaan ini adalah pemeriksaan konsistensi statis dokumen. Kode tidak dijalankan di peramban atau alat validasi HTML. Pemeriksaan ini bukan validasi SME atau uji efektivitas terhadap peserta; keputusan PO atas konten final dicatat terpisah dalam §17 dan §18.

## 16. Open Decisions and Limitations

| Butir | Status | Batasan |
|---|---|---|
| Redaksi lengkap untuk peserta, contoh kode, latihan, kunci jawaban, dan umpan balik | `APPROVED — FINAL CONTENT (PO)` | Termasuk dalam TF15 v1.5 yang disetujui PO sebagai konten final pada 2026-12-02. |
| Nilai nama dan kehadiran fiktif | `APPROVED — FINAL CONTENT (PO)` | Data tetap bersifat fiktif dan ilustratif; penggunaannya dalam materi termasuk dalam persetujuan konten TF15 v1.5. |
| Persetujuan akhir atas isi pelajaran lengkap | `RESOLVED — PO APPROVED FINAL CONTENT` | PO menyetujui TF15 v1.5 sebagai konten final pada 2026-12-02. Ini bukan persetujuan publikasi. |
| Tinjauan teknis / Tinjauan SME dan validasi | `OPEN` / `NOT VERIFIED` | Tidak ada SME yang diasumsikan telah ditunjuk atau melakukan validasi. |
| Sumber belajar aktual atau ketersediaan video | `NOT VERIFIED` | `video1.mp4` tidak wajib dan tidak diklaim tersedia. |
| Kesiapan publikasi dan relasi fisik Lesson-to-Module | `NOT VERIFIED` | Tidak ada publikasi atau relasi fisik yang diverifikasi. |
| Evaluasi di luar cek mandiri formatif | `OPEN — REQUIRES PO DECISION` | Tidak ada ambang kelulusan, penilaian berskor, pemetaan Quiz/Project, atau aturan penyelesaian yang ditetapkan. |

## 17. Tata Kelola dan Pemeliharaan Status Gate

Seluruh konten S1-M3 dalam TF15 v1.5 telah disetujui final oleh PO pada 2026-12-02; TF15 v1.7 ini mencatat keputusan tersebut tanpa mengubah substansi materi. Persetujuan final konten tidak menyatakan validasi SME, learner testing, persetujuan publikasi, implementasi, atau relasi fisik Lesson–Module. Dokumen ini tidak mengubah metadata sumber, tujuan pembelajaran, keputusan TF14, Gate, status K-41, atau Lesson lain, serta tidak menetapkan kriteria penyelesaian sistem, pemetaan Quiz/Project, atau validator.

| Gate | Status yang Dipertahankan |
|---|---|
| Gate 1 | APPROVED |
| Gate 2 | OPEN |
| Gate 3 | BLOCKED |
| Gate 4 | BLOCKED |
| Gate 5 | BLOCKED |
| Gate 6 | NOT STARTED |

K-41 tetap `NOT YET IMPLEMENTED`. S1-M1 tetap menjadi accepted pilot baseline dengan content status `DRAFT`; penerimaan tersebut bukan final content approval, SME validation, atau publication approval.

## 18. Riwayat Perubahan

| Bagian | Catatan |
|---|---|
| Versi dokumen | 1.7 |
| Tanggal pembuatan | 2026-12-02 |
| Riwayat baseline v1.1 | Draft lengkap S1-M3 dibuat dengan empat bagian instruksional yang disetujui, dua tujuan pembelajaran yang disetujui, contoh daftar/tabel, tepat dua latihan mandiri dengan contoh jawaban dan kunci jawaban, ringkasan, sumber belajar, catatan review, dan batas governance. TF15 v1.1 kemudian diterima PO sebagai baseline materi melalui TF17; statusnya tetap `DRAFT — FOR PO REVIEW`. |
| Revisi v1.1 — 2026-12-02 | Menambahkan snippet tabel HTML ilustratif di bawah “Contoh jawaban” pada Latihan Mandiri 2. Penjelasan, instruksi, dan kunci jawaban lengkap yang ada tetap dipertahankan. |
| Revisi v1.2 — 2026-12-02 | Menerapkan standar terminologi yang disetujui PO melalui TF18, termasuk padanan Indonesia pada prosa dan label editorial. Wording dua tujuan pembelajaran, empat judul bagian inti, data, struktur snippet HTML, latihan, serta substansi pembelajaran dipertahankan. |
| Revisi v1.3 — 2026-12-02 | Menyelesaikan TF20-F01 pada dua lokasi administratif: kalimat campuran bahasa pada §1 disunting ke bahasa Indonesia dan label pada §2 menjadi “Baseline materi yang diterima PO”. TF15 v1.2 sebelumnya diterima PO sebagai baseline konten melalui TF21 Option A; perubahan editorial ini tidak mengubah substansi atau persetujuan final. Status tetap `DRAFT — FOR PO REVIEW`. |
| Revisi v1.4 — 2026-12-02 | Menyelesaikan kalimat administratif bahasa Inggris di §1 dan menata ulang entri riwayat revisi agar kronologis di §18 sesuai TF24. Seluruh substansi materi, contoh, data, latihan, dan keputusan governance dipertahankan; status tetap `DRAFT — FOR PO REVIEW`. |
| Revisi v1.5 — 2026-12-02 | Memperjelas kalimat administratif pada §1 bahwa dokumen tidak mengklaim materi telah diimplementasikan. Tidak ada perubahan substansi atau status governance. |
| Revisi v1.6 — 2026-12-02 | Mencatat keputusan PO `APPROVE FINAL CONTENT` atas TF15 v1.5. Catatan PO: Tidak ada. Status dokumen diperbarui menjadi `APPROVED — FINAL CONTENT (PO)`; substansi materi tidak berubah. Keputusan ini tidak mencakup validasi SME, learner testing, persetujuan publikasi, implementasi, atau perubahan database. |
| Revisi v1.7 — 2026-12-02 | Menyelesaikan TFQA-F01 dengan menerjemahkan empat istilah administratif pada §16–§17 sesuai standar TF18. Substansi materi, status persetujuan PO, Gate, dan K-41 tidak berubah. TFQA-I01 tetap menjadi batas validasi informasional. |
| Dasar persetujuan | PO menyetujui TF15 v1.5 sebagai konten final pada 2026-12-02. TF18 — keputusan PO `APPROVE`, cakupan `ALL`, tanggal 2026-12-02; TF14 v1.1 dan persetujuan baseline TF17 tetap berlaku. |
| Batas persetujuan | Persetujuan final konten tidak menyatakan validasi SME, persetujuan publikasi, implementasi, atau validasi runtime. Status dokumen: `APPROVED — FINAL CONTENT (PO)`. |
| Sumber | TF14 v1.1; S1-M3 Learning Objectives Review; TF08; TF09 Revisi 0.2; TF10; S1-M2 TF13; TF18. |
| Batas perubahan | TF15 ini saja yang diperbarui untuk TF19. Tidak ada source metadata, curriculum JSON, kode aplikasi, database, schema, migration, seeder, test, build artifact, atau Git history yang diubah atau dioperasikan. |
