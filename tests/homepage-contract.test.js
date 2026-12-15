import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");

const page = read("app/page.jsx");
const motionSrc = read("components/home/home-motion.js");
const faqSrc = read("components/home/home-faq.js");
const service = read("lib/home/homepage-service.js");

test("Homepage renders nine sections in the agreed order inside the shared public layout", () => {
  assert.match(page, /import PublicSiteLayout from "@\/components\/landing-page\/public-site-layout"/);
  const markers = [
    "SECTION 01 — HERO",
    'id="solusi"',
    'id="career-path"',
    'id="bidang"',
    'id="review-cv"',
    'id="perjalanan"',
    'id="testimoni"',
    'id="faq"',
    'id="cta"',
  ];
  let last = -1;
  for (const marker of markers) {
    const index = page.indexOf(marker);
    assert.ok(index > last, `${marker} should appear after the previous section`);
    last = index;
  }
  assert.match(page, /<main id="top"/);
});

test("Hero uses the beranda avatar asset, required copy, CTAs, and no eyebrow text", () => {
  assert.match(motionSrc, /\/images\/beranda\/banner-hero\.png/);
  assert.ok(fs.existsSync(path.join(root, "public/images/beranda/banner-hero.png")));
  assert.match(
    page,
    /Platform terpadu dari eksplorasi minat, peta karier, belajar terstruktur, sampai persiapan CV untuk\s+melamar kerja\./
  );
  const hero = page.slice(page.indexOf("SECTION 01 — HERO"), page.indexOf('id="solusi"'));
  assert.match(hero, /href="\/career-discovery"[^>]*>\s*Mulai Career Discovery/);
  assert.match(hero, /href="\/program"[^>]*>\s*Jelajahi Program/);
  assert.doesNotMatch(hero, /SectionHeading|badge=|uppercase tracking/);
  for (const label of ["Tes Minat RIASEC", "Career Path & Skill Target", "Sertifikat Terverifikasi", "Review CV AI"]) {
    assert.ok(page.includes(`label: "${label}"`), `${label} trust highlight`);
  }
});

test("Hero animations respect reduced motion and keep the avatar outside any card frame", () => {
  assert.match(motionSrc, /MotionConfig reducedMotion="user"/);
  assert.match(motionSrc, /useReducedMotion\(\)/);
  assert.match(motionSrc, /initial=\{\{ opacity: 0, y: 36, scale: 0\.95 \}\}/);
  assert.match(motionSrc, /duration: 0\.9/);
  assert.match(motionSrc, /home-light-trail/);
  const css = read("app/globals.css");
  assert.match(css, /prefers-reduced-motion: reduce\)[\s\S]*\.home-light-trail \{ animation: none !important; \}|\.home-light-trail[^{]*\{ animation: none !important; \}/);
});

test("Ecosystem pillars link to every service with descriptive icons", () => {
  for (const [title, href, icon] of [
    ["Career Discovery", "/career-discovery", "Compass"],
    ["Career Path", "/career-paths", "MapPinned"],
    ["Program Belajar & Sertifikat", "/program", "GraduationCap"],
    ["Review CV AI", "/review-cv-ai", "FileSearch"],
  ]) {
    const re = new RegExp(`title: "${title.replace(/[&/]/g, "\\$&")}",[\\s\\S]*?href: "${href}",[\\s\\S]*?icon: ${icon},`);
    assert.match(page, re, `${title} pillar`);
  }
  assert.match(page, /Satu Platform untuk Perjalanan Kariermu/);
});

test("Career Path preview and testimonials use read-only database services", () => {
  assert.match(service, /^import "server-only";/);
  assert.match(service, /FROM career_paths cp\s+WHERE \$\{CATALOG_READY_SQL\}/);
  assert.match(service, /LEFT JOIN path_skills ps ON ps\.career_path_id = cp\.id/);
  assert.match(service, /EXISTS\s*\(\s*SELECT 1 FROM certificates cert[\s\S]*cert\.enrollment_id = r\.enrollment_id[\s\S]*cert\.status = 'ISSUED'/);
  assert.match(service, /toPublicReviewerLabel/);
  assert.doesNotMatch(service, /\b(INSERT|UPDATE|DELETE|ALTER|CREATE)\b/);
  assert.match(page, /listHomepageCareerPaths\(\)/);
  assert.match(page, /listHomepageTestimonials\(3\)/);
  assert.match(page, /\/career-paths\?path=\$\{encodeURIComponent\(path\.slug\)\}/);
  assert.match(page, /Lulus &amp; Bersertifikat/);
});

test("Learning fields keep listPublicLearningPaths data and drop purchase-option cards", () => {
  assert.match(page, /await listPublicLearningPaths\(\)/);
  assert.match(page, /href="\/program-belajar"[^>]*>\s*Lihat Semua Program/);
  assert.doesNotMatch(page, /Pilihan Akses Belajar|Digital Marketer/i);
  for (const asset of ["web-development", "ui-ux-design", "data-analytics"]) {
    assert.ok(fs.existsSync(path.join(root, `public/images/learning-fields/${asset}.png`)));
  }
});

test("Review CV highlight uses the Review_CV_AI asset and its four benefits", () => {
  assert.match(page, /\/images\/Review_CV_AI\/Banner\.png/);
  assert.match(page, /Siapkan CV Profesional dengan Bantuan AI/);
  for (const benefit of ["Skor & Analisis Menyeluruh", "Cek Kesesuaian ATS", "Evaluasi Target Posisi", "Saran Perbaikan AI"]) {
    assert.ok(page.includes(`title: "${benefit}"`), benefit);
  }
  assert.match(page, /href="\/review-cv-ai"[^>]*>\s*Pelajari Review CV AI/);
});

test("Journey uses numbered steps and the homepage has no arrow icons", () => {
  assert.match(page, /Perjalanan Menuju Karier Impianmu/);
  assert.match(page, /\{index \+ 1\}/);
  for (const src of [page, motionSrc, faqSrc]) {
    assert.doesNotMatch(src, /Arrow|Chevron|→|←/);
  }
});

test("FAQ is a single-open accordion with unique ids and aligned grid items", () => {
  assert.match(faqSrc, /grid items-start gap-3\.5 md:grid-cols-2/);
  assert.match(faqSrc, /setOpenId\(\(prev\) => \(prev === item\.id \? null : item\.id\)\)/);
  assert.match(faqSrc, /aria-controls=\{panelId\}/);
  const ids = [...page.matchAll(/^\s+id: "([a-z-]+)",\s*\n\s+question:/gm)].map((match) => match[1]);
  assert.ok(ids.length >= 4);
  assert.equal(new Set(ids).size, ids.length);
});

test("Closing CTA uses the agreed headline and destinations", () => {
  const cta = page.slice(page.indexOf('id="cta"'));
  assert.match(cta, /Mulai Bangun Masa Depan Kariermu Bersama BakatKita/);
  assert.match(cta, /href="\/career-discovery"/);
  assert.match(cta, /href="\/program"/);
});
