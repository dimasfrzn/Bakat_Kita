'use strict';
/* eslint @typescript-eslint/no-require-imports: "off" */

// Demo content authoring source + local validator. Does not access MySQL.
const fs = require('node:fs');
const path = require('node:path');

const paths = [
  { slug: 'web-developer-frontend', name: 'Web Developer (Frontend)', skills: [
    ['html-css', 'HTML & CSS', [
      ['Sebuah kontrol aksi dikenali screen reader sebagai teks biasa dan tidak dapat diaktifkan dengan keyboard. Elemen HTML mana yang paling tepat untuk menggantinya?', ['<div onclick="...">', '<button type="button">', '<span role="text">', '<b tabindex="-1">'], 1, 'Elemen button memberi semantik tombol dan dukungan keyboard bawaan; labelnya tetap perlu menjelaskan tindakan.'],
      ['Judul utama halaman perlu tampil paling menonjol dan dikenali struktur dokumen. Markup mana yang paling sesuai?', ['<strong class="besar">Judul</strong>', '<h1>Judul</h1>', '<div class="title">Judul</div>', '<p><b>Judul</b></p>'], 1, 'h1 menyatakan heading tingkat teratas; tampilan dapat diatur dengan CSS.'],
      ['Dua kolom harus tetap berdampingan lalu membungkus pada layar sempit. Layout CSS mana yang paling sesuai?', ['display: grid dengan kolom responsif', 'position: absolute untuk setiap kolom', 'float: left tanpa aturan lebar', 'white-space: nowrap pada container'], 0, 'Grid responsif mengatur kolom dan dapat berubah mengikuti lebar container.'],
      ['Teks putih pada latar kuning pucat sulit dibaca. Perbaikan paling langsung adalah?', ['Memperbesar letter-spacing saja', 'Menggunakan warna teks lebih gelap dengan kontras memadai', 'Menambahkan underline pada semua teks', 'Mengurangi ukuran font'], 1, 'Kontras warna yang memadai membantu keterbacaan; dekorasi tidak memperbaiki kontras.'],
      ['Gambar dekoratif tidak menyampaikan informasi. Nilai alt yang tepat adalah?', ['Nama file gambar', 'Deskripsi panjang seluruh halaman', 'String kosong alt=""', 'Menghilangkan atribut alt'], 2, 'Alt kosong menandai gambar dekoratif agar dilewati pembaca layar.'],
      ['Box model memakai ukuran konten 200px, padding kiri-kanan 20px, border kiri-kanan 2px, tanpa margin. Lebar luar dengan content-box adalah?', ['200px', '220px', '240px', '244px'], 3, 'Lebar luar = 200 + 40 padding + 4 border = 244px.'],
      ['Form memiliki label “Email” yang harus terhubung ke input. Cara yang benar adalah?', ['Label memakai for yang sama dengan id input', 'Label diletakkan setelah input tanpa atribut', 'Placeholder dianggap sebagai label', 'Gunakan title pada form saja'], 0, 'Pasangan for/id menghubungkan label secara eksplisit dengan kontrol.'],
      ['Navbar desktop berisi banyak tautan dan meluber di ponsel. Pendekatan responsif yang tepat adalah?', ['Menyembunyikan semua tautan di semua ukuran', 'Mengatur layout dengan breakpoint dan menyediakan navigasi mobile yang dapat diakses', 'Memperkecil font sampai sangat kecil', 'Memaksa lebar halaman mengikuti navbar'], 1, 'Breakpoint dapat menyusun ulang navigasi sambil mempertahankan akses pada layar kecil.'],
    ]],
    ['javascript', 'JavaScript', [
      ['Apa nilai akhir `x` setelah `let x = 2; x += 3 * 4;`?', ['20', '14', '24', '9'], 1, 'Perkalian dievaluasi lebih dahulu: 2 + (3 × 4) = 14.'],
      ['Fungsi menerima angka teks dari form dan perlu menjumlahkan dua nilai numerik. Langkah aman sebelum penjumlahan adalah?', ['Menggabungkan string dengan +', 'Mengubah input menjadi angka dan memvalidasi hasilnya', 'Menghapus semua nol', 'Memakai eval pada input'], 1, 'Konversi dan validasi eksplisit mencegah konkatenasi string serta nilai tidak valid.'],
      ['Pada `const user = {name: "A"}; user.name = "B";`, apa yang terjadi?', ['Error karena semua properti const beku', 'Properti dapat berubah, tetapi binding user tidak dapat diarahkan ulang', 'Objek otomatis menjadi null', 'Nama berubah hanya pada salinan'], 1, 'const melindungi binding, bukan membekukan isi objek.'],
      ['Kapan callback `.then()` pada Promise dijalankan?', ['Sebelum fungsi sinkron selesai', 'Setelah Promise fulfilled', 'Hanya ketika Promise rejected', 'Setiap kali halaman dirender'], 1, 'then menangani pemenuhan Promise dan berjalan melalui antrean microtask.'],
      ['Daftar harga perlu menghasilkan array baru dengan biaya layanan Rp2.000 ditambahkan ke setiap nilai, tanpa mengubah array asal. Metode mana yang paling sesuai?', ['prices.forEach(price => price + 2000)', 'prices.map(price => price + 2000)', 'prices.filter(price => price + 2000)', 'prices.sort((a, b) => a + 2000)'], 1, 'map menghasilkan array baru dengan satu hasil transformasi untuk setiap elemen; forEach tidak mengembalikan array hasil.'],
      ['Apa hasil `typeof null` pada JavaScript?', ['"null"', '"undefined"', '"object"', '"boolean"'], 2, 'Karena perilaku historis bahasa, typeof null menghasilkan "object".'],
      ['Sebuah fungsi async mengambil JSON. Pola mana yang menangani kegagalan jaringan, status HTTP gagal, dan parsing respons?', ['const r = await fetch(url); return r.json();', 'try { const r = await fetch(url); if (!r.ok) throw new Error(); return await r.json(); } catch (e) { handleError(e); }', 'setTimeout(() => fetch(url), 0);', 'JSON.parse(await fetch(url))'], 1, 'fetch perlu diperiksa melalui response.ok untuk status HTTP; try/catch menangani rejection jaringan, error HTTP yang dilempar, dan kegagalan parsing.'],
      ['Apa yang dilakukan `Array.filter()`?', ['Mengubah setiap item dan selalu mempertahankan panjang array', 'Menghasilkan array baru dari item yang memenuhi predicate', 'Mengurutkan array di tempat', 'Menghapus item dari array asli secara langsung'], 1, 'filter membuat array baru yang hanya memuat elemen dengan predicate bernilai true.'],
    ]],
    ['framework-react', 'Framework React', [
      ['Komponen perlu menyimpan nilai input yang berubah saat pengguna mengetik. Mekanisme React yang sesuai adalah?', ['Variabel global yang diubah langsung', 'useState dan handler onChange', 'Mengubah DOM dengan innerHTML setiap ketikan', 'useMemo sebagai penyimpanan state'], 1, 'useState menyimpan nilai antar render dan setter memicu render berikutnya.'],
      ['Mengapa efek yang memasang event listener global biasanya mengembalikan fungsi cleanup?', ['Untuk menghapus listener saat efek dibersihkan agar tidak bocor atau terduplikasi', 'Untuk memaksa komponen selalu unmount', 'Untuk mengubah props menjadi state', 'Untuk mematikan semua event React'], 0, 'Cleanup melepaskan listener sebelum efek dijalankan ulang atau komponen dilepas.'],
      ['Komponen anak hanya perlu menampilkan nama yang dikirim induk. Cara yang sesuai adalah?', ['Membaca variabel lokal induk secara langsung', 'Menerima nama melalui props', 'Menyimpan nama di window', 'Mengambilnya dari document.title'], 1, 'Props adalah jalur data deklaratif dari komponen induk ke anak.'],
      ['Mengapa memanggil setter state berkali-kali berdasarkan nilai state lama dapat memakai updater function?', ['Updater menerima state sebelumnya yang terbaru', 'Updater mencegah render selamanya', 'Updater mengubah state menjadi immutable otomatis', 'Updater menggantikan semua props'], 0, 'Bentuk fungsional menghindari pembacaan closure state yang sudah usang.'],
      ['Sebuah daftar item diurutkan ulang. Key yang paling tepat adalah?', ['Indeks posisi jika urutan selalu berubah', 'Nilai unik dan stabil milik item', 'Math.random() saat render', 'Nama komponen yang sama untuk semua item'], 1, 'Identitas stabil menjaga state elemen tetap terkait dengan item yang benar.'],
      ['Apa konsekuensi menaruh nilai yang berubah di dependency array useEffect?', ['Efek berjalan ulang ketika nilai dependency berubah', 'Nilai otomatis menjadi konstan', 'Komponen berhenti menerima props', 'Efek berubah menjadi event handler'], 0, 'React membandingkan dependency dan menjalankan ulang efek jika ada perubahan.'],
      ['Form perlu menampilkan input terkontrol. Kombinasi yang benar adalah?', ['value dari state dan onChange yang memperbarui state', 'defaultValue dan tidak ada handler', 'innerHTML dan ref wajib', 'checked pada elemen text input tanpa state'], 0, 'value dan onChange menjaga DOM tetap sinkron dengan state React.'],
      ['Komponen mahal menerima props yang sama berulang kali. Apa batasan React.memo?', ['Selalu mencegah seluruh render aplikasi', 'Dapat melewati render anak ketika props tidak berubah menurut pembanding', 'Menggantikan kebutuhan state', 'Menyimpan data ke database'], 1, 'React.memo adalah optimasi render berbasis props, bukan jaminan global.'],
    ]],
    ['rest-api-database-dasar', 'REST API & database dasar', [
      ['Klien ingin meminta representasi daftar Career Path tanpa mengubah data. Metode HTTP yang tepat adalah?', ['POST', 'GET', 'PATCH', 'DELETE'], 1, 'GET digunakan untuk mengambil representasi resource tanpa meminta perubahan.'],
      ['API membuat resource baru dan mengembalikan lokasi resource. Status sukses yang lazim adalah?', ['200', '201', '304', '500'], 1, '201 Created menyatakan resource baru berhasil dibuat.'],
      ['Query mencari user berdasarkan email. Cara yang aman terhadap SQL injection adalah?', ['Menyisipkan input langsung ke string SQL', 'Menggunakan parameter placeholder dan binding nilai', 'Menghapus spasi lalu interpolasi', 'Mengenkripsi seluruh query di browser'], 1, 'Prepared/bound parameters memisahkan data dari sintaks SQL.'],
      ['Sebuah tabel enrollment menyimpan user_id dan career_path_id. Tujuan foreign key adalah?', ['Mempercepat seluruh query secara otomatis', 'Menjaga referensi mengarah ke baris induk yang valid', 'Mengganti unique constraint', 'Menyimpan JSON pengguna'], 1, 'Foreign key menegakkan integritas referensial antar tabel.'],
      ['Klien mengirim JSON rusak ke endpoint. Respons yang paling tepat adalah?', ['201 Created', '400 Bad Request', '204 No Content', '301 Moved Permanently'], 1, '400 menunjukkan request tidak dapat diproses karena format atau input tidak valid.'],
      ['Dua query harus berhasil bersama atau sama-sama dibatalkan. Fitur database yang sesuai adalah?', ['Index', 'Transaction dengan commit/rollback', 'View saja', 'HTTP cache'], 1, 'Transaksi memberi sifat atomik untuk sekumpulan perubahan database.'],
      ['API membutuhkan autentikasi dan session tidak tersedia. Status yang sesuai adalah?', ['401 Unauthorized', '403 Forbidden', '404 Not Found', '409 Conflict'], 0, '401 menunjukkan kredensial autentikasi tidak tersedia atau tidak valid.'],
      ['Tabel jawaban punya banyak baris untuk satu attempt. Desain relasional yang tepat adalah?', ['Simpan semua jawaban sebagai nama kolom baru', 'Satu baris per jawaban dengan FK ke attempt dan soal', 'Salin seluruh tabel user per attempt', 'Simpan hanya di log server'], 1, 'Baris terpisah dengan foreign key menjaga struktur relasional dan memungkinkan banyak jawaban.'],
    ]],
    ['git-github', 'Git & GitHub', [
      ['Sebelum membuat commit, Anda ingin melihat ringkasan file yang berubah serta status staging-nya. Perintah yang paling tepat adalah?', ['git status', 'git diff --word-diff', 'git log --stat', 'git remote -v'], 0, 'git status merangkum file yang berubah dan apakah perubahannya sudah berada di staging area.'],
      ['Perubahan terpilih sudah ditambahkan ke staging area. Perintah untuk merekamnya adalah?', ['git fetch', 'git commit', 'git checkout -- .', 'git remote'], 1, 'git commit membuat snapshot dari perubahan yang sudah di-stage.'],
      ['Sebelum menggabungkan branch fitur ke main, tim ingin mendiskusikan perubahan. Fitur GitHub yang sesuai adalah?', ['Release tag', 'Pull request', 'Git stash', 'Fork lokal saja'], 1, 'Pull request menyediakan review dan diskusi sebelum merge.'],
      ['Anda perlu mengunduh commit terbaru dari remote tanpa langsung menggabungkannya ke branch saat ini. Gunakan?', ['git fetch', 'git merge --abort', 'git reset --hard', 'git clean'], 0, 'git fetch mengambil objek/ref remote tanpa mengubah branch kerja saat ini.'],
      ['Terjadi merge conflict pada file. Langkah yang tepat adalah?', ['Menghapus repository', 'Memeriksa penanda konflik, memilih hasil yang benar, lalu menandai file selesai', 'Menjalankan push paksa langsung', 'Menghapus seluruh riwayat'], 1, 'Konflik diselesaikan dengan mengedit hasil gabungan dan men-stage file.'],
      ['File rahasia sudah telanjur masuk staging tetapi belum di-commit. Cara mengeluarkannya dari staging tanpa menghapus file adalah?', ['git restore --staged nama-file', 'git rm -rf .', 'git clean -fd', 'git push --delete'], 0, 'restore --staged mengeluarkan perubahan dari index sambil mempertahankan file kerja.'],
      ['Apa kegunaan branch fitur?', ['Mengisolasi pekerjaan agar perubahan dapat dikembangkan sebelum digabung', 'Mengganti kebutuhan backup', 'Menghapus commit main', 'Membuat database otomatis'], 0, 'Branch memberi garis kerja terpisah untuk perubahan tertentu.'],
      ['Commit sudah dibagikan ke tim dan perlu dibatalkan secara aman dengan commit baru. Perintah yang sesuai adalah?', ['git revert', 'git reset --hard HEAD~1', 'git clean -fd', 'git branch -D main'], 0, 'git revert membuat commit baru yang membalik perubahan tanpa menulis ulang riwayat bersama.'],
    ]],
    ['deployment', 'Deployment', [
      ['Aplikasi lokal berjalan tetapi deployment gagal karena variabel koneksi tidak ada. Praktik yang tepat adalah?', ['Menaruh rahasia langsung di kode', 'Mengatur environment variable pada platform deployment', 'Mengirim rahasia di URL publik', 'Menyimpan rahasia dalam pesan commit'], 1, 'Konfigurasi sensitif sebaiknya disediakan melalui secret/environment configuration platform.'],
      ['Sebelum rilis, perubahan harus diperiksa pada lingkungan yang menyerupai produksi. Lingkungan apa yang sesuai?', ['Staging', 'Folder Downloads', 'Console browser', 'Branch yang tidak pernah dibangun'], 0, 'Staging digunakan untuk validasi rilis sebelum production.'],
      ['Build berhasil tetapi aplikasi memberi 500 setelah deploy. Informasi pertama yang paling berguna adalah?', ['Log server untuk request/error terkait', 'Warna logo', 'Jumlah follower repo', 'Resolusi monitor'], 0, 'Log runtime memberi bukti error server dan konteks request.'],
      ['Aset gambar baru tidak muncul setelah rilis, sementara HTML sudah diperbarui. Penyebab yang layak diperiksa adalah?', ['Cache/CDN dan URL atau keberadaan aset hasil build', 'Nama branch lokal saja', 'Password pengguna', 'Urutan opsi assessment'], 0, 'Cache dan jalur aset yang tidak tepat sering menyebabkan aset rilis lama atau 404.'],
      ['Mengapa deployment sebaiknya menggunakan proses build yang dapat diulang?', ['Agar artefak dan langkah rilis konsisten', 'Agar tidak perlu pengujian', 'Agar database tidak perlu backup', 'Agar error otomatis hilang'], 0, 'Build yang konsisten membuat hasil rilis dapat direproduksi dan ditelusuri.'],
      ['Sebuah deploy memerlukan perubahan database yang kompatibel. Strategi aman adalah?', ['Deploy kode dan perubahan schema dengan urutan kompatibel serta rencana backup/mitigasi', 'Menghapus database lama sebelum mengecek', 'Mengubah schema manual tanpa catatan', 'Mematikan autentikasi saat rilis'], 0, 'Perubahan kompatibel dan mitigasi mengurangi risiko saat versi kode berganti.'],
      ['Health check deployment seharusnya memastikan apa?', ['Proses aplikasi hidup dan dependensi kritis yang diperlukan siap', 'Semua pengguna sudah login', 'Seluruh halaman punya warna sama', 'Repo memiliki banyak branch'], 0, 'Health check memeriksa kesiapan layanan untuk menerima trafik.'],
      ['Setelah rilis, metrik error meningkat tajam. Respons operasional yang baik adalah?', ['Bandingkan log dan versi rilis, lalu rollback sesuai prosedur bila perlu', 'Tunggu satu hari untuk melihat apakah angka turun sendiri', 'Ulangi deployment yang sama tanpa memeriksa perubahan', 'Matikan alert agar tim tidak terganggu'], 0, 'Investigasi log dan perubahan rilis membantu menentukan mitigasi; rollback terkontrol membatasi dampak bila diperlukan.'],
    ]],
  ]},
  { slug: 'ui-ux-designer', name: 'UI/UX Designer', skills: [
    ['riset-pengguna', 'Riset pengguna', [
      ['Tim ingin mengetahui bagaimana pengguna menyelesaikan tugas, bukan hanya pendapat mereka. Metode yang paling sesuai adalah?', ['Wawancara stakeholder internal saja', 'Observasi usability saat pengguna mengerjakan tugas', 'Polling warna favorit', 'Membaca jumlah like media sosial'], 1, 'Observasi tugas menunjukkan perilaku dan hambatan yang benar-benar terjadi.'],
      ['Tujuan riset belum jelas dan tim belum memahami konteks pengguna. Langkah awal yang baik adalah?', ['Menentukan pertanyaan riset dan merekrut peserta yang relevan', 'Langsung memilih warna produk', 'Membuat kesimpulan dari asumsi tim', 'Mengukur kepuasan setelah produk diluncurkan'], 0, 'Pertanyaan dan kriteria peserta menjaga riset fokus serta relevan.'],
      ['Saat wawancara, pertanyaan mana yang paling kecil kemungkinan menggiring jawaban?', ['“Anda setuju fitur ini mudah, kan?”', '“Ceritakan terakhir kali Anda menyelesaikan tugas ini.”', '“Bukankah cara ini paling cepat?”', '“Anda pasti menyukai desain baru ini?”'], 1, 'Pertanyaan pengalaman konkret bersifat terbuka dan tidak menyarankan jawaban.'],
      ['Lima peserta dari satu tim internal menyukai prototipe. Kesimpulan yang paling bertanggung jawab adalah?', ['Semua pengguna pasti menyukainya', 'Temuan awal hanya mewakili peserta tersebut; perlu sampel sesuai target pengguna', 'Prototipe terbukti meningkatkan pendapatan', 'Riset lanjutan tidak diperlukan'], 1, 'Sampel kecil dan tidak representatif membatasi generalisasi temuan.'],
      ['Apa fungsi screener dalam perekrutan peserta riset?', ['Memastikan kandidat sesuai kriteria penelitian', 'Mengukur kontras warna', 'Membuat prototipe interaktif', 'Mencatat waktu loading'], 0, 'Screener menyaring kandidat berdasarkan karakteristik yang relevan dengan studi.'],
      ['Riset mengumpulkan rekaman suara peserta. Praktik etis yang utama adalah?', ['Merekam tanpa memberi tahu', 'Meminta persetujuan, menjelaskan penggunaan, dan membatasi akses data', 'Mengunggah rekaman ke ruang publik', 'Menyimpan selamanya tanpa alasan'], 1, 'Persetujuan dan perlindungan data menjaga hak serta privasi peserta.'],
      ['Data wawancara menunjukkan beberapa peserta gagal menemukan tombol simpan. Cara sintesis awal yang tepat adalah?', ['Mengelompokkan bukti menjadi pola lalu memeriksa konteks kasus', 'Memilih satu kutipan paling menarik sebagai kebenaran', 'Mengabaikan perilaku yang bertentangan', 'Langsung mengubah seluruh produk'], 0, 'Pengelompokan pola berbasis bukti membantu membedakan temuan dari anekdot.'],
      ['Tim ingin mengetahui apakah peserta dapat menemukan menu “Riwayat” pada struktur navigasi teks yang sudah ditentukan. Metode paling langsung adalah?', ['Tree test dengan tugas menemukan halaman Riwayat', 'Card sort tertutup untuk mengelompokkan kartu fitur', 'Diary study tentang rutinitas harian', 'Preference test untuk membandingkan dua logo'], 0, 'Tree test menguji keberhasilan menemukan tujuan pada struktur navigasi tanpa dipengaruhi tampilan visual.'],
    ]],
    ['wireframing', 'Wireframing', [
      ['Pada tahap awal, tim perlu menyepakati susunan konten tanpa terdistraksi detail visual. Artefak yang tepat adalah?', ['Wireframe fidelitas rendah', 'Mockup final beranimasi', 'Panduan brand lengkap', 'Video promosi'], 0, 'Wireframe low-fidelity membantu fokus pada struktur dan hierarki.'],
      ['Form panjang dibagi menjadi beberapa bagian. Wireframe sebaiknya memperlihatkan?', ['Urutan bagian, label, kontrol, dan navigasi antar langkah', 'Hanya warna tombol', 'Kode database', 'Foto dekoratif saja'], 0, 'Struktur wireframe perlu menjelaskan alur dan elemen yang dibutuhkan pengguna.'],
      ['Pengguna kesulitan menemukan CTA utama di halaman. Perbaikan wireframe yang paling relevan adalah?', ['Memperjelas hierarki dan posisi CTA dekat konteks keputusan', 'Menambah elemen dekoratif', 'Menyamakan ukuran semua elemen', 'Menghapus heading'], 0, 'Hierarki dan kedekatan konteks membantu pengguna menemukan tindakan berikutnya.'],
      ['Apa manfaat anotasi pada wireframe?', ['Menjelaskan perilaku, aturan, atau konten yang belum tampak dari sketsa', 'Menggantikan validasi dengan pengguna', 'Menentukan hasil bisnis otomatis', 'Menyimpan password'], 0, 'Anotasi menyampaikan interaksi dan aturan yang tidak terlihat pada gambar statis.'],
      ['Navigasi desktop memiliki banyak item. Sebelum memilih dropdown, hal yang sebaiknya dilakukan adalah?', ['Mengelompokkan item menurut kebutuhan dan hierarki pengguna', 'Mengecilkan semua label', 'Menghapus item secara acak', 'Menambahkan lebih banyak level menu'], 0, 'Pengelompokan berdasarkan model mental pengguna mengurangi beban pencarian.'],
      ['Layout harus mendukung layar ponsel dan desktop. Wireframe yang baik sebaiknya?', ['Menunjukkan perubahan susunan konten pada beberapa ukuran penting', 'Hanya menggambar versi desktop', 'Mengunci semua elemen pada koordinat absolut', 'Menghilangkan konten di mobile tanpa alasan'], 0, 'Perbedaan breakpoint dapat mengubah urutan dan interaksi, sehingga perlu direncanakan.'],
      ['Tabel data sangat lebar pada layar kecil. Opsi wireframe yang layak dieksplorasi adalah?', ['Prioritaskan kolom penting atau gunakan tampilan alternatif yang dapat dipahami', 'Memaksa semua kolom tetap selebar desktop', 'Mengecilkan teks hingga tak terbaca', 'Menyembunyikan seluruh data tanpa penjelasan'], 0, 'Desain mobile perlu menjaga akses pada informasi penting dengan pola yang sesuai.'],
      ['Dalam wireframe, placeholder teks sebaiknya digunakan dengan hati-hati karena?', ['Panjang dan bentuk konten nyata memengaruhi tata letak serta pemahaman', 'Placeholder selalu lebih akurat dari konten', 'Placeholder menentukan warna brand', 'Placeholder menguji autentikasi'], 0, 'Konten realistis mengungkap kebutuhan ruang dan struktur yang mungkin tertutup placeholder.'],
    ]],
    ['prototyping-figma', 'Prototyping Figma', [
      ['Dua frame Figma perlu terhubung ketika tombol diklik. Fitur yang digunakan adalah?', ['Prototype interaction dengan trigger dan destination', 'Auto Layout saja', 'Component description', 'Export selection'], 0, 'Prototype interaction menghubungkan trigger pada elemen ke frame tujuan.'],
      ['Banyak tombol memakai tampilan dan perilaku yang sama. Cara menjaga konsistensi di Figma adalah?', ['Membuat component dan memakai instance', 'Menggambar ulang setiap tombol', 'Menggabungkan semua frame menjadi satu gambar', 'Mengunci seluruh halaman'], 0, 'Component dan instance memudahkan pemakaian ulang serta pembaruan konsisten.'],
      ['Konten dalam kartu berubah panjang tetapi jarak internal harus tetap rapi. Fitur layout yang sesuai adalah?', ['Auto Layout dengan padding dan spacing', 'Mask image', 'Blend mode', 'Slice tool'], 0, 'Auto Layout menata elemen berdasarkan ukuran konten dan jarak yang ditentukan.'],
      ['Tombol dalam component punya state default dan hover. Pilihan Figma yang tepat adalah?', ['Component variants dengan property state', 'Duplicate file untuk tiap state', 'Rasterize tombol', 'Group tanpa nama'], 0, 'Variants menyatukan variasi komponen dalam satu set dengan property yang jelas.'],
      ['Prototype form perlu memperlihatkan feedback setelah submit berhasil. Representasi yang baik adalah?', ['Buat state/frame sukses dan hubungkan interaksi submit', 'Tambahkan catatan pribadi di luar canvas', 'Gunakan warna acak tanpa transisi', 'Kirim file langsung ke database'], 0, 'State sukses membuat hasil interaksi dapat diuji dalam prototype.'],
      ['Mengapa nama layer seperti “Button / Primary / Disabled” lebih baik daripada “Frame 21”?', ['Memudahkan navigasi, handoff, dan pemeliharaan file', 'Mengurangi ukuran file secara otomatis', 'Membuat prototype lebih cepat tanpa interaksi', 'Mengganti kebutuhan component'], 0, 'Nama yang bermakna membantu tim memahami struktur desain.'],
      ['Prototype dibagikan kepada peserta tes. Sebelum sesi, apa yang perlu dicek?', ['Starting point, link sharing, alur penting, dan state layar', 'Hanya ukuran monitor desainer', 'Apakah semua layer tersembunyi', 'Jumlah halaman dalam file'], 0, 'Pengecekan alur dan akses mencegah hambatan teknis saat pengujian.'],
      ['Perubahan kecil pada master component tidak terlihat pada instance karena ada override. Tindakan yang tepat adalah?', ['Periksa dan sesuaikan override instance atau reset property yang tidak diperlukan', 'Hapus seluruh component set', 'Ekspor semua frame menjadi JPG', 'Buat file baru untuk tiap instance'], 0, 'Override dapat mempertahankan nilai lokal; audit atau reset override mengembalikan konsistensi.'],
    ]],
    ['visual-design-design-system', 'Visual design & design system', [
      ['Teks body dan latar memiliki kontras rendah. Prinsip visual yang harus diprioritaskan adalah?', ['Keterbacaan dan kontras yang memadai', 'Menambah shadow pada setiap elemen', 'Menggunakan lebih banyak warna', 'Mengubah semua teks menjadi kapital'], 0, 'Kontras yang cukup mendukung keterbacaan bagi beragam pengguna.'],
      ['Tombol utama, sekunder, dan teks biasa tampak sama penting. Perbaikan yang paling tepat adalah?', ['Membangun hierarki melalui ukuran, warna, dan penekanan yang konsisten', 'Membuat semua elemen bergerak', 'Menghilangkan spacing', 'Menambahkan border berbeda secara acak'], 0, 'Hierarki visual mengarahkan perhatian pada tindakan dan informasi penting.'],
      ['Design token untuk warna primary bermanfaat karena?', ['Nilainya dapat dipakai konsisten dan diperbarui terpusat', 'Token otomatis menjamin kontras untuk semua pasangan warna', 'Token menentukan sendiri warna yang paling disukai pengguna', 'Token mengubah warna raster menjadi vektor'], 0, 'Token menjadi sumber nilai bersama agar antarkomponen konsisten; kontras tetap perlu diperiksa.'],
      ['Sistem tipografi menetapkan heading dan body. Faktor yang paling penting selain ukuran adalah?', ['Skala, berat, line-height, dan keterbacaan yang konsisten', 'Menggunakan font berbeda pada setiap kartu', 'Menghindari line-height', 'Membuat semua teks sama besar'], 0, 'Sistem tipografi mengatur beberapa atribut agar hierarki dan keterbacaan terjaga.'],
      ['Warna merah dipakai sebagai satu-satunya penanda error. Risiko utamanya adalah?', ['Informasi mungkin tidak terbaca oleh pengguna yang sulit membedakan warna', 'Halaman selalu menjadi lambat', 'Teks berubah menjadi tautan', 'Form otomatis terkirim'], 0, 'Status sebaiknya juga disampaikan melalui teks, ikon, atau bentuk, bukan warna saja.'],
      ['Spacing antarbagian tidak konsisten. Solusi design system yang membantu adalah?', ['Skala spacing terbatas dengan aturan penggunaan', 'Menentukan jarak secara acak setiap komponen', 'Menghapus semua padding', 'Memakai ukuran font sebagai jarak'], 0, 'Skala spacing memberi ritme dan konsistensi antar layout.'],
      ['Ikon tanpa label berpotensi tidak dipahami. Cara memperbaikinya adalah?', ['Gunakan ikon yang familier dan label atau accessible name yang jelas', 'Tambahkan animasi saja', 'Buat ikon lebih abstrak', 'Hapus fokus keyboard'], 0, 'Label membantu pemahaman; accessible name juga penting untuk teknologi bantu.'],
      ['Komponen kartu terlihat berbeda-beda di tiga halaman. Langkah yang paling tepat adalah?', ['Identifikasi pola bersama lalu dokumentasikan komponen dan variasinya', 'Menyalin CSS masing-masing halaman', 'Memaksa semua konten menjadi satu kartu', 'Menghapus komponen yang dipakai'], 0, 'Pola dan varian terdokumentasi mengurangi inkonsistensi tanpa menghapus kebutuhan konteks.'],
    ]],
    ['usability-testing', 'Usability testing', [
      ['Moderator ingin melihat apakah pengguna dapat menemukan riwayat assessment. Instruksi tugas yang baik adalah?', ['“Buka riwayat assessment Anda.”', '“Klik tombol biru di kanan atas.”', '“Apakah menu ini mudah?”', '“Anda pasti melihat ikon jam?”'], 0, 'Tugas berorientasi tujuan tanpa memberi petunjuk langkah spesifik.'],
      ['Saat peserta diam ketika mengalami kesulitan, moderator sebaiknya?', ['Memberi waktu dan prompt netral seperti “Apa yang sedang Anda pikirkan?”', 'Langsung menunjukkan tombol', 'Menyalahkan peserta', 'Mengakhiri sesi tanpa catatan'], 0, 'Prompt netral mengundang pemikiran tanpa mengarahkan solusi.'],
      ['Kumpulan ukuran kuantitatif apa yang paling berguna untuk menilai keberhasilan tugas usability?', ['Tingkat keberhasilan tugas, waktu penyelesaian, dan jumlah kesalahan', 'Warna favorit, komentar bebas, dan kesan moderator', 'Jumlah peserta, jumlah layar, dan ukuran file prototype', 'Pendapat desainer, jumlah ide, dan jumlah komponen'], 0, 'Keberhasilan, waktu, dan kesalahan adalah metrik kuantitatif; komentar dapat dicatat terpisah sebagai data kualitatif.'],
      ['Empat dari lima peserta gagal pada langkah yang sama. Kesimpulan paling tepat adalah?', ['Temuan kuat untuk ditindaklanjuti dan diuji lagi setelah perbaikan', 'Bukti statistik final untuk seluruh populasi', 'Peserta tidak kompeten', 'Masalah pasti jaringan'], 0, 'Pola berulang dalam sampel kecil penting, tetapi tidak otomatis mewakili semua populasi.'],
      ['Pengujian prototipe dilakukan dengan think-aloud. Apa yang diminta dari peserta?', ['Mengungkapkan pikiran dan harapan saat mencoba tugas', 'Membaca semua label keras-keras tanpa tugas', 'Menilai kinerja moderator', 'Menghafal layar sebelum mulai'], 0, 'Think-aloud membantu memahami alasan dan ekspektasi selama interaksi.'],
      ['Satu peserta memberi saran fitur baru, tetapi tidak ada bukti bahwa kebutuhan itu umum. Tindakan yang tepat adalah?', ['Catat sebagai masukan lalu cari bukti pola dan konteks pengguna lain', 'Langsung prioritaskan sebagai roadmap', 'Abaikan semua masukan peserta', 'Anggap fitur pasti gagal'], 0, 'Saran individu perlu ditafsirkan bersama bukti, tujuan, dan temuan lain.'],
      ['Untuk membandingkan dua desain tugas, apa yang perlu dijaga agar hasil lebih dapat ditafsirkan?', ['Tugas dan kondisi pengujian dibuat sebanding', 'Moderator memberi petunjuk berbeda', 'Satu desain diuji di ponsel dan satu di desktop tanpa alasan', 'Mengubah pertanyaan di tengah sesi'], 0, 'Kondisi setara mengurangi faktor pembaur saat membandingkan desain.'],
      ['Setelah usability test, tim memperbaiki masalah navigasi. Cara memeriksa dampak perbaikan adalah?', ['Uji ulang tugas relevan dan bandingkan bukti perilaku', 'Mengandalkan opini pembuat desain', 'Menghapus catatan sesi sebelumnya', 'Mengubah metrik setelah melihat hasil'], 0, 'Pengujian ulang mengumpulkan bukti apakah perubahan mengurangi masalah.'],
    ]],
  ]},
  { slug: 'data-analyst', name: 'Data Analyst', skills: [
    ['spreadsheet', 'Spreadsheet', [
      ['Kolom berisi nilai penjualan dan satu baris header. Rumus untuk menjumlahkan B2 sampai B20 adalah?', ['=COUNT(B2:B20)', '=SUM(B2:B20)', '=AVERAGE(B2:B20)', '=MAX(B2:B20)'], 1, 'SUM menjumlahkan nilai numerik dalam rentang.'],
      ['Anda ingin menghitung banyak sel berisi angka pada rentang C2:C50. Fungsi yang tepat adalah?', ['COUNTA', 'COUNT', 'SUMIF', 'ROUND'], 1, 'COUNT menghitung sel numerik; COUNTA menghitung sel yang tidak kosong.'],
      ['Rumus perlu selalu mengambil tarif dari sel F1 saat disalin ke bawah. Referensi mana yang tepat?', ['$F$1', 'F1', 'F$2', '$E1'], 0, 'Referensi absolut $F$1 mengunci kolom dan baris saat rumus disalin.'],
      ['Tanggal pada spreadsheet tersimpan sebagai teks sehingga tidak dapat diurutkan kronologis. Langkah yang tepat adalah?', ['Konversi ke nilai tanggal dengan format dan locale yang benar', 'Menambah spasi di awal', 'Mengubah warna sel', 'Mengurutkan berdasarkan warna font'], 0, 'Tanggal harus dikenali sebagai nilai tanggal agar operasi urut dan hitung benar.'],
      ['Untuk mencari total penjualan hanya untuk kategori “Buku”, fungsi yang sesuai adalah?', ['SUMIF', 'LEFT', 'TODAY', 'CONCAT'], 0, 'SUMIF menjumlahkan nilai yang memenuhi satu kriteria.'],
      ['Pivot table menampilkan jumlah transaksi per wilayah. Saat data sumber bertambah, apa yang perlu dilakukan agar pivot memakai baris baru?', ['Perluas sumber atau refresh pivot sesuai konfigurasi', 'Mengubah label wilayah', 'Menyalin angka total secara manual', 'Menghapus semua filter'], 0, 'Pivot harus membaca rentang sumber terbaru dan diperbarui.'],
      ['Satu kolom berisi angka tersimpan sebagai teks. Cara mendeteksi sebelum analisis adalah?', ['Periksa tipe/format dan uji operasi numerik atau konversi', 'Mengganti nama kolom', 'Mengurutkan warna sel', 'Menghapus header'], 0, 'Pemeriksaan tipe mencegah angka teks terlewat dalam agregasi.'],
      ['Pengguna ingin menyorot nilai di bawah target tanpa mengubah isi sel. Fitur yang tepat adalah?', ['Conditional formatting dengan aturan nilai', 'Data validation dengan batas nilai minimum', 'Sort ascending pada kolom nilai', 'Custom number format yang mengganti nilai menjadi teks'], 0, 'Conditional formatting mengubah tampilan berdasarkan aturan tanpa mengubah nilai yang tersimpan.'],
    ]],
    ['sql', 'SQL', [
      ['Tabel `skills` BakatKita menyimpan kolom `id`, `name`, `description`, dan `level_descriptions`. Query mana yang mencari skill dengan nama yang diberikan tanpa menggabungkan input langsung ke SQL?', ['SELECT id, name FROM skills WHERE name = ?;', 'SELECT id, name FROM skills WHERE name = input;', 'GET skills WHERE name = ?;', 'UPDATE skills SET name = ?;'], 0, 'SELECT membaca data dan placeholder `?` memungkinkan nilai nama diikat sebagai parameter; tabel skills tidak memiliki kolom is_active.'],
      ['Query harus menghitung jumlah enrollment untuk tiap career_path_id. Klausa pengelompokan yang diperlukan adalah?', ['ORDER BY career_path_id', 'GROUP BY career_path_id', 'LIMIT career_path_id', 'HAVING career_path_id'], 1, 'GROUP BY membentuk grup agar agregat dihitung per path.'],
      ['Tampilkan path meski belum memiliki enrollment. Jenis join yang sesuai dari career_paths ke enrollments adalah?', ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN wajib', 'SELF JOIN'], 1, 'LEFT JOIN mempertahankan seluruh baris dari tabel kiri meski tidak ada pasangan.'],
      ['Apa fungsi PRIMARY KEY pada tabel?', ['Mengidentifikasi setiap baris secara unik dan tidak null', 'Mengurutkan hasil selalu', 'Menggandakan data', 'Menghapus kebutuhan query'], 0, 'Primary key memberi identitas unik untuk setiap baris.'],
      ['Anda perlu mencari email persis dan input berasal dari pengguna. Praktik query yang aman adalah?', ['Prepared statement dengan placeholder', 'Menggabungkan string input ke SQL', 'Menambahkan komentar SQL ke input', 'Menjalankan query di browser'], 0, 'Placeholder binding mencegah input diperlakukan sebagai sintaks SQL.'],
      ['Gunakan `HAVING` dibanding `WHERE` ketika kondisi merujuk pada?', ['Hasil agregasi seperti COUNT(*) per grup', 'Kolom mentah sebelum grouping saja', 'Nama database', 'Urutan kolom SELECT'], 0, 'HAVING menyaring grup berdasarkan nilai agregat.'],
      ['Mengapa indeks pada kolom filter dapat membantu query?', ['Dapat mengurangi baris yang perlu dipindai, dengan biaya ruang dan tulis', 'Selalu membuat semua query tercepat', 'Menghapus duplikat otomatis', 'Menggantikan foreign key'], 0, 'Indeks membantu pencarian tertentu tetapi menambah storage dan biaya pembaruan.'],
      ['Tabel `answers` memiliki `attempt_id` yang merujuk tabel attempts. Constraint yang sesuai adalah?', ['CHECK', 'FOREIGN KEY', 'DEFAULT', 'VIEW'], 1, 'Foreign key memastikan referensi attempt yang dipakai valid.'],
    ]],
    ['statistik-dasar', 'Statistik dasar', [
      ['Setelah data diverifikasi, satu nilai waktu penyelesaian jauh lebih besar dari nilai lain. Ukuran pusat mana yang biasanya lebih tahan terhadap pencilan?', ['Mean', 'Median', 'Range', 'Varians'], 1, 'Median berbasis posisi dan biasanya lebih tahan terhadap nilai ekstrem daripada mean.'],
      ['Dalam sampel, mean nilai adalah 10 dan median 10. Apa yang dapat disimpulkan?', ['Distribusi pasti normal', 'Keduanya sama pada data ini, tetapi bentuk distribusi belum dapat dipastikan', 'Tidak ada pencilan', 'Semua nilai sama dengan 10'], 1, 'Kesamaan mean dan median saja tidak cukup untuk membuktikan bentuk distribusi.'],
      ['Peluang sukses satu percobaan adalah 0,2. Dalam 100 percobaan independen, jumlah sukses harapan adalah?', ['2', '20', '50', '80'], 1, 'Nilai harapan binomial adalah n × p = 100 × 0,2 = 20.'],
      ['Korelasi positif antara waktu belajar dan skor membuktikan waktu belajar menyebabkan skor naik. Penilaian ini?', ['Benar selalu', 'Salah; korelasi menunjukkan asosiasi, bukan bukti sebab-akibat', 'Benar jika sampelnya kecil', 'Salah karena korelasi hanya negatif'], 1, 'Hubungan dapat dipengaruhi variabel lain dan tidak otomatis kausal.'],
      ['Sebuah sampel diambil hanya dari pengguna yang aktif setiap hari. Risiko utama adalah?', ['Bias seleksi sehingga hasil kurang mewakili seluruh pengguna', 'Kesalahan pembulatan', 'Tidak ada variasi', 'Data menjadi kategorikal'], 0, 'Sampel tersebut mengecualikan pengguna dengan pola aktivitas lain.'],
      ['Apa arti simpangan baku yang lebih besar pada dua kelompok dengan satuan sama?', ['Nilai lebih tersebar dari rata-rata secara umum', 'Rata-rata selalu lebih tinggi', 'Jumlah sampel pasti lebih banyak', 'Distribusi pasti simetris'], 0, 'Simpangan baku mengukur sebaran nilai sekitar mean dalam satuan data.'],
      ['Dalam 20 pengguna, 5 menyelesaikan tugas. Tingkat penyelesaian adalah?', ['5%', '20%', '25%', '40%'], 2, '5 dibagi 20 dikali 100% menghasilkan 25%.'],
      ['Eksperimen A/B mengacak pengguna ke dua varian. Manfaat utama randomisasi adalah?', ['Mengurangi perbedaan sistematis antar kelompok pada awal eksperimen', 'Menjamin hasil signifikan', 'Menghilangkan kebutuhan ukuran sampel', 'Membuktikan semua pengguna sama'], 0, 'Randomisasi membantu menyeimbangkan faktor pembaur secara rata-rata.'],
    ]],
    ['visualisasi-data', 'Visualisasi data', [
      ['Anda ingin membandingkan jumlah kategori produk yang tidak berurutan. Visual yang sesuai adalah?', ['Bar chart', 'Line chart dengan garis kontinu', 'Pie chart 3D', 'Scatter plot waktu'], 0, 'Bar chart memudahkan perbandingan nilai antar kategori.'],
      ['Data penjualan bulanan ingin menunjukkan perubahan dari waktu ke waktu. Pilihan yang tepat adalah?', ['Line chart dengan sumbu waktu berurutan', 'Donut chart', 'Word cloud', 'Peta tanpa lokasi'], 0, 'Line chart menunjukkan tren pada urutan waktu.'],
      ['Grafik batang dimulai dari 95, bukan nol, sehingga perbedaan kecil tampak dramatis. Masalahnya adalah?', ['Sumbu terpotong dapat menyesatkan perbandingan panjang batang', 'Warna grafik terlalu sedikit', 'Label selalu harus vertikal', 'Grafik tidak bisa memiliki judul'], 0, 'Panjang bar menyiratkan perbandingan besaran; pemotongan baseline dapat melebih-lebihkan.'],
      ['Dua variabel numerik ingin diperiksa hubungannya. Visualisasi awal yang sesuai adalah?', ['Scatter plot', 'Stacked bar kategori tunggal', 'Tabel warna saja', 'Pie chart'], 0, 'Scatter plot memperlihatkan pasangan nilai dan pola hubungan.'],
      ['Peta membandingkan jumlah kasus antarwilayah dengan populasi sangat berbeda. Apa yang perlu dipertimbangkan?', ['Tampilkan rasio kasus per 1.000 penduduk jika itu sesuai dengan pertanyaan analisis', 'Pertahankan jumlah absolut karena populasi tidak pernah relevan', 'Hilangkan skala agar perbedaan wilayah tidak terlihat', 'Urutkan nama wilayah tanpa mengubah cara membandingkan nilainya'], 0, 'Denominator seperti jumlah penduduk dapat membuat perbandingan lebih sepadan; pilih denominator sesuai pertanyaan dan jelaskan satuannya.'],
      ['Legenda grafik memakai merah dan hijau saja untuk kategori. Perbaikan aksesibilitas adalah?', ['Tambahkan label/pola atau perbedaan bentuk selain warna', 'Gunakan merah lebih terang', 'Hilangkan semua teks', 'Gunakan animasi berkedip'], 0, 'Redundansi visual membantu pengguna yang tidak membedakan warna tertentu.'],
      ['Dashboard memiliki 18 grafik tanpa urutan visual. Langkah pertama untuk memperjelasnya adalah?', ['Tentukan pertanyaan utama dan prioritaskan metrik sesuai keputusan pengguna', 'Menambahkan 18 warna baru', 'Mengecilkan semua judul', 'Menghapus filter tanpa tinjauan'], 0, 'Tujuan analisis menentukan hierarki dan grafik yang benar-benar diperlukan.'],
      ['Skala warna bergradasi digunakan untuk nilai berurutan. Prinsip yang tepat adalah?', ['Gunakan gradasi konsisten dan sertakan legenda yang jelas', 'Acak warna setiap titik', 'Hilangkan satuan nilai', 'Gunakan palet kategori yang sama untuk setiap rentang'], 0, 'Gradasi dan legenda membantu pembaca memahami urutan serta besaran nilai.'],
    ]],
    ['data-cleaning-storytelling', 'Data cleaning & storytelling', [
      ['Dataset berisi baris duplikat akibat impor dua kali. Sebelum menghapus, tindakan yang tepat adalah?', ['Tentukan kunci/aturan duplikat dan verifikasi dampaknya', 'Hapus semua baris yang mirip', 'Mengganti seluruh ID', 'Mengabaikan duplikat'], 0, 'Definisi duplikat harus berdasarkan aturan data agar rekaman sah tidak ikut terhapus.'],
      ['Kolom usia memiliki nilai -4. Cara penanganan yang tepat adalah?', ['Tandai sebagai nilai tidak valid, telusuri sumber, lalu dokumentasikan koreksi/eksklusi', 'Ubah semua nilai negatif menjadi 0 tanpa catatan', 'Hapus seluruh kolom', 'Anggap usia -4 sebagai kategori baru'], 0, 'Nilai anomali perlu ditelusuri dan penanganannya dicatat, bukan dibetulkan sembarang.'],
      ['Beberapa nilai hilang pada kolom pendapatan. Langkah awal yang baik adalah?', ['Pahami pola dan penyebab missing sebelum imputasi atau eksklusi', 'Isi semuanya dengan nol tanpa evaluasi', 'Menghapus semua baris dataset', 'Mengganti nama kolom'], 0, 'Pola missing dapat memengaruhi bias dan menentukan metode penanganan.'],
      ['Format tanggal campur antara DD/MM/YYYY dan MM/DD/YYYY. Risiko utamanya adalah?', ['Tanggal dapat salah ditafsirkan saat parsing', 'Jumlah kolom bertambah', 'ID menjadi unik otomatis', 'Nilai numerik berubah menjadi persen'], 0, 'Format ambigu dapat membalik hari dan bulan sehingga perlu aturan parsing eksplisit.'],
      ['Analisis menunjukkan jumlah keluhan naik setelah perubahan layanan. Sebelum menyimpulkan dampak sebab-akibat, analis perlu?', ['Memeriksa tren dasar, perubahan volume pengguna, faktor lain, dan desain pembanding', 'Menyatakan perubahan layanan pasti penyebabnya', 'Menghapus data sebelum perubahan', 'Hanya memilih grafik yang mendukung'], 0, 'Perubahan bersamaan dan denominasi dapat menjelaskan kenaikan tanpa kausalitas langsung.'],
      ['Insight akan disampaikan kepada pimpinan yang perlu menentukan tindakan. Alur cerita data yang efektif adalah?', ['Konteks, temuan utama, bukti relevan, lalu implikasi/tindakan', 'Semua tabel mentah tanpa ringkasan', 'Kesimpulan tanpa sumber data', 'Mulai dari detail teknis paling kecil'], 0, 'Urutan tersebut membantu audiens memahami temuan dan keputusan yang didukung.'],
      ['Setelah menggabungkan dua tabel, jumlah baris meningkat tiga kali. Pemeriksaan pertama sebaiknya?', ['Periksa kardinalitas join dan duplikat pada kunci penggabung', 'Menghapus dua pertiga baris secara acak', 'Mengganti semua null menjadi 1', 'Mengurutkan berdasarkan nama'], 0, 'Join many-to-many yang tidak diharapkan dapat menggandakan baris.'],
      ['Agar analisis dapat direproduksi, catatan cleaning minimal sebaiknya memuat?', ['Sumber data, aturan transformasi, asumsi, dan jumlah baris terdampak', 'Hanya ringkasan insight tanpa langkah pengolahan', 'Salinan data mentah tanpa catatan perubahan', 'Daftar penerima laporan dan jadwal presentasi'], 0, 'Catatan sumber, aturan, asumsi, dan dampak memungkinkan proses ditelusuri dan diulang.'],
    ]],
  ]},
];

const difficulty = ['easy', 'easy', 'easy', 'medium', 'medium', 'medium', 'hard', 'hard'];
const difficultyOverrides = {
  'html-css-q07': 'easy', 'html-css-q08': 'medium', 'javascript-q08': 'easy',
  'framework-react-q07': 'medium', 'framework-react-q08': 'medium',
  'rest-api-database-dasar-q07': 'easy', 'rest-api-database-dasar-q08': 'medium',
  'git-github-q07': 'easy', 'git-github-q08': 'medium', 'deployment-q07': 'medium',
  'wireframing-q08': 'easy', 'prototyping-figma-q07': 'medium',
  'visual-design-design-system-q07': 'medium', 'visual-design-design-system-q08': 'medium',
  'usability-testing-q08': 'medium', 'spreadsheet-q07': 'medium', 'spreadsheet-q08': 'easy',
  'sql-q08': 'easy', 'statistik-dasar-q07': 'easy', 'visualisasi-data-q08': 'medium',
  'data-cleaning-storytelling-q08': 'medium',
};
const questions = [];
const answerKey = [];
for (const pathDef of paths) {
  for (const [skillKey, skillName, items] of pathDef.skills) {
    items.forEach(([text, optionTexts, correct, explanation], index) => {
      const questionId = `${skillKey}-q${String(index + 1).padStart(2, '0')}`;
      const correctPosition = index % 4;
      const reorderedTexts = [...optionTexts];
      const [correctText] = reorderedTexts.splice(correct, 1);
      reorderedTexts.splice(correctPosition, 0, correctText);
      const options = reorderedTexts.map((optionText, optionIndex) => ({
        optionId: `${questionId}-o${String(optionIndex + 1)}`,
        text: optionText,
      }));
      questions.push({
        questionId, pathSlug: pathDef.slug, pathName: pathDef.name,
        skillKey, skillName, format: 'single_choice', difficulty: difficultyOverrides[questionId] || difficulty[index],
        sourceStatus: 'DEMO_ONLY_REQUIRES_HUMAN_REVIEW', text, options,
      });
      answerKey.push({
        questionId, correctOptionId: options[correctPosition].optionId, explanation,
        internalStatus: 'PRIVATE_DEMO_ANSWER_KEY',
      });
    });
  }
}

const requiredSkills = new Map(paths.flatMap(p => p.skills.map(([key, name]) => [key, { name, path: p.slug }])));
const normalized = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();
const tokenize = s => new Set(normalized(s).split(/\s+/).filter(w => w.length > 2));
const nearDuplicates = [];
for (let i = 0; i < questions.length; i++) for (let j = i + 1; j < questions.length; j++) {
  const a = tokenize(questions[i].text), b = tokenize(questions[j].text);
  const intersection = [...a].filter(x => b.has(x)).length;
  const similarity = intersection / Math.max(1, new Set([...a, ...b]).size);
  if (similarity >= 0.82) nearDuplicates.push({ questionIds: [questions[i].questionId, questions[j].questionId], jaccard: Number(similarity.toFixed(3)) });
}
const counts = Object.fromEntries([...requiredSkills].map(([key]) => [key, questions.filter(q => q.skillKey === key).length]));
const invalidSkills = questions.filter(q => !requiredSkills.has(q.skillKey) || requiredSkills.get(q.skillKey).name !== q.skillName).map(q => q.questionId);
const duplicateQuestionIds = questions.map(q => q.questionId).filter((id, i, all) => all.indexOf(id) !== i);
const duplicateAnswerKeyQuestionIds = answerKey.map(k => k.questionId).filter((id, i, all) => all.indexOf(id) !== i);
const duplicateOptionIds = questions.flatMap(q => q.options.map(o => o.optionId)).filter((id, i, all) => all.indexOf(id) !== i);
const duplicateOptionIdsWithinQuestion = questions.flatMap(q => q.options.map(o => o.optionId).filter((id, i, all) => all.indexOf(id) !== i).map(id => ({ questionId: q.questionId, optionId: id })));
const duplicateQuestionTextIds = questions.filter((q, i, all) => all.findIndex(other => normalized(other.text) === normalized(q.text)) !== i).map(q => q.questionId);
const keyByQuestion = new Map(answerKey.map(k => [k.questionId, k]));
const badKeys = answerKey.filter(k => !questions.some(q => q.questionId === k.questionId && q.options.some(o => o.optionId === k.correctOptionId)));
const missingFields = questions.filter(q => !q.questionId || !q.skillKey || !q.skillName || !q.text || !q.format || !q.difficulty || !q.sourceStatus || !Array.isArray(q.options) || q.options.some(o => !o.optionId || !o.text)).map(q => q.questionId);
const optionCountFailures = questions.filter(q => q.options.length !== 4).map(q => q.questionId);
const correctCountFailures = questions.filter(q => {
  const key = keyByQuestion.get(q.questionId);
  return !key || q.options.filter(o => o.optionId === key.correctOptionId).length !== 1;
}).map(q => q.questionId);
const difficultyCounts = Object.fromEntries(['easy', 'medium', 'hard'].map(d => [d, Object.fromEntries([...requiredSkills].map(([key]) => [key, questions.filter(q => q.skillKey === key && q.difficulty === d).length]))]));
const answerPositionCounts = Object.fromEntries(['A', 'B', 'C', 'D'].map((label, index) => [label, questions.filter(q => q.options[index]?.optionId === keyByQuestion.get(q.questionId)?.correctOptionId).length]));
const answerPositionCountsPerSkill = Object.fromEntries([...requiredSkills.keys()].map(key => [key, Object.fromEntries(['A', 'B', 'C', 'D'].map((label, index) => [label, questions.filter(q => q.skillKey === key && q.options[index]?.optionId === keyByQuestion.get(q.questionId)?.correctOptionId).length]))]));
const validation = {
  demoOnly: true,
  totalQuestions: questions.length,
  questionsPerPath: Object.fromEntries(paths.map(p => [p.slug, questions.filter(q => q.pathSlug === p.slug).length])),
  questionsPerSkill: counts,
  allSkillsExactlyEight: [...requiredSkills.keys()].every(key => counts[key] === 8),
  allQuestionsExactlyFourOptions: optionCountFailures.length === 0,
  allQuestionsExactlyOneCorrectAnswer: correctCountFailures.length === 0,
  duplicateQuestionIds,
  duplicateAnswerKeyQuestionIds,
  duplicateOptionIds,
  duplicateOptionIdsWithinQuestion,
  exactDuplicateQuestionTextIds: duplicateQuestionTextIds,
  nearDuplicateQuestionTextCandidates: nearDuplicates,
  missingRequiredFields: missingFields,
  invalidSkillReferences: invalidSkills,
  answerKeyUnknownQuestionOrOption: badKeys.map(k => k.questionId),
  difficultyDistributionPerSkill: difficultyCounts,
  answerPositionCounts,
  answerPositionCountsPerSkill,
  checksPassed: questions.length === 128 && [...requiredSkills.keys()].every(key => counts[key] === 8) && optionCountFailures.length === 0 && correctCountFailures.length === 0 && duplicateQuestionIds.length === 0 && duplicateAnswerKeyQuestionIds.length === 0 && duplicateOptionIds.length === 0 && duplicateOptionIdsWithinQuestion.length === 0 && invalidSkills.length === 0 && badKeys.length === 0 && missingFields.length === 0 && nearDuplicates.length === 0 && duplicateQuestionTextIds.length === 0 && ['A', 'B', 'C', 'D'].every(label => answerPositionCounts[label] === 32) && [...requiredSkills.keys()].every(key => ['A', 'B', 'C', 'D'].every(label => answerPositionCountsPerSkill[key][label] === 2)),
};

if (!validation.checksPassed) throw new Error(`Validasi bank gagal: ${JSON.stringify(validation)}`);
const dir = __dirname;
fs.writeFileSync(path.join(dir, 'question-bank-demo.json'), `${JSON.stringify({ title: 'BakatKita Demo Skill Assessment Question Bank', audience: 'DEMO_ONLY', questions }, null, 2)}\n`);
fs.writeFileSync(path.join(dir, 'answer-key-demo.json'), `${JSON.stringify({ title: 'BakatKita Private Demo Answer Key', classification: 'INTERNAL_DEMO_ONLY_NOT_FOR_PARTICIPANT_API', answers: answerKey }, null, 2)}\n`);
fs.writeFileSync(path.join(dir, 'question-bank-validation.json'), `${JSON.stringify(validation, null, 2)}\n`);
console.log(JSON.stringify({ checksPassed: validation.checksPassed, totalQuestions: validation.totalQuestions, questionsPerPath: validation.questionsPerPath, nearDuplicateCandidates: nearDuplicates.length }));
