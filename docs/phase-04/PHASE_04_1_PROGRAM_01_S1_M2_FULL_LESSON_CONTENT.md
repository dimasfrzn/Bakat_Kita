# Phase 04.1 — Program 01 S1-M2: Teks, Link, dan Gambar

## 1. Document Metadata and Status

**Document ID:** `PHASE_04_1_PROGRAM_01_S1_M2_FULL_LESSON_CONTENT`  
**Document version:** 1.0  
**Date:** 2026-12-02  
**Status:** `DRAFT — FOR PO REVIEW`  
**Lesson ID:** `html-css-fundamentals-s1-m2`  
**Program:** Program 01 — HTML & CSS Fundamentals  
**Stage:** Stage 1 — Dasar HTML (`html-css-fundamentals-s1`)  
**Stage-local order:** 2, after S1-M1  
**Source title:** Teks, Link, dan Gambar

This is a first-draft learner-facing content package for PO review and later SME review. It is not final approved or published content. The source identity and metadata are reproduced for reference and are not changed by this document.

### Approved decisions and content boundary

| Decision / baseline | Preserved meaning | Status |
|---|---|---|
| S1-M2 content-scope reconciliation (2026-12-01) | Retain HTML learning about text, links, and images, then introduce introductory CSS in this same Lesson. Preserve source identity/title/Stage/order; metadata changes require separate authorization. | `APPROVED PO DECISION` |
| TF11-PO-01 — S1-M2 Learning Objectives Simplification (2026-12-02) | Retain exactly two objectives and their exact wordings in Section 4. Selector, declaration, property, and value are instructional content and supporting indicators, not separate primary demands in LO 2. | `APPROVED PO DECISION` |
| TF12-PO-01 — Approval of S1-M2 Instructional Structure (2026-12-02) | Preserve Section A — HTML Text, Links, and Images; Section B — From HTML Content to CSS Presentation; Section C — Reading and Relating a Simple CSS Rule, in that order. | `APPROVED PO DECISION`; detailed content was not thereby approved. |
| TF09-PO-01 | Preserve seven core components: Learning Objectives; Core Learning Content; Instructional Material Sections; Examples; Practice / Learning Activities; Supporting Resources; Editorial and Content Review. Lesson Overview, Prerequisites, Instructions / Learning Guidance, and Lesson Summary are supporting elements. | `APPROVED PO DECISION` |
| TF09-PO-02 through TF09-PO-07 | Preserve the approved S1-M1 objective separation, outline, prerequisites, example/practice approach, optional-video boundary, and conceptual editorial sequence recorded in TF09/TF10. These do not establish additional S1-M2 objectives or prerequisites. | `APPROVED PO DECISION` |
| TF10-PO-01 | CSS is excluded from S1-M1 and introduced in the next Program 01 Lesson. | `APPROVED PO DECISION` |
| S1-M1 pilot baseline acceptance | S1-M1 was accepted as the pilot baseline; its content status remains `DRAFT`. Acceptance is not final content approval, SME validation, or publication approval. | `APPROVED PO DECISION`, as recorded in TF10. |

All learner-facing content, examples, practice, answers, and editorial checklist entries in this document are `PROPOSED — FOR PO REVIEW` unless explicitly labeled as an approved baseline. This draft does not claim SME validation, final Lesson approval, publication readiness, physical Lesson-to-Module association, implementation, or database evidence.

## 2. Ikhtisar Lesson

Pada Lesson ini, Anda akan mengenali beberapa elemen HTML yang digunakan untuk menampilkan teks, link, dan gambar. Setelah memahami contoh HTML tersebut, Anda akan membaca satu aturan CSS sederhana untuk mengetahui elemen mana yang dituju dan perubahan tampilan apa yang diminta.

### Komponen inti: Tujuan Pembelajaran (Learning Objectives)

Tujuan pembelajaran resmi ditampilkan pada Section 4. Wording bahasa Inggrisnya disalin persis dari keputusan PO TF11-PO-01.

### Komponen inti: Materi Pembelajaran Inti (Core Learning Content)

Materi inti disampaikan melalui Section A, B, dan C sesuai struktur yang disetujui PO melalui TF12-PO-01.

## 3. Prasyarat dan Panduan Belajar

### Elemen pendukung: Prasyarat

**Status: `OPEN — REQUIRES PO DECISION` / `NOT VERIFIED`.** Belum ada keputusan yang menetapkan prasyarat S1-M2. Keputusan prasyarat S1-M1 tidak otomatis berlaku untuk S1-M2. Urutan sumber setelah S1-M1 juga tidak membuktikan bahwa penyelesaian S1-M1 diwajibkan oleh sistem.

### Elemen pendukung: Instruksi / Panduan Belajar

Baca contoh HTML dari atas ke bawah. Gunakan penjelasan untuk mencocokkan setiap elemen dengan konten yang diwakilinya. Setelah bagian CSS, coba jawab latihan secara mandiri sebelum membaca kunci jawaban. Semua contoh dapat dipahami dari teks yang disediakan; Anda tidak diminta memasang atau menjalankan perangkat lunak.

Kode pada Lesson ini merupakan contoh pembelajaran. Alamat tujuan link dan nama berkas gambar yang ditampilkan adalah placeholder, bukan resource yang telah diverifikasi.

## 4. Tujuan Pembelajaran

Wording bahasa Inggris berikut merupakan `APPROVED PO DECISION` berdasarkan TF11-PO-01. Wording tersebut ditampilkan tanpa diubah, dipecah, digabung, atau ditambah.

**LO 1**

> Given a supplied HTML snippet, identify the elements that represent a heading, paragraph, link, and image.

**LO 2**

> Given supplied HTML and one simple CSS rule, explain which HTML element the rule targets and describe the presentation change it specifies.

Selector, declaration, property, dan value diperkenalkan sebagai materi instruksional dan indikator belajar pendukung. Keempat istilah tersebut bukan objective tambahan atau tuntutan utama yang terpisah dalam LO 2.

**Komponen inti: Bagian Materi Instruksional (Instructional Material Sections).** Sections A, B, dan C adalah bagian instruksional berurutan yang disetujui melalui TF12-PO-01; penjelasan di dalamnya membentuk Materi Pembelajaran Inti.

## 5. Section A — HTML Text, Links, and Images

**Komponen inti: Materi Pembelajaran Inti (Core Learning Content).** Urutan dan judul section disetujui melalui TF12-PO-01. Penjelasan dan contoh di bawah berstatus `PROPOSED — FOR PO REVIEW` dan menyiapkan Anda untuk LO 1.

Tag adalah nama markup yang ditulis di antara tanda kurung sudut, seperti `<p>`. Element adalah bagian dokumen yang ditandai dan memiliki peran tertentu. Beberapa elemen membungkus konten, seperti `<p>` dan `<a>`, sedangkan `<img>` merepresentasikan gambar dan tidak membungkus konten. **Atribut** adalah informasi tambahan yang ditulis di dalam tag; misalnya, `href` pada link dan `src` pada gambar memberi informasi tujuan atau sumber pada contoh ini.

HTML menggunakan elemen untuk menandai bagian-bagian dokumen. Sebuah elemen dapat mewakili heading, paragraf, link, atau gambar. Nama yang ditulis di antara tanda kurung sudut pada contoh disebut tag; tag membantu kita mengenali elemennya. Perhatikan contoh terlebih dahulu, lalu gunakan penjelasan berikut untuk membaca baris yang sama.

### 5.1 Mengenali heading

Heading adalah judul yang menamai atau memperkenalkan topik pada halaman. Pada contoh ini, `<h1>` adalah elemen heading, sedangkan teks di antara tag tersebut—“Belajar Web”—adalah teks judulnya. Untuk mengidentifikasi heading, tunjuk elemen `<h1>` pada contoh.

### 5.2 Mengenali paragraf

Elemen paragraf mengelompokkan teks sebagai satu paragraf. Pada contoh, elemen `<p>` berisi kalimat “Hari ini kita mengenal isi halaman.” Tag tersebut membantu kita mengenali teks mana yang menjadi paragraf.

### 5.3 Mengenali link

Link menghubungkan teks pada halaman dengan suatu tujuan. Elemen `<a>` adalah elemen link. Teks yang terlihat pada contoh adalah “Buka panduan.” Atribut `href` menyimpan tujuan yang terkait dengan link. Nilai `/panduan` hanya placeholder untuk contoh; nilai itu bukan resource nyata atau terverifikasi. Bedakan tiga hal: elemen `<a>`, teks link yang terlihat, dan tujuan yang ditulis pada `href`.

### 5.4 Mengenali gambar

Elemen `<img>` mewakili gambar dalam dokumen. Atribut `src` menyebutkan sumber gambar. Agar gambar dapat ditampilkan, sumber tersebut harus merujuk pada resource gambar yang tersedia. Pada contoh ini, `contoh-gambar.png` adalah path placeholder, bukan file yang sudah diverifikasi.

Atribut `alt` berisi teks alternatif untuk gambar, seperti “Ilustrasi belajar” pada contoh ini. Teknologi bantu seperti screen reader dapat menggunakan teks ini untuk menyampaikan informasi tentang gambar. Teks alternatif juga dapat ditampilkan ketika gambar gagal dimuat. Nama placeholder tidak membuktikan bahwa file gambar benar-benar tersedia.

### 5.5 Cek pemahaman Section A

Perhatikan contoh HTML yang sama pada Section 8, lalu jawab pertanyaan berikut:

1. Elemen mana yang mewakili heading?
2. Elemen mana yang berisi teks paragraf?
3. Elemen mana yang merupakan link? Teks apa yang terlihat sebagai teks link, dan di mana tujuan ilustratifnya ditulis?
4. Elemen mana yang mewakili gambar? Atribut mana yang menyebutkan sumbernya?

**Kunci singkat:** `<h1>` mewakili heading; `<p>` berisi paragraf; `<a>` adalah elemen link, “Buka panduan” adalah teks yang terlihat, dan `href` berisi tujuan ilustratif `/panduan`; `<img>` mewakili gambar dan `src` menyebutkan sumber `contoh-gambar.png`.

**Koreksi untuk jawaban yang sering keliru:** Jika Anda menyebut `/panduan` sebagai elemen link, ingat bahwa itu nilai tujuan, sedangkan elemennya adalah `<a>`. Jika Anda menyebut `contoh-gambar.png` sebagai elemen gambar, ingat bahwa itu path sumber, sedangkan elemennya adalah `<img>`.

## 6. Section B — From HTML Content to CSS Presentation

**Komponen inti: Materi Pembelajaran Inti (Core Learning Content).** Judul section ini dan posisinya setelah Section A disetujui melalui TF12-PO-01. Jembatan dan penjelasannya berstatus `PROPOSED — FOR PO REVIEW`; section ini mendukung LO 2 dan tidak menambahkan objective.

Pada contoh, HTML menunjukkan heading, paragraf, link, dan gambar. HTML juga berisi teks “Hari ini kita mengenal isi halaman.” Teks tersebut tetap berada dalam elemen paragraf.

CSS diperkenalkan setelah Anda mengenali elemen HTML karena aturan CSS merujuk pada elemen yang sudah dapat Anda temukan. Aturan pada Section C merujuk pada elemen paragraf. Aturan itu menentukan perubahan tampilan untuk elemen tersebut; aturan itu tidak mengganti paragraf atau menulis ulang kata-katanya.

Perhatikan perbedaannya:

- HTML pada contoh menandai konten halaman dan elemen yang mewakilinya.
- CSS pada contoh menentukan bagaimana paragraf yang menjadi sasaran ditampilkan.

### Cek pemahaman Section B

1. Elemen mana pada HTML yang berisi kalimat “Hari ini kita mengenal isi halaman”?
2. Apakah aturan CSS mengganti kalimat itu, atau menentukan perubahan tampilan untuk elemennya?

**Kunci singkat:** Elemen `<p>` berisi kalimat tersebut. Aturan CSS menentukan perubahan tampilan untuk paragraf; aturan itu tidak mengganti atau menulis ulang kalimatnya.

## 7. Section C — Reading and Relating a Simple CSS Rule

**Komponen inti: Materi Pembelajaran Inti (Core Learning Content).** Judul section ini dan posisinya setelah Sections A dan B disetujui melalui TF12-PO-01. Penjelasan dan aturan yang dipilih berstatus `PROPOSED — FOR PO REVIEW`. Kinerja utama peserta mengikuti wording LO 2 yang telah disetujui.

Baca satu aturan CSS berikut bersama contoh HTML pada Section 8:

```css
p {
  color: navy;
}
```

Aturan CSS ini memiliki selector dan blok yang berisi sebuah declaration. **Selector** adalah bagian yang menunjukkan sasaran aturan. Di sini, `p` cocok dengan elemen paragraf pada HTML yang disediakan.

Baris `color: navy;` disebut **declaration**: baris ini menyatakan pengaturan tampilan. **Property**-nya adalah `color`, yaitu aspek yang diatur. **Value**-nya adalah `navy`, yaitu nilai untuk property tersebut. Pada contoh ini, aturan menentukan warna teks navy untuk paragraf.

Nama-nama bagian aturan ini membantu Anda memahami contoh. Mengidentifikasi keempat bagian tersebut bukan empat tujuan utama yang terpisah. Untuk LO 2, fokuslah pada elemen sasaran dan perubahan tampilan yang ditentukan aturan.

### Interpretasi terpandu — LO 2

Gunakan HTML dan aturan yang disediakan untuk menjawab dua pertanyaan sesuai LO 2:

1. **Elemen HTML mana yang menjadi sasaran aturan ini?** Selector-nya adalah `p`, dan HTML yang disediakan memiliki satu elemen paragraf, `<p>`. Jadi, aturan tersebut menyasar paragraf itu.
2. **Perubahan tampilan apa yang ditentukan aturan ini?** Declaration mengatur `color` menjadi `navy`. Aturan menentukan warna teks navy untuk paragraf; kata-kata dalam paragraf tidak berubah.

**Cek pemahaman:** Jika teks paragraf tetap sama, apa yang diubah aturan tersebut? **Jawaban yang diharapkan:** Aturan menentukan perubahan cara teks paragraf ditampilkan—warnanya—bukan kata-kata dalam paragraf.

## 8. Contoh Terpadu

**Core component: Examples.** Contoh terpadu ini berstatus `PROPOSED — FOR PO REVIEW`, bukan materi learner-facing final yang telah disetujui. Contoh yang sama digunakan pada Sections A, B, dan C agar aturan CSS dapat dikaitkan dengan HTML yang sudah dibahas.

```html
<h1>Belajar Web</h1>
<p>Hari ini kita mengenal isi halaman.</p>
<a href="/panduan">Buka panduan</a>
<img src="contoh-gambar.png" alt="Ilustrasi belajar">
```

Tujuan link `/panduan` dan sumber gambar `contoh-gambar.png` adalah placeholder ilustratif, bukan URL atau file yang telah diverifikasi. Teks alternatif pada `alt` adalah “Ilustrasi belajar”. Gambar nyata hanya dapat ditampilkan jika `src` merujuk pada resource gambar yang tersedia.

Satu aturan CSS yang diusulkan untuk snippet yang sama adalah:

```css
p {
  color: navy;
}
```

Pada snippet ini, `p` cocok dengan elemen paragraf. Aturan menentukan warna teks navy untuk paragraf tersebut. Kalimat pada HTML tetap sama. Kode ini tidak dijalankan atau diuji di browser.

## 9. Latihan Mandiri dan Kunci Jawaban

**Komponen inti: Praktik / Aktivitas Pembelajaran (Practice / Learning Activities).** Aktivitas dan umpan balik di bawah berstatus `PROPOSED — FOR PO REVIEW`. Semuanya menggunakan contoh terpadu dari Section 8 dan tidak memerlukan eksekusi perangkat lunak.

### Latihan Mandiri 1 — LO 1: Mengenali elemen HTML

**Petunjuk:** Perhatikan snippet HTML pada Section 8. Lengkapi tabel dengan menuliskan elemen yang mewakili setiap item. Anda boleh menuliskan nama tag atau menyalin baris yang sesuai.

| Item yang diidentifikasi | Jawaban Anda |
|---|---|
| Judul (heading) | |
| Paragraf | |
| Link | |
| Gambar | |

**Format jawaban:** Empat jawaban, satu untuk setiap baris.

**Kunci jawaban dan penjelasan:**

| Unsur | Jawaban yang diharapkan | Penjelasan |
|---|---|---|
| Judul (heading) | `<h1>` — `<h1>Belajar Web</h1>` | `<h1>` adalah elemen yang mewakili heading pada contoh ini. |
| Paragraf | `<p>` — `<p>Hari ini kita mengenal isi halaman.</p>` | `<p>` berisi teks paragraf. |
| Link | `<a>` — `<a href="/panduan">Buka panduan</a>` | `<a>` adalah elemen link. “Buka panduan” adalah teksnya; `/panduan` adalah tujuan ilustratif pada `href`. |
| Gambar | `<img>` — `<img src="contoh-gambar.png" alt="Ilustrasi belajar">` | `<img>` mewakili gambar. `src` menyebutkan sumber ilustratif; hal ini tidak membuktikan file tersedia. `alt` berisi “Ilustrasi belajar”. |

**Umpan balik untuk jawaban yang sering keliru:**

- Jika Anda menjawab `/panduan` sebagai elemen link, itu adalah nilai tujuan. Elemen link-nya adalah `<a>`.
- Jika Anda menjawab “Buka panduan” sebagai elemen link, kata-kata itu adalah teks link yang terlihat. Elemennya adalah `<a>`.
- Jika Anda menjawab `contoh-gambar.png` sebagai elemen gambar, itu adalah path sumber placeholder. Elemen gambarnya adalah `<img>`.
- Jika Anda hanya menyalin teks di dalam elemen, cari tag yang menandai elemen pembungkus teks tersebut.

### Latihan Mandiri 2 — LO 2: Menjelaskan aturan CSS dalam konteks

**Petunjuk:** Gunakan snippet HTML yang sama pada Section 8 dan satu aturan CSS berikut:

```css
p {
  color: navy;
}
```

Jawab kedua pertanyaan berikut:

1. Elemen HTML mana yang menjadi sasaran aturan ini?
2. Perubahan tampilan apa yang ditentukan aturan ini?

**Format jawaban:** Tulis satu atau dua kalimat yang menyebutkan elemen sasaran dan menjelaskan perubahan tampilan yang ditentukan.

**Kunci jawaban dan penjelasan:**

1. Aturan menyasar elemen paragraf, `<p>`, karena selector `p` cocok dengan paragraf pada HTML yang disediakan.
2. Aturan menentukan warna teks navy untuk paragraf tersebut. Property-nya adalah `color` dan value-nya `navy`; aturan tidak mengganti atau menulis ulang teks paragraf.

**Umpan balik untuk jawaban yang sering keliru:**

- Jika Anda menyebut `<h1>` atau `<a>`, cocokkan selector `p` dengan tag pada HTML yang disediakan. Aturan menyasar elemen paragraf.
- Jika Anda mengatakan kata-kata dalam paragraf berubah, baca kembali declaration-nya. Aturan menentukan perubahan warna, bukan teks yang berbeda.
- Jika Anda menjelaskan perubahan selain warna teks, periksa bahwa aturan hanya memuat property `color` dengan value `navy`.

**Cek pembelajaran pendukung (opsional):** Identifikasi selector (`p`), declaration (`color: navy;`), property (`color`), dan value (`navy`). Cek ini mendukung pemahaman; ini bukan objective utama terpisah atau tuntutan wajib tambahan untuk LO 2.

Aktivitas dan jawaban ini hanya untuk latihan. Semuanya tidak menetapkan Quiz, Project, kriteria penyelesaian, validator LessonProgress, perilaku penyimpanan penyelesaian, atau bukti K-41.

## 10. Ringkasan Lesson

Dalam Lesson ini, Anda mengidentifikasi heading, paragraf, link, dan gambar pada HTML yang disediakan. Anda membedakan elemen link dari teks dan tujuan ilustratifnya, serta elemen gambar dari path sumbernya. Anda juga membaca satu aturan CSS dalam konteks: selector-nya menyasar paragraf dan aturan tersebut menentukan warna teks navy untuk paragraf itu. Konten HTML tetap sama; CSS menentukan tampilannya.

## 11. Sumber Pendukung

**Komponen inti: Sumber Pendukung (Supporting Resources).** Tidak ada URL eksternal atau file yang dipilih atau diverifikasi untuk draft ini. `video1.mp4` tetap opsional dan belum diverifikasi atau disetujui sebagai resource yang tersedia. Lesson ini ditulis agar dapat dipahami dari teks dan contoh yang disediakan tanpa video atau resource eksternal.

String contoh `/panduan` dan `contoh-gambar.png` adalah placeholder dalam kode, bukan resource peserta atau locator yang telah diverifikasi. Resource yang dipilih kemudian perlu diperiksa sumber, hak penggunaan, locator, relevansi, dan ketersediaannya sesuai standar yang berlaku.

## 12. Editorial and Content Review

**Core component: Editorial and Content Review.** This is a proposed checklist for PO/SME review. Checkboxes are not evidence that a review has been completed.

| Review item | Draft check / status |
|---|---|
| Exact LO 1 and LO 2 wording matches TF11-PO-01. | [x] Checked against the approved wording for this draft. |
| Lesson follows approved Section A, B, C order and HTML-first/CSS-second sequence. | [x] Checked for this draft. |
| HTML terms and examples correctly identify heading, paragraph, link, and image. | [ ] Requires technical review before final approval. |
| CSS selector, declaration, property, value, target, and specified change are explained consistently. | [ ] Requires technical review before final approval. |
| The integrated HTML/CSS example is internally consistent; the selector matches the paragraph. | [x] Checked statically in this draft; not executed or browser-tested. |
| Objectives align with explanations, examples, practices, and answer keys. | [x] Checked for planned alignment; learner effectiveness is not verified. |
| Indonesian wording is clear and beginner-appropriate. | [ ] Requires PO and suitable SME/editorial review. |
| Practice tasks and feedback align to the approved objectives; rule-part check remains supporting. | [x] Checked for this draft; final practice approval remains open. |
| Content avoids advanced/out-of-scope topics and does not add an objective. | [x] Checked for this draft. |
| Supporting resources and any actual URL/file are verified. | [ ] `NOT VERIFIED`; no resource is claimed as available. |
| SME review and validation. | [ ] `NOT VERIFIED`; no SME validation is claimed. |
| Final PO content approval. | [ ] `OPEN`; this document remains a draft. |
| Publication readiness and physical Lesson-to-Module association. | [ ] `NOT VERIFIED`; neither is claimed. |

The static checks above are limited to this document's internal consistency. They do not constitute independent technical validation, SME review, PO approval, runtime verification, or publication approval.

## 13. Open Decisions and Limitations

| Item | Status | Handling / limitation |
|---|---|---|
| S1-M2 prerequisites and mandatory progression from S1-M1 | `OPEN — REQUIRES PO DECISION` / `NOT VERIFIED` | No prerequisite or enforcement rule is invented. TF09-PO-04 sets S1-M1 prerequisites only. |
| Detailed instructional wording, examples, practice, evaluation, and feedback | `PROPOSED — FOR PO REVIEW` | This draft provides complete candidate content, but PO review is still required. The approved objectives and section structure do not approve these details. |
| Technical accuracy and beginner suitability | `OPEN — REQUIRES PO/SME REVIEW` | Static consistency review is not independent SME or learner validation. |
| Supporting resources, including `video1.mp4` | `NOT VERIFIED` | Video is optional; no resource availability or locator is claimed. |
| Final Lesson/content approval | `OPEN — REQUIRES PO DECISION` | This document remains `DRAFT — FOR PO REVIEW`. |
| Publication readiness and physical Lesson-to-Module association | `NOT VERIFIED` | No publication or database evidence is established by this authoring task. |
| Implementation and K-41 behavior | `NOT VERIFIED` / `NOT YET IMPLEMENTED` | No implementation, validator, or completion evidence is created or claimed. |

## 14. Gate and K-41 Preservation

| Gate | Preserved status |
|---|---|
| Gate 1 | APPROVED |
| Gate 2 | OPEN |
| Gate 3 | BLOCKED |
| Gate 4 | BLOCKED |
| Gate 5 | BLOCKED |
| Gate 6 | NOT STARTED |

K-41 remains `NOT YET IMPLEMENTED`. This draft creates no completion criteria, LessonProgress validator, Quiz/Project mapping, database behavior, implementation evidence, or Gate transition. The PO-accepted S1-M1 pilot baseline remains `DRAFT`; its acceptance is not final content approval, SME validation, or publication approval.

## 15. Change Log

| Field | Record |
|---|---|
| Document version | 1.0 |
| Creation date | 2026-12-02 |
| Scope | Authored the first complete learner-facing Indonesian draft for S1-M2, including its overview, learner guidance, Sections A–C, integrated example, two independent practices with answer keys, summary, resource status, editorial checklist, and open decisions. |
| Approval boundary | Preserved the exact objectives approved under TF11-PO-01 and the three-section structure approved under TF12-PO-01. All lesson prose, examples, and practice remain `PROPOSED — FOR PO REVIEW`; no final approval or publication is claimed. |
| Sources | TF11, TF12, S1-M2 planning document, TF10, TF09 Revision 0.2, and TF08. |
| Review performed | One focused static technical/editorial consistency review of objective wording, section order, example consistency, practice/answer alignment, scope, and governance. No code execution or external validation was performed. |
| Files changed | This TF13 document only. No other documentation, source metadata, curriculum JSON, application code, database, schema, migration, seeder, test, or build artifact was changed. |
