import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function read(relPath) {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

test("Wave 3C-7B: all 6 skill & question functions are extracted and exposed via career-service facade", () => {
  const facade = read("lib/admin/career-service.js");
  const questionSvc = read("lib/admin/career-question-service.js");

  assert.match(questionSvc, /^import "server-only";/);
  for (const fn of [
    "createSkill",
    "upsertPathSkill",
    "removePathSkill",
    "saveDiscoveryQuestion",
    "saveSkillQuestion",
    "resolveOrCreateSkillWithConn",
  ]) {
    assert.match(questionSvc, new RegExp(`export\\s+async\\s+function\\s+${fn}\\b`), `${fn} must be exported in career-question-service.js`);
  }

  for (const fn of ["createSkill", "upsertPathSkill", "removePathSkill", "saveDiscoveryQuestion", "saveSkillQuestion"]) {
    assert.match(
      facade,
      new RegExp(`export\\s*\\{[\\s\\S]*\\b${fn}\\b[\\s\\S]*\\}\\s*from\\s*"@/lib/admin/career-question-service"`),
      `${fn} must be re-exported by career-service.js`
    );
  }

  // Remaining 6 public functions stay in facade
  for (const fn of [
    "saveCareerPath",
    "updateCareerPathImage",
    "removeCareerPathImage",
    "insertRiasecVersionWithConn",
    "savePathRiasecProfile",
    "applyCareerAiDraft",
  ]) {
    assert.match(facade, new RegExp(`export\\s+async\\s+function\\s+${fn}\\b`));
  }
});

test("Wave 3C-7B: dependency graph remains strictly acyclic across all 4 career modules", () => {
  const workspace = read("lib/admin/career-workspace-service.js");
  const aiDraft = read("lib/admin/career-ai-draft-service.js");
  const questionSvc = read("lib/admin/career-question-service.js");

  for (const [name, src] of [
    ["career-workspace-service.js", workspace],
    ["career-ai-draft-service.js", aiDraft],
    ["career-question-service.js", questionSvc],
  ]) {
    assert.doesNotMatch(src, /career-service/, `${name} must not import facade`);
  }

  assert.doesNotMatch(questionSvc, /career-workspace-service|career-ai-draft-service/);
  assert.doesNotMatch(aiDraft, /career-question-service|career-workspace-service/);
  assert.doesNotMatch(workspace, /career-question-service|career-ai-draft-service/);
});

test("Wave 3C-7B: career-question-service preserves transactions, atomic audit, and validation rules", () => {
  const questionSvc = read("lib/admin/career-question-service.js");

  assert.match(questionSvc, /await conn\.beginTransaction\(\)/);
  assert.match(questionSvc, /await conn\.commit\(\)/);
  assert.match(questionSvc, /await conn\.rollback\(\)/);
  assert.match(questionSvc, /conn\.release\(\)/);
  assert.match(questionSvc, /logAdminAuditWithConn\(conn,/);
  assert.doesNotMatch(questionSvc, /\blogAdminAudit\s*\(/);

  // Skill question validation rules (4 options A-D, correctIndex 0..3, weight 1..10, difficulty)
  assert.match(questionSvc, /\["beginner", "intermediate", "advanced"\]\.includes\(body\?\.difficulty\)/);
  assert.match(questionSvc, /if \(options\.length !== 4\)/);
  assert.match(questionSvc, /correctIndex < 0 \|\| correctIndex > 3/);
  assert.match(questionSvc, /weight < 1 \|\| weight > 10/);
});

test("Wave 3C-7B: resolveOrCreateSkillWithConn & applyCareerAiDraft share caller transaction connection", () => {
  const facade = read("lib/admin/career-service.js");
  const questionSvc = read("lib/admin/career-question-service.js");

  const helperStart = questionSvc.indexOf("export async function resolveOrCreateSkillWithConn");
  const helperBody = questionSvc.slice(helperStart);
  assert.match(helperBody, /resolveOrCreateSkillWithConn\(conn,\s*rawName\)/);
  assert.doesNotMatch(helperBody, /pool\.getConnection/);
  assert.match(helperBody, /err\?\.code === "ER_DUP_ENTRY"/);

  assert.match(facade, /import\s*\{\s*resolveOrCreateSkillWithConn\s*\}\s*from\s*"@\/lib\/admin\/career-question-service"/);
  assert.match(facade, /skillId = await resolveOrCreateSkillWithConn\(conn, cleanName\);/);
});
