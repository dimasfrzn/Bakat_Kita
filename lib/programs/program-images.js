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

export function getProgramImage(slug) {
  return PROGRAM_IMAGE_BY_SLUG[slug] ?? null;
}
