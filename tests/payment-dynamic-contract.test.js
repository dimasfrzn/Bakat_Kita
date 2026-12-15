import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  createLocalGatewayPaymentInstruction,
  generateInternalTrxCode,
} from "../lib/elearning/payment-gateway-adapter.js";
import { VIRTUAL_ACCOUNT_BANKS } from "../lib/elearning/payment-instructions.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("generateInternalTrxCode produces BK-TRX-YYYYMMDD-XXXX format", () => {
  const fixedDate = new Date("2026-12-05T10:00:00.000Z");
  assert.equal(generateInternalTrxCode(1, fixedDate), "BK-TRX-20261205-0001");
  assert.equal(generateInternalTrxCode(42, fixedDate), "BK-TRX-20261205-0042");
});

test("Dynamic VA generates unique numbers per transaction with official bank prefixes", () => {
  for (const bank of VIRTUAL_ACCOUNT_BANKS) {
    const first = createLocalGatewayPaymentInstruction({
      trxCode: "BK-TRX-20261205-0001",
      paymentMethod: "VIRTUAL_ACCOUNT",
      bankCode: bank.code,
      amountIdr: 100,
    });
    const second = createLocalGatewayPaymentInstruction({
      trxCode: "BK-TRX-20261205-0002",
      paymentMethod: "VIRTUAL_ACCOUNT",
      bankCode: bank.code,
      amountIdr: 100,
    });
    assert.ok(first.vaNumber.startsWith(bank.prefix));
    assert.equal(first.vaNumber.length, bank.prefix.length + bank.randomDigits);
    assert.notEqual(first.vaNumber, second.vaNumber);
    assert.notEqual(first.gatewayTrxId, second.gatewayTrxId);
  }
});

test("Dynamic QRIS payload binds transaction code and 100 IDR amount", () => {
  const res = createLocalGatewayPaymentInstruction({
    trxCode: "BK-TRX-20261205-0009",
    paymentMethod: "QRIS",
    bankCode: "QRIS",
    amountIdr: 100,
  });
  assert.equal(res.paymentMethod, "QRIS");
  assert.ok(res.qrisPayload.includes("BK-TRX-20261205-0009"));
  assert.ok(res.qrisPayload.includes("5403100"));
});

test("no arrow icons or glyphs exist across updated UI components", () => {
  const files = [
    "../components/elearning/program-pricing-section.js",
    "../components/roadmap/program-roadmap-workspace.js",
    "../components/auth/profile-avatar-dropdown.js",
    "../components/elearning/scroll-to-fields-button.js",
    "../components/elearning/category-program-shelf.js",
    "../components/landing-page/landing-header.js",
    "../components/elearning/program-reviews-modal.js",
    "../components/elearning/floating-checkout-modal.js",
    "../components/elearning/checkout-experience.js",
    "../components/elearning/dynamic-qris-code.js",
    "../components/elearning/payment-success-experience.js",
    "../components/elearning/program-detail.js",
    "../components/elearning/program-enrollment-action.js",
    "../components/elearning/program-progress-status.js",
    "../components/elearning/program-curriculum-accordion.js",
    "../components/elearning/program-card.js",
    "../components/landing-page/public-footer.js",
  ];
  for (const file of files) {
    const source = read(file);
    assert.doesNotMatch(
      source,
      /[←↑→↓]|Arrow(?:Left|Right|Up|Down)|Chevron(?:Left|Right|Up|Down)|&(?:larr|rarr|uarr|darr);/i,
      file
    );
  }
});

test("FloatingCheckoutModal delegates to checkout-shared-ui without radio inputs or ShopeePay", () => {
  const modal = read("../components/elearning/floating-checkout-modal.js");
  const shared = read("../components/elearning/checkout-shared-ui.js");
  assert.doesNotMatch(modal, /type="radio"|ShopeePay/i);
  assert.match(modal, /payment-method/);
  assert.match(modal, /payment-detail/);
  assert.match(modal, /payment-success/);
  assert.match(shared, /Batas Waktu Pembayaran/);
  assert.match(modal, /Lihat Detail Program/);
  assert.match(modal, /Mulai Belajar/);
});

test("Featured reviews use rating DESC, created_at DESC, id DESC LIMIT 2", () => {
  const catalog = read("../lib/programs/catalog-service.js");
  const reviewSvc = read("../lib/programs/review-service.js");
  assert.match(catalog, /ORDER BY r\.rating DESC, r\.created_at DESC, r\.id DESC LIMIT 2/);
  assert.match(reviewSvc, /listPublicProgramReviews/);
  assert.match(reviewSvc, /LIMIT \$\{safeLimit\} OFFSET \$\{offset\}/);
});

test("LandingHeader Program link targets /program and learning-paths uses learning-fields assets", () => {
  const header = read("../components/landing-page/landing-header.js");
  const shelf = read("../components/elearning/category-program-shelf.js");
  const paths = read("../lib/programs/learning-paths.js");
  const programHub = read("../app/(public)/program/page.js");
  const pricingSection = read("../components/elearning/program-pricing-section.js");

  assert.match(header, /href:\s*"\/program",\s*label:\s*"Program"/);
  assert.doesNotMatch(shelf, /Geser Kiri|Geser Kanan/);
  assert.match(shelf, /bk-gradient-scrollbar/);
  assert.match(shelf, /Selengkapnya/);
  assert.match(paths, /\/images\/learning-fields\/web-development\.png/);
  assert.match(paths, /\/images\/learning-fields\/ui-ux-design\.png/);
  assert.match(paths, /\/images\/learning-fields\/data-analytics\.png/);
  assert.match(programHub, /\/images\/BA\/daftar\.png/);
  assert.match(programHub, /\/images\/contoh\/icon-banner-program\.png/);
  assert.match(programHub, /<ProgramPricingSection\s*\/>/);
  assert.match(pricingSection, /Paling Hemat/);
  assert.match(pricingSection, /Mulai Berlangganan/);
  assert.match(pricingSection, /\/api\/subscriptions\/plans/);
  assert.doesNotMatch(programHub, /[←↑→↓]|Arrow(?:Left|Right|Up|Down)|Chevron(?:Left|Right|Up|Down)/i);
});

test("PublicFooter includes PT. BakatKita, 3 social links, and all 10 payment logos", () => {
  const footer = read("../components/landing-page/public-footer.js");
  assert.match(footer, /PT\. BakatKita/);
  assert.match(footer, /Menteng Raya No\.29/);
  assert.match(footer, /YouTube/);
  assert.match(footer, /Instagram/);
  assert.match(footer, /LinkedIn/);
  assert.doesNotMatch(footer, /GitHub/i);
  for (const logo of [
    "bca-logo.png",
    "bni-logo.png",
    "bri-logo.png",
    "mandiri-logo.png",
    "qris-logo.png",
    "dana-logo.png",
    "gopay-logo.jpg",
    "ovo-logo.png",
    "visa-logo.png",
    "mastercard-logo.png",
  ]) {
    assert.match(footer, new RegExp(logo));
  }
});

test("Detail Program Hero handles 3 user states, hides price when enrolled, and uses object-contain", () => {
  const detail = read("../components/elearning/program-detail.js");
  const action = read("../components/elearning/program-enrollment-action.js");

  assert.match(detail, /isHeroEnrolled[\s\S]*?Program Aktif[\s\S]*?\{price\}/);
  assert.match(detail, /object-contain/);
  assert.match(action, /Daftar Sekarang/);
  assert.match(action, /Number\(completedCount\) > 0 \? "Lanjutkan Belajar" : "Mulai Belajar"/);
});

test("Learning Modul, Quiz 75%, protected video stream, and Roadmap resume stay wired", () => {
  const quizService = read("../lib/programs/stage-quiz-service.js");
  const workspace = read("../components/learning/program-lesson-workspace.js");
  const player = read("../components/learning/workspace/lesson-player-section.js");
  const quizSection = read("../components/learning/workspace/stage-quiz-section.js");
  const videoApi = read("../app/api/videos/video1/route.js");
  const roadmap = read("../components/roadmap/program-roadmap-workspace.js");

  assert.match(quizService, /QUIZ_PASSING_SCORE = 75/);
  assert.match(workspace, /\/api\/videos\/video1/);
  assert.match(player, /controlsList="nodownload"/);
  assert.match(player, /Tandai Sudah Selesai/);
  assert.match(player, /Previous/);
  assert.match(player, /Kerjakan Quiz/);
  assert.match(quizSection, /Ulangi Quiz/);
  assert.match(videoApi, /requireUser\(\)/);
  assert.match(roadmap, /resumeTarget/);
  assert.match(roadmap, /Tahapan Belajar/);
  assert.match(roadmap, /Informasi Program/);
  assert.match(roadmap, /Sertifikat Program/);
  assert.match(roadmap, /Lanjut ke Final Project/);
  assert.match(roadmap, /<ProgramImage/);
});

test("LandingHeader shows ProfileAvatarDropdown when logged in and ParticipantShell unifies LandingHeader", () => {
  const header = read("../components/landing-page/landing-header.js");
  const publicLayout = read("../components/landing-page/public-site-layout.js");
  const dropdown = read("../components/auth/profile-avatar-dropdown.js");
  const shell = read("../components/dashboard/participant-shell.js");
  const loginApi = read("../app/api/auth/login/route.js");

  assert.match(publicLayout, /HeaderWithSession/);
  assert.match(header, /ProfileAvatarDropdown/);
  assert.match(dropdown, /Profil/);
  assert.match(dropdown, /Logout/);
  assert.match(dropdown, /\/api\/auth\/demo-logout/);
  assert.match(shell, /LandingHeader/);
  assert.match(shell, /BakatKita-logo\.png/);
  assert.match(loginApi, /sanitizeInternalRedirect\(body\.next, defaultRedirect\)/);
});
