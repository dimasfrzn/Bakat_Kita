import "server-only";

import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { logAdminAuditWithConn } from "@/lib/admin/audit-service";
import { buildCareerPathAiContext } from "@/lib/admin/career-ai-service";

export function safeJsonParse(raw, fallback = null) {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export async function getCareerAiDraft(careerPathId) {
  const cpid = Number(careerPathId);
  if (!Number.isSafeInteger(cpid) || cpid <= 0) {
    return { ok: false, status: 400, message: "ID bidang tidak valid." };
  }

  const ctx = await buildCareerPathAiContext(cpid);
  if (!ctx) return { ok: false, status: 404, message: "Bidang karier tidak ditemukan." };

  const [draftRows, existingCounts] = await Promise.all([
    query(
      `SELECT id, career_path_id, status, draft_version, source_program_snapshots, source_fingerprint,
              riasec_draft, skills_draft, questions_draft, updated_at
       FROM career_field_ai_drafts
       WHERE career_path_id = ? AND status = 'DRAFT'
       ORDER BY id DESC
       LIMIT 1`,
      [cpid]
    ),
    query(
      `SELECT q.skill_id, COUNT(*) AS valid_count
       FROM skill_questions q
       WHERE q.is_active = 1
         AND CHAR_LENGTH(TRIM(q.question_text)) >= 5
         AND (q.context_career_path_id IS NULL OR q.context_career_path_id = ?)
         AND (SELECT COUNT(*) FROM skill_question_options o WHERE o.skill_question_id = q.id) = 4
         AND (SELECT COUNT(*) FROM skill_question_options o WHERE o.skill_question_id = q.id AND o.is_correct = 1) = 1
         AND EXISTS (
           SELECT 1 FROM skill_question_meta sqm
           WHERE sqm.skill_question_id = q.id AND CHAR_LENGTH(TRIM(sqm.explanation)) > 0
         )
       GROUP BY q.skill_id`,
      [cpid]
    ),
  ]);

  const existingValidBySkillId = {};
  for (const r of existingCounts) {
    existingValidBySkillId[String(r.skill_id)] = Number(r.valid_count ?? 0);
  }

  const row = draftRows[0] || null;
  const draft = row
    ? {
        id: Number(row.id),
        careerPathId: Number(row.career_path_id),
        status: row.status,
        draftVersion: Number(row.draft_version),
        sourceProgramSnapshots: safeJsonParse(row.source_program_snapshots, []),
        sourceFingerprint: row.source_fingerprint,
        isReferenceStale: row.source_fingerprint !== ctx.sourceFingerprint,
        riasecDraft: safeJsonParse(row.riasec_draft, null),
        skillsDraft: safeJsonParse(row.skills_draft, []),
        questionsDraft: safeJsonParse(row.questions_draft, {}),
        updatedAt: row.updated_at,
      }
    : null;

  return {
    ok: true,
    draft,
    currentContext: {
      careerPath: ctx.careerPath,
      sourceProgramSnapshots: ctx.sourceProgramSnapshots,
      sourceFingerprint: ctx.sourceFingerprint,
      masterSkills: ctx.masterSkills,
      existingValidBySkillId,
    },
  };
}

export async function saveCareerAiDraft({
  actorId,
  careerPathId,
  draftId = null,
  expectedVersion = null,
  riasecDraft = undefined,
  skillsDraft = undefined,
  questionsDraft = undefined,
  sourceProgramSnapshots = null,
  sourceFingerprint = null,
  refreshReference = false,
}) {
  const cpid = Number(careerPathId);
  if (!Number.isSafeInteger(cpid) || cpid <= 0) {
    return { ok: false, status: 400, message: "ID bidang tidak valid." };
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    if (draftId) {
      const did = Number(draftId);
      const expVer = Number(expectedVersion);
      if (!Number.isSafeInteger(did) || !Number.isSafeInteger(expVer) || expVer < 1) {
        await conn.rollback();
        return { ok: false, status: 400, message: "Versi draft wajib disertakan." };
      }

      const [existing] = await conn.execute(
        `SELECT * FROM career_field_ai_drafts WHERE id = ? AND career_path_id = ? FOR UPDATE`,
        [did, cpid]
      );
      if (!existing.length) {
        await conn.rollback();
        return { ok: false, status: 404, message: "Draft AI tidak ditemukan." };
      }
      if (existing[0].status !== "DRAFT" || Number(existing[0].draft_version) !== expVer) {
        await conn.rollback();
        return {
          ok: false,
          status: 409,
          message: "Draft telah diperbarui oleh Admin lain. Muat ulang draft terbaru sebelum menyimpan.",
        };
      }

      let nextSnapshots = existing[0].source_program_snapshots;
      let nextFingerprint = existing[0].source_fingerprint;
      if (refreshReference) {
        const ctx = await buildCareerPathAiContext(cpid);
        if (ctx) {
          nextSnapshots = JSON.stringify(ctx.sourceProgramSnapshots);
          nextFingerprint = ctx.sourceFingerprint;
        }
      } else if (sourceProgramSnapshots && sourceFingerprint) {
        nextSnapshots = JSON.stringify(sourceProgramSnapshots);
        nextFingerprint = String(sourceFingerprint);
      }

      const [upd] = await conn.execute(
        `UPDATE career_field_ai_drafts
         SET draft_version = draft_version + 1,
             source_program_snapshots = ?,
             source_fingerprint = ?,
             riasec_draft = ?,
             skills_draft = ?,
             questions_draft = ?,
             updated_by = ?
         WHERE id = ? AND status = 'DRAFT' AND draft_version = ?`,
        [
          typeof nextSnapshots === "string" ? nextSnapshots : JSON.stringify(nextSnapshots || []),
          nextFingerprint,
          riasecDraft !== undefined
            ? JSON.stringify(riasecDraft)
            : typeof existing[0].riasec_draft === "string"
              ? existing[0].riasec_draft
              : JSON.stringify(existing[0].riasec_draft),
          skillsDraft !== undefined
            ? JSON.stringify(skillsDraft)
            : typeof existing[0].skills_draft === "string"
              ? existing[0].skills_draft
              : JSON.stringify(existing[0].skills_draft),
          questionsDraft !== undefined
            ? JSON.stringify(questionsDraft)
            : typeof existing[0].questions_draft === "string"
              ? existing[0].questions_draft
              : JSON.stringify(existing[0].questions_draft),
          actorId,
          did,
          expVer,
        ]
      );
      if (upd.affectedRows !== 1) {
        await conn.rollback();
        return { ok: false, status: 409, message: "Konflik versi draft." };
      }
      await logAdminAuditWithConn(conn, {
        actorId,
        actorRole: "ADMIN",
        action: "ADMIN_CAREER_AI_DRAFT_SAVE",
        module: "CAREER",
        targetType: "CAREER_AI_DRAFT",
        targetId: did,
        after: { careerPathId: cpid, draftVersion: expVer + 1, mode: "UPDATE" },
      });
      await conn.commit();
      return { ok: true, status: 200, draftId: did, draftVersion: expVer + 1 };
    }

    // Create fresh draft (discard older active drafts for this careerPathId)
    await conn.execute(
      `UPDATE career_field_ai_drafts SET status = 'DISCARDED', updated_by = ? WHERE career_path_id = ? AND status = 'DRAFT'`,
      [actorId, cpid]
    );

    const ctx = sourceFingerprint ? null : await buildCareerPathAiContext(cpid);
    const snapJson = JSON.stringify(sourceProgramSnapshots || ctx?.sourceProgramSnapshots || []);
    const fp = String(sourceFingerprint || ctx?.sourceFingerprint || "");

    const [ins] = await conn.execute(
      `INSERT INTO career_field_ai_drafts
         (career_path_id, status, draft_version, source_program_snapshots, source_fingerprint,
          riasec_draft, skills_draft, questions_draft, created_by, updated_by)
       VALUES (?, 'DRAFT', 1, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cpid,
        snapJson,
        fp,
        JSON.stringify(riasecDraft ?? null),
        JSON.stringify(skillsDraft ?? []),
        JSON.stringify(questionsDraft ?? {}),
        actorId,
        actorId,
      ]
    );
    const newDraftId = Number(ins.insertId);
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_CAREER_AI_DRAFT_SAVE",
      module: "CAREER",
      targetType: "CAREER_AI_DRAFT",
      targetId: newDraftId,
      after: { careerPathId: cpid, draftVersion: 1, mode: "CREATE" },
    });
    await conn.commit();
    return { ok: true, status: 201, draftId: newDraftId, draftVersion: 1 };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function discardCareerAiDraft({ actorId, draftId }) {
  const did = Number(draftId);
  if (!Number.isSafeInteger(did) || did <= 0) {
    return { ok: false, status: 400, message: "ID draft tidak valid." };
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [res] = await conn.execute(
      `UPDATE career_field_ai_drafts SET status = 'DISCARDED', updated_by = ? WHERE id = ? AND status = 'DRAFT'`,
      [actorId, did]
    );
    if (res.affectedRows === 0) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Draft aktif tidak ditemukan." };
    }
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_CAREER_AI_DRAFT_DISCARD",
      module: "CAREER",
      targetType: "CAREER_AI_DRAFT",
      targetId: did,
      after: { status: "DISCARDED" },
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
