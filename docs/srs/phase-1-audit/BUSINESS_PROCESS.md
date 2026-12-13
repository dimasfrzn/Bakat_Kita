# Business Process & User Journey Audit

Status di bawah merujuk kode yang ada, bukan blueprint PRD semata. Semua operasi DB selama audit bersifat baca.

## Journey peserta

| Langkah | Aktor / trigger | Proses, input, output | API/database / validasi | Status dan alternatif/error |
|---|---|---|---|---|
| 1. Landing dan pilih jalur | visitor membuka `/` | Lihat konten, career paths; klik CTA | Landing; `GET /api/career-paths` untuk katalog | Halaman tersedia; browser navigation belum diuji dalam audit |
| 2. Login/registrasi | visitor submit form | Login demo membuat cookie session; register membuat akun | `/api/auth/demo-login`, `/api/auth/register`; bcrypt, users/profile/consent | Demo login telah diuji sebelumnya; register tidak lengkap tanpa verifikasi email. Login produksi tidak ditemukan |
| 3. Profil | user | Memperbarui biodata/avatar | `profiles` tersedia | Flow UI/API tidak ditemukan |
| 4. Career Discovery opsional (requirement baseline PRD) | user klik discovery | Start/resume, jawab 36 pernyataan, simpan, complete, skor dan rekomendasi | POST attempt, GET/PUT answers, POST complete; DB attempt/answers/recommendations; validasi jawaban 1–5 dan ownership | Implementasi dan hasil telah diverifikasi dalam progres proyek; 5 attempt selesai/15 rec di DB. Error: unauthenticated, attempt invalid, jawaban belum lengkap/profil datar |
| 5. Pilih career path | user dari katalog/recommendation | Buka detail path; skill dari DB | GET career paths; `career_paths`, `path_skills`, `skills` | Data tersedia. Enrollment bukan sekadar klik path |
| 6. Skill assessment per skill | user pilih path+skill | Mulai/resume snapshot 8 soal; pilih opsi; complete; level result | POST attempt, GET attempt, PATCH answer, POST complete, status/gap; `skill_assessment_*` | API/data tersedia; 2 attempt complete/2 results teramati. Full UI/path flow belum dijalankan pada audit; konten demo menunggu review |
| 7. Analisis skill gap | user memilih path | API menggabungkan assessment result/path target dan module progress, menghasilkan gap dan priority | GET `/api/skill-gaps`; rules helper | Logika API tersedia; module progress kosong, jadi efektivitas level dari modul belum dapat diuji |
| 8. Enrollment | user tekan CTA belajar | Buat enrollment ACTIVE, roadmap aktif, ordered items, module progress | POST `/api/enrollments`; memerlukan seluruh skill assessed, kelas PUBLISHED, modul aktif, graph prerequisite acyclic | Terblokir: kelas 0. Response error yang diperkirakan adalah 409 kelas belum published, berdasarkan guard route; tidak request diuji |
| 9. Roadmap | enrolled user | Tampilkan modul, priority, mastered, progress dan materi | GET `/api/roadmap`; roadmaps/items/module_progress/materials | API ada namun data kosong; route UI belum dapat menampilkan hasil aktual |
| 10. Learning | peserta buka materi | Buka materi berurutan, tandai progress, video, quiz/project | `/api/videos/video1`; tidak ditemukan route progress/quiz/project | Video route tersedia; materi/quiz/project kosong dan interaksi persist tidak ada |
| 11. Submission dan mentor review | peserta mengirim proyek; mentor mereview | Upload, assign, draft/final rubric, revisi/approve | schema submissions/reviews ada; tidak ada API workflow | Belum diimplementasikan |
| 12. Achievement/certificate | sistem atau admin | Award badge, completion, generate/revoke/verify certificate | tabel achievements/certificates ada; APIs tidak ditemukan | Belum diimplementasikan |

## Alur auth/error

1. `requireUser()` memanggil `getSession()`; cookie tidak ada/invalid menghasilkan 401.
2. JWT subject dibaca, kemudian user aktif dan role dicocokkan ulang ke DB; akun suspend/deleted tidak lolos.
3. DB error saat getSession saat ini ditangkap sebagai session tidak valid/null; klien menerima perilaku 401. Ini dapat menyamarkan outage sebagai logout.
4. Route API yang diinventarisasi memakai status HTTP dan pesan JSON, tetapi tidak ada automated test API yang dijalankan Phase 1.

## Dependency graph

```mermaid
flowchart TD
  Account[Session USER] -->|opsional| Discovery[Career Discovery]
  Account --> Path[Career Path]
  Discovery -->|recommendation suggestion| Path
  Path --> Assessment[Assessment semua skill]
  Assessment --> Gap[Skill Gap]
  Gap --> Enroll[Enrollment]
  Class[Published class + modules] --> Enroll
  Enroll --> Roadmap[Roadmap + module progress]
  Roadmap --> Materials[Materials / video]
  Materials --> Quiz[Quiz]
  Quiz --> Project[Project submission]
  Mentor[Mentor verified] --> Review[Review / feedback]
  Review --> Achievement[Achievement / certificate]
```

Dependency aktual yang menghalangi: belum ada class/module/material/quiz/project, jadi setelah skill assessment alur tidak bisa lanjut. PRD §9.5 FR-SA-007 memperbolehkan assessment dilewati dan level diasumsikan nol; kebijakan itu bertentangan dengan keputusan produk yang muncul dalam diskusi pengembangan, sehingga wajib dituntaskan sebagai keputusan sebelum SRS final.

