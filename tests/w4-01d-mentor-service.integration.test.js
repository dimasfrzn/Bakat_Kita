import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { bootServiceRuntime, createCleanupRegistry, uniqueTag } from "./helpers/service-runtime.js";

// W4-01D — Mentor Service runtime integration tests (real service, isolated bakat_kita_test DB).

let rt;
let pool;
let cleanup;
let svc;
let tag;
const fx = {};

async function createUser(role, label) {
  const email = `w4m-${tag}-${label}@example.invalid`;
  const [res] = await pool.execute(
    `INSERT INTO users (email, role, status, password_hash, created_at, updated_at)
     VALUES (?, ?, 'ACTIVE', 'test-hash', NOW(), NOW())`,
    [email, role]
  );
  const id = Number(res.insertId);
  cleanup.add(`users:${label}`, `DELETE FROM users WHERE id = ?`, [id]);
  cleanup.add(`notifications:${label}`, `DELETE FROM notifications WHERE user_id = ?`, [id]);
  cleanup.add(`audit_logs:${label}`, `DELETE FROM audit_logs WHERE actor_id = ?`, [id]);
  return id;
}

async function createMentor(label, verification) {
  const id = await createUser("MENTOR", label);
  await pool.execute(
    `INSERT INTO mentor_profiles (user_id, verification_status, created_at, updated_at)
     VALUES (?, ?, NOW(), NOW())`,
    [id, verification]
  );
  cleanup.add(`mentor_profiles:${label}`, `DELETE FROM mentor_profiles WHERE user_id = ?`, [id]);
  return id;
}

async function assign(mentorId, programId) {
  await pool.execute(
    `INSERT INTO mentor_program_assignments (mentor_user_id, program_id, is_active) VALUES (?, ?, 1)`,
    [mentorId, programId]
  );
  cleanup.add(
    `assignment:${mentorId}:${programId}`,
    `DELETE FROM mentor_program_assignments WHERE mentor_user_id = ? AND program_id = ?`,
    [mentorId, programId]
  );
}

async function createProgramWithProject(label, { weights = [60, 40], passing = 75 } = {}) {
  const slug = `w4m-${tag}-${label}`;
  const [pRes] = await pool.execute(
    `INSERT INTO programs (slug, title, description, category, category_label, price_idr, currency, is_active)
     VALUES (?, ?, 'W4 synthetic program', 'WEB_DEV', 'Web Development', 100000, 'IDR', 0)`,
    [slug, `W4 Program ${label}`]
  );
  const programId = Number(pRes.insertId);
  cleanup.add(`programs:${label}`, `DELETE FROM programs WHERE id = ?`, [programId]);

  const [prRes] = await pool.execute(
    `INSERT INTO program_projects (program_id, title, brief, submission_rules, passing_score, is_active)
     VALUES (?, ?, 'Synthetic brief', 'rules', ?, 1)`,
    [programId, `W4 Project ${label}`, passing]
  );
  const projectId = Number(prRes.insertId);
  cleanup.add(`program_projects:${label}`, `DELETE FROM program_projects WHERE id = ?`, [projectId]);

  const rubricIds = [];
  for (let i = 0; i < weights.length; i += 1) {
    const [rRes] = await pool.execute(
      `INSERT INTO program_project_rubrics (project_id, name, description, weight_percent, position)
       VALUES (?, ?, 'desc', ?, ?)`,
      [projectId, `Kriteria ${i + 1}`, weights[i], i + 1]
    );
    rubricIds.push(Number(rRes.insertId));
  }
  return { programId, projectId, rubricIds };
}

let attemptSeq = 0;

async function createSubmission({ projectId, programId, learnerId, status = "SUBMITTED", snapshot = null }) {
  // (user_id, project_id, attempt_no) is unique: always take a fresh attempt number.
  attemptSeq += 1;
  const attemptNo = attemptSeq;
  const [res] = await pool.execute(
    `INSERT INTO program_project_submissions
       (project_id, program_id, user_id, attempt_no, link_url, status, rubric_snapshot_json)
     VALUES (?, ?, ?, ?, 'https://example.invalid/work', ?, ${snapshot ? "CAST(? AS JSON)" : "NULL"})`,
    snapshot
      ? [projectId, programId, learnerId, attemptNo, status, JSON.stringify(snapshot)]
      : [projectId, programId, learnerId, attemptNo, status]
  );
  const id = Number(res.insertId);
  cleanup.add(`submission:${id}`, `DELETE FROM program_project_submissions WHERE id = ?`, [id]);
  return id;
}

async function getSubmission(id) {
  const [rows] = await pool.execute(`SELECT * FROM program_project_submissions WHERE id = ?`, [id]);
  return rows[0];
}

async function auditCount(action, targetId) {
  const [rows] = await pool.execute(
    `SELECT COUNT(*) AS cnt FROM audit_logs WHERE action = ? AND target_id = ?`,
    [action, targetId]
  );
  return Number(rows[0].cnt);
}

before(async () => {
  rt = await bootServiceRuntime();
  pool = rt.pool;
  cleanup = createCleanupRegistry(pool);
  tag = uniqueTag();
  svc = await rt.loadService("@/lib/mentor/mentor-service");
  // Lazy DDL required by the service itself (idempotent): program_projects/rubrics/submissions.
  const schema = await rt.loadService("@/lib/projects/project-schema");
  await schema.ensureProjectTables();
  await rt.verifyTarget();

  fx.learner = await createUser("USER", "learner");
  fx.learner2 = await createUser("USER", "learner2");
  fx.mentorA = await createMentor("mentorA", "VERIFIED");
  fx.mentorB = await createMentor("mentorB", "VERIFIED"); // assigned too (concurrency peer)
  fx.mentorOut = await createMentor("mentorOut", "VERIFIED"); // verified, NOT assigned
  fx.mentorPending = await createMentor("mentorPending", "PENDING");
  fx.p1 = await createProgramWithProject("p1");
  fx.p2 = await createProgramWithProject("p2");
  await assign(fx.mentorA, fx.p1.programId);
  await assign(fx.mentorB, fx.p1.programId);
  await assign(fx.mentorPending, fx.p1.programId);
});

after(async () => {
  let cleanupError = null;
  try {
    await cleanup.run();
    const [users] = await pool.execute(`SELECT COUNT(*) AS cnt FROM users WHERE email LIKE ?`, [`w4m-${tag}-%`]);
    const [progs] = await pool.execute(`SELECT COUNT(*) AS cnt FROM programs WHERE slug LIKE ?`, [`w4m-${tag}-%`]);
    assert.equal(Number(users[0].cnt), 0, "synthetic users must be removed");
    assert.equal(Number(progs[0].cnt), 0, "synthetic programs must be removed");
  } catch (err) {
    cleanupError = err;
  } finally {
    await rt.close();
  }
  if (cleanupError) throw cleanupError;
});

test("W4-01D target DB is bakat_kita_test", async () => {
  assert.equal(await rt.verifyTarget(), "bakat_kita_test");
});

test("W4-01D claim rejects invalid ids and unverified mentors", async () => {
  const bad = await svc.claimMentorReview({ mentorId: fx.mentorA, submissionId: "abc" });
  assert.equal(bad.ok, false);
  assert.equal(bad.status, 400);

  const subId = await createSubmission({ ...fx.p1, learnerId: fx.learner });
  const pending = await svc.claimMentorReview({ mentorId: fx.mentorPending, submissionId: subId });
  assert.equal(pending.ok, false);
  assert.equal(pending.status, 403, "PENDING mentor must be rejected even when assigned");
  assert.equal((await getSubmission(subId)).status, "SUBMITTED");

  const missing = await svc.claimMentorReview({ mentorId: fx.mentorA, submissionId: 999999999 });
  assert.equal(missing.status, 404);
});

test("W4-01D claim is denied for a verified mentor without assignment and leaves data untouched", async () => {
  const subId = await createSubmission({ ...fx.p1, learnerId: fx.learner });
  const res = await svc.claimMentorReview({ mentorId: fx.mentorOut, submissionId: subId });
  assert.equal(res.ok, false);
  assert.equal(res.status, 403);
  const row = await getSubmission(subId);
  assert.equal(row.status, "SUBMITTED");
  assert.equal(row.assigned_mentor_id, null);
  assert.equal(await auditCount("MENTOR_REVIEW_CLAIM", subId), 0);

  // Assignment is per-program: mentorA is assigned to p1 only, never to p2.
  const p2Sub = await createSubmission({ ...fx.p2, learnerId: fx.learner });
  const cross = await svc.claimMentorReview({ mentorId: fx.mentorA, submissionId: p2Sub });
  assert.equal(cross.status, 403);
  assert.equal((await getSubmission(p2Sub)).status, "SUBMITTED");
});

test("W4-01D assigned mentor claim persists IN_REVIEW with atomic audit log and is idempotent for the owner", async () => {
  const subId = await createSubmission({ ...fx.p1, learnerId: fx.learner });
  const res = await svc.claimMentorReview({ mentorId: fx.mentorA, submissionId: subId });
  assert.deepEqual({ ok: res.ok, status: res.status }, { ok: true, status: 200 });

  const row = await getSubmission(subId);
  assert.equal(row.status, "IN_REVIEW");
  assert.equal(Number(row.assigned_mentor_id), fx.mentorA);
  assert.ok(row.assigned_at);
  assert.equal(await auditCount("MENTOR_REVIEW_CLAIM", subId), 1);

  const again = await svc.claimMentorReview({ mentorId: fx.mentorA, submissionId: subId });
  assert.equal(again.ok, true, "owner re-claim is idempotent");
  assert.equal(await auditCount("MENTOR_REVIEW_CLAIM", subId), 1, "no duplicate audit on idempotent re-claim");

  const other = await svc.claimMentorReview({ mentorId: fx.mentorB, submissionId: subId });
  assert.equal(other.ok, false);
  assert.equal(other.status, 409);
  assert.equal(Number((await getSubmission(subId)).assigned_mentor_id), fx.mentorA);
});

test("W4-01D concurrent claim by two assigned mentors yields exactly one winner", async () => {
  const subId = await createSubmission({ ...fx.p1, learnerId: fx.learner2 });
  const results = await Promise.all([
    svc.claimMentorReview({ mentorId: fx.mentorA, submissionId: subId }),
    svc.claimMentorReview({ mentorId: fx.mentorB, submissionId: subId }),
  ]);
  const winners = results.filter((r) => r.ok);
  const losers = results.filter((r) => !r.ok);
  assert.equal(winners.length, 1, "exactly one claim may succeed");
  assert.equal(losers.length, 1);
  assert.equal(losers[0].status, 409);

  const row = await getSubmission(subId);
  assert.equal(row.status, "IN_REVIEW");
  assert.ok([fx.mentorA, fx.mentorB].includes(Number(row.assigned_mentor_id)));
  assert.equal(await auditCount("MENTOR_REVIEW_CLAIM", subId), 1, "only the winner writes an audit row");
});

test("W4-01D review queue only exposes submissions of assigned programs", async () => {
  const inScope = await createSubmission({ ...fx.p1, learnerId: fx.learner, attemptNo: 2 });
  const outOfScope = await createSubmission({ ...fx.p2, learnerId: fx.learner, attemptNo: 2 });

  const queueA = await svc.listMentorReviewQueue({ mentorId: fx.mentorA, tab: "pool" });
  const idsA = queueA.map((s) => s.id);
  assert.ok(idsA.includes(inScope), "assigned program submission visible");
  assert.ok(!idsA.includes(outOfScope), "unassigned program submission hidden");

  const queueOut = await svc.listMentorReviewQueue({ mentorId: fx.mentorOut, tab: "pool" });
  assert.ok(!queueOut.map((s) => s.id).includes(inScope), "unassigned mentor sees nothing from p1");
});

test("W4-01D evaluation validates input and keeps the submission untouched on failure", async () => {
  const subId = await createSubmission({ ...fx.p1, learnerId: fx.learner, attemptNo: 3 });
  await svc.claimMentorReview({ mentorId: fx.mentorA, submissionId: subId });
  const [r1, r2] = fx.p1.rubricIds;
  const goodScores = { [r1]: 80, [r2]: 90 };

  const shortFeedback = await svc.submitMentorEvaluation({
    mentorId: fx.mentorA, submissionId: subId, scores: goodScores, feedback: "pendek", decision: "APPROVED",
  });
  assert.equal(shortFeedback.status, 400);

  const missingScore = await svc.submitMentorEvaluation({
    mentorId: fx.mentorA, submissionId: subId, scores: { [r1]: 80 }, feedback: "Feedback yang cukup panjang.", decision: "APPROVED",
  });
  assert.equal(missingScore.status, 400);

  const outOfRange = await svc.submitMentorEvaluation({
    mentorId: fx.mentorA, submissionId: subId, scores: { [r1]: 101, [r2]: 90 }, feedback: "Feedback yang cukup panjang.", decision: "APPROVED",
  });
  assert.equal(outOfRange.status, 400);

  const outsider = await svc.submitMentorEvaluation({
    mentorId: fx.mentorOut, submissionId: subId, scores: goodScores, feedback: "Feedback yang cukup panjang.", decision: "APPROVED",
  });
  assert.equal(outsider.status, 403, "unassigned mentor cannot evaluate");

  const peer = await svc.submitMentorEvaluation({
    mentorId: fx.mentorB, submissionId: subId, scores: goodScores, feedback: "Feedback yang cukup panjang.", decision: "APPROVED",
  });
  assert.equal(peer.status, 403, "assigned peer cannot evaluate a submission locked by another mentor");

  const lowButApproved = await svc.submitMentorEvaluation({
    mentorId: fx.mentorA, submissionId: subId, scores: { [r1]: 50, [r2]: 50 }, feedback: "Feedback yang cukup panjang.", decision: "APPROVED",
  });
  assert.equal(lowButApproved.status, 400, "APPROVED below passing score must be refused");

  const row = await getSubmission(subId);
  assert.equal(row.status, "IN_REVIEW", "failed evaluations leave status unchanged");
  assert.equal(row.total_score, null);
  assert.equal(await auditCount("MENTOR_PROJECT_EVALUATE", subId), 0);
});

test("W4-01D approved evaluation persists weighted score, rubric snapshot, audit and learner notification", async () => {
  const subId = await createSubmission({ ...fx.p1, learnerId: fx.learner, attemptNo: 4 });
  await svc.claimMentorReview({ mentorId: fx.mentorA, submissionId: subId });
  const [r1, r2] = fx.p1.rubricIds;

  const res = await svc.submitMentorEvaluation({
    mentorId: fx.mentorA,
    submissionId: subId,
    scores: [{ criterionId: r1, score: 80 }, { criterionId: r2, score: 90 }],
    feedback: "Karya sangat baik dan terstruktur rapi.",
    decision: "APPROVED",
  });
  assert.equal(res.ok, true);
  assert.equal(res.data.status, "APPROVED");
  assert.equal(res.data.totalScore, 84, "(80*60 + 90*40) / 100");

  const row = await getSubmission(subId);
  assert.equal(row.status, "APPROVED");
  assert.equal(Number(row.total_score), 84);
  assert.equal(Number(row.reviewed_by), fx.mentorA);
  assert.ok(row.reviewed_at);
  const criterion = typeof row.criterion_scores_json === "string" ? JSON.parse(row.criterion_scores_json) : row.criterion_scores_json;
  assert.equal(criterion.length, 2);
  const snapshot = typeof row.rubric_snapshot_json === "string" ? JSON.parse(row.rubric_snapshot_json) : row.rubric_snapshot_json;
  assert.equal(snapshot.passingScore, 75);
  assert.deepEqual(snapshot.criteria.map((c) => c.weightPercent), [60, 40]);
  assert.equal(await auditCount("MENTOR_PROJECT_EVALUATE", subId), 1);

  const [notifs] = await pool.execute(
    `SELECT type FROM notifications WHERE user_id = ? AND type = 'PROJECT_APPROVED'`,
    [fx.learner]
  );
  assert.ok(notifs.length >= 1, "learner receives PROJECT_APPROVED notification");

  const reEval = await svc.submitMentorEvaluation({
    mentorId: fx.mentorA, submissionId: subId, scores: { [r1]: 10, [r2]: 10 }, feedback: "Percobaan evaluasi ulang.", decision: "REVISION_NEEDED",
  });
  assert.equal(reEval.status, 409, "APPROVED submissions are immutable");
  const after = await getSubmission(subId);
  assert.equal(Number(after.total_score), 84);
  assert.equal(after.status, "APPROVED");
});

test("W4-01D below-passing evaluation becomes REVISION_NEEDED and cannot be re-evaluated", async () => {
  const subId = await createSubmission({ ...fx.p1, learnerId: fx.learner, attemptNo: 5 });
  const [r1, r2] = fx.p1.rubricIds;
  // Direct evaluation from SUBMITTED (no prior claim) is allowed for an assigned mentor.
  const res = await svc.submitMentorEvaluation({
    mentorId: fx.mentorB, submissionId: subId, scores: { [r1]: 50, [r2]: 60 }, feedback: "Perlu perbaikan di beberapa bagian.",
  });
  assert.equal(res.ok, true);
  assert.equal(res.data.status, "REVISION_NEEDED");
  assert.equal(res.data.totalScore, 54, "(50*60 + 60*40) / 100");
  const row = await getSubmission(subId);
  assert.equal(row.status, "REVISION_NEEDED");
  assert.equal(Number(row.reviewed_by), fx.mentorB);

  const again = await svc.submitMentorEvaluation({
    mentorId: fx.mentorB, submissionId: subId, scores: { [r1]: 90, [r2]: 90 }, feedback: "Evaluasi ulang tanpa revisi.",
  });
  assert.equal(again.status, 409);
});

test("W4-01D evaluation uses the stored rubric snapshot, not the live rubric (historical integrity)", async () => {
  const prog = await createProgramWithProject("snap", { weights: [60, 40], passing: 75 });
  await assign(fx.mentorA, prog.programId);
  const [r1, r2] = prog.rubricIds;
  const snapshot = {
    rubricVersion: 1,
    version: 1,
    passingScore: 60,
    criteria: [
      { id: r1, name: "Kriteria 1", description: "", weightPercent: 50, position: 1 },
      { id: r2, name: "Kriteria 2", description: "", weightPercent: 50, position: 2 },
    ],
  };
  const subId = await createSubmission({ ...prog, learnerId: fx.learner, snapshot });
  // Live rubric is changed AFTER the learner submitted.
  await pool.execute(`UPDATE program_project_rubrics SET weight_percent = 90 WHERE id = ?`, [r1]);
  await pool.execute(`UPDATE program_project_rubrics SET weight_percent = 10 WHERE id = ?`, [r2]);
  await pool.execute(`UPDATE program_projects SET passing_score = 95 WHERE id = ?`, [prog.projectId]);

  const res = await svc.submitMentorEvaluation({
    mentorId: fx.mentorA, submissionId: subId, scores: { [r1]: 70, [r2]: 90 }, feedback: "Menggunakan snapshot rubrik historis.", decision: "APPROVED",
  });
  assert.equal(res.ok, true);
  assert.equal(res.data.totalScore, 80, "snapshot weights 50/50 -> 80 (live weights 90/10 would give 72)");
  assert.equal(res.data.status, "APPROVED", "snapshot passing score 60 applies (live 95 would fail)");
});

test("W4-01D claim and evaluation roll back atomically when the audit insert fails", async () => {
  const injectedMentor = await createMentor("mentorInject", "VERIFIED");
  await assign(injectedMentor, fx.p1.programId);
  const triggerName = `w4m_fail_audit_${tag}`;
  const subClaim = await createSubmission({ ...fx.p1, learnerId: fx.learner, attemptNo: 6 });
  const subEval = await createSubmission({ ...fx.p1, learnerId: fx.learner, attemptNo: 7 });
  const [r1, r2] = fx.p1.rubricIds;

  await pool.query(
    `CREATE TRIGGER ${triggerName} BEFORE INSERT ON audit_logs FOR EACH ROW
     BEGIN
       IF NEW.actor_id = ${injectedMentor} THEN
         SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'w4 injected audit failure';
       END IF;
     END`
  );
  try {
    await assert.rejects(
      () => svc.claimMentorReview({ mentorId: injectedMentor, submissionId: subClaim }),
      /injected audit failure/
    );
    const claimRow = await getSubmission(subClaim);
    assert.equal(claimRow.status, "SUBMITTED", "claim UPDATE rolled back with the failed audit");
    assert.equal(claimRow.assigned_mentor_id, null);

    await assert.rejects(
      () =>
        svc.submitMentorEvaluation({
          mentorId: injectedMentor, submissionId: subEval, scores: { [r1]: 90, [r2]: 90 },
          feedback: "Evaluasi yang harus di-rollback.", decision: "APPROVED",
        }),
      /injected audit failure/
    );
    const evalRow = await getSubmission(subEval);
    assert.equal(evalRow.status, "SUBMITTED", "evaluation UPDATE rolled back with the failed audit");
    assert.equal(evalRow.total_score, null);
    assert.equal(evalRow.reviewed_by, null);
  } finally {
    await pool.query(`DROP TRIGGER IF EXISTS ${triggerName}`);
  }
  const [trg] = await pool.query(
    `SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.TRIGGERS WHERE TRIGGER_SCHEMA = DATABASE() AND TRIGGER_NAME = ?`,
    [triggerName]
  );
  assert.equal(Number(trg[0].cnt), 0, "injected trigger must be dropped");
});
