export const PROGRAM_IMAGE_BY_SLUG = Object.freeze({
  "html-css-fundamentals": "/images/section-04-elearning/section4_course_html_css.png",
  "javascript-programming": "/images/section-04-elearning/section4_course_javascript.png",
  "reactjs-development": "/images/section-04-elearning/section4_course_react.png",
  "backend-web-development": "/images/section-04-elearning/section4_course_backend.png",
  "uiux-design-fundamentals": "/images/section-04-elearning/section4_course_uiux_fundamentals.png",
  "figma-prototyping": "/images/section-04-elearning/section4_course_figma_prototyping.jpg",
  "design-system-usability-testing": "/images/section-04-elearning/section4_course_design_system.png",
  "excel-spreadsheet-data-analysis": "/images/section-04-elearning/section4_course_excel.png",
  "sql-for-data-analytics": "/images/section-04-elearning/section4_course_sql.png",
  "data-visualization-power-bi": "/images/section-04-elearning/section4_course_powerbi.png",
});

const SLUG_IMAGE_ALIASES = Object.freeze({
  "ui-ux-design-fundamentals": "uiux-design-fundamentals",
  "sql-data-analytics": "sql-for-data-analytics",
});

export function getProgramImage(slug) {
  if (typeof slug !== "string") return null;
  const canonical = SLUG_IMAGE_ALIASES[slug] || slug;
  return PROGRAM_IMAGE_BY_SLUG[canonical] ?? null;
}

export function isValidProgramImageUrl(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function resolveProgramImage(dbImageUrl, slug, fallback = null) {
  if (isValidProgramImageUrl(dbImageUrl)) {
    return dbImageUrl.trim();
  }
  return getProgramImage(slug) || fallback;
}
