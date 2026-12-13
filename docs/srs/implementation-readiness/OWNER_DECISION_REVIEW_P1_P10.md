# Owner Decision Review — P1–P10

**Status:** Bahan pertimbangan; belum merupakan keputusan Project Owner
**Tanggal:** 22 November 2026
**Cakupan:** Sepuluh keputusan terbuka P1–P10

## Cara membaca

Opsi dan rekomendasi adalah analisis, bukan kebijakan aktif. Hanya Project Owner yang dapat menyetujui keputusan. K-01–K-42 tetap menjadi batas desain; konflik terhadap keputusan K disebutkan, bukan dianggap terselesaikan. Status readiness dan klasifikasi blocker tidak berubah.

### Sumber yang diperiksa
- docs/srs/phase-2-curriculum/DECISION_LOG.md — K-01–K-42, terutama K-11, K-15, K-17–K-26, K-35–K-42.
- docs/srs/implementation-readiness/IMPLEMENTATION_READINESS_AUDIT_REPORT.md — readiness, temuan database/API/arsitektur, blocker, dependency, roadmap.
- PRD.md — §1.2/§1.4, §3 KPI, FR-LRN-005/007/013, FR-MEN-001/003/006/009/011/012, FR-ADM-007, §14, §16.7, §17, §18, §19.4.
- docs/srs/phase-2-curriculum/AUDIT_TAHAP_5_REPORT.md — audit schema read-only, constraint, data aktual, dan ketiadaan service/API.
- docs/srs/phase-2-curriculum/STAGE_15_5_PRD_INTEGRATION_REPORT.md — rekonsiliasi P1–P10.
- docs/srs/phase-2-curriculum/PHASE_2_3_REMAINING_DESIGN_REVIEW.md dan PHASE_2_OPEN_DECISIONS.md — usulan/pertanyaan historis, bukan keputusan final.

### Batas bukti
Stage 5 Audit menyatakan schema MySQL 8.4.3 sesuai contract, dengan 53 tabel domain, 90 FK, 64 UNIQUE, dan 12 CHECK. Tabel e-learning yang diaudit memiliki nol baris. Audit readiness tidak menemukan service/API untuk alur lesson/quiz/project/review, completion, certificate, admin, dan notification terkait. Constraint schema bukan bukti perilaku runtime; dampak API di bawah adalah kebutuhan yang diperkirakan jika opsi dipilih.

---

## P1 — Module 05 completion dan Final Project approval

### A. Identitas Keputusan
- **ID/nama:** P1 — Apakah Final Project APPROVED menjadi syarat Module 05 COMPLETED atau hanya Program completion?
- **Status:** OPEN.
- **Referensi:** PRD §9.3 FR-LRN-007, §16.7 P1; Decision Log K-15/K-18/K-35/K-40; readiness report §5, §12–14; Stage 5 Audit §1/§6.

### B. Permasalahan
K-15 menyebut persetujuan Final Project sebagai syarat Module 05 hanya jika Owner menetapkannya. K-40 mewajibkan Final Project APPROVED untuk Program completion. Belum jelas apakah persetujuan project juga menahan status Module 05, sehingga status roadmap/module dan waktu penyelesaian belum dapat ditetapkan.

### C. Kondisi Saat Ini
- **Fakta:** Module selesai server-side setelah seluruh required lesson/evaluasi wajib, dengan update lesson/module atomik (K-15). Final Project berada pada Module 05 (K-18). Gate A submission memeriksa akses dan prasyarat learning Module 05, bukan status project (K-35). Program completion K-40 mensyaratkan required learning Module 01–05 dan Final Project APPROVED; approval saja tidak cukup.
- **Belum ditetapkan:** Apakah project approval juga syarat Module 05. Relasi Program completion/enrollment/certificate adalah P5.
- **Asumsi untuk konfirmasi:** P1 tidak mengubah Gate A K-35 atau menyelesaikan P5.

### D. Opsi Keputusan

#### Opsi A — Approval wajib untuk Module 05 COMPLETED
Module 05 selesai setelah lesson/evaluation wajib dan project APPROVED.
- **Deskripsi/kelebihan:** Module 05 mewakili seluruh aktivitas capstone.
- **Kekurangan:** Module tertahan oleh antrean mentor/revisi.
- **Pengalaman pengguna:** Roadmap terakhir menunggu review.
- **Proses bisnis:** Review menjadi bagian completion module.
- **Database/API:** Evaluator menghitung ulang Module setelah verdict; transaksi review/completion selaras K-15/K-23. Service belum ditemukan.
- **Pengujian/operasional:** Uji revision, re-submit, approval, concurrency, dan status menunggu.

#### Opsi B — Approval hanya syarat Program completion
Module 05 selesai setelah learning wajib; Program tetap belum selesai sampai Final Project APPROVED.
- **Deskripsi/kelebihan:** Memisahkan learning progress dari review.
- **Kekurangan:** Semua module dapat complete sementara Program menunggu project.
- **Pengalaman pengguna:** Perlu label yang membedakan module selesai dari Program selesai.
- **Proses bisnis:** Gate B menggabungkan learning dan project.
- **Database/API:** Module evaluator tidak menunggu project; Program evaluator memeriksa K-40; review memicu pemeriksaan Gate B.
- **Pengujian/operasional:** Uji module-complete/project-pending dan completion setelah approval.

### E. Risiko Jika Ditunda
Completion Module 05 dan status roadmap memerlukan asumsi; P5 juga memerlukan input ini. Completion Module 01–04 dapat dirancang dengan batas jelas, tetapi Module 05 tetap blocker.

### F. Rekomendasi Analisis
Opsi B memisahkan learning dari review, sementara Gate B K-40 mempertahankan project sebagai syarat Program. Opsi A masuk akal bila project review dimaksudkan menjadi bagian module. Bahas bersama P5; ini bukan keputusan final.

### G. Konfirmasi Project Owner
- **Opsi yang dipilih:** ____________________
- **Alasan:** ______________________________
- **Catatan:** _____________________________
- **Status:** PENDING / APPROVED / REJECTED

---

## P2 — Project tambahan pada Module 01–04

### A. Identitas Keputusan
- **ID/nama:** P2 — Apakah Module 01–04 memiliki project tambahan?
- **Status:** OPEN.
- **Referensi:** PRD §16.7 P2, §9.7 FR-MEN-001/002, §18 C-05; Decision Log K-15/K-18/K-20/K-35/K-40; readiness report §5/§13–14; dokumen kurikulum Program 01.

### B. Permasalahan
Baseline menetapkan satu Final Project per Program pada Module 05, tetapi tidak memutuskan apakah empat module sebelumnya memiliki project formal. Pilihan memengaruhi konten, completion requirements, submission/review workload, dan roadmap.

### C. Kondisi Saat Ini
- **Fakta:** K-18 menempatkan satu Final Project pada Module 05; K-40 menetapkan satu per Program. K-20 menetapkan submission tanpa batas/tenggat untuk project yang berlaku; K-35 memisahkan Gate A dari lifecycle submission.
- **Belum ditetapkan:** Ada/tidaknya project tambahan dan apakah graded/required.
- **Asumsi:** Project formal berarti memakai lifecycle submission/review; latihan lesson tidak otomatis project.

### D. Opsi Keputusan

#### Opsi A — Hanya Final Project Module 05
- **Deskripsi:** Module 01–04 tidak memiliki project formal tambahan.
- **Kelebihan:** Mengikuti baseline dan mengurangi beban review.
- **Kekurangan:** Bukti praktik formal sebelum capstone lebih sedikit.
- **Pengalaman pengguna:** Tidak ada submission sampai capstone.
- **Proses bisnis:** Beban mentor terpusat di satu project/Program.
- **Database/API:** Tidak perlu project tambahan; tetap perlu lifecycle Final Project.
- **Pengujian/operasional:** Kasus review lebih terbatas.

#### Opsi B — Latihan project non-gating
- **Deskripsi:** Aktivitas praktik tidak menjadi syarat completion dan bukan formal review kecuali diputuskan kemudian.
- **Kelebihan:** Praktik bertahap tanpa mengubah gate completion.
- **Kekurangan:** Harus dibedakan dari project yang dinilai.
- **Pengalaman pengguna:** Peserta dapat berlatih tanpa menunggu reviewer.
- **Proses bisnis:** Feedback mentor belum termasuk kecuali ditentukan.
- **Database/API:** Jika artifact disimpan, perlu kontrak yang tidak menyamakan latihan dengan lifecycle K-20–K-24.
- **Pengujian/operasional:** Pastikan latihan tidak membuka submission atau mengubah completion.

#### Opsi C — Project formal tambahan
- **Deskripsi:** Satu atau lebih Module 01–04 memiliki project formal; tentukan module dan apakah wajib.
- **Kelebihan:** Feedback praktik bisa diberikan bertahap.
- **Kekurangan:** Menambah konten, rubric, review, upload, dan kapasitas mentor.
- **Pengalaman pengguna:** Banyak submission/review sepanjang Program.
- **Proses bisnis:** Perlu aturan penilaian, workload, dan apakah approval menjadi gate.
- **Database/API:** Perlu relasi project-to-module dan kebijakan completion; tidak menggantikan Final Project K-18/K-40.
- **Pengujian/operasional:** Kasus retry, revision, assignment, dan completion bertambah.

### E. Risiko Jika Ditunda
Model/konten project Module 01–04 tidak dapat difinalisasi. Readiness report menyebut P2 non-blocking untuk pilot learning jika project tambahan dikecualikan, tetapi blocker bila project tambahan masuk scope.

### F. Rekomendasi Analisis
Opsi A memberi batas pilot paling jelas. Jika praktik tambahan penting, pertimbangkan B sebelum workflow review. Opsi C sebaiknya dibahas bersama P1/P5 dan kapasitas mentor.

### G. Konfirmasi Project Owner
- **Opsi yang dipilih:** ____________________
- **Module terdampak (bila C):** ____________
- **Alasan/catatan:** _______________________
- **Status:** PENDING / APPROVED / REJECTED

---

## P3 — Admin reopen project APPROVED atau mengganti FINAL review

### A. Identitas Keputusan
- **ID/nama:** P3 — Apakah Admin dapat reopen project APPROVED atau mengganti hasil review FINAL dalam kondisi khusus?
- **Status:** OPEN.
- **Referensi:** PRD §9.7 FR-MEN-011, §16.7 P3, §17 AC-MEN-011/AC-CERT-007.1; Decision Log K-21/K-23/K-24; readiness report §5/§12–14; Stage 5 Audit §2.

### B. Permasalahan
K-21 melarang submission baru setelah APPROVED; K-23 membuat review FINAL terminal dalam alur biasa. K-24 memberi Admin kewenangan reassignment, bukan menilai, dan review FINAL tidak menjadi SUPERSEDED dalam alur tersebut. Belum ada pengecualian untuk koreksi kesalahan/pelanggaran, audit, otorisasi, atau dampak certificate.

### C. Kondisi Saat Ini
- **Fakta:** APPROVED mengunci submission baru (K-21); transisi review/progress ditetapkan K-23; Admin hanya reassign mentor, tidak menilai (K-24). PRD menyatakan reopen belum diputuskan; pencabutan certificate tidak otomatis membuka project.
- **Belum ditetapkan:** Alasan sah, actor/approval, review history, efek ke progress/certificate, dan rollback.
- **Asumsi:** Replace FINAL (koreksi penilaian) dan reopen (submission baru) adalah tindakan berbeda.

### D. Opsi Keputusan

#### Opsi A — Tidak ada reopen atau replace
- **Deskripsi/kelebihan:** FINAL/APPROVED immutable; paling konsisten dengan K-21–K-24.
- **Kekurangan:** Kesalahan material tidak dapat dikoreksi lewat aplikasi.
- **Pengalaman pengguna:** Hasil dianggap final; tidak ada jalur banding produk.
- **Proses bisnis:** Sederhana; kasus khusus perlu eskalasi terpisah.
- **Database/API:** Tidak ada override endpoint; Admin ditolak dari mutasi FINAL/APPROVED.
- **Pengujian/operasional:** Uji batas role dan finality.

#### Opsi B — Replace/correct FINAL review saja
- **Deskripsi:** Koreksi terbatas dengan alasan; review lama dipertahankan. Tidak otomatis mengizinkan submission baru.
- **Kelebihan:** Memperbaiki hasil tanpa membuka ulang submission.
- **Kekurangan:** Mengubah finality K-23/K-24; perlu menetapkan pembuat hasil koreksi, approval, dan state lama.
- **Pengalaman pengguna:** Hasil dapat berubah dan perlu dijelaskan/diberitahukan.
- **Proses bisnis:** Perlu correction procedure dan konflik kepentingan controls.
- **Database/API:** Perlu history/version, actor, reason, transaction, evaluasi ulang completion/certificate; perlu rekonsiliasi K-23/K-24.
- **Pengujian/operasional:** Uji audit trail, otorisasi, idempotensi, verdict, dan certificate.

#### Opsi C — Reopen project untuk submission baru
- **Deskripsi:** Admin membuka project APPROVED secara terbatas, tanpa menghapus riwayat.
- **Kelebihan:** Jalan untuk pengerjaan ulang dengan histori terjaga.
- **Kekurangan:** Berkonflik langsung dengan larangan pasca-APPROVED K-21 dan transisi K-23.
- **Pengalaman pengguna:** Peserta dapat diminta mengerjakan ulang setelah selesai.
- **Proses bisnis:** Perlu kondisi, SLA, reviewer, dan efek completion/certificate.
- **Database/API:** Perlu state transition, active submission guard, audit, rekalkulasi module/program, dan aturan certificate; memerlukan rekonsiliasi K.
- **Pengujian/operasional:** Uji reopen-to-review, race, audit, certificate, dan permissions.

### E. Risiko Jika Ditunda
P3 dapat dikecualikan dari MVP; jika tindakan Admin tersedia tanpa aturan, status dan certificate berisiko tidak terlacak. Audit mengklasifikasikan non-blocking bila reopen dikecualikan.

### F. Rekomendasi Analisis
Opsi A paling konsisten dengan K-21–K-24. Bila perlu, bahas Opsi B terpisah dari C; jangan gabungkan correction dengan reopen.

### G. Konfirmasi Project Owner
- **Opsi yang dipilih:** ____________________
- **Kondisi/otorisasi:** ____________________
- **Alasan/catatan:** _______________________
- **Status:** PENDING / APPROVED / REJECTED

---

## P4 — Akses peserta pada project LOCKED/AVAILABLE

### A. Identitas Keputusan
- **ID/nama:** P4 — Aturan akses/lifecycle peserta untuk status project LOCKED dan AVAILABLE.
- **Status:** OPEN.
- **Referensi:** PRD §9.7 FR-MEN-001/002, §16.7 P4, §17 AC-MEN-001; Decision Log K-18/K-20–K-23/K-35; readiness report §5/§12–14; Stage 5 Audit §2.

### B. Permasalahan
Schema memiliki status LOCKED/AVAILABLE, tetapi status belum diberi semantik akses lengkap. Perlu memisahkan visibilitas brief, kelayakan submission (Gate A), dan submission lifecycle.

### C. Kondisi Saat Ini
- **Fakta:** Brief bisa dilihat saat Module 05 terbuka; Gate A memeriksa hak/enrollment dan required lesson/evaluasi Module 05, bukan project/submission/review state (K-35). Server memvalidasi lifecycle K-20–K-23. Schema memiliki LOCKED/AVAILABLE; data audit nol.
- **Belum ditetapkan:** Apakah status mengatur brief/resource atau hanya submission, kapan status berubah, siapa pemilik transisinya.
- **Asumsi:** Status UI bukan otorisasi; server tetap menerapkan ownership, Gate A, dan lifecycle terpisah.

### D. Opsi Keputusan

#### Opsi A — LOCKED menyembunyikan brief; AVAILABLE membuka brief
- **Kelebihan:** Makna status eksplisit.
- **Kekurangan:** Peserta belum merencanakan project sebelum available.
- **Pengalaman pengguna:** Brief muncul saat tersedia; kegagalan Gate A dijelaskan.
- **Proses bisnis:** Perlu pemilik/pemicu transisi.
- **Database/API:** GET memvalidasi ownership/status/version; POST memvalidasi AVAILABLE, Gate A, K-20–K-23.
- **Pengujian/operasional:** Uji role, enrollment, version, state, prasyarat.

#### Opsi B — Brief terlihat saat Module 05 terbuka; AVAILABLE mengatur submission
- **Kelebihan:** Peserta dapat merencanakan lebih awal; read/write terpisah.
- **Kekurangan:** Brief dapat terlihat sebelum eligible submit.
- **Pengalaman pengguna:** Brief tersedia dengan tombol submit terkontrol.
- **Proses bisnis:** Gate A mengukur kesiapan learning; status mengatur submission.
- **Database/API:** GET mengikat hak/version; POST memeriksa status dan Gate A independen.
- **Pengujian/operasional:** Pastikan read tidak memberi write access.

#### Opsi C — Status diturunkan dari learning prerequisites
- **Kelebihan:** Mengurangi perubahan manual.
- **Kekurangan:** Dapat mencampur status dengan Gate A yang dipisahkan K-35; P1/P10 dapat mengubah pemicu.
- **Pengalaman pengguna:** Status diperbarui otomatis tetapi perlu penjelasan.
- **Proses bisnis:** Evaluator harus konsisten.
- **Database/API:** Perlu sumber status server-side dan rekalkulasi; bukan client-authoritative.
- **Pengujian/operasional:** Uji seluruh kombinasi progress, status, enrollment, race.

### E. Risiko Jika Ditunda
Project entry/access tidak aman untuk dirilis; audit menyebut P4 blocker. Fitur dapat dikecualikan dari scope sementara.

### F. Rekomendasi Analisis
Opsi A/B menjaga pemisahan Gate A dan lifecycle K-35. Pilihan utama adalah kapan brief dibaca. Opsi C memerlukan pemicu yang tidak menyatukan kedua gate.

### G. Konfirmasi Project Owner
- **Opsi yang dipilih:** ____________________
- **Pemicu LOCKED → AVAILABLE:** ___________
- **Alasan/catatan:** _______________________
- **Status:** PENDING / APPROVED / REJECTED

---

## P5 — Program completion, enrollment COMPLETED, dan certificate eligibility

### A. Identitas Keputusan
- **ID/nama:** P5 — Hubungan Program completion, enrollment COMPLETED, dan kelayakan/penerbitan sertifikat.
- **Status:** OPEN.
- **Referensi:** PRD §9.3 FR-LRN-013, §9.9 FR-CERT-001, §16.7 P5, §17 AC-LRN-013/AC-CERT-001; Decision Log K-06/K-09/K-15/K-30/K-33/K-40; readiness report §5/§12–14.

### B. Permasalahan
Gate B Program completion, enrollment status, certificate eligibility, dan issuance adalah state berbeda. PRD melarang menyamakan otomatis tetapi belum menetapkan mapping/transisi. Tanpa itu, server tidak dapat aman menutup enrollment atau mengeluarkan sertifikat.

### C. Kondisi Saat Ini
- **Fakta:** K-40 memerlukan seluruh required lesson/evaluasi Module 01–05, Final Project APPROVED, dan prasyarat Program yang disepakati. Enrollment ARCHIVED final (K-09). PRD FR-LRN-013/CERT-001 membiarkan hubungan terbuka. Audit tidak menemukan completion service/Program model atau certificate API.
- **Belum ditetapkan:** Apakah Program completion menutup enrollment; certificate eligibility tambahan; waktu/actor issuance; retry jika gagal.
- **Asumsi:** P5 tidak mengubah Gate B K-40.

### D. Opsi Keputusan

#### Opsi A — Gate B menandai enrollment COMPLETED; certificate eligibility terpisah
- **Kelebihan:** Satu transisi jelas untuk menutup learning.
- **Kekurangan:** Sertifikat dapat tertunda setelah enrollment selesai.
- **Pengalaman pengguna:** Belajar selesai, certificate pending.
- **Proses bisnis:** Completion dan issuance terpisah.
- **Database/API:** Gate evaluator, transisi idempoten, eligibility/issuance dan retry; service belum ditemukan.
- **Pengujian/operasional:** Uji gate, issue failure, retry, duplicate, archive/re-enroll.

#### Opsi B — Tiga state berbeda dengan mapping eksplisit
- **Kelebihan:** Tidak mengasumsikan state setara; mendukung syarat administratif bila ada.
- **Kekurangan:** Lebih banyak kombinasi dan istilah.
- **Pengalaman pengguna:** UI menjelaskan program complete, enrollment, certificate eligibility.
- **Proses bisnis:** Perlu pemilik tiap transisi.
- **Database/API:** Mungkin perlu Program completion representation dan API state terpisah.
- **Pengujian/operasional:** Uji transisi legal, audit, issue/revoke, recovery.

#### Opsi C — Gate B syarat akademik bersama completion/enrollment/certificate eligibility
- **Kelebihan:** Aturan akademik ringkas dan mudah diaudit.
- **Kekurangan:** Tetap perlu menentukan transaksi dan kegagalan issuance; eligibility bukan certificate terbit.
- **Pengalaman pengguna:** Syarat akademik konsisten, issuance dapat pending.
- **Proses bisnis:** Sederhana tanpa syarat administratif tambahan.
- **Database/API:** Satu sumber Gate B; issuance tetap idempoten terpisah.
- **Pengujian/operasional:** Uji gate, duplicate issue, provider failure, revoke, recovery.

### E. Risiko Jika Ditunda
Enrollment tidak dapat COMPLETE secara terpercaya dan certificate dapat prematur/tertahan. Audit menyebut P5 blocker. P1/P10 menentukan input Gate B.

### F. Rekomendasi Analisis
Pertahankan tiga konsep secara eksplisit (Opsi B), kemudian pilih mapping sederhana. Tetapkan bersama P1/P10.

### G. Konfirmasi Project Owner
- **Opsi yang dipilih:** ____________________
- **Aturan enrollment COMPLETED:** __________
- **Certificate eligibility/issuance:** _______
- **Alasan/catatan:** _______________________
- **Status:** PENDING / APPROVED / REJECTED

---

## P6 — Prioritas dan penggunaan legacy system settings

### A. Identitas Keputusan
- **ID/nama:** P6 — Penggunaan dan prioritas legacy system_settings untuk limit, SLA, revisi, dan cap.
- **Status:** OPEN.
- **Referensi:** PRD FR-MEN-003/006/009, FR-ADM-007, §14, §16.7 P6, §17 AC-MEN-003/009 dan AC-ADM-007, §18 C-07; Decision Log K-17/K-20–K-26; readiness report §5/§12–14; Stage 5 Audit §2/§6.

### B. Permasalahan
Setting lama dapat bertentangan dengan keputusan baru. Perlu menentukan key mana dinonaktifkan, dipakai sebagai fallback, atau dimigrasikan. Tanpa precedence, nilai lama dapat diam-diam mengubah kebijakan K.

### C. Kondisi Saat Ini
- **Fakta:** K-17 retake quiz unlimited/tanpa cooldown dan konfigurasi per quiz disnapshot. K-20/K-42 submission unlimited; cap legacy tidak aktif. K-25 menetapkan SLA algorithm, nilai awal N=5 provisional. PRD menyebut quiz daily limit, review.extra_attempts_default, default/cap 4, legacy SLA.
- **Belum ditetapkan:** Inventaris key aktif, precedence global/per-record, missing/invalid behavior, migrasi nilai relevan.
- **Asumsi:** Setting yang konflik dengan K-17/K-20/K-42 tidak boleh meng-override keputusan final; perubahan setting diaudit.

### D. Opsi Keputusan

#### Opsi A — Nonaktifkan key legacy yang berkonflik
- **Kelebihan:** Tidak ambigu; menjaga keputusan K.
- **Kekurangan:** Admin mungkin melihat setting lama tanpa efek.
- **Pengalaman pengguna:** Tidak ada limit lama tiba-tiba menghentikan retake/submission.
- **Proses bisnis:** Kelola setting aktif saja.
- **Database/API:** Runtime tidak membaca key konflik; cleanup perlu tahap terpisah.
- **Pengujian/operasional:** Uji key lama tidak berpengaruh; cari consumer legacy.

#### Opsi B — Fallback hanya untuk nilai non-conflicting
- **Kelebihan:** Menjaga konfigurasi yang masih bermakna.
- **Kekurangan:** Perlu klasifikasi per key; dapat memberi nilai bervariasi.
- **Pengalaman pengguna:** Nilai efektif dapat bergantung pada record.
- **Proses bisnis:** Fleksibel tetapi owner/audit harus jelas.
- **Database/API:** Precedence eksplisit; snapshot bila memengaruhi attempt/review; limit konflik tetap mati.
- **Pengujian/operasional:** Uji explicit/fallback/null/invalid/conflicting values.

#### Opsi C — Migrasi bertahap ke config canonical
- **Kelebihan:** Satu sumber konfigurasi jangka panjang.
- **Kekurangan:** Arti key/consumer belum seluruhnya terbukti; mungkin berdampak ke schema/API.
- **Pengalaman pengguna:** Efek terlihat jika nilai efektif berubah.
- **Proses bisnis:** Perlu owner, transisi, cutoff.
- **Database/API:** Pemetaan/migrasi terpisah, tidak dilakukan dalam review ini.
- **Pengujian/operasional:** Uji parity, rollback, dan consumer tertinggal.

### E. Risiko Jika Ditunda
Retake, cap submission, atau SLA dapat mengikuti nilai lama tanpa sengaja. P6 non-blocking bila legacy dikecualikan eksplisit; blocker bila dipakai.

### F. Rekomendasi Analisis
Opsi A untuk key konflik; B/C hanya setelah inventaris consumer dan hanya bagi nilai non-conflicting. Jangan menetapkan nilai provisional tanpa persetujuan.

### G. Konfirmasi Project Owner
- **Opsi yang dipilih:** ____________________
- **Key dipertahankan/dikecualikan:** ________
- **Prioritas konfigurasi:** _________________
- **Alasan/catatan:** _______________________
- **Status:** PENDING / APPROVED / REJECTED

---

## P7 — Reminder dan escalation review

### A. Identitas Keputusan
- **ID/nama:** P7 — Cakupan reminder/escalation review dan cara mengirimnya.
- **Status:** OPEN; dapat ditunda.
- **Referensi:** PRD FR-MEN-012/017, §14, §16.7 P7, §17 AC-MEN-012.2, §19.4 R-10; Decision Log K-24–K-26; readiness report §5/§12–14; Stage 5 Audit §7.

### B. Permasalahan
Overdue bisa dihitung saat read; scheduler tidak diperlukan untuk indikator. Belum diputuskan apakah sistem mengirim reminder/escalation, kepada siapa, channel, threshold, frekuensi, idempotency, dan delivery. Reminder peserta tidak aktif (FR-MEN-017) terpisah.

### C. Kondisi Saat Ini
- **Fakta:** K-25 menghitung SLA Senin–Jumat WIB tanpa libur, tanggal submit dikecualikan; nilai N=5 hari kerja provisional; berhenti saat IN_REVIEW. K-26 mengatur UTC/WIB. PRD menyatakan overdue tanpa scheduler; reminder/idempotency menunggu P7.
- **Belum ditetapkan:** Pengiriman, channel, recipient, threshold/frequency, retry/provider/audit.
- **Asumsi:** Reminder tidak mengubah status/hak/SLA dan tidak auto-approve.

### D. Opsi Keputusan

#### Opsi A — Indikator saja, tanpa pesan
- **Kelebihan:** Tidak perlu scheduler/provider; minim duplikasi.
- **Kekurangan:** Perlu pemantauan aktif.
- **Pengalaman pengguna:** Status terlihat saat membuka aplikasi.
- **Proses bisnis:** Pemilik operasi memonitor backlog.
- **Database/API:** Read-time K-25; reminder state tidak dibutuhkan.
- **Pengujian/operasional:** Uji batas waktu; tanpa delivery flow.

#### Opsi B — Reminder in-app, tanpa escalation
- **Kelebihan:** Awareness tanpa external provider.
- **Kekurangan:** Tidak menjangkau pengguna yang tak membuka aplikasi; dedup tetap perlu.
- **Pengalaman pengguna:** Notification in-app sesuai role/assignment.
- **Proses bisnis:** Escalation manual.
- **Database/API:** Notification event, recipient, dedup/idempotency; scheduler hanya jika harus tepat waktu tanpa read.
- **Pengujian/operasional:** Uji reassignment, duplicate, state change, stale notifications.

#### Opsi C — Reminder/escalation terjadwal via channel disetujui
- **Kelebihan:** Mengurangi pemantauan manual.
- **Kekurangan:** Delivery, noise, biaya, dan failure handling lebih rumit.
- **Pengalaman pengguna:** Pesan proaktif; volume/preferences perlu jelas.
- **Proses bisnis:** Perlu chain penerima, fallback, owner.
- **Database/API:** Mungkin perlu scheduler/queue/provider, delivery log/idempotency.
- **Pengujian/operasional:** Uji retry, timezone, duplicate, bounce, observability.

### E. Risiko Jika Ditunda
Backlog dapat tidak terlihat bila monitoring manual tidak berjalan, tetapi indikator overdue tetap dapat berfungsi. P7 bukan blocker learning core dan tidak mengubah K-25.

### F. Rekomendasi Analisis
Opsi A cukup untuk MVP jika backlog dipantau; B langkah berikutnya. C setelah channel/recipient/threshold disepakati. Scheduler bukan syarat overdue calculation.

### G. Konfirmasi Project Owner
- **Opsi yang dipilih:** ____________________
- **Recipient/channel/threshold:** __________
- **FR-MEN-017 termasuk?:** _________________
- **Alasan/catatan:** _______________________
- **Status:** PENDING / APPROVED / REJECTED

---

## P8 — Rollout 10 Program atau pilot Program 01

### A. Identitas Keputusan
- **ID/nama:** P8 — Apakah MVP mencakup 10 Program atau hanya pilot Program 01?
- **Status:** OPEN.
- **Referensi:** PRD §1.2/§1.4, §16.7 P8, §17 MA-04/MA-09, §19.4 A-03; Decision Log K-02/K-03/K-40/K-41; readiness report §4.1/§5/§13–14; Stage 15.5 report §44–55.

### B. Permasalahan
Target 3 Career Path, 10 Program, 50 Module, 250 Lesson, 10 Final Project adalah target perencanaan, bukan bukti konten siap atau persetujuan scope. Program 01 punya 5 module/25 lesson titles tetapi materi/criteria belum tersedia; detail Program 02–10 tidak boleh dikarang.

### C. Kondisi Saat Ini
- **Fakta:** K-02 mempertahankan target katalog. K-03 menyebut Program 01 pilot, tetapi judul tidak cukup untuk publication. K-40 hanya menetapkan nama Final Project Program 01; spesifikasi 02–10 belum dikarang. K-41 mensyaratkan criteria sebelum publication. Stage 5 memeriksa database e-learning kosong.
- **Belum ditetapkan:** Scope release (pilot, bertahap, semua).
- **Asumsi:** P8 memilih scope rilis, bukan mengubah target katalog atau mengesahkan konten hilang.

### D. Opsi Keputusan

#### Opsi A — Pilot Program 01
- **Kelebihan:** Membatasi risiko dan fokus QA/SME.
- **Kekurangan:** Katalog MVP sempit; belum membuktikan Program lain.
- **Pengalaman pengguna:** Satu pilihan yang lebih siap setelah content gates.
- **Proses bisnis:** Fokus mentor dan content QA.
- **Database/API:** Tetap desain katalog general; jangan hardcode pilot.
- **Pengujian/operasional:** Uji E2E satu Program mendalam.

#### Opsi B — Rollout bertahap
- **Kelebihan:** Memulai pilot dan memperluas setelah tiap Program siap.
- **Kekurangan:** Perlu readiness gate dan komunikasi.
- **Pengalaman pengguna:** Katalog berkembang bertahap.
- **Proses bisnis:** Persiapan content/mentor dapat diatur per gelombang.
- **Database/API:** Publication/catalog hanya expose Program siap.
- **Pengujian/operasional:** QA per gelombang ditambah regression.

#### Opsi C — 10 Program sekaligus
- **Kelebihan:** Breadth katalog penuh saat rilis.
- **Kekurangan:** Sumber yang diperiksa tidak membuktikan Program 02–10 siap; risiko konten/mentor/QA besar.
- **Pengalaman pengguna:** Pilihan luas bila semua kualitas dan kesiapan setara.
- **Proses bisnis:** Perlu SME/reviewer/support untuk semua Program.
- **Database/API:** Perlu dukungan general; bukan alasan membuat dummy content.
- **Pengujian/operasional:** Validasi semua content/project sebelum launch.

### E. Risiko Jika Ditunda
Release scope, acceptance plan, konten, dan QA tidak dapat dibekukan. P8 blocker release/content/QA, bukan target K-02 atau desain katalog general.

### F. Rekomendasi Analisis
Opsi B memberi jalan dari pilot ke target tanpa mengubah target rancangan. Opsi A paling konservatif; Opsi C memerlukan bukti readiness semua Program yang tidak ditemukan.

### G. Konfirmasi Project Owner
- **Opsi yang dipilih:** ____________________
- **Readiness gate:** _______________________
- **Alasan/catatan:** _______________________
- **Status:** PENDING / APPROVED / REJECTED

---

## P9 — KPI-05: Waktu review mentor

### A. Identitas Keputusan
- **ID/nama:** P9 — Definisi, formula, sumber, periode, dan target KPI-05.
- **Status:** OPEN; analytics dapat ditunda.
- **Referensi:** PRD §3 KPI-05, FR-MEN-012, §16.7 P9, §17 MA-11; Decision Log K-25/K-26; readiness report §5/§12–14; Stage 5 Audit §7.

### B. Permasalahan
KPI-05 memakai nama Waktu review mentor dan sumber submissions.submitted_at/reviews.reviewed_at, tetapi populasi, rumus, periode, agregasi, target belum diputuskan. Ini berbeda dari SLA K-25, yang menghitung submission belum ditangani, berhenti saat IN_REVIEW, dan nilai awal N=5 hari kerja masih provisional. PRD menyatakan KPI-05 bukan target lama <=3 hari kerja.

### C. Kondisi Saat Ini
- **Fakta:** Sumber timestamp dicantumkan di PRD. K-25/K-26 menetapkan SLA dinamis WIB. Stage 5 menemukan timestamp/index, tetapi tidak helper SLA atau service review.
- **Belum ditetapkan:** Sampai review pertama/final; completed/backlog; mean/median/percentile; cohort; periode; target; hari kalender/kerja.
- **Asumsi:** Makna reviewed_at dan review record terminal perlu diverifikasi; N=5 bukan KPI target.

### D. Opsi Keputusan

#### Opsi A — Turnaround sampai review FINAL untuk submission selesai
- **Kelebihan:** Mengukur waktu sampai hasil.
- **Kekurangan:** Antrean dan penilaian bercampur; revision perlu definisi.
- **Pengalaman pengguna:** Mewakili waktu menunggu hasil.
- **Proses bisnis:** Mudah dipahami, atribusi mentor terbatas.
- **Database/API:** Perlu memasangkan submission dengan FINAL review yang benar; report query.
- **Pengujian/operasional:** Uji revisions, reassignment, timestamp, timezone, periode.

#### Opsi B — Waktu sampai review dimulai
- **Kelebihan:** Selaras endpoint SLA K-25.
- **Kekurangan:** Stage 5 tidak menemukan timestamp transisi pertama; reviewed_at mungkin bukan waktu mulai.
- **Pengalaman pengguna:** Mengukur antrean, bukan sampai hasil.
- **Proses bisnis:** Berguna untuk backlog.
- **Database/API:** Perlu event/timestamp start yang belum terbukti ada; mungkin desain baru.
- **Pengujian/operasional:** Uji first transition, reassignment, double-start, WIB.

#### Opsi C — Turnaround selesai dan backlog terbuka terpisah
- **Kelebihan:** Kasus lama yang belum selesai tidak tersembunyi oleh metrik selesai.
- **Kekurangan:** Dua definisi/target lebih rumit.
- **Pengalaman pengguna:** Dashboard informatif; label perlu jelas.
- **Proses bisnis:** Mendukung triage backlog dan evaluasi.
- **Database/API:** Turnaround perlu timestamp final tervalidasi; backlog bisa dihitung dinamis dari status/submitted_at.
- **Pengujian/operasional:** Uji denominator, status, cohort, konsistensi.

### E. Risiko Jika Ditunda
KPI-05 tidak dapat dihitung/diterima menurut MA-11; angka dapat dibandingkan dengan makna berbeda. Analytics bukan blocker learning core; SLA tetap terpisah.

### F. Rekomendasi Analisis
Pilih metrik sesuai pertanyaan bisnis. Jika satu angka, Owner menentukan populasi, terminal status, revisions, agregasi, satuan, periode, target. Jangan memakai <=3 hari lama atau menyamakan N=5 provisional dengan target KPI.

### G. Konfirmasi Project Owner
- **Opsi yang dipilih:** ____________________
- **Formula/populasi/periode:** ______________
- **Agregasi/satuan/target:** _________________
- **Alasan:** ______________________________
- **Status:** PENDING / APPROVED / REJECTED

---

## P10 — Dampak mastery pada kewajiban

### A. Identitas Keputusan
- **ID/nama:** P10 — Apakah mastery Module mengubah required lesson, evaluasi, dan Final Project?
- **Status:** OPEN.
- **Referensi:** PRD FR-LRN-005/007/013, §16.7 P10, §17 AC-LRN-005/007/013, §18 C-05; Decision Log K-11/K-15/K-35/K-40; readiness report §5/§12–14; PHASE_2_3_REMAINING_DESIGN_REVIEW.md §§3–5 (proposal pending, bukan final).

### B. Permasalahan
K-11 memakai bukti Module COMPLETED lintas enrollment di Career Path sama untuk Skill Gap; gap 0 tidak otomatis mengubah is_mastered. Belum diputuskan apakah mastery membebaskan lesson/evaluation atau Final Project pada enrollment lain. Completion, kompetensi, dan kewajiban kurikulum tidak boleh disamakan tanpa kebijakan.

### C. Kondisi Saat Ini
- **Fakta:** K-11 menetapkan evidence source dan no-auto-master. K-15 mensyaratkan seluruh lesson/evaluasi wajib. K-40 mensyaratkan required learning Module 01–05 dan Final Project APPROVED. Phase 2.3 review berstatus PROPOSED/PENDING_APPROVAL.
- **Belum ditetapkan:** Exemption scope, evidence criteria, dampak project, pemetaan lintas versi.
- **Asumsi:** Module completion sebelumnya tidak otomatis membuktikan semua kewajiban enrollment/version baru. P10 tidak mengubah K-40 diam-diam.

### D. Opsi Keputusan

#### Opsi A — Mastery hanya untuk Skill Gap; tidak ada exemption
- **Kelebihan:** Paling konsisten dengan K-11/K-15/K-40.
- **Kekurangan:** Peserta dapat mengulang aktivitas.
- **Pengalaman pengguna:** Learning tetap linear/konsisten.
- **Proses bisnis:** Tidak perlu prosedur equivalency.
- **Database/API:** Completion gate tetap; mastery hanya input Skill Gap.
- **Pengujian/operasional:** Pastikan evidence tidak mengubah required work.

#### Opsi B — Mastery mengecualikan lesson/evaluation Module non-05; Final Project tetap wajib
- **Kelebihan:** Mengurangi pengulangan sambil mempertahankan capstone.
- **Kekurangan:** Perlu standar evidence serta criteria per kewajiban.
- **Pengalaman pengguna:** Sebagian kewajiban dapat diakui dengan penjelasan.
- **Proses bisnis:** Perlu kebijakan akademik dan audit exception.
- **Database/API:** Version-aware exemption/evidence; evaluator K-15 harus memahaminya.
- **Pengujian/operasional:** Uji evidence, re-enrollment, version changes; project tetap wajib.

#### Opsi C — Mastery mengecualikan semua aktivitas termasuk Final Project
- **Kelebihan:** Pengakuan pengalaman paling luas.
- **Kekurangan:** Berkonflik langsung dengan K-40 yang mensyaratkan Final Project APPROVED; perlu rekonsiliasi eksplisit K-40/K-18/K-35.
- **Pengalaman pengguna:** Program dapat selesai tanpa capstone yang saat ini ditetapkan.
- **Proses bisnis:** Butuh standar evidence kuat dan kontrol akademik.
- **Database/API:** Mengubah Gate B dan mungkin Gate A/completion; perlu evidence/audit dan certificate analysis.
- **Pengujian/operasional:** Uji equivalency lintas version/path, abuse, completion, certificate.

### E. Risiko Jika Ditunda
Exemption semantics tidak dapat dibangun. Core completion dapat menggunakan required-work baseline tanpa exemption jika batas scope dinyatakan; readiness tetap menyebut P10 blocker bagi mastery/completion semantics.

### F. Rekomendasi Analisis
Opsi A paling konsisten sampai equivalency disepakati. Opsi B perlu evidence criteria dan batas module. Opsi C berkonflik dengan K-40 dan harus direkonsiliasi.

### G. Konfirmasi Project Owner
- **Opsi yang dipilih:** ____________________
- **Evidence yang memenuhi:** _________________
- **Final Project tetap wajib?:** ______________
- **Rekonsiliasi K-40 bila C:** ________________
- **Alasan/catatan:** _________________________
- **Status:** PENDING / APPROVED / REJECTED

---

## Analisis dependensi lintas keputusan

| Keputusan | Berkaitan | Alasan |
|---|---|---|
| P1 | P5, P10, P4 | Module 05 menjadi input Program/enrollment/certificate; P10 dapat mengubah kewajiban; P4 mengatur akses project, bukan completion. |
| P2 | P1, P4, P5, P8 | Project tambahan menambah gate/access/review; rollout menentukan apakah masuk release. |
| P3 | P4, P5, P6, P7 | Reopen mengubah access/lifecycle/completion/certificate dan berinteraksi dengan legacy cap/operasi review. |
| P4 | P1, P2, P10 | Visibility/submission harus terpisah dari Gate A; project placement/mastery dapat memengaruhi pemicu. |
| P5 | P1, P2, P10 | Completion gates menjadi input enrollment/certificate. |
| P6 | P7, P9 dan K-17/K-20/K-25/K-42 | Config dapat memengaruhi SLA/notification/KPI tetapi tidak override keputusan K. |
| P7 | P6, P9 | Reminder memakai SLA/config; overdue calculation tidak menunggu reminder. |
| P8 | P1/P2/P4/P5/P9/P10 | Scope rilis menentukan keputusan wajib MVP, konten, mentor, QA, completion, analytics. |
| P9 | P6, P7 | KPI perlu konsisten dengan definisi SLA/reminder; backlog bukan syarat metrik closed review. |
| P10 | P1, P4, P5 | Exemption berdampak ke module/project/Gate B/enrollment/certificate; K-40 berlaku kecuali direkonsiliasi. |

### Urutan pembahasan yang disarankan
1. P8 sebagai konteks scope, tanpa mengubah target katalog.
2. P10, P1, P2 bersama K-15/K-18/K-35/K-40.
3. P4 dan P3: pisahkan akses, submission, dan exception Admin.
4. P5 setelah completion inputs stabil.
5. P6/P7; P7 dapat ditunda tanpa menunda SLA dinamis.
6. P9 setelah semantik timestamp/status/reporting jelas.

Urutan ini saran fasilitasi, bukan syarat semua P diputuskan sekaligus. P2 dapat ditunda jika project tambahan dikecualikan; P3 jika reopen tidak masuk MVP; P7 tanpa pengiriman reminder; P9 sampai analytics. Scope batas tetap perlu dinyatakan.

### Dampak bersama pada desain
- **Database:** P1/P2/P4/P5/P10 bersinggungan pada module/project progress, enrollment, completion evidence, certificate. P3 memengaruhi final review history; P6/P7 config/delivery state; P9 mungkin memerlukan timestamp yang belum ditemukan.
- **API/service:** Learning completion, project read/submit, review, Program completion, enrollment, certificate, admin override, settings, notification, analytics berpotensi terdampak. Audit menyebut service/API terkait belum ditemukan.
- **Transaksi/arsitektur:** K-15 menuntut lesson/module atomik; K-23 review transition atomik. P1/P5/P10 memerlukan evaluator completion yang konsisten. Reopen/certificate dapat menambah invariants lintas entitas.
- **Operasional:** Konten/criteria/rubric, mentor capacity, SLA, notifications, KPI evidence adalah prasyarat berbeda. Database e-learning yang diaudit kosong; dokumen ini bukan bukti data/konten tersedia.

## Register konfirmasi Project Owner

| ID | Keputusan | Opsi terpilih | Status Owner | Tanggal/catatan |
|---|---|---|---|---|
| P1 | Module 05 vs Program completion |  | PENDING |  |
| P2 | Project Module 01–04 |  | PENDING |  |
| P3 | Reopen/replace FINAL oleh Admin |  | PENDING |  |
| P4 | Akses LOCKED/AVAILABLE |  | PENDING |  |
| P5 | Completion/enrollment/certificate |  | PENDING |  |
| P6 | Legacy settings |  | PENDING |  |
| P7 | Reminder/escalation |  | PENDING |  |
| P8 | 10 Program vs pilot 01 |  | PENDING |  |
| P9 | KPI-05 |  | PENDING |  |
| P10 | Dampak mastery |  | PENDING |  |

**Status akhir:** Menunggu review dan keputusan Project Owner. Dokumen ini tidak mengubah PRD, Decision Log, readiness status, P1–P10, atau implementasi aplikasi.

