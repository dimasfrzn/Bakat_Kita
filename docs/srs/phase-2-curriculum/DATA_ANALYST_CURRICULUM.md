# Usulan Kurikulum â€” Data Analyst

> **Status: HISTORICAL / EDITORIAL PROPOSAL.** Outline 16 modul ini bukan baseline aktif, konten siap terbit, atau keputusan final. Target lama 48 modul telah digantikan oleh `DECISION_LOG.md` K-02; pilot aktif terbatas pada Program 01 sesuai K-03. Isi outline dipertahankan sebagai rekam historis.

**Baseline pasti:** Career Path ID 3, 16 modul target, skill hanya dari mapping aktual. Semua silabus di bawah adalah rekomendasi editorial untuk ditinjau pemilik/mentor; durasi, prerequisite, evaluasi, project dan completion criteria belum disahkan. Durasi merupakan estimasi waktu belajar aktif. Module code hanya kode dokumen.

Skill aktual: **S12 Spreadsheet**, **S13 SQL**, **S14 Statistik dasar**, **S15 Visualisasi data**, **S16 Data cleaning & storytelling**.

## Modul 01 â€” DA-01: Menata Dataset di Spreadsheet
- **Career Path:** Data Analyst. **Skill:** Spreadsheet (12). **Tujuan:** mengenali struktur tabel dan tipe data. **Learning outcome:** mengimpor, menamai, memformat, menyortir, dan memfilter dataset kecil tanpa mengubah sumber.
- **Level/durasi:** Beginner / 2 jam. **Prerequisite:** â€”.
- **Materi:** baris/kolom/header; format angka/tanggal; sort/filter; salinan kerja dan pemeriksaan sumber.
- **Latihan:** rapikan spreadsheet transaksi dan ringkas jumlah baris. **Quiz:** 10 soal struktur, tipe data, sort/filter; ambang lulus belum diputuskan.
- **Project:** artefak lembar latihan. **Completion criteria:** header/tipe konsisten, data sumber aman; rubric perlu dibuat.

## Modul 02 â€” DA-02: Formula Spreadsheet untuk Ringkasan
- **Career Path:** Data Analyst. **Skill:** Spreadsheet (12). **Tujuan:** menggunakan formula dan referensi sel. **Learning outcome:** menghasilkan total, rata-rata, hitungan dan ringkasan terkontrol.
- **Level/durasi:** Beginner / 2.5 jam. **Prerequisite:** DA-01.
- **Materi:** formula dan relative/absolute references; SUM/AVERAGE/COUNT; fungsi bersyarat dasar; audit formula.
- **Latihan:** hitung penjualan per kategori. **Quiz:** interpretasi formula dan diagnosis referensi.
- **Project:** tidak terpisah. **Completion criteria:** hasil cocok kontrol manual dan formula dapat ditelusuri.

## Modul 03 â€” DA-03: Pembersihan Data Tabular
- **Career Path:** Data Analyst. **Skill:** Spreadsheet (12), Data cleaning & storytelling (16). **Tujuan:** menemukan missing values, duplikasi, dan label/format inkonsisten. **Learning outcome:** menghasilkan salinan bersih beserta cleaning log.
- **Level/durasi:** Beginner / 3 jam. **Prerequisite:** DA-01.
- **Materi:** profil data; duplikat; missing values; normalisasi label/tanggal; data dictionary mini.
- **Latihan:** bersihkan data transaksi latihan. **Quiz:** pilih penanganan aman untuk anomali.
- **Project:** cleaning log. **Completion criteria:** perubahan dijelaskan, duplikat ditinjau, sumber tetap tersedia.

## Modul 04 â€” DA-04: Membaca Tabel Relasional dan SQL
- **Career Path:** Data Analyst. **Skill:** SQL (13). **Tujuan:** memahami tabel, kolom, dan key. **Learning outcome:** mengambil subset baris dan kolom dengan SELECT.
- **Level/durasi:** Beginner / 3 jam. **Prerequisite:** DA-01 (usulan).
- **Materi:** relasi tabel; primary/foreign key konseptual; SELECT; alias; LIMIT.
- **Latihan:** ambil subset kolom pelanggan/transaksi. **Quiz:** prediksi output SELECT.
- **Project:** query pack kecil. **Completion criteria:** kolom/jumlah baris sesuai spesifikasi latihan.

## Modul 05 â€” DA-05: Filter, Urutkan, dan Agregasi SQL
- **Career Path:** Data Analyst. **Skill:** SQL (13). **Tujuan:** menyaring data dan merangkum kelompok. **Learning outcome:** menggunakan WHERE, ORDER BY, GROUP BY dan fungsi agregat untuk menghasilkan ringkasan.
- **Level/durasi:** Beginner / 3 jam. **Prerequisite:** DA-04.
- **Materi:** operator kondisi; NULL; ordering; COUNT/SUM/AVG; GROUP BY/HAVING.
- **Latihan:** ringkas transaksi per periode dan kategori. **Quiz:** review query dan agregasi.
- **Project:** query pack. **Completion criteria:** query menjawab pertanyaan dan hasil terverifikasi pada sampel.

## Modul 06 â€” DA-06: Menggabungkan Tabel Tanpa Menggandakan Hitungan
- **Career Path:** Data Analyst. **Skill:** SQL (13), Statistik dasar (14). **Tujuan:** memahami hubungan tabel dan cardinality. **Learning outcome:** menggunakan JOIN dan memeriksa fan-out hasilnya.
- **Level/durasi:** Intermediate / 3.5 jam. **Prerequisite:** DA-04, DA-05.
- **Materi:** keys; INNER/LEFT JOIN; one-to-many; duplicate rows; row-count validation.
- **Latihan:** gabungkan transaksi dan produk; bandingkan agregat. **Quiz:** pilih join/diagnosis fan-out.
- **Project:** query join dengan asumsi cardinality. **Completion criteria:** hasil benar dan perubahan cardinality diterangkan.

## Modul 07 â€” DA-07: Statistik Deskriptif untuk Menjawab Pertanyaan
- **Career Path:** Data Analyst. **Skill:** Statistik dasar (14). **Tujuan:** memahami ukuran statistik deskriptif. **Learning outcome:** menghitung dan menjelaskan mean, median, rentang dan kuartil sederhana.
- **Level/durasi:** Beginner / 3 jam. **Prerequisite:** DA-02.
- **Materi:** populasi/sampel; mean/median; sebaran; outlier dan batas ringkasan.
- **Latihan:** bandingkan mean/median pada data dengan outlier. **Quiz:** interpretasi metrik.
- **Project:** memo distribusi satu variabel. **Completion criteria:** perhitungan akurat dan klaim tidak melampaui bukti.

## Modul 08 â€” DA-08: Variasi, Perbandingan, dan Ketidakpastian
- **Career Path:** Data Analyst. **Skill:** Statistik dasar (14), Data cleaning & storytelling (16). **Tujuan:** membandingkan kelompok secara kontekstual. **Learning outcome:** membedakan korelasi dari sebab-akibat yang belum terbukti.
- **Level/durasi:** Intermediate / 3 jam. **Prerequisite:** DA-07.
- **Materi:** proporsi; perubahan absolut/relatif; variasi kelompok; sample bias; uncertainty.
- **Latihan:** tinjau klaim tren dua periode. **Quiz:** pilih interpretasi yang didukung data.
- **Project:** catatan insight/batasan. **Completion criteria:** rumus, konteks, keterbatasan dinyatakan.

## Modul 09 â€” DA-09: Menyusun Analisis dari Pertanyaan Bisnis
- **Career Path:** Data Analyst. **Skill:** Statistik dasar (14), Data cleaning & storytelling (16), SQL (13). **Tujuan:** menerjemahkan pertanyaan menjadi rencana analisis. **Learning outcome:** membuat analysis plan dengan unit, periode, definisi metrik dan data checks.
- **Level/durasi:** Intermediate / 3 jam. **Prerequisite:** DA-05, DA-07.
- **Materi:** pertanyaan; metric definition; grain; periode; asumsi/data limitations.
- **Latihan:** brief untuk perubahan performa penjualan. **Quiz:** identifikasi metrik tidak selaras.
- **Project:** brief plus query/workbook pendukung. **Completion criteria:** analisis dapat direplikasi dan metrik didefinisikan.

## Modul 10 â€” DA-10: Memilih Visualisasi yang Tepat
- **Career Path:** Data Analyst. **Skill:** Visualisasi data (15). **Tujuan:** memahami pemilihan bentuk visual. **Learning outcome:** memilih visual untuk perbandingan, tren, distribusi atau komposisi tanpa membuat chart menyesatkan.
- **Level/durasi:** Beginner / 2.5 jam. **Prerequisite:** DA-07.
- **Materi:** tipe chart; sumbu/skala; label; warna; aksesibilitas visual dasar.
- **Latihan:** ubah tabel tren menjadi chart beranotasi. **Quiz:** cocokkan pertanyaan dengan visual.
- **Project:** satu lembar visual dan alasan pemilihan. **Completion criteria:** visual menjawab pertanyaan, label lengkap, skala wajar.

## Modul 11 â€” DA-11: Dashboard Interaktif Dasar
- **Career Path:** Data Analyst. **Skill:** Visualisasi data (15), Spreadsheet (12). **Tujuan:** menyusun ringkasan visual untuk kebutuhan pengguna. **Learning outcome:** membuat dashboard ringkas dengan filter yang konsisten.
- **Level/durasi:** Intermediate / 4 jam. **Prerequisite:** DA-02, DA-10.
- **Materi:** layout; KPI; filter; period consistency; tool pilihan masih OPEN DECISION.
- **Latihan:** dashboard data penjualan bersih. **Quiz:** audit filter dan metrik.
- **Project:** dashboard mini. **Completion criteria:** filter bekerja dan visual menjawab brief.

## Modul 12 â€” DA-12: Membaca Pola dan Menyampaikan Insight
- **Career Path:** Data Analyst. **Skill:** Visualisasi data (15), Data cleaning & storytelling (16). **Tujuan:** mengomunikasikan temuan berbasis data. **Learning outcome:** menyampaikan temuan, konteks dan keterbatasan secara ringkas.
- **Level/durasi:** Intermediate / 3 jam. **Prerequisite:** DA-08, DA-09, DA-10.
- **Materi:** evidence vs interpretation; annotation; rekomendasi; uncertainty.
- **Latihan:** ringkasan eksekutif dashboard DA-11. **Quiz:** klaim dan bukti visual.
- **Project:** presentasi satu pertanyaan analisis. **Completion criteria:** setiap klaim terhubung ke data dan limitasi disebut.

## Modul 13 â€” DA-13: Alur Data dari Ekstraksi sampai Validasi
- **Career Path:** Data Analyst. **Skill:** Data cleaning & storytelling (16), SQL (13), Spreadsheet (12). **Tujuan:** menjaga keterlacakan proses analisis. **Learning outcome:** membuat alur ekstraksi/pembersihan/validasi yang dapat diulang dan dicatat.
- **Level/durasi:** Advanced / 4 jam. **Prerequisite:** DA-03, DA-05, DA-06.
- **Materi:** ekstraksi; transformasi; validasi; data dictionary; reproducibility log.
- **Latihan:** query ke tabel analisis disertai checks. **Quiz:** temukan langkah yang memutus lineage.
- **Project:** pipeline manual terdokumentasi. **Completion criteria:** reviewer dapat mengulang dan memperoleh ringkasan sama.

## Modul 14 â€” DA-14: Dashboard untuk Pengambilan Keputusan
- **Career Path:** Data Analyst. **Skill:** Visualisasi data (15), Statistik dasar (14), Data cleaning & storytelling (16). **Tujuan:** menyelaraskan dashboard dengan kebutuhan keputusan. **Learning outcome:** memprioritaskan visual dan insight sesuai audiens.
- **Level/durasi:** Advanced / 4 jam. **Prerequisite:** DA-09, DA-11, DA-12.
- **Materi:** audiens; hierarchy; indikator; konteks perbandingan; review dashboard.
- **Latihan:** revisi dashboard untuk keputusan utama. **Quiz:** review skenario/batasan data.
- **Project:** dashboard revisi dan decision note. **Completion criteria:** pengguna uji menemukan jawaban dan asumsi dinyatakan.

## Modul 15 â€” DA-15: Proyek Analisis Data Terpadu
- **Career Path:** Data Analyst. **Skill:** seluruh skill path (12â€“16). **Tujuan:** mengintegrasikan skill dalam kasus analisis. **Learning outcome:** menyelesaikan analisis end-to-end pada dataset yang aman/berlisensi.
- **Level/durasi:** Advanced / 6 jam. **Prerequisite:** DA-03, DA-06, DA-09, DA-12, DA-13.
- **Materi:** project brief; quality checklist; query/workbook; visual review; presentation.
- **Latihan:** checkpoint review brief dan metrik. **Quiz:** review kualitas analisis; passing rule OPEN DECISION.
- **Project:** laporan lengkap dengan data bersih, query/workbook dan visual. **Completion criteria:** artefak tersedia, dapat direplikasi, feedback ditangani (review requirement belum diputuskan).

## Modul 16 â€” DA-16: Capstone dan Presentasi Rekomendasi
- **Career Path:** Data Analyst. **Skill:** seluruh skill path (12â€“16). **Tujuan:** mempertahankan hasil kerja analisis. **Learning outcome:** menjelaskan keputusan, bukti dan rekomendasi di depan audiens.
- **Level/durasi:** Advanced / 6 jam. **Prerequisite:** DA-15.
- **Materi:** final report; reproducibility; presentasi; review dan revisi.
- **Latihan:** presentasi serta tanya jawab. **Quiz/evaluasi:** rubrik presentasi, mekanisme OPEN DECISION.
- **Project:** capstone final. **Completion criteria:** artefak/rubric yang disetujui terpenuhi; syarat path/sertifikat OPEN DECISION.



