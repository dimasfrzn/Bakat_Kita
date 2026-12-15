export const DEFAULT_CAREER_PATH_AVATAR = "/images/learning-fields/web-development.png";

export const CAREER_PATH_META = Object.freeze({
  "web-developer-frontend": {
    slug: "web-developer-frontend",
    categoryParam: "web-development",
    label: "Web Development",
    avatar: "/images/learning-fields/web-development.png",
    description:
      "Pelajari fondasi hingga pengembangan aplikasi web modern menggunakan HTML, CSS, JavaScript, React.js, dan backend.",
  },
  "ui-ux-designer": {
    slug: "ui-ux-designer",
    categoryParam: "ui-ux-design",
    label: "UI/UX Design",
    avatar: "/images/learning-fields/ui-ux-design.png",
    description:
      "Bangun pengalaman pengguna yang intuitif dan antarmuka produk digital yang menarik mulai dari riset hingga design system.",
  },
  "data-analyst": {
    slug: "data-analyst",
    categoryParam: "data-analytics",
    label: "Data Analytics",
    avatar: "/images/learning-fields/data-analytics.png",
    description:
      "Kuasai analisis data menggunakan spreadsheet, SQL, hingga visualisasi data bisnis untuk pengambilan keputusan.",
  },
});

const CATEGORY_SLUG_ALIASES = Object.freeze({
  "web-development": "web-developer-frontend",
  "ui-ux-design": "ui-ux-designer",
  "data-analytics": "data-analyst",
});

export function normalizeCategorySlug(rawSlug) {
  if (typeof rawSlug !== "string") return "all";
  const trimmed = rawSlug.trim().toLowerCase();
  if (!trimmed || trimmed === "all") return "all";
  return CATEGORY_SLUG_ALIASES[trimmed] || trimmed;
}

export function getCareerPathMeta(rawSlug) {
  const canonical = normalizeCategorySlug(rawSlug);
  return canonical === "all" ? null : CAREER_PATH_META[canonical] || null;
}

export function resolveCareerPathImage(slug, dbImageUrl = null) {
  if (typeof dbImageUrl === "string" && dbImageUrl.trim()) {
    return dbImageUrl.trim();
  }
  const canonical = normalizeCategorySlug(slug);
  return CAREER_PATH_META[canonical]?.avatar || DEFAULT_CAREER_PATH_AVATAR;
}
