# API Inventory

Audit statis semua `app/api/**/route.js`: 19 file dan 21 exported method. Auth dan kepemilikan dibaca dari handler saat ini; endpoint tidak dipanggil dalam audit ini. Query aktual DB terpisah dilakukan read-only.

| Method | Endpoint | Fungsi / input | Auth | DB & status |
|---|---|---|---|---|
| POST | `/api/auth/demo-login` | kredensial demo dari body | tidak ada sesi sebelumnya; development only | lookup users + bcrypt + session cookie; jalur demo ada |
| POST | `/api/auth/demo-logout` | logout | session dihapus | clear cookie; jalur demo |
| POST | `/api/auth/register` | input register yang divalidasi | publik | insert user/profile/consent/token hash transaksi; email verify belum ada |
| GET | `/api/career-paths` | katalog career path aktif | publik | DB career_paths; implementasi tersedia |
| GET | `/api/career-discovery/questions` | pertanyaan discovery aktif | publik | DB discovery_questions; data 36/36 aktif |
| POST | `/api/career-discovery/attempts` | mulai atau lanjut attempt | `requireUser()` | discovery attempts/answers; memerlukan user |
| GET | `/api/career-discovery/attempts/{attemptId}/answers` | muat jawaban/resume | `requireUser()` + owner | discovery answers; tersedia |
| PUT | `/api/career-discovery/attempts/{attemptId}/answers` | simpan batch jawaban | `requireUser()` + owner/status/validasi | discovery answers; tersedia |
| POST | `/api/career-discovery/attempts/{attemptId}/complete` | finalize, score, recommendations | `requireUser()` + owner | DB transaksi; detail algoritma `complete/route.js` |
| GET | `/api/dashboard` | ringkasan milik user, latest discovery | `requireUser()` | DB difilter user ID; learning summary terbatas oleh data kosong |
| GET | `/api/db-check` | agregasi jumlah tabel/data | tidak ada | baca DB; risiko informasi diagnostik terbuka |
| POST | `/api/skill-assessment/attempts` | mulai/resume untuk `careerPathId`, `skillId` | `requireUser()` + role USER | membuat attempt, soal/opsi snapshot dan jawaban transaksi; data 8 soal/skill |
| GET | `/api/skill-assessment/attempts/{attemptId}` | muat snapshot/selected answers | `requireUser()` + ownership | endpoint detail; ada |
| PATCH | `/api/skill-assessment/attempts/{attemptId}/answers` | simpan pilihan | `requireUser()` + ownership/status | answers; ada |
| POST | `/api/skill-assessment/attempts/{attemptId}/complete` | validasi lengkap, scoring, result | `requireUser()` + ownership/status | hasil transaksi; ada |
| GET | `/api/skill-assessment/status?careerPathId=&skillId=` | open attempt, latest result, cooldown | `requireUser()` + USER | reads attempts/results; ada |
| GET | `/api/skill-gaps?careerPathId=` | hitung level efektif/gap/prioritas | `requireUser()` + USER | results, path_skills, module_progress; ada |
| POST | `/api/enrollments` | enrollment + roadmap | `requireUser()` + USER | memerlukan completed results semua skill, kelas PUBLISHED, modul aktif; actual kelas 0 |
| GET | `/api/roadmap` | roadmap dan materi user aktif | `requireUser()` + USER | enrollment/roadmap/modules/materials; tidak ada record learning aktual |
| GET | `/api/videos/video1` | stream video/range support | publik | file `app/(public)/videos/video1.mp4`; ada |
| HEAD | `/api/videos/video1` | metadata stream | publik | file stat; ada |

## Temuan kontrak

- Seluruh endpoint peserta yang ditinjau memanggil `requireUser()`; endpoint Skill Assessment dan enrollment/roadmap juga memeriksa role USER. Owner dibatasi pada SQL memakai `auth.user.userId` atau pencocokan attempt.
- Tidak ditemukan API registrasi mentor, login produksi, verification/reset token, profile/settings, upload, class/module authoring, progress materi, quiz, project submission, mentor review, badge event, certificate, admin, notifikasi atau CV/AI.
- Skill Assessment API ada, tetapi data fixture berstatus demo dan soal memerlukan review manusia. Jangan menyamakan 201 attempt dengan penyelesaian assessment/path.
- Enrollment API mensyaratkan semua skill pada path sudah dinilai dan kelas terpublikasi. Dengan 0 kelas, enrollment/roadmap selalu memiliki dependency belum tersedia.
- API error status dan validasi dapat ditemukan per route; kontrak payload lengkap sebaiknya ditarik saat Phase 2 dari file handler, bukan dinormalkan tanpa approval.
- Tidak ada request mutatif yang dijalankan untuk audit ini.

