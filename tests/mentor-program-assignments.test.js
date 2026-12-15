import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function read(relPath) {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

test("Migration SQL enforces BIGINT UNSIGNED, RESTRICT/SET NULL FKs, unique constraint, and idempotent backfill", () => {
  const sql = read("scripts/migrate-mentor-program-assignments.mjs");
  assert.match(sql, /mentor_user_id BIGINT UNSIGNED NOT NULL/);
  assert.match(sql, /program_id BIGINT UNSIGNED NOT NULL/);
  assert.match(sql, /assigned_by BIGINT UNSIGNED NULL/);
  assert.match(sql, /UNIQUE KEY uq_mpa_mentor_program \(mentor_user_id, program_id\)/);
  assert.match(sql, /FOREIGN KEY \(mentor_user_id\) REFERENCES users\(id\) ON DELETE RESTRICT/);
  assert.match(sql, /FOREIGN KEY \(program_id\) REFERENCES programs\(id\) ON DELETE RESTRICT/);
  assert.match(sql, /FOREIGN KEY \(assigned_by\) REFERENCES users\(id\) ON DELETE SET NULL/);
  assert.match(sql, /assigned_at DATETIME NOT NULL/);
  assert.match(sql, /last_activated_at DATETIME NOT NULL/);
  assert.match(sql, /INSERT IGNORE INTO mentor_program_assignments/);
  assert.match(sql, /schema_migrations/);
});

test("assignment-service preserves assigned_at, updates last_activated_at, enforces VERIFIED, and logs atomically", () => {
  const src = read("lib/mentor/assignment-service.js");
  assert.match(src, /last_activated_at = IF\(is_active = 0, UTC_TIMESTAMP\(\), last_activated_at\)/);
  assert.match(src, /mentor\.status === "ACTIVE" && mentor\.verification_status === "VERIFIED"/);
  assert.match(src, /status:\s*409/);
  assert.match(src, /SET is_active = 0/);
  assert.doesNotMatch(src, /DELETE FROM mentor_program_assignments/);
  assert.match(src, /logAdminAuditWithConn\(conn,/);
  assert.match(src, /ADMIN_MENTOR_PROGRAM_ASSIGN/);
});

test("Mentor operational services, attachment download, and discussions enforce active assignment", () => {
  const mentorSvc = read("lib/mentor/mentor-service.js");
  assert.match(mentorSvc, /assertMentorProgramAssigned\(uid, targetSub\.program_id, conn\)/);
  assert.match(mentorSvc, /assertMentorProgramAssigned\(uid, sub\.program_id, conn\)/);
  assert.match(mentorSvc, /mentor_program_assignments mpa/);
  assert.match(mentorSvc, /s\.reviewed_by = \?/);

  const projSvc = read("lib/projects/project-service.js");
  assert.match(projSvc, /isMentorAssignedToProgram\(requesterId, sub\.program_id\)/);

  const discSvc = read("lib/programs/discussion-service.js");
  assert.match(discSvc, /assertMentorProgramAssigned\(userId, Number\(parent\.program_id\)\)/);
  assert.match(discSvc, /assertMentorProgramAssigned\(uid, discRows\[0\]\.program_id, conn\)/);
});

test("importAdminSubmissionToDatabase auto-assigns ONLY ACTIVE + VERIFIED mentor inside same transaction", () => {
  const src = read("lib/program-submissions/submission-service.js");
  assert.match(src, /mentorMeta\.status === "ACTIVE" &&[\s\S]*mentorMeta\.verification_status === "VERIFIED"/);
  assert.match(src, /activateMentorAssignmentWithConn\(conn,/);
  assert.match(src, /autoAssignedMentorSkipped:\s*"MENTOR_NOT_VERIFIED"/);
});

test("AdminMentorsView has Atur Program checklist modal without grading/rubric controls", () => {
  const view = read("components/admin/admin-mentors-view.js");
  assert.match(view, /Atur Program/);
  assert.match(view, /Atur Penugasan Program Mentor/);
  assert.match(view, /\/api\/admin\/mentors\/\$\{.*\$\{?\s*\}?\/assignments|\/api\/admin\/mentors\/\$\{mentorRow\.id\}\/assignments/);
  assert.doesNotMatch(view, /criterion|rubricWeight|passingScore/i);
});
