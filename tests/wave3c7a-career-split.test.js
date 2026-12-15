import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function read(relPath) {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

test("Wave 3C-7A: career-service facade preserves all 15 public exports and acyclic dependency graph", () => {
  const facade = read("lib/admin/career-service.js");
  const workspace = read("lib/admin/career-workspace-service.js");
  const aiDraft = read("lib/admin/career-ai-draft-service.js");

  for (const [name, src] of [
    ["career-service.js", facade],
    ["career-workspace-service.js", workspace],
    ["career-ai-draft-service.js", aiDraft],
  ]) {
    assert.match(src, /^import "server-only";/, `${name} must keep server-only guard`);
  }

  // Acyclic: Level 0 modules must not import facade
  assert.doesNotMatch(workspace, /career-service/);
  assert.doesNotMatch(aiDraft, /career-service/);
  assert.doesNotMatch(workspace, /career-ai-draft-service/);
  assert.doesNotMatch(aiDraft, /career-workspace-service/);

  // Facade re-exports extracted public functions
  assert.match(facade, /export\s*\{\s*getAdminCareerWorkspace\s*\}\s*from\s*"@\/lib\/admin\/career-workspace-service"/);
  for (const fn of ["getCareerAiDraft", "saveCareerAiDraft", "discardCareerAiDraft"]) {
    assert.match(facade, new RegExp(`export\\s*\\{[\\s\\S]*\\b${fn}\\b[\\s\\S]*\\}\\s*from\\s*"@/lib/admin/career-ai-draft-service"`));
  }

  // Core 6 public functions stay exported directly in facade
  for (const fn of [
    "saveCareerPath",
    "updateCareerPathImage",
    "removeCareerPathImage",
    "insertRiasecVersionWithConn",
    "savePathRiasecProfile",
    "applyCareerAiDraft",
  ]) {
    assert.match(facade, new RegExp(`export\\s+async\\s+function\\s+${fn}\\b`), `${fn} must remain exported in facade`);
  }

  // Remaining 5 skill/question public functions remain exported via facade (direct or re-exported)
  for (const fn of [
    "createSkill",
    "upsertPathSkill",
    "removePathSkill",
    "saveDiscoveryQuestion",
    "saveSkillQuestion",
  ]) {
    assert.match(
      facade,
      new RegExp(`(export\\s+async\\s+function\\s+${fn}\\b|export\\s*\\{[\\s\\S]*\\b${fn}\\b[\\s\\S]*\\})`),
      `${fn} must remain exported in facade`
    );
  }
});

test("Wave 3C-7A: AI Draft & applyCareerAiDraft preserve transactions, FOR UPDATE, optimistic lock, and atomic audit", () => {
  const facade = read("lib/admin/career-service.js");
  const aiDraft = read("lib/admin/career-ai-draft-service.js");

  // AI Draft mutations use explicit transactions + FOR UPDATE + logAdminAuditWithConn
  assert.match(aiDraft, /await conn\.beginTransaction\(\)/);
  assert.match(aiDraft, /FROM career_field_ai_drafts WHERE id = \? AND career_path_id = \? FOR UPDATE/);
  assert.match(aiDraft, /WHERE id = \? AND status = 'DRAFT' AND draft_version = \?/);
  assert.match(aiDraft, /logAdminAuditWithConn\(conn,/);
  assert.doesNotMatch(aiDraft, /\blogAdminAudit\s*\(/);

  // applyCareerAiDraft stays intact in facade with safeJsonParse imported from career-ai-draft-service
  assert.match(facade, /import\s*\{\s*safeJsonParse\s*\}\s*from\s*"@\/lib\/admin\/career-ai-draft-service"/);
  assert.match(facade, /export async function applyCareerAiDraft/);
  assert.match(facade, /SELECT \* FROM career_field_ai_drafts WHERE id = \? FOR UPDATE/);
  assert.match(facade, /action:\s*"ADMIN_CAREER_AI_DRAFT_APPLY"/);
});

test("Wave 3C-7A: all 6 production callers remain compatible with career-service facade", () => {
  const callers = [
    ["app/admin/career/page.js", ["getAdminCareerWorkspace"]],
    [
      "app/api/admin/career/route.js",
      [
        "getAdminCareerWorkspace",
        "saveCareerPath",
        "createSkill",
        "upsertPathSkill",
        "removePathSkill",
        "saveDiscoveryQuestion",
        "saveSkillQuestion",
        "savePathRiasecProfile",
      ],
    ],
    ["app/api/admin/career/image/route.js", ["updateCareerPathImage", "removeCareerPathImage"]],
    ["app/api/admin/career/ai/draft/route.js", ["getCareerAiDraft", "saveCareerAiDraft", "discardCareerAiDraft"]],
    ["app/api/admin/career/ai/structure/route.js", ["saveCareerAiDraft"]],
    ["app/api/admin/career/ai/apply/route.js", ["applyCareerAiDraft"]],
  ];

  for (const [file, fns] of callers) {
    const src = read(file);
    assert.match(src, /@\/lib\/admin\/career-service/);
    for (const fn of fns) {
      assert.match(src, new RegExp(`\\b${fn}\\b`), `${file} expects ${fn}`);
    }
  }
});
