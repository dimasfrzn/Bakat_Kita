# Gap Analysis

## Terpenuhi atau memiliki fondasi kuat

- MySQL development hidup: schema diverifikasi cocok MySQL 8.4.3/kontrak (53 tables, 90 FK, 34 composite, 64 unique, 16 generated, 12 checks).
- Tiga career path dan 16 relasi skill-path tersedia; soal Career Discovery 36 aktif.
- Demo Skill Assessment: 128 item aktif (8 untuk tiap 16 skill) dan empat opsi per fixture; API start membaca hanya soal dengan empat opsi dan satu kunci; migration 0008 menyimpan snapshot pertanyaan/opsi.
- Session JWT, user-active lookup, `requireUser()` dan owner filters tersedia.
- Discovery data tersimpan: 5 completed attempts, 180 answered response rows, 15 recommendations.
- API catalog, dashboard, Skill Assessment, skill gap, enrollment, roadmap, dan video tersedia di beberapa domain.

## Fitur parsial / placeholder

| Gap | Fakta dan bukti | Dampak |
|---|---|---|
| G-01 Auth produksi belum lengkap | Tidak ada login normal, verify-email, resend, forgot/reset, Google OAuth endpoints; PRD AUTH mensyaratkannya | Tidak memenuhi registration/login account lifecycle |
| G-02 Role UI bukan RBAC | `/mentor` dan `/admin` menampilkan DevelopmentPage; tidak ditemukan middleware auth global | Role UI tidak punya akses berbasis role yang dapat diuji |
| G-03 Konten learning belum ada | DB: 0 classes/modules/materials/quizzes/projects/enrollments/roadmaps | User tidak bisa enrollment atau memulai roadmap |
| G-04 Enrollment tergantung data yang hilang | API perlu hasil semua skill dan kelas PUBLISHED; kelas count 0 | API tersedia tetapi tidak dapat berhasil pada data aktual |
| G-05 Skill Assessment konten demo | Fixture `DEMO_ONLY`; `content-review.md` mencatat perlu review manusia | Jangan representasikan sebagai assessment valid produk sebelum disetujui |
| G-06 Skill assessment path completion tidak dibuktikan | API/UI per skill tersedia; hanya 2 attempts/2 results di DB, total 16 snapshots; belum ada e2e path penuh di audit | Gating semua skill dan user flow perlu test |
| G-07 Learning state tidak punya endpoint aktivitas | Tidak ada material progress, quiz attempt, project submission APIs | UI tidak dapat menyimpan progres belajar/penyelesaian |
| G-08 Mentor/admin workflow kosong | Tables ada; pages placeholder, no business APIs | review/moderation tidak dapat dilakukan |
| G-09 Achievement/certificate APIs kosong | Schema dan pages ada; event/issuance/verification endpoints tidak ditemukan | Tidak ada bukti reward/certificate berfungsi |
| G-10 In-app/email notification | `notifications` table ada, email provider/route tidak ada | FR-NOTIF belum dipenuhi |
| G-11 CV/Resume AI | Tidak ada file/service/schema/API | Rencana produk belum berjalan |
| G-12 File upload | `files` schema, no upload API/storage integration | avatar, material and project submission needs blocked |
| G-13 DB diagnostics endpoint | `/api/db-check` publicly counts DB rows | Unnecessary surface/info exposure if shipped; inspect production policy |
| G-14 Product legal/public | Privacy/terms/403/404 routes absent from route inventory | Terms/consent version/policy incomplete |
| G-15 Automated end-to-end tests | DB tests exist; no current browser/API suite run or evidence in this audit | Status functional production cannot be promoted from static inspection |

## Ketidaksesuaian PRD, schema dan aplikasi

- PRD v0.2.2-draft masih belum disetujui dan mencatat progres aplikasi sebagai snapshot pada 18 Oktober 2026. Status snapshot outdated: sekarang migration 0008, API Skill Assessment, seed 128 question, landing redesigned telah ditemukan.
- PRD §6 menyebut 51 tabel MVP; kontrak aktual 53 termasuk dua tabel snapshot migration 0008.
- Jumlah modul: PRD OD-01 mencatat 15 (REV) vs 16 (aturan satu modul per skill: 6+5+5); belum disahkan.
- Assessment skip: FR-SA-007 menyebut peserta boleh skip, semua level dianggap 0 dan roadmap tetap dibuat. Instruksi produk terbaru pada percakapan lain menyebut assessment wajib sebelum enrollment. Perlu menyelaraskan PRD/keputusan, jangan implementasi berdasarkan salah satu secara diam-diam.
- PRD OD-05 (5 soal/pilih dari minimal 8) menjadi beda dari kebijakan diskusi yang menetapkan 8 soal per skill; periksa keputusan final di PRD sebelum SRS final. Database demo mempunyai 8 per skill.
- Skor formula/level dan cooldown: PRD OD-09/10 mencatat sebagian rumus/titik acuan belum eksplisit; migration 0007 menetapkan cooldown setting default 7 hari tetapi belum menghilangkan keputusan titik mula.
- Migration 0008 menambah snapshot fields dan FK jawaban ke snapshot soal; contract/runtime verification sukses. Tidak mengubah old migrations.
- Seed Career Path dan demo content disimpan terpisah dari migrations. `0007_seed_referensi.sql` tidak membuktikan konten kursus/soal sudah siap.

## Risiko

1. Menganggap schema/API tersedia sebagai fitur selesai akan menutupi fakta kelas dan seluruh learning content kosong.
2. Konten Skill Assessment demo masih membutuhkan validasi domain/content, meski struktur database lolos count.
3. Perbedaan assessment mandatory/optional dapat membuat enrollment dan roadmap tidak konsisten lintas UI, API dan PRD.
4. Tidak adanya email verification menimbulkan risiko menandai akun terdaftar sebagai verified tanpa alur bukti.
5. Query domain state menggunakan application guards untuk sebagian integritas; perubahan berikutnya butuh test transaksi/ownership, bukan hanya FK.
6. Security route `/admin` dan `/mentor` harus direview saat fitur direncanakan; URL/page group tidak cukup untuk RBAC.
7. `getSession()` memetakan DB errors menjadi null session, berpotensi menyamarkan outage.

## Rekomendasi phase berikutnya

1. Pemilik produk mengesahkan PRD dan semua keputusan blocking yang memengaruhi account, assessment, enrollment, content, score/cooldown.
2. Review dan approve/replace bank soal; tandai soal produksi terpisah dari fixture demo.
3. Bangun content authoring/seed plan untuk published class, modul, material, quiz (minimal 10 soal), project, rubrik dan mentor terverifikasi. Tetapkan modul target 15/16 dulu.
4. Tambahkan tests integration yang aman untuk ownership, snapshot, idempotence, incomplete assessment, scoring, cooldown dan role authorization.
5. Selesaikan UI path assessment/gap, lalu enrollment/roadmap dengan DB nyata dan empty/error state.
6. Baru lanjut modul progress, materi, quiz, submission, mentor review, achievement, certificate.
7. Auth lifecycle, upload/storage, email, admin/mentor pages/RBAC perlu workstream independen sebelum deployment production.

