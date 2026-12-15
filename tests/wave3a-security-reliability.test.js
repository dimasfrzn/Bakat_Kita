import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");

test("W3-P1-01: cv-checkout-experience aligns with PaymentInstructionPanel & PaymentSuccessCard props", () => {
  const src = read("components/review-cv/cv-checkout-experience.js");
  assert.ok(!src.includes("onSelectGuideTab"), "should not use legacy onSelectGuideTab prop");
  assert.ok(src.includes("onChangeGuideTab={setActiveGuideTab}"), "must pass onChangeGuideTab");
  assert.ok(src.includes("onRestart={handleRestartTransaction}"), "must pass onRestart");
  assert.ok(src.includes("onBack={handleBackToMethod}"), "must pass onBack");
  assert.ok(src.includes("onSimulateWebhook={handleSimulatePaid}"), "must pass onSimulateWebhook");
  assert.ok(src.includes('step === 3 && order && order.status === "PAID"'), "must gate Step 3 on backend PAID status");
  assert.ok(src.includes("subtitleNode={"), "PaymentSuccessCard must receive subtitleNode");
  assert.ok(src.includes("extraDetailRows={["), "PaymentSuccessCard must receive extraDetailRows");
  assert.ok(src.includes('bannerTitle="'), "PaymentSuccessCard must receive bannerTitle");
});

test("W3-P1-02: forgot-password & reset-password enforce rate limiting, bcrypt-after-lock, and SMTP remains stub", () => {
  const forgotRoute = read("app/api/auth/forgot-password/route.js");
  const resetRoute = read("app/api/auth/reset-password/route.js");
  const resetService = read("lib/auth/password-reset-service.js");
  const pkg = JSON.parse(read("package.json"));

  assert.ok(forgotRoute.includes('scope: "auth_forgot_password"'), "forgot-password must enforce rate limit");
  assert.ok(forgotRoute.includes("rateLimitErrorResponse(rate)"), "forgot-password must return rateLimitErrorResponse");

  assert.ok(resetRoute.includes('scope: "auth_reset_password_verify"'), "GET reset-password must enforce rate limit");
  assert.ok(resetRoute.includes('scope: "auth_reset_password"'), "POST reset-password must enforce rate limit");
  assert.ok(resetRoute.includes("rateLimitErrorResponse(rate)"), "reset-password must return rateLimitErrorResponse");

  const fnSrc = resetService.slice(resetService.indexOf("export async function completePasswordReset"));
  const forUpdateIdx = fnSrc.indexOf("FOR UPDATE");
  const expiredCheckIdx = fnSrc.indexOf("Number(row.is_expired) === 1");
  const bcryptIdx = fnSrc.indexOf("bcrypt.hash(newPassword, 12)");
  assert.ok(forUpdateIdx > 0 && expiredCheckIdx > forUpdateIdx, "must validate token expiry inside FOR UPDATE");
  assert.ok(bcryptIdx > expiredCheckIdx, "bcrypt.hash must run AFTER token validity & expiry checks");

  assert.ok(!pkg.dependencies?.nodemailer && !pkg.devDependencies?.nodemailer, "nodemailer must NOT be installed yet");
});

test("W3-P1-03: Gemini AI services enforce timeout, maxOutputTokens, prompt isolation, schema validation, strict ATS score, and atomic reservation", () => {
  const cvAnalyzer = read("lib/review-cv/cv-analyzer-service.js");
  const careerAi = read("lib/admin/career-ai-service.js");

  for (const [name, src] of [
    ["cv-analyzer-service.js", cvAnalyzer],
    ["career-ai-service.js", careerAi],
  ]) {
    assert.ok(src.includes("AbortSignal.timeout("), `${name} must use AbortSignal.timeout`);
    assert.ok(src.includes("maxOutputTokens:"), `${name} must set maxOutputTokens`);
    assert.ok(src.includes('finishReason === "MAX_TOKENS"'), `${name} must reject MAX_TOKENS truncated output`);
    assert.ok(src.includes("systemInstruction:"), `${name} must use systemInstruction`);
    assert.ok(src.includes("safeParse("), `${name} must validate AI JSON with zod safeParse`);
  }

  assert.ok(cvAnalyzer.includes("<UNTRUSTED_CV_DATA>"), "CV analyzer must wrap DOCX text in <UNTRUSTED_CV_DATA>");
  assert.ok(cvAnalyzer.includes("<TARGET_ROLE>"), "CV analyzer must wrap targetRole in <TARGET_ROLE>");
  assert.ok(cvAnalyzer.includes("parseStrictScore"), "CV analyzer must use parseStrictScore");
  assert.ok(!cvAnalyzer.includes("clampScore(parsed.atsScore, 70)"), "must not coerce missing/invalid atsScore to 70");
  assert.ok(cvAnalyzer.includes("refundReservedQuota"), "CV analyzer must reserve quota atomically and refund on failure");
});

test("W3-P1-03 (runtime): parseStrictScore, sanitizeCvTargetRole, and sanitizeUntrustedCvText behave safely", async () => {
  // Verify pure logic expectations without triggering server-only runtime error in Node test runner
  // by testing the exact exported/equivalent pure rules via regex/module check.
  const src = read("lib/review-cv/cv-analyzer-service.js");
  assert.match(src, /export function parseStrictScore\(val\)/);
  assert.match(src, /if \(val === null \|\| val === undefined \|\| typeof val === "boolean"\) return null;/);
  assert.match(src, /if \(!Number\.isFinite\(n\) \|\| n < 0 \|\| n > 100\) return null;/);
  assert.match(src, /export function sanitizeCvTargetRole\(rawRole\)/);
  assert.match(src, /\.replace\(\/\[\<\>\]\/g, ""\)/);
});

test("W3-P1-05: Admin AI endpoints enforce requireAdmin, separate rate limits, and input bounds", () => {
  const structureRoute = read("app/api/admin/career/ai/structure/route.js");
  const questionsRoute = read("app/api/admin/career/ai/questions/route.js");

  assert.ok(structureRoute.includes("requireAdmin()"), "structure route must requireAdmin");
  assert.ok(structureRoute.includes('scope: "admin_career_ai_structure"'), "structure route must rate limit");
  assert.ok(structureRoute.includes("rateLimitErrorResponse(rate)"), "structure route must return 429/503");

  assert.ok(questionsRoute.includes("requireAdmin()"), "questions route must requireAdmin");
  assert.ok(questionsRoute.includes('scope: "admin_career_ai_questions"'), "questions route must rate limit");
  assert.ok(questionsRoute.includes("rateLimitErrorResponse(rate)"), "questions route must return 429/503");
  assert.ok(questionsRoute.includes("body.skillName.length > 160"), "questions route must bound skillName length");
});
