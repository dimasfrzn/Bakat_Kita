import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Wave 3C-6: submission-service.js preserves all 8 public exports and acyclic 3-layer DAG", () => {
  const helpersSrc = readRepoFile("lib/program-submissions/submission-helpers.js");
  const mentorSrc = readRepoFile("lib/program-submissions/mentor-submission-service.js");
  const facadeSrc = readRepoFile("lib/program-submissions/submission-service.js");

  for (const name of [
    "listMentorSubmissions",
    "getMentorSubmissionDetail",
    "uploadMentorSubmissionWorkbook",
    "submitMentorSubmission",
    "listAdminSubmissions",
    "getAdminSubmissionDetail",
    "reviewAdminSubmission",
    "importAdminSubmissionToDatabase",
  ]) {
    const isDirect = new RegExp(`export\\s+async\\s+function\\s+${name}\\b`).test(facadeSrc);
    const isReExport = new RegExp(`export\\s*\\{[\\s\\S]*\\b${name}\\b[\\s\\S]*\\}`).test(facadeSrc);
    assert.ok(isDirect || isReExport, `Facade missing public export: ${name}`);
  }

  // DAG verification
  assert.doesNotMatch(helpersSrc, /@\/lib\/program-submissions\//);
  assert.match(mentorSrc, /@\/lib\/program-submissions\/submission-helpers/);
  assert.doesNotMatch(mentorSrc, /@\/lib\/program-submissions\/submission-service/);
  assert.match(facadeSrc, /@\/lib\/program-submissions\/submission-helpers/);
  assert.match(facadeSrc, /@\/lib\/program-submissions\/mentor-submission-service/);
});

test("Wave 3C-6: all 4 explicit transactions preserve locking, rollback/release, and atomic audit/assignment", () => {
  const mentorSrc = readRepoFile("lib/program-submissions/mentor-submission-service.js");
  const adminSrc = readRepoFile("lib/program-submissions/submission-service.js");

  // Mentor transactions
  for (const fnName of ["uploadMentorSubmissionWorkbook", "submitMentorSubmission"]) {
    const start = mentorSrc.indexOf(`export async function ${fnName}`);
    const block = mentorSrc.slice(start);
    assert.match(block, /await conn\.beginTransaction\(\)/, `${fnName} missing beginTransaction`);
    assert.match(block, /FOR UPDATE/, `${fnName} missing FOR UPDATE`);
    assert.match(block, /await conn\.commit\(\)/, `${fnName} missing commit`);
    assert.match(block, /await conn\.rollback\(\)/, `${fnName} missing rollback`);
    assert.match(block, /finally\s*\{\s*conn\.release\(\)/, `${fnName} missing conn.release`);
  }

  // Admin transactions + atomic helpers
  const reviewBlock = adminSrc.slice(
    adminSrc.indexOf("export async function reviewAdminSubmission"),
    adminSrc.indexOf("export async function importAdminSubmissionToDatabase")
  );
  assert.match(reviewBlock, /await conn\.beginTransaction\(\)/);
  assert.match(reviewBlock, /FOR UPDATE/);
  assert.match(reviewBlock, /await logAdminAuditWithConn\(conn,/);
  assert.ok(reviewBlock.indexOf("logAdminAuditWithConn(conn,") < reviewBlock.indexOf("await conn.commit()"));
  assert.match(reviewBlock, /finally\s*\{\s*conn\.release\(\)/);

  const importBlock = adminSrc.slice(adminSrc.indexOf("export async function importAdminSubmissionToDatabase"));
  assert.match(importBlock, /await conn\.beginTransaction\(\)/);
  assert.match(importBlock, /FOR UPDATE/);
  assert.match(importBlock, /await activateMentorAssignmentWithConn\(conn,/);
  assert.match(importBlock, /await logAdminAuditWithConn\(conn,/);
  assert.ok(importBlock.indexOf("activateMentorAssignmentWithConn(conn,") < importBlock.indexOf("await conn.commit()"));
  assert.ok(importBlock.indexOf("logAdminAuditWithConn(conn,") < importBlock.indexOf("await conn.commit()"));
  assert.match(importBlock, /finally\s*\{\s*conn\.release\(\)/);
});

test("Wave 3C-6: all 8 production callers remain compatible with @/lib/program-submissions/submission-service", () => {
  const callers = [
    ["app/mentor/program-submissions/page.js", ["listMentorSubmissions"]],
    ["app/api/mentor/program-submissions/route.js", ["listMentorSubmissions", "uploadMentorSubmissionWorkbook"]],
    ["app/api/mentor/program-submissions/[id]/route.js", ["getMentorSubmissionDetail"]],
    ["app/api/mentor/program-submissions/[id]/submit/route.js", ["submitMentorSubmission"]],
    ["app/admin/program-submissions/page.js", ["listAdminSubmissions"]],
    ["app/api/admin/program-submissions/route.js", ["listAdminSubmissions"]],
    ["app/api/admin/program-submissions/[id]/route.js", ["getAdminSubmissionDetail", "reviewAdminSubmission"]],
    ["app/api/admin/program-submissions/[id]/import/route.js", ["importAdminSubmissionToDatabase"]],
  ];

  for (const [file, symbols] of callers) {
    const src = readRepoFile(file);
    assert.ok(src.includes("@/lib/program-submissions/submission-service"), `${file} must import from facade`);
    for (const sym of symbols) {
      assert.match(src, new RegExp(`\\b${sym}\\b`), `${file} missing symbol ${sym}`);
    }
  }
});
