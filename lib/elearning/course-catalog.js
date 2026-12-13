const catalog = [
  { slug: "html-css-fundamentals", title: "HTML & CSS Fundamentals", pathName: "Web Developer", pathSlug: "web-developer-frontend", category: "code", image: "/images/section-04-elearning/section4_course_html_css.png" },
  { slug: "javascript-programming", title: "JavaScript Programming", pathName: "Web Developer", pathSlug: "web-developer-frontend", category: "code", image: "/images/section-04-elearning/section4_course_javascript.png" },
  { slug: "reactjs-development", title: "React.js Development", pathName: "Web Developer", pathSlug: "web-developer-frontend", category: "code", image: "/images/section-04-elearning/section4_course_react.png" },
  { slug: "backend-web-development", title: "Backend & Web Development", pathName: "Web Developer", pathSlug: "web-developer-frontend", category: "code", image: "/images/section-04-elearning/section4_course_backend.png" },
  { slug: "ui-ux-design-fundamentals", title: "UI/UX Design Fundamentals", pathName: "UI/UX Designer", pathSlug: "ui-ux-designer", category: "design", image: "/images/section-04-elearning/section4_course_uiux_fundamentals.png" },
  { slug: "figma-prototyping", title: "Figma & Prototyping", pathName: "UI/UX Designer", pathSlug: "ui-ux-designer", category: "design", image: "/images/section-04-elearning/section4_course_figma_prototyping.jpg" },
  { slug: "design-system-usability-testing", title: "Design System & Usability Testing", pathName: "UI/UX Designer", pathSlug: "ui-ux-designer", category: "design", image: "/images/section-04-elearning/section4_course_design_system.png" },
  { slug: "excel-spreadsheet-data-analysis", title: "Excel & Spreadsheet for Data Analysis", pathName: "Data Analyst", pathSlug: "data-analyst", category: "data", image: "/images/section-04-elearning/section4_course_excel.png" },
  { slug: "sql-data-analytics", title: "SQL for Data Analytics", pathName: "Data Analyst", pathSlug: "data-analyst", category: "data", image: "/images/section-04-elearning/section4_course_sql.png" },
  { slug: "data-visualization-power-bi", title: "Data Visualization with Power BI", pathName: "Data Analyst", pathSlug: "data-analyst", category: "data", image: "/images/section-04-elearning/section4_course_powerbi.png" },
];

export const PROGRAM_CATEGORIES = [
  { slug: "web-development", label: "Web Development", value: "code" },
  { slug: "ui-ux-design", label: "UI/UX Design", value: "design" },
  { slug: "data-analytics", label: "Data Analytics", value: "data" },
];

export function categoryLabel(category) {
  return PROGRAM_CATEGORIES.find((item) => item.value === category)?.label || "Bidang pembelajaran";
}

export function categoryForSlug(slug) {
  return PROGRAM_CATEGORIES.find((item) => item.slug === slug)?.value || "all";
}

// Harga mengikuti price_idr per slug di data/curriculum/learning_roadmap.json.
// Deskripsi dan konten katalog masih bersifat prototipe, bukan silabus final.
const programDetails = {
  "html-css-fundamentals": { price: 299000, description: "Kenali fondasi HTML dan CSS untuk menyusun struktur serta tampilan halaman web.", skills: ["HTML", "CSS", "Responsive layout"], outcomes: ["Menyusun struktur halaman dengan HTML", "Mengatur tampilan menggunakan CSS", "Membuat layout yang menyesuaikan ukuran layar"], audience: "Pemula yang ingin mengenal dasar pembuatan website." },
  "javascript-programming": { price: 399000, description: "Pelajari dasar JavaScript untuk membuat halaman web yang lebih interaktif.", skills: ["JavaScript", "Logika pemrograman", "DOM"], outcomes: ["Memahami variabel, fungsi, dan alur program", "Mengolah data sederhana dengan JavaScript", "Menghubungkan interaksi pengguna dengan elemen halaman"], audience: "Pemula yang sudah mengenal dasar halaman web dan ingin belajar JavaScript." },
  "reactjs-development": { price: 599000, description: "Kenali pendekatan component-based untuk membangun antarmuka web dengan React.", skills: ["React", "Komponen UI", "State dasar"], outcomes: ["Menyusun antarmuka dari komponen", "Memahami props dan state dasar", "Mengelola tampilan berdasarkan data"], audience: "Pembelajar yang sudah memahami dasar JavaScript." },
  "backend-web-development": { price: 699000, description: "Jelajahi konsep backend dan bagaimana bagian server mendukung aplikasi web.", skills: ["Backend", "HTTP", "Basis data dasar"], outcomes: ["Memahami peran server pada aplikasi web", "Mengenali alur request dan response", "Memahami konsep penyimpanan data aplikasi"], audience: "Pembelajar yang ingin memahami sisi server dari aplikasi web." },
  "ui-ux-design-fundamentals": { price: 399000, description: "Pelajari prinsip dasar pengalaman pengguna dan perancangan antarmuka digital.", skills: ["UI", "UX", "Design thinking"], outcomes: ["Membedakan tujuan UI dan UX", "Menyusun kebutuhan pengguna secara terarah", "Mengenali prinsip dasar antarmuka yang mudah dipahami"], audience: "Pemula yang tertarik pada desain produk digital." },
  "figma-prototyping": { price: 299000, description: "Kenali penggunaan Figma untuk menyusun rancangan layar dan prototipe interaktif.", skills: ["Figma", "Prototyping", "Wireframe"], outcomes: ["Menyusun wireframe sederhana", "Mengatur komponen desain di Figma", "Membuat alur prototipe untuk ditinjau"], audience: "Pembelajar yang ingin mulai merancang antarmuka digital." },
  "design-system-usability-testing": { price: 499000, description: "Pelajari konsep konsistensi desain dan cara mengevaluasi kemudahan penggunaan.", skills: ["Design system", "Usability", "UI consistency"], outcomes: ["Mengenali elemen dasar design system", "Menjaga konsistensi komponen antarmuka", "Memahami tujuan evaluasi usability"], audience: "Pembelajar yang telah mengenal dasar UI/UX." },
  "excel-spreadsheet-data-analysis": { price: 249000, description: "Gunakan spreadsheet untuk merapikan dan memahami data secara terstruktur.", skills: ["Spreadsheet", "Data cleaning", "Analisis data"], outcomes: ["Mengatur data dalam lembar kerja", "Menggunakan formula untuk ringkasan sederhana", "Mengenali pola awal dari data"], audience: "Pemula yang ingin mulai bekerja dengan data." },
  "sql-data-analytics": { price: 399000, description: "Kenali SQL untuk mengambil dan merangkum data dari basis data relasional.", skills: ["SQL", "Data querying", "Basis data relasional"], outcomes: ["Memahami struktur tabel relasional", "Menulis query untuk memilih data", "Menggabungkan dan merangkum data sederhana"], audience: "Pembelajar yang ingin memulai analisis data dengan query." },
  "data-visualization-power-bi": { price: 499000, description: "Jelajahi konsep visualisasi data dan penyajian ringkasan dengan Power BI.", skills: ["Power BI", "Data visualization", "Dashboard"], outcomes: ["Mengenali bentuk visualisasi sesuai data", "Menyusun tampilan ringkasan data", "Membaca informasi dari dashboard sederhana"], audience: "Pembelajar yang ingin menyajikan data dengan visual." },
};

export const courseCatalog = catalog.map((course) => ({
  ...course,
  ...programDetails[course.slug],
  curriculumStatus: "UNAVAILABLE",
  contentIsIllustrative: true,
}));

export const mockBenefits = [
  "Ringkasan topik belajar yang terstruktur",
  "Contoh latihan untuk eksplorasi mandiri",
  "Pemantauan progres pada prototipe dashboard",
];

export function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function normalizeCouponCode(coupon) {
  return typeof coupon === "string" ? coupon.trim().toUpperCase() : "";
}

export function calculateProgramPrice(course, coupon = "") {
  if (!course || !Number.isFinite(course.price)) return null;
  const normalizedCoupon = normalizeCouponCode(coupon);
  const discount = normalizedCoupon === "MULAI10" ? Math.round(course.price * 0.1) : 0;
  return { originalPrice: course.price, discount, total: course.price - discount, coupon: discount ? normalizedCoupon : null };
}

export function findCourseBySlug(slug) {
  return courseCatalog.find((course) => course.slug === slug) || null;
}
