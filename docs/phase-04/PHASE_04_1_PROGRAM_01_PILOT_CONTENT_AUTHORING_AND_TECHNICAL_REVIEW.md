# Phase 04.1 — Program 01 Pilot Content Authoring and Technical Review

**Document ID:** `PHASE_04_1_TF10`  
**Document version:** 1.0  
**Date:** 2026-12-01  
**Status:** `DRAFT — FOR PO REVIEW`  
**Program:** Program 01 — HTML & CSS Fundamentals  
**Target Lesson ID:** `html-css-fundamentals-s1-m1`  
**Target Lesson title:** Pengenalan Web & HTML  
**Approval boundary:** This authored content and its AI-assisted review are not PO approval, SME validation, publication approval, or implementation evidence.

## 1. Purpose and Scope

TF10 authors a complete, reviewable draft for the first Program 01 pilot Lesson, `html-css-fundamentals-s1-m1` — Pengenalan Web & HTML. It continues TF08’s content standard and TF09 Revision 0.2’s approved pilot refinements. The work moves from preparing for SME review to controlled content authoring and one documented technical and editorial review cycle.

This document is a learner-facing content draft plus review record. It does not change the Lesson identity, Program structure, CurriculumVersion, PO decisions, physical schema, publication state, or K-41. No implementation or runtime verification is claimed.

The pilot teaches introductory web and HTML concepts only. Under approved decision TF10-PO-01, CSS is excluded from S1-M1 and introduced in the next Program 01 Lesson. The Program title remains HTML & CSS Fundamentals, and the S1-M1 identity is unchanged. The next Lesson’s content, objectives, outline, and structure remain undecided and require separate planning.

The document is `DRAFT — FOR PO REVIEW`. Its completion does not make it `APPROVED` or `PUBLISHED` and does not imply SME availability or validation.

## 2. Source Documents and Approved PO Baseline

### 2.1 Sources inspected

| Source | Use and evidence boundary |
|---|---|
| `docs/phase-04/PHASE_04_1_PROGRAM_01_CONTENT_STANDARD_AND_PILOT.md` (TF08) | Content standard, pilot template, source identity notes, resource caveats, and review dependencies. It remains a draft baseline document and was not edited. |
| `docs/phase-04/PHASE_04_1_PROGRAM_01_PILOT_REVIEW_AND_STANDARD_REFINEMENT.md` (TF09 Revision 0.2) | Canonical record of TF09-PO-01 through TF09-PO-07, OPEN items, and Gate baseline. It was not edited. |
| `docs/phase-04/PHASE_04_1_TECH_DESIGN.md` | Phase 04.1 publication and curriculum context; not used to infer approval of lesson content. |
| `docs/phase-04/PHASE_04_1_TECHNICAL_BLUEPRINT.md` | Alternative C, Lesson/content boundaries, publication readiness, and K-41 governance context. It does not approve this content. |
| `data/curriculum/learning_roadmap.json` | Repository source for the pilot ID, title, `video_file` candidate, and requiredness field. This is source data only, not database or publication evidence. |

The repository file listing did not contain a separate `PHASE_04_1_PROGRAM_01_SME_REVIEW_PACKAGE.md` or a separate Program 01 Lesson identity reconciliation document. This is a finding about the inspected file listing, not a claim that no such material exists elsewhere.

### 2.2 Immutable approved PO baseline

| Decision | Baseline retained in TF10 |
|---|---|
| **TF09-PO-01** | Exactly seven core components: Learning Objectives; Core Learning Content; Instructional Material Sections; Examples; Practice / Learning Activities; Supporting Resources; Editorial and Content Review. Lesson Overview, Instructions / Learning Guidance, and Lesson Summary are supporting elements, not additional core components. |
| **TF09-PO-02** | Keep two separate objectives: (1) “Explain HTML’s role in building a web page.” (2) “Identify basic parts of an HTML document.” Their conceptual separation is approved; wording and coverage have not received SME validation. |
| **TF09-PO-03** | Retain the three-section outline: Introduction to Web and Browser; Role of HTML in the Web; Recognizing Basic HTML Document Structure. Detailed coverage and transitions remain reviewable. |
| **TF09-PO-04** | Prerequisites are basic computer use and basic browser use; no prior HTML/CSS experience is required. No operating system, browser, editor, or installation is required. |
| **TF09-PO-05** | Include one simple HTML document demonstration with explanations and one independent identification practice supplied with instructions, expected answers, and self-check. Concrete content remains subject to review. |
| **TF09-PO-06** | Video is optional. `video1.mp4` is unverified and not approved as available. The Lesson must be complete without it. |
| **TF09-PO-07** | Preserve the conceptual sequence `Draft → In Review → Changes Required (when needed) → Approved → Published`; `Proposed` is not a separate stage and `Published` is inherited from CurriculumVersion. Operational roles, evidence, permissions, history, and retention remain OPEN. |
| **TF10-PO-01 — CSS Scope** | `APPROVED PO DECISION`: Lesson `html-css-fundamentals-s1-m1` — Pengenalan Web & HTML remains focused on web and HTML introduction; CSS is excluded from S1-M1 and introduced in the next Program 01 Lesson. The Program title remains HTML & CSS Fundamentals and the S1-M1 identity is unchanged. The next Lesson’s content, objectives, outline, and structure remain undecided and require separate planning. |

No decision above is reopened or changed by TF10. AI-assisted recommendations and authored examples below are not PO decisions.

## 3. Pilot Lesson Identity

| Field | Value | Status / evidence boundary |
|---|---|---|
| Program | Program 01 — HTML & CSS Fundamentals | Repository curriculum context; does not determine this Lesson’s detailed scope. |
| Lesson ID | `html-css-fundamentals-s1-m1` | Present in `learning_roadmap.json`; identity is preserved. |
| Lesson title | Pengenalan Web & HTML | Present in `learning_roadmap.json`; identity is preserved. |
| Stage context | Dasar HTML | Recorded in the TF08 pilot source review; contextual, not a replacement for the two Lesson objectives. |
| Source description | Cara kerja web, browser, dan struktur dasar dokumen HTML. | Curriculum source description; it is not a complete Lesson body. |
| Requiredness | Source has `status: required`; TF08 records the applicable PO-H06 baseline. | Does not mean content is approved or publication-ready. |
| Initial content status | `content_status` is not provided for this Lesson in the inspected source. | `NOT PROVIDED`; no editorial approval is inferred. |
| CurriculumVersion / publication state | Not established by the inspected Lesson source. | `NOT VERIFIED`; TF10 does not assign or publish a version. |
| Video candidate | `video1.mp4` | Filename only; locator, availability, readiness, and suitability are `NOT VERIFIED`. |

The authored body below is a new draft for review. It is not evidence that a corresponding physical Lesson Content record exists.

## 4. Complete Pilot Lesson Content Draft

### Supporting element — Lesson Overview

Halaman web dapat diakses melalui browser dan tersusun dari konten yang dipahami browser. Pada Lesson ini, peserta mengenal hubungan dasar antara web, browser, dan HTML, lalu membaca struktur satu dokumen HTML sederhana. Pemahaman ini membantu peserta menjelaskan peran HTML dan mengenali bagian dasar sebuah dokumen HTML.

### Core component 1 — Learning Objectives

Setelah mempelajari Lesson ini, peserta diharapkan mampu:

1. **Explain HTML’s role in building a web page.** (Menjelaskan peran HTML dalam membangun halaman web.)
2. **Identify basic parts of an HTML document.** (Mengidentifikasi bagian dasar dokumen HTML.)

### Supporting element — Prerequisites

- Basic computer use.
- Basic browser use.
- No prior HTML/CSS experience required.

Peserta tidak perlu pengalaman pemrograman sebelumnya dan tidak perlu memasang software. Materi dapat dibaca dan latihan dapat dijawab dari dokumen yang disediakan.

### Supporting element — Instructions / Learning Guidance

1. Baca tiga bagian pembelajaran secara berurutan.
2. Saat membaca contoh, cocokkan setiap elemen dengan penjelasan setelah kode.
3. Kerjakan latihan secara mandiri sebelum melihat jawaban acuan.
4. Gunakan self-check untuk menilai pemahaman sendiri. Self-check ini tidak dikirim ke aplikasi dan tidak menandai Lesson selesai.

### Core component 2 — Core Learning Content

Web adalah kumpulan halaman dan sumber informasi yang saling terhubung dan umumnya diakses melalui Internet. Halaman web adalah salah satu dokumen atau tampilan yang dibuka melalui browser. Browser adalah perangkat lunak yang meminta atau membuka sumber web, membaca dokumen yang diterimanya, lalu menampilkan hasil yang dapat dipahami pengguna.

HTML (*HyperText Markup Language*) adalah markup language yang menggunakan elemen untuk menyusun dan memberi makna pada konten halaman. HTML bukan bahasa pemrograman dalam pengertian umum: pada tingkat pengenalan ini, HTML menandai struktur konten, bukan menjalankan rangkaian instruksi atau perhitungan. Browser membaca markup HTML untuk mengenali bagian dokumen dan menampilkan konten yang sesuai.

Sebuah dokumen HTML memiliki struktur luar dan bagian-bagian dengan fungsi berbeda. Informasi tentang dokumen ditempatkan di `head`; konten halaman yang ditampilkan berada di `body`. Elemen di dalam `body`, seperti heading dan paragraph, memberi struktur pada konten. Contoh dan latihan di bagian 5 memperlihatkan hubungan ini.

### Core component 3 — Instructional Material Sections

#### Section 1 — Introduction to Web and Browser

Web menyediakan halaman dan sumber informasi yang dapat saling ditautkan. Pengguna biasanya membuka halaman tersebut melalui browser, misalnya browser yang sudah tersedia di perangkatnya. Browser adalah aplikasi yang membantu pengguna mengakses dan membaca halaman; browser bukan HTML itu sendiri.

Saat halaman dibuka, browser dapat memperoleh dokumen dari sumber web dan memprosesnya untuk ditampilkan. HTML adalah salah satu bentuk markup yang dapat dibaca browser. Browser dan HTML memiliki peran berbeda: browser adalah perangkat lunak yang digunakan untuk mengakses dan menampilkan, sedangkan HTML adalah markup yang menyusun konten dokumen.

**Inti bagian:** browser digunakan untuk mengakses dan menampilkan halaman; HTML membantu menyusun isi halaman yang diproses browser.

#### Section 2 — Role of HTML in the Web

HTML merupakan singkatan dari *HyperText Markup Language*. HTML menggunakan elemen, yang biasanya ditulis dengan tag pembuka dan penutup, untuk menandai bagian konten dan hubungannya. Contohnya, elemen heading menandai judul bagian, sedangkan elemen paragraph menandai paragraf.

HTML berperan menyusun struktur dan makna konten halaman. Browser membaca struktur tersebut agar konten dapat ditampilkan dan dipahami sebagai bagian-bagian dokumen. HTML tidak sama dengan browser: satu adalah markup di dalam dokumen, yang lain adalah perangkat lunak yang mengakses atau menampilkan dokumen. Pada Lesson pengantar ini, pembahasan dibatasi pada struktur dan makna konten HTML.

**Batas pengenalan:** peserta hanya perlu mengenali struktur dasar yang ditunjukkan di contoh. Lesson ini tidak mengajarkan styling atau topik lanjutan.

#### Section 3 — Recognizing Basic HTML Document Structure

Dokumen contoh dimulai dengan `<!DOCTYPE html>`, yang memberi tahu browser bahwa dokumen menggunakan standar HTML modern. Elemen `<html>` menjadi elemen akar yang membungkus dokumen. Di dalamnya terdapat dua bagian utama:

- `<head>` memuat informasi tentang dokumen, bukan konten utama yang dibaca sebagai isi halaman. Contoh ini menggunakan `<meta charset="UTF-8">` untuk menyatakan pengodean karakter dan `<title>` untuk memberi judul dokumen yang biasanya terlihat pada tab browser.
- `<body>` memuat konten halaman. Contoh memakai `<h1>` sebagai heading utama dan `<p>` sebagai paragraph.

Tag adalah notasi markup seperti `<p>` dan `</p>`. Elemen mencakup tag serta konten yang berada di antaranya, misalnya `<p>Isi paragraf.</p>`. Untuk objective Lesson ini, peserta cukup mengenali elemen yang diperlihatkan dan membedakan metadata di `head` dari konten di `body`.

### Supporting element — Lesson Summary

Browser digunakan untuk mengakses dan menampilkan halaman web. HTML adalah markup language yang menyusun struktur dan makna konten halaman. Dalam dokumen HTML sederhana, `head` menyimpan metadata dokumen, sedangkan `body` berisi konten halaman seperti heading dan paragraph.

## 5. Example and Practice with Expected Answer

### Core component 4 — Example

Contoh berikut memperlihatkan satu dokumen HTML sederhana. Kode ini ditinjau secara statis untuk konsistensi struktur dan penjelasan, tetapi tidak dijalankan di browser atau validator HTML.

```html
<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="UTF-8">
    <title>Mengenal Struktur Dokumen HTML</title>
  </head>
  <body>
    <h1>Halaman Web Pertama</h1>
    <p>HTML menyusun struktur dan makna konten pada halaman web.</p>
  </body>
</html>
```

Penjelasan bagian:

| Kode | Fungsi dalam contoh |
|---|---|
| `<!DOCTYPE html>` | Menyatakan bahwa dokumen menggunakan HTML modern. |
| `<html lang="id">` | Membungkus dokumen; `lang="id"` menyatakan bahasa utama dokumen sebagai Bahasa Indonesia. |
| `<head>` | Membungkus informasi tentang dokumen yang bukan isi utama halaman. |
| `<meta charset="UTF-8">` | Menyatakan pengodean karakter dokumen. |
| `<title>…</title>` | Memberi judul dokumen yang umumnya ditampilkan pada tab browser. |
| `<body>` | Membungkus konten halaman. |
| `<h1>…</h1>` | Menandai heading utama pada contoh. |
| `<p>…</p>` | Menandai sebuah paragraph. |

Browser memproses struktur ini dan menampilkan heading serta paragraph sebagai konten halaman. Elemen di `head` memberi informasi dokumen; elemen di `body` memuat konten yang menjadi bagian halaman. Contoh tidak menggunakan CSS atau JavaScript.

### Core component 5 — Practice / Learning Activities

#### A. Practice Instructions

Baca dokumen berikut. Tanpa memasang software, jawab pertanyaan dengan merujuk pada tag dan bagian yang terlihat. Kerjakan sendiri sebelum membuka answer key.

#### B. Supplied document and tasks

```html
<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="UTF-8">
    <title>Perpustakaan Sekolah</title>
  </head>
  <body>
    <h1>Perpustakaan Sekolah</h1>
    <p>Perpustakaan menyediakan buku untuk dibaca.</p>
  </body>
</html>
```

Jawab pertanyaan berikut:

1. Apa peran HTML dalam dokumen ini?
2. Elemen mana yang membungkus metadata dokumen? Sebutkan satu contoh metadata di dalamnya.
3. Bagian mana yang membungkus konten halaman?
4. Tag mana yang menandai heading utama dan paragraph?
5. Apakah `<title>` dan `<h1>` memiliki fungsi yang sama? Jelaskan singkat.

#### C. Expected Answer / Answer Key

1. HTML menandai struktur dan makna konten. Browser membaca markup tersebut untuk memproses dan menampilkan bagian halaman.
2. `<head>` membungkus metadata. Contohnya `<title>Perpustakaan Sekolah</title>`; `<meta charset="UTF-8">` juga merupakan informasi metadata.
3. `<body>` membungkus konten halaman.
4. `<h1>` menandai heading utama dan `<p>` menandai paragraph.
5. Tidak. `<title>` memberi judul dokumen yang umumnya terlihat pada tab browser; `<h1>` adalah heading utama yang menjadi bagian konten halaman di `body`.

#### D. Self-Check

Peserta dapat menjawab “ya” untuk setiap pernyataan berikut setelah menyelesaikan latihan:

- Saya dapat menjelaskan bahwa HTML menyusun struktur dan makna konten halaman.
- Saya dapat membedakan peran browser dari peran HTML.
- Saya dapat menjelaskan bahwa `<head>` berisi informasi dokumen dan `<body>` membungkus konten halaman.
- Saya dapat menemukan `<!DOCTYPE html>`, `<html>`, `<title>`, `<h1>`, dan `<p>` pada dokumen yang disediakan.
- Saya dapat membedakan fungsi `<title>` dan `<h1>` dalam contoh.

Self-check ini adalah alat refleksi peserta. Ia bukan validator sistem, bukan bukti penyelesaian Lesson, tidak tersimpan di aplikasi, dan tidak mengimplementasikan atau memenuhi K-41.

## 6. Supporting Resource Status

| Resource | Status | Learner-facing handling |
|---|---|---|
| `video1.mp4` | `UNVERIFIED — OPTIONAL — NOT APPROVED AS AVAILABLE` | Tidak ditautkan sebagai resource yang tersedia dan tidak menjadi prasyarat. Konten dan latihan di atas dapat digunakan tanpa video. |
| Other external resource | Tidak ada yang ditambahkan. | Tidak ada URL atau sumber eksternal yang diklaim telah diperiksa. |

Nilai `video_file` dalam curriculum source hanya menunjukkan nama file kandidat. Nilai itu tidak membuktikan keberadaan file, locator yang sah, kesiapan delivery, atau persetujuan penggunaan. TF10 tidak membuat locator atau metadata resource baru. LessonResource tetap menjadi satu-satunya representasi supporting File/URL menurut baseline yang berlaku.

## 7. Technical Review Findings

Pemeriksaan teknis berikut dilakukan satu kali secara statis terhadap draf pada dokumen ini. Tidak ada kode yang dijalankan, HTML validator yang digunakan, browser yang dibuka, atau validasi eksternal yang dilakukan.

### 7.1 Review criteria and result

| Criterion | Static review result |
|---|---|
| Definisi web dan browser | Konsisten: browser dijelaskan sebagai perangkat lunak untuk mengakses/memproses/menampilkan sumber web; browser tidak disamakan dengan HTML. |
| Peran dan istilah HTML | HTML dijelaskan sebagai markup language yang menyusun struktur dan makna konten, tidak disebut sebagai bahasa pemrograman. |
| Struktur dan fungsi elemen | Penjelasan `DOCTYPE`, `html`, `head`, `meta charset`, `title`, `body`, `h1`, dan `p` konsisten dengan pemakaiannya dalam kode contoh. |
| Kode dengan penjelasan | Elemen yang digunakan dalam kedua code block dijelaskan pada materi atau answer key; indentation konsisten. |
| Jawaban latihan | Setiap pertanyaan memiliki jawaban acuan yang sesuai dengan dokumen yang diberikan. |
| Objective alignment | Objective pertama didukung Section 1–2 dan Practice question 1; objective kedua didukung Section 3, Example, dan Practice questions 2–5. |
| Resource claims | Tidak ada klaim bahwa video atau resource eksternal tersedia. |

### 7.2 Findings by category

| Finding ID | Category | Description and evidence | Impact | Corrective action / disposition | Final status |
|---|---|---|---|---|---|
| — | Critical | `NONE FOUND IN THIS REVIEW` pada pemeriksaan statis draf. | Tidak ada kesalahan fundamental yang ditemukan dalam ruang lingkup pemeriksaan ini. | Tidak diperlukan. Pemeriksaan statis bukan sertifikasi atau validasi runtime. | No critical finding identified |
| — | Major | `NONE FOUND IN THIS REVIEW` pada pemeriksaan statis draf. | Tidak ada kekurangan material yang ditemukan yang mencegah kedua objective diajarkan melalui draf ini. | Cakupan dan kecukupan instruksional tetap perlu ditinjau PO/SME. | No major finding identified |
| — | Minor | `NONE FOUND IN THIS REVIEW` setelah satu siklus pemeriksaan dan perbaikan editorial. | Tidak ada koreksi minor tertunda yang teridentifikasi dalam review ini. | Tidak diperlukan saat ini. | No minor finding identified |
| TF10-INFO-01 | Informational | HTML code block diperiksa secara manual; tidak dijalankan di browser atau diperiksa validator HTML. | Perilaku runtime, rendering lintas-browser, dan validasi mesin tidak dibuktikan. | Pertahankan sebagai batasan; PO/SME dapat memeriksa contoh dalam proses review berikutnya. | OPEN — NOT VERIFIED by runtime/tool |
| TF10-INFO-02 | Informational | TF09 menyatakan SME validation masih OPEN; sumber yang diperiksa tidak mengidentifikasi reviewer SME untuk pilot ini. | Ketepatan teknis dan kecocokan pedagogis belum divalidasi independen. | Ajukan draf untuk review SME ketika reviewer dan proses tersedia; jangan mengklaim sign-off. | OPEN — SME validation not evidenced |

Hasil ini hanya AI-assisted static technical review berdasarkan isi dan kriteria yang didokumentasikan. Hasil tersebut bukan independent expert validation, external technical certification, PO approval, atau approval untuk publikasi.

## 8. Editorial Review Findings

### Core component 7 — Editorial and Content Review (internal record; not learner-facing)

Editorial and Content Review tetap merupakan salah satu dari tujuh core components yang disetujui melalui TF09-PO-01. Komponen ini direpresentasikan sebagai catatan authoring dan review internal pada bagian ini, bukan sebagai materi untuk peserta. Section 4 berisi learner-facing content dan supporting elements; core components 4–6 disajikan pada Sections 5–6; catatan untuk core component 7 berada di sini. Lesson Overview, Prerequisites, Instructions / Learning Guidance, dan Lesson Summary adalah supporting elements, bukan core components tambahan.

**Authoring status:** `DRAFT — FOR PO REVIEW`.  
**Editorial review status:** AI-assisted editorial review terdokumentasi di bawah; bukan PO approval.  
**SME validation:** `NOT VERIFIED`; sumber yang diperiksa tidak mengidentifikasi reviewer SME atau bukti validasi independen.  
**Review limitation:** Objective wording dan cakupan belum divalidasi SME; pemeriksaan ini tidak menyatakan konten `Approved` atau `Published`. Workflow operasional, aktor berwenang, dan bukti approval tetap mengikuti TF09-PO-07 dan OPEN register.

| Review area | Result |
|---|---|
| Objective alignment | Dua objective dipertahankan terpisah. Isi Section 1–2 menjelaskan peran HTML; Section 3 dan Example mengenalkan bagian dokumen; latihan menguji keduanya. |
| Instructional consistency | Urutan bergerak dari web/browser ke HTML, lalu ke struktur dokumen. Guidance meminta peserta membaca materi dan contoh sebelum latihan. |
| Beginner readability | Istilah *markup language*, browser, elemen, tag, metadata, dan paragraph dijelaskan dalam konteks penggunaannya. Prasyarat tidak meminta pengalaman HTML atau instalasi. |
| Content completeness | Overview, dua objective, prerequisites, guidance, core content, tiga instructional sections, example, practice instructions/tasks, answer key, self-check, resource status, editorial record, dan summary tersedia. |
| Terminology consistency | `head` disebut metadata/informasi dokumen; `body` disebut pembungkus konten halaman; browser dibedakan dari dokumen HTML. |
| Scope compliance | Materi terbatas pada pengenalan web dan HTML. Tidak ada contoh CSS, JavaScript, instalasi, quiz/project mapping, atau klaim penyelesaian otomatis. |
| Component classification | Tujuh core components tetap dikenali. Overview, prerequisites, learning guidance, dan summary dilabel sebagai supporting elements, bukan komponen inti tambahan. |

**Editorial conclusion:** Dalam batas review statis ini, draf konsisten secara internal dan dapat diajukan kepada PO untuk ditinjau. Kesimpulan ini tidak menyatakan bahwa konten telah disetujui atau bahwa pembaca pemula/SME telah mengujinya.

## 9. Open Decisions and Limitations

| Item | Classification | Status | Impact / next handling |
|---|---|---|---|
| Cakupan CSS untuk S1-M1 dan Program 01 | Non-blocking; keputusan cakupan telah ditetapkan | `APPROVED PO DECISION — TF10-PO-01`; perencanaan Lesson berikutnya tetap `OPEN` | S1-M1 tetap berfokus pada pengenalan web dan HTML tanpa materi CSS; judul Program HTML & CSS Fundamentals dan identitas S1-M1 tidak berubah. Pengenalan CSS ditempatkan pada Lesson berikutnya. Materi, objective, outline, dan struktur Lesson berikutnya belum ditetapkan dan memerlukan perencanaan tersendiri. |
| SME reviewer dan validasi independen | Non-blocking for authoring; limitation for content approval | `OPEN — NOT VERIFIED` | Draf dapat disusun tanpa menunggu SME. SME validation belum dibuktikan; jangan menyebut draf tervalidasi atau disetujui ahli. |
| Akurasi runtime/rendering contoh HTML | Informational limitation | `NOT VERIFIED` | Pemeriksaan manual bukan pengganti HTML validator atau pemeriksaan browser. Tidak ada klaim kode dijalankan. |
| `video1.mp4` dan supporting resources | Non-blocking; optional resource dependency | `UNVERIFIED — OPTIONAL — NOT APPROVED AS AVAILABLE` | Draf tidak bergantung pada video dan tidak menambahkan locator eksternal yang belum diverifikasi. |
| Final wording/coverage objectives, detail pedagogis, dan penerimaan konten | Non-blocking for draft; review dependency | `OPEN — PO/SME REVIEW` | TF09 menyetujui pemisahan dan kerangka dua objective; persetujuan itu tidak sama dengan validasi wording final atau body lengkap. |
| Approval roles, review evidence, operational transitions, revision history, and retention | Non-blocking for this draft; governance dependency before operational workflow | `OPEN` under TF09-PO-07 | TF10 hanya mencatat status draf. Tidak ada aktor, proses, atau penyimpanan audit yang diasumsikan tersedia. |
| CurriculumVersion assignment, publication completeness, and publication readiness | Not required to author this draft; publication dependency | `NOT VERIFIED / OPEN` | Tidak ada CurriculumVersion atau status publikasi yang ditetapkan TF10. Program 01 publication readiness tidak diubah. |

Tidak ada blocker yang menghentikan penyusunan draf HTML ini. Keputusan PO tentang cakupan CSS S1-M1 telah disetujui melalui TF10-PO-01. Perencanaan detail Lesson berikutnya dan review PO/SME atas konten tetap merupakan pekerjaan lanjutan, tetapi tidak menghalangi penyerahan draf ini untuk ditinjau.

## 10. Decision and Approval Status

| Area | Status | Basis |
|---|---|---|
| TF09 baseline decisions | `APPROVED PO DECISION` | TF09-PO-01 through TF09-PO-07 are recorded in canonical TF09 Revision 0.2 and retained here without change. |
| TF10-PO-01 — CSS Scope | `APPROVED PO DECISION` | S1-M1 remains web/HTML-focused; CSS is placed in the next Program 01 Lesson; Program title and S1-M1 identity remain unchanged. Details for the next Lesson are not decided and require separate planning. |
| Acceptance of S1-M1 Pilot Content Baseline | `ACCEPTED BY PO AS PILOT BASELINE — CONTENT REMAINS DRAFT` | The PO accepts the authored content for `html-css-fundamentals-s1-m1` — Pengenalan Web & HTML as the Program 01 pilot baseline. This is not final content approval, SME validation, publication approval, or implementation evidence, and authorizes no automatic Gate transition. |
| TF10 learner-facing content | `DRAFT` | The content remains a draft despite its acceptance as the pilot baseline. |
| Technical review | `AI-ASSISTED STATIC REVIEW COMPLETED` | Review criteria and findings are recorded in section 7; no execution or external validation occurred. |
| Editorial review | `DOCUMENTED — DRAFT REVIEW` | Internal consistency/readability/scope review is recorded in section 8; no PO/SME approval is implied. |
| Final PO approval of TF10 content | `NOT GRANTED — DRAFT` | Baseline acceptance above does not constitute final content approval. |
| SME validation | `NOT VERIFIED` | No SME reviewer or validation record was identified in the inspected sources. |
| Publication approval/status | `NOT VERIFIED — NOT CLAIMED` | TF10 neither assigns a CurriculumVersion nor changes publication state. |
| K-41 completion behavior | `NOT YET IMPLEMENTED` | This document does not define completion evidence or implement validators. |

No `APPROVED` or `PUBLISHED` status is claimed for the TF10 document or its content. Editorial `Approved` and effective `Published` retain the meaning and boundaries in TF09-PO-07.

## 11. Gate Status

TF10 preserves the Gate baseline recorded in TF09 Revision 0.2:

| Gate | Status |
|---|---|
| Gate 1 | APPROVED |
| Gate 2 | OPEN |
| Gate 3 | BLOCKED |
| Gate 4 | BLOCKED |
| Gate 5 | BLOCKED |
| Gate 6 | NOT STARTED |

Completing this content draft and its static review does not automatically open a later Gate. K-41 validators remain `NOT YET IMPLEMENTED`. Lesson completion is not operationally established by the presence of draft content, an example, a practice answer, or a self-check. Program publication readiness remains subject to its existing editorial and governance requirements.

## 12. Change Log

| Field | Record |
|---|---|
| Document version | 1.0 |
| Creation date | 2026-12-01 |
| Scope of changes | Created one TF10 draft containing pilot Lesson content, HTML example, independent practice, answer key, self-check, resource status, and one documented AI-assisted static technical/editorial review cycle. |
| Additional PO decision recorded | 2026-12-01 — TF10-PO-01 approved the CSS scope: exclude CSS from S1-M1 and introduce it in the next Program 01 Lesson, while retaining the Program title and S1-M1 identity; detailed next-Lesson planning remains outstanding. Documentation updates were limited to Sections 1, 2.2, 9, 10, and this Change Log entry. |
| PO baseline acceptance recorded | 2026-12-01 — The PO accepted the authored content for `html-css-fundamentals-s1-m1` — Pengenalan Web & HTML as the Program 01 pilot baseline. Content remains `DRAFT`; this acceptance is not final content approval, SME validation, publication approval, implementation evidence, or authorization for automatic Gate transition. No new decision ID was assigned. |
| Sources used | TF08 Content Standard and Pilot; TF09 Revision 0.2; Phase 04.1 Technical Design; Phase 04.1 Technical Blueprint; `data/curriculum/learning_roadmap.json`. See section 2 for boundaries. |
| Review performed | One static review of technical consistency, objective alignment, instructional progression, completeness, terminology, and scope. No runtime or independent review was performed. |
| Known limitations | SME validation, PO approval, browser/validator execution, video/resource verification, CurriculumVersion/publication state, and operational editorial governance remain unverified or open as applicable. |
| Unchanged documents | TF08 `PHASE_04_1_PROGRAM_01_CONTENT_STANDARD_AND_PILOT.md`, TF09 Revision 0.2 canonical document, and TF09 Revision 0.1 archive were not modified. No other document, source file, database, schema, migration, seeder, test, or build artifact was changed. |

