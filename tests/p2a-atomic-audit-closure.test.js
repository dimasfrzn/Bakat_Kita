import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function read(relPath) {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

const ADMIN_SERVICES = [
  "lib/admin/learning-service.js",
  "lib/admin/evaluation-service.js",
  "lib/admin/finance-service.js",
  "lib/admin/career-service.js",
  "lib/admin/project-config-service.js",
  "lib/admin/settings-service.js",
  "lib/admin/users-service.js",
  "lib/program-submissions/submission-service.js",
  "lib/mentor/assignment-service.js",
  "lib/mentor/mentor-service.js",
  "lib/programs/discussion-service.js",
];

test("P2-A Closure: All Admin/Mentor mutation services use logAdminAuditWithConn exclusively (zero post-commit logAdminAudit)", () => {
  for (const file of ADMIN_SERVICES) {
    const src = read(file);
    assert.doesNotMatch(src, /\blogAdminAudit\s*\(/, `${file} must not call post-commit logAdminAudit()`);
    assert.match(src, /\blogAdminAuditWithConn\s*\(/, `${file} must call logAdminAuditWithConn() inside transaction`);
  }
});

test("P2-A Closure: project PUT route no longer logs SUCCESS audit outside service transaction", () => {
  const route = read("app/api/admin/programs/[id]/project/route.js");
  assert.doesNotMatch(route, /status:\s*"SUCCESS"/);
});

test("P2-A Closure: updateCareerPathImage & removeCareerPathImage handle filesystem side-effects with post-commit delete & catch compensation", () => {
  const career = read("lib/admin/career-service.js");
  const updateBlock = career.slice(
    career.indexOf("export async function updateCareerPathImage"),
    career.indexOf("export async function removeCareerPathImage")
  );
  assert.match(updateBlock, /await conn\.commit\(\)/);
  assert.match(updateBlock, /if \(publicUrl !== oldImageUrl\)\s*\{\s*await safeDeleteUploadedImage\(publicUrl\)/);
  assert.ok(
    updateBlock.indexOf("await conn.commit()") < updateBlock.indexOf("if (oldImageUrl && oldImageUrl !== publicUrl)"),
    "Old image must only be deleted after conn.commit()"
  );

  const removeBlock = career.slice(
    career.indexOf("export async function removeCareerPathImage"),
    career.indexOf("export async function insertRiasecVersionWithConn")
  );
  assert.match(removeBlock, /await conn\.commit\(\)/);
  assert.ok(
    removeBlock.indexOf("await conn.commit()") < removeBlock.lastIndexOf("await safeDeleteUploadedImage(oldImageUrl)"),
    "Image file must only be deleted after conn.commit()"
  );
});
