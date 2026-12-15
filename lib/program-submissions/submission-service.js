import "server-only";

import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { logAdminAuditWithConn } from "@/lib/admin/audit-service";
import { activateMentorAssignmentWithConn } from "@/lib/mentor/assignment-service";
import { createNotificationIdempotent } from "@/lib/notifications/notification-service";
import {
  mapCategoryCode,
  safeJsonParse,
  slugify,
} from "@/lib/program-submissions/submission-helpers";
import {
  getMentorSubmissionDetail,
  listMentorSubmissions,
  submitMentorSubmission,
  uploadMentorSubmissionWorkbook,
} from "@/lib/program-submissions/mentor-submission-service";

export {
  getMentorSubmissionDetail,
  listMentorSubmissions,
  submitMentorSubmission,
  uploadMentorSubmissionWorkbook,
};

export async function listAdminSubmissions({ status = "ALL", search = "" } = {}) {
  const conditions = [];
  const params = [];

  if (status && status !== "ALL") {
    conditions.push("ps.status = ?");
    params.push(status);
  }
  if (search && search.trim()) {
    const like = `%${search.trim()}%`;
    conditions.push("(ps.proposed_title LIKE ? OR ps.proposed_category LIKE ? OR pr.full_name LIKE ? OR u.email LIKE ?)");
    params.push(like, like, like, like);
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = await query(
    `SELECT ps.id, ps.proposed_title, ps.proposed_category, ps.status,
            ps.current_version, ps.imported_program_id, ps.review_notes,
            ps.reviewed_at, ps.imported_at, ps.created_at, ps.updated_at,
            u.email AS mentor_email, COALESCE(pr.full_name, u.email) AS mentor_name,
            psv.is_valid, psv.original_filename, psv.validation_report
     FROM program_submissions ps
     JOIN users u ON u.id = ps.mentor_user_id
     LEFT JOIN profiles pr ON pr.user_id = u.id
     LEFT JOIN program_submission_versions psv
       ON psv.submission_id = ps.id AND psv.version_number = ps.current_version
     ${whereSql}
     ORDER BY FIELD(ps.status,'SUBMITTED','UNDER_REVIEW','APPROVED','REVISION_REQUIRED','DRAFT','IMPORTED','REJECTED'), ps.updated_at DESC`,
    params
  );

  return rows.map((row) => ({
    id: Number(row.id),
    proposedTitle: row.proposed_title,
    proposedCategory: row.proposed_category,
    status: row.status,
    currentVersion: Number(row.current_version),
    importedProgramId: row.imported_program_id ? Number(row.imported_program_id) : null,
    reviewNotes: row.review_notes || null,
    reviewedAt: row.reviewed_at,
    importedAt: row.imported_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    mentorName: row.mentor_name,
    mentorEmail: row.mentor_email,
    isValid: Number(row.is_valid) === 1,
    originalFilename: row.original_filename || null,
    validationReport: safeJsonParse(row.validation_report, { errors: [], warnings: [], summary: null }),
  }));
}

export async function getAdminSubmissionDetail(submissionId) {
  const rows = await query(
    `SELECT ps.*, u.email AS mentor_email, COALESCE(pr.full_name, u.email) AS mentor_name
     FROM program_submissions ps
     JOIN users u ON u.id = ps.mentor_user_id
     LEFT JOIN profiles pr ON pr.user_id = u.id
     WHERE ps.id = ? LIMIT 1`,
    [submissionId]
  );
  if (!rows.length) return null;
  const sub = rows[0];

  const versions = await query(
    `SELECT id, version_number, original_filename, file_size_bytes, mentor_notes,
            parsed_payload, validation_report, is_valid, created_at
     FROM program_submission_versions
     WHERE submission_id = ?
     ORDER BY version_number DESC`,
    [submissionId]
  );

  const reviews = await query(
    `SELECT psr.id, psr.version_number, psr.action, psr.notes, psr.created_at,
            COALESCE(pr.full_name, u.email) AS actor_name
     FROM program_submission_reviews psr
     JOIN users u ON u.id = psr.actor_id
     LEFT JOIN profiles pr ON pr.user_id = u.id
     WHERE psr.submission_id = ?
     ORDER BY psr.created_at DESC, psr.id DESC`,
    [submissionId]
  );

  return {
    id: Number(sub.id),
    mentorUserId: Number(sub.mentor_user_id),
    mentorName: sub.mentor_name,
    mentorEmail: sub.mentor_email,
    proposedTitle: sub.proposed_title,
    proposedCategory: sub.proposed_category,
    status: sub.status,
    currentVersion: Number(sub.current_version),
    importedProgramId: sub.imported_program_id ? Number(sub.imported_program_id) : null,
    reviewNotes: sub.review_notes || null,
    reviewedAt: sub.reviewed_at,
    importedAt: sub.imported_at,
    createdAt: sub.created_at,
    updatedAt: sub.updated_at,
    versions: versions.map((v) => ({
      id: Number(v.id),
      versionNumber: Number(v.version_number),
      originalFilename: v.original_filename,
      fileSizeBytes: Number(v.file_size_bytes),
      mentorNotes: v.mentor_notes || "",
      isValid: Number(v.is_valid) === 1,
      validationReport: safeJsonParse(v.validation_report, {}),
      parsedPayload: safeJsonParse(v.parsed_payload, {}),
      createdAt: v.created_at,
    })),
    reviews: reviews.map((r) => ({
      id: Number(r.id),
      versionNumber: Number(r.version_number),
      action: r.action,
      notes: r.notes || "",
      actorName: r.actor_name,
      createdAt: r.created_at,
    })),
  };
}

export async function reviewAdminSubmission({ adminId, submissionId, action, notes = "" }) {
  const allowedActions = ["UNDER_REVIEW", "APPROVED", "REVISION_REQUIRED", "REJECTED"];
  if (!allowedActions.includes(action)) {
    return { ok: false, status: 400, message: "Aksi review tidak valid." };
  }

  const trimmedNotes = String(notes || "").trim();
  if ((action === "REVISION_REQUIRED" || action === "REJECTED") && trimmedNotes.length < 5) {
    return { ok: false, status: 400, message: "Catatan wajib diisi minimal 5 karakter untuk revisi atau penolakan." };
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute(
      `SELECT id, mentor_user_id, proposed_title, status, current_version, imported_program_id
       FROM program_submissions WHERE id = ? FOR UPDATE`,
      [submissionId]
    );
    if (rows.length === 0) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Pengajuan tidak ditemukan." };
    }
    const sub = rows[0];
    if (sub.status === "IMPORTED" || sub.imported_program_id) {
      await conn.rollback();
      return { ok: false, status: 400, message: "Pengajuan sudah diimpor dan tidak dapat diubah statusnya." };
    }
    if (sub.status === "DRAFT") {
      await conn.rollback();
      return { ok: false, status: 400, message: "Pengajuan masih berstatus DRAFT dan belum dikirim Mentor." };
    }

    if (action === "APPROVED") {
      const [vers] = await conn.execute(
        `SELECT is_valid FROM program_submission_versions WHERE submission_id = ? AND version_number = ? LIMIT 1`,
        [submissionId, sub.current_version]
      );
      if (!vers.length || Number(vers[0].is_valid) !== 1) {
        await conn.rollback();
        return { ok: false, status: 400, message: "Workbook belum lolos validasi teknis sehingga tidak dapat disetujui." };
      }
    }

    await conn.execute(
      `UPDATE program_submissions
       SET status = ?, reviewed_by = ?, reviewed_at = NOW(), review_notes = ?
       WHERE id = ?`,
      [action, adminId, trimmedNotes || null, submissionId]
    );
    await conn.execute(
      `INSERT INTO program_submission_reviews (submission_id, version_number, actor_id, action, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [submissionId, sub.current_version, adminId, action, trimmedNotes || null]
    );
    await logAdminAuditWithConn(conn, {
      actorId: adminId,
      actorRole: "ADMIN",
      action: `ADMIN_PROGRAM_SUBMISSION_${action}`,
      module: "LEARNING",
      targetType: "PROGRAM_SUBMISSION",
      targetId: submissionId,
      after: { status: action, notes: trimmedNotes || null },
    });
    await conn.commit();

    const notifTitleMap = {
      UNDER_REVIEW: "Pengajuan Program Sedang Ditinjau",
      APPROVED: "Pengajuan Program Disetujui Admin",
      REVISION_REQUIRED: "Pengajuan Program Memerlukan Revisi",
      REJECTED: "Pengajuan Program Ditolak",
    };

    try {
      await createNotificationIdempotent({
        userId: Number(sub.mentor_user_id),
        type: "PROGRAM_SUBMISSION",
        title: notifTitleMap[action] || "Pembaruan Status Pengajuan Program",
        body: trimmedNotes
          ? `Program "${sub.proposed_title}": ${trimmedNotes}`
          : `Status pengajuan "${sub.proposed_title}" diperbarui menjadi ${action}.`,
        linkUrl: "/mentor/program-submissions",
        eventKey: `program-sub-${submissionId}-v${sub.current_version}-${action}`,
        referenceType: "PROGRAM_SUBMISSION",
        referenceId: submissionId,
      });
    } catch (err) {
      console.error("[program-submission.notify-mentor] failed", err?.message || err);
    }

    return { ok: true, status: 200 };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function importAdminSubmissionToDatabase({ adminId, submissionId, overrides = {} }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [subRows] = await conn.execute(
      `SELECT id, mentor_user_id, proposed_title, proposed_category, status, current_version, imported_program_id
       FROM program_submissions WHERE id = ? FOR UPDATE`,
      [submissionId]
    );
    if (subRows.length === 0) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Pengajuan tidak ditemukan." };
    }
    const sub = subRows[0];

    if (sub.status === "IMPORTED" || sub.imported_program_id) {
      await conn.rollback();
      return { ok: false, status: 409, message: "Pengajuan ini sudah pernah diimpor ke database." };
    }
    if (sub.status !== "APPROVED") {
      await conn.rollback();
      return { ok: false, status: 400, message: "Pengajuan harus berstatus APPROVED sebelum diimpor." };
    }

    const [verRows] = await conn.execute(
      `SELECT parsed_payload, is_valid
       FROM program_submission_versions
       WHERE submission_id = ? AND version_number = ? LIMIT 1`,
      [submissionId, sub.current_version]
    );
    if (verRows.length === 0 || Number(verRows[0].is_valid) !== 1) {
      await conn.rollback();
      return { ok: false, status: 400, message: "Versi workbook tidak valid." };
    }

    const payload = safeJsonParse(verRows[0].parsed_payload, null);
    if (!payload?.programInfo || !Array.isArray(payload.stages) || payload.stages.length === 0) {
      await conn.rollback();
      return { ok: false, status: 400, message: "Data workbook tidak lengkap." };
    }

    const finalTitle = String(overrides.title || payload.programInfo.title).trim().slice(0, 160);
    const finalDescription = String(overrides.description || payload.programInfo.description).trim();

    // Generate unique slug
    const baseSlug = slugify(finalTitle) || `program-${submissionId}`;
    let finalSlug = baseSlug;
    let suffix = 2;
    while (true) {
      const [slugCheck] = await conn.execute(`SELECT id FROM programs WHERE slug = ? LIMIT 1`, [finalSlug]);
      if (slugCheck.length === 0) break;
      finalSlug = `${baseSlug.slice(0, 90)}-${suffix}`;
      suffix += 1;
    }

    // Resolve career path
    let careerPathId = overrides.careerPathId ? Number(overrides.careerPathId) : null;
    let categoryLabel = payload.programInfo.proposedCategory || "Web Development";
    if (careerPathId) {
      const [cpRows] = await conn.execute(`SELECT id, name FROM career_paths WHERE id = ? LIMIT 1`, [careerPathId]);
      if (cpRows.length > 0) categoryLabel = cpRows[0].name;
      else careerPathId = null;
    } else {
      const [cpRows] = await conn.execute(
        `SELECT id, name FROM career_paths WHERE LOWER(name) = LOWER(?) LIMIT 1`,
        [categoryLabel]
      );
      if (cpRows.length > 0) {
        careerPathId = Number(cpRows[0].id);
        categoryLabel = cpRows[0].name;
      }
    }

    const categoryCode = mapCategoryCode(categoryLabel);
    const mergedSkills = [...(payload.programInfo.skills || []), ...(payload.programInfo.tools || [])];
    const outcomes = payload.programInfo.outcomes || [];

    // 1. Insert program as DRAFT / unpublished (is_active = 0)
    const [progRes] = await conn.execute(
      `INSERT INTO programs
         (slug, title, description, category, category_label, price_idr, currency,
          image_url, audience, skills, outcomes, benefits, career_path_id, is_active)
       VALUES (?, ?, ?, ?, ?, 0, 'IDR', NULL, ?, ?, ?, ?, ?, 0)`,
      [
        finalSlug,
        finalTitle,
        finalDescription,
        categoryCode,
        categoryLabel,
        payload.programInfo.audience || null,
        JSON.stringify(mergedSkills),
        JSON.stringify(outcomes),
        JSON.stringify([]),
        careerPathId,
      ]
    );
    const programId = Number(progRes.insertId);

    // 2. Insert stages, lessons, quizzes, questions, options
    for (const st of payload.stages) {
      const stageCode = `${finalSlug}-s${st.stageNumber}`;
      const reqStageCode = st.stageNumber > 1 ? `${finalSlug}-s${st.stageNumber - 1}` : null;

      const [stRes] = await conn.execute(
        `INSERT INTO program_stages
           (stage_code, program_id, stage_number, level, title, goal, requires_passing_stage_code)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [stageCode, programId, st.stageNumber, st.level, st.title, st.goal || null, reqStageCode]
      );
      const stageId = Number(stRes.insertId);

      for (const mat of st.materials) {
        const lessonCode = `${finalSlug}-s${st.stageNumber}-m${mat.orderNo}`;
        await conn.execute(
          `INSERT INTO program_lessons
             (lesson_code, stage_id, order_no, title, description, video_url, is_required, content_status)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'PUBLISHED')`,
          [
            lessonCode,
            stageId,
            mat.orderNo,
            mat.title,
            mat.description || null,
            mat.videoUrl || null,
            mat.isRequired ? 1 : 0,
          ]
        );
      }

      if (st.quiz) {
        const quizCode = `${finalSlug}-s${st.stageNumber}-quiz`;
        const [qzRes] = await conn.execute(
          `INSERT INTO program_quizzes
             (quiz_code, stage_id, title, description, passing_score, unlock_next_stage_on_pass)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            quizCode,
            stageId,
            st.quiz.title,
            `Quiz wajib untuk menyelesaikan Tahap ${st.stageNumber}.`,
            st.quiz.passingScore,
            st.quiz.unlockNextStageOnPass ? 1 : 0,
          ]
        );
        const quizId = Number(qzRes.insertId);

        for (const q of st.quiz.questions) {
          const questionCode = `${finalSlug}-s${st.stageNumber}-q${q.orderNo}`;
          const [qRes] = await conn.execute(
            `INSERT INTO program_quiz_questions
               (question_code, quiz_id, order_no, question_text, correct_option_key, explanation)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
              questionCode,
              quizId,
              q.orderNo,
              q.questionText,
              q.correctOptionKey,
              q.explanation || null,
            ]
          );
          const questionId = Number(qRes.insertId);

          for (const opt of q.options) {
            await conn.execute(
              `INSERT INTO program_quiz_options (question_id, option_key, option_text)
               VALUES (?, ?, ?)`,
              [questionId, opt.key, opt.text]
            );
          }
        }
      }
    }

    // 3. Insert Final Project & Rubrics
    const fp = payload.finalProject;
    if (fp && fp.title) {
      const [fpRes] = await conn.execute(
        `INSERT INTO program_projects
           (program_id, title, brief, instructions, submission_rules, submission_mode,
            allowed_extensions, max_file_mb, reference_url, passing_score,
            active_rubric_version, is_active, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?)`,
        [
          programId,
          fp.title,
          fp.brief,
          fp.instructions || null,
          fp.submissionRules,
          fp.submissionMode || "LINK_OR_FILE",
          fp.allowedExtensions || "pdf,zip",
          fp.maxFileMb || 5,
          fp.referenceUrl || null,
          fp.passingScore || 75,
          adminId,
        ]
      );
      const projectId = Number(fpRes.insertId);

      for (const rub of fp.rubrics || []) {
        await conn.execute(
          `INSERT INTO program_project_rubrics
             (project_id, name, description, weight_percent, position, rubric_version, is_active)
           VALUES (?, ?, ?, ?, ?, 1, 1)`,
          [projectId, rub.name, rub.description, rub.weightPercent, rub.position]
        );
      }
    }

    // 4. Mark submission as IMPORTED
    await conn.execute(
      `UPDATE program_submissions
       SET status = 'IMPORTED', imported_program_id = ?, imported_by = ?, imported_at = NOW()
       WHERE id = ?`,
      [programId, adminId, submissionId]
    );
    await conn.execute(
      `INSERT INTO program_submission_reviews (submission_id, version_number, actor_id, action, notes)
       VALUES (?, ?, ?, 'IMPORTED', ?)`,
      [submissionId, sub.current_version, adminId, `Berhasil diimpor menjadi program #${programId} (${finalSlug}) berstatus draft.`]
    );

    // 5. Auto-assign proposing mentor ONLY if ACTIVE + VERIFIED
    const [mentorStatusRows] = await conn.execute(
      `SELECT u.status, mp.verification_status
       FROM users u
       LEFT JOIN mentor_profiles mp ON mp.user_id = u.id
       WHERE u.id = ? AND u.role = 'MENTOR' AND u.deleted_at IS NULL
       LIMIT 1`,
      [Number(sub.mentor_user_id)]
    );
    const mentorMeta = mentorStatusRows[0];
    const isMentorVerified =
      mentorMeta &&
      mentorMeta.status === "ACTIVE" &&
      mentorMeta.verification_status === "VERIFIED";

    if (isMentorVerified) {
      await activateMentorAssignmentWithConn(conn, {
        mentorUserId: Number(sub.mentor_user_id),
        programId,
        assignedBy: adminId,
      });
    }

    await logAdminAuditWithConn(conn, {
      actorId: adminId,
      actorRole: "ADMIN",
      action: "ADMIN_PROGRAM_SUBMISSION_IMPORT",
      module: "LEARNING",
      targetType: "PROGRAM",
      targetId: programId,
      after: {
        submissionId,
        slug: finalSlug,
        title: finalTitle,
        isActive: false,
        ...(isMentorVerified
          ? { autoAssignedMentorId: Number(sub.mentor_user_id) }
          : { autoAssignedMentorSkipped: "MENTOR_NOT_VERIFIED" }),
      },
    });

    await conn.commit();

    try {
      await createNotificationIdempotent({
        userId: Number(sub.mentor_user_id),
        type: "PROGRAM_SUBMISSION",
        title: "Program Berhasil Diimpor Admin",
        body: `Konten program "${finalTitle}" telah diimpor ke sistem dan sedang disiapkan Admin untuk publikasi.`,
        linkUrl: "/mentor/program-submissions",
        eventKey: `program-sub-${submissionId}-imported-${programId}`,
        referenceType: "PROGRAM",
        referenceId: programId,
      });
    } catch (err) {
      console.error("[program-submission.notify-import] failed", err?.message || err);
    }

    return {
      ok: true,
      status: 201,
      programId,
      slug: finalSlug,
      title: finalTitle,
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
