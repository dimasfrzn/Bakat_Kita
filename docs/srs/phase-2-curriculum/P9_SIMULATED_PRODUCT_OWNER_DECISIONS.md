# P9 Simulated Product Owner Decisions

## Tujuan dan status dokumen

Dokumen ini merekam asumsi kebijakan untuk rekonsiliasi KPI-05/P9 pada proyek perlombaan BakatKita. Isinya menjadi acuan simulasi untuk technical design dan bukan bukti bahwa fitur atau data pendukung sudah tersedia.

- **Status:** Simulated Product Owner Decisions; dapat ditinjau kembali.
- **P9:** kebijakan simulasi telah ditetapkan; technical validation dan implementasi masih OPEN.
- **PRD:** tetap `0.2.2-draft`, belum disetujui.
- **Persetujuan eksternal:** tidak ada Owner eksternal yang ditetapkan atau memberi persetujuan.
- **Batas:** dokumentasi saja; keputusan ini tidak mengizinkan perubahan schema, API, source code, konfigurasi, atau implementasi.
- **Sumber keputusan:** task simulasi P9; Decision Log K-01–K-42 tetap menjadi sumber otoritatif bagi keputusan final yang ada.

Keputusan ini adalah `Assumed Product Policy for Competition Project`. Jangan menyebutnya sebagai persetujuan Owner eksternal atau fakta operasional yang telah terbukti.

## Ringkasan keputusan

| Keputusan | Pilihan | Ringkasan | Status |
|---|---|---|---|
| Tujuan KPI-05 | C | End-to-end TAT dan metrik pendukung; process KPI | Asumsi ditetapkan; technical validation OPEN |
| Populasi TAT | C | Completed TAT dan backlog terpisah | Asumsi ditetapkan; technical validation OPEN |
| Timestamp akhir TAT | B | Timestamp FINAL pertama yang valid | Asumsi ditetapkan; sumber timestamp TO BE VERIFIED |
| Kalender TAT | B | Kalender waktu operasional Asia/Jakarta, 420 menit/hari | Asumsi ditetapkan; bukan kalender operasional nyata |
| Agregasi TAT | C | Median utama, rata-rata pelengkap, jumlah observasi | Asumsi ditetapkan; implementasi OPEN |
| Cohort TAT | C | Completion cohort dan submission cohort | Asumsi ditetapkan; event/data OPEN |
| Target KPI-05 | B | Baseline dahulu, tanpa target numerik saat ini | Asumsi perencanaan; bukan target resmi |
| Unit backlog | C | Submission backlog dan project follow-up backlog terpisah | Asumsi ditetapkan; unit laporan perlu desain |
| Kategori backlog | A | Tiga kategori backlog yang eksklusif | Asumsi ditetapkan; status exception perlu penanganan desain |
| Snapshot backlog | C | Snapshot bulanan tersimpan dan koreksi berversi | Asumsi ditetapkan; storage NOT AVAILABLE pada bukti audit |
| Age band backlog | A | Empat age band hari operasional | Asumsi ditetapkan; bergantung kalender P9 |
| Queue dan execution metrics | A | Queue Time dan Review Execution Duration terpisah | Asumsi ditetapkan; atribusi per mentor tetap OPEN |
| Kebutuhan data | A | Semua kebutuhan data dianalisis di technical design | Asumsi ditetapkan; belum berarti data tersedia |
| Tahap technical design | A | Technical design dapat berlanjut setelah rekonsiliasi dokumen | Asumsi ditetapkan; bukan izin implementasi |

## Keputusan terperinci

### P9-D01 — Tujuan KPI-05

- **Pilihan:** C — End-to-end TAT dan metrik pendukung.
- **Keputusan:** KPI-05 mengukur waktu penyelesaian proses submission secara menyeluruh. Metrik pendukung membantu melihat bagian proses yang menyebabkan keterlambatan, termasuk antrean mentor dan durasi proses review. TAT adalah process KPI, bukan ukuran tunggal performa individu mentor.
- **Alasan:** TAT menyatakan hasil keseluruhan alur; metrik tahap membantu mendiagnosis hambatan tanpa mencampur outcome proses dengan penilaian individu.
- **Dampak KPI:** KPI utama adalah TAT; Queue Time dan Review Execution Duration dilaporkan terpisah sebagai metrik proses.
- **Dependensi:** P9-D02–D06, D08–D13; K-23 dan K-24.
- **Technical validation:** Sumber dan semantik waktu tiap tahap, serta kemungkinan rekonstruksi proses, harus diverifikasi.
- **Status:** Asumsi simulasi ditetapkan; validasi teknis OPEN.

### P9-D02 — Populasi TAT

- **Pilihan:** C — Completed TAT dan backlog dilaporkan terpisah.
- **Keputusan:** Completed TAT hanya menghitung submission yang mempunyai keputusan FINAL valid. Submission tanpa FINAL tidak masuk perhitungan completed TAT dan tetap terlihat pada laporan backlog. Jangan memberi nilai TAT final kepada submission yang belum selesai.
- **Alasan:** Nilai durasi yang belum memiliki titik akhir akan menyesatkan agregat completed.
- **Dampak KPI:** Populasi TAT memiliki completion event; item belum selesai disajikan melalui backlog yang unit dan kategorinya dibedakan.
- **Dependensi:** P9-D03, D06, D08–D10; lifecycle K-23.
- **Technical validation:** Verifikasi identifikasi FINAL valid dan snapshot populasi pada waktu laporan.
- **Status:** Asumsi simulasi ditetapkan; validasi teknis OPEN.

### P9-D03 — Timestamp akhir TAT

- **Pilihan:** B — Timestamp keputusan FINAL pertama yang valid.
- **Keputusan:** `TAT = timestamp keputusan FINAL pertama yang valid - submissions.submitted_at`. Timestamp akhir harus mewakili kejadian FINAL pertama yang valid. `reviews.reviewed_at` hanya boleh digunakan bila semantik dan keandalannya diverifikasi. Jika sumber yang ada tidak memenuhi kebutuhan, technical design mencatat kebutuhan timestamp/event khusus. Jangan mengarang kolom seperti `finalized_at` atau `review_started_at`. Timestamp FINAL pertama tidak ditimpa koreksi berikutnya; koreksi tetap mengikuti P3.
- **Alasan:** TAT perlu endpoint yang konsisten untuk completed submission dan tidak berubah diam-diam akibat koreksi belakangan.
- **Dampak KPI:** Menetapkan titik akhir konseptual, tetapi bukan nama kolom atau sumber aktual.
- **Dependensi:** K-23; P3; P9-D02, D06, D13.
- **Technical validation:** Stage 5 menemukan `reviews.reviewed_at`, tetapi tidak membuktikan bahwa itu timestamp FINAL pertama. Semantik event dan histori wajib diverifikasi.
- **Status:** Asumsi simulasi ditetapkan; sumber timestamp TO BE VERIFIED.

### P9-D04 — Kalender TAT

- **Pilihan:** B — Kalender waktu operasional.
- **Keputusan:** Asumsi kalender awal: zona waktu `Asia/Jakarta`; Senin–Jumat; jam pagi 09.00–12.00 WIB; istirahat 12.00–13.00; jam siang 13.00–17.00 WIB; 7 jam/420 menit kerja efektif per hari; satuan hitung menit operasional dan satuan laporan jam operasional serta ekuivalen hari operasional. Sabtu/Minggu tidak dihitung. Hari libur dikecualikan bila ditandai non-operasional di kalender yang berlaku. Kiriman di luar jam operasional mulai dihitung pada periode operasional berikutnya. Kalender historis harus dapat diidentifikasi versinya.
- **Alasan:** Kalender dan jam operasional yang eksplisit membuat formula dapat direproduksi dan interpretasi durasi seragam.
- **Dampak KPI:** Periode non-operasional tidak menambah menit TAT; kalender yang dipakai harus tercatat bersama hasil historis.
- **Dependensi:** P9-D03, D05–D07, D10–D11, D13; K-26 untuk konvensi timestamp.
- **Technical validation:** Belum ditemukan kalender/jam operasional berversi. Ini asumsi proyek perlombaan, bukan kalender nyata suatu organisasi.
- **Batas K-25/K-26:** Kalender TAT tidak mengubah SLA K-25: Senin–Jumat WIB tanpa kalender libur, tanggal pengiriman tidak dihitung, N=5 masih provisional, berhenti ketika `IN_REVIEW`, dibaca dinamis tanpa scheduler. K-26 tetap mengatur timestamp UTC dan konversi WIB.
- **Status:** Asumsi simulasi ditetapkan; kalender operasional nyata NOT VERIFIED.

### P9-D05 — Agregasi TAT

- **Pilihan:** C — Median dan rata-rata bulanan.
- **Keputusan:** Median adalah indikator utama; rata-rata indikator pelengkap. Jumlah observasi (`n`) wajib ditampilkan. Median dan rata-rata menggunakan populasi observasi yang sama. Jika `n=0`, tampilkan tidak tersedia, bukan nol. Agregasi tidak menetapkan target numerik.
- **Alasan:** Menampilkan median dan mean memberi ringkasan pusat yang saling melengkapi, sementara `n` memberi konteks ukuran sampel.
- **Dampak KPI:** Periode pelaporan bulanan; kedua statistik dan `n` harus dapat ditelusuri ke populasi completed yang sama.
- **Dependensi:** P9-D02, D04, D06–D07.
- **Technical validation:** Definisi bulan dan zona waktu pelaporan harus mengikuti kalender/version laporan yang dipakai.
- **Status:** Asumsi simulasi ditetapkan; agregasi aktual OPEN.

### P9-D06 — Cohort TAT

- **Pilihan:** C — Completion cohort dan submission cohort.
- **Keputusan:** Completion cohort dikelompokkan menurut bulan keputusan FINAL pertama yang valid dan mengukur TAT submission yang selesai pada periode tersebut. Submission cohort dikelompokkan menurut bulan `submitted_at` dan menunjukkan perkembangan submission dari periode tersebut; submission belum selesai tetap outstanding. Kedua cohort harus diberi label dan definisi berbeda.
- **Alasan:** Cohort penyelesaian menjelaskan throughput pada periode akhir, sementara cohort pengiriman menunjukkan perjalanan submission asal; keduanya menjawab pertanyaan berbeda.
- **Dampak KPI:** Outstanding tetap terlihat di submission cohort tetapi tidak diberi TAT selesai.
- **Dependensi:** P9-D02, D03, D05, D10; K-23.
- **Technical validation:** Timestamp FINAL dan `submitted_at` harus valid; aturan snapshot dan cutoff bulanan perlu dirancang.
- **Status:** Asumsi simulasi ditetapkan; data/event OPEN.

### P9-D07 — Target KPI-05

- **Pilihan:** B — Baseline dahulu.
- **Keputusan:** Tidak menetapkan target numerik saat ini. Evaluasi baseline awal disarankan setelah minimal 3 bulan observasi atau 30 completed submissions, mana yang lebih lambat. Jika belum cukup, periode dapat diperpanjang sampai 6 bulan. Jika jumlah observasi masih rendah, metrik disajikan deskriptif tanpa klaim target tervalidasi. Angka-angka tersebut adalah asumsi perencanaan proyek, bukan target resmi atau jaminan kecukupan statistik.
- **Alasan:** Target sebaiknya menunggu data terukur dan dapat direproduksi.
- **Dampak KPI:** Tidak ada ambang lulus/gagal KPI TAT saat ini; `n` dan konteks baseline harus tampak.
- **Dependensi:** P9-D02, D04–D06; validitas data P9-D13.
- **Technical validation:** Tidak ada baseline transaksi untuk menguji distribusi; Stage 5 melaporkan tabel e-learning yang diperiksa kosong.
- **Status:** Asumsi perencanaan ditetapkan; target KPI belum ditetapkan.

### P9-D08 — Unit backlog

- **Pilihan:** C — Dua perspektif backlog.
- **Keputusan:** Pisahkan submission backlog (submission belum mencapai FINAL) dari project follow-up backlog (pekerjaan menunggu tindakan peserta setelah FINAL `REVISION`). Jangan menyatukan keduanya menjadi satu angka tanpa pemisahan unit dan kategori.
- **Alasan:** Setelah FINAL `REVISION`, K-23 membuat submission menjadi `REVIEWED` dan project `REVISION_REQUESTED`; tindak lanjut peserta bukan submission lama yang belum memiliki FINAL.
- **Dampak KPI:** Laporan backlog menamai unit perhitungan untuk setiap perspektif.
- **Dependensi:** K-23; P9-D02, D09–D11.
- **Technical validation:** Perlu pemetaan status project/submission dan event FINAL REVISION yang valid.
- **Status:** Asumsi simulasi ditetapkan; desain unit laporan OPEN.

### P9-D09 — Kategori backlog

- **Pilihan:** A — Pertahankan tiga kategori utama.
- **Keputusan:** (1) `UNASSIGNED_QUEUE`: submission berstatus `SUBMITTED` tanpa mentor efektif. (2) `WAITING_FOR_MENTOR`: submission `SUBMITTED` memiliki mentor efektif dan review belum dimulai. (3) `PENDING_PARTICIPANT_ACTION`: project berstatus `REVISION_REQUESTED`, menunggu tindakan/submission peserta setelah FINAL `REVISION`. Satu item hanya masuk satu kategori pada snapshot. `IN_REVIEW` bukan waiting queue. Reassignment ketika `IN_REVIEW` mengikuti K-24. Jangan ubah status untuk memindahkan kategori. Kondisi yang tidak terpetakan menjadi exception/status operasional terpisah.
- **Alasan:** Kategori merepresentasikan pihak yang memiliki tindakan berikutnya dan menghindari klasifikasi status yang keliru.
- **Dampak KPI:** Item submission dan project follow-up tetap memiliki unit yang berbeda; kategori saling eksklusif per item/snapshot.
- **Dependensi:** K-23, K-24; P9-D08, D10–D11.
- **Technical validation:** Assignment efektif dan semua status pada snapshot perlu dapat direkonstruksi.
- **Status:** Asumsi simulasi ditetapkan; pemetaan exception OPEN.

### P9-D10 — Snapshot backlog

- **Pilihan:** C — Snapshot tersimpan dan koreksi berversi.
- **Keputusan:** Snapshot dibuat akhir bulan pukul 23.59 WIB dan harus dapat direproduksi. Snapshot historis tidak ditimpa diam-diam; koreksi menjadi revisi baru dengan alasan, waktu perubahan, pelaku jika tersedia, serta jejak audit. Catat informasi sumber data dan versi kalender.
- **Alasan:** Snapshot yang tersimpan dan berversi memungkinkan hasil historis dijelaskan ketika sumber berubah.
- **Dampak KPI:** Nilai backlog historis memiliki waktu snapshot dan versi/revisi yang jelas.
- **Dependensi:** P9-D04, D06, D08–D09, D13; P3 hanya bila koreksi FINAL memengaruhi sumber event.
- **Technical validation:** Audit Stage 5 tidak menemukan penyimpanan snapshot atau mekanisme revisi; desain data dan audit trail diperlukan.
- **Status:** Asumsi simulasi ditetapkan; mekanisme NOT AVAILABLE pada sumber audit.

### P9-D11 — Backlog age band

- **Pilihan:** A — Empat rentang usia.
- **Keputusan:** 0–5, 6–10, 11–15, dan >15 hari operasional. Usia dihitung dengan kalender P9; satu hari sama dengan 420 menit operasional. Awal submission backlog ialah `submitted_at`; awal project follow-up setelah FINAL `REVISION` ialah timestamp kejadian FINAL `REVISION` yang valid. Bila timestamp tidak tersedia/valid, tandai data gap. Age band adalah klasifikasi analitis, bukan SLA, target performa, atau aturan eskalasi.
- **Alasan:** Rentang berjenjang memberi gambaran umur tanpa mengubahnya menjadi kebijakan layanan.
- **Dampak KPI:** Backlog ditampilkan dalam kategori umur terpisah per unit backlog.
- **Dependensi:** P9-D04, D08–D10; K-23; tidak mengubah K-25.
- **Technical validation:** Awal waktu follow-up FINAL REVISION belum dibuktikan; kalender juga belum tersedia.
- **Status:** Asumsi simulasi ditetapkan; input data OPEN.

### P9-D12 — Mentor Queue Time dan Mentor Review Execution Duration

- **Pilihan:** A — Kedua metrik dipertahankan terpisah.
- **Keputusan:** Mentor Queue Time mengukur waktu dari assignment mentor efektif sampai review dimulai. Reassignment sebelum review harus dapat direkonstruksi sebagai interval; saat tidak ada mentor efektif, waktu tidak dibebankan kepada mentor; interval tidak boleh overlap/dihitung ganda. Mentor Review Execution Duration mengukur durasi ketika submission berada pada `IN_REVIEW`, tetapi tidak otomatis berarti waktu kerja aktif mentor. Jangan membebankan seluruh durasi kepada mentor terakhir setelah reassignment.
- **Open issue:** Belum diputuskan bagaimana durasi `IN_REVIEW` dialokasikan kepada mentor saat mentor berganti sementara submission tetap `IN_REVIEW`. Jangan membuat formula atribusi individual tanpa event history dan keputusan kebijakan pendukung.
- **Alasan:** Queue adalah waktu sebelum review; execution adalah durasi status proses review. Keduanya berbeda dari end-to-end TAT.
- **Dampak KPI:** Jika histori tidak memadai, laporkan execution sebagai process-level duration dan jelaskan keterbatasan atribusi.
- **Dependensi:** K-24; P9-D01, D03, D09, D13.
- **Technical validation:** Assignment/reassignment history dan first `IN_REVIEW` belum terbukti dapat direkonstruksi.
- **Status:** Metrik ditetapkan sebagai asumsi; alokasi mentor saat `IN_REVIEW` tetap OPEN.

### P9-D13 — Kebutuhan data

- **Pilihan:** A — Semua kebutuhan dianalisis dalam technical design.
- **Keputusan:** Analisis kebutuhan timestamp FINAL pertama yang valid, timestamp pertama masuk `IN_REVIEW`, effective assignment history, reassignment history, interval status submission, snapshot backlog, versioned operational calendar, audit trail koreksi/revisi snapshot, dan data yang membedakan submission backlog dari project follow-up backlog.
- **Alasan:** Definisi kebijakan belum dapat dioperasionalkan dengan aman tanpa memahami semantik serta ketersediaan sumber.
- **Dampak KPI:** Item yang belum didukung data harus dinyatakan gap; data tidak boleh direkayasa atau diklaim tersedia.
- **Dependensi:** P9-D02–D12; K-23–K-26; P3/P7 sesuai area terkait.
- **Technical validation:** Stage 5 Audit menyatakan tabel transaksi e-learning yang diperiksa memiliki nol baris; timestamp atau histori yang diperlukan sebagian belum tersedia/terverifikasi. Lihat matriks data gap.
- **Status:** Kebutuhan analisis ditetapkan; desain dan validasi teknis OPEN.

### P9-D14 — Tahap technical design

- **Pilihan:** A — Technical design dapat dilanjutkan setelah rekonsiliasi dokumentasi.
- **Keputusan:** Rekonsiliasi dokumen ini menyiapkan dasar technical design saja. P3 tetap OPEN; jangan mengarang kebijakan koreksi FINAL. P7 tetap OPEN; jangan memasukkan reminder/escalation sebagai kebutuhan implementasi P9 tanpa keputusan terpisah. Tandai dependency P3/P7 jika kebutuhan teknis bergantung padanya. Tidak ada izin implementasi dari keputusan simulasi ini.
- **Alasan:** Pemisahan keputusan kebijakan dan persetujuan implementasi menjaga batas ruang lingkup.
- **Dampak KPI:** Technical design boleh menguraikan opsi, data gap dan konsekuensi tanpa mengubah schema/API.
- **Dependensi:** P3, P7 dan keputusan P9-D01–D13.
- **Technical validation:** Memerlukan tahap terpisah yang disetujui; dokumen ini bukan otorisasi perubahan sistem.
- **Status:** Asumsi simulasi ditetapkan; implementasi tetap tidak diizinkan.

## Matriks data gap dari Stage 5 Audit

Klasifikasi berikut berdasarkan `AUDIT_TAHAP_5_REPORT.md`; pemeriksaan ini tidak menjalankan query baru atau implementasi.

| Kebutuhan | Status | Bukti dan batas interpretasi |
|---|---|---|
| `submissions.submitted_at` | VERIFIED (schema) | Kolom `DATETIME` dan indeks SLA ditemukan; data transaksi yang diperiksa kosong. Semantik penyimpanan waktu tetap harus mengikuti K-26. |
| Timestamp FINAL pertama yang valid | NOT VERIFIED / REQUIRES DESIGN | `reviews.reviewed_at` ditemukan, tetapi audit tidak membuktikan bahwa kolom itu merepresentasikan keputusan FINAL pertama dan tidak tertimpa koreksi. |
| `reviews.reviewed_at` sebagai FINAL | NOT VERIFIED | Ada di schema, tetapi kelayakan sebagai event waktu FINAL pertama belum terbukti. |
| Timestamp pertama masuk `IN_REVIEW` | NOT AVAILABLE pada schema yang diaudit | Audit menyatakan tidak ada field eksplisit atau status history submission untuk transisi ini; bila dibutuhkan, perlu desain pencatatan. |
| Effective assignment history | NOT VERIFIED / REQUIRES DESIGN | `assigned_at` dan assignment aktif ditemukan; histori interval efektif dan semua reassignment belum dibuktikan dari schema/service. |
| Reassignment history | NOT VERIFIED / REQUIRES DESIGN | Constraint assignment aktif ditemukan, tetapi jejak interval/perubahan lengkap untuk analitik belum dibuktikan. |
| Interval status submission | NOT AVAILABLE pada bukti audit | Tidak ditemukan status history untuk entity submission yang dapat merekonstruksi interval `IN_REVIEW`. |
| Backlog snapshot historis | NOT AVAILABLE pada sumber yang diperiksa | Tidak ditemukan mekanisme penyimpanan snapshot; kebutuhan baru untuk technical design. |
| Versioned operational calendar | NOT AVAILABLE pada sumber yang diperiksa | Stage 5 tidak menemukan kalender libur/operasional; kalender P9 perlu dirancang dan tidak boleh dianggap kalender organisasi. |
| Audit trail koreksi/revisi snapshot | NOT VERIFIED / REQUIRES DESIGN | Audit trail khusus untuk koreksi FINAL dan revisi snapshot tidak dibuktikan; jangan menyimpulkan tidak ada semua audit log generik. |
| Data transaksi untuk baseline | NOT AVAILABLE pada database development yang diaudit | Tabel e-learning yang diperiksa berisi nol baris; baseline KPI aktual belum dapat dihitung dari data tersebut. |

## Dependensi, batas, dan open issues

- **K-23:** lifecycle submission/review dan transaksi tetap berlaku. FINAL `REVISION` menutup submission sebagai `REVIEWED`, project menjadi `REVISION_REQUESTED`, dan submission berikutnya merupakan siklus baru; progres belajar tidak di-reset.
- **K-24:** reassignment tidak mengubah status; Admin bukan penilai; review DRAFT lama menjadi `SUPERSEDED`; FINAL tidak otomatis superseded. Assignment history diperlukan untuk analitik.
- **K-25:** SLA tetap aturan Senin–Jumat WIB tanpa kalender libur, tanggal kirim dikecualikan, overdue pada 00.00 WIB hari kerja N+1, N=5 provisional, berhenti di `IN_REVIEW`, dihitung saat read tanpa scheduler; `due_at` bukan sumber SLA.
- **K-26:** timestamp baru mengikuti UTC eksplisit, pembacaan `DATETIME` UTC eksplisit dan response API dengan zona jelas; timezone global pool/driver tidak diubah. Kalender TAT P9 tidak mengubah ini.
- **P3:** tetap OPEN untuk reopen/replace/correction FINAL; keputusan P9 tidak menetapkan aturan baru.
- **P7:** tetap OPEN untuk reminder/escalation; tidak ada reminder, channel, scheduler, atau escalation baru dalam P9.
- **Open issue P9-D12:** alokasi durasi `IN_REVIEW` kepada mentor saat pergantian mentor belum diputuskan.
- **Technical validation:** sumber timestamp FINAL, event first `IN_REVIEW`, assignment/reassignment history, interval status, snapshot, kalender, audit trail dan data baseline masih harus diverifikasi/didesain.
- **Status P9:** SIMULATED POLICY DEFINED; TECHNICAL VALIDATION PENDING. Bukan CLOSED atau IMPLEMENTED.

## Riwayat perubahan

| Versi | Perubahan |
|---|---|
| 1.0 | Merekam P9-D01–D14 sebagai asumsi kebijakan simulasi proyek perlombaan; membedakannya dari persetujuan Owner eksternal, keputusan final K-01–K-42, fakta schema, dan pekerjaan implementasi. |
