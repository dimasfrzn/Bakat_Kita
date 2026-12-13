# Human-style review — Demo Skill Assessment

**Cakupan:** 128/128 soal dibaca bersama empat opsi, answer key, penjelasan, label skill/path, tingkat kesulitan, validation report, README, generator, dan seed Career Path. Review menilai kebenaran substantif serta kelayakan sebagai soal assessment; bukan hanya bentuk JSON.

**Batas review:** ini pemeriksaan editorial dan teknis oleh satu reviewer, bukan validasi pakar materi, uji coba peserta, atau analisis psikometrik. Soal yang berstatus Passed layak dipertahankan untuk demo setelah temuan mayor/sistemik ditangani; status tersebut bukan persetujuan produksi.

## Ringkasan

| Kategori tertinggi per soal | Jumlah |
|---|---:|
| Critical | 1 |
| Major | 3 |
| Minor | 22 |
| Passed | 102 |
| **Total diperiksa** | **128** |

Secara struktur, bank cocok dengan 16 skill dan ketiga path yang didefinisikan pada `bakatkita-db/db/seeds/seed-career-paths.js`. Sebagian besar konsep dan kunci yang ditinjau sesuai. Ada satu soal yang memakai kolom database yang tidak ada. Ada pula dua temuan lintas-bank yang memengaruhi mutu assessment: posisi jawaban benar sangat timpang, dan banyak pengecoh terlalu mudah dieliminasi. Temuan lintas-bank tidak dihitung ulang pada jumlah kategori per soal di atas.

## Critical

### `sql-q01` — kolom yang ditanyakan tidak ada pada schema

Soal meminta mengambil skill aktif dengan `WHERE is_active = 1`. Migration `0002_domain_b_karier_skill.sql` mendefinisikan `skills` hanya dengan `id`, `name`, `description`, `level_descriptions`, `created_at`, dan `updated_at`; tidak ada kolom `is_active`. Query pada opsi kunci akan gagal pada schema BakatKita. Soal tidak dapat dijawab benar sesuai database proyek.

**Rekomendasi:** ubah konteks/kueri agar memakai kolom yang benar-benar tersedia, atau gunakan tabel yang memang memiliki status aktif. Jangan menambahkan asumsi kolom hanya untuk mempertahankan soal.

## Major

### `javascript-q05` — mengukur React, bukan JavaScript

Soal membahas `key` pada elemen React dan rekonsiliasi daftar. Isinya relevan untuk `Framework React`, tetapi tidak mengukur skill `JavaScript` sebagaimana pemetaan seed.

**Rekomendasi:** pindahkan pemetaan skill ke Framework React jika aturan bank mengizinkan satu soal per skill tersebut, atau ganti dengan konsep JavaScript murni yang sesuai target skill. Jangan menduplikasi soal React.

### `javascript-q07` — penanganan kegagalan `fetch` tidak lengkap

Opsi kunci hanya membungkus `await fetch()` dalam `try/catch`. `fetch` umumnya tetap menghasilkan `Response` untuk status HTTP seperti 404/500; kondisi tersebut tidak otomatis masuk `catch`. Penjelasan menyebut respons perlu diperiksa, tetapi opsi kunci tidak menyertakan pemeriksaan status (`response.ok`) atau penanganannya. Karena stem meminta pola untuk “menangani kegagalan”, kunci saat ini terlalu tidak lengkap.

**Rekomendasi:** perjelas jenis kegagalan yang dimaksud, atau tampilkan pola yang juga memeriksa status response dan menangani error HTTP, selain rejection jaringan.

### `riset-pengguna-q08` — dua metode berbeda digabung dalam satu opsi

Kunci menyebut “Card sort/tree test” seolah keduanya metode yang dapat dipertukarkan. Keduanya punya tujuan dan prosedur berbeda: card sort membantu memahami pengelompokan/model mental; tree test mengevaluasi findability pada struktur navigasi. Stem tentang apakah label menu membingungkan paling langsung dijawab dengan tree test, sedangkan card sort tidak langsung menguji findability label pada struktur yang telah ditetapkan.

**Rekomendasi:** fokuskan stem dan kunci pada tree test, atau ubah pertanyaan agar benar-benar menilai card sorting.

## Minor

### Perbaikan bahasa atau ketepatan penjelasan

- **`html-css-q01`** — frasa “hanya menampilkan teks di layar pembaca” tidak jelas. Kemungkinan maksudnya kontrol terbaca oleh screen reader tetapi tidak dapat dioperasikan dengan keyboard. **Rekomendasi:** nyatakan gejala aksesibilitas secara langsung.
- **`framework-react-q08`** — jawaban React.memo tepat sebagai batasan optimasi berdasarkan props, tetapi bisa dibaca seolah props yang sama menjamin tidak ada render. **Rekomendasi:** penjelasan dapat menyebut state/context komponen tetap dapat memicu render.
- **`statistik-dasar-q01`** — median memang lebih tahan terhadap pencilan daripada mean. Karena soal menyebut nilai ekstrem akibat kesalahan pencatatan, langkah analisis awal semestinya juga menandai dan memeriksa data tersebut sebelum memilih ringkasan. **Rekomendasi:** ubah menjadi “setelah nilai diverifikasi” atau tambahkan catatan pada penjelasan.
- **`visualisasi-data-q05`** — kunci “normalisasi per populasi atau konteks pembanding yang sesuai” benar tetapi abstrak. **Rekomendasi:** sebutkan contoh rasio, misalnya jumlah per 1.000 penduduk, dan pertahankan konteks bahwa pemilihan denominator bergantung pada pertanyaan.
- **`usability-testing-q03`** — “komentar relevan” adalah data kualitatif, bukan metrik kuantitatif seperti waktu atau tingkat keberhasilan. **Rekomendasi:** pisahkan metrik dari catatan kualitatif pada opsi/penjelasan.

### Tingkat kesulitan terlalu tinggi untuk isi soal

Label `hard` tidak sesuai dengan soal definisi/pengenalan dasar berikut. Ini tidak mengubah kunci, tetapi distribusi 3 easy/3 medium/2 hard yang dilaporkan generator tidak mencerminkan tingkat kognitif sebenarnya.

| ID | Catatan dan rekomendasi |
|---|---|
| `html-css-q07` | Menghubungkan `label for` dengan `input id` adalah konsep dasar; turunkan ke easy. |
| `html-css-q08` | Prinsip breakpoint dan navigasi mobile cukup langsung; kemungkinan medium, bukan hard. |
| `javascript-q08` | Definisi dasar `Array.filter()`; turunkan ke easy. |
| `framework-react-q07` | Pola input terkontrol `value`/`onChange` adalah dasar React; turunkan ke easy/medium. |
| `framework-react-q08` | Batas sederhana React.memo; medium lebih sesuai kecuali diberi kasus render yang lebih kompleks. |
| `rest-api-database-dasar-q07` | Pengenalan status 401 saat session hilang adalah dasar; turunkan ke easy/medium. |
| `rest-api-database-dasar-q08` | Satu baris per jawaban adalah prinsip relational dasar; turunkan ke medium. |
| `git-github-q07` | Tujuan branch fitur adalah konsep pengantar; turunkan ke easy. |
| `git-github-q08` | Memilih `git revert` pada riwayat bersama adalah dasar-menengah; berikan konteks operasional lebih sulit bila ingin hard. |
| `deployment-q07` | Tujuan umum health check bersifat pengantar; medium lebih sesuai. |
| `wireframing-q08` | Alasan menghindari placeholder generik adalah prinsip desain dasar; turunkan ke easy/medium. |
| `prototyping-figma-q07` | Checklist link dan starting point adalah prosedur persiapan dasar; turunkan ke medium. |
| `visual-design-design-system-q07` | Menambah label/accessibility name pada ikon tanpa label adalah prinsip dasar; turunkan ke easy/medium. |
| `visual-design-design-system-q08` | Dokumentasi pola komponen adalah praktik sistem desain dasar; medium lebih sesuai. |
| `usability-testing-q08` | Uji ulang setelah perubahan adalah praktik dasar; medium lebih sesuai. |
| `spreadsheet-q07` | Memeriksa angka yang tersimpan sebagai teks adalah pemeriksaan dasar; turunkan ke medium. |
| `spreadsheet-q08` | Conditional formatting untuk penanda visual adalah fitur dasar; turunkan ke easy. |
| `sql-q08` | Mengenali foreign key adalah konsep dasar; turunkan ke easy/medium. |
| `statistik-dasar-q07` | Menghitung 5/20 sebagai 25% adalah aritmetika dasar; turunkan ke easy. |
| `visualisasi-data-q08` | Gradasi berurutan dan legenda adalah prinsip dasar; turunkan ke medium. |
| `data-cleaning-storytelling-q08` | Mencatat aturan dan asumsi adalah prinsip dokumentasi dasar; turunkan ke medium. |

## Temuan lintas-bank (tidak dihitung sebagai status per-soal)

### Posisi kunci terlalu mudah ditebak

Perhitungan langsung terhadap answer key dan urutan opsi menunjukkan kunci berada pada **A: 85**, **B: 39**, **C: 3**, **D: 1** dari 128 soal. Artinya 66,4% jawaban benar ada di posisi A, sedangkan posisi D hanya sekali. Pola ini membuat strategi menebak berdasarkan posisi terlalu menguntungkan dan menurunkan mutu assessment.

**Rekomendasi:** seimbangkan posisi benar secara terencana di tiap skill saat revisi konten. Jangan sekadar mengacak opsi saat runtime tanpa memastikan snapshot attempt dan answer key tetap berkorespondensi.

### Pengecoh kerap tidak masuk akal

Banyak soal memiliki pengecoh yang jelas tidak terkait atau ekstrem, misalnya warna logo, password database, menghapus repository, menghapus seluruh data, atau menjalankan query dari browser. Contoh: `deployment-q03`, `git-github-q01`, `visual-design-design-system-q03`, `data-cleaning-storytelling-q08`, dan `spreadsheet-q08`. Ini memungkinkan jawaban benar ditemukan tanpa menguasai konsep.

**Rekomendasi:** ganti pengecoh dengan miskonsepsi atau keputusan yang masuk akal dalam konteks yang sama; pastikan hanya satu pilihan terbaik dan semua opsi sejenis secara gramatikal maupun konsep.

### Pengulangan cakupan konsep

Pemeriksaan teks tidak menemukan duplikasi persis atau kandidat near-duplicate menurut validator. Namun, tema aksesibilitas tersebar pada `html-css-q01`, `html-css-q05`, `visual-design-design-system-q01`, `visual-design-design-system-q05`, dan `visual-design-design-system-q07`. Tema ini sah pada skill berbeda, tetapi review pemilik konten sebaiknya memastikan tiap butir membedakan markup semantik, alt dekoratif, kontras, penggunaan warna, dan accessible name.

## Passed

Soal di bawah tidak menunjukkan masalah substantif yang cukup untuk ditahan pada review ini. Kunci dan penjelasan selaras dengan konsep yang ditanyakan; review ini tetap bukan pengganti tinjauan ahli dan uji coba.

| Skill | ID Passed |
|---|---|
| HTML & CSS | `html-css-q02`–`q06` |
| JavaScript | `javascript-q01`–`q04`, `javascript-q06` |
| Framework React | `framework-react-q01`–`q06` |
| REST API & database dasar | `rest-api-database-dasar-q01`–`q06` |
| Git & GitHub | `git-github-q01`–`q06` |
| Deployment | `deployment-q01`–`q06`, `deployment-q08` |
| Riset pengguna | `riset-pengguna-q01`–`q07` |
| Wireframing | `wireframing-q01`–`q07` |
| Prototyping Figma | `prototyping-figma-q01`–`q06`, `prototyping-figma-q08` |
| Visual design & design system | `visual-design-design-system-q01`–`q06` |
| Usability testing | `usability-testing-q01`–`q07` |
| Spreadsheet | `spreadsheet-q01`–`q06` |
| SQL | `sql-q02`–`q07` |
| Statistik dasar | `statistik-dasar-q01`–`q06`, `statistik-dasar-q08` |
| Visualisasi data | `visualisasi-data-q01`–`q07` |
| Data cleaning & storytelling | `data-cleaning-storytelling-q01`–`q07` |

## Kesimpulan

Kesimpulan ini merekam status saat review awal. Lihat catatan remediation berikut untuk status perubahan setelah review.

## Catatan remediation setelah review awal

Bank kemudian diperbarui pada sumber `generate-bank.js` dan JSON dihasilkan ulang. `sql-q01` sekarang memakai kolom `skills.name` yang tersedia; `javascript-q05`, `javascript-q07`, dan `riset-pengguna-q08` diganti agar mengukur skill/metode yang dinyatakan; lima catatan bahasa/penjelasan diperbaiki. Semua 21 ID pada tabel tingkat kesulitan diberi override easy/medium sesuai catatan. Pengecoh pada contoh lintas-bank yang disebut di atas juga diperbaiki di sumber.

Validator setelah remediation melaporkan 128 soal, 8 per skill, 4 opsi dan tepat satu kunci per soal, tanpa ID/teks duplikat atau kandidat near-duplicate; posisi kunci merata A/B/C/D (32 masing-masing, 2 per posisi pada tiap skill). Ini pemeriksaan struktur, bukan tinjauan manusia kedua. **Tidak ada klaim bahwa soal atau kunci kini tervalidasi pakar.** Bank hanya digunakan sebagai konten demo development dan perlu ditinjau pemilik materi sebelum penggunaan yang berdampak pada peserta.
