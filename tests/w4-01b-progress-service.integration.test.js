import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { bootServiceRuntime, createCleanupRegistry, uniqueTag } from "./helpers/service-runtime.js";

// W4-01B — Progress Service runtime integration tests (real service, isolated bakat_kita_test DB).

let rt;
let pool;
let cleanup;
let svc;
let tag;
const fx = {};

async function createUser(label) {
  const email = `w4p-${tag}-${label}@example.invalid`;
  const [res] = await pool.execute(
    `INSERT INTO users (email, role, status, password_hash, created_at, updated_at)
     VALUES (?, 'USER', 'ACTIVE', 'test-hash', NOW(), NOW())`,
    [email]
  );
  const id = Number(res.insertId);
  cleanup.add(`users:${label}`, `DELETE FROM users WHERE id = ?`, [id]);
  cleanup.add(`user_activities:${label}`, `DELETE FROM user_activities WHERE user_id = ?`, [id]);
  return id;
}

async function createProgramFixture() {
  const slug = `w4p-${tag}-prog`;
  const [pRes] = await pool.execute(
    `INSERT INTO programs (slug, title, description, category, category_label, price_idr, currency, is_active)
     VALUES (?, 'W4 Progress Program', 'Synthetic program', 'WEB_DEV', 'Web Development', 100000, 'IDR', 1)`,
    [slug]
  );
  const programId = Number(pRes.insertId);
  cleanup.add(`programs:${programId}`, `DELETE FROM programs WHERE id = ?`, [programId]);

  const stages = [];
  for (let sNum = 1; sNum <= 2; sNum += 1) {
    const [stRes] = await pool.execute(
      `INSERT INTO program_stages (stage_code, program_id, stage_number, level, title)
       VALUES (?, ?, ?, 'Beginner', ?)`,
      [`w4p-${tag}-st-${sNum}`, programId, sNum, `Topik ${sNum}`]
    );
    const stageId = Number(stRes.insertId);
    cleanup.add(`program_stages:${stageId}`, `DELETE FROM program_stages WHERE id = ?`, [stageId]);

    const lessonCount = sNum === 1 ? 2 : 1;
    const lessonIds = [];
    for (let lNo = 1; lNo <= lessonCount; lNo += 1) {
      const [lRes] = await pool.execute(
        `INSERT INTO program_lessons (lesson_code, stage_id, order_no, title, is_required, content_status)
         VALUES (?, ?, ?, ?, 1, 'PUBLISHED')`,
        [`w4p-${tag}-l-${sNum}-${lNo}`, stageId, lNo, `Materi ${sNum}.${lNo}`]
      );
      const lessonId = Number(lRes.insertId);
      cleanup.add(`program_lessons:${lessonId}`, `DELETE FROM program_lessons WHERE id = ?`, [lessonId]);
      lessonIds.push(lessonId);
    }

    const [qRes] = await pool.execute(
      `INSERT INTO program_quizzes (quiz_code, stage_id, title, passing_score, unlock_next_stage_on_pass)
       VALUES (?, ?, ?, 75, 1)`,
      [`w4p-${tag}-qz-${sNum}`, stageId, `Quiz Topik ${sNum}`]
    );
    const quizId = Number(qRes.insertId);
    cleanup.add(`program_quizzes:${quizId}`, `DELETE FROM program_quizzes WHERE id = ?`, [quizId]);

    const qCode = `w4p-${tag}-q-${sNum}-1`;
    const [qqRes] = await pool.execute(
      `INSERT INTO program_quiz_questions (question_code, quiz_id, order_no, question_text, correct_option_key, is_active)
       VALUES (?, ?, 1, 'Pertanyaan uji?', 'A', 1)`,
      [qCode, quizId]
    );
    const questionId = Number(qqRes.insertId);
    cleanup.add(`program_quiz_questions:${questionId}`, `DELETE FROM program_quiz_questions WHERE id = ?`, [questionId]);

    for (const [key, text] of [["A", "Benar"], ["B", "Salah"]]) {
      const [optRes] = await pool.execute(
        `INSERT INTO program_quiz_options (question_id, option_key, option_text) VALUES (?, ?, ?)`,
        [questionId, key, text]
      );
      cleanup.add(`program_quiz_options:${optRes.insertId}`, `DELETE FROM program_quiz_options WHERE id = ?`, [optRes.insertId]);
    }

    stages.push({ stageId, stageNumber: sNum, lessonIds, quizId, qCode });
  }

  return { programId, slug, stages };
}

async function enrollWithPurchaseGrant(userId, programId, label) {
  const [oRes] = await pool.execute(
    `INSERT INTO program_orders
       (order_code, user_id, program_id, original_price_idr, discount_idr, total_idr,
        payment_method, bank_code, gateway_trx_id, status, expires_at, paid_at)
     VALUES (?, ?, ?, 100000, 0, 100000, 'VIRTUAL_ACCOUNT', 'BCA', ?, 'PAID', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 1 DAY), UTC_TIMESTAMP())`,
    [`W4P-ORD-${tag}-${label}`, userId, programId, `W4P-GW-${tag}-${label}`]
  );
  const orderId = Number(oRes.insertId);
  cleanup.add(`program_orders:${label}`, `DELETE FROM program_orders WHERE id = ?`, [orderId]);

  const [eRes] = await pool.execute(
    `INSERT INTO enrollments (status, user_id, program_id, order_id, enrolled_at, updated_at)
     VALUES ('ACTIVE', ?, ?, ?, NOW(), NOW())`,
    [userId, programId, orderId]
  );
  const enrollmentId = Number(eRes.insertId);
  cleanup.add(`enrollments:${label}`, `DELETE FROM enrollments WHERE id = ?`, [enrollmentId]);

  const [gRes] = await pool.execute(
    `INSERT INTO program_access_grants (user_id, program_id, source_type, program_order_id, status)
     VALUES (?, ?, 'PURCHASE', ?, 'ACTIVE')`,
    [userId, programId, orderId]
  );
  const grantId = Number(gRes.insertId);
  cleanup.add(`program_access_grants:${label}`, `DELETE FROM program_access_grants WHERE id = ?`, [grantId]);
  cleanup.add(`program_learning_states:${label}`, `DELETE FROM program_learning_states WHERE user_id = ?`, [userId]);
  cleanup.add(`program_stage_progress:${label}`, `DELETE FROM program_stage_progress WHERE user_id = ?`, [userId]);
  cleanup.add(`program_stage_quiz_attempts:${label}`, `DELETE FROM program_stage_quiz_attempts WHERE user_id = ?`, [userId]);
  cleanup.add(`program_lesson_progress:${label}`, `DELETE FROM program_lesson_progress WHERE user_id = ?`, [userId]);

  return { orderId, enrollmentId, grantId };
}

before(async () => {
  rt = await bootServiceRuntime();
  pool = rt.pool;
  cleanup = createCleanupRegistry(pool);
  tag = uniqueTag();
  svc = await rt.loadService("@/lib/programs/progress-service");
  const learningSchema = await rt.loadService("@/lib/programs/learning-state-schema");
  await learningSchema.ensureLearningStateTables();
  await rt.verifyTarget();

  fx.learner = await createUser("learner");
  fx.outsider = await createUser("outsider");
  fx.rollbackUser = await createUser("rollback");
  fx.prog = await createProgramFixture();
  fx.enroll = await enrollWithPurchaseGrant(fx.learner, fx.prog.programId, "learner");
  fx.rollbackEnroll = await enrollWithPurchaseGrant(fx.rollbackUser, fx.prog.programId, "rollback");
});

after(async () => {
  let cleanupError = null;
  try {
    await cleanup.run();
    const [users] = await pool.execute(`SELECT COUNT(*) AS cnt FROM users WHERE email LIKE ?`, [`w4p-${tag}-%`]);
    const [progs] = await pool.execute(`SELECT COUNT(*) AS cnt FROM programs WHERE slug LIKE ?`, [`w4p-${tag}-%`]);
    assert.equal(Number(users[0].cnt), 0, "synthetic users must be removed");
    assert.equal(Number(progs[0].cnt), 0, "synthetic programs must be removed");
  } catch (err) {
    cleanupError = err;
  } finally {
    await rt.close();
  }
  if (cleanupError) throw cleanupError;
});

test("W4-01B target DB is bakat_kita_test", async () => {
  assert.equal(await rt.verifyTarget(), "bakat_kita_test");
});

test("W4-01B unenrolled user is rejected with 403 and missing lesson returns 404", async () => {
  const st1 = fx.prog.stages[0];
  const unauthLesson = await svc.completeProgramLesson({
    userId: fx.outsider, programId: fx.prog.programId, lessonId: st1.lessonIds[0],
  });
  assert.equal(unauthLesson.status, 403);

  const unauthState = await svc.updateLearningState({
    userId: fx.outsider, programId: fx.prog.programId, stageId: st1.stageId, lessonId: st1.lessonIds[0],
  });
  assert.equal(unauthState.status, 403);

  const unauthQuiz = await svc.submitStageQuiz({
    userId: fx.outsider, programId: fx.prog.programId, stageId: st1.stageId, answers: { [st1.qCode]: "A" },
  });
  assert.equal(unauthQuiz.status, 403);

  const missingLesson = await svc.completeProgramLesson({
    userId: fx.learner, programId: fx.prog.programId, lessonId: 999999999,
  });
  assert.equal(missingLesson.status, 404);
});

test("W4-01B enforces sequential lesson unlock, quiz lock until stage lessons done, and draft persistence", async () => {
  const st1 = fx.prog.stages[0];
  const [l1, l2] = st1.lessonIds;

  // Cannot skip Lesson 1 -> 2
  const skip = await svc.completeProgramLesson({ userId: fx.learner, programId: fx.prog.programId, lessonId: l2 });
  assert.equal(skip.status, 409);
  assert.equal(skip.body.code, "PREREQUISITE_INCOMPLETE");

  // Cannot open or submit Stage 1 quiz before all lessons in Stage 1 are completed
  const lockedQuiz = await svc.getStageQuizPayload({ userId: fx.learner, programId: fx.prog.programId, stageId: st1.stageId });
  assert.equal(lockedQuiz.status, 409);
  assert.equal(lockedQuiz.body.code, "STAGE_LESSONS_INCOMPLETE");

  // Complete Lesson 1 -> unlocks Lesson 2
  const c1 = await svc.completeProgramLesson({ userId: fx.learner, programId: fx.prog.programId, lessonId: l1 });
  assert.equal(c1.status, 200);
  assert.ok(c1.body.data.completedLessonIds.includes(l1));
  assert.ok(c1.body.data.unlockedLessonIds.includes(l2));

  // Complete Lesson 2 -> unlocks Stage 1 Quiz
  const c2 = await svc.completeProgramLesson({ userId: fx.learner, programId: fx.prog.programId, lessonId: l2 });
  assert.equal(c2.status, 200);
  const st1State = c2.body.data.stageStates.find((s) => s.stageId === st1.stageId);
  assert.equal(st1State.quizUnlocked, true);

  // Save quiz draft -> persisted and returned by getStageQuizPayload
  const draftRes = await svc.updateLearningState({
    userId: fx.learner,
    programId: fx.prog.programId,
    stageId: st1.stageId,
    activityType: "QUIZ_DRAFT",
    quizStageId: st1.stageId,
    quizAnswers: { [st1.qCode]: "B" },
  });
  assert.equal(draftRes.status, 200);

  const payload = await svc.getStageQuizPayload({ userId: fx.learner, programId: fx.prog.programId, stageId: st1.stageId });
  assert.equal(payload.status, 200);
  assert.deepEqual(payload.body.data.draftAnswers, { [st1.qCode]: "B" });
});

test("W4-01B submitStageQuiz supports unlimited attempts, preserves quiz_passed=1, and blocks completeStage until passed", async () => {
  const st1 = fx.prog.stages[0];

  // Attempt 1: fail
  const fail1 = await svc.submitStageQuiz({
    userId: fx.learner, programId: fx.prog.programId, stageId: st1.stageId, answers: { [st1.qCode]: "B" },
  });
  assert.equal(fail1.status, 200);
  assert.equal(fail1.body.data.evaluation.passed, false);

  // Stage cannot be completed before quiz is passed
  const blockedStage = await svc.completeProgramStage({
    userId: fx.learner, programId: fx.prog.programId, stageId: st1.stageId,
  });
  assert.equal(blockedStage.status, 409);
  assert.equal(blockedStage.body.code, "QUIZ_NOT_PASSED");

  // Attempt 2: pass
  const pass2 = await svc.submitStageQuiz({
    userId: fx.learner, programId: fx.prog.programId, stageId: st1.stageId, answers: { [st1.qCode]: "A" },
  });
  assert.equal(pass2.status, 200);
  assert.equal(pass2.body.data.evaluation.passed, true);
  assert.equal(pass2.body.data.evaluation.score, 100);

  // Attempt 3: unlimited practice retry (fail) must preserve quiz_passed=1 and best score=100
  const retryFail = await svc.submitStageQuiz({
    userId: fx.learner, programId: fx.prog.programId, stageId: st1.stageId, answers: { [st1.qCode]: "B" },
  });
  assert.equal(retryFail.status, 200);
  assert.equal(retryFail.body.data.evaluation.passed, false);

  const history = await svc.getStageQuizAttemptHistory({
    userId: fx.learner, programId: fx.prog.programId, stageId: st1.stageId,
  });
  assert.equal(history.length, 3, "all 3 unlimited attempts persisted");

  const [spRows] = await pool.execute(
    `SELECT quiz_best_score, quiz_passed FROM program_stage_progress WHERE user_id = ? AND program_id = ? AND stage_id = ?`,
    [fx.learner, fx.prog.programId, st1.stageId]
  );
  assert.equal(Number(spRows[0].quiz_best_score), 100);
  assert.equal(Number(spRows[0].quiz_passed), 1);
});

test("W4-01B completeProgramStage unlocks stage 2, completes enrollment at stage 2, and updates roadmap", async () => {
  const [st1, st2] = fx.prog.stages;

  const comp1 = await svc.completeProgramStage({
    userId: fx.learner, programId: fx.prog.programId, stageId: st1.stageId,
  });
  assert.equal(comp1.status, 200);
  const st2After = comp1.body.data.stageStates.find((s) => s.stageId === st2.stageId);
  assert.equal(st2After.unlocked, true);

  // Complete stage 2 lesson, pass quiz 2, complete stage 2 -> enrollment becomes COMPLETED
  const c21 = await svc.completeProgramLesson({
    userId: fx.learner, programId: fx.prog.programId, lessonId: st2.lessonIds[0],
  });
  assert.equal(c21.status, 200);

  const q2 = await svc.submitStageQuiz({
    userId: fx.learner, programId: fx.prog.programId, stageId: st2.stageId, answers: { [st2.qCode]: "A" },
  });
  assert.equal(q2.status, 200);
  assert.equal(q2.body.data.evaluation.passed, true);

  const comp2 = await svc.completeProgramStage({
    userId: fx.learner, programId: fx.prog.programId, stageId: st2.stageId,
  });
  assert.equal(comp2.status, 200);
  assert.equal(comp2.body.data.enrollmentStatus, "COMPLETED");
  assert.equal(comp2.body.data.progressPercent, 100);

  const roadmaps = await svc.listUserEnrolledRoadmaps(fx.learner);
  const mine = roadmaps.find((r) => r.programId === fx.prog.programId);
  assert.ok(mine, "roadmap lists completed enrolled program");
  assert.equal(mine.enrollmentStatus, "COMPLETED");
  assert.equal(mine.progress.progressPercent, 100);
});

test("W4-01B submitStageQuiz rolls back all 3 writes atomically when 3rd write fails", async () => {
  const st1 = fx.prog.stages[0];
  for (const lid of st1.lessonIds) {
    await svc.completeProgramLesson({ userId: fx.rollbackUser, programId: fx.prog.programId, lessonId: lid });
  }
  const triggerName = `w4p_fail_state_${tag}`;
  await pool.query(
    `CREATE TRIGGER ${triggerName} BEFORE UPDATE ON program_learning_states FOR EACH ROW
     BEGIN
       IF NEW.user_id = ${fx.rollbackUser} THEN
         SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'w4 injected learning_states failure';
       END IF;
     END`
  );

  try {
    await assert.rejects(
      () =>
        svc.submitStageQuiz({
          userId: fx.rollbackUser, programId: fx.prog.programId, stageId: st1.stageId, answers: { [st1.qCode]: "A" },
        }),
      /injected learning_states failure/
    );

    const [attempts] = await pool.execute(
      `SELECT COUNT(*) AS cnt FROM program_stage_quiz_attempts WHERE user_id = ?`,
      [fx.rollbackUser]
    );
    const [sp] = await pool.execute(
      `SELECT COUNT(*) AS cnt FROM program_stage_progress WHERE user_id = ?`,
      [fx.rollbackUser]
    );
    assert.equal(Number(attempts[0].cnt), 0, "1st write (quiz_attempts) must roll back");
    assert.equal(Number(sp[0].cnt), 0, "2nd write (stage_progress) must roll back");
  } finally {
    await pool.query(`DROP TRIGGER IF EXISTS ${triggerName}`);
  }
});
