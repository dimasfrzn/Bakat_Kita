import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { toPublicReviewerLabel, buildRatingDistribution } from "../lib/programs/review-display.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("public review labels hide surnames and deleted account names", () => {
  assert.equal(toPublicReviewerLabel("Rizky Pratama", "ACTIVE"), "Rizky P.");
  assert.equal(toPublicReviewerLabel("  Ayu  ", "ACTIVE"), "Ayu");
  assert.equal(toPublicReviewerLabel("Nama Rahasia", "DELETED"), "Peserta BakatKita");
  assert.equal(toPublicReviewerLabel(null, "ACTIVE"), "Peserta BakatKita");
});

test("rating distribution uses only valid grouped database counts", () => {
  assert.deepEqual(buildRatingDistribution([
    { rating: 5, review_count: 3 },
    { rating: 4, review_count: "2" },
    { rating: 6, review_count: 90 },
    { rating: 1, review_count: -1 },
  ]), { 1: 0, 2: 0, 3: 0, 4: 2, 5: 3 });
});

test("Program detail uses restricted curriculum controls and has no standalone review form", () => {
  const detail = read("../components/elearning/program-detail.js");
  const accordion = read("../components/elearning/program-curriculum-accordion.js");
  assert.doesNotMatch(detail, /ProgramReviewForm|Tulis Ulasan|MoreHorizontal|MoreVertical/);
  assert.match(detail, /Rekomendasi Program Lainnya/);
  assert.match(accordion, /aria-expanded=\{isOpen\}/);
  assert.match(accordion, /aria-controls=\{panelId\}/);
  assert.match(accordion, /LockKeyhole/);
  assert.match(accordion, /Plus/);
  assert.match(accordion, /Minus/);
});

test("redesigned page composition, cards, and shared chrome contain no arrow glyphs or arrow icons", () => {
  const files = [
    "../components/elearning/program-detail.js",
    "../components/elearning/program-curriculum-accordion.js",
    "../components/elearning/program-card.js",
    "../components/landing-page/landing-header.js",
    "../components/landing-page/public-footer.js",
  ];
  for (const file of files) {
    const source = read(file);
    assert.doesNotMatch(source, /[←↑→↓]|Arrow(?:Left|Right|Up|Down)|Chevron(?:Left|Right|Up|Down)|&(?:larr|rarr|uarr|darr);/i, file);
  }
});

test("public Program detail query does not select restricted material fields", () => {
  const source = read("../lib/programs/catalog-service.js");
  const detailQuery = source.slice(source.indexOf("export async function getPublicProgramBySlug"), source.indexOf("  if (!rows.length) return null;"));
  assert.doesNotMatch(detailQuery, /content_text|external_url|file_id|completion_criteria|quiz_questions|project_progress/i);
  assert.doesNotMatch(detailQuery, /material_summary|mt\.summary/i);
});

test("consolidated API id route deliberately accepts a public slug", () => {
  const apiRoute = read("../app/api/programs/[id]/route.js");
  const pageRoute = read("../app/(public)/program-belajar/[slug]/page.js");
  assert.match(apiRoute, /const slug = id/);
  assert.match(apiRoute, /getPublicProgramBySlug\(slug\)/);
  assert.match(pageRoute, /getPublicProgramBySlug\(slug\)/);
});

test("standalone review writes are disabled while retaining the established endpoint", () => {
  const route = read("../app/api/programs/[id]/reviews/route.js");
  assert.match(route, /REVIEW_REQUIRES_CERTIFICATE_CLAIM/);
  assert.doesNotMatch(route, /saveProgramReview/);
});
