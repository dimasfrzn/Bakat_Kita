import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");

test("Admin Fase 3 API routes enforce requireAdmin", () => {
  for (const file of [
    "app/api/admin/learning/route.js",
    "app/api/admin/learning/[id]/route.js",
    "app/api/admin/career/route.js",
    "app/api/admin/programs/[id]/content/route.js",
  ]) {
    assert.match(read(file), /requireAdmin\(\)/, file);
  }
});

test("Program content endpoint targets programs JSON columns instead of missing program_content table", () => {
  const src = read("app/api/admin/programs/[id]/content/route.js");
  assert.doesNotMatch(src, /program_content/);
  assert.match(src, /UPDATE programs/);
  assert.match(src, /ADMIN_PROGRAM_CONTENT_UPDATE/);
});

test("Learning service protects quiz attempt history and logs mutations", () => {
  const svc = read("lib/admin/learning-service.js");
  assert.match(svc, /^import "server-only";/);
  assert.match(svc, /program_stage_quiz_attempts/);
  assert.match(svc, /status:\s*409/);
  assert.match(svc, /logAdminAudit/);
});

test("Career service manages career_paths, path_skills, discovery_questions, and skill_questions", () => {
  const svc = read("lib/admin/career-service.js");
  const questionSvc = read("lib/admin/career-question-service.js");
  const workspaceSvc = read("lib/admin/career-workspace-service.js");

  for (const [name, src] of [
    ["career-service.js", svc],
    ["career-question-service.js", questionSvc],
    ["career-workspace-service.js", workspaceSvc],
  ]) {
    assert.match(src, /^import "server-only";/, `${name} must guard with server-only`);
  }

  for (const table of ["career_paths", "path_skills", "skill_questions"]) {
    assert.ok(svc.includes(table), `career-service.js: ${table}`);
  }
  for (const table of ["path_skills", "discovery_questions", "skill_questions"]) {
    assert.ok(questionSvc.includes(table), `career-question-service.js: ${table}`);
  }
  for (const table of ["career_paths", "path_skills", "discovery_questions", "skill_questions"]) {
    assert.ok(workspaceSvc.includes(table), `career-workspace-service.js: ${table}`);
  }

  assert.match(svc, /logAdminAuditWithConn/);
  assert.match(questionSvc, /logAdminAuditWithConn/);
  for (const fn of ["createSkill", "upsertPathSkill", "removePathSkill", "saveDiscoveryQuestion", "saveSkillQuestion"]) {
    assert.match(svc, new RegExp(`\\b${fn}\\b`), `facade must expose ${fn}`);
  }
});

test("AdminShell exposes active Fase 3 routes /admin/learning and /admin/career", () => {
  const shell = read("components/admin/admin-shell.js");
  assert.match(shell, /href:\s*"\/admin\/learning"/);
  assert.match(shell, /href:\s*"\/admin\/career"/);
});
