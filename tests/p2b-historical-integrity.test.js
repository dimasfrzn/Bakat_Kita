import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("P2B-BUG-01: submitLearnerProject snapshots rubric & passingScore and read/eval paths use snapshot", () => {
  const projectService = read("lib/projects/project-service.js");
  const mentorService = read("lib/mentor/mentor-service.js");

  assert.match(projectService, /rubric_version,\s*rubric_snapshot_json/);
  assert.match(projectService, /passingScore:\s*snapshotPassingScore/);
  assert.match(projectService, /const snap = parseJson\(s\.rubric_snapshot_json,\s*null\)/);
  assert.match(mentorService, /const existingSnapshot = parseJson\(sub\.rubric_snapshot_json,\s*null\)/);
  assert.match(mentorService, /const snap = parseJson\(s\.rubric_snapshot_json,\s*null\)/);
});

test("P2B-BUG-02: all certificate read paths prefer certificates.class_title over live programs.title", () => {
  const certService = read("lib/programs/certificate-service.js");
  const evalService = read("lib/admin/evaluation-service.js");
  const usersService = read("lib/admin/users-service.js");

  const matches = certService.match(/COALESCE\(NULLIF\(c\.class_title,\s*''\),\s*p\.title\) AS program_name/g) || [];
  assert.equal(matches.length, 3);
  assert.match(evalService, /COALESCE\(NULLIF\(c\.class_title,\s*''\),\s*p\.title\) AS program_title/);
  assert.match(usersService, /COALESCE\(NULLIF\(c\.class_title,\s*''\),\s*p\.title\) AS program_title/);
});

test("P2B-BUG-03: subscription expiry never archives COMPLETED enrollments and overview includes historical claims", () => {
  const subService = read("lib/subscriptions/subscription-access-service.js");
  const certService = read("lib/programs/certificate-service.js");

  assert.doesNotMatch(subService, /AND e\.status IN \('ACTIVE',\s*'COMPLETED'\)/);
  assert.match(subService, /AND e\.status = 'ACTIVE'/);
  assert.match(certService, /e\.status = 'ARCHIVED'/);
});

test("P2B-BUG-04: quiz attempt snapshot saved transactionally, Admin edits version when attempts exist, no hardcoded 75", () => {
  const progressService = read("lib/programs/progress-service.js");
  const progressQuizService = read("lib/programs/progress-quiz-service.js");
  const stageQuizService = read("lib/programs/stage-quiz-service.js");
  const learningService = read("lib/admin/learning-service.js");

  assert.match(progressQuizService, /passing_score_snapshot,\s*answers_json,\s*evaluation_snapshot_json/);
  assert.match(progressQuizService, /export async function getStageQuizAttemptHistory/);
  assert.match(progressQuizService, /isLegacy:\s*!hasSnapshot/);
  assert.doesNotMatch(progressService, /nilai minimal 75/);
  assert.doesNotMatch(progressQuizService, /nilai minimal 75/);
  assert.match(stageQuizService, /COALESCE\(pqq\.is_active,\s*1\) = 1/);
  assert.match(stageQuizService, /questionCode:\s*qId/);
  assert.match(stageQuizService, /correctOptionKey:\s*correctOption/);
  assert.match(learningService, /ADMIN_QUIZ_QUESTION_VERSION/);
});

test("P2B-BUG-05 & P2B-BUG-06: curriculum preserves COMPLETED enrollments and filters PUBLISHED + is_required consistently", () => {
  const progressCore = read("lib/programs/progress-core.js");
  const progressQueries = read("lib/programs/progress-queries.js");
  const catalogService = read("lib/programs/catalog-service.js");
  const certService = read("lib/programs/certificate-service.js");
  const projectService = read("lib/projects/project-service.js");

  assert.match(progressCore, /const isHistoricallyCompleted =/);
  assert.match(progressQueries, /COALESCE\(pl\.content_status,\s*'PUBLISHED'\) = 'PUBLISHED'/);
  assert.match(catalogService, /COALESCE\(pl\.content_status,\s*'PUBLISHED'\) = 'PUBLISHED'/);
  assert.match(certService, /COALESCE\(pl\.content_status,\s*'PUBLISHED'\) = 'PUBLISHED'/);
  assert.match(projectService, /COALESCE\(pl\.content_status,\s*'PUBLISHED'\) = 'PUBLISHED'/);
  assert.match(projectService, /COALESCE\(pl\.is_required,\s*1\) = 1/);
});

test("P2B-BUG-07: REVOKED certificates disable claim in overview/UI and verify API includes type/project/score", () => {
  const certService = read("lib/programs/certificate-service.js");
  const ui = read("components/dashboard/learner-achievements-view.js");
  const verifyRoute = read("app/api/certificates/verify/[token]/route.js");

  assert.match(certService, /completionRevoked/);
  assert.match(certService, /achievementRevoked/);
  assert.match(ui, /program\.completionRevoked/);
  assert.match(ui, /program\.achievementRevoked/);
  assert.match(verifyRoute, /certificateType:/);
  assert.match(verifyRoute, /projectTitle:/);
  assert.match(verifyRoute, /finalScore:/);
});

test("P2B-BUG-08: CORRECT_NAME creates versioned replacement and blocks REVOKED certificates", () => {
  const evalService = read("lib/admin/evaluation-service.js");

  assert.match(evalService, /if \(current\.status === "REVOKED"\)/);
  assert.match(evalService, /revoke_reason = 'DATA_CORRECTION'/);
  assert.match(evalService, /SET replaced_by_id = \?, replaced_by_version = \?/);
  assert.match(evalService, /INSERT INTO status_history/);
});

test("P2B-BUG-09 & P2B-BUG-10: inactive program/project history preserved and destructive updateMentorProjectRubric removed", () => {
  const projectService = read("lib/projects/project-service.js");
  const progressCore = read("lib/programs/progress-core.js");
  const mentorService = read("lib/mentor/mentor-service.js");

  assert.match(projectService, /EXISTS \(\s*SELECT 1 FROM program_project_submissions s/);
  assert.match(progressCore, /OR EXISTS \(\s*SELECT 1 FROM program_project_submissions s/);
  assert.doesNotMatch(mentorService, /updateMentorProjectRubric/);
  assert.doesNotMatch(mentorService, /DELETE FROM program_project_rubrics/);
});

test("P2B-RESIDUAL: project_title_snapshot saved on submit and preferred over live program_projects.title", () => {
  const projectService = read("lib/projects/project-service.js");
  const mentorService = read("lib/mentor/mentor-service.js");
  const certService = read("lib/programs/certificate-service.js");

  assert.match(projectService, /project_title_snapshot/);
  assert.match(projectService, /projectTitle:\s*sub\.projectTitleSnapshot \|\| row\.project_title/);
  assert.match(mentorService, /COALESCE\(NULLIF\(s\.project_title_snapshot,\s*''\),\s*pp\.title\) AS project_title/);
  assert.match(certService, /COALESCE\(NULLIF\(s\.project_title_snapshot,\s*''\),\s*pp\.title\) AS project_title/);
});
