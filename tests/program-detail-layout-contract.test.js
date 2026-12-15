import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("Program Detail keeps the reference section order and shared public header/footer", () => {
  const layout = read("../app/(public)/program-belajar/layout.js");
  const publicLayout = read("../components/landing-page/public-site-layout.js");
  const page = read("../components/elearning/program-detail.js");
  const rendered = page.slice(page.indexOf("return <main"));
  const positions = [
    rendered.indexOf("<nav aria-label=\"Breadcrumb\""),
    rendered.indexOf("id=\"kurikulum\""),
    rendered.indexOf("id=\"progress-sertifikat\""),
    rendered.indexOf("id=\"ulasan-peserta\""),
    rendered.indexOf("id=\"rekomendasi-program\""),
  ];

  assert.match(layout, /PublicSiteLayout/);
  assert.match(publicLayout, /<(?:LandingHeader|HeaderWithSession)\s*\/>[\s\S]*\{children\}[\s\S]*<PublicFooter\s*\/>/);
  assert.ok(positions.every((position) => position >= 0));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.match(rendered, /lg:grid-cols-\[minmax\(0,1\.45fr\)_minmax\(330px,\.85fr\)\]/);
  assert.match(rendered, /md:grid-cols-\[minmax\(0,1\.1fr\)_minmax\(220px,\.9fr\)\]/);
});

test("recommendations distinguish empty data from query failure and retain catalog link", () => {
  const page = read("../app/(public)/program-belajar/[slug]/page.js");
  const detail = read("../components/elearning/program-detail.js");

  assert.match(page, /recommendationsUnavailable = false/);
  assert.match(page, /recommendationsUnavailable = true/);
  assert.match(page, /recommendationsUnavailable=\{recommendationsUnavailable\}/);
  assert.match(detail, /Rekomendasi program belum dapat dimuat/);
  assert.match(detail, /Belum ada program lain yang memenuhi kriteria rekomendasi/);
  assert.match(detail, /href="\/program-belajar"[\s\S]*?Lihat Semua Program/);
  assert.match(detail, /recommendations\.slice\(0, 4\)/);
});

test("program images use local image optimization and an internal missing-image placeholder", () => {
  const image = read("../components/elearning/program-image.js");
  const map = read("../lib/programs/program-images.js");
  const detail = read("../components/elearning/program-detail.js");

  assert.match(image, /import Image from "next\/image"/);
  assert.match(image, /<BookOpenCheck/);
  assert.match(image, /Ilustrasi program belum tersedia/);
  assert.match(image, /if \(!src \|\| failed\)/);
  assert.doesNotMatch(map, /https?:\/\//);
  assert.match(detail, /<ProgramImage[\s\S]*?src=\{details\.image\}/);
});

test("review display has no standalone review entry point and uses library star icons", () => {
  const detail = read("../components/elearning/program-detail.js");
  const reviewApi = read("../app/api/programs/[id]/reviews/route.js");

  assert.match(detail, /import \{[^}]*\bStar\b[^}]*\} from "lucide-react"/);
  assert.doesNotMatch(detail, /Tulis Ulasan|ProgramReviewForm/);
  assert.match(reviewApi, /REVIEW_REQUIRES_CERTIFICATE_CLAIM/);
  assert.match(detail, /DUMMY_REVIEWS_PREVIEW/);
});
