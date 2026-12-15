import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

test("LandingHeader includes Review CV AI between Program and Tentang Kami", () => {
  const src = read("components/landing-page/landing-header.js");
  const idxProgram = src.indexOf('label: "Program"');
  const idxReview = src.indexOf('label: "Review CV AI"');
  const idxAbout = src.indexOf('label: "Tentang Kami"');
  assert.ok(idxProgram > -1 && idxReview > idxProgram && idxAbout > idxReview);
  assert.match(src, /href:\s*"\/review-cv-ai"/);
});

test("ProgramPricingSection and ReviewCvLandingView both reuse PricingCardsGrid", () => {
  const programPricing = read("components/elearning/program-pricing-section.js");
  const reviewLanding = read("components/review-cv/review-cv-landing-view.js");
  const sharedGrid = read("components/elearning/pricing-cards-grid.js");

  assert.match(programPricing, /PricingCardsGrid/);
  assert.match(reviewLanding, /PricingCardsGrid/);
  assert.match(sharedGrid, /-translate-y-2 border-\[#105fbe\]/);
  assert.match(sharedGrid, /Crown/);
});

test("ReviewCvLandingView uses Starter/Professional/Ultimate, both Review_CV_AI assets, and no arrows/breadcrumb", () => {
  const src = read("components/review-cv/review-cv-landing-view.js");
  assert.match(src, /duration:\s*"Starter"/);
  assert.match(src, /duration:\s*"Professional"/);
  assert.match(src, /duration:\s*"Ultimate"/);
  assert.doesNotMatch(src, /duration:\s*"(3|6|12) bulan"/i);

  assert.match(src, /\/images\/Review_CV_AI\/ava-banner\.png/);
  assert.match(src, /\/images\/Review_CV_AI\/section-01\.png/);
  assert.ok(fs.existsSync(path.join(root, "public/images/Review_CV_AI/ava-banner.png")));
  assert.ok(fs.existsSync(path.join(root, "public/images/Review_CV_AI/section-01.png")));

  assert.doesNotMatch(src, /ArrowRight|ArrowLeft|→|←/);
  assert.doesNotMatch(src, /Breadcrumb/i);
});

test("ReviewCvLandingView centers Bandingkan Benefit Paket above full-width table and enforces single-open FAQ with items-start", () => {
  const src = read("components/review-cv/review-cv-landing-view.js");
  assert.match(src, /Bandingkan Benefit Paket/);
  assert.doesNotMatch(src, /lg:grid-cols-\[240px/);
  assert.match(src, /mx-auto max-w-2xl text-center[\s\S]*Bandingkan Benefit Paket[\s\S]*mt-6 overflow-x-auto/);

  assert.match(src, /grid items-start gap-3\.5 md:grid-cols-2/);
  assert.match(src, /setOpenFaqId\(\(prev\) => \(prev === item\.id \? null : item\.id\)\)/);
  assert.match(src, /grid-rows-\[1fr\]/);
  assert.match(src, /grid-rows-\[0fr\]/);
});
