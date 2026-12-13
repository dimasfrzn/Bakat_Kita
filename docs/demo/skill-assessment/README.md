# Bank Soal Demo Skill Assessment BakatKita

Folder ini berisi **konten demo saja**. Bank sumber tidak dibaca langsung oleh API atau bundle UI; importer development memindahkan konten ke tabel existing dan endpoint membuat snapshot per attempt.

## File

- `question-bank-demo.json`: 128 pertanyaan dan opsi yang aman untuk peserta. Tidak memuat kunci jawaban.
- `answer-key-demo.json`: kunci dan penjelasan internal. Jangan kirim file ini ke browser, API peserta, atau bundle client.
- `question-bank-validation.json`: hasil pemeriksaan struktur, jumlah, referensi skill, opsi, kunci, duplikasi, dan distribusi tingkat kesulitan.
- `generate-bank.js`: sumber konten dan validator lokal untuk menghasilkan ulang tiga JSON di atas. Script hanya menulis di folder ini dan tidak mengakses database.
- `bakatkita-db/db/seeds/seed-skill-assessment-demo.js`: importer eksplisit yang hanya menerima database `bakatkita_dev` pada host lokal; berhenti jika data yang ada tidak identik, tanpa menimpa soal.

## Pemetaan ke data BakatKita

Setiap entri memakai `pathSlug` dan `pathName` dari `bakatkita-db/db/seeds/seed-career-paths.js`, serta nama skill persis dari seed tersebut. `skillKey` adalah identifier konten stabil lokal; ini **bukan** `skills.id` database dan tidak mengarang ID database. Path/skill diverifikasi terhadap seed Career Path yang ada:

| Career Path | Skill | Jumlah |
|---|---|---:|
| Web Developer (Frontend) | HTML & CSS; JavaScript; Framework React; REST API & database dasar; Git & GitHub; Deployment | 8 per skill (48) |
| UI/UX Designer | Riset pengguna; Wireframing; Prototyping Figma; Visual design & design system; Usability testing | 8 per skill (40) |
| Data Analyst | Spreadsheet; SQL; Statistik dasar; Visualisasi data; Data cleaning & storytelling | 8 per skill (40) |

Bank mengikuti kontrak demo yang diberikan: empat opsi, satu kunci benar, tingkat `easy`/`medium`/`hard`, dan format `single_choice`. Kunci digunakan server saat penyelesaian dan tidak dikirim pada API peserta.

## Review dan validasi

Jalankan dari root project:

```powershell
node docs/demo/skill-assessment/generate-bank.js
```

Script memeriksa total dan jumlah per skill, opsi dan kunci, ID duplikat, field wajib, referensi skill/kunci, duplikasi teks, dan kandidat near-duplicate. Ia lalu menulis ulang JSON demo pada direktori ini. Tinjau soal dan kunci secara manual, terutama ketepatan materi dan kesesuaian bahasa, sebelum penggunaan oleh peserta.

Konten ini tetap demo dan **bukan konten produksi**. Perubahan setelah laporan review awal memperbaiki temuan Critical/Major yang dicatat, memperbarui catatan Minor, dan menyeimbangkan posisi kunci. Perubahan tersebut belum melalui validasi pakar materi atau uji coba peserta. PRD repo masih draft; keputusan terbaru assessment wajib sebelum enrollment/roadmap berlaku pada demo ini.
