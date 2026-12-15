import test from "node:test";
import assert from "node:assert/strict";
import { validateCertificateClaimInput } from "../lib/programs/certificate-contract.js";
import { createCertificatePdf } from "../lib/programs/certificate-pdf.js";

test("certificate claim input trims but preserves a valid recipient and review", () => {
  assert.deepEqual(validateCertificateClaimInput({
    recipientName: "  Siti Rahma  ", rating: 5, comment: "  Materinya sangat membantu.  ",
  }), { ok: true, value: { certificateType: "COMPLETION", recipientName: "Siti Rahma", rating: 5, comment: "Materinya sangat membantu." } });
});

test("claim input rejects unsupported, invalid, or whitespace-only values", () => {
  for (const input of [
    { recipientName: " ", rating: 5, comment: "komentar cukup panjang" },
    { recipientName: "Ayu", rating: 0, comment: "komentar cukup panjang" },
    { recipientName: "Ayu", rating: 2.5, comment: "komentar cukup panjang" },
    { recipientName: "Ayu", rating: 4, comment: "         " },
    { recipientName: "Ayu", rating: 4, comment: "\t\n\r" },
    { recipientName: "Ayu", rating: 4, comment: "pendek" },
    { recipientName: "A".repeat(121), rating: 4, comment: "komentar yang cukup panjang" },
    { recipientName: "Ayu", rating: 4, comment: "x".repeat(1001) },
    { recipientName: "Ayu", rating: 4, comment: "komentar cukup panjang", userId: 99 },
  ]) assert.equal(validateCertificateClaimInput(input).ok, false);
});

test("certificate generator emits a real PDF byte stream from trusted details", () => {
  const pdf = createCertificatePdf({
    recipientName: "Siti Rahma",
    programName: "HTML & CSS Fundamentals",
    certificateNumber: "BK-2026-0001",
    issuedAt: "2026-12-02T00:00:00.000Z",
  });
  const text = pdf.toString("latin1");
  assert.equal(text.startsWith("%PDF-1.4"), true);
  assert.match(text, /\/Type \/Page/);
  assert.match(text, /xref\n/);
  assert.match(text, /%%EOF/);
  const unicodePdf = createCertificatePdf({ recipientName: "東京", programName: "Program", certificateNumber: "A1", issuedAt: "2026-12-02" });
  assert.equal(unicodePdf.toString("latin1").startsWith("%PDF-1.4"), true);
});
