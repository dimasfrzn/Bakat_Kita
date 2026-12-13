# Usulan Kurikulum â€” Web Developer (Frontend)

> **Status: HISTORICAL / EDITORIAL PROPOSAL.** Outline 16 modul ini bukan baseline aktif, konten siap terbit, atau keputusan final. Target lama 48 modul telah digantikan oleh `DECISION_LOG.md` K-02; pilot aktif terbatas pada Program 01 sesuai K-03. Isi outline dipertahankan sebagai rekam historis.

**Baseline pasti:** Career Path ID 1, target 16 modul. Usulan ini belum menjadi konten aktif/keputusan final. Estimasi durasi adalah waktu belajar aktif.

Skill aktual: **S1 HTML & CSS**, **S2 JavaScript**, **S3 Framework React**, **S4 REST API & database dasar**, **S5 Git & GitHub**, **S6 Deployment**.

## Modul 01 â€” WD-01: Struktur Halaman dengan HTML
- **Career Path:** Web Developer (Frontend). **Skill:** HTML & CSS (1). **Tujuan:** memahami struktur markup semantik. **Learning outcome:** membuat struktur dokumen sesuai konten.
- **Level/durasi:** Beginner / 2.5 jam. **Prerequisite:** â€”.
- **Materi:** document structure; semantic elements; headings/lists/links; form markup.
- **Latihan:** susun halaman profil dari brief. **Quiz:** semantic structure.
- **Project:** satu halaman HTML. **Completion criteria:** hierarchy masuk akal; link/form berlabel.

## Modul 02 â€” WD-02: Styling Dasar dengan CSS
- **Career Path:** Web Developer (Frontend). **Skill:** HTML & CSS (1). **Tujuan:** memahami aturan styling dan layout dasar. **Learning outcome:** menggunakan selector, cascade, typography, color dan spacing secara teratur.
- **Level/durasi:** Beginner / 3 jam. **Prerequisite:** WD-01.
- **Materi:** selectors; cascade; box model; typography; spacing/color tokens.
- **Latihan:** styling halaman WD-01. **Quiz:** cascade dan box model.
- **Project:** stylesheet eksternal. **Completion criteria:** teks terbaca dan styling konsisten.

## Modul 03 â€” WD-03: Layout Responsif
- **Career Path:** Web Developer (Frontend). **Skill:** HTML & CSS (1). **Tujuan:** merancang layout lintas ukuran layar. **Learning outcome:** membangun layout fluid dan responsif.
- **Level/durasi:** Beginner / 3.5 jam. **Prerequisite:** WD-02.
- **Materi:** flexbox; grid; media queries; fluid sizing; responsive images.
- **Latihan:** layout mobile/tablet/desktop. **Quiz:** diagnosis overflow.
- **Project:** landing section responsif. **Completion criteria:** tidak ada horizontal overflow pada viewport uji.

## Modul 04 â€” WD-04: JavaScript dan Data Dasar
- **Career Path:** Web Developer (Frontend). **Skill:** JavaScript (2). **Tujuan:** memahami building blocks bahasa. **Learning outcome:** menggunakan variabel, tipe, kondisi, loop dan fungsi untuk memproses input.
- **Level/durasi:** Beginner / 3 jam. **Prerequisite:** WD-01.
- **Materi:** values/types; operators; conditionals; loops; functions.
- **Latihan:** transform array objek dan validasi input. **Quiz:** prediksi output snippet.
- **Project:** utilitas kalkulasi kecil. **Completion criteria:** test cases benar dan fungsi punya I/O jelas.

## Modul 05 â€” WD-05: DOM, Event, dan Form Interaksi
- **Career Path:** Web Developer (Frontend). **Skill:** JavaScript (2), HTML & CSS (1). **Tujuan:** memahami interaksi browser. **Learning outcome:** menghubungkan event pengguna dengan perubahan UI dan feedback.
- **Level/durasi:** Beginner / 3 jam. **Prerequisite:** WD-04.
- **Materi:** DOM selection; events; form handling; validation feedback; browser state.
- **Latihan:** form dengan pesan validasi. **Quiz:** event flow dan DOM update.
- **Project:** task list lokal, bukan persistence server. **Completion criteria:** interaksi memberi feedback yang sesuai.

## Modul 06 â€” WD-06: Asynchronous JavaScript dan HTTP
- **Career Path:** Web Developer (Frontend). **Skill:** JavaScript (2), REST API & database dasar (4). **Tujuan:** memahami asynchronous request. **Learning outcome:** membaca respons HTTP dan menangani loading/error.
- **Level/durasi:** Intermediate / 3.5 jam. **Prerequisite:** WD-04, WD-05.
- **Materi:** promises; async/await; HTTP methods/status; JSON; loading/error/retry.
- **Latihan:** konsumsi endpoint latihan. **Quiz:** status code dan async flow.
- **Project:** data viewer. **Completion criteria:** success, empty, failure tertangani tanpa stale UI.

## Modul 07 â€” WD-07: Komponen dan Props React
- **Career Path:** Web Developer (Frontend). **Skill:** Framework React (3), JavaScript (2). **Tujuan:** memahami component-based UI. **Learning outcome:** membagi antarmuka menjadi komponen reusable.
- **Level/durasi:** Beginner / 3 jam. **Prerequisite:** WD-04, WD-05.
- **Materi:** JSX; function components; props; list rendering; component boundaries.
- **Latihan:** refactor data viewer jadi komponen. **Quiz:** props, key, component responsibility.
- **Project:** katalog kartu dari data latihan. **Completion criteria:** komponen menerima props dan list memakai key stabil.

## Modul 08 â€” WD-08: State, Form, dan Efek React
- **Career Path:** Web Developer (Frontend). **Skill:** Framework React (3), JavaScript (2). **Tujuan:** memahami state dan efek komponen. **Learning outcome:** mengelola interaksi/request data dengan lifecycle tepat.
- **Level/durasi:** Intermediate / 4 jam. **Prerequisite:** WD-07.
- **Materi:** state; controlled form; effects; cleanup; race avoidance.
- **Latihan:** search/filter dan request state. **Quiz:** state update/effect dependency.
- **Project:** directory UI. **Completion criteria:** state tetap konsisten saat input cepat, error dan retry.

## Modul 09 â€” WD-09: Navigasi dan Form Aplikasi React
- **Career Path:** Web Developer (Frontend). **Skill:** Framework React (3), HTML & CSS (1). **Tujuan:** merencanakan navigasi aplikasi. **Learning outcome:** menyusun beberapa view dalam flow yang jelas.
- **Level/durasi:** Intermediate / 3.5 jam. **Prerequisite:** WD-07, WD-08.
- **Materi:** route concepts; links; form validation; status views; accessible navigation.
- **Latihan:** hubungkan katalog, detail dan form. **Quiz:** route state dan error.
- **Project:** flow multi-view. **Completion criteria:** internal links valid; form invalid menunjukkan feedback.

## Modul 10 â€” WD-10: Konsumsi REST API
- **Career Path:** Web Developer (Frontend). **Skill:** REST API & database dasar (4), JavaScript (2), Framework React (3). **Tujuan:** memahami integrasi client-server. **Learning outcome:** menghubungkan UI ke kontrak endpoint.
- **Level/durasi:** Intermediate / 3.5 jam. **Prerequisite:** WD-06, WD-08.
- **Materi:** resources; GET/POST; JSON payload; status/error; auth boundary concepts.
- **Latihan:** integrasi dengan API latihan/sandbox yang disetujui. **Quiz:** request-response mapping.
- **Project:** UI data-driven. **Completion criteria:** tidak mengekspos secret; payload/error mengikuti kontrak.

## Modul 11 â€” WD-11: Data Persisten dan Relasi API
- **Career Path:** Web Developer (Frontend). **Skill:** REST API & database dasar (4). **Tujuan:** memahami aliran persistence dan relasi. **Learning outcome:** menjelaskan request backend sampai data tersimpan dan terkait.
- **Level/durasi:** Intermediate / 4 jam. **Prerequisite:** WD-10.
- **Materi:** resource IDs; relational data; validation; ownership; transaction concepts.
- **Latihan:** telusuri kontrak parent-child API. **Quiz:** FK/ownership/error response.
- **Project:** catatan desain integrasi. **Completion criteria:** request, validation, persistence, error path dapat diterangkan.

## Modul 12 â€” WD-12: Git dan Kolaborasi Perubahan
- **Career Path:** Web Developer (Frontend). **Skill:** Git & GitHub (5). **Tujuan:** memahami kolaborasi source control. **Learning outcome:** menggunakan branch, commit, review dan merge workflow.
- **Level/durasi:** Beginner / 3 jam. **Prerequisite:** WD-01.
- **Materi:** repository; commit; branch; pull request; conflict resolution.
- **Latihan:** buat branch fitur dan PR latihan. **Quiz:** Git state/workflow.
- **Project:** repo dengan README dan commit terarah. **Completion criteria:** perubahan dapat direview dan dijalankan.

## Modul 13 â€” WD-13: Debugging dan Pemeriksaan UI
- **Career Path:** Web Developer (Frontend). **Skill:** JavaScript (2), Framework React (3), Git & GitHub (5). **Tujuan:** mengembangkan proses debugging berbasis bukti. **Learning outcome:** menemukan akar masalah via console/network/diff.
- **Level/durasi:** Intermediate / 3 jam. **Prerequisite:** WD-08, WD-12.
- **Materi:** browser devtools; console/network; reproducible issue; review diff.
- **Latihan:** diagnosis bug instruktur. **Quiz:** pilih evidence yang mengisolasi fault.
- **Project:** bug report dan patch latihan. **Completion criteria:** langkah reproduce, bukti, verifikasi tersedia.

## Modul 14 â€” WD-14: Build dan Deployment Frontend
- **Career Path:** Web Developer (Frontend). **Skill:** Deployment (6), Git & GitHub (5), HTML & CSS (1). **Tujuan:** memahami release frontend. **Learning outcome:** menyiapkan build/deploy tanpa membocorkan credentials.
- **Level/durasi:** Advanced / 3.5 jam. **Prerequisite:** WD-03, WD-12, WD-13.
- **Materi:** build artifacts; env concepts; preview; deploy checklist; rollback concept.
- **Latihan:** deploy ke environment latihan yang disetujui. **Quiz:** diagnosis failure.
- **Project:** deployment halaman bila environment disediakan. **Completion criteria:** build reproducible, secret tidak di-commit.

## Modul 15 â€” WD-15: Aplikasi Frontend Terintegrasi
- **Career Path:** Web Developer (Frontend). **Skill:** HTML & CSS (1), JavaScript (2), Framework React (3), REST API & database dasar (4), Git & GitHub (5). **Tujuan:** mengintegrasikan UI dengan layanan data. **Learning outcome:** menyatukan multi-view UI dan endpoint.
- **Level/durasi:** Advanced / 6 jam. **Prerequisite:** WD-09, WD-10, WD-11, WD-13.
- **Materi:** feature slicing; API contract; responsive QA; code review; integration checklist.
- **Latihan:** milestone UI, data flow, QA. **Quiz:** skenario integrasi/ownership.
- **Project:** frontend kecil untuk API latihan. **Completion criteria:** happy/error paths berjalan tanpa kehilangan state.

## Modul 16 â€” WD-16: Capstone, Release, dan Handover
- **Career Path:** Web Developer (Frontend). **Skill:** seluruh skill path (1â€“6). **Tujuan:** merilis hasil kerja yang dapat dipelihara. **Learning outcome:** menghasilkan produk kecil yang dapat dibangun, ditinjau dan dijalankan ulang.
- **Level/durasi:** Advanced / 6 jam. **Prerequisite:** WD-14, WD-15.
- **Materi:** release checklist; README; demo; deployment verification; feedback/revision.
- **Latihan:** review peer/mentor jika tersedia. **Quiz/evaluasi:** walkthrough checklist.
- **Project:** capstone frontend dengan link/source/README. **Completion criteria:** artifact berjalan, instruksi tersedia, credentials aman; sertifikat OPEN DECISION.



