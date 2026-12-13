# SRS Readiness Report

## Bagian yang sudah memiliki bukti untuk disusun

- Product context dan scope draft: `PRD.md` memuat MVP, Fase 2, 112 FR/15 NFR, aktor dan daftar open decisions.
- Arsitektur repository dan dependency utama: manifest, App Router, API, DB helper, auth helpers.
- Database saat ini: dapat diverifikasi terhadap live MySQL 8.4.3; 53 tabel, constraint/relasi dalam schema contract.
- Status awal Career Discovery, Skill Assessment, Career Path, enrollment/roadmap API dapat dipetakan dengan bukti file dan query read-only.
- Modul/route yang masih placeholder, database content kosong dan dependency utama telah diidentifikasi.
- Preliminary FR/NFR dan traceability disajikan pada `REQUIREMENTS_BASELINE.md`.

## Bagian yang perlu keputusan / informasi tambahan

1. Approval pemilik produk atas PRD 0.2.2-draft dan sumber final revisi/aturan/sitemap yang belum tersedia.
2. OD-01: final 15 atau 16 modul.
3. OD-05 serta konflik keputusan soal per skill (draft mencatat 5 dari minimal 8; database sekarang mempunyai 8 aktif per skill).
4. Assessment mandatory atau optional/skip: PRD FR-SA-007 membolehkan skip; keputusan produk yang lebih baru menyebut assessment wajib sebelum enrollment/roadmap. PRD harus disinkronkan.
5. OD-09/10: formula skor yang disetujui, batas level tanpa pembulatan, waktu acuan cooldown 7 hari dan timezone.
6. Content owner, approved answer bank, kelas published, daftar modul/materi/quiz/project/rubric dan mentor.
7. Auth: provider/login production, email verification/reset expiry, Google account policy, status verification, account deletion/consent.
8. Infrastruktur final untuk DB, email, object storage, scheduler, rate limit, monitoring; konfigurasi deployment; prosedur admin bootstrap.
9. Performance, availability, backup/RPO/RTO, supported browsers, accessibility target, privacy and retention policy.
10. SRS template: PRD mencatat nomor §2.5 tidak tampak; jangan menomori ulang tanpa konfirmasi.
11. Fase 2: delapan tabel versus enam nama dan portfolio/bootcamp/payment boundaries.
12. Validasi psikometrik RIASEC/soal assessment dan reviewer profesional.

## Kesiapan Phase 2

**Siap untuk penyusunan SRS draft setelah decision gate**, bukan untuk final SRS atau klaim MVP ready. Sebelum finalisasi, lakukan review pemilik terhadap setiap OD/C dan baseline requirement, sediakan sumber docx yang hilang, pilih scope content, dan buat ulang traceability dari acceptance test yang disetujui.

## Pertanyaan untuk pemilik produk

- Apakah peserta wajib melakukan Career Discovery? (baseline PRD menyebut opsional.)
- Apakah Skill Assessment wajib sebelum enrollment, atau boleh di-skip seperti FR-SA-007?
- Apakah assessment mengambil 5 dari minimal 8 soal atau 8 soal penuh per skill? Apakah hasil 128 item saat ini akan dipertahankan setelah review?
- Berapa jumlah modul final per path, dan apakah satu modul harus mewakili satu skill?
- Siapa yang menyetujui soal, target level/bobot dan materi demo untuk publikasi?
- Kapan cooldown dimulai, zona waktu mana, dan apakah retake berlaku per skill atau seluruh path?
- Kelas tanpa mentor verified boleh dibuat/published? Siapa admin awal dan bagaimana aksesnya dikelola?
- Penyedia email, database hosting, file/object storage, scheduler dan monitoring yang disetujui?
- Apa retention/deletion/privacy policy untuk akun, assessment, submission dan certificate?
- Apa target availability/performance/accessibility yang akan menjadi acceptance criteria?

