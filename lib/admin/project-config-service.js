import "server-only";
import pool from "@/lib/db/connection";
import { ensureProjectTables } from "@/lib/projects/project-schema";
import { logAdminAuditWithConn } from "@/lib/admin/audit-service";

const ALLOWED_MODES = new Set(["LINK_OR_FILE", "LINK_ONLY", "FILE_ONLY"]);
const SUPPORTED_EXTS = new Set(["pdf", "zip"]);

function normalizeUrlOrNull(raw) {
  if (typeof raw !== "string" || !raw.trim()) return { ok: true, value: null };
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { ok: false };
    }
    return { ok: true, value: parsed.toString().slice(0, 500) };
  } catch {
    return { ok: false };
  }
}

export async function getAdminProgramProjectConfig(programId) {
  await ensureProjectTables();
  const pid = Number(programId);
  if (!Number.isInteger(pid) || pid <= 0) {
    return { ok: false, status: 400, message: "Program tidak valid." };
  }

  const [progRows] = await pool.execute(
    `SELECT id, title, slug FROM programs WHERE id = ? LIMIT 1`,
    [pid]
  );
  const prog = progRows[0];
  if (!prog) return { ok: false, status: 404, message: "Program tidak ditemukan." };

  const [projRows] = await pool.execute(
    `SELECT * FROM program_projects WHERE program_id = ? LIMIT 1`,
    [pid]
  );
  const project = projRows[0] || null;

  let rubrics = [];
  let submissionCount = 0;
  if (project) {
    const [rubRows] = await pool.execute(
      `SELECT id, name, description, weight_percent, position, rubric_version
       FROM program_project_rubrics
       WHERE project_id = ? AND is_active = 1
       ORDER BY position ASC, id ASC`,
      [project.id]
    );
    rubrics = rubRows.map((r) => ({
      id: Number(r.id),
      name: r.name,
      description: r.description || "",
      weightPercent: Number(r.weight_percent),
      position: Number(r.position),
      rubricVersion: Number(r.rubric_version ?? 1),
    }));

    const [[cntRow]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM program_project_submissions WHERE project_id = ?`,
      [project.id]
    );
    submissionCount = Number(cntRow?.total ?? 0);
  }

  return {
    ok: true,
    status: 200,
    data: {
      program: { id: Number(prog.id), title: prog.title, slug: prog.slug },
      project: project
        ? {
            id: Number(project.id),
            title: project.title,
            brief: project.brief,
            instructions: project.instructions || "",
            submissionRules: project.submission_rules || "",
            submissionMode: project.submission_mode || "LINK_OR_FILE",
            allowedExtensions: project.allowed_extensions || "pdf,zip",
            maxFileMb: Number(project.max_file_mb ?? 5),
            referenceUrl: project.reference_url || "",
            passingScore: Number(project.passing_score ?? 75),
            activeRubricVersion: Number(project.active_rubric_version ?? 1),
            isActive: Boolean(project.is_active),
            submissionCount,
          }
        : null,
      rubrics,
    },
  };
}

export async function saveAdminProgramProjectConfig({ programId, payload, adminUserId }) {
  await ensureProjectTables();
  const pid = Number(programId);
  if (!Number.isInteger(pid) || pid <= 0) {
    return { ok: false, status: 400, message: "Program tidak valid." };
  }

  const title = typeof payload?.title === "string" ? payload.title.trim() : "";
  const brief = typeof payload?.brief === "string" ? payload.brief.trim() : "";
  const instructions = typeof payload?.instructions === "string" ? payload.instructions.trim().slice(0, 5000) : "";
  const submissionRules = typeof payload?.submissionRules === "string" ? payload.submissionRules.trim().slice(0, 500) : "";
  const submissionMode = ALLOWED_MODES.has(payload?.submissionMode)
    ? payload.submissionMode
    : "LINK_OR_FILE";

  const extTokens = String(payload?.allowedExtensions || "pdf,zip")
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter((x) => SUPPORTED_EXTS.has(x));
  const allowedExtensions = extTokens.length ? [...new Set(extTokens)].join(",") : "pdf,zip";

  const maxFileMb = Number(payload?.maxFileMb ?? 5);
  if (!Number.isInteger(maxFileMb) || maxFileMb < 1 || maxFileMb > 20) {
    return { ok: false, status: 400, message: "Batas ukuran file harus antara 1 sampai 20 MB." };
  }

  const refCheck = normalizeUrlOrNull(payload?.referenceUrl);
  if (!refCheck.ok) {
    return { ok: false, status: 400, message: "Link referensi harus berupa URL http:// atau https:// yang valid." };
  }

  const passingScore = Number(payload?.passingScore ?? 75);
  if (!Number.isInteger(passingScore) || passingScore < 1 || passingScore > 100) {
    return { ok: false, status: 400, message: "Ambang batas kelulusan harus antara 1 sampai 100." };
  }

  if (title.length < 4 || title.length > 180) {
    return { ok: false, status: 400, message: "Judul Final Project wajib diisi (4–180 karakter)." };
  }
  if (brief.length < 20 || brief.length > 5000) {
    return { ok: false, status: 400, message: "Deskripsi / brief project wajib diisi (20–5000 karakter)." };
  }

  const rawRubrics = Array.isArray(payload?.rubrics) ? payload.rubrics : [];
  if (rawRubrics.length < 1) {
    return { ok: false, status: 400, message: "Rubrik penilaian minimal memiliki 1 kriteria." };
  }

  const cleanRubrics = [];
  let weightSum = 0;
  for (let i = 0; i < rawRubrics.length; i += 1) {
    const r = rawRubrics[i] || {};
    const name = typeof r.name === "string" ? r.name.trim().slice(0, 140) : "";
    const description = typeof r.description === "string" ? r.description.trim() : "";
    const weightPercent = Number(r.weightPercent);
    if (name.length < 2) {
      return { ok: false, status: 400, message: `Nama kriteria ke-${i + 1} minimal 2 karakter.` };
    }
    if (!Number.isInteger(weightPercent) || weightPercent < 1 || weightPercent > 100) {
      return { ok: false, status: 400, message: `Bobot kriteria "${name}" harus berupa bilangan bulat 1–100.` };
    }
    weightSum += weightPercent;
    cleanRubrics.push({ name, description, weightPercent, position: i + 1 });
  }
  if (weightSum !== 100) {
    return {
      ok: false,
      status: 400,
      message: `Total bobot seluruh kriteria rubrik wajib 100% (saat ini ${weightSum}%).`,
    };
  }

  const isActive = payload?.isActive === false ? 0 : 1;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [progRows] = await conn.execute(`SELECT id FROM programs WHERE id = ? LIMIT 1`, [pid]);
    if (!progRows.length) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Program tidak ditemukan." };
    }

    const [projRows] = await conn.execute(
      `SELECT * FROM program_projects WHERE program_id = ? LIMIT 1 FOR UPDATE`,
      [pid]
    );

    let projectId;
    let nextRubricVersion = 1;
    let beforeState = null;

    if (!projRows.length) {
      const [ins] = await conn.execute(
        `INSERT INTO program_projects
           (program_id, title, brief, instructions, submission_rules, submission_mode,
            allowed_extensions, max_file_mb, reference_url, passing_score, active_rubric_version, is_active, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        [
          pid,
          title,
          brief,
          instructions || null,
          submissionRules || null,
          submissionMode,
          allowedExtensions,
          maxFileMb,
          refCheck.value,
          passingScore,
          isActive,
          Number(adminUserId),
        ]
      );
      projectId = Number(ins.insertId);
      for (const item of cleanRubrics) {
        await conn.execute(
          `INSERT INTO program_project_rubrics
             (project_id, name, description, weight_percent, position, rubric_version, is_active)
           VALUES (?, ?, ?, ?, ?, 1, 1)`,
          [projectId, item.name, item.description || null, item.weightPercent, item.position]
        );
      }
    } else {
      const existing = projRows[0];
      projectId = Number(existing.id);
      const currentVersion = Number(existing.active_rubric_version ?? 1);

      const [activeRubrics] = await conn.execute(
        `SELECT name, description, weight_percent, position
         FROM program_project_rubrics
         WHERE project_id = ? AND is_active = 1
         ORDER BY position ASC, id ASC`,
        [projectId]
      );

      beforeState = {
        title: existing.title,
        passingScore: Number(existing.passing_score),
        submissionMode: existing.submission_mode,
        activeRubricVersion: currentVersion,
        isActive: Boolean(existing.is_active),
        rubricCount: activeRubrics.length,
      };

      const rubricsChanged =
        activeRubrics.length !== cleanRubrics.length ||
        activeRubrics.some(
          (oldR, idx) =>
            oldR.name !== cleanRubrics[idx].name ||
            (oldR.description || "") !== cleanRubrics[idx].description ||
            Number(oldR.weight_percent) !== cleanRubrics[idx].weightPercent
        );

      nextRubricVersion = rubricsChanged ? currentVersion + 1 : currentVersion;

      await conn.execute(
        `UPDATE program_projects
         SET title = ?, brief = ?, instructions = ?, submission_rules = ?,
             submission_mode = ?, allowed_extensions = ?, max_file_mb = ?,
             reference_url = ?, passing_score = ?, active_rubric_version = ?, is_active = ?
         WHERE id = ?`,
        [
          title,
          brief,
          instructions || null,
          submissionRules || null,
          submissionMode,
          allowedExtensions,
          maxFileMb,
          refCheck.value,
          passingScore,
          nextRubricVersion,
          isActive,
          projectId,
        ]
      );

      if (rubricsChanged) {
        // Non-destructive versioning: archive old rubric rows instead of deleting them
        await conn.execute(
          `UPDATE program_project_rubrics SET is_active = 0 WHERE project_id = ? AND is_active = 1`,
          [projectId]
        );
        for (const item of cleanRubrics) {
          await conn.execute(
            `INSERT INTO program_project_rubrics
               (project_id, name, description, weight_percent, position, rubric_version, is_active)
             VALUES (?, ?, ?, ?, ?, ?, 1)`,
            [
              projectId,
              item.name,
              item.description || null,
              item.weightPercent,
              item.position,
              nextRubricVersion,
            ]
          );
        }
      }
    }

    const afterState = {
      projectId,
      title,
      passingScore,
      submissionMode,
      activeRubricVersion: nextRubricVersion,
      isActive: Boolean(isActive),
      rubricCount: cleanRubrics.length,
    };

    await logAdminAuditWithConn(conn, {
      actorId: adminUserId,
      actorRole: "ADMIN",
      action: "UPDATE_FINAL_PROJECT_RUBRIC",
      module: "LEARNING_ADMIN",
      targetType: "PROGRAM_PROJECT",
      targetId: projectId,
      before: beforeState,
      after: afterState,
      status: "SUCCESS",
    });

    await conn.commit();
    return {
      ok: true,
      status: 200,
      before: beforeState,
      after: afterState,
    };
  } catch (error) {
    await conn.rollback().catch(() => {});
    throw error;
  } finally {
    conn.release();
  }
}
