import "server-only";

import pool from "@/lib/db/connection";

let ensurePromise = null;

const DETAILED_PROJECT_SPECS = {
  "html-css-fundamentals": {
    title: "Project Akhir: Landing Page Profil & Portofolio Responsif",
    brief:
      "Bangun sebuah website Landing Page Portofolio Pribadi atau Profil Bisnis UMKM yang responsif menggunakan HTML5 semantik dan CSS3 modern (Flexbox & CSS Grid). Halaman wajib mencakup: (1) Navbar sticky dengan navigasi antar-bagian, (2) Hero Section dengan headline dan tombol CTA, (3) Bagian Tentang/Keahlian minimal 3 kartu, (4) Galeri Portofolio/Layanan dalam layout grid responsif untuk desktop, tablet, dan mobile, serta (5) Formulir Kontak dan Footer yang rapi.",
    submissionRules:
      "Kumpulkan tautan GitHub Repository beserta link Live Preview (GitHub Pages / Vercel / Netlify) dengan akses publik, atau unggah arsip ZIP berisi file index.html, stylesheet CSS, dan aset gambar serta dokumen PDF penjelasan singkat struktur layout.",
  },
  "javascript-programming": {
    title: "Project Akhir: Aplikasi Web Interaktif Pengelola Tugas & Finansial",
    brief:
      "Kembangkan aplikasi web interaktif berbasis Vanilla JavaScript (ES6+) yang memanipulasi DOM secara dinamis dan menyimpan data di LocalStorage. Aplikasi wajib memiliki fitur: (1) Tambah, edit, hapus, dan tandai selesai pada daftar item/aktivitas, (2) Fitur pencarian & filter kategori secara real-time, (3) Ringkasan statistik otomatis (total item, progres selesai, atau saldo), serta (4) Validasi input form dengan pesan error yang jelas tanpa reload halaman.",
    submissionRules:
      "Sertakan tautan GitHub Repository + Live Demo URL (Vercel/Netlify/GitHub Pages), atau unggah file ZIP source code lengkap beserta dokumentasi PDF alur logika JavaScript yang digunakan.",
  },
  "reactjs-development": {
    title: "Project Akhir: Dashboard Katalog & Manajemen Data Berbasis React.js",
    brief:
      "Buat aplikasi Single Page Application (SPA) menggunakan React.js dengan arsitektur komponen modular dan state management yang rapi (useState, useEffect, custom hooks/Context). Aplikasi wajib memiliki: (1) Minimal 3 halaman/tampilan terstruktur, (2) Fitur pencarian, filter multi-kriteria, dan pengurutan data, (3) Integrasi data dinamis (API publik atau state terstruktur) lengkap dengan loading state & error handling, serta (4) Tampilan responsif.",
    submissionRules:
      "Kumpulkan link GitHub Repository (tanpa folder node_modules) dan URL deployment aktif (Vercel/Netlify). Boleh melampirkan PDF ringkasan arsitektur komponen dan screenshot fitur utama.",
  },
  "backend-web-development": {
    title: "Project Akhir: RESTful API Service dengan Autentikasi & Database",
    brief:
      "Rancang dan bangun layanan RESTful API siap pakai menggunakan Node.js/Express (atau stack backend sejenis) yang terhubung ke database relasional. API wajib mencakup: (1) Endpoint Autentikasi (Register & Login dengan password hashing dan JWT/Session), (2) Operasi CRUD lengkap minimal pada 2 entitas berelasi, (3) Validasi payload request & penanganan error HTTP status yang tepat (400/401/403/404/500), serta (4) Koleksi Postman/Dokumentasi Endpoint.",
    submissionRules:
      "Sertakan link GitHub Repository (berisi schema SQL/migrasi dan file .env.example) serta unggah PDF dokumentasi API / ekspor Postman Collection (atau file ZIP project tanpa node_modules).",
  },
  "ui-ux-design-fundamentals": {
    title: "Project Akhir: Case Study Riset Pengguna & Wireframe Aplikasi",
    brief:
      "Susun sebuah UI/UX Case Study lengkap untuk menyelesaikan masalah pengguna nyata pada produk digital pilihan Anda. Dokumen wajib memuat: (1) Latar Belakang Masalah & User Persona, (2) User Flow / Alur Tugas Utama pengguna, (3) Information Architecture, (4) Wireframe Low-Fidelity (sketsa digital minimal 5 screen utama), serta (5) Penjelasan keputusan desain dan solusi UX yang diusulkan.",
    submissionRules:
      "Kumpulkan tautan Figma / Notion Case Study dengan izin View Publik, atau unggah dokumen Case Study lengkap dalam format PDF (maks. 5 MB).",
  },
  "figma-prototyping": {
    title: "Project Akhir: High-Fidelity UI & Prototype Interaktif di Figma",
    brief:
      "Rancang antarmuka High-Fidelity dan Prototype yang dapat diklik (interactive prototype) di Figma untuk minimal 6 halaman aplikasi web atau mobile. Karya wajib menerapkan: (1) Auto Layout yang rapi dan konsisten, (2) Komponen & Variants (Button, Input, Card, Navbar), (3) Hierarki tipografi, palet warna, dan spacing yang konsisten, serta (4) Alur interaksi transisi antar-screen yang dapat dijalankan pada mode Present Figma.",
    submissionRules:
      "Wajib menyertakan link File Figma dan link Prototype Figma dengan akses 'Anyone with the link can view'. Opsional melampirkan PDF ringkasan alur prototype.",
  },
  "design-system-usability-testing": {
    title: "Project Akhir: Mini Design System & Laporan Usability Testing",
    brief:
      "Bangun sebuah Mini Design System terdokumentasi di Figma beserta laporan hasil Usability Testing terhadap minimal 3 responden. Karya wajib memuat: (1) Design Tokens (Color Styles, Typography Scale, Elevation, Spacing), (2) Dokumentasi minimal 6 UI Components beserta state-nya (Default, Hover, Disabled, Error), (3) Skenario tugas Usability Testing, serta (4) Rekap temuan masalah UX dan rencana perbaikan desain.",
    submissionRules:
      "Kumpulkan link Figma Design System (akses publik) dan unggah laporan hasil Usability Testing dalam format PDF (atau tautan dokumen laporan yang dapat diakses publik).",
  },
  "excel-spreadsheet-data-analysis": {
    title: "Project Akhir: Pembersihan Data, Analisis Pivot & Dashboard Excel",
    brief:
      "Lakukan pengolahan dataset bisnis/penjualan nyata menggunakan Microsoft Excel atau Google Sheets hingga menghasilkan Dashboard Interaktif. Karya wajib mencakup: (1) Proses Data Cleaning (penghapusan duplikat, format tanggal/angka, penanganan nilai kosong), (2) Pengolahan formula analitis (XLOOKUP/VLOOKUP, SUMIFS, COUNTIFS, IF bersarang), (3) Minimal 3 Pivot Table & Pivot Chart dengan Slicer, serta (4) Ringkasan insight bisnis dan rekomendasi keputusan.",
    submissionRules:
      "Sertakan link Google Sheets (akses View/Comment publik) atau unggah file ZIP berisi workbook Excel (.xlsx) dan laporan ringkasan insight bisnis dalam format PDF.",
  },
  "sql-data-analytics": {
    title: "Project Akhir: Eksplorasi & Analisis Data Bisnis Menggunakan SQL",
    brief:
      "Susun rangkaian query SQL analitis untuk menjawab minimal 6 pertanyaan bisnis dari dataset relasional (misal: tren penjualan bulanan, segmentasi pelanggan/RFM, produk terlaris, tingkat retensi/churn). Proyek wajib memanfaatkan: (1) JOIN multi-tabel yang tepat, (2) Agregasi & GROUP BY/HAVING, (3) CTE (WITH) atau Subquery, serta (4) Window Functions (ROW_NUMBER, RANK, atau Running Total) beserta interpretasi hasil tiap query.",
    submissionRules:
      "Kumpulkan tautan GitHub Repository berisi file .sql terstruktur dan laporan PDF hasil temuan analitis, atau unggah dokumen PDF/ZIP berisi seluruh script SQL, screenshot output, dan kesimpulan bisnis.",
  },
  "data-visualization-power-bi": {
    title: "Project Akhir: Dashboard Analitik Interaktif & Storytelling Power BI",
    brief:
      "Rancang Dashboard Bisnis Multi-Halaman di Power BI (atau Looker Studio/Tableau) yang mampu menyampaikan insight data secara visual dan interaktif. Karya wajib mencakup: (1) Data Modeling / relasi antar tabel & ukuran DAX dasar (Total Revenue, Growth %, Conversion Rate), (2) Pemilihan grafik yang tepat sesuai konteks data, (3) Filter/Slicer dinamis lintas visual, serta (4) Narasi executive summary untuk pemangku kepentingan.",
    submissionRules:
      "Kumpulkan tautan publish dashboard (Power BI Service / Looker Studio publik) atau unggah file ZIP berisi file .pbix beserta PDF laporan storytelling dashboard (maks. 5 MB).",
  },
  "cisco-networking": {
    title: "Project Akhir: Perancangan Topologi Jaringan Enterprise, VLAN & Routing",
    brief:
      "Rancang dan simulasikan topologi jaringan kantor multi-divisi pada Cisco Packet Tracer yang aman dan tersegregasi. Topologi wajib menerapkan: (1) Pembagian minimal 3 VLAN (misal Admin, Operasional, Tamu) dan Trunking antar-switch, (2) Konfigurasi Inter-VLAN Routing (Router-on-a-Stick atau Layer 3 Switch) & DHCP Server, (3) Dynamic/Static Routing antar-jaringan, serta (4) Pengujian konektivitas (Ping/Traceroute) dan dasar keamanan akses (ACL/Port Security).",
    submissionRules:
      "Unggah file ZIP berisi file simulasi Cisco Packet Tracer (.pkt) beserta laporan PDF berisi gambar topologi, tabel pengalamatan IP/Subnetting, konfigurasi CLI penting, dan screenshot bukti uji konektivitas.",
  },
};

function buildFallbackSpec(prog) {
  return {
    title: `Project Akhir: ${prog.title}`,
    brief: `Rancang dan kumpulkan karya akhir yang menerapkan seluruh kompetensi inti dari program ${prog.title} (${prog.category_label || "Pembelajaran"}). Karya wajib mencakup: (1) Implementasi solusi nyata sesuai materi Tahap 1–5, (2) Struktur hasil kerja yang rapi dan dapat diuji/ditinjau, serta (3) Dokumentasi singkat yang menjelaskan tujuan, alur kerja, dan hasil yang dicapai.`,
    submissionRules:
      "Sertakan tautan hasil karya/repository/portofolio (HTTPS) dengan akses publik dan/atau unggah dokumen laporan pendukung (PDF/ZIP maks. 5 MB) agar dapat dinilai oleh Mentor.",
  };
}

async function ensureAndSeedProjectTables() {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS program_projects (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      program_id BIGINT UNSIGNED NOT NULL,
      title VARCHAR(180) NOT NULL,
      brief TEXT NOT NULL,
      submission_rules VARCHAR(500) NULL,
      passing_score TINYINT UNSIGNED NOT NULL DEFAULT 75,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_by BIGINT UNSIGNED NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_program_projects_program (program_id),
      CONSTRAINT fk_program_projects_program FOREIGN KEY (program_id) REFERENCES programs (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS program_project_rubrics (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      project_id BIGINT UNSIGNED NOT NULL,
      name VARCHAR(140) NOT NULL,
      description TEXT NULL,
      weight_percent TINYINT UNSIGNED NOT NULL,
      position TINYINT UNSIGNED NOT NULL DEFAULT 1,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_ppr_project (project_id, position),
      CONSTRAINT fk_ppr_project FOREIGN KEY (project_id) REFERENCES program_projects (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.execute(`
    CREATE TABLE IF NOT EXISTS program_project_submissions (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      project_id BIGINT UNSIGNED NOT NULL,
      program_id BIGINT UNSIGNED NOT NULL,
      user_id BIGINT UNSIGNED NOT NULL,
      attempt_no SMALLINT UNSIGNED NOT NULL DEFAULT 1,
      link_url VARCHAR(500) NULL,
      file_storage_key VARCHAR(190) NULL,
      file_original_name VARCHAR(255) NULL,
      file_mime_type VARCHAR(100) NULL,
      file_size_bytes INT UNSIGNED NULL,
      note TEXT NULL,
      status ENUM('SUBMITTED','IN_REVIEW','REVISION_NEEDED','APPROVED') NOT NULL DEFAULT 'SUBMITTED',
      assigned_mentor_id BIGINT UNSIGNED NULL,
      assigned_at DATETIME NULL,
      total_score DECIMAL(5,2) NULL,
      feedback TEXT NULL,
      criterion_scores_json JSON NULL,
      reviewed_by BIGINT UNSIGNED NULL,
      reviewed_at DATETIME NULL,
      submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_pps_user_project_attempt (user_id, project_id, attempt_no),
      KEY idx_pps_status_queue (status, assigned_mentor_id, submitted_at),
      KEY idx_pps_user_program (user_id, program_id),
      CONSTRAINT fk_pps_project FOREIGN KEY (project_id) REFERENCES program_projects (id) ON DELETE CASCADE,
      CONSTRAINT fk_pps_program FOREIGN KEY (program_id) REFERENCES programs (id) ON DELETE CASCADE,
      CONSTRAINT fk_pps_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const [cols] = await pool.execute(
    `SELECT TABLE_NAME, COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME IN ('program_projects', 'program_project_rubrics', 'program_project_submissions')`
  );
  const colSet = new Set(cols.map((c) => `${c.TABLE_NAME}.${c.COLUMN_NAME}`));

  const projAlters = [];
  if (!colSet.has("program_projects.instructions")) {
    projAlters.push("ADD COLUMN instructions TEXT NULL AFTER brief");
  }
  if (!colSet.has("program_projects.submission_mode")) {
    projAlters.push("ADD COLUMN submission_mode ENUM('LINK_OR_FILE','LINK_ONLY','FILE_ONLY') NOT NULL DEFAULT 'LINK_OR_FILE' AFTER submission_rules");
  }
  if (!colSet.has("program_projects.allowed_extensions")) {
    projAlters.push("ADD COLUMN allowed_extensions VARCHAR(120) NOT NULL DEFAULT 'pdf,zip' AFTER submission_mode");
  }
  if (!colSet.has("program_projects.max_file_mb")) {
    projAlters.push("ADD COLUMN max_file_mb TINYINT UNSIGNED NOT NULL DEFAULT 5 AFTER allowed_extensions");
  }
  if (!colSet.has("program_projects.reference_url")) {
    projAlters.push("ADD COLUMN reference_url VARCHAR(500) NULL AFTER max_file_mb");
  }
  if (!colSet.has("program_projects.active_rubric_version")) {
    projAlters.push("ADD COLUMN active_rubric_version INT UNSIGNED NOT NULL DEFAULT 1 AFTER passing_score");
  }
  if (projAlters.length) {
    await pool.execute(`ALTER TABLE program_projects ${projAlters.join(", ")}`);
  }

  const rubAlters = [];
  if (!colSet.has("program_project_rubrics.rubric_version")) {
    rubAlters.push("ADD COLUMN rubric_version INT UNSIGNED NOT NULL DEFAULT 1 AFTER position");
  }
  if (!colSet.has("program_project_rubrics.is_active")) {
    rubAlters.push("ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER rubric_version");
  }
  if (rubAlters.length) {
    await pool.execute(`ALTER TABLE program_project_rubrics ${rubAlters.join(", ")}`);
  }

  const subAlters = [];
  if (!colSet.has("program_project_submissions.rubric_version")) {
    subAlters.push("ADD COLUMN rubric_version INT UNSIGNED NULL AFTER criterion_scores_json");
  }
  if (!colSet.has("program_project_submissions.rubric_snapshot_json")) {
    subAlters.push("ADD COLUMN rubric_snapshot_json JSON NULL AFTER rubric_version");
  }
  if (subAlters.length) {
    await pool.execute(`ALTER TABLE program_project_submissions ${subAlters.join(", ")}`);
  }

  // Seed missing projects OR upgrade generic template briefs to detailed program-specific briefs
  const [programs] = await pool.execute(`
    SELECT p.id, p.slug, p.title, p.category_label, pp.id AS project_id, pp.brief AS existing_brief
    FROM programs p
    LEFT JOIN program_projects pp ON pp.program_id = p.id
    WHERE p.is_active = 1
  `);

  for (const prog of programs) {
    const spec = DETAILED_PROJECT_SPECS[prog.slug] || buildFallbackSpec(prog);
    if (!prog.project_id) {
      const [res] = await pool.execute(
        `INSERT IGNORE INTO program_projects (program_id, title, brief, submission_rules, passing_score, is_active)
         VALUES (?, ?, ?, ?, 75, 1)`,
        [prog.id, spec.title, spec.brief, spec.submissionRules]
      );
      const projectId = Number(res.insertId || 0);
      if (projectId > 0) {
        await pool.execute(
          `INSERT INTO program_project_rubrics (project_id, name, description, weight_percent, position)
           VALUES
             (?, 'Fungsionalitas & Ketepatan Solusi', 'Karya berjalan sesuai tujuan program dan memenuhi seluruh poin kebutuhan brief.', 40, 1),
             (?, 'Kualitas Struktur & Kerapian Karya', 'Struktur kode, desain, topologi, atau analisis rapi, konsisten, dan mudah dipahami.', 35, 2),
             (?, 'Dokumentasi & Penjelasan Hasil', 'Penjelasan cara kerja, ringkasan fitur/insight, dan kelengkapan lampiran jelas.', 25, 3)`,
          [projectId, projectId, projectId]
        );
      }
    } else if (
      typeof prog.existing_brief === "string" &&
      prog.existing_brief.startsWith("Susun dan kumpulkan karya nyata")
    ) {
      await pool.execute(
        `UPDATE program_projects
         SET title = ?, brief = ?, submission_rules = ?
         WHERE id = ?`,
        [spec.title, spec.brief, spec.submissionRules, prog.project_id]
      );
    }
  }
}

export async function ensureProjectTables() {
  if (!ensurePromise) {
    ensurePromise = ensureAndSeedProjectTables().catch((err) => {
      ensurePromise = null;
      throw err;
    });
  }
  return ensurePromise;
}
