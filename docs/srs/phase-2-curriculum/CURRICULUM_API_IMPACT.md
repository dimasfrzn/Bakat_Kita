# Curriculum API Impact Analysis

> **Status: HISTORICAL READ-ONLY ANALYSIS.** Rekomendasi pada dokumen ini menilai baseline Phase 2 lama, termasuk 16 modul/path; keputusan aktif ada di `DECISION_LOG.md` K-01–K-42 dan `API_DESIGN_PROPOSAL.md`. K-41/K-42 adalah keputusan desain terbaru; endpoint yang tercatat sebagai aktual tetap snapshot audit, bukan spesifikasi API terbaru atau bukti implementasi keputusan tersebut.

Analisis statis terhadap endpoint aktual; tidak ada API write request dilakukan.

| API | Perilaku sekarang | Dampak target 16 modul/path | Perubahan yang perlu dirancang |
|---|---|---|---|
| `POST /api/enrollments` | `requireUser()` + USER; memastikan assessment result count sama dengan jumlah skill path; mengambil class PUBLISHED; mengambil active modules; mengurutkan via `skill_prerequisites` + `primary_skill_id`; membuat enrollment, roadmap/items/module_progress dalam transaksi | Assessment wajib sesuai baseline. Namun current module unique key dan primary-skill-only ordering tidak mewakili 16 modul/5–6 skill dengan coverage berulang/multiple skill | Query modules melalui proposed `module_skills`; hitung prioritas module dari mapped skills setelah formula aggregation disetujui; gunakan module prerequisite graph/position. Preserve owner/role, transaction/idempotency, assessment checks dan published class guard. Path assessment tetap all skills × 8 |
| `GET /api/roadmap` | Ambil satu active enrollment milik user; validasi semua skill assessment selesai; return module primary skill, scalar item gap/priority/mastered, materials | Output hanya menampilkan satu skill per modul dan summary skill tunggal | Contract output perlu menyertakan mapped skills untuk tiap module; definisikan scalar module gap/priority atau return per-skill metrics. Baca mapping bridge dan prerequisite; tetap filter enrollment memakai `auth.user.userId` |
| `GET /api/skill-gaps?careerPathId=` | Per skill: latest assessment level; module level berdasarkan COMPLETED module `primary_skill_id`; effective=max(assessment,module); gap=max(target-effective,0); priority=gap×weight | Completion dari modul multi-skill tidak memperbarui gap untuk secondary skill; repeated modules currently disallowed | Baca semua module-skill links. Putuskan apakah completion mastery berlaku ke semua mapped skills dan evidence yang diperlukan. Pertahankan formula skill gap yang ada kecuali disetujui berbeda |
| `POST /api/skill-assessment/attempts` | Starts/resumes per skill; takes 8 questions; creates question/option snapshots and answer rows | Cocok dengan 8 soal penuh per skill; path completion adalah beberapa per-skill attempts, bukan satu path-level attempt | Frontend perlu memastikan seluruh 5/6 skills selesai; enrollment tetap memvalidasi result coverage sendiri. Jangan ubah formula scoring |
| `GET /api/skill-assessment/status` | Open attempt/latest result/cooldown untuk path+skill | Status gate saat ini per skill | CTA path-level memerlukan status aggregate untuk semua skill: N status calls atau endpoint agregat baru. Tentukan kontrak loading/error sebelum implementasi |
| `GET /api/career-paths` | Mengembalikan career paths aktif | Tiga path tetap; module/course counts belum ada | Jangan tampilkan target 16 sebagai jumlah konten aktif sampai kelas dan modul PUBLISHED tersedia |
| `GET /api/dashboard` | Ringkasan Discovery terbaru untuk user aktif | Progres kurikulum belum dapat dihitung karena tidak ada enrollment/data learning | Tambahkan hanya progres dari record milik user yang benar-benar ada; jangan hitung dari rancangan kurikulum |

## Skill Assessment dan Skill Gap: aturan aktual yang harus dipertahankan

- `lib/skill-assessment/rules.js`: `QUESTIONS_PER_SKILL = 8`; `getSkillLevel()` menghitung `(correctCount / totalCount) * 100` tanpa pembulatan, lalu memetakan 0–24 ke level 0, 25–49 ke level 1, 50–74 ke level 2, 75–100 ke level 3. Dengan 8 soal, 0–1 benar menghasilkan level 0, 2–3 level 1, 4–5 level 2, 6–8 level 3.
- `getSkillGap(targetLevel, effectiveLevel, weight)` menghitung `gap=max(target-effective,0)` dan `priority=gap*weight`.
- `/api/skill-gaps` menentukan `effectiveLevel=max(latest assessment level atau 0, module level atau 0)`. Module level saat ini diambil dari path skill target atas module progress COMPLETED yang ditautkan melalui `primary_skill_id`.
- `orderModulesByPrerequisite()` memilih modul yang semua skill prerequisite-nya sudah ditempatkan atau effective level prerequisite telah mencapai target, lalu urutkan priority menurun, `position` menaik, `id` menaik. DB saat ini tidak berisi `skill_prerequisites`, jadi urutan aktualnya bergantung priority/position.
- Attempt/cooldown aktual berjalan per `user + path + skill`, dengan cooldown 168 jam setelah `completed_at`. Baseline Phase 2 tidak mengubah scoring; semantics retake agregat path perlu dipastikan sinkron dengan aturan “assessment seluruh skill”.

## Invarian end-to-end

1. Setiap write tetap memakai `requireUser()` dan role USER checks; reads harus scope ke owner/enrollment.
2. Enrollment tetap mensyaratkan completed result untuk seluruh actual path skills.
3. Enrollment, roadmap, items dan module progress dibuat atomik dan aman terhadap retry.
4. Kunci jawaban snapshot tidak dikirim sebelum assessment selesai.
5. Kelas wajib PUBLISHED; database development saat audit tidak memiliki kelas.
6. Urutan prioritas tidak boleh melewati prerequisite; aggregate module priority, readiness dan tie-break masih memerlukan keputusan.

## Dependency yang belum ada

Tidak ada published class/content pada `bakatkita_dev`; API tidak bisa menunjukkan kurikulum berjalan. Schema, konten yang disetujui, mentor verified, class authoring dan migration (bila disetujui) mendahului seed/publish. Perbarui kontrak API setelah keputusan di `PHASE_2_OPEN_DECISIONS.md` diterima.

