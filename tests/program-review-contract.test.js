import test from "node:test";
import assert from "node:assert/strict";
import { validateProgramReviewInput } from "../lib/programs/review-contract.js";

test("program review input accepts a whole-number rating and trimmed comment", () => {
  assert.deepEqual(validateProgramReviewInput({ rating: 4, comment: "  Pembelajaran tersusun jelas.  " }), {
    ok: true,
    value: { rating: 4, comment: "Pembelajaran tersusun jelas." },
  });
});

test("program review input rejects invalid rating, short text, whitespace, and extra fields", () => {
  for (const value of [
    { rating: 0, comment: "Komentar yang cukup" },
    { rating: 6, comment: "Komentar yang cukup" },
    { rating: 2.5, comment: "Komentar yang cukup" },
    { rating: 3, comment: "pendek" },
    { rating: 3, comment: "           " },
    { rating: 3, comment: "\t\n\r" },
    { rating: 3, comment: "x".repeat(1001) },
    { rating: 3, comment: "Komentar yang cukup", programId: 4 },
  ]) assert.equal(validateProgramReviewInput(value).ok, false);
});
