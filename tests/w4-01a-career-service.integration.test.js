import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { bootServiceRuntime, createCleanupRegistry, uniqueTag } from "./helpers/service-runtime.js";

// W4-01A — Career Service runtime integration tests (real service, isolated bakat_kita_test DB).

let rt;
let pool;
let cleanup;
let svc;
let tag;
const fx = {};

async function createAdmin(label) {
  const email = `w4c-${tag}-${label}@example.invalid`;
  const [res] = await pool.execute(
    `INSERT INTO users (email, role, status, password_hash, created_at, updated_at)
     VALUES (?, 'ADMIN', 'ACTIVE', 'test-hash', NOW(), NOW())`,
    [email]
  );
  const id = Number(res.insertId);
  cleanup.add(`users:${label}`, `DELETE FROM users WHERE id = ?`, [id]);
  cleanup.add(`audit_logs:${label}`, `DELETE FROM audit_logs WHERE actor_id = ?`, [id]);
  return id;
}

before(async () => {
  rt = await bootServiceRuntime();
  pool = rt.pool;
  cleanup = createCleanupRegistry(pool);
  tag = uniqueTag();
  svc = await rt.loadService("@/lib/admin/career-service");
  await rt.verifyTarget();

  fx.admin = await createAdmin("admin");
  fx.rbAdmin = await createAdmin("rbAdmin");
});

after(async () => {
  let cleanupError = null;
  try {
    await cleanup.run();
    const [users] = await pool.execute(`SELECT COUNT(*) AS cnt FROM users WHERE email LIKE ?`, [`w4c-${tag}-%`]);
    const [cps] = await pool.execute(`SELECT COUNT(*) AS cnt FROM career_paths WHERE slug LIKE ?`, [`w4c-${tag}-%`]);
    const [sks] = await pool.execute(`SELECT COUNT(*) AS cnt FROM skills WHERE name LIKE ?`, [`w4c-${tag}-%`]);
    assert.equal(Number(users[0].cnt), 0, "synthetic admins must be removed");
    assert.equal(Number(cps[0].cnt), 0, "synthetic career paths must be removed");
    assert.equal(Number(sks[0].cnt), 0, "synthetic skills must be removed");
  } catch (err) {
    cleanupError = err;
  } finally {
    await rt.close();
  }
  if (cleanupError) throw cleanupError;
});

test("W4-01A target DB is bakat_kita_test", async () => {
  assert.equal(await rt.verifyTarget(), "bakat_kita_test");
});

test("W4-01A Career Path CRUD validates input, enforces unique slug, and logs audit", async () => {
  const shortName = await svc.saveCareerPath({ actorId: fx.admin, body: { name: "A" } });
  assert.equal(shortName.status, 400);

  const badId = await svc.saveCareerPath({ actorId: fx.admin, id: "abc", body: { name: "Valid Path" } });
  assert.equal(badId.status, 400);

  const slug = `w4c-${tag}-path`;
  const created = await svc.saveCareerPath({
    actorId: fx.admin,
    body: { slug, name: `W4 Path ${tag}`, description: "Synthetic career path", isActive: true },
  });
  assert.equal(created.ok, true);
  assert.equal(created.status, 201);
  fx.careerPathId = created.id;
  cleanup.add(`career_paths:${fx.careerPathId}`, `DELETE FROM career_paths WHERE id = ?`, [fx.careerPathId]);
  cleanup.add(`path_riasec:${fx.careerPathId}`, `DELETE FROM path_riasec_profiles WHERE career_path_id = ?`, [fx.careerPathId]);
  cleanup.add(`path_skills:${fx.careerPathId}`, `DELETE FROM path_skills WHERE career_path_id = ?`, [fx.careerPathId]);
  cleanup.add(`ai_drafts:${fx.careerPathId}`, `DELETE FROM career_field_ai_drafts WHERE career_path_id = ?`, [fx.careerPathId]);

  const dup = await svc.saveCareerPath({
    actorId: fx.admin,
    body: { slug, name: "Another Name" },
  });
  assert.equal(dup.status, 409);

  const updated = await svc.saveCareerPath({
    actorId: fx.admin,
    id: fx.careerPathId,
    body: { name: `W4 Path Updated ${tag}`, description: "Updated desc", isActive: true },
  });
  assert.equal(updated.ok, true);

  const [audits] = await pool.execute(
    `SELECT action FROM audit_logs WHERE actor_id = ? AND target_id = ? ORDER BY id ASC`,
    [fx.admin, fx.careerPathId]
  );
  assert.deepEqual(
    audits.map((a) => a.action),
    ["ADMIN_CAREER_PATH_CREATE", "ADMIN_CAREER_PATH_UPDATE"]
  );
});

test("W4-01A Skill, Discovery Question, Skill Question CRUD and Workspace aggregation", async () => {
  const skillName = `w4c-${tag}-ExistingSkill`;
  const sk = await svc.createSkill({ actorId: fx.admin, body: { name: skillName, description: "Skill desc" } });
  assert.equal(sk.ok, true);
  fx.skillId = sk.id;
  cleanup.add(`skills:${fx.skillId}`, `DELETE FROM skills WHERE id = ?`, [fx.skillId]);

  const dupSkill = await svc.createSkill({ actorId: fx.admin, body: { name: skillName.toLowerCase() } });
  assert.equal(dupSkill.status, 409);

  const upsert = await svc.upsertPathSkill({
    actorId: fx.admin,
    body: { careerPathId: fx.careerPathId, skillId: fx.skillId, skillType: "CORE", targetLevel: 4 },
  });
  assert.equal(upsert.ok, true);

  const badDisc = await svc.saveDiscoveryQuestion({ actorId: fx.admin, body: { dimension: "Z", statement: "Valid statement" } });
  assert.equal(badDisc.status, 400);

  const disc = await svc.saveDiscoveryQuestion({
    actorId: fx.admin,
    body: { dimension: "I", statement: `W4 Discovery ${tag} statement` },
  });
  assert.equal(disc.ok, true);
  cleanup.add(`discovery_q:${disc.id}`, `DELETE FROM discovery_questions WHERE id = ?`, [disc.id]);

  const badSq = await svc.saveSkillQuestion({
    actorId: fx.admin,
    body: { skillId: fx.skillId, questionText: "Valid question?", options: ["A", "B"], correctIndex: 0, weight: 1 },
  });
  assert.equal(badSq.status, 400);

  const sq = await svc.saveSkillQuestion({
    actorId: fx.admin,
    body: {
      skillId: fx.skillId,
      questionText: `W4 Skill Question ${tag}?`,
      difficulty: "intermediate",
      weight: 2,
      explanation: "Penjelasan uji.",
      options: ["Opsi A", "Opsi B", "Opsi C", "Opsi D"],
      correctIndex: 1,
    },
  });
  assert.equal(sq.ok, true);
  cleanup.add(`sq:${sq.id}`, `DELETE FROM skill_questions WHERE id = ?`, [sq.id]);
  cleanup.add(`sq_meta:${sq.id}`, `DELETE FROM skill_question_meta WHERE skill_question_id = ?`, [sq.id]);
  cleanup.add(`sq_opts:${sq.id}`, `DELETE FROM skill_question_options WHERE skill_question_id = ?`, [sq.id]);

  const ws = await svc.getAdminCareerWorkspace();
  assert.ok(ws.careerPaths.some((cp) => cp.id === fx.careerPathId));
  assert.ok(ws.skills.some((s) => s.id === fx.skillId));
  assert.ok(ws.discoveryQuestions.some((d) => d.id === disc.id));
  assert.ok(ws.skillQuestions.some((q) => q.id === sq.id && q.optionCount === 4));

  const rem = await svc.removePathSkill({ actorId: fx.admin, careerPathId: fx.careerPathId, skillId: fx.skillId });
  assert.equal(rem.ok, true);
});

test("W4-01A RIASEC versioning increments version and keeps only latest is_current=1", async () => {
  const bad = await svc.savePathRiasecProfile({
    actorId: fx.admin,
    body: { careerPathId: fx.careerPathId, r: 6, i: 3, a: 3, s: 3, e: 3, c: 3 },
  });
  assert.equal(bad.status, 400);

  const v1 = await svc.savePathRiasecProfile({
    actorId: fx.admin,
    body: { careerPathId: fx.careerPathId, r: 4, i: 5, a: 2, s: 2, e: 3, c: 3 },
  });
  assert.equal(v1.version, 1);

  const v2 = await svc.savePathRiasecProfile({
    actorId: fx.admin,
    body: { careerPathId: fx.careerPathId, r: 3, i: 5, a: 3, s: 2, e: 3, c: 4 },
  });
  assert.equal(v2.version, 2);

  const [rows] = await pool.execute(
    `SELECT version, is_current FROM path_riasec_profiles WHERE career_path_id = ? ORDER BY version ASC`,
    [fx.careerPathId]
  );
  assert.deepEqual(
    rows.map((r) => ({ v: Number(r.version), cur: Number(r.is_current) })),
    [{ v: 1, cur: 0 }, { v: 2, cur: 1 }]
  );
});

test("W4-01A Career AI Draft lifecycle enforces optimistic locking and discard", async () => {
  const created = await svc.saveCareerAiDraft({
    actorId: fx.admin,
    careerPathId: fx.careerPathId,
    riasecDraft: { r: 3, i: 5, a: 3, s: 2, e: 3, c: 4 },
    skillsDraft: [{ key: "sk1", name: `w4c-${tag}-DraftSkill`, skillType: "CORE", targetLevel: 4 }],
    questionsDraft: {},
    sourceProgramSnapshots: [],
    sourceFingerprint: "fp-v1",
  });
  assert.equal(created.status, 201);
  assert.equal(created.draftVersion, 1);

  const conflict = await svc.saveCareerAiDraft({
    actorId: fx.admin,
    careerPathId: fx.careerPathId,
    draftId: created.draftId,
    expectedVersion: 99,
    riasecDraft: { r: 1, i: 1, a: 1, s: 1, e: 1, c: 1 },
  });
  assert.equal(conflict.status, 409);

  const updated = await svc.saveCareerAiDraft({
    actorId: fx.admin,
    careerPathId: fx.careerPathId,
    draftId: created.draftId,
    expectedVersion: 1,
    riasecDraft: { r: 4, i: 5, a: 3, s: 2, e: 3, c: 4 },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.draftVersion, 2);

  const fetched = await svc.getCareerAiDraft(fx.careerPathId);
  assert.equal(fetched.ok, true);
  assert.equal(fetched.draft.id, created.draftId);
  assert.equal(fetched.draft.draftVersion, 2);

  const disc = await svc.discardCareerAiDraft({ actorId: fx.admin, draftId: created.draftId });
  assert.equal(disc.status, 200);
  const reDisc = await svc.discardCareerAiDraft({ actorId: fx.admin, draftId: created.draftId });
  assert.equal(reDisc.status, 404);
});

test("W4-01A applyCareerAiDraft handles stale reference, persists atomically, and prevents double-apply", async () => {
  const newSkillName = `w4c-${tag}-NewSkill`;
  const existingSkillName = `w4c-${tag}-ExistingSkill`;

  const saved = await svc.saveCareerAiDraft({
    actorId: fx.admin,
    careerPathId: fx.careerPathId,
    riasecDraft: { r: 2, i: 5, a: 4, s: 3, e: 3, c: 4 },
    skillsDraft: [
      { key: "k1", name: existingSkillName, matchedSkillId: fx.skillId, skillType: "CORE", targetLevel: 4, weight: 1.5 },
      { key: "k2", name: newSkillName, skillType: "SUPPORT", targetLevel: 3, weight: 1 },
    ],
    questionsDraft: {
      k1: [
        {
          questionText: `AI Question Existing ${tag}?`,
          options: ["A1", "B1", "C1", "D1"],
          correctIndex: 0,
          difficulty: "beginner",
          weight: 2,
          explanation: "Pembahasan k1",
        },
      ],
      k2: [
        {
          questionText: `AI Question New ${tag}?`,
          options: ["A2", "B2", "C2", "D2"],
          correctIndex: 2,
          difficulty: "intermediate",
          weight: 1,
          explanation: "Pembahasan k2",
        },
      ],
    },
    sourceProgramSnapshots: [],
    sourceFingerprint: "stale-fingerprint-mismatch",
  });
  assert.equal(saved.status, 201);

  // Stale reference rejected unless acknowledgeStale=true
  const stale = await svc.applyCareerAiDraft({
    actorId: fx.admin,
    draftId: saved.draftId,
    expectedVersion: 1,
    acknowledgeStale: false,
  });
  assert.equal(stale.status, 409);
  assert.equal(stale.code, "STALE_REFERENCE");

  const applied = await svc.applyCareerAiDraft({
    actorId: fx.admin,
    draftId: saved.draftId,
    expectedVersion: 1,
    acknowledgeStale: true,
  });
  assert.equal(applied.ok, true);
  assert.equal(applied.skillCount, 2);
  assert.equal(applied.insertedQuestionsCount, 2);

  // Track newly created skill & questions for cleanup
  const [[newSk]] = await pool.execute(`SELECT id FROM skills WHERE name = ?`, [newSkillName]);
  assert.ok(newSk, "new skill resolved/created");
  cleanup.add(`skills_new:${newSk.id}`, `DELETE FROM skills WHERE id = ?`, [newSk.id]);
  cleanup.add(`path_skills_apply:${fx.careerPathId}`, `DELETE FROM path_skills WHERE career_path_id = ?`, [fx.careerPathId]);
  const [aiQs] = await pool.execute(
    `SELECT id FROM skill_questions WHERE context_career_path_id = ?`,
    [fx.careerPathId]
  );
  for (const q of aiQs) {
    cleanup.add(`ai_sq:${q.id}`, `DELETE FROM skill_questions WHERE id = ?`, [q.id]);
    cleanup.add(`ai_sq_meta:${q.id}`, `DELETE FROM skill_question_meta WHERE skill_question_id = ?`, [q.id]);
    cleanup.add(`ai_sq_opts:${q.id}`, `DELETE FROM skill_question_options WHERE skill_question_id = ?`, [q.id]);
  }

  const [[draftRow]] = await pool.execute(`SELECT status, draft_version FROM career_field_ai_drafts WHERE id = ?`, [saved.draftId]);
  assert.equal(draftRow.status, "APPLIED");
  assert.equal(Number(draftRow.draft_version), 2);

  // Double-apply blocked
  const reApply = await svc.applyCareerAiDraft({
    actorId: fx.admin,
    draftId: saved.draftId,
    expectedVersion: 1,
    acknowledgeStale: true,
  });
  assert.equal(reApply.status, 409);
});

test("W4-01A applyCareerAiDraft rolls back RIASEC, skills, questions & draft status if audit fails", async () => {
  const rbSkillName = `w4c-${tag}-RollbackSkill`;
  const draft = await svc.saveCareerAiDraft({
    actorId: fx.rbAdmin,
    careerPathId: fx.careerPathId,
    riasecDraft: { r: 1, i: 2, a: 3, s: 4, e: 5, c: 1 },
    skillsDraft: [{ key: "r1", name: rbSkillName, skillType: "CORE", targetLevel: 3 }],
    questionsDraft: {
      r1: [
        {
          questionText: `Rollback Q ${tag}?`,
          options: ["A", "B", "C", "D"],
          correctIndex: 0,
          explanation: "Exp",
        },
      ],
    },
    sourceProgramSnapshots: [],
    sourceFingerprint: "fp-rb",
  });
  assert.equal(draft.status, 201);

  const [[beforeVer]] = await pool.execute(
    `SELECT MAX(version) AS max_v FROM path_riasec_profiles WHERE career_path_id = ?`,
    [fx.careerPathId]
  );

  const triggerName = `w4c_fail_audit_${tag}`;
  await pool.query(
    `CREATE TRIGGER ${triggerName} BEFORE INSERT ON audit_logs FOR EACH ROW
     BEGIN
       IF NEW.actor_id = ${fx.rbAdmin} AND NEW.action = 'ADMIN_CAREER_AI_DRAFT_APPLY' THEN
         SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'w4 injected career apply audit failure';
       END IF;
     END`
  );

  try {
    await assert.rejects(
      () =>
        svc.applyCareerAiDraft({
          actorId: fx.rbAdmin,
          draftId: draft.draftId,
          expectedVersion: 1,
          acknowledgeStale: true,
        }),
      /injected career apply audit failure/
    );

    const [[afterVer]] = await pool.execute(
      `SELECT MAX(version) AS max_v FROM path_riasec_profiles WHERE career_path_id = ?`,
      [fx.careerPathId]
    );
    assert.equal(Number(afterVer.max_v), Number(beforeVer.max_v), "RIASEC version must roll back");

    const [[skCnt]] = await pool.execute(`SELECT COUNT(*) AS cnt FROM skills WHERE name = ?`, [rbSkillName]);
    assert.equal(Number(skCnt.cnt), 0, "new skill must roll back");

    const [[draftRow]] = await pool.execute(`SELECT status FROM career_field_ai_drafts WHERE id = ?`, [draft.draftId]);
    assert.equal(draftRow.status, "DRAFT", "draft status must remain DRAFT after rollback");
  } finally {
    await pool.query(`DROP TRIGGER IF EXISTS ${triggerName}`);
  }
});
