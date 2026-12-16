import "server-only";

import path from "node:path";
import { randomUUID } from "node:crypto";
import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { ensureProjectTables } from "@/lib/projects/project-schema";
import { isMentorAssignedToProgram } from "@/lib/mentor/assignment-service";
import { syncUserSubscriptionAccess } from "@/lib/subscriptions/subscription-access-service";
import { getProgramProgressSnapshot } from "@/lib/programs/progress-service";
import { recordUserActivity } from "@/lib/activity/log-activity";
import {
  createNotificationIdempotent,
  notifyUsersByRole,
} from "@/lib/notifications/notification-service";
import {
  deleteStoredFile,
  readStoredFile,
  uploadStoredFile,
} from "@/lib/storage/blob-storage";

const SUBMISSION_DIR = path.join(process.cwd(), "storage", "project-submissions");

function toIso(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

function parseJson(raw, fallback = null) {
  if (!raw) return fallback;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function detectSubmissionFileSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return null;
  // PDF: %PDF-
  if (buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return { ext: "pdf", mimeType: "application/pdf" };
  }
  // ZIP (PK\x03\x04 or PK\x05\x06)
  if (buffer[0] === 0x50 && buffer[1] === 0x4b && (buffer[2] === 0x03 || buffer[2] === 0x05)) {
    return { ext: "zip", mimeType: "application/zip" };
  }
  return null;
}

function normalizeHttpUrl(raw) {
  if (typeof raw !== "string" || !raw.trim()) return null;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.toString().slice(0, 500);
  } catch {
    return null;
  }
}

export async function listLearnerProjectCatalog(userId) {
  const uid = Number(userId);
  await ensureProjectTables();
  await syncUserSubscriptionAccess(uid);

  const [programRows, rubricRows, submissionRows] = await Promise.all([
    query(
      `SELECT DISTINCT
         p.id AS program_id, p.slug AS program_slug, p.title AS program_title,
         p.is_active AS program_is_active,
         p.category_label, p.image_url,
         pp.id AS project_id, pp.title AS project_title, pp.brief, pp.submission_rules, pp.passing_score,
         pp.is_active AS project_is_active,
         (SELECT COUNT(*) FROM program_lessons pl
          JOIN program_stages ps ON ps.id = pl.stage_id
          WHERE ps.program_id = p.id
            AND COALESCE(pl.content_status, 'PUBLISHED') = 'PUBLISHED'
            AND COALESCE(pl.is_required, 1) = 1) AS total_lessons,
         (SELECT COUNT(DISTINCT plp.lesson_id) FROM program_lesson_progress plp
          JOIN program_lessons pl ON pl.id = plp.lesson_id
          JOIN program_stages ps ON ps.id = pl.stage_id
          WHERE plp.user_id = ? AND ps.program_id = p.id
            AND COALESCE(pl.content_status, 'PUBLISHED') = 'PUBLISHED'
            AND COALESCE(pl.is_required, 1) = 1
            AND plp.status = 'COMPLETED') AS completed_lessons,
         (SELECT COUNT(*) FROM program_stages ps WHERE ps.program_id = p.id) AS total_stages,
         (SELECT COUNT(DISTINCT psp.stage_id) FROM program_stage_progress psp
          JOIN program_stages ps ON ps.id = psp.stage_id
          WHERE psp.user_id = ? AND ps.program_id = p.id AND psp.stage_completed = 1) AS completed_stages,
         (SELECT c.public_verification_token FROM certificates c
          WHERE c.user_id = ? AND c.program_id = p.id AND c.status = 'ISSUED'
          ORDER BY c.issued_at DESC, c.id DESC LIMIT 1) AS certificate_token
       FROM programs p
       JOIN program_projects pp ON pp.program_id = p.id
       LEFT JOIN enrollments e ON e.program_id = p.id AND e.user_id = ? AND e.status IN ('ACTIVE', 'COMPLETED')
       WHERE (
         (e.id IS NOT NULL AND p.is_active = 1 AND pp.is_active = 1)
         OR EXISTS (
           SELECT 1 FROM program_project_submissions s
           WHERE s.user_id = ? AND s.program_id = p.id AND s.project_id = pp.id
         )
       )
       ORDER BY p.id ASC`,
      [uid, uid, uid, uid, uid]
    ),
    query(
      `SELECT r.id, r.project_id, r.name, r.description, r.weight_percent, r.position
       FROM program_project_rubrics r
       WHERE r.is_active = 1
       ORDER BY r.project_id ASC, r.position ASC, r.id ASC`,
      []
    ),
    query(
      `SELECT s.*,
              COALESCE(mp.full_name, mu.email) AS mentor_name
       FROM program_project_submissions s
       LEFT JOIN users mu ON mu.id = COALESCE(s.reviewed_by, s.assigned_mentor_id)
       LEFT JOIN profiles mp ON mp.user_id = mu.id
       WHERE s.user_id = ?
       ORDER BY s.project_id ASC, s.attempt_no DESC, s.id DESC`,
      [uid]
    ),
  ]);

  const rubricsByProject = new Map();
  for (const r of rubricRows) {
    const pid = Number(r.project_id);
    if (!rubricsByProject.has(pid)) rubricsByProject.set(pid, []);
    rubricsByProject.get(pid).push({
      id: Number(r.id),
      name: r.name,
      description: r.description || "",
      weightPercent: Number(r.weight_percent),
      position: Number(r.position),
    });
  }

  const submissionsByProject = new Map();
  for (const s of submissionRows) {
    const pid = Number(s.project_id);
    if (!submissionsByProject.has(pid)) submissionsByProject.set(pid, []);
    const snap = parseJson(s.rubric_snapshot_json, null);
    const snapCriteria =
      snap && Array.isArray(snap.criteria) && snap.criteria.length > 0
        ? snap.criteria.map((c, idx) => ({
            id: Number(c.id),
            name: c.name,
            description: c.description || "",
            weightPercent: Number(c.weightPercent ?? c.weight_percent ?? 0),
            position: Number(c.position ?? idx + 1),
          }))
        : null;
    const snapPassingScore =
      snap && snap.passingScore !== undefined && snap.passingScore !== null
        ? Number(snap.passingScore)
        : null;
    submissionsByProject.get(pid).push({
      id: Number(s.id),
      attemptNo: Number(s.attempt_no),
      linkUrl: s.link_url || "",
      hasFile: Boolean(s.file_storage_key),
      fileName: s.file_original_name || "",
      fileSizeBytes: Number(s.file_size_bytes || 0),
      note: s.note || "",
      status: s.status,
      totalScore: s.total_score === null ? null : Number(s.total_score),
      projectTitleSnapshot: s.project_title_snapshot || null,
      passingScore: snapPassingScore,
      rubricVersion: s.rubric_version
        ? Number(s.rubric_version)
        : snap?.rubricVersion ?? snap?.version ?? null,
      rubricSnapshot: snap,
      rubrics: snapCriteria,
      feedback: s.feedback || "",
      criterionScores: parseJson(s.criterion_scores_json, []),
      mentorName: s.mentor_name || null,
      reviewedAt: toIso(s.reviewed_at),
      submittedAt: toIso(s.submitted_at),
    });
  }

  const items = programRows.map((row) => {
    const projectId = Number(row.project_id);
    const totalLessons = Number(row.total_lessons ?? 0);
    const completedLessons = Number(row.completed_lessons ?? 0);
    const totalStages = Number(row.total_stages ?? 0);
    const completedStages = Number(row.completed_stages ?? 0);
    const allStagesCompleted = totalStages > 0 && completedStages >= totalStages;
    const allLessonsCompleted = totalLessons > 0 && completedLessons >= totalLessons;
    const isUnlocked = allLessonsCompleted && (totalStages === 0 || allStagesCompleted);
    const history = submissionsByProject.get(projectId) || [];
    const latest = history[0] || null;
    return {
      programId: Number(row.program_id),
      programSlug: row.program_slug,
      programTitle: row.program_title,
      categoryLabel: row.category_label || "Program Belajar",
      imageUrl: row.image_url || "",
      projectId,
      projectTitle: row.project_title,
      brief: row.brief,
      submissionRules: row.submission_rules || "",
      passingScore: Number(row.passing_score ?? 75),
      totalLessons,
      completedLessons,
      totalStages,
      completedStages,
      allStagesCompleted,
      allLessonsCompleted,
      isUnlocked,
      certificateIssued: Boolean(row.certificate_token),
      certificateToken: row.certificate_token || null,
      rubrics: rubricsByProject.get(projectId) || [],
      latestStatus: latest ? latest.status : isUnlocked ? "NOT_SUBMITTED" : "LOCKED",
      latestSubmission: latest,
      submissions: history.map((sub) => ({
        ...sub,
        projectTitle: sub.projectTitleSnapshot || row.project_title,
      })),
    };
  });

  const summary = {
    total: items.length,
    notSubmitted: items.filter((i) => i.latestStatus === "NOT_SUBMITTED").length,
    pendingReview: items.filter((i) => i.latestStatus === "SUBMITTED" || i.latestStatus === "IN_REVIEW").length,
    revisionNeeded: items.filter((i) => i.latestStatus === "REVISION_NEEDED").length,
    approved: items.filter((i) => i.latestStatus === "APPROVED").length,
  };

  return { summary, items };
}

export async function submitLearnerProject({ userId, programId, linkUrl, note, file }) {
  const uid = Number(userId);
  const progId = Number(programId);
  if (!Number.isInteger(progId) || progId <= 0) {
    return { ok: false, status: 400, message: "Program tidak valid." };
  }

  await ensureProjectTables();
  await syncUserSubscriptionAccess(uid);

  const [accessRows] = await pool.execute(
    `SELECT p.id AS program_id, p.title AS program_title, pp.id AS project_id,
            pp.title AS project_title, pp.submission_mode, pp.allowed_extensions, pp.max_file_mb,
            pp.passing_score, pp.active_rubric_version
     FROM programs p
     JOIN program_projects pp ON pp.program_id = p.id AND pp.is_active = 1
     JOIN enrollments e ON e.program_id = p.id AND e.user_id = ? AND e.status IN ('ACTIVE', 'COMPLETED')
     WHERE p.id = ? AND p.is_active = 1
     LIMIT 1`,
    [uid, progId]
  );
  if (!accessRows.length) {
    return { ok: false, status: 403, message: "Anda belum memiliki akses aktif pada program ini." };
  }
  const project = accessRows[0];

  const progressSnapshot = await getProgramProgressSnapshot(uid, progId);
  if (!progressSnapshot.allLearningCompleted) {
    return {
      ok: false,
      status: 409,
      message:
        "Final Project masih terkunci. Selesaikan seluruh materi, tahap pembelajaran, dan kuis wajib terlebih dahulu.",
    };
  }

  const cleanLink = linkUrl ? normalizeHttpUrl(linkUrl) : null;
  if (linkUrl && linkUrl.trim() && !cleanLink) {
    return { ok: false, status: 400, message: "Tautan project harus berupa URL http:// atau https:// yang valid." };
  }

  let fileMeta = null;
  let fileBuffer = null;
  const maxFileBytes = Math.min(Math.max(Number(project.max_file_mb ?? 5), 1), 20) * 1024 * 1024;
  const allowedExtSet = new Set(
    String(project.allowed_extensions || "pdf,zip")
      .split(",")
      .map((x) => x.trim().toLowerCase())
      .filter(Boolean)
  );
  const submissionMode = project.submission_mode || "LINK_OR_FILE";

  if (file && typeof file.arrayBuffer === "function" && file.size > 0) {
    fileBuffer = Buffer.from(await file.arrayBuffer());
    if (fileBuffer.length > maxFileBytes) {
      return {
        ok: false,
        status: 400,
        message: `Ukuran file lampiran maksimal ${Math.round(maxFileBytes / (1024 * 1024))} MB.`,
      };
    }
    const detected = detectSubmissionFileSignature(fileBuffer);
    if (!detected || (allowedExtSet.size > 0 && !allowedExtSet.has(detected.ext))) {
      return {
        ok: false,
        status: 400,
        message: `Format file tidak sesuai. Format yang diizinkan: ${[...allowedExtSet].join(", ").toUpperCase()}.`,
      };
    }
    const safeOrig = String(file.name || `project.${detected.ext}`)
      .replace(/[^\w.\-() ]+/g, "_")
      .slice(0, 255);
    fileMeta = {
      storageKey: `sub-u${uid}-${randomUUID()}.${detected.ext}`,
      originalName: safeOrig,
      mimeType: detected.mimeType,
      sizeBytes: fileBuffer.length,
    };
  }

  if (submissionMode === "LINK_ONLY" && !cleanLink) {
    return { ok: false, status: 400, message: "Program ini mewajibkan pengumpulan berupa tautan (HTTPS)." };
  }
  if (submissionMode === "FILE_ONLY" && !fileMeta) {
    return { ok: false, status: 400, message: "Program ini mewajibkan pengumpulan berupa unggahan file." };
  }
  if (!cleanLink && !fileMeta) {
    return {
      ok: false,
      status: 400,
      message: "Sertakan minimal tautan project (HTTPS) atau unggah file lampiran.",
    };
  }

  const [existingRows] = await pool.execute(
    `SELECT id, attempt_no, status, assigned_mentor_id, reviewed_by
     FROM program_project_submissions
     WHERE user_id = ? AND project_id = ?
     ORDER BY attempt_no DESC, id DESC
     LIMIT 1`,
    [uid, project.project_id]
  );

  const latest = existingRows[0];
  if (latest && (latest.status === "SUBMITTED" || latest.status === "IN_REVIEW")) {
    return {
      ok: false,
      status: 409,
      message: "Pengumpulan sebelumnya masih menunggu atau sedang direview oleh Mentor.",
    };
  }
  if (latest && latest.status === "APPROVED") {
    return {
      ok: false,
      status: 409,
      message: "Project ini sudah berstatus Lulus (APPROVED). Anda dapat langsung mengklaim sertifikat.",
    };
  }

  const nextAttempt = latest ? Number(latest.attempt_no) + 1 : 1;
  const cleanNote = typeof note === "string" ? note.trim().slice(0, 2000) : "";
  if (cleanNote.length < 10) {
    return {
      ok: false,
      status: 400,
      message: "Ringkasan dokumentasi / catatan proyek wajib diisi minimal 10 karakter agar Mentor dapat meninjau karya Anda.",
    };
  }

  let uploadedAttachment = null;
  if (fileMeta && fileBuffer) {
    uploadedAttachment = await uploadStoredFile({
      namespace: "project-submissions",
      fileName: fileMeta.storageKey,
      buffer: fileBuffer,
      contentType: fileMeta.mimeType,
      localDir: SUBMISSION_DIR,
    });
  }

  const [activeRubricRows] = await pool.execute(
    `SELECT id, name, description, weight_percent, position, rubric_version
     FROM program_project_rubrics
     WHERE project_id = ? AND is_active = 1
     ORDER BY position ASC, id ASC`,
    [project.project_id]
  );
  const snapshotVersion = Number(
    project.active_rubric_version ?? activeRubricRows[0]?.rubric_version ?? 1
  );
  const snapshotPassingScore = Number(project.passing_score ?? 75);
  const rubricSnapshot = {
    rubricVersion: snapshotVersion,
    version: snapshotVersion,
    passingScore: snapshotPassingScore,
    criteria: activeRubricRows.map((r, idx) => ({
      id: Number(r.id),
      name: r.name,
      description: r.description || "",
      weightPercent: Number(r.weight_percent),
      position: Number(r.position ?? idx + 1),
    })),
  };

  try {
    const [res] = await pool.execute(
      `INSERT INTO program_project_submissions
         (project_id, project_title_snapshot, program_id, user_id, attempt_no, link_url, file_storage_key, file_original_name, file_mime_type, file_size_bytes, note, status, rubric_version, rubric_snapshot_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'SUBMITTED', ?, CAST(? AS JSON))`,
      [
        project.project_id,
        project.project_title ? String(project.project_title).slice(0, 180) : null,
        progId,
        uid,
        nextAttempt,
        cleanLink,
        fileMeta?.storageKey || null,
        fileMeta?.originalName || null,
        fileMeta?.mimeType || null,
        fileMeta?.sizeBytes || null,
        cleanNote || null,
        snapshotVersion,
        JSON.stringify(rubricSnapshot),
      ]
    );

    const submissionId = Number(res.insertId);
    await recordUserActivity({
      userId: uid,
      activityType: "PROJECT_SUBMITTED",
      title: `Mengumpulkan Project: ${project.program_title}`,
      detail: `Attempt #${nextAttempt}`,
      targetType: "PROJECT_SUBMISSION",
      targetId: submissionId,
      dedupeKey: `project_sub:${submissionId}`,
      dedupeWindowSeconds: 0,
    });

    const previousMentorId = latest?.reviewed_by || latest?.assigned_mentor_id || null;
    if (nextAttempt > 1 && previousMentorId) {
      await createNotificationIdempotent({
        userId: Number(previousMentorId),
        type: "PROJECT_REVISION_SUBMITTED",
        title: `Revisi Final Project Masuk: ${project.program_title}`,
        body: `Peserta mengirimkan revisi (Attempt #${nextAttempt}) untuk submission yang Anda tinjau sebelumnya.`,
        linkUrl: "/mentor/reviews",
        eventKey: `mentor_proj_rev:${submissionId}`,
        referenceType: "PROJECT_SUBMISSION",
        referenceId: submissionId,
      });
    } else {
      await notifyUsersByRole({
        role: "MENTOR",
        verifiedMentorsOnly: true,
        programId: progId,
        type: "PROJECT_NEW_SUBMISSION",
        title: `Final Project Baru: ${project.program_title}`,
        body: `Ada pengumpulan Final Project baru (Attempt #${nextAttempt}) yang siap ditinjau di Antrean Review.`,
        linkUrl: "/mentor/reviews",
        eventKeyPrefix: `mentor_proj_new:${submissionId}`,
        referenceType: "PROJECT_SUBMISSION",
        referenceId: submissionId,
      });
    }

    return { ok: true, status: 201, submissionId, attemptNo: nextAttempt };
  } catch (err) {
    if (fileMeta) {
      await deleteStoredFile({
        namespace: "project-submissions",
        fileName: fileMeta.storageKey,
        url: uploadedAttachment?.url,
        localDir: SUBMISSION_DIR,
      });
    }
    throw err;
  }
}

export async function getSubmissionAttachmentForDownload({ submissionId, requesterId, requesterRole }) {
  const sid = Number(submissionId);
  if (!Number.isInteger(sid) || sid <= 0) return null;

  await ensureProjectTables();
  const [rows] = await pool.execute(
    `SELECT id, user_id, program_id, reviewed_by, file_storage_key, file_original_name, file_mime_type
     FROM program_project_submissions
     WHERE id = ? LIMIT 1`,
    [sid]
  );
  const sub = rows[0];
  if (!sub || !sub.file_storage_key) return null;

  let isAllowed = false;
  if (requesterRole === "ADMIN" || Number(sub.user_id) === Number(requesterId)) {
    isAllowed = true;
  } else if (requesterRole === "MENTOR") {
    isAllowed =
      Number(sub.reviewed_by) === Number(requesterId) ||
      (await isMentorAssignedToProgram(requesterId, sub.program_id));
  }
  if (!isAllowed) return { forbidden: true };

  const safeKey = path.basename(sub.file_storage_key);
  const stored = await readStoredFile({
    namespace: "project-submissions",
    fileName: safeKey,
    localDir: SUBMISSION_DIR,
  });
  if (!stored) {
    return null;
  }
  return {
    buffer: stored.buffer,
    fileName: sub.file_original_name || safeKey,
    mimeType: sub.file_mime_type || stored.contentType || "application/octet-stream",
  };
}
