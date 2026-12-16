import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");

const page = read("app/page.jsx");
const motionSrc = read("components/home/home-motion.js");
const explorerSrc = read("components/home/home-career-explorer.js");
const boostSrc = read("components/home/home-career-boost-tabs.js");
const faqSrc = read("components/home/home-faq.js");
const service = read("lib/home/homepage-service.js");
const footerSrc = read("components/landing-page/public-footer.js");

test("Homepage renders eight redesigned sections in the agreed order inside PublicSiteLayout", () => {
  assert.match(page, /import PublicSiteLayout from "@\/components\/landing-page\/public-site-layout"/);
  const markers = [
    "SECTION 01 — HERO",
    'id="solusi"',
    'id="eksplorasi"',
    'id="akselerasi"',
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

test("Hero uses rounded floating banner style, official logo, avatar-banner asset, CTAs, and five connected feature cards", () => {
  assert.match(motionSrc, /\/images\/beranda\/avatar-banner\.png/);
  assert.ok(fs.existsSync(path.join(root, "public/images/beranda/avatar-banner.png")));
  const hero = page.slice(page.indexOf("SECTION 01 — HERO"), page.indexOf('id="solusi"'));
  assert.match(hero, /\/images\/branding\/BakatKita-logo\.png/);
  assert.match(hero, /rounded-\[26px\]/);
  assert.match(hero, /home-connector-beam/);
  assert.match(hero, /home-connector-node/);
  assert.match(hero, /href="\/career-discovery"/);
  assert.match(hero, /href="\/program"/);
  for (const label of [
    "Tes Minat RIASEC",
    "Career Path & Skill Target",
    "Final Project & Sertifikat",
    "Review CV AI",
    "Mentoring 1-on-1",
  ]) {
    assert.ok(page.includes(`label: "${label}"`), `${label} trust highlight`);
  }
});

test("Hero animations respect reduced motion and do not block LCP with initial opacity 0", () => {
  assert.match(motionSrc, /MotionConfig reducedMotion="user"/);
  assert.match(motionSrc, /useReducedMotion\(\)/);
  assert.match(motionSrc, /home-light-trail/);
  const heroVisualBlock = motionSrc.slice(motionSrc.indexOf("export function HeroVisual"));
  assert.doesNotMatch(heroVisualBlock, /opacity:\s*0/);
  const css = read("app/globals.css");
  assert.match(
    css,
    /prefers-reduced-motion: reduce\)[\s\S]*\.home-light-trail \{ animation: none !important; \}|\.home-light-trail[^{]*\{ animation: none !important; \}/
  );
});

test("Ecosystem Bento includes all five pillars including Mentoring 1-on-1", () => {
  for (const [title, href, icon] of [
    ["Career Discovery", "/career-discovery", "Compass"],
    ["Program Belajar & Sertifikat", "/program", "GraduationCap"],
    ["Career Path", "/career-paths", "MapPinned"],
    ["Review CV AI", "/review-cv-ai", "FileSearch"],
    ["Mentoring 1-on-1", "/mentoring", "Users"],
  ]) {
    const re = new RegExp(
      `title: "${title.replace(/[&/]/g, "\\$&")}",[\\s\\S]*?href: "${href}",[\\s\\S]*?icon: ${icon},`
    );
    assert.match(page, re, `${title} pillar`);
  }
  assert.match(page, /Satu Platform untuk Perjalanan Kariermu/);
});

test("Database services are read-only, avoid double-counting participants, and deduplicate testimonials", () => {
  assert.match(service, /^import "server-only";/);
  assert.doesNotMatch(service, /\b(INSERT|UPDATE|DELETE|ALTER|CREATE)\b/);
  assert.match(service, /COUNT\(DISTINCT e\.user_id\)/i);
  assert.match(service, /FROM career_paths cp\s+WHERE \$\{CATALOG_READY_SQL\}/);
  assert.match(service, /LEFT JOIN path_skills ps ON ps\.career_path_id = cp\.id/);
  assert.match(
    service,
    /EXISTS\s*\(\s*SELECT 1 FROM certificates cert[\s\S]*cert\.enrollment_id = r\.enrollment_id[\s\S]*cert\.status = 'ISSUED'/
  );
  assert.match(service, /toPublicReviewerLabel/);
  assert.match(service, /export async function getHomepagePlatformStats/);
  assert.match(service, /export async function listHomepageCareerLearningExplorer/);
});

test("Interactive Career & Learning Explorer uses real DB data and links to career paths and program detail", () => {
  assert.match(page, /listHomepageCareerLearningExplorer\(3\)/);
  assert.match(explorerSrc, /role="tablist"/);
  assert.match(explorerSrc, /role="tab"/);
  assert.match(explorerSrc, /\/career-paths\?path=\$\{encodeURIComponent\(active\.slug\)\}/);
  assert.match(explorerSrc, /\/program-belajar\/\$\{encodeURIComponent\(program\.slug\)\}/);
  assert.match(explorerSrc, /\/program-belajar\?category=\$\{encodeURIComponent\(active\.categoryParam\)\}/);
  assert.match(explorerSrc, /formatProgramPrice/);
  assert.match(explorerSrc, /href="\/program-belajar"/);
});

test("Dual Spotlight showcases both Review CV AI and Mentoring 1-on-1 with dedicated banner visuals and real DB data", () => {
  assert.match(page, /listMentoringCategories\(\{ activeOnly: true \}\)/);
  assert.match(page, /listVerifiedMentoringMentors\(\)/);
  assert.match(boostSrc, /\/images\/Review_CV_AI\/ava-banner\.png/);
  assert.ok(fs.existsSync(path.join(root, "public/images/Review_CV_AI/ava-banner.png")));
  assert.match(boostSrc, /\/images\/mentoring\/avatar-banner\.png/);
  assert.ok(fs.existsSync(path.join(root, "public/images/mentoring/avatar-banner.png")));
  assert.match(boostSrc, /CV_BANNER_STYLE/);
  assert.match(boostSrc, /MENTORING_BANNER_STYLE/);
  assert.match(boostSrc, /ReviewCvBannerBackdrop/);
  assert.match(boostSrc, /MentoringBannerBackdrop/);
  assert.match(boostSrc, /href="\/review-cv-ai"/);
  assert.match(boostSrc, /href="\/mentoring"/);
  for (const benefit of [
    "Skor & Analisis Menyeluruh",
    "Cek Kesesuaian ATS",
    "Evaluasi Target Posisi",
    "Saran Perbaikan AI",
  ]) {
    assert.ok(boostSrc.includes(`title: "${benefit}"`), benefit);
  }
});

test("Testimonials distinguish DB error from empty state and show verified certificate showcase on empty", () => {
  assert.match(page, /listHomepageTestimonials\(3\)/);
  assert.match(page, /if \(loadError\)/);
  assert.match(page, /\/images\/certificated\/sertif\.png/);
  assert.match(page, /Lulus &amp; Bersertifikat/);
});

test("Journey uses numbered steps and homepage components avoid arrow/chevron icons", () => {
  assert.match(page, /Perjalanan Menuju Karier Impianmu/);
  assert.match(page, /\{index \+ 1\}/);
  for (const src of [page, motionSrc, explorerSrc, boostSrc, faqSrc]) {
    assert.doesNotMatch(src, /Arrow|Chevron|→|←/);
  }
});

test("FAQ is a single-open accordion with unique ids including Mentoring and Final Project", () => {
  assert.match(faqSrc, /grid items-start gap-3\.5 md:grid-cols-2/);
  assert.match(faqSrc, /setOpenId\(\(prev\) => \(prev === item\.id \? null : item\.id\)\)/);
  assert.match(faqSrc, /aria-controls=\{panelId\}/);
  const ids = [...page.matchAll(/^\s+id: "([a-z0-9-]+)",\s*\n\s+question:/gm)].map((match) => match[1]);
  assert.ok(ids.length >= 8);
  assert.ok(ids.includes("mentoring-1on1"));
  assert.ok(ids.includes("final-project"));
  assert.equal(new Set(ids).size, ids.length);
});

test("Closing CTA adapts safely for Guest, USER, MENTOR, and ADMIN roles", () => {
  const cta = page.slice(page.indexOf("SECTION 08: Closing CTA"));
  assert.match(cta, /requireUser\(\)/);
  assert.match(cta, /role === "USER"/);
  assert.match(cta, /"\/dashboard"/);
  assert.match(cta, /role === "MENTOR"/);
  assert.match(cta, /"\/mentor"/);
  assert.match(cta, /role === "ADMIN"/);
  assert.match(cta, /"\/admin"/);
  assert.match(cta, /"\/register"/);
  assert.match(cta, /"\/career-discovery"/);
  assert.match(cta, /"\/program"/);
});

test("PublicFooter includes Mentoring 1-on-1 and aligns Program link", () => {
  assert.match(footerSrc, /\["Mentoring 1-on-1", "\/mentoring"\]/);
  assert.match(footerSrc, /href="\/program">\s*Program/);
});
