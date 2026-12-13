import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildLoginRedirect, sanitizeInternalRedirect } from "../lib/auth/login-redirect.js";
import { isFreeProgramPrice, isPaidProgramPrice } from "../lib/programs/format-price.js";
import {
  findProgramEnrollment,
  isActiveProgramEnrollmentDuplicate,
  validateProgramEnrollmentPost,
} from "../lib/programs/enrollment-contract.js";

test("only duplicate key from the active Program enrollment constraint is idempotent eligible", () => {
  assert.equal(isActiveProgramEnrollmentDuplicate({
    code: "ER_DUP_ENTRY",
    errno: 1062,
    sqlMessage: "Duplicate entry '7-2' for key 'bakatkita.enrollments.uqg_enrollments_program_active'",
  }), true);
  assert.equal(isActiveProgramEnrollmentDuplicate({
    code: "ER_DUP_ENTRY",
    errno: 1062,
    sqlMessage: "Duplicate entry '7-2' for key 'uq_enrollments_user_class_attempt'",
  }), false);
  assert.equal(isActiveProgramEnrollmentDuplicate({ code: "ER_NO_REFERENCED_ROW_2", errno: 1452 }), false);
  assert.equal(isActiveProgramEnrollmentDuplicate({ code: "ER_DUP_ENTRY", errno: 1062 }), false);
});

test("valid enrollment POST responses require identity and an actual active status when present", () => {
  assert.deepEqual(validateProgramEnrollmentPost({
    success: true,
    existing: false,
    data: { enrollmentId: 31, programId: 9, status: "ACTIVE" },
  }, 9), { enrollmentId: 31, programId: 9 });
  assert.deepEqual(validateProgramEnrollmentPost({
    success: true,
    existing: true,
    data: { enrollmentId: "31", programId: "9" },
  }, 9), { enrollmentId: 31, programId: 9 });
  assert.throws(() => validateProgramEnrollmentPost({ success: true, existing: false, data: { programId: 9 } }, 9));
  assert.throws(() => validateProgramEnrollmentPost({
    success: true,
    existing: false,
    data: { enrollmentId: 31, programId: 9, status: "COMPLETED" },
  }, 9));
});

test("enrollment status is sourced from the GET record and validated", () => {
  assert.deepEqual(findProgramEnrollment([
    { enrollmentId: 31, program: { id: 9 }, status: "ACTIVE" },
  ], 9), { enrollmentId: 31, status: "ACTIVE" });
  assert.equal(findProgramEnrollment([], 9), null);
  assert.throws(() => findProgramEnrollment([{ enrollmentId: 31, program: { id: 9 } }], 9));
  assert.throws(() => findProgramEnrollment([{ enrollmentId: 31, program: { id: 9 }, status: "UNKNOWN" }], 9));
});

test("login redirect keeps internal destinations and rejects open redirects", () => {
  assert.equal(buildLoginRedirect("/program-belajar/demo"), "/login?next=%2Fprogram-belajar%2Fdemo");
  assert.equal(sanitizeInternalRedirect("/program-belajar/demo"), "/program-belajar/demo");
  for (const target of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)"]) {
    assert.equal(sanitizeInternalRedirect(target), "/dashboard");
  }
});

test("Program price gates distinguish free, paid, and unknown prices", () => {
  assert.equal(isFreeProgramPrice(0, "IDR"), true);
  assert.equal(isPaidProgramPrice(100000, "IDR"), true);
  assert.equal(isFreeProgramPrice(null, "IDR"), false);
  assert.equal(isPaidProgramPrice(null, "IDR"), false);
  assert.equal(isPaidProgramPrice(100000, "USD"), false);
});

test("Program enrollment preserves terminal attempts and allocates the next attempt under the user lock", () => {
  const source = readFileSync(new URL("../lib/programs/program-service.js", import.meta.url), "utf8");
  assert.match(source, /SELECT id FROM users[\s\S]*?FOR UPDATE/);
  assert.match(source, /WHERE program_id = \? AND career_path_id = \? AND status = 'PUBLISHED'/);
  assert.match(source, /status = 'PUBLISHED' AND published_at IS NOT NULL/);
  assert.match(source, /COALESCE\(MAX\(attempt_no\), 0\) \+ 1 AS next_attempt_no/);
  assert.doesNotMatch(source, /PROGRAM_COMPLETED|REENROLLMENT_UNAVAILABLE/);
  assert.doesNotMatch(source, /DELETE FROM enrollments|UPDATE enrollments SET status = 'ACTIVE'/);
});
