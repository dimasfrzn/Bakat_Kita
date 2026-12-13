# Phase 04.1 — Program 01 S1-M3 Editorial Terminology Resolution

## 1. Tujuan dan Ruang Lingkup

Dokumen ini menindaklanjuti temuan TF16-F01 dengan menginventarisasi istilah Inggris yang muncul di dalam prosa berbahasa Indonesia pada TF15 v1.1. Dokumen ini mengusulkan padanan dan aturan pemakaian yang konsisten untuk ditinjau PO.

TF18 diajukan sebagai proposal editorial dan kemudian disetujui PO melalui keputusan yang dicatat pada bagian 11. Standar tersebut diterapkan ke TF15 v1.2. Learning Objectives, empat judul dan urutan section yang telah disetujui, contoh, latihan, kunci jawaban, dataset, kode, dan keputusan PO tetap menjadi baseline yang berlaku.

## 2. Dokumen Acuan

| Dokumen | Versi/status | Pemakaian |
|---|---|---|
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M3_FULL_LESSON_CONTENT.md` — TF15 | v1.1; `DRAFT — FOR PO REVIEW` | Inventarisasi istilah dan konteks learner-facing serta editorial. Diterima PO sebagai baseline materi S1-M3 melalui TF17. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M3_CONTENT_ACCEPTANCE_AND_FINAL_REVIEW.md` — TF16 | v1.1 | Temuan TF16-F01, keterbatasan TF16-I01, dan keputusan penerimaan baseline TF17. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_S1_M3_INSTRUCTIONAL_CONTENT_OUTLINE.md` — TF14 | v1.1 | Baseline instruksional dan governance; judul section dan kedua Learning Objectives tidak diubah. |

Ketiga dokumen dibaca langsung. Inventarisasi ini berfokus pada kata atau frasa Inggris di dalam kalimat Indonesia dan label editorial yang tampak pada materi. Nama file, identifier, nilai kode, serta istilah teknis yang perlu presisi dicatat terpisah dan tidak dihitung sebagai kesalahan editorial.

## 3. Inventarisasi Istilah dan Konteks

| Istilah di TF15 | Konteks kemunculan | Jenis penggunaan |
|---|---|---|
| `progression` | Prasyarat: sistem tidak memeriksa atau memaksakan `progression` dari Lesson sebelumnya. | Istilah governance di dalam kalimat Indonesia; maksudnya adalah kewajiban mengikuti urutan pelajaran. |
| `resource` / `resources` | Kebijakan sumber: belajar tanpa video atau resource eksternal; `video1.mp4` bukan resource wajib; label “Supporting Resources”. | Istilah umum untuk bahan belajar, bukan istilah teknis yang perlu dipertahankan. |
| `self-check` | Referensi TF13 dan uraian komponen latihan yang memerlukan penjelasan self-check; teks learner-facing TF15 sendiri juga menggunakan “cek mandiri”. | Istilah untuk refleksi peserta setelah mengerjakan latihan. |
| `Lesson` | Metadata dan beberapa kalimat learner-facing, misalnya “Dalam Lesson ini” dan “mempelajari Lesson ini”; juga muncul pada identitas dan status governance. | Istilah entitas kurikulum pada metadata; pemakaian berulang di prosa dapat dilokalkan. |
| `Section` / `Sections` | Rujukan silang seperti “Section 8”, “Section 9”, serta “Sections 9 and 10”. | Penunjuk bagian dokumen di dalam prosa dan instruksi. |
| `ordered list` / `unordered list` | Source description, kedua Learning Objectives yang dikunci, contoh, dan penjelasan konsep. | Istilah teknis untuk tipe list; perlu dijaga hubungannya dengan `<ol>` dan `<ul>`. |
| `list` | Prosa tentang pemilihan dan pembuatan list, nama section yang disetujui, dan learning objective. | Istilah konsep yang berulang; pemakaian Indonesia perlu konsisten tanpa mengubah judul atau wording objective yang disetujui. |
| `item` | Berulang dalam penjelasan list dan instruksi latihan, misalnya item yang harus dipilih, diurutkan, atau ditulis dengan `<li>`. | Kata umum dalam prosa belajar; dapat dipadankan dengan “butir” selama arti setiap entri tetap jelas. |
| `objective` | Kalimat seperti “objective tersebut” serta “Objective 1/2” pada hubungan section ke tujuan. | Istilah instruksional umum; tidak perlu berbahasa Inggris di luar wording objective yang dikunci. |
| `dataset` | Pengantar tabel, pemetaan baris dan kolom, contoh, latihan, serta cek mandiri. | Istilah umum untuk kumpulan data; bukan identifier kode. |
| `Independent Practice` / `Practice` | Judul Section 11–12 dan penyebutan “Practice 2” dalam review editorial. | Label jenis latihan; bukan keputusan judul empat section inti. |
| `overview` | Judul “Lesson Overview” dalam struktur dokumen dan penyebutan “Overview” pada review. | Label editorial umum. |
| `learner-facing` | Keterangan draft learner-facing, wording learner-facing, dan komponen untuk peserta. | Istilah editorial untuk materi yang dibaca peserta. |
| `feedback` | Daftar materi yang memerlukan review pada bagian open items. | Istilah umum untuk tanggapan belajar. |
| `software` / `browser` | Kalimat prasyarat yang menyatakan perangkat lunak atau konfigurasi browser tidak diperlukan. | Istilah umum yang mempunyai padanan Indonesia. |
| `code` | Kalimat yang menjelaskan contoh kode untuk dibaca dan tabel review teknis. | Istilah umum pemrograman; “kode” sudah tersedia sebagai padanan alami. |
| `Table` | Baris checklist teknis: “Table menggunakan…” | Label/prosa editorial yang tidak memerlukan istilah Inggris. |
| `Checked`, `Checked statically` | Hasil checklist editorial dan teknis di Section 15. | Status pemeriksaan administratif, bukan bagian materi peserta. |
| `technical review`, `Editorial and Technical Review` | Judul dan keterangan review editorial/teknis serta open items. | Label governance/editorial; padanan Indonesia dapat digunakan di prosa atau judul non-kanonis. |

Inventarisasi ini mencatat istilah relevan yang ditemukan dalam pencarian konteks penuh TF15. Kata dalam identifier, kode, atribut, tag HTML, dan kutipan wording Learning Objectives tidak diusulkan untuk disunting melalui proposal umum ini.

## 4. Rekomendasi Padanan Menurut Konteks

### 4.1 Temuan prioritas TF16-F01

| Istilah saat ini | Konteks dan makna | Rekomendasi | Alasan |
|---|---|---|---|
| `progression` | Sistem tidak wajib memeriksa atau memaksakan peserta mengikuti urutan Lesson sebelumnya. | **keharusan mengikuti urutan pelajaran sebelumnya**; pada kalimat TF15: “Prasyarat ini tidak mengharuskan sistem memeriksa atau mewajibkan peserta mengikuti urutan pelajaran sebelumnya.” | Lebih tepat daripada “alur pembelajaran”, yang dapat berarti urutan penyajian materi secara umum, bukan aturan wajib. “Urutan pembelajaran” juga mungkin, tetapi perlu kata “wajib” agar maksud governance jelas. |
| `resource` / `resources` | Video atau bahan eksternal yang dapat mendukung belajar. | **sumber belajar**; gunakan “sumber belajar eksternal” dan “sumber belajar wajib/opsional” sesuai kalimat. | Padanan Indonesia yang jelas dan mudah dipahami pemula; satu istilah dapat dipakai untuk resource tunggal maupun jamak. |
| `self-check` | Peserta memeriksa sendiri jawaban dan pemahaman setelah latihan. | **cek mandiri** | Frasa ini telah dipakai dalam isi TF15 dan langsung menjelaskan tindakan peserta. Gunakan konsisten pada teks editorial dan instruksi. |

### 4.2 Istilah campuran lain yang disarankan

| Istilah saat ini | Rekomendasi untuk prosa TF15 | Batas penggunaan |
|---|---|---|
| `Lesson` | **pelajaran** dalam kalimat yang ditujukan kepada peserta, misalnya “Dalam pelajaran ini”. | Pertahankan nama entitas, Lesson ID, nama file, kutipan keputusan, dan istilah governance yang memang merujuk objek kurikulum. |
| `Section` / `Sections` | **bagian** dalam rujukan silang, misalnya “Bagian 9 dan 10”. | Empat judul inti Section 1–4 adalah judul PO-approved dan harus dipertahankan persis. |
| `objective` | **tujuan pembelajaran** untuk penjelasan hubungan materi; gunakan “Tujuan Pembelajaran 1/2”. | Jangan mengubah atau memparafrasekan dua redaksi Learning Objectives yang telah disetujui. |
| `item` | **butir** dalam prosa, misalnya “setiap butir ditulis dengan `<li>`”. | Pertahankan kata “item” di dalam wording Learning Objectives yang disetujui dan sumber metadata; jangan mengubah makna satu entri list. |
| `dataset` | **kumpulan data**; misalnya “kumpulan data kelompok belajar”. | Pertahankan nilai dan susunan data yang sama; ini hanya usulan istilah, bukan perubahan dataset. |
| `Independent Practice` / `Practice` | **Latihan Mandiri** / **latihan**. | Hanya diterapkan pada label latihan setelah disetujui; isi dan jumlah latihan tidak berubah. |
| `overview` | **gambaran umum**. | Judul “Lesson Overview” bukan salah satu dari empat judul section inti; ubah hanya setelah standar disetujui. |
| `learner-facing` | **untuk peserta** atau **yang dibaca peserta**, sesuai kalimat. | Dalam catatan governance, pilih bentuk yang tidak mengaburkan siapa pembacanya. |
| `feedback` | **umpan balik**. | Tidak menambah jenis feedback atau konten baru. |
| `software` / `browser` | **perangkat lunak** / **peramban**. | “Browser” boleh dipertahankan jika PO mengutamakan istilah yang lebih dikenal pembaca, tetapi satu pilihan harus konsisten. |
| `code` | **kode**. | Sudah dipakai secara alami dalam sebagian besar prosa; gunakan bentuk ini secara konsisten. |
| `Table` pada checklist | **Tabel**. | Tidak berlaku untuk tag `<table>` atau teks kode. |
| `Checked` / `Checked statically` | **Diperiksa** / **Diperiksa secara statis**. | Status hasil review; jangan menyiratkan pengujian runtime atau validasi eksternal. |
| `Supporting Resources` | **Sumber Belajar Pendukung**. | Usulan untuk judul editorial; kebijakan bahwa materi dapat dipelajari tanpa video/sumber eksternal tetap sama. |
| `Editorial and Technical Review` / `technical review` | **Tinjauan Editorial dan Teknis** / **tinjauan teknis**. | Terminologi dokumen governance; tidak mengubah cakupan atau bukti review. |

## 5. Istilah Teknis yang Dipertahankan

| Istilah | Perlakuan yang diusulkan | Alasan |
|---|---|---|
| `ordered list`, `unordered list` | Pertahankan persis pada source description dan dua Learning Objectives yang wording-nya dikunci. Pada prosa, gunakan saat pertama “daftar berurutan (`<ol>`)” dan “daftar tidak berurutan (`<ul>`)”; setelah itu gunakan padanan Indonesia tersebut. | Istilah Indonesia dihubungkan langsung dengan elemen HTML terkait agar maknanya tetap jelas. |
| Nama elemen `<ol>`, `<ul>`, `<li>`, `<table>`, `<tr>`, `<th>`, `<td>` | Pertahankan persis. | Nama elemen dan ejaan tag adalah sintaks HTML, bukan prosa yang diterjemahkan. |
| Nilai kode, teks di dalam snippet, nama file `video1.mp4`, Lesson ID, nama field atau status governance | Pertahankan persis sebagaimana tercatat. | Perubahan dapat mengubah identitas, contoh, instruksi teknis, atau status yang sudah disepakati. |
| `HTML`, `CSS`, `JavaScript`, `K-41`, nama Gate, dan istilah `SME` dalam catatan governance | Pertahankan pada konteks teknis/governance yang memerlukannya. | Singkatan dan label ini mempunyai arti khusus dalam artefak dan proses proyek. |

Judul section berikut tetap persis sesuai keputusan PO: “Section 1 — Fungsi List dan Pemilihan Jenisnya”, “Section 2 — Struktur dan Penyusunan List HTML”, “Section 3 — Memahami Data dalam Baris dan Kolom”, dan “Section 4 — Struktur dan Penyusunan Tabel HTML Sederhana”. Usulan penerjemahan istilah dalam prosa tidak mengubah judul tersebut.

## 6. Tabel Standar Terminologi

Standar berikut disetujui PO pada 2026-12-02 dan diterapkan pada prosa serta label editorial TF15 v1.2:

| Konsep | Bentuk yang disetujui | Catatan konsistensi |
|---|---|---|
| Rule for prior lesson order | keharusan mengikuti urutan pelajaran sebelumnya | Gunakan untuk aturan progression; jangan menyebutnya sebagai prasyarat wajib jika sistem tidak memaksakannya. |
| External learning resource | sumber belajar eksternal | `video1.mp4` tetap belum diverifikasi dan tidak wajib. |
| Learner self-check | cek mandiri | Gunakan konsisten pada instruksi, jawaban, dan penjelasan latihan. |
| Curriculum Lesson in learner prose | pelajaran | Nama Lesson/ID tetap untuk metadata dan governance. |
| Document section in cross-references | bagian | Empat judul section PO-approved tetap persis. |
| Approved learning objective in explanatory prose | tujuan pembelajaran | Dua wording objective yang disetujui tetap persis. |
| Supplied tabular data | kumpulan data | Jangan mengubah dataset, nilai, atau urutan baris. |
| Entry in a list | butir | Gunakan konsisten dalam prosa; wording objective yang disetujui tidak diubah. |
| Independent Practice | Latihan Mandiri | Label saja; bukan perubahan aktivitas atau jumlah latihan. |
| Jenis daftar HTML | penyebutan pertama: daftar berurutan (`<ol>`) dan daftar tidak berurutan (`<ul>`); penyebutan berikutnya memakai padanan Indonesia | Hubungan konsep dengan elemennya tetap jelas; jangan menerjemahkan nama tag. |
| Learner-facing explanation | penjelasan untuk peserta | Gunakan alih-alih label Inggris dalam prosa editorial. |
| Editorial review result | Diperiksa / Diperiksa secara statis | Jangan memberi kesan validasi browser, validator, SME, atau uji peserta. |

## 7. Penerapan pada TF15

Standar yang disetujui diterapkan sebagai revisi editorial terarah ke TF15 v1.2:

- Mengganti `progression` pada penjelasan prasyarat dengan frasa yang secara eksplisit berarti tidak ada kewajiban mengikuti urutan pelajaran sebelumnya.
- Mengganti `resource` / `resources` pada prosa dan label yang sesuai dengan “sumber belajar”.
- Menyamakan penggunaan “cek mandiri” untuk setiap pemakaian `self-check` dalam prosa editorial maupun instruksi.
- Meninjau penggunaan “Lesson”, “Section”, “dataset”, “objective”, dan label editorial berdasarkan tabel istilah di atas.
- Mempertahankan secara persis dua Learning Objectives, empat judul section inti, identitas sumber, contoh dan dataset, seluruh snippet HTML, latihan, kunci jawaban, status DRAFT, serta governance.

Terminologi telah diterapkan pada TF15 v1.2. TF15 v1.1 tetap tercatat sebagai baseline terdahulu yang diterima PO melalui TF17; status TF15 v1.2 tetap `DRAFT — FOR PO REVIEW`.

## 8. Status Keputusan Terminologi

| Keputusan | Status setelah TF18-PO decision |
|---|---|
| Padanan `progression`, `resource` / `resources`, dan `self-check`. | `RESOLVED — APPROVED` |
| Padanan pelajaran, bagian, tujuan pembelajaran, kumpulan data, butir, Latihan Mandiri, gambaran umum, materi untuk peserta, umpan balik, perangkat lunak, peramban, kode, Tabel, dan label editorial. | `RESOLVED — APPROVED` |
| Pemakaian pertama dan berikutnya untuk daftar berurutan dan daftar tidak berurutan yang terkait dengan `<ol>` / `<ul>`. | `RESOLVED — APPROVED` |
| Penerapan standar ke TF15. | `RESOLVED — APPLIED IN TF15 v1.2`; protected content dan identifier dipertahankan. |

## 9. Governance dan Batasan

- TF15 v1.1 diterima sebagai baseline materi S1-M3 melalui keputusan PO TF17; status TF15 tetap `DRAFT — FOR PO REVIEW`.
- TF16-F01 berstatus `RESOLVED` setelah penerapan standar terminologi TF18 pada TF15 v1.2. TF16-I01 tetap tercatat sebagai keterbatasan validasi statis.
- TF18 berstatus `PO APPROVED — ALL` untuk terminologi editorial. Persetujuan ini bukan validasi SME, persetujuan konten final, persetujuan publikasi, atau otorisasi implementasi.
- Gate 1: APPROVED; Gate 2: OPEN; Gate 3–5: BLOCKED; Gate 6: NOT STARTED.
- K-41 tetap `NOT YET IMPLEMENTED`.
- Tidak ada perubahan pada TF14, TF15, TF16, source metadata, curriculum JSON, source code, database, schema, migration, seeder, API, application behavior, atau artefak lain.

## 10. Change Log

| Field | Record |
|---|---|
| Document version | 1.1 |
| Creation date | 2026-12-02 |
| Scope | Inventarisasi istilah dalam TF15 v1.1, rekomendasi padanan, keputusan PO TF18, dan pencatatan penerapan ke TF15 v1.2. |
| Approval boundary | TF18-PO decision menyetujui standar terminologi saja. Tidak ada persetujuan SME, konten final, publikasi, atau implementasi produk. |
| Revision entry — 2026-12-02 | Mencatat keputusan PO `APPROVE`, cakupan `ALL`, dan penerapan standar terminologi pada TF15 v1.2. |
| Files changed | TF18 ini diperbarui untuk mencatat keputusan PO TF18. |

## 11. PO Decision Record

**Keputusan PO:** `APPROVE`  
**Cakupan:** `ALL`  
**Tanggal keputusan:** 2026-12-02

PO menyetujui seluruh rekomendasi terminologi dalam TF18, termasuk penggunaan pertama “daftar berurutan (`<ol>`)” dan “daftar tidak berurutan (`<ul>`)”, lalu penggunaan padanan bahasa Indonesia secara konsisten. Standar padanan yang disetujui tercantum pada bagian 4–6 dan telah diterapkan pada TF15 v1.2.

Penerapan tidak mengubah dua Learning Objectives yang dikunci, empat judul section inti, source metadata, Lesson ID, dataset, nilai data, snippet atau struktur kode, jumlah dan substansi latihan, serta status sistem. Istilah di dalam wording Learning Objectives, source description, judul inti, kode, tag, identifier, dan nilai status tidak dilokalkan karena dilindungi sebagai konten atau istilah teknis.

Keputusan ini menyelesaikan persetujuan standar editorial. Keputusan ini bukan SME validation, final content approval, publication approval, atau implementation authorization.
