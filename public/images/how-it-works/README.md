# BakatKita — How It Works Visual Assets

Dokumentasi ini menjelaskan penamaan, pemetaan, spesifikasi, dan penggunaan lima ilustrasi pada section How It Works BakatKita.

## 1. Struktur Folder

Simpan seluruh aset pada:

`public/images/how-it-works/`

Struktur file:

```text
how-it-works/
├── how-it-works-01-discover-potential.png
├── how-it-works-02-choose-career-path.png
├── how-it-works-03-assess-skills.png
├── how-it-works-04-build-roadmap.png
└── how-it-works-05-learn-grow.png
```

## 2. Pemetaan Ilustrasi

| No. | Nama File | Tahapan | Konsep Visual |
|---|---|---|---|
| 01 | how-it-works-01-discover-potential.png | Discover Your Potential | Karakter mengeksplorasi potensi diri dengan kaca pembesar dan elemen eksplorasi. |
| 02 | how-it-works-02-choose-career-path.png | Choose Your Career Path | Karakter memilih arah karier melalui papan petunjuk dan pilihan jalur karier. |
| 03 | how-it-works-03-assess-skills.png | Assess Your Skills | Karakter mengerjakan assessment menggunakan laptop, checklist, dan panel progres kemampuan. |
| 04 | how-it-works-04-build-roadmap.png | Build Your Learning Roadmap | Karakter menyusun rencana belajar dengan kalender, roadmap, checklist, dan panel rencana pembelajaran. |
| 05 | how-it-works-05-learn-grow.png | Learn & Grow | Karakter belajar menggunakan laptop dan headphone, dilengkapi materi pembelajaran, checklist, dan buku. |

## 3. Spesifikasi Visual

- Format: PNG.
- Rasio yang disarankan: 1:1.
- Resolusi target: 1024 × 1024 px.
- Gaya: 3D cartoon illustration.
- Palet utama: cyan, turquoise, biru, dan putih.
- Karakter, pencahayaan, perspektif, dan tingkat detail harus konsisten.
- Setiap ilustrasi hanya digunakan pada tahapan yang sesuai.
- Pertahankan rasio gambar dan jangan melakukan stretching.

## 4. Pemeriksaan Aset

Sebelum integrasi ke website:

1. Pastikan kelima file sudah tersedia dengan nama yang tepat.
2. Periksa setiap gambar pada latar terang dan gelap.
3. Pastikan background transparan benar-benar transparan jika aset ditujukan sebagai cutout.
4. Periksa pola checkerboard pada ilustrasi Card 04 dan 05. Jika pola tersebut tercetak pada piksel gambar, hapus background sebelum digunakan.
5. Pastikan tidak ada bagian karakter atau objek pendukung yang terpotong.
6. Jangan membuat path gambar sebelum file terkait benar-benar tersedia.

## 5. Panduan Integrasi Next.js

File yang berada di dalam folder `public` dapat diakses melalui URL publik tanpa menyertakan kata `public`.

Contoh:

```jsx
<img
  src="/images/how-it-works/how-it-works-01-discover-potential.png"
  alt="Ilustrasi mengenali potensi diri"
/>
```

Sesuaikan path dan teks alt untuk setiap tahapan.

Gunakan `object-fit: contain` agar keseluruhan ilustrasi tetap terlihat.

## 6. Panduan Layout

- Ilustrasi menjadi elemen pendukung judul dan deskripsi.
- Jangan membiarkan ilustrasi mendominasi seluruh card.
- Atur ukuran secara responsif.
- Pertahankan alignment gambar, judul, dan deskripsi.
- Gunakan spacing yang efisien.
- Jangan menggunakan satu gambar yang sama untuk seluruh card.
- Pastikan gambar tetap tajam dan proporsional pada desktop, tablet, dan mobile.

## 7. Tujuan Akhir

Kelima ilustrasi harus membuat setiap tahapan How It Works mudah dikenali secara visual, memiliki karakter masing-masing, tetapi tetap terlihat sebagai satu rangkaian perjalanan belajar BakatKita.
## 8. Transparan cutout untuk integrasi

Aset 04 dan 05 yang tersedia dengan nama utama memiliki pola checkerboard tercetak pada latar. File sumber tersebut dipertahankan apa adanya. Landing page menggunakan salinan transparan berikut setelah latarnya dibersihkan:

- `how-it-works-04-build-roadmap-cutout.png`
- `how-it-works-05-learn-grow-cutout.png`

Kedua salinan memiliki kanal alpha dan mempertahankan ilustrasi serta komposisi tahap terkait.