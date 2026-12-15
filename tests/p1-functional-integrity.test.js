import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function read(relPath) {
  return fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
}

test("Kelompok 1: getPublicProgramBySlug selects pl.video_url & pl.description and maps videoUrl & summary", () => {
  const src = read("lib/programs/catalog-service.js");
  assert.match(src, /pl\.video_url\s+AS\s+lesson_video_url/);
  assert.match(src, /pl\.description\s+AS\s+lesson_description/);
  assert.match(src, /summary:\s*row\.lesson_description\s*\|\|\s*null/);
  assert.match(src, /videoUrl:\s*row\.lesson_video_url\s*\|\|\s*null/);
});

test("Kelompok 1: Certificate eligibility checks stage_completed=1, quiz_passed=1, and EXPIRED/ARCHIVED completion history", () => {
  const src = read("lib/programs/certificate-service.js");
  // listClaimableProjectCertificates & listAchievementProgramOverview & claimProgramCertificate
  const quizChecks = src.match(/psp\.stage_completed = 1[\s\S]*?psp\.quiz_passed = 1/g) || [];
  assert.ok(quizChecks.length >= 3, "Expected stage_completed=1 & quiz_passed=1 checks across all 3 certificate functions");

  // EXPIRED / ARCHIVED historical completion check in claimProgramCertificate
  assert.match(src, /syncUserSubscriptionAccess\(userId\)/);
  assert.match(src, /if \(!\["ACTIVE", "COMPLETED"\]\.includes\(enrollment\.status\)\)/);
  assert.match(src, /completedWithinAccess/);
});

test("Kelompok 2: submitMentorEvaluation locks FOR UPDATE, blocks APPROVED/REVISION_NEEDED, and uses concurrency-safe UPDATE", () => {
  const src = read("lib/mentor/mentor-service.js");
  assert.match(src, /FROM program_project_submissions s[\s\S]*FOR UPDATE/);
  assert.match(src, /if \(sub\.status === "APPROVED"\)/);
  assert.match(src, /if \(sub\.status === "REVISION_NEEDED"\)/);
  assert.match(src, /WHERE id = \? AND status IN \('SUBMITTED', 'IN_REVIEW'\)/);
  assert.match(src, /Number\(updRes\?\.affectedRows \|\| 0\) !== 1/);

  // Learner resubmission creates a new SUBMITTED attempt row
  const projSrc = read("lib/projects/project-service.js");
  assert.match(projSrc, /INSERT INTO program_project_submissions[\s\S]*'SUBMITTED'/);
});

test("Kelompok 3A: AI Modal uses stable getSkillKey across rename, dropdown, generate, edit, and delete", () => {
  const modal = read("components/admin/admin-career-ai-modal.js");
  assert.match(modal, /function getSkillKey\(sk\)/);
  assert.match(modal, /function ensureSkillKeys\(list\)/);
  assert.match(modal, /const qKey = getSkillKey\(sk\);/);
  assert.match(modal, /\[qKey\]:\s*\[\.\.\.\(prev\[qKey\] \|\| \[\]\)/);
  assert.doesNotMatch(modal, /questionsDraft\[sk\.name\]/);
});

test("Kelompok 3B & 3C: AI Apply enforces stale reference check and FK-safe path_skills synchronization", () => {
  const modal = read("components/admin/admin-career-ai-modal.js");
  assert.match(modal, /disabled=\{busy \|\| loading \|\| skillsDraft\.length === 0 \|\| \(isStale && !staleAck\)\}/);
  assert.match(modal, /acknowledgeStale:\s*staleAck/);

  const route = read("app/api/admin/career/ai/apply/route.js");
  assert.match(route, /acknowledgeStale:\s*Boolean\(body\?\.acknowledgeStale\)/);

  const svc = read("lib/admin/career-service.js");
  assert.match(svc, /code:\s*"STALE_REFERENCE"/);
  assert.match(svc, /skill_assessment_question_snapshots/);
  assert.match(svc, /skill_assessment_results/);
  assert.match(svc, /skill_prerequisites/);
  assert.match(svc, /DELETE FROM path_skills WHERE career_path_id = \? AND skill_id = \?/);
  assert.match(svc, /WHERE id = \? AND status = 'DRAFT' AND draft_version = \?/);
});
