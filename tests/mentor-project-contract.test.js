import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), "utf8");

test("Mentor API routes and layout enforce requireMentor / MENTOR role and read-only rubrics", () => {
  for (const file of [
    "app/api/mentor/overview/route.js",
    "app/api/mentor/reviews/route.js",
    "app/api/mentor/rubrics/route.js",
    "app/api/mentor/learners/route.js",
    "app/api/mentor/profile/route.js",
    "app/api/mentor/discussions/route.js",
  ]) {
    assert.match(read(file), /requireMentor\(\)/, file);
  }
  const layout = read("app/mentor/layout.js");
  assert.match(layout, /auth\.user\.role !== "MENTOR"/);

  const mentorRubricApi = read("app/api/mentor/rubrics/route.js");
  assert.match(mentorRubricApi, /\b403\b/);
});

test("Learner Project Submission API and UI enforce USER role, locked state, and safe file validation", () => {
  const api = read("app/api/submissions/route.js");
  assert.match(api, /requireUser\(\)/);
  assert.match(api, /auth\.user\.role !== "USER"/);

  const svc = read("lib/projects/project-service.js");
  assert.match(svc, /%PDF-/);
  assert.match(svc, /maxFileBytes/);
  assert.match(svc, /allLearningCompleted/);
  assert.match(svc, /Final Project masih terkunci/);

  const page = read("app/(dashboard)/submissions/page.js");
  assert.match(page, /LearnerProjectsView/);
});

test("Dual Certificate system separates COMPLETION and ACHIEVEMENT with 1 shared review", () => {
  const certSvc = read("lib/programs/certificate-service.js");
  assert.match(certSvc, /ensureCertificateDualTypeSchema/);
  assert.match(certSvc, /PROJECT_APPROVAL_REQUIRED/);
  assert.match(certSvc, /status = 'APPROVED'/);
  assert.match(certSvc, /hasExistingReview/);
  assert.match(certSvc, /INSERT INTO program_reviews/);
  assert.match(certSvc, /listAchievementProgramOverview/);

  const certPdf = read("lib/programs/certificate-pdf.js");
  assert.match(certPdf, /sertif\.png/);
  assert.match(certPdf, /Certificate of Achievement/);
  assert.match(certPdf, /Certificate of Completion/);

  const achPage = read("app/(dashboard)/achievements/page.js");
  assert.match(achPage, /LearnerAchievementsView/);
  assert.match(achPage, /listAchievementProgramOverview/);
});

test("MentorShell passes role MENTOR to ProfileAvatarDropdown and includes NotificationBell and Forum Diskusi", () => {
  const shell = read("components/mentor/mentor-shell.js");
  assert.match(shell, /role="MENTOR"/);
  assert.match(shell, /<NotificationBell/);
  assert.match(shell, /\/mentor\/discussions/);
});

test("Learning Module preserves Tandai Sudah Selesai, Previous/Next lock, Ringkasan/Diskusi tabs, and topic accordion", () => {
  const player = read("components/learning/workspace/lesson-player-section.js");
  const sidebar = read("components/learning/workspace/workspace-curriculum-sidebar.js");
  assert.match(player, /Tandai Sudah Selesai/);
  assert.match(player, /Ringkasan Materi/);
  assert.match(player, /LessonDiscussionPanel/);
  assert.match(sidebar, /aria-expanded=\{isExpanded\}/);
});

test("Admin discussion moderation enforces requireAdmin and logs to audit_logs", () => {
  const adminDiscListApi = read("app/api/admin/discussions/route.js");
  assert.match(adminDiscListApi, /requireAdmin\(\)/);

  const adminDiscApi = read("app/api/admin/discussions/[discussionId]/route.js");
  assert.match(adminDiscApi, /requireAdmin\(\)/);
  assert.match(adminDiscApi, /logAdminAudit/);

  const adminDiscPage = read("app/admin/discussions/page.js");
  assert.match(adminDiscPage, /requireAdmin\(\)/);
  assert.match(adminDiscPage, /AdminDiscussionsView/);

  const adminShell = read("components/admin/admin-shell.js");
  assert.match(adminShell, /\/admin\/discussions/);
});

test("Admin manages Final Project & Master Rubrics with non-destructive versioning and snapshot", () => {
  const adminProjApi = read("app/api/admin/programs/[id]/project/route.js");
  assert.match(adminProjApi, /requireAdmin\(\)/);
  assert.match(adminProjApi, /logAdminAudit/);

  const adminProjSvc = read("lib/admin/project-config-service.js");
  assert.match(adminProjSvc, /active_rubric_version/);
  assert.match(adminProjSvc, /is_active = 0/);

  const mentorSvc = read("lib/mentor/mentor-service.js");
  assert.match(mentorSvc, /rubric_snapshot_json/);
  assert.match(mentorSvc, /is_active = 1/);

  const learningView = read("components/admin/admin-learning-view.js");
  assert.match(learningView, /AdminProjectRubricModal/);
});

test("Forgot/Reset Password stores SHA-256 token hash, enforces password strength, and invalidates sessions", () => {
  const resetSvc = read("lib/auth/password-reset-service.js");
  assert.match(resetSvc, /createHash\("sha256"\)/);
  assert.match(resetSvc, /invalidateAllUserSessions/);
  assert.match(resetSvc, /EMAIL_SERVICE_UNAVAILABLE/);
  assert.match(resetSvc, /min\(12/);

  const loginPage = read("app/(public)/login/page.js");
  assert.match(loginPage, /\/forgot-password/);
});

test("Notification system enforces idempotency (event_key) and strict user isolation", () => {
  const notifSvc = read("lib/notifications/notification-service.js");
  assert.match(notifSvc, /uq_notifications_user_event/);
  assert.match(notifSvc, /INSERT IGNORE INTO notifications/);
  assert.match(notifSvc, /WHERE user_id = \?/);

  const notifApi = read("app/api/notifications/route.js");
  assert.match(notifApi, /requireUser\(\)/);
});

test("Legacy /certificates route redirects USER to /achievements without deleting public verify route", () => {
  const legacyCertPage = read("app/(dashboard)/certificates/page.js");
  assert.match(legacyCertPage, /requireUser\(\)/);
  assert.match(legacyCertPage, /redirect\("\/achievements"\)/);

  const publicVerifyPage = read("app/(public)/certificates/verify/[token]/page.js");
  assert.match(publicVerifyPage, /getPublicCertificateVerification/);
});

test("Learning Progress counts pure material completion (100% independent of Final Project) and syncs Roadmap <-> Learning Module", () => {
  const progCore = read("lib/programs/progress-core.js");
  assert.match(progCore, /Math\.round\(\(completedCount \/ totalCount\) \* 100\)/);
  assert.match(progCore, /allLearningCompleted/);
  assert.match(progCore, /canClaimCompletion/);
  assert.match(progCore, /canClaimAchievement/);

  const workspace = read("components/learning/program-lesson-workspace.js");
  const sidebar = read("components/learning/workspace/workspace-curriculum-sidebar.js");
  const progressCard = read("components/learning/workspace/workspace-progress-card.js");
  assert.match(sidebar, /Tahap Akhir · Final Project/);
  assert.match(workspace, /bakat_active_program/);
  assert.match(progressCard, /Lihat Sertifikat Saya/);
  assert.match(sidebar, /Lanjut ke Final Project/);
  assert.match(sidebar, /\/submissions\?program=/);

  const roadmap = read("components/roadmap/program-roadmap-workspace.js");
  assert.match(roadmap, /bakat_active_program/);
  assert.match(roadmap, /\/submissions\?program=/);
  assert.match(roadmap, /Lihat Sertifikat Saya/);

  const detailProgress = read("components/elearning/program-progress-status.js");
  assert.match(detailProgress, /Lihat Sertifikat Saya/);
  assert.match(detailProgress, /\/achievements/);
  assert.match(detailProgress, /\/submissions\?program=/);
  assert.doesNotMatch(detailProgress, /Klaim Sertifikat/);
});

test("Public reviews and homepage testimonials deduplicate by EXISTS on ISSUED certificates", () => {
  for (const file of [
    "lib/programs/review-service.js",
    "lib/home/homepage-service.js",
    "lib/programs/catalog-service.js",
  ]) {
    const src = read(file);
    assert.match(src, /EXISTS\s*\(\s*SELECT 1 FROM certificates cert/i, file);
  }
});
