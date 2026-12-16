import "server-only";

import crypto from "node:crypto";
import path from "node:path";
import pool from "@/lib/db/connection";
import { logAdminAuditWithConn } from "@/lib/admin/audit-service";
import { buildCareerPathAiContext } from "@/lib/admin/career-ai-service";
import { safeJsonParse } from "@/lib/admin/career-ai-draft-service";
import { resolveOrCreateSkillWithConn } from "@/lib/admin/career-question-service";
import {
  deleteStoredFile,
  isVercelBlobUrl,
  uploadStoredFile,
} from "@/lib/storage/blob-storage";

export { getAdminCareerWorkspace } from "@/lib/admin/career-workspace-service";
export {
  getCareerAiDraft,
  saveCareerAiDraft,
  discardCareerAiDraft,
} from "@/lib/admin/career-ai-draft-service";
export {
  createSkill,
  upsertPathSkill,
  removePathSkill,
  saveDiscoveryQuestion,
  saveSkillQuestion,
} from "@/lib/admin/career-question-service";

const UPLOAD_DIR = path.join(process.cwd(), "public", "images", "learning-fields", "uploads");
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 75);
}

function detectImageType(buffer, fileName = "") {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  const ext = path.extname(String(fileName || "")).toLowerCase();
  const isPng =
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isJpg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isWebp =
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP";

  if (isPng && (!ext || ext === ".png")) return "png";
  if (isJpg && (!ext || ext === ".jpg" || ext === ".jpeg")) return "jpg";
  if (isWebp && (!ext || ext === ".webp")) return "webp";
  return null;
}

const IMAGE_MIME_BY_EXT = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
};

async function safeDeleteUploadedImage(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return;
  const isLocalUpload = imageUrl.startsWith("/images/learning-fields/uploads/");
  const isBlobUpload = isVercelBlobUrl(imageUrl);
  if (!isLocalUpload && !isBlobUpload) return;

  const [refs] = await pool.execute(
    `SELECT COUNT(*) AS cnt FROM career_paths WHERE image_url = ?`,
    [imageUrl]
  );
  if (Number(refs[0]?.cnt ?? 0) > 0) return;

  if (isBlobUpload) {
    await deleteStoredFile({
      namespace: "learning-fields/uploads",
      url: imageUrl,
    });
    return;
  }

  const fileName = path.basename(imageUrl);
  if (!fileName || fileName.includes("..")) return;
  await deleteStoredFile({
    namespace: "learning-fields/uploads",
    fileName,
    localDir: UPLOAD_DIR,
  });
}

export async function saveCareerPath({ actorId, id, body }) {
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 120) : "";
  if (name.length < 2) return { ok: false, status: 400, message: "Nama Career Path minimal 2 karakter." };
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const isActive = body?.isActive === false ? 0 : 1;

  if (id) {
    if (!/^\d+$/.test(String(id))) return { ok: false, status: 400, message: "ID Career Path tidak valid." };
    const cpid = Number(id);
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.execute(`SELECT * FROM career_paths WHERE id = ? LIMIT 1 FOR UPDATE`, [cpid]);
      if (!rows[0]) {
        await conn.rollback();
        return { ok: false, status: 404, message: "Career Path tidak ditemukan." };
      }

      await conn.execute(`UPDATE career_paths SET name = ?, description = ?, is_active = ? WHERE id = ?`, [
        name,
        description,
        isActive,
        cpid,
      ]);
      await logAdminAuditWithConn(conn, {
        actorId,
        actorRole: "ADMIN",
        action: "ADMIN_CAREER_PATH_UPDATE",
        module: "CAREER",
        targetType: "CAREER_PATH",
        targetId: cpid,
        before: { name: rows[0].name, isActive: Number(rows[0].is_active) === 1 },
        after: { name, isActive: isActive === 1 },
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

  const slug = slugify(body.slug || name);
  if (!slug) return { ok: false, status: 400, message: "Slug Career Path tidak valid." };
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [exists] = await conn.execute(`SELECT id FROM career_paths WHERE slug = ? LIMIT 1 FOR UPDATE`, [slug]);
    if (exists.length > 0) {
      await conn.rollback();
      return { ok: false, status: 409, message: "Slug Career Path sudah digunakan." };
    }

    const [res] = await conn.execute(
      `INSERT INTO career_paths (slug, name, description, is_active) VALUES (?, ?, ?, ?)`,
      [slug, name, description, isActive]
    );
    const createdId = Number(res.insertId);
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_CAREER_PATH_CREATE",
      module: "CAREER",
      targetType: "CAREER_PATH",
      targetId: createdId,
      after: { slug, name, isActive: isActive === 1 },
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

export async function updateCareerPathImage({ actorId, careerPathId, fileName, fileBuffer }) {
  const cpid = Number(careerPathId);
  if (!Number.isSafeInteger(cpid) || cpid <= 0) {
    return { ok: false, status: 400, message: "ID bidang tidak valid." };
  }
  if (!Buffer.isBuffer(fileBuffer) || fileBuffer.length === 0) {
    return { ok: false, status: 400, message: "File gambar kosong." };
  }
  if (fileBuffer.length > MAX_IMAGE_BYTES) {
    return { ok: false, status: 400, message: "Ukuran gambar maksimal 2 MB." };
  }

  const ext = detectImageType(fileBuffer, fileName);
  if (!ext) {
    return { ok: false, status: 400, message: "Format gambar harus PNG, JPG, atau WEBP yang valid." };
  }

  const [rows] = await pool.execute(`SELECT id, image_url FROM career_paths WHERE id = ? LIMIT 1`, [cpid]);
  if (!rows.length) return { ok: false, status: 404, message: "Bidang karier tidak ditemukan." };
  const oldImageUrl = rows[0].image_url;

  const hash = crypto.createHash("sha256").update(fileBuffer).digest("hex").slice(0, 12);
  const safeName = `field-${cpid}-${hash}.${ext}`;

  const uploaded = await uploadStoredFile({
    namespace: "learning-fields/uploads",
    fileName: safeName,
    buffer: fileBuffer,
    contentType: IMAGE_MIME_BY_EXT[ext] || "application/octet-stream",
    localDir: UPLOAD_DIR,
  });
  const publicUrl =
    uploaded.driver === "blob" && uploaded.url
      ? uploaded.url
      : `/images/learning-fields/uploads/${safeName}`;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute(`UPDATE career_paths SET image_url = ? WHERE id = ?`, [publicUrl, cpid]);
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_CAREER_PATH_IMAGE_UPDATE",
      module: "CAREER",
      targetType: "CAREER_PATH",
      targetId: cpid,
      before: { imageUrl: oldImageUrl || null },
      after: { imageUrl: publicUrl },
    });
    await conn.commit();
  } catch (err) {
    await conn.rollback().catch(() => {});
    // Compensation: clean up newly written file if DB/audit failed
    if (publicUrl !== oldImageUrl) {
      await safeDeleteUploadedImage(publicUrl);
    }
    throw err;
  } finally {
    conn.release();
  }

  if (oldImageUrl && oldImageUrl !== publicUrl) {
    await safeDeleteUploadedImage(oldImageUrl);
  }
  return { ok: true, status: 200, imageUrl: publicUrl };
}

export async function removeCareerPathImage({ actorId, careerPathId }) {
  const cpid = Number(careerPathId);
  if (!Number.isSafeInteger(cpid) || cpid <= 0) {
    return { ok: false, status: 400, message: "ID bidang tidak valid." };
  }
  const conn = await pool.getConnection();
  let oldImageUrl = null;
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute(`SELECT id, image_url FROM career_paths WHERE id = ? LIMIT 1 FOR UPDATE`, [cpid]);
    if (!rows.length) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Bidang karier tidak ditemukan." };
    }
    oldImageUrl = rows[0].image_url;

    await conn.execute(`UPDATE career_paths SET image_url = NULL WHERE id = ?`, [cpid]);
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_CAREER_PATH_IMAGE_REMOVE",
      module: "CAREER",
      targetType: "CAREER_PATH",
      targetId: cpid,
      before: { imageUrl: oldImageUrl || null },
      after: { imageUrl: null },
    });
    await conn.commit();
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }

  if (oldImageUrl) {
    await safeDeleteUploadedImage(oldImageUrl);
  }
  return { ok: true, status: 200 };
}

export async function insertRiasecVersionWithConn(conn, { actorId, careerPathId, scores }) {
  const cpid = Number(careerPathId);
  const [cp] = await conn.execute(`SELECT id FROM career_paths WHERE id = ? LIMIT 1`, [cpid]);
  if (!cp.length) {
    return { ok: false, status: 404, message: "Career Path tidak ditemukan." };
  }

  const [maxRows] = await conn.execute(
    `SELECT COALESCE(MAX(version), 0) AS max_ver FROM path_riasec_profiles WHERE career_path_id = ? FOR UPDATE`,
    [cpid]
  );
  const nextVersion = Number(maxRows[0]?.max_ver ?? 0) + 1;

  await conn.execute(
    `UPDATE path_riasec_profiles SET is_current = 0 WHERE career_path_id = ? AND is_current = 1`,
    [cpid]
  );
  await conn.execute(
    `INSERT INTO path_riasec_profiles
       (career_path_id, version, is_current, created_by, r, i, a, s, e, c)
     VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?, ?)`,
    [cpid, nextVersion, actorId, scores.r, scores.i, scores.a, scores.s, scores.e, scores.c]
  );
  return { ok: true, version: nextVersion };
}

export async function savePathRiasecProfile({ actorId, body }) {
  const cpid = Number(body?.careerPathId);
  if (!Number.isSafeInteger(cpid) || cpid <= 0) {
    return { ok: false, status: 400, message: "Pilih Career Path terlebih dahulu." };
  }

  const dims = ["r", "i", "a", "s", "e", "c"];
  const scores = {};
  for (const d of dims) {
    const val = Number(body?.[d]);
    if (!Number.isInteger(val) || val < 1 || val > 5) {
      return { ok: false, status: 400, message: `Skor ${d.toUpperCase()} wajib bilangan bulat 1–5.` };
    }
    scores[d] = val;
  }

  const conn = await pool.getConnection();
  let nextVersion = 1;
  try {
    await conn.beginTransaction();
    const res = await insertRiasecVersionWithConn(conn, { actorId, careerPathId: cpid, scores });
    if (!res.ok) {
      await conn.rollback();
      return res;
    }
    nextVersion = res.version;
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_CAREER_PATH_RIASEC_VERSION",
      module: "CAREER",
      targetType: "CAREER_PATH",
      targetId: cpid,
      after: { version: nextVersion, ...scores },
    });
    await conn.commit();
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }

  return { ok: true, status: 201, version: nextVersion };
}

export async function applyCareerAiDraft({ actorId, draftId, expectedVersion, acknowledgeStale = false }) {
  const did = Number(draftId);
  const expVer = Number(expectedVersion);
  if (!Number.isSafeInteger(did) || did <= 0 || !Number.isSafeInteger(expVer) || expVer < 1) {
    return { ok: false, status: 400, message: "ID dan versi draft wajib disertakan." };
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Lock draft row & enforce idempotency
    const [draftRows] = await conn.execute(
      `SELECT * FROM career_field_ai_drafts WHERE id = ? FOR UPDATE`,
      [did]
    );
    if (!draftRows.length) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Draft AI tidak ditemukan." };
    }
    const draft = draftRows[0];
    if (draft.status !== "DRAFT" || Number(draft.draft_version) !== expVer) {
      await conn.rollback();
      return {
        ok: false,
        status: 409,
        message:
          draft.status === "APPLIED"
            ? "Draft ini sudah pernah diterapkan sebelumnya."
            : "Draft telah diperbarui oleh Admin lain. Muat ulang draft terbaru.",
      };
    }

    const cpid = Number(draft.career_path_id);
    const currentCtx = await buildCareerPathAiContext(cpid);
    if (
      draft.source_fingerprint &&
      currentCtx?.sourceFingerprint &&
      draft.source_fingerprint !== currentCtx.sourceFingerprint &&
      !acknowledgeStale
    ) {
      await conn.rollback();
      return {
        ok: false,
        status: 409,
        code: "STALE_REFERENCE",
        message:
          "Referensi materi program telah berubah sejak draft dibuat. Klik 'Perbarui Referensi' atau 'Lanjutkan Referensi Lama' sebelum menerapkan konfigurasi.",
      };
    }

    const riasec = safeJsonParse(draft.riasec_draft, null);
    const skillsDraft = safeJsonParse(draft.skills_draft, []);
    const questionsDraft = safeJsonParse(draft.questions_draft, {});

    // 2. Validate RIASEC
    const dims = ["r", "i", "a", "s", "e", "c"];
    const riasecScores = {};
    for (const d of dims) {
      const v = Number(riasec?.[d]);
      if (!Number.isInteger(v) || v < 1 || v > 5) {
        await conn.rollback();
        return { ok: false, status: 400, message: `Skor RIASEC ${d.toUpperCase()} wajib bilangan bulat 1–5.` };
      }
      riasecScores[d] = v;
    }

    // Validate Target Skills
    if (!Array.isArray(skillsDraft) || skillsDraft.length === 0) {
      await conn.rollback();
      return { ok: false, status: 400, message: "Minimal harus ada 1 Target Skill sebelum diterapkan." };
    }

    // Deterministic sort by lowercase name to prevent deadlocks across concurrent applies
    const sortedSkills = [...skillsDraft].sort((a, b) =>
      String(a?.name || "").toLowerCase().localeCompare(String(b?.name || "").toLowerCase())
    );

    const seenSkillNames = new Set();
    for (const sk of sortedSkills) {
      const cleanName = String(sk?.name || "").trim();
      const key = cleanName.toLowerCase();
      if (cleanName.length < 2) {
        await conn.rollback();
        return { ok: false, status: 400, message: "Nama skill minimal 2 karakter." };
      }
      if (seenSkillNames.has(key)) {
        await conn.rollback();
        return { ok: false, status: 400, message: `Skill "${cleanName}" duplikat di dalam draft.` };
      }
      seenSkillNames.add(key);

      const qList = Array.isArray(questionsDraft?.[sk.key || sk.name])
        ? questionsDraft[sk.key || sk.name]
        : Array.isArray(questionsDraft?.[cleanName])
          ? questionsDraft[cleanName]
          : [];
      for (let i = 0; i < qList.length; i += 1) {
        const q = qList[i];
        const qText = String(q?.questionText || "").trim();
        const opts = Array.isArray(q?.options) ? q.options.map((o) => String(o || "").trim()).filter(Boolean) : [];
        const cIdx = Number(q?.correctIndex);
        const exp = String(q?.explanation || "").trim();
        const w = Number(q?.weight ?? 1);
        if (qText.length < 5 || opts.length !== 4 || !Number.isInteger(cIdx) || cIdx < 0 || cIdx > 3 || !exp || !Number.isInteger(w) || w < 1 || w > 10) {
          await conn.rollback();
          return {
            ok: false,
            status: 400,
            message: `Soal ke-${i + 1} pada skill "${cleanName}" tidak valid (wajib 4 opsi, 1 jawaban benar, bobot 1-10, dan pembahasan).`,
          };
        }
      }
    }

    // 3. Insert RIASEC version
    const riasecRes = await insertRiasecVersionWithConn(conn, {
      actorId,
      careerPathId: cpid,
      scores: riasecScores,
    });
    if (!riasecRes.ok) {
      await conn.rollback();
      return riasecRes;
    }

    // 4. Resolve/Create Skills & Upsert path_skills & Insert Questions
    const appliedSkillIds = [];
    let insertedQuestionsCount = 0;

    for (const sk of sortedSkills) {
      const cleanName = String(sk.name || "").trim();
      let skillId = null;
      if (sk.matchedSkillId && Number.isInteger(Number(sk.matchedSkillId))) {
        const [chk] = await conn.execute(`SELECT id FROM skills WHERE id = ? LIMIT 1 FOR UPDATE`, [
          Number(sk.matchedSkillId),
        ]);
        if (chk.length > 0) skillId = Number(chk[0].id);
      }
      if (!skillId) {
        skillId = await resolveOrCreateSkillWithConn(conn, cleanName);
      }
      appliedSkillIds.push(skillId);

      const skillType = sk.skillType === "SUPPORT" ? "SUPPORT" : "CORE";
      const targetLevel = Math.min(5, Math.max(1, Math.round(Number(sk.targetLevel || 4))));
      const rawWeight = Number(sk.weight ?? 1);
      const pathWeight = Number.isFinite(rawWeight) ? Math.min(99.99, Math.max(0.1, Math.round(rawWeight * 100) / 100)) : 1;

      await conn.execute(
        `INSERT INTO path_skills (career_path_id, skill_id, skill_type, target_level, weight)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           skill_type = VALUES(skill_type),
           target_level = VALUES(target_level),
           weight = VALUES(weight)`,
        [cpid, skillId, skillType, targetLevel, pathWeight]
      );

      const qList = Array.isArray(questionsDraft?.[sk.key || sk.name])
        ? questionsDraft[sk.key || sk.name]
        : Array.isArray(questionsDraft?.[cleanName])
          ? questionsDraft[cleanName]
          : [];

      for (const q of qList) {
        const qText = String(q.questionText).trim();
        const opts = q.options.map((o) => String(o).trim().slice(0, 500));
        const cIdx = Number(q.correctIndex);
        const diff = ["beginner", "intermediate", "advanced"].includes(q.difficulty)
          ? q.difficulty
          : "intermediate";
        const w = Math.round(Number(q.weight ?? 1));
        const exp = String(q.explanation).trim();
        const ctxCpId = q.contextCareerPathId === null ? null : cpid;

        const [qIns] = await conn.execute(
          `INSERT INTO skill_questions (skill_id, context_career_path_id, question_text, is_active, weight)
           VALUES (?, ?, ?, 1, ?)`,
          [skillId, ctxCpId, qText, w]
        );
        const qid = Number(qIns.insertId);
        await conn.execute(
          `INSERT INTO skill_question_meta (skill_question_id, difficulty, explanation) VALUES (?, ?, ?)`,
          [qid, diff, exp]
        );
        for (let i = 0; i < 4; i += 1) {
          await conn.execute(
            `INSERT INTO skill_question_options (skill_question_id, option_text, position, is_correct)
             VALUES (?, ?, ?, ?)`,
            [qid, opts[i], i + 1, i === cIdx ? 1 : 0]
          );
        }
        insertedQuestionsCount += 1;
      }
    }

    // 4b. Safely synchronize removed path_skills without breaking historical assessment FKs
    const appliedSkillIdSet = new Set(appliedSkillIds.map((id) => Number(id)));
    const [existingPathSkills] = await conn.execute(
      `SELECT skill_id FROM path_skills WHERE career_path_id = ?`,
      [cpid]
    );
    const removedSkillIds = [];
    const preservedLegacySkillIds = [];

    for (const row of existingPathSkills) {
      const sid = Number(row.skill_id);
      if (appliedSkillIdSet.has(sid)) continue;

      const [[depRow]] = await conn.execute(
        `SELECT (
           (SELECT COUNT(*) FROM skill_assessment_question_snapshots WHERE career_path_id = ? AND skill_id = ?) +
           (SELECT COUNT(*) FROM skill_assessment_results WHERE career_path_id = ? AND skill_id = ?) +
           (SELECT COUNT(*) FROM skill_prerequisites WHERE career_path_id = ? AND (skill_id = ? OR prerequisite_skill_id = ?)) +
           (SELECT COUNT(*) FROM modules WHERE career_path_id = ? AND primary_skill_id = ?)
         ) AS dep_count`,
        [cpid, sid, cpid, sid, cpid, sid, sid, cpid, sid]
      );

      if (Number(depRow?.dep_count || 0) === 0) {
        await conn.execute(
          `DELETE FROM path_skills WHERE career_path_id = ? AND skill_id = ?`,
          [cpid, sid]
        );
        removedSkillIds.push(sid);
      } else {
        preservedLegacySkillIds.push(sid);
      }
    }

    // 5. Mark draft APPLIED with optimistic locking check
    const [markRes] = await conn.execute(
      `UPDATE career_field_ai_drafts
       SET status = 'APPLIED', applied_at = NOW(), draft_version = draft_version + 1, updated_by = ?
       WHERE id = ? AND status = 'DRAFT' AND draft_version = ?`,
      [actorId, did, expVer]
    );
    if (markRes.affectedRows !== 1) {
      await conn.rollback();
      return { ok: false, status: 409, message: "Konflik saat menerapkan draft." };
    }

    // 6. Atomic Audit Log inside the exact same transaction
    await logAdminAuditWithConn(conn, {
      actorId,
      action: "ADMIN_CAREER_AI_DRAFT_APPLY",
      module: "CAREER",
      targetType: "CAREER_PATH",
      targetId: cpid,
      after: {
        draftId: did,
        riasecVersion: riasecRes.version,
        skillCount: appliedSkillIds.length,
        insertedQuestionsCount,
        removedSkillIds,
        preservedLegacySkillIds,
      },
    });

    await conn.commit();
    return {
      ok: true,
      status: 200,
      careerPathId: cpid,
      riasecVersion: riasecRes.version,
      skillCount: appliedSkillIds.length,
      insertedQuestionsCount,
      removedSkillIds,
      preservedLegacySkillIds,
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
