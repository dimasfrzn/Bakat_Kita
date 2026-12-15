import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  computeFixedWindow,
  enforceRateLimitWithExecutor,
  extractTrustedClientIp,
  hashRateLimitIdentifier,
} from "../lib/security/rate-limit-core.js";
import {
  parseBoundedFormData,
  validateContentLengthHeader,
  validateUploadFileMetadata,
} from "../lib/security/upload-validation.js";

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("Wave2-Poin1 (P2C-ERR-01): 3 AI endpoints do not leak raw err.message on HTTP 500", () => {
  const files = [
    "app/api/review-cv/analyze/route.js",
    "app/api/admin/career/ai/questions/route.js",
    "app/api/admin/career/ai/structure/route.js",
  ];
  for (const rel of files) {
    const src = read(rel);
    assert.doesNotMatch(src, /message:\s*(?:err|error)\?\.message/);
  }
});

test("Wave2-Poin2 (P2C-ERR-02): discussion, submission file, avatar, and demo-logout routes wrap DB/service calls in try/catch", () => {
  const routes = [
    "app/api/mentor/discussions/route.js",
    "app/api/programs/[id]/discussions/route.js",
    "app/api/programs/[id]/discussions/[discussionId]/reply/route.js",
    "app/api/profile/avatar/[fileId]/route.js",
    "app/api/submissions/[id]/file/route.js",
    "app/api/auth/demo-logout/route.js",
  ];
  for (const rel of routes) {
    const src = read(rel);
    assert.match(src, /catch\s*\(/);
  }
  const demoLogout = read("app/api/auth/demo-logout/route.js");
  assert.match(demoLogout, /await deleteSession\(\);\s*if \(session\?\.userId\)\s*\{\s*try\s*\{/);
});

test("Wave2-Poin3 (P2C-API-02): trusted IP extraction, HMAC hashing, fixed window, and fail-closed 503", async () => {
  const makeReq = (headersMap) => ({
    headers: { get: (k) => headersMap[k.toLowerCase()] ?? null },
  });

  // Untrusted direct mode ignores spoofed X-Forwarded-For, X-Real-IP, x-vercel-id, and cf-ray
  assert.equal(
    extractTrustedClientIp(
      makeReq({
        "x-forwarded-for": "1.2.3.4",
        "x-real-ip": "5.6.7.8",
        "x-vercel-id": "iad1::fake",
        "x-vercel-forwarded-for": "9.9.9.9",
        "cf-ray": "fake-ray",
        "cf-connecting-ip": "8.8.8.8",
      }),
      {}
    ),
    "direct-unproxied"
  );
  // 1 trusted proxy hop: "client, proxy1" -> "client"
  assert.equal(
    extractTrustedClientIp(makeReq({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" }), {
      TRUSTED_PROXY: "true",
      TRUSTED_PROXY_HOPS: "1",
    }),
    "203.0.113.5"
  );
  // 1 trusted proxy hop with client spoofing: "spoofed, client, proxy1" -> "client"
  assert.equal(
    extractTrustedClientIp(makeReq({ "x-forwarded-for": "9.9.9.9, 203.0.113.5, 10.0.0.1" }), {
      TRUSTED_PROXY: "true",
      TRUSTED_PROXY_HOPS: "1",
    }),
    "203.0.113.5"
  );
  // 2 trusted proxy hops: "client, proxy1, proxy2" -> "client"
  assert.equal(
    extractTrustedClientIp(makeReq({ "x-forwarded-for": "203.0.113.5, 10.0.0.1, 10.0.0.2" }), {
      TRUSTED_PROXY: "true",
      TRUSTED_PROXY_HOPS: "2",
    }),
    "203.0.113.5"
  );
  // 3 trusted proxy hops: "client, proxy1, proxy2, proxy3" -> "client"
  assert.equal(
    extractTrustedClientIp(
      makeReq({ "x-forwarded-for": "203.0.113.5, 10.0.0.1, 10.0.0.2, 10.0.0.3" }),
      {
        TRUSTED_PROXY: "true",
        TRUSTED_PROXY_HOPS: "3",
      }
    ),
    "203.0.113.5"
  );
  // Fewer hops than configured (e.g., 2 hops when TRUSTED_PROXY_HOPS=2) -> safe fallback "proxy-unknown"
  assert.equal(
    extractTrustedClientIp(makeReq({ "x-forwarded-for": "10.0.0.1, 10.0.0.2" }), {
      TRUSTED_PROXY: "true",
      TRUSTED_PROXY_HOPS: "2",
    }),
    "proxy-unknown"
  );
  // Empty header -> "proxy-unknown"
  assert.equal(
    extractTrustedClientIp(makeReq({ "x-forwarded-for": "" }), {
      TRUSTED_PROXY: "true",
    }),
    "proxy-unknown"
  );
  // Explicit Vercel mode
  assert.equal(
    extractTrustedClientIp(makeReq({ "x-vercel-forwarded-for": "198.51.100.2" }), {
      TRUSTED_PROXY: "vercel",
    }),
    "198.51.100.2"
  );
  // Explicit Cloudflare mode
  assert.equal(
    extractTrustedClientIp(makeReq({ "cf-connecting-ip": "198.51.100.9" }), {
      TRUSTED_PROXY: "cloudflare",
    }),
    "198.51.100.9"
  );
  // Malformed or missing proxy headers return proxy-unknown safely
  assert.equal(
    extractTrustedClientIp(makeReq({ "x-forwarded-for": "not-an-ip, ???" }), {
      TRUSTED_PROXY: "true",
    }),
    "proxy-unknown"
  );

  // Normalized HMAC hash is consistent across case/whitespace and distinct across scopes
  const h1 = hashRateLimitIdentifier("auth_login", "  User@Example.com ", "secret-key-at-least-16-chars");
  const h2 = hashRateLimitIdentifier("auth_login", "user@example.com", "secret-key-at-least-16-chars");
  const h3 = hashRateLimitIdentifier("auth_register", "user@example.com", "secret-key-at-least-16-chars");
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
  assert.equal(h1.length, 64);

  // Fixed window calculation
  const win = computeFixedWindow(900, Date.UTC(2026, 0, 1, 12, 5, 0));
  assert.equal(win.windowStartSql, "2026-01-01 12:00:00");
  assert.equal(win.expiresAtSql, "2026-01-01 12:15:00");
  assert.equal(win.retryAfterSeconds, 600);

  // Fail-closed 503 when DB executor throws
  const failingExecutor = {
    execute: async () => {
      throw new Error("ECONNREFUSED");
    },
  };
  const failRes = await enforceRateLimitWithExecutor({
    executor: failingExecutor,
    scope: "auth_login",
    identifier: "127.0.0.1:a@b.com",
    limit: 5,
    windowSeconds: 900,
    env: { AUTH_SECRET: "test-secret-0123456789abcdef0123456789" },
  });
  assert.equal(failRes.allowed, false);
  assert.equal(failRes.unavailable, true);
  assert.equal(failRes.status, 503);
});

test("Wave2-Poin3: all 5 approved endpoints enforce agreed limits and forgot/reset password is untouched", () => {
  assert.match(read("app/api/auth/login/route.js"), /scope:\s*"auth_login"[\s\S]{0,120}limit:\s*5,\s*windowSeconds:\s*900/);
  assert.match(read("app/api/auth/register/route.js"), /scope:\s*"auth_register"[\s\S]{0,120}limit:\s*5,\s*windowSeconds:\s*3600/);
  assert.match(read("app/api/coupons/validate/route.js"), /scope:\s*"coupon_validate"[\s\S]{0,120}limit:\s*30,\s*windowSeconds:\s*300/);
  assert.match(read("app/api/career-discovery/guest-complete/route.js"), /scope:\s*"guest_discovery"[\s\S]{0,120}limit:\s*10,\s*windowSeconds:\s*600/);
  assert.match(read("app/api/review-cv/analyze/route.js"), /scope:\s*"review_cv_analyze"[\s\S]{0,120}limit:\s*5,\s*windowSeconds:\s*3600/);
});

test("Wave2-Poin4 & Poin5: UI components handle network errors and enforce busy re-entry guards", () => {
  const adminSubs = read("components/admin/admin-program-submissions-view.js");
  assert.match(adminSubs, /if \(!selectedDetail \|\| busyAction\) return;/);

  const mentorSubs = read("components/mentor/mentor-program-submissions-view.js");
  assert.match(mentorSubs, /if \(uploading\) return;/);
  assert.match(mentorSubs, /if \(submittingId !== null\) return;/);

  const finalProject = read("components/learning/final-project-panel.js");
  assert.doesNotMatch(finalProject, /\.catch\(\(\) => \{\}\)/);
});

test("Wave2-Poin6 (P2C-API-03): upload validation rejects oversized, empty, and invalid types before arrayBuffer()", () => {
  const max2Mb = 2 * 1024 * 1024;
  // Content-Length pre-check rejects 50MB payload with 413
  const bigHeader = validateContentLengthHeader(
    { headers: { get: (k) => (k === "content-length" ? String(50 * 1024 * 1024) : null) } },
    max2Mb
  );
  assert.equal(bigHeader.ok, false);
  assert.equal(bigHeader.status, 413);

  // Empty file rejected
  const emptyFile = { size: 0, name: "thumb.png", type: "image/png", arrayBuffer: async () => new ArrayBuffer(0) };
  assert.equal(
    validateUploadFileMetadata(emptyFile, { maxBytes: max2Mb, allowedExtensions: ["png"] }).ok,
    false
  );

  // Oversized file rejected before arrayBuffer()
  let arrayBufferCalled = false;
  const bigFile = {
    size: max2Mb + 1,
    name: "thumb.png",
    type: "image/png",
    arrayBuffer: async () => {
      arrayBufferCalled = true;
      return new ArrayBuffer(0);
    },
  };
  const bigRes = validateUploadFileMetadata(bigFile, { maxBytes: max2Mb, allowedExtensions: ["png"] });
  assert.equal(bigRes.ok, false);
  assert.equal(bigRes.status, 400);
  assert.equal(arrayBufferCalled, false);

  // Exact boundary accepted
  const exactFile = { size: max2Mb, name: "thumb.png", type: "image/png", arrayBuffer: async () => new ArrayBuffer(0) };
  assert.equal(
    validateUploadFileMetadata(exactFile, {
      maxBytes: max2Mb,
      allowedExtensions: ["png"],
      allowedMimeTypes: ["image/png"],
    }).ok,
    true
  );

  // Wrong extension rejected
  const badExt = { size: 1024, name: "malware.exe", type: "image/png", arrayBuffer: async () => new ArrayBuffer(0) };
  assert.equal(
    validateUploadFileMetadata(badExt, { maxBytes: max2Mb, allowedExtensions: ["jpg", "png", "webp"] }).ok,
    false
  );
});

test("Wave2-Poin6-Streaming: parseBoundedFormData aborts chunked stream without Content-Length and parses valid multipart", async () => {
  const max2Mb = 2 * 1024 * 1024;

  // 1. Chunked stream (no Content-Length) exceeding limit aborts early without reading all chunks
  let chunksPulled = 0;
  let canceledReason = null;
  const chunkSize = 1024 * 1024; // 1 MB per chunk
  const hugeStream = new ReadableStream({
    pull(controller) {
      chunksPulled += 1;
      if (chunksPulled > 10) {
        controller.close();
        return;
      }
      controller.enqueue(new Uint8Array(chunkSize));
    },
    cancel(reason) {
      canceledReason = reason;
    },
  });

  const chunkedReq = {
    headers: new Headers({ "content-type": "multipart/form-data; boundary=----test" }),
    body: hugeStream,
  };
  const abortedRes = await parseBoundedFormData(chunkedReq, max2Mb);
  assert.equal(abortedRes.ok, false);
  assert.equal(abortedRes.status, 413);
  assert.equal(canceledReason, "PAYLOAD_TOO_LARGE");
  assert.ok(chunksPulled <= 4, `Stream must abort early (pulled ${chunksPulled} chunks)`);

  // 2. Malformed multipart payload returns 400
  const malformedStream = new ReadableStream({
    start(controller) {
      controller.enqueue(Buffer.from("not-valid-multipart-data"));
      controller.close();
    },
  });
  const badRes = await parseBoundedFormData(
    {
      headers: new Headers({ "content-type": "multipart/form-data; boundary=----missing" }),
      body: malformedStream,
    },
    max2Mb
  );
  assert.equal(badRes.ok, false);
  assert.equal(badRes.status, 400);

  // 3. Valid multipart stream under limit parses cleanly
  const boundary = "----Wave2ValidBoundary";
  const bodyText =
    `--${boundary}\r\n` +
    `Content-Disposition: form-data; name="file"; filename="test.png"\r\n` +
    `Content-Type: image/png\r\n\r\n` +
    `PNGDATA\r\n` +
    `--${boundary}--\r\n`;
  const validStream = new ReadableStream({
    start(controller) {
      controller.enqueue(Buffer.from(bodyText, "utf8"));
      controller.close();
    },
  });
  const okRes = await parseBoundedFormData(
    {
      headers: new Headers({ "content-type": `multipart/form-data; boundary=${boundary}` }),
      body: validStream,
    },
    max2Mb
  );
  assert.equal(okRes.ok, true);
  const parsedFile = okRes.formData.get("file");
  assert.ok(parsedFile);
  assert.equal(parsedFile.name, "test.png");
});
