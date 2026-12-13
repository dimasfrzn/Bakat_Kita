# Phase 04.1 — LessonProgress State Machine Design Review

**Status: DRAFT — LESSONPROGRESS STATE MACHINE DESIGN FOR REVIEW**

## 1. Executive summary

Dokumen ini mengusulkan rancangan state machine dan perilaku layanan `LessonProgress` dengan tetap memisahkan keputusan Product Owner (PO) dari rekomendasi teknis. Vocabulary yang disetujui adalah `NOT_STARTED`, `IN_PROGRESS`, dan `COMPLETED`; identitas Option B, satu row per Enrollment/Lesson, rantai progress baru untuk setiap Enrollment, serta aturan akses berurutan juga dipertahankan.

Semantik `START` eksplisit, eager provisioning pada transisi Enrollment ke `ACTIVE`, state awal `NOT_STARTED`, atomic transaction, serta izin aktivasi untuk Enrollment yang dipin secara sah saat Version `PUBLISHED` walaupun Version menjadi `ARCHIVED` sebelum aktivasi selesai sudah **APPROVED PO DECISION**. Desain teknis masih perlu merinci urutan statement, locking/isolation, idempotency/retry, identity consistency, observability dan recovery; belum ada implementasi atau concurrency evidence. Nama/tipe physical timestamp serta key/constraint final tetap OPEN. Semua empat kategori K-41 masih **NOT YET IMPLEMENTED**; karena itu perubahan ke `COMPLETED` tetap **BLOCKED BY K-41**. Tidak ada status, validator, bukti, atau aturan reset baru yang ditambahkan.

## 2. Baseline yang disetujui

| Status | Ketentuan |
|---|---|
| **APPROVED PO DECISION** | Status tepat: `NOT_STARTED`, `IN_PROGRESS`, `COMPLETED` (O-06). Vocabulary ini sendiri tidak menetapkan event atau transisi. |
| **APPROVED PO DECISION** | Satu `LessonProgress` per pasangan Enrollment/Lesson; identitas Option B: `(enrollment_id, class_id, curriculum_version_id, module_id, lesson_id)`; `LessonProgress.id` stabil; state dan timestamp dikendalikan server (PO-PS-07 Option B). |
| **APPROVED PO DECISION** | Enrollment baru memiliki progress chain baru. Progress legacy tidak disalin atau digunakan kembali; tidak ada destructive reset atau penghapusan histori. |
| **APPROVED PO DECISION** | Maksimal satu Enrollment `ACTIVE` global per learner (K-05); active Enrollment uniqueness tetap wajib dijaga saat activation. |
| **APPROVED PO DECISION** | K-12: sebelum criteria dan validators completion siap, API hanya menerima aksi `START`; learner/client tidak boleh mengklaim penyelesaian. |
| **APPROVED PO DECISION** | START memerlukan aksi eksplisit learner; membuka halaman/GET tidak mengubah progress. `started_at` secara konseptual mencatat START pertama yang berhasil diproses server (keputusan PO terbaru untuk desain ini). |
| **APPROVED PO DECISION** | Saat Enrollment resmi menjadi `ACTIVE`, seluruh LessonProgress untuk Lesson di pinned CurriculumVersion diprovision eager dalam transaksi yang sama; seluruh initial persisted state adalah `NOT_STARTED`. Kegagalan satu bagian membatalkan seluruh activation/provisioning. |
| **APPROVED PO DECISION** | Enrollment yang pin `CurriculumVersion`-nya ditetapkan secara sah saat Version berstatus `PUBLISHED` tetap boleh diaktivasi menggunakan pin yang sama jika Version berubah menjadi `ARCHIVED` sebelum aktivasi selesai. Validasi Program/Class/Version dan provisioning seluruh Lesson tetap menggunakan identitas yang sama; client tidak boleh mengganti pin. Enrollment baru dan re-enrollment tetap mengikuti K-32; Enrollment yang sudah `ACTIVE` tetap mengikuti K-10. |
| **APPROVED PO DECISION** | Selama Enrollment `ACTIVE`, Lesson diakses berurutan. Lesson berikutnya terbuka setelah Lesson sebelumnya `COMPLETED`; upaya memulai Lesson yang terkunci ditolak dengan HTTP 409 (K-14). |
| **APPROVED PO DECISION** | Lesson `COMPLETED` dapat dibuka kembali hanya selama Enrollment `ACTIVE`; membuka ulang tidak menghapus atau menurunkan state completion (PO-H09). |
| **APPROVED PO DECISION** | Semua Lesson Program 01 `Required` (PO-H06). Module completion dihitung server dari seluruh Lesson wajib dan evaluation conditions yang berlaku (K-15). Tidak ada Quiz/Project-to-Lesson mapping pada pilot Program 01. |
| **APPROVED PO DECISION** | Enrollment terminal (`COMPLETED`/`ARCHIVED`) tidak menerima learning mutation; historical read tetap mengikuti eligibility yang disetujui (STD-ARCH). |
| **NOT YET IMPLEMENTED** | Keempat kategori validator K-41. Keberadaan tabel, FK, Reflection, klik, atau data Quiz/Project legacy bukan bukti bahwa validator tersedia. |

Keputusan tersebut menetapkan batas domain, bukan persetujuan terhadap bentuk fisik, nama kolom timestamp, urutan serialisasi, atau keseluruhan state machine.

## 3. State model dan diagram transisi

Diagram berikut menggambarkan vocabulary status, initial persisted state dan transisi konseptual. Label `APPROVED PO` menandai keputusan lifecycle yang disetujui; `BLOCKED BY K-41` bukan otorisasi implementasi completion.

```mermaid
stateDiagram-v2
    [*] --> NOT_STARTED: eager provisioning at Enrollment ACTIVE [APPROVED PO]
    NOT_STARTED --> IN_PROGRESS: explicit START processed by server [APPROVED PO]
    IN_PROGRESS --> COMPLETED: server validation [BLOCKED BY K-41]
```

Initial persisted state `NOT_STARTED`, eager provisioning ketika Enrollment menjadi `ACTIVE`, dan atomicity activation/provisioning kini **APPROVED PO DECISION**. Diagram ini tetap tidak menetapkan physical timestamp atau implementasi transaksi. K-14 menetapkan Lesson yang terkunci tidak dapat di-START sebelum Lesson sebelumnya `COMPLETED`; cara teknis server menghitung eligibility tetap desain teknis. GET/read, termasuk reopening Lesson `COMPLETED`, bukan transisi state dan tidak mengubah timestamp. Tidak ada transisi mundur dari `COMPLETED`, status tambahan, atau transisi state akibat read. Enrollment terminal menolak semua learning mutation, termasuk `START` dan completion. Transisi ke `COMPLETED` tetap ditutup sampai K-41 siap dan kebijakan completion yang relevan disetujui.

## 4. Transition matrix

| Current state | Trigger/event | Preconditions dan otorisasi | Validasi server | Hasil dan timestamp | Failure / retry | Status |
|---|---|---|---|---|---|---|
| Belum ada row | Eager provisioning saat Enrollment resmi menjadi `ACTIVE` | Enrollment memenuhi kebijakan activation yang disetujui; termasuk Enrollment yang pin-nya ditetapkan secara sah saat Version `PUBLISHED` walaupun Version telah menjadi `ARCHIVED` sebelum activation selesai. Lesson berasal dari Class/`CurriculumVersion` yang dipatok Enrollment | Verifikasi identitas Program/Class/Version dan pin Enrollment; ambil semua Lesson dari pinned Version yang sama dan cegah row ganda. Jangan terima pinned Version pengganti dari client | Seluruh row baru berstatus `NOT_STARTED`; `started_at` tidak diisi sampai START eksplisit. Nama/tipe/nullability fisik tetap OPEN | Seluruh insert dan perubahan status Enrollment satu transaksi; kegagalan apa pun membatalkan transaksi penuh | **APPROVED PO DECISION** untuk trigger, eager, state awal, atomicity, dan kebijakan Archived Pinned Version Activation; statement order/lock teknis **OPEN — TECHNICAL DESIGN** |
| Enrollment non-ACTIVE yang eligible | Activation request | Otorisasi service/aktor, K-05 max satu ACTIVE per learner, dan lifecycle Enrollment; jangan menambahkan aturan payment/settlement | Lock dan verifikasi learner/Enrollment, versi/Class terpatok, serta himpunan Lesson sebelum membuat chain | Insert semua LessonProgress `NOT_STARTED`, lalu ubah Enrollment ke `ACTIVE` dalam transaksi yang sama (urutan ini rekomendasi) | Commit hanya jika seluruh chain lengkap; status dan chain tidak terlihat sebagai state committed parsial | **APPROVED PO DECISION** atas hasil atomik dan K-05; **TECHNICAL RECOMMENDATION** atas urutan statement/locks |
| Enrollment `ACTIVE` | Duplicate activation / retry setelah commit | Enrollment tetap berada pada identitas yang sama | Baca ulang state dan bandingkan chain dengan seluruh Lesson versi terpatok | Tidak membuat row atau mengubah state/timestamp | Jika chain tepat dan lengkap, perlakukan sebagai operasi yang sudah berhasil tanpa mengarang response HTTP; jika tidak konsisten, fail closed dan eskalasi | **TECHNICAL RECOMMENDATION**; API response **OPEN — TECHNICAL DESIGN** |
| `NOT_STARTED` | START eksplisit oleh learner | Enrollment milik pengguna, `ACTIVE`, Lesson eligible sesuai K-14; GET/read tidak memulai Lesson | Server membuktikan eligibility dan identitas Enrollment/Class/CurriculumVersion/Module/Lesson; jangan percaya klaim client | `IN_PROGRESS`; `started_at` secara konseptual waktu START pertama yang berhasil diproses. Field fisik tetap OPEN | Locked Lesson ditolak HTTP 409 sesuai K-14; perilaku duplicate/retry teknis OPEN | Semantik explicit START **APPROVED PO DECISION**; mekanisme validasi **OPEN — TECHNICAL DESIGN** |
| `NOT_STARTED` | `START` untuk Lesson terkunci | Tidak memenuhi syarat urutan K-14 | Server mendeteksi prerequisite belum `COMPLETED` | Tidak ada perubahan state/timestamp | HTTP 409 sesuai K-14; respons locked hanya title dan state, tanpa content/resource | **APPROVED PO DECISION** |
| `IN_PROGRESS` | Duplicate `START` / retry | Enrollment masih `ACTIVE`; autentikasi dan ownership tetap diperiksa | Baca state otoritatif; jangan mengulang efek waktu atau membuat row baru | Tetap `IN_PROGRESS`; timestamp tidak berubah pada no-op | Rekomendasi respons idempotent/no-op; kode HTTP dan concurrency control belum diverifikasi | **TECHNICAL RECOMMENDATION**; protokol detail **OPEN — TECHNICAL DESIGN** |
| `IN_PROGRESS` | Completion request / bukti completion | Enrollment `ACTIVE`; caller tidak dapat menetapkan status | Setelah seluruh validator K-41 yang applicable tersedia, server memvalidasi bukti sesuai kategori dan criteria resmi | Saat ini tidak ada perubahan; `completed_at` tidak diisi. Kelak `COMPLETED` hanya setelah semua prasyarat lolos | Tolak/tahan completion selama validator belum tersedia; jangan terima completion claim dari client | **BLOCKED BY K-41** |
| State apa pun | Learning mutation pada Enrollment terminal | Tidak memenuhi syarat mutasi | Periksa state Enrollment sebelum mutasi | Tidak ada perubahan progress | Tolak mutation; error contract selain aturan locked tidak ditetapkan di sini | **APPROVED PO DECISION** untuk larangan mutation; kode error **OPEN — TECHNICAL DESIGN** |

GET/read dan reopening tidak dicantumkan sebagai transisi state: selama Enrollment `ACTIVE`, Lesson `COMPLETED` boleh dibaca kembali tanpa mengubah status atau timestamp (K-14/PO-H09). Historical read tetap mengikuti eligibility STD-ARCH.

## 5. Semantik `START`

**APPROVED PO DECISION:** membuka halaman Lesson atau GET/read tidak mengubah progress. Learner memulai Lesson dengan aksi eksplisit, misalnya tombol `Mulai Belajar`. Perubahan `NOT_STARTED` menjadi `IN_PROGRESS` terjadi ketika server berhasil memproses START eksplisit. `started_at` secara konseptual mencatat waktu START pertama yang berhasil diproses; nama field, tipe, nullability, timezone storage, serta DDL tetap memerlukan technical finalization. K-12 tetap membatasi API progress pada START sampai completion criteria dan validators siap. Eligibility Lesson yang boleh di-START tetap diatur K-14.

Hal berikut tetap **OPEN — TECHNICAL DESIGN** atau **TECHNICAL RECOMMENDATION**, bukan pertanyaan semantik PO:

- Bagaimana server menghitung Lesson eligible, membaca prerequisite progress, membuktikan tuple identitas, serta menangani locking dan request bersamaan. Mekanisme harus menegakkan kebijakan K-14 tanpa menambah aturan urutan baru.
- Apakah duplicate `START` pada state `IN_PROGRESS` ditangani sebagai no-op idempotent tanpa mengubah timestamp (rekomendasi), serta bagaimana retry dan concurrent request diserialisasi.
- Status/API response untuk duplicate request dan perilaku teknis ketika dua `START` datang bersamaan.

GET/read tidak memulai Lesson; hanya aksi START eksplisit yang berhasil diproses server mengubah state. Setiap endpoint mutasi tetap harus mengotentikasi pengguna dan memverifikasi ownership Enrollment di server.

## 6. Completion dan batas K-41

`COMPLETED` adalah hasil validasi server, bukan input yang dipercaya dari klien. K-41 memuat empat kategori yang seluruhnya tetap **NOT YET IMPLEMENTED**. Validator publication-completeness tidak otomatis menjadi learner evidence validator. Reflection, Quiz, Project, acknowledgement, serta klik generik tidak boleh diasumsikan membuktikan Lesson selesai; tidak ada mapping Quiz/Project ke Lesson untuk pilot Program 01.

Yang dapat ditetapkan sekarang: completion tidak boleh dihasilkan oleh client; validator harus server-side; semua Lesson Program 01 wajib; Lesson dan Module memiliki level completion berbeda; K-15 menempatkan keputusan Module di server. Yang belum dapat ditetapkan: bukti/criteria per kategori, aturan agregasi, event completion, kontrak retry, dan waktu pengisian `completed_at`. Jangan menambahkan kategori validator kelima.

Lesson `COMPLETED` tidak otomatis menyelesaikan Module atau Enrollment. Module baru selesai menurut K-15 setelah seluruh Lesson wajib dan evaluation conditions yang berlaku terpenuhi. Desain ini tidak menetapkan atau menyimpulkan Enrollment completion.

## 7. Sequential access

**APPROVED PO DECISION:** selama Enrollment `ACTIVE`, akses Lesson berurutan; Lesson N dapat dibuka setelah Lesson sebelumnya `COMPLETED`. Permintaan START untuk Lesson terkunci menghasilkan HTTP 409. Respons locked tidak boleh membocorkan content atau resources; K-14 membatasi informasi pada title dan state.

**TECHNICAL RECOMMENDATION / OPEN — TECHNICAL DESIGN:** server menegakkan urutan K-14 dengan menentukan Lesson eligible dari Module dan Lesson pada versi kurikulum yang dipatok Enrollment, lalu memeriksa prerequisite progress milik Enrollment yang sama. Jangan menerima `class_id`, `curriculum_version_id`, `module_id`, posisi, atau klaim prerequisite dari client sebagai sumber otoritatif. Validasi identitas Option B dan hubungan Enrollment→Class→CurriculumVersion serta Lesson→Module/Class sebelum mengizinkan mutasi. Detail query, locking, isolation, dan concurrency belum ditetapkan atau diverifikasi.

**APPROVED PO DECISION (K-14):** selama Enrollment `ACTIVE`, Lesson diakses berurutan; Lesson berikutnya terbuka setelah Lesson sebelumnya `COMPLETED`; START untuk Lesson terkunci ditolak dengan HTTP 409; respons locked hanya berisi title dan state tanpa content/resources. Lesson `COMPLETED` boleh dibuka kembali hanya saat Enrollment `ACTIVE`, dengan state completion tetap.

Pisahkan tiga hal: (1) read sesuai ownership/eligibility dan STD-ARCH, (2) START mutation sesuai status Enrollment dan kebijakan sequential K-14, dan (3) completion hanya setelah validator K-41 yang applicable lulus. Read access tidak dengan sendirinya memulai Lesson dan tidak mengubah state/timestamp.

## 8. Reopening Lesson `COMPLETED`

Selama Enrollment masih `ACTIVE`, learner boleh membuka Lesson `COMPLETED` kembali. Reopening adalah read, bukan transisi state: status tetap `COMPLETED`; timestamp completion dan histori tidak direset. Tidak ada status `REOPENED`, siklus completion kedua, retry counter, reset, atau re-completion event yang ditetapkan oleh desain ini. Jika Enrollment terminal, akses hanya sesuai eligibility historical read STD-ARCH dan tetap tanpa learning mutation.

## 9. Kontrak timestamp — usulan, bukan schema approval

K-26 menetapkan bahwa timestamp tabel baru ditulis eksplisit oleh service dalam UTC, tanpa bergantung pada `CURRENT_TIMESTAMP`. Nama, tipe, nullability, dan lifecycle field berikut belum disetujui secara fisik.

| Kandidat | Usulan makna/event | Mutabilitas dan nullability | Klasifikasi |
|---|---|---|---|
| Waktu Enrollment menjadi `ACTIVE` | Event perubahan status dalam transaksi activation/provisioning; tidak menyamakan event ini dengan learner START | Tidak menetapkan nama/kolom baru; field fisik/timestamp Enrollment yang ada perlu diverifikasi pada technical finalization | Trigger activation dan atomicity **APPROVED PO DECISION**; penyimpanan fisik **OPEN — TECHNICAL DESIGN / NOT VERIFIED** |
| `created_at` (jika dipilih) / waktu provisioning | Waktu row LessonProgress dibuat dalam eager chain. Secara konseptual berbeda dari waktu Enrollment `ACTIVE` dan dari waktu learner memulai Lesson; keduanya dapat terjadi dalam transaksi yang sama | Ditulis eksplisit service dalam UTC; nilai hanya dibuat sekali. Nama, keberadaan, tipe, dan nullability belum diputuskan | Trigger eager **APPROVED PO DECISION**; field fisik **OPEN — TECHNICAL DESIGN** |
| `updated_at` | Tidak direkomendasikan tanpa kebutuhan audit/query yang jelas | Jika kelak disetujui, nullable atau non-NULL dan aturan update harus dirumuskan. Jangan ubah pada GET atau no-op retry | **OPEN — TECHNICAL DESIGN** |
| `started_at` (konseptual) | Waktu START eksplisit pertama yang berhasil diproses server | Tidak diisi oleh provisioning atau GET; tidak berubah oleh retry/reopen. Nama field, tipe, nullability, dan representasi waktu belum diputuskan | Semantik **APPROVED PO DECISION**; field fisik **OPEN — TECHNICAL DESIGN** |
| `completed_at` | Waktu server menerima completion yang seluruh kriterianya lolos | Kandidat nullable sebelum completion dan immutable sesudahnya; tidak diisi/reset oleh reopen. Belum dapat diisi sebelum completion tervalidasi | **BLOCKED BY K-41** dan **OPEN — TECHNICAL DESIGN** |

K-26 mewajibkan timestamp tabel baru ditulis eksplisit oleh service dalam UTC, tanpa bergantung pada `CURRENT_TIMESTAMP`. Jangan menyamakan waktu Enrollment `ACTIVE`, waktu provisioning chain, `started_at`, dan completion. Jangan menambah kolom timestamp fisik atau timestamp redundan (misalnya `last_opened_at`) tanpa justifikasi dan technical finalization. Setiap field yang kelak dipilih perlu event pemicu, nullability, mutabilitas, retry, dan consistency contract yang eksplisit.

## 10. Provisioning, identitas, dan transaksi

### 10.1 Keputusan PO dan batas desain

**APPROVED PO DECISION:** ketika Enrollment resmi berubah menjadi `ACTIVE`, service eagerly membuat satu row `LessonProgress` untuk setiap Lesson dalam `CurriculumVersion` yang dipatok Enrollment. Semua row baru dimulai pada `NOT_STARTED`. Enrollment activation dan seluruh provisioning terjadi dalam satu transaksi atomik: jika satu bagian gagal, rollback seluruh transaksi; Enrollment tidak boleh committed sebagai `ACTIVE` dengan chain parsial. Learner access tidak membuat row baru. Setiap Enrollment baru memiliki fresh chain; tidak ada reuse/copy progress legacy.

Keputusan ini menetapkan hasil transaksi, bukan isolation level, lock strategy, order statement, retry algorithm, physical columns/keys, atau response contract. Tidak ada aturan payment/settlement baru yang disimpulkan. Untuk Archived Pinned Version Activation, Enrollment harus sudah memiliki pin sah ketika Version `PUBLISHED`; jika Version menjadi `ARCHIVED` sebelum activation selesai, activation tetap memakai pin tersebut. Enrollment baru/re-enrollment tetap harus memakai Version terbaru yang `PUBLISHED` sesuai K-32; Enrollment yang sudah `ACTIVE` tetap mengikuti K-10.

### 10.2 Rekomendasi transaction boundary dan statement order

**TECHNICAL RECOMMENDATION:** gunakan satu transaksi database pada satu koneksi InnoDB yang mencakup verifikasi state, pengambilan Lesson set, seluruh inserts, perubahan Enrollment ke `ACTIVE`, dan commit. Otorisasi actor/request dapat diperiksa sebelum membuka lock panjang, lalu ownership dan state otoritatif tetap diverifikasi di dalam transaksi.

Urutan kandidat:

1. Mulai transaksi setelah validasi request non-mutating.
2. Untuk menegakkan K-05, lock row learner/User sebagai serialization point per learner (selaras dengan row-lock allocation di K-06), lalu lock row Enrollment target (`FOR UPDATE`) berdasarkan ID stabil. Verifikasi owner/actor, current status, dan syarat lifecycle. Pastikan tidak ada Enrollment lain milik learner tersebut yang sudah `ACTIVE`; unique `active_user_key` tetap menjadi final guard. Enrollment berstatus `ARCHIVED` bersifat final dan tidak direaktivasi. Ini berbeda dari CurriculumVersion berstatus `ARCHIVED`: Archived Pinned Version Activation yang telah disetujui tetap berlaku untuk Enrollment yang memenuhi syarat. Untuk target yang sudah `ACTIVE`, masuk ke pemeriksaan idempotency §10.4, bukan membuat ulang chain.
3. Ambil `class_id` dan `curriculum_version_id` dari Enrollment tersimpan. Validasi relasi/identitas Program/Class/Version melalui sumber otoritatif serta bahwa pinned Version ditetapkan secara sah ketika berstatus `PUBLISHED`. Jika Version tersebut kemudian `ARCHIVED` sebelum activation selesai, tetap gunakan pin yang sama. Jangan menerima atau mengganti pin identitas dari client. Enrollment baru/re-enrollment tetap mengikuti K-32 dan memakai Version terbaru yang `PUBLISHED`; jangan menambahkan payment/settlement predicate. Cara fisik membuktikan waktu/keabsahan pin dan validasi terhadap lifecycle Program tetap OPEN.
4. Ambil seluruh Lesson pada versi terpatok melalui relasi Class→Module→Lesson, dengan urutan deterministik `(module.position, lesson.position)` untuk inspeksi/logging; jangan membatasi chain hanya pada Lesson yang currently required. Pastikan himpunan identitas cocok dengan satu versi dan Class yang sama.
5. Insert tepat satu row per Lesson dengan identitas Option B lengkap `(enrollment_id, class_id, curriculum_version_id, module_id, lesson_id)`, stable ID, dan state `NOT_STARTED`. Jangan menyalin history, mengubah state yang sudah ada, atau memakai destructive upsert.
6. Setelah seluruh inserts lolos, ubah Enrollment ke `ACTIVE` dalam transaksi yang sama dan pastikan tepat satu target row berubah sesuai kondisi yang telah dikunci.
7. Commit. Hanya setelah commit sukses boleh layanan menyatakan aktivasi selesai.

Memasukkan LessonProgress sebelum update Enrollment adalah rekomendasi urutan statement, bukan keputusan PO. Jika status di-update lebih dulu namun tetap dalam transaksi yang sama, nilai tersebut belum committed dan transaksi lain yang benar memakai status sebagai access gate tidak boleh memperlakukan Enrollment sebagai ACTIVE sebelum commit. Urutan insert-lalu-update membuat intent lebih jelas. Atomicity menjamin hasil committed semuanya atau tidak sama sekali hanya jika seluruh tabel terlibat transactional (misalnya InnoDB), seluruh operasi memakai koneksi/transaksi yang sama, dan tidak ada side effect eksternal yang keluar dari transaksi. Engine dan implementasi saat ini **NOT VERIFIED**.

### 10.3 Locking, concurrency, dan isolation

**TECHNICAL RECOMMENDATION:** lock learner/User row untuk serialisasi K-05, lalu Enrollment row untuk serialisasi activation/status/provisioning dari Enrollment tersebut. Semua writer yang mengubah `active_user_key`/status harus mengikuti satu aturan lock order yang sama; jika tidak, invariant satu ACTIVE per learner tidak terjamin. Untuk Version/Class status yang relevan, gunakan locking read pada identity/status parent dalam urutan kanonis yang selaras dengan publication service. Hindari lock per Lesson jika published content immutable dan query set dapat dibuktikan dari pin versi.

K-32 menetapkan published CurriculumVersion immutable; versi baru diterbitkan sebagai versi baru, sementara versi lama diarsipkan. Itu menjadi dasar utama stabilitas Lesson set, bukan asumsi bahwa isolation level tertentu otomatis mencegah phantom. Jika implementation path masih mengizinkan perubahan Lesson pada versi published, hentikan activation: perilaku itu bertentangan dengan lifecycle yang disetujui. Perubahan status Version/Class yang bersamaan perlu dikoordinasikan pada parent row sesuai K-10/K-32. Archived Pinned Version Activation secara eksplisit mengizinkan Enrollment yang pin-nya ditetapkan secara sah saat Version `PUBLISHED` untuk menjadi `ACTIVE` setelah Version berubah `ARCHIVED`, tetap memakai pin yang sama. Ini tidak mengubah K-32 untuk Enrollment baru/re-enrollment atau K-10 untuk Enrollment yang sudah `ACTIVE`; jangan menukar pin ke versi terbaru.

Isolation level adalah **OPEN — TECHNICAL DESIGN**. Rekomendasi awal untuk dievaluasi: `READ COMMITTED` dengan User dan Enrollment row locks, locking read pada parent lifecycle bila diperlukan, unique active-user/identity guard, dan immutability content versi published. Ini menghindari menjadikan gap/next-key lock sebagai satu-satunya perlindungan Lesson set. Jika implementasi memilih `REPEATABLE READ`/default InnoDB, evaluasi snapshot versus locking/current reads dan potensi next-key lock/contention secara eksplisit. Jangan menyatakan pilihan ini PO-approved atau concurrency-safe sebelum implementasi dan race testing.

User lock mengurutkan dua activation yang berbeda milik learner yang sama; Enrollment lock mengurutkan duplicate activation pada target yang sama. Untuk lock lain, tim teknis perlu menyepakati satu global lock order yang konsisten dengan publication, re-enrollment, archive/status mutation, dan proses yang menyentuh parent sama. Deadlock tetap mungkin di antara transaksi lain; database constraint dan rollback harus menjadi lapisan perlindungan tambahan, bukan pengganti urutan lock. Lock timeout, deadlock rate, retry count, dan duration memerlukan observability.

### 10.4 Idempotency dan duplicate prevention

**TECHNICAL RECOMMENDATION:** serialisasi request dengan Enrollment lock dan pertahankan unique identity per Enrollment/Lesson sebagai last-line duplicate guard. Jika Enrollment sudah `ACTIVE`, jangan provisioning ulang. Verifikasi chain committed terhadap himpunan Lesson versi pin: setiap Lesson tepat satu kali dengan tuple Option B yang benar dan state/timestamp tidak ditulis ulang. Jika cocok lengkap, perlakukan aktivasi sebagai sudah selesai; jangan menetapkan HTTP status atau payload baru di sini. Jika chain tidak cocok, fail closed dan minta investigasi; jangan silently repair.

Bedakan kondisi retry:

- **Transaksi belum commit / gagal:** setelah rollback yang dipastikan, buka transaksi baru, fresh-read Enrollment dan identity, lalu ulangi seluruh prosedur hanya jika state masih eligible. Jangan ulangi satu insert di dalam transaksi yang gagal.
- **Commit sukses, respons hilang/timeout:** request baru mengunci dan membaca Enrollment. Jika `ACTIVE` dengan chain lengkap yang tepat, jangan insert ulang atau mengubah timestamps; hasil idempotency API tetap perlu contract teknis tanpa mengarang status HTTP.
- **Request baru saat sudah `ACTIVE`:** tidak membuat progress baru. K-07 mengatur idempotency `POST /api/enrollments` pada kondisi enrollment sudah ACTIVE; itu bukan definisi response untuk activation endpoint, tetapi kewajiban mengembalikan enrollment existing tetap perlu dihormati bila entry point-nya memang endpoint tersebut.
- **Dua request bersamaan:** request kedua menunggu lock pertama lalu fresh-read state pasca-commit. Jika transaksi pertama rollback, request kedua boleh menjadi aktivasi yang melakukan seluruh chain; jika transaksi pertama commit, request kedua mengikuti cabang ACTIVE di atas.
- **Retry setelah constraint duplicate:** rollback seluruh transaksi, fresh-read dan rekonsiliasi. Duplicate key yang tak cocok dengan chain lengkap bukan alasan untuk mengabaikan error atau meng-upsert.

Tidak ada perubahan state/timestamp hanya karena retry, timeout, GET, atau validasi idempotency. Physical UNIQUE/FK yang tepat masih **OPEN — TECHNICAL DESIGN**; identitas logis Option B tetap disetujui.

### 10.5 Curriculum identity consistency

Enrollment merupakan sumber otoritatif untuk `class_id` dan `curriculum_version_id` yang dipatok. Himpunan Module/Lesson dibaca melalui kepemilikan Class pada versi itu, bukan melalui “latest version” saat activation dan bukan dari payload client. Setiap child row membawa identitas penuh Option B dan harus membuktikan: tuple Enrollment/Class/Version cocok; Module milik Class yang dipatok; Lesson milik Module/Class tersebut. Lesson di luar pasangan Class/Version harus tidak masuk chain.

PO-PS-07 Option B tidak berubah. Jangan menambah/menghapus identity column/FK sebagai keputusan baru. Candidate key, FK order, supporting index, nullability, type/signedness dan physical uniqueness tetap memerlukan finalisasi teknis.

Konten CurriculumVersion published immutable; publikasi versi baru tidak menulis ulang Lesson atau progress chain versi lama. **APPROVED PO DECISION — Archived Pinned Version Activation:** Enrollment yang pin-nya ditetapkan secara sah ketika Version `PUBLISHED` tetap boleh menjadi `ACTIVE` jika Version berubah menjadi `ARCHIVED` sebelum aktivasi selesai. Validasi Program/Class/Version dan seluruh LessonProgress tetap menggunakan pinned Version yang sama; client tidak boleh memberikan pin pengganti. Enrollment baru/re-enrollment tetap mengikuti K-32 dan memakai Version/Class terbaru yang `PUBLISHED`; Enrollment yang sudah `ACTIVE` tetap mengikuti K-10 dan dapat diselesaikan setelah Version/Class diarsipkan. Tidak ada konflik keputusan antara ketiga kasus ini. Mekanisme fisik untuk membuktikan waktu dan keabsahan pin, lock/isolation, serta transaksi untuk mengoordinasikan perubahan status tetap **OPEN — TECHNICAL DESIGN / NOT VERIFIED**; keputusan ini tidak menentukan payment/settlement predicate.

### 10.6 Deadlock, rollback, recovery dan fail-closed behavior

| Kegagalan | Perilaku/recovery yang direkomendasikan | Klasifikasi |
|---|---|---|
| Insert LessonProgress gagal di tengah | Rollback transaksi penuh. Tidak ada hasil committed ACTIVE/parsial. Setelah rollback dipastikan, retry dari fresh read hanya untuk error sementara dan Enrollment masih eligible | Atomic outcome **APPROVED PO DECISION**; retry policy **TECHNICAL RECOMMENDATION** |
| Constraint/FK/check violation | Rollback penuh; jangan retry identik secara buta. Catat constraint/error dan identity, investigasi data/design mismatch | **TECHNICAL RECOMMENDATION** |
| Duplicate key | Rollback; fresh-read di transaksi baru. Terima sebagai idempotent hanya jika Enrollment ACTIVE dan chain persis lengkap; selain itu fail closed/ops review | **TECHNICAL RECOMMENDATION**; final constraints **OPEN** |
| Deadlock (mis. InnoDB 1213) | Lepaskan transaksi korban sepenuhnya; bounded retry seluruh transaksi dengan backoff+jitter setelah fresh read. Setelah batas retry, fail closed dan observability/ops escalation | **TECHNICAL RECOMMENDATION**; belum diuji |
| Lock wait timeout (mis. 1205) | Jangan mengasumsikan seluruh transaksi otomatis rollback pada semua konfigurasi. Explicitly abort/rollback seluruh unit, buang state transaksi, fresh-read sebelum bounded retry; jangan retry statement saja | **TECHNICAL RECOMMENDATION**; `innodb_rollback_on_timeout`, engine dan runtime behavior **NOT VERIFIED** |
| Koneksi putus sebelum commit dimulai | Hasil transaksi mungkin sudah rollback oleh server atau status belum diketahui; koneksi baru dan fresh-read authoritative sebelum retry | **OPEN — TECHNICAL DESIGN** |
| Koneksi putus/timeout saat atau sesudah commit; hasil tidak diketahui | Jangan provisioning ulang membabi buta. Koneksi baru membaca Enrollment dan chain; ACTIVE+complete berarti commit berhasil, pre-ACTIVE+no rows dapat dicoba ulang setelah lifecycle check, partial/mismatch berarti fail closed dan investigasi | **TECHNICAL RECOMMENDATION** |
| Commit gagal / outcome tidak diketahui | Perlakukan sebagai ambiguous, bukan otomatis gagal. Fresh-read lewat koneksi baru; jangan menyimpulkan rollback tanpa bukti | **TECHNICAL RECOMMENDATION**; driver/runtime **NOT VERIFIED** |
| Rollback error atau koneksi tidak dapat memastikan rollback | Tandai koneksi tidak layak dipakai lagi, hentikan mutation/retry otomatis, fresh-read dari koneksi baru/otoritatif dan eskalasi operasional bila state belum jelas | **TECHNICAL RECOMMENDATION**; mekanisme ops **OPEN** |
| Retry melihat Enrollment ACTIVE tetapi chain parsial/mismatch | Fail closed; jangan mengubah status, menambah row yang hilang, menghapus row, atau rewrite state secara otomatis. Preserve evidence dan investigasi recovery terotorisasi terpisah | Atomicity invariant **APPROVED PO DECISION**; repair procedure **OPEN — TECHNICAL DESIGN** |

Atomic transaction mewajibkan rollback jika satu insert gagal, tetapi desain ini tidak mengklaim rollback selalu sukses atau menghapus kebutuhan recovery. Bila tabel bukan transactional, ada operasi eksternal, atau state hasil commit/rollback tidak dapat dipastikan, activation harus dihentikan sampai state direkonsiliasi melalui prosedur operasional yang disetujui. Tidak membuat repair script atau operasi database dalam pekerjaan ini.

### 10.7 Observability dan batas timestamp

Rekomendasi logging terstruktur untuk correlation/request ID, Enrollment ID, pinned Class/Version, expected dan inserted Lesson count, actor reference yang minim data pribadi, hasil commit/rollback/ambiguous, error class/database code, retry number, serta transaction/lock duration. Jangan log isi learner content atau token/secret. Log observability bukan pengganti audit schema, dan retensi/akses log masih mengikuti kebijakan operasional yang ada.

Bedakan waktu Enrollment `ACTIVE`, waktu eager row dibuat, `started_at` eksplisit pertama, dan completion. K-26 mewajibkan timestamp baru ditulis service dalam UTC; tidak bergantung pada `CURRENT_TIMESTAMP`. Semantik START pertama **APPROVED PO DECISION**; completion timestamp dan state tetap **BLOCKED BY K-41**. Nama/kolom, tipe, nullability, precision dan cara memastikan waktu konsisten antar-row adalah **OPEN — TECHNICAL DESIGN**.

### 10.8 Belum diverifikasi

Isolation/lock design, transaksi satu koneksi, engine transactional, unique/FK physical enforcement, deadlock/timeout handling, behavior driver saat commit uncertainty, idempotency, recovery runbook, dan seluruh race scenario **NOT VERIFIED**. Hanya static design yang dilakukan; tidak ada database, source, runtime atau test evidence pada review ini.

## 11. Enrollment terminal

Untuk Enrollment `COMPLETED` atau `ARCHIVED`, tidak boleh ada learning mutation, termasuk START dan perubahan state/timestamp progress. Historical read tetap tunduk pada eligibility STD-ARCH; desain ini tidak memperluas atau mengubah eligibility tersebut. Server memeriksa status Enrollment sebelum mutation dan menolak bila terminal. Kode respons, audit event, serta penanganan race antara terminalisasi Enrollment dan mutation masih **OPEN — TECHNICAL DESIGN**; rekomendasi adalah mengurutkan pemeriksaan dan perubahan dalam transaksi/locking yang konsisten setelah mekanisme tersebut dirancang.

## 12. Open decisions dan technical dependencies

| Item | Status | Pemilik / dependency |
|---|---|---|
| Event `START`: halaman tidak memulai Lesson; explicit learner action memicu `NOT_STARTED` → `IN_PROGRESS`; waktu konseptual start pertama | **APPROVED PO DECISION** | Timestamp physical contract dan endpoint behavior tetap technical design |
| Sequential access: Lesson berikutnya menunggu Lesson sebelumnya `COMPLETED`; locked START ditolak HTTP 409, dengan respons hanya title/state | **APPROVED PO DECISION** | K-14; jangan meminta persetujuan ulang |
| Mekanisme menghitung eligibility, membaca prerequisite progress, membuktikan identitas, dan menangani locking/concurrent request sesuai K-14 | **OPEN — TECHNICAL DESIGN** | Rekomendasi server-side; query, transaction/isolation, dan bukti concurrency belum ditetapkan/diverifikasi |
| Trigger eager provisioning saat Enrollment resmi `ACTIVE`; seluruh row awal `NOT_STARTED`; satu atomic transaction activation+chain | **APPROVED PO DECISION** | Hasil atomik tidak bergantung pada statement order; implementasi/engine tetap belum diverifikasi |
| Transaction statement order, Enrollment lock, canonical lock order, isolation, retry/deadlock/timeout dan recovery | **OPEN — TECHNICAL DESIGN** | Usulan rinci §§10.2–10.8; concurrency dan operational evidence belum ada |
| Status/timestamp Enrollment activation dan waktu row provisioning (physical fields) | **OPEN — TECHNICAL DESIGN** | Pisahkan dari konseptual `started_at`; K-26 mensyaratkan service-written UTC |
| Archived Pinned Version Activation: Enrollment dipin secara sah saat Version `PUBLISHED`, lalu Version menjadi `ARCHIVED` sebelum activation selesai | **APPROVED PO DECISION** | Aktivasi menggunakan pin yang sama; validasi Program/Class/Version dan provisioning semua Lesson dari versi itu. Jangan terima pin pengganti dari client. Bukti fisik waktu/keabsahan pin dan mekanisme lifecycle tetap technical design OPEN/NOT VERIFIED |
| Enrollment baru/re-enrollment setelah adanya Version yang lebih baru | **APPROVED PO DECISION** | Tetap mengikuti K-32: gunakan Version/Class terbaru yang `PUBLISHED`; Archived Pinned Version Activation tidak mengubah aturan ini |
| Enrollment yang telah `ACTIVE` ketika Class/Version diarsipkan | **APPROVED PO DECISION** | Tetap mengikuti K-10; keputusan baru tidak mengubah hak penyelesaian Enrollment aktif |
| Completion criteria, bukti, validator, aggregation, dan event untuk setiap kategori | **BLOCKED BY K-41** | Seluruh empat kategori masih **NOT YET IMPLEMENTED**; kebijakan dan validator harus tersedia |
| Timestamp fields, type, nullability, UTC writer, retry semantics | **OPEN — TECHNICAL DESIGN** | Final physical specification dan service contract; `completed_at` menunggu K-41 |
| Endpoint response/error selain locked Lesson HTTP 409; duplicate/concurrent START | **OPEN — TECHNICAL DESIGN** | API contract, idempotency, dan concurrency design |
| Idempotency activation, observability, rollback certainty dan operational repair authority | **OPEN — TECHNICAL DESIGN / NOT VERIFIED** | Tidak ada automatic repair; ambiguous/partial state fail closed dan butuh prosedur terotorisasi |
| Completion Module/evaluation conditions yang berlaku serta dampaknya ke Enrollment | **OPEN — TECHNICAL DESIGN** untuk rincian; jangan mengubah K-15 | Harus konsisten dengan K-15 dan keputusan evaluation terkait; tidak disimpulkan dari Lesson saja |
| Constraint/index/FK final dan konsistensi tipe fisik | **OPEN — TECHNICAL DESIGN / NOT VERIFIED** | Tinjau terhadap semua parent candidate keys dan schema final; tidak ada inspeksi DB pada pekerjaan ini |
| Eligibility historical read serta race terhadap terminal Enrollment | **APPROVED PO DECISION** untuk prinsip STD-ARCH; detail teknis **OPEN — TECHNICAL DESIGN** | Ikuti kebijakan STD-ARCH; jangan membuat mutasi |

## 13. Risiko dan skenario kegagalan

- **K-41 belum tersedia:** completion yang dibuka lebih awal dapat menghasilkan klaim palsu atau state yang tidak bisa dibuktikan. Mitigasi: completion mutation tetap tertutup sampai validator applicable tersedia.
- **START side effect:** keputusan PO telah menetapkan explicit action; page view/GET tidak mengubah state. Risiko tersisa adalah duplicate/concurrent START dan retry semantics, yang perlu technical contract dan bukti.
- **Out-of-order request:** request stale dapat mencoba memulai Lesson terkunci. Mitigasi: hitung eligibility di server pada saat mutation; locked request tetap 409.
- **Request activation bersamaan/retry:** tanpa serialization/idempotency dapat memicu duplicate chain atau overwrite. Rekomendasi: Enrollment lock, unique identity, whole-transaction retry dan ACTIVE-chain reconciliation; **NOT VERIFIED**.
- **Enrollment beralih terminal bersamaan dengan mutation:** dapat terjadi write setelah penutupan bila pemeriksaan tidak atomic. Mitigasi: desain locking/transaction yang mengurutkan kedua operasi.
- **Rantai progress parsial:** desain PO mensyaratkan status ACTIVE dan seluruh chain committed bersama. Partial state menunjukkan atomicity/engine/integrity failure atau kondisi lama yang tidak konsisten; fail closed, jangan repair otomatis, dan investigasi melalui otorisasi terpisah.
- **Versi berubah saat activation:** jika proses mengabaikan Enrollment pin atau published immutability, chain bisa tercampur antarversi. Mitigasi: gunakan pin Enrollment, validasi tuple, koordinasikan parent lifecycle locks, dan jangan gunakan latest Version sebagai pengganti.
- **Commit/rollback tidak pasti:** retry buta dapat menggandakan atau mengubah chain. Mitigasi: koneksi baru dan fresh authoritative read; state mismatch memerlukan operational investigation.
- **Identitas lintas versi salah:** pencampuran `CurriculumVersion` atau Class dapat membuka Lesson yang bukan milik Enrollment. Mitigasi: pertahankan seluruh Option B tuple dan FK/candidate-key consistency; constraint final belum diverifikasi.
- **Timestamp ambigu:** waktu row dibuat dianggap sebagai waktu belajar atau `updated_at` berubah pada read/retry. Mitigasi: satu definisi event per timestamp dan jangan mengubah pada no-op.

## 14. Traceability dan dokumen sumber

Review ini menggunakan dokumen berikut sebagai sumber read-only:

- `docs/phase-04/PHASE_04_1_TECHNICAL_SPECIFICATION.md` — entitas, identitas Option B, kandidat relasi, dan batas K-41/K-42.
- `docs/phase-04/PHASE_04_1_IMPLEMENTATION_READINESS_CHECKLIST.md` — gate, dependency, serta status kesiapan/implementasi.
- `docs/phase-04/PHASE_04_1_MIGRATION_PLAN.md` — urutan dan boundary Phase 04.1.
- `docs/phase-04/PHASE_04_1_OPERATIONAL_REVIEW.md` — operasional Enrollment, Lesson access, dan lifecycle.
- `docs/srs/phase-2-curriculum/DECISION_LOG.md` — keputusan O-06, PO-H06, PO-H09 dan keputusan produk terkait.
- `docs/phase-04/PHASE_04_1_PHYSICAL_SCHEMA_PO_DECISION_RECORD.md` — PO-PS-07 Option B dan identitas progress.
- `docs/phase-04/PHASE_04_1_K41_VALIDATOR_READINESS_AUDIT.md` — status empat kategori K-41 dan validator.
- `docs/phase-04/PHASE_04_1_CONSOLIDATED_TECHNICAL_DECISION_CLOSURE.md` — konsolidasi technical decision dan status OPEN.
- [MySQL 8.4 Error Reference — InnoDB error handling](https://dev.mysql.com/doc/mysql-errors/8.4/en/server-error-reference.html) — semantics error 1205 (statement rollback) dan deadlock rollback.
- [MySQL 8.4 Reference Manual — InnoDB transaction isolation](https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html) — default `REPEATABLE READ`, locking reads, gap/next-key locks dan phantom trade-offs.
- [MySQL 8.4 Reference Manual — Deadlock detection](https://dev.mysql.com/doc/refman/8.4/en/innodb-deadlock-detection.html) — InnoDB deadlock detection dan pemilihan transaksi korban.

| Keputusan / batas | Traceability | Status dalam desain |
|---|---|---|
| Vocabulary tiga status | O-06; Technical Specification | **APPROVED PO DECISION**; tidak menganggap transisi otomatis disetujui |
| Identitas Option B, stable ID, satu row per Enrollment/Lesson | PO-PS-07; Technical Specification | **APPROVED PO DECISION** |
| Fresh progress chain, tanpa copy/reuse legacy | PO-PS-07; Alternative C / legacy preservation | **APPROVED PO DECISION** |
| Maksimal satu Enrollment `ACTIVE` per learner | K-05 | **APPROVED PO DECISION**; mekanisme activation serialization **OPEN — TECHNICAL DESIGN** |
| Explicit START pertama; GET/read tidak memulai Lesson | Keputusan PO terbaru dalam instruksi task; K-12 | **APPROVED PO DECISION**; timestamp physical contract OPEN |
| Sequential access, locked START 409, locked response hanya title/state, completion sebelum Lesson berikutnya | K-14 | **APPROVED PO DECISION**; mekanisme enforcement **OPEN — TECHNICAL DESIGN** |
| Eager progress chain ketika Enrollment menjadi ACTIVE; seluruh Lesson dalam pinned Version; initial state `NOT_STARTED`; activation+provisioning atomic | Keputusan PO terbaru dalam instruksi task; PO-PS-07; K-05–K-10 lifecycle | **APPROVED PO DECISION**; transaction implementation **NOT VERIFIED** |
| Enrollment yang dipin secara sah ketika Version `PUBLISHED` tetap boleh diaktivasi dengan pin yang sama setelah Version menjadi `ARCHIVED`; validasi Program/Class/Version; semua LessonProgress berasal dari pin itu | **Archived Pinned Version Activation — keputusan PO terbaru** | **APPROVED PO DECISION**; bukti fisik pin dan mekanisme transaksi/locking **OPEN / NOT VERIFIED** |
| Module completion oleh server dari Lesson/evaluation conditions | K-15 | **APPROVED PO DECISION**; jangan samakan dengan Lesson/Enrollment completion |
| Semua Lesson Program 01 required | PO-H06 | **APPROVED PO DECISION** |
| Reopen COMPLETED saat ACTIVE tanpa reset | PO-H09 / K-14 | **APPROVED PO DECISION** |
| Terminal Enrollment no learning mutation | STD-ARCH | **APPROVED PO DECISION** |
| Empat kategori K-41 | K-41 Audit / readiness checklist | **NOT YET IMPLEMENTED**; completion **BLOCKED BY K-41** |
| Exact timestamp contract/provisioning/concurrency mechanism | K-26 dan OPEN register | Proposal teknis saja; **OPEN**, **NOT VERIFIED** |

## 15. Klasifikasi akhir dan langkah berikutnya

- **APPROVED PO DECISION:** vocabulary status; Option B identity dan stable ID; satu progress per Enrollment/Lesson; fresh chain tanpa legacy reuse; explicit learner START (GET tidak mengubah state; `started_at` konseptual pada START pertama sukses); eager provisioning semua Lesson pada pinned Version ketika Enrollment resmi `ACTIVE`; initial persisted state `NOT_STARTED`; activation dan seluruh provisioning satu atomic transaction; Archived Pinned Version Activation untuk Enrollment yang pin-nya ditetapkan sah saat Version `PUBLISHED`, tetap memakai pin yang sama walau Version menjadi `ARCHIVED` sebelum activation selesai; K-32 untuk Enrollment baru/re-enrollment; K-10 untuk Enrollment yang telah `ACTIVE`; kebijakan K-14 sequential access/locked HTTP 409/reopening; K-15 server Module completion; PO-H06 seluruh Lesson Program 01 required; STD-ARCH terminal mutation dan historical-read boundary.
- **TECHNICAL RECOMMENDATION:** lock User untuk K-05 lalu Enrollment untuk serialisasi target; validasi pin Version/Class serta full Lesson set; insert chain lalu update ACTIVE dalam satu transaction; unique identity sebagai duplicate guard; ACTIVE retry hanya menerima chain yang tepat/lengkap; fail closed pada mismatch; bounded whole-transaction retry setelah fresh read; tidak ada destructive upsert/automatic repair.
- **OPEN — TECHNICAL DESIGN:** cara membuktikan secara fisik bahwa pin Enrollment ditetapkan secara sah ketika Version `PUBLISHED`; validasi identitas Program/Class/Version; statement order, lock order dan isolation, physical FK/UNIQUE/index/types/timestamps, idempotency/API response, bounded retry policy, operational recovery, log access/retention, dan repair authority.
- **NOT VERIFIED:** mekanisme penyimpanan bukti pin dan status Version saat pin ditetapkan, transaksi, locking/isolation, validasi identitas Program, concurrency, retry/recovery, serta seluruh physical constraints belum diverifikasi melalui implementasi/evidence.
- **NOT VERIFIED:** tidak ada implementasi, integrasi, concurrency, transaction, atau validator yang diverifikasi oleh dokumen ini. Tidak dilakukan inspeksi live database atau pengujian.
- **NOT YET IMPLEMENTED:** seluruh empat kategori K-41.
- **BLOCKED BY K-41:** transisi completion ke `COMPLETED`, pengisian completion evidence dan kontrak timestamp completion.

### Rekomendasi langkah berikutnya

Lanjutkan technical finalization pada bukti fisik pin yang ditetapkan saat Version `PUBLISHED`, validasi identitas Program/Class/Version, order lock/isolation, identity constraints, timestamp fields, response/idempotency contract, dan operational recovery. Kebijakan Archived Pinned Version Activation telah disetujui dan tidak lagi OPEN untuk keputusan PO. Siapkan implementasi serta concurrency/rollback evidence hanya setelah authorization terpisah. Jangan membuka completion mutation atau menyatakan validator siap sampai keempat kategori K-41 memiliki criteria dan validator yang disetujui serta bukti implementasi/verifikasi yang sesuai. Dokumen ini tetap rancangan teknis DRAFT; physical schema belum disetujui; **Gate 2 BELUM TERTUTUP**; **Gate 3, Gate 4, dan Gate 5 BLOCKED**; tidak ada migration authoring atau implementasi yang diotorisasi.
