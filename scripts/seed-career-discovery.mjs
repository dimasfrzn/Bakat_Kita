import "dotenv/config";
import mysql from "mysql2/promise";

const DISCOVERY_QUESTIONS = [
  // R — Realistic (6)
  { dimension: "R", statement: "Saya senang merakit, memperbaiki, atau menguji perangkat keras maupun sistem teknis secara langsung." },
  { dimension: "R", statement: "Saya lebih suka pekerjaan yang menghasilkan produk nyata atau aplikasi yang bisa langsung dijalankan." },
  { dimension: "R", statement: "Saya menikmati proses debugging atau mencari penyebab error teknis hingga tuntas." },
  { dimension: "R", statement: "Saya tertarik memahami cara kerja infrastruktur teknologi, server, atau alat kerja digital." },
  { dimension: "R", statement: "Saya merasa nyaman mengikuti langkah kerja teknis yang jelas dan terukur." },
  { dimension: "R", statement: "Saya senang bereksperimen dengan tools atau software baru untuk menyelesaikan tugas praktis." },
  // I — Investigative (6)
  { dimension: "I", statement: "Saya suka menganalisis data, pola, atau akar masalah sebelum mengambil kesimpulan." },
  { dimension: "I", statement: "Saya tertarik mempelajari logika pemrograman, algoritma, atau metode riset ilmiah." },
  { dimension: "I", statement: "Saya senang membandingkan beberapa hipotesis untuk menemukan solusi yang paling efektif." },
  { dimension: "I", statement: "Saya menikmati membaca dokumentasi teknis atau studi kasus untuk memperdalam pemahaman." },
  { dimension: "I", statement: "Saya tertantang memecahkan persoalan kompleks yang membutuhkan pemikiran kritis." },
  { dimension: "I", statement: "Saya terbiasa mengevaluasi keputusan berdasarkan fakta, metrik, dan bukti yang terukur." },
  // A — Artistic (6)
  { dimension: "A", statement: "Saya senang merancang tampilan antarmuka, tata letak visual, atau konsep desain yang estetis." },
  { dimension: "A", statement: "Saya menikmati menuangkan ide kreatif menjadi prototipe, ilustrasi, atau pengalaman interaktif." },
  { dimension: "A", statement: "Saya peka terhadap harmoni warna, tipografi, dan kenyamanan visual sebuah produk digital." },
  { dimension: "A", statement: "Saya lebih bersemangat ketika diberi ruang untuk berinovasi daripada hanya mengikuti template baku." },
  { dimension: "A", statement: "Saya senang memikirkan bagaimana pengguna merasakan alur dan keindahan sebuah aplikasi." },
  { dimension: "A", statement: "Saya tertarik menggabungkan kreativitas dengan kebutuhan fungsional dalam sebuah karya." },
  // S — Social (6)
  { dimension: "S", statement: "Saya senang mendengarkan kebutuhan pengguna atau orang lain untuk membantu menyelesaikan masalah mereka." },
  { dimension: "S", statement: "Saya menikmati berkolaborasi dalam tim lintas peran dan berdiskusi untuk mencari solusi bersama." },
  { dimension: "S", statement: "Saya tertarik melakukan wawancara pengguna atau usability testing guna memahami sudut pandang mereka." },
  { dimension: "S", statement: "Saya merasa puas ketika hasil kerja saya membuat orang lain lebih mudah belajar atau bekerja." },
  { dimension: "S", statement: "Saya senang menjelaskan konsep yang rumit dengan bahasa yang sederhana kepada orang lain." },
  { dimension: "S", statement: "Saya terbuka menerima masukan dan umpan balik untuk memperbaiki kualitas karya saya." },
  // E — Enterprising (6)
  { dimension: "E", statement: "Saya senang mengambil inisiatif dan mengarahkan proyek agar selesai sesuai target." },
  { dimension: "E", statement: "Saya tertarik mempresentasikan ide produk atau hasil analisis kepada tim maupun pemangku kepentingan." },
  { dimension: "E", statement: "Saya termotivasi oleh dampak bisnis dan pertumbuhan nilai dari sebuah solusi digital." },
  { dimension: "E", statement: "Saya berani mengambil keputusan penting meskipun ada ketidakpastian di awal proyek." },
  { dimension: "E", statement: "Saya senang meyakinkan orang lain menggunakan argumen dan data yang terstruktur." },
  { dimension: "E", statement: "Saya tertarik merancang strategi pengembangan produk agar relevan dengan kebutuhan pasar." },
  // C — Conventional (6)
  { dimension: "C", statement: "Saya senang menyusun data, dokumen, atau kode program secara rapi, konsisten, dan terstruktur." },
  { dimension: "C", statement: "Saya teliti memeriksa detail kecil agar tidak terjadi kesalahan pada laporan atau sistem." },
  { dimension: "C", statement: "Saya nyaman bekerja menggunakan spreadsheet, tabel database, atau sistem pencatatan yang teratur." },
  { dimension: "C", statement: "Saya suka membuat standar kerja, checklist, atau design system agar tim bekerja seragam." },
  { dimension: "C", statement: "Saya terbiasa mengelola jadwal pengerjaan dan memantau progres tugas secara sistematis." },
  { dimension: "C", statement: "Saya merasa tenang ketika seluruh alur data dan dokumentasi terdokumentasi dengan baik." },
];

const PATH_PROFILES = [
  { careerPathId: 1, version: 1, r: 4, i: 5, a: 3, s: 2, e: 2, c: 4 }, // Web Development
  { careerPathId: 2, version: 1, r: 2, i: 4, a: 5, s: 4, e: 3, c: 2 }, // UI/UX Design
  { careerPathId: 3, version: 1, r: 3, i: 5, a: 2, s: 2, e: 3, c: 5 }, // Data Analytics
];

const conn = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

try {
  const [[existingCount]] = await conn.query(
    "SELECT COUNT(*) AS cnt FROM discovery_questions WHERE is_active = 1"
  );
  let insertedQuestions = 0;
  if (Number(existingCount.cnt) === 0) {
    for (const q of DISCOVERY_QUESTIONS) {
      await conn.execute(
        "INSERT INTO discovery_questions (dimension, statement, is_active) VALUES (?, ?, 1)",
        [q.dimension, q.statement]
      );
      insertedQuestions += 1;
    }
  }

  let insertedProfiles = 0;
  for (const prof of PATH_PROFILES) {
    const [existingProf] = await conn.execute(
      "SELECT 1 FROM path_riasec_profiles WHERE career_path_id = ? AND is_current = 1 LIMIT 1",
      [prof.careerPathId]
    );
    if (existingProf.length === 0) {
      await conn.execute(
        `INSERT INTO path_riasec_profiles (career_path_id, version, is_current, r, i, a, s, e, c, current_key)
         VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?, ?)`,
        [prof.careerPathId, prof.version, prof.r, prof.i, prof.a, prof.s, prof.e, prof.c, prof.careerPathId]
      );
      insertedProfiles += 1;
    }
  }

  const [dimCounts] = await conn.query(
    "SELECT dimension, COUNT(*) AS cnt FROM discovery_questions WHERE is_active = 1 GROUP BY dimension ORDER BY dimension"
  );
  const [profCounts] = await conn.query(
    "SELECT career_path_id, version, is_current, r, i, a, s, e, c FROM path_riasec_profiles WHERE is_current = 1 ORDER BY career_path_id"
  );
  console.log("SEED_DISCOVERY_OK:", { insertedQuestions, insertedProfiles });
  console.table(dimCounts);
  console.table(profCounts);
} finally {
  await conn.end();
}
