import "server-only";

import pool from "@/lib/db/connection";
import { logAdminAuditWithConn } from "@/lib/admin/audit-service";

export async function createSkill({ actorId, body }) {
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 120) : "";
  if (name.length < 2) return { ok: false, status: 400, message: "Nama skill minimal 2 karakter." };
  const description = typeof body?.description === "string" ? body.description.trim() : "";

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [exists] = await conn.execute(`SELECT id FROM skills WHERE LOWER(name) = LOWER(?) LIMIT 1 FOR UPDATE`, [name]);
    if (exists.length > 0) {
      await conn.rollback();
      return { ok: false, status: 409, message: "Skill sudah ada." };
    }

    const [res] = await conn.execute(`INSERT INTO skills (name, description) VALUES (?, ?)`, [name, description]);
    const createdId = Number(res.insertId);
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_SKILL_CREATE",
      module: "CAREER",
      targetType: "SKILL",
      targetId: createdId,
      after: { name },
    });
    await conn.commit();
    return { ok: true, status: 201, id: createdId };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export async function upsertPathSkill({ actorId, body }) {
  const careerPathId = Number(body?.careerPathId);
  const skillId = Number(body?.skillId);
  const skillType = body?.skillType === "SUPPORT" ? "SUPPORT" : "CORE";
  const targetLevel = Math.min(5, Math.max(1, Number(body?.targetLevel || 3)));
  if (!Number.isInteger(careerPathId) || !Number.isInteger(skillId)) {
    return { ok: false, status: 400, message: "Career Path dan Skill wajib dipilih." };
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute(
      `INSERT INTO path_skills (career_path_id, skill_id, skill_type, target_level, weight)
       VALUES (?, ?, ?, ?, 1.00)
       ON DUPLICATE KEY UPDATE skill_type = VALUES(skill_type), target_level = VALUES(target_level)`,
      [careerPathId, skillId, skillType, targetLevel]
    );

    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_PATH_SKILL_UPSERT",
      module: "CAREER",
      targetType: "CAREER_PATH",
      targetId: careerPathId,
      after: { skillId, skillType, targetLevel },
    });
    await conn.commit();
    return { ok: true, status: 200 };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export async function removePathSkill({ actorId, careerPathId, skillId }) {
  const cpid = Number(careerPathId);
  const sid = Number(skillId);
  if (!Number.isInteger(cpid) || !Number.isInteger(sid)) {
    return { ok: false, status: 400, message: "Parameter tidak valid." };
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute(`DELETE FROM path_skills WHERE career_path_id = ? AND skill_id = ?`, [cpid, sid]);
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_PATH_SKILL_DELETE",
      module: "CAREER",
      targetType: "CAREER_PATH",
      targetId: cpid,
      after: { removedSkillId: sid },
    });
    await conn.commit();
    return { ok: true, status: 200 };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export async function saveDiscoveryQuestion({ actorId, id, body }) {
  const dimension = ["R", "I", "A", "S", "E", "C"].includes(body?.dimension) ? body.dimension : null;
  const statement = typeof body?.statement === "string" ? body.statement.trim() : "";
  const isActive = body?.isActive === false ? 0 : 1;

  if (id) {
    if (!/^\d+$/.test(String(id))) return { ok: false, status: 400, message: "ID pertanyaan tidak valid." };
    const qid = Number(id);
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.execute(`SELECT * FROM discovery_questions WHERE id = ? LIMIT 1 FOR UPDATE`, [qid]);
      if (!rows[0]) {
        await conn.rollback();
        return { ok: false, status: 404, message: "Pertanyaan tidak ditemukan." };
      }
      const nextDim = dimension || rows[0].dimension;
      const nextStmt = statement || rows[0].statement;

      await conn.execute(`UPDATE discovery_questions SET dimension = ?, statement = ?, is_active = ? WHERE id = ?`, [
        nextDim,
        nextStmt,
        isActive,
        qid,
      ]);
      await logAdminAuditWithConn(conn, {
        actorId,
        actorRole: "ADMIN",
        action: "ADMIN_DISCOVERY_QUESTION_UPDATE",
        module: "CAREER",
        targetType: "DISCOVERY_QUESTION",
        targetId: qid,
        before: { dimension: rows[0].dimension, isActive: Number(rows[0].is_active) === 1 },
        after: { dimension: nextDim, isActive: isActive === 1 },
      });
      await conn.commit();
      return { ok: true, status: 200 };
    } catch (err) {
      await conn.rollback().catch(() => {});
      throw err;
    } finally {
      conn.release();
    }
  }

  if (!dimension || statement.length < 5) {
    return { ok: false, status: 400, message: "Dimensi RIASEC dan pernyataan minimal 5 karakter wajib diisi." };
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [res] = await conn.execute(
      `INSERT INTO discovery_questions (dimension, statement, is_active) VALUES (?, ?, ?)`,
      [dimension, statement, isActive]
    );
    const createdId = Number(res.insertId);
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_DISCOVERY_QUESTION_CREATE",
      module: "CAREER",
      targetType: "DISCOVERY_QUESTION",
      targetId: createdId,
      after: { dimension, statement },
    });
    await conn.commit();
    return { ok: true, status: 201, id: createdId };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export async function saveSkillQuestion({ actorId, id, body }) {
  // Toggle only
  if (id && body?.questionText === undefined) {
    if (!/^\d+$/.test(String(id))) return { ok: false, status: 400, message: "ID soal tidak valid." };
    const qid = Number(id);
    const isActive = body?.isActive === false ? 0 : 1;
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute(`UPDATE skill_questions SET is_active = ? WHERE id = ?`, [isActive, qid]);
      await logAdminAuditWithConn(conn, {
        actorId,
        actorRole: "ADMIN",
        action: "ADMIN_SKILL_QUESTION_TOGGLE",
        module: "CAREER",
        targetType: "SKILL_QUESTION",
        targetId: qid,
        after: { isActive: isActive === 1 },
      });
      await conn.commit();
      return { ok: true, status: 200 };
    } catch (err) {
      await conn.rollback().catch(() => {});
      throw err;
    } finally {
      conn.release();
    }
  }

  const skillId = Number(body?.skillId);
  const questionText = typeof body?.questionText === "string" ? body.questionText.trim() : "";
  const difficulty = ["beginner", "intermediate", "advanced"].includes(body?.difficulty)
    ? body.difficulty
    : "beginner";
  const weight = Number(body?.weight ?? 1);
  const explanation = typeof body?.explanation === "string" ? body.explanation.trim() : "";
  const options = Array.isArray(body?.options)
    ? body.options.map((o) => String(o || "").trim()).filter(Boolean)
    : [];
  const correctIndex = Number(body?.correctIndex ?? 0);

  if (!Number.isInteger(skillId) || questionText.length < 5) {
    return { ok: false, status: 400, message: "Skill dan pertanyaan minimal 5 karakter wajib diisi." };
  }
  if (options.length !== 4) {
    return { ok: false, status: 400, message: "Pertanyaan Skill Assessment wajib memiliki tepat 4 opsi (A–D)." };
  }
  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
    return { ok: false, status: 400, message: "Pilih tepat satu jawaban benar (A–D)." };
  }
  if (!Number.isInteger(weight) || weight < 1 || weight > 10) {
    return { ok: false, status: 400, message: "Bobot soal harus bilangan bulat 1–10." };
  }

  if (id) {
    if (!/^\d+$/.test(String(id))) return { ok: false, status: 400, message: "ID soal tidak valid." };
    const qid = Number(id);
    const isActive = body?.isActive === false ? 0 : 1;

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [existing] = await conn.execute(`SELECT id FROM skill_questions WHERE id = ? LIMIT 1`, [qid]);
      if (!existing.length) {
        await conn.rollback();
        return { ok: false, status: 404, message: "Soal tidak ditemukan." };
      }

      await conn.execute(
        `UPDATE skill_questions SET skill_id = ?, question_text = ?, is_active = ?, weight = ? WHERE id = ?`,
        [skillId, questionText, isActive, weight, qid]
      );
      await conn.execute(
        `INSERT INTO skill_question_meta (skill_question_id, difficulty, explanation)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE difficulty = VALUES(difficulty), explanation = VALUES(explanation)`,
        [qid, difficulty, explanation]
      );

      const [existingOpts] = await conn.execute(
        `SELECT id FROM skill_question_options WHERE skill_question_id = ? ORDER BY position ASC, id ASC`,
        [qid]
      );
      if (existingOpts.length === 4) {
        for (let i = 0; i < 4; i += 1) {
          await conn.execute(
            `UPDATE skill_question_options SET option_text = ?, position = ?, is_correct = ? WHERE id = ?`,
            [options[i].slice(0, 500), i + 1, i === correctIndex ? 1 : 0, existingOpts[i].id]
          );
        }
      } else {
        await conn.execute(`DELETE FROM skill_question_options WHERE skill_question_id = ?`, [qid]);
        for (let i = 0; i < 4; i += 1) {
          await conn.execute(
            `INSERT INTO skill_question_options (skill_question_id, option_text, position, is_correct)
             VALUES (?, ?, ?, ?)`,
            [qid, options[i].slice(0, 500), i + 1, i === correctIndex ? 1 : 0]
          );
        }
      }

      await logAdminAuditWithConn(conn, {
        actorId,
        actorRole: "ADMIN",
        action: "ADMIN_SKILL_QUESTION_UPDATE",
        module: "CAREER",
        targetType: "SKILL_QUESTION",
        targetId: qid,
        after: { skillId, difficulty, weight, isActive: isActive === 1 },
      });
      await conn.commit();
    } catch (err) {
      await conn.rollback().catch(() => {});
      throw err;
    } finally {
      conn.release();
    }

    return { ok: true, status: 200, id: qid };
  }

  const conn = await pool.getConnection();
  let createdId = null;
  try {
    await conn.beginTransaction();
    const [res] = await conn.execute(
      `INSERT INTO skill_questions (skill_id, question_text, is_active, weight) VALUES (?, ?, 1, ?)`,
      [skillId, questionText, weight]
    );
    createdId = Number(res.insertId);
    await conn.execute(
      `INSERT INTO skill_question_meta (skill_question_id, difficulty, explanation) VALUES (?, ?, ?)`,
      [createdId, difficulty, explanation]
    );
    for (let i = 0; i < 4; i += 1) {
      await conn.execute(
        `INSERT INTO skill_question_options (skill_question_id, option_text, position, is_correct)
         VALUES (?, ?, ?, ?)`,
        [createdId, options[i].slice(0, 500), i + 1, i === correctIndex ? 1 : 0]
      );
    }
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_SKILL_QUESTION_CREATE",
      module: "CAREER",
      targetType: "SKILL_QUESTION",
      targetId: createdId,
      after: { skillId, difficulty, weight, optionCount: 4 },
    });
    await conn.commit();
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }

  return { ok: true, status: 201, id: createdId };
}

export async function resolveOrCreateSkillWithConn(conn, rawName) {
  const cleanName = String(rawName || "").trim().slice(0, 120);
  if (cleanName.length < 2) throw new Error("Nama skill minimal 2 karakter.");

  // Current locking read (safe under InnoDB REPEATABLE READ)
  const [existing] = await conn.execute(
    `SELECT id FROM skills WHERE LOWER(name) = LOWER(?) LIMIT 1 FOR UPDATE`,
    [cleanName]
  );
  if (existing.length > 0) return Number(existing[0].id);

  try {
    const [ins] = await conn.execute(
      `INSERT INTO skills (name, description) VALUES (?, '')`,
      [cleanName]
    );
    return Number(ins.insertId);
  } catch (err) {
    if (err?.code === "ER_DUP_ENTRY") {
      const [winner] = await conn.execute(
        `SELECT id FROM skills WHERE LOWER(name) = LOWER(?) LIMIT 1 FOR UPDATE`,
        [cleanName]
      );
      if (winner.length > 0) return Number(winner[0].id);
    }
    throw err;
  }
}
