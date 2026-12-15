import "server-only";

import { randomBytes } from "node:crypto";
import pool from "@/lib/db/connection";
import { ensureProjectTables } from "@/lib/projects/project-schema";
import { syncUserSubscriptionAccess } from "@/lib/subscriptions/subscription-access-service";
import { ensureCertificateDualTypeSchema } from "@/lib/programs/certificate-schema";
import { createNotificationIdempotent } from "@/lib/notifications/notification-service";

export function isProgramCertificateSchemaUnavailable(error) {
  return error?.code === "PROGRAM_CERTIFICATE_SCHEMA_UNAVAILABLE";
}

function rethrowIfCertificateSchemaMissing(error) {
  if (error?.code !== "ER_BAD_FIELD_ERROR" && error?.code !== "ER_NO_SUCH_TABLE") throw error;
  const unavailable = new Error("Fitur sertifikat dinonaktifkan karena schema pendukung belum tersedia.");
  unavailable.code = "PROGRAM_CERTIFICATE_SCHEMA_UNAVAILABLE";
  throw unavailable;
}

export async function getOwnedProgramCertificate(userId, programId, certificateType = null) {
  await ensureCertificateDualTypeSchema();
  try {
    const params = [userId, programId];
    let typeFilter = "";
    if (certificateType === "COMPLETION" || certificateType === "ACHIEVEMENT") {
      typeFilter = "AND c.certificate_type = ?";
      params.push(certificateType);
    }
    const [rows] = await pool.execute(
      `SELECT c.id, c.certificate_code, c.certificate_type, c.project_title, c.final_score,
              COALESCE(c.recipient_name, c.holder_name) AS recipient_name,
              c.public_verification_token, c.issued_at,
              p.id AS program_id, COALESCE(NULLIF(c.class_title, ''), p.title) AS program_name
       FROM certificates c
       JOIN programs p ON p.id = c.program_id
       WHERE c.user_id = ? AND c.program_id = ? AND c.status = 'ISSUED' ${typeFilter}
       ORDER BY FIELD(c.certificate_type, 'COMPLETION', 'ACHIEVEMENT'), c.issued_at DESC, c.id DESC LIMIT 1`,
      params
    );
    return rows[0] ?? null;
  } catch (error) {
    rethrowIfCertificateSchemaMissing(error);
  }
}

export async function getPublicCertificateVerification(token) {
  await ensureCertificateDualTypeSchema();
  try {
    const [rows] = await pool.execute(
      `SELECT c.certificate_code, c.certificate_type, c.project_title, c.final_score,
              COALESCE(c.recipient_name, c.holder_name) AS recipient_name,
              c.issued_at, c.status, COALESCE(NULLIF(c.class_title, ''), p.title) AS program_name
       FROM certificates c
       JOIN programs p ON p.id = c.program_id
       WHERE c.public_verification_token = ? AND c.status IN ('ISSUED','REVOKED') LIMIT 1`,
      [token]
    );
    return rows[0] ?? null;
  } catch (error) {
    rethrowIfCertificateSchemaMissing(error);
  }
}

export async function listOwnedProgramCertificates(userId) {
  await ensureCertificateDualTypeSchema();
  try {
    const [rows] = await pool.execute(
      `SELECT c.program_id, c.certificate_code, c.certificate_type, c.project_title, c.final_score,
              COALESCE(c.recipient_name, c.holder_name) AS recipient_name,
              c.public_verification_token, c.issued_at,
              COALESCE(NULLIF(c.class_title, ''), p.title) AS program_name, p.slug AS program_slug
       FROM certificates c
       JOIN programs p ON p.id = c.program_id
       WHERE c.user_id = ? AND c.program_id IS NOT NULL AND c.status = 'ISSUED'
       ORDER BY c.issued_at DESC, c.id DESC`,
      [userId]
    );
    return rows;
  } catch (error) {
    rethrowIfCertificateSchemaMissing(error);
  }
}

export async function listClaimableProjectCertificates(userId) {
  await ensureProjectTables();
  const [rows] = await pool.execute(
    `SELECT p.id AS program_id, p.slug AS program_slug, p.title AS program_name,
            MAX(s.total_score) AS best_score,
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
            (SELECT COUNT(DISTINCT ps.id) FROM program_stages ps
             JOIN program_stage_progress psp ON psp.stage_id = ps.id AND psp.user_id = ?
             WHERE ps.program_id = p.id
               AND psp.stage_completed = 1
               AND (
                 NOT EXISTS (SELECT 1 FROM program_quizzes pq WHERE pq.stage_id = ps.id AND pq.is_active = 1)
                 OR psp.quiz_passed = 1
               )) AS completed_stages,
            EXISTS (
              SELECT 1 FROM enrollments e
              WHERE e.user_id = s.user_id AND e.program_id = p.id
                AND (e.status = 'COMPLETED' OR e.completed_at IS NOT NULL)
            ) AS is_historically_completed
     FROM program_project_submissions s
     JOIN programs p ON p.id = s.program_id
     LEFT JOIN certificates c
       ON c.user_id = s.user_id
      AND c.program_id = s.program_id
      AND c.certificate_type = 'ACHIEVEMENT'
      AND c.status = 'ISSUED'
     WHERE s.user_id = ? AND s.status = 'APPROVED' AND c.id IS NULL
       AND NOT EXISTS (
         SELECT 1 FROM certificates cr
         WHERE cr.user_id = s.user_id
           AND cr.program_id = s.program_id
           AND cr.certificate_type = 'ACHIEVEMENT'
           AND cr.status = 'REVOKED'
           AND COALESCE(cr.revoke_reason, '') <> 'DATA_CORRECTION'
       )
     GROUP BY p.id, p.slug, p.title, s.user_id
     HAVING is_historically_completed = 1
         OR (
           total_lessons > 0
           AND completed_lessons >= total_lessons
           AND (total_stages = 0 OR completed_stages >= total_stages)
         )
     ORDER BY p.id ASC`,
    [userId, userId, userId]
  );
  return rows.map((r) => ({
    programId: Number(r.program_id),
    programSlug: r.program_slug,
    programName: r.program_name,
    bestScore: r.best_score === null ? null : Number(r.best_score),
  }));
}

export async function claimProgramCertificate({
  userId,
  programId,
  certificateType = "COMPLETION",
  recipientName,
  rating = null,
  comment = "",
}) {
  const certType = certificateType === "ACHIEVEMENT" ? "ACHIEVEMENT" : "COMPLETION";
  await ensureCertificateDualTypeSchema();

  const existing = await getOwnedProgramCertificate(userId, programId, certType);
  if (existing) return { status: 200, body: { success: true, existing: true, data: existing } };

  try {
    const [revokedRows] = await pool.execute(
      `SELECT id FROM certificates
       WHERE user_id = ? AND program_id = ? AND certificate_type = ? AND status = 'REVOKED'
         AND COALESCE(revoke_reason, '') <> 'DATA_CORRECTION'
       ORDER BY issued_at DESC, id DESC LIMIT 1`,
      [userId, programId, certType]
    );
    if (revokedRows.length) {
      return {
        status: 409,
        body: {
          success: false,
          code: "PROGRAM_CERTIFICATE_REVOKED",
          message: "Sertifikat Program yang pernah dicabut memerlukan peninjauan sebelum klaim baru dapat diproses.",
        },
      };
    }
  } catch (error) {
    rethrowIfCertificateSchemaMissing(error);
  }

  const [programs] = await pool.execute(
    `SELECT id, title, is_active FROM programs WHERE id = ? LIMIT 1`,
    [programId]
  );
  if (!programs.length) {
    return {
      status: 404,
      body: { success: false, code: "PROGRAM_UNAVAILABLE", message: "Program tidak ditemukan atau belum tersedia." },
    };
  }
  const program = programs[0];

  try {
    await syncUserSubscriptionAccess(userId);
  } catch {
    // Non-fatal if subscription sync is unavailable
  }

  const [enrollments] = await pool.execute(
    `SELECT id, status, completed_at FROM enrollments
     WHERE user_id = ? AND program_id = ?
     ORDER BY FIELD(status, 'COMPLETED', 'ACTIVE', 'EXPIRED', 'ARCHIVED'), enrolled_at DESC, id DESC LIMIT 1`,
    [userId, programId]
  );
  if (!enrollments.length) {
    return {
      status: 403,
      body: { success: false, code: "ENROLLMENT_REQUIRED", message: "Enrollment Program yang memenuhi syarat tidak ditemukan." },
    };
  }
  const enrollment = enrollments[0];

  if (!["ACTIVE", "COMPLETED"].includes(enrollment.status)) {
    // EXPIRED / ARCHIVED: allow ONLY if user already legitimately completed the program during valid access
    const [[paidPurchase]] = await pool.execute(
      `SELECT COUNT(*) AS cnt FROM program_orders WHERE user_id = ? AND program_id = ? AND status = 'PAID'`,
      [userId, programId]
    );
    const [[accessHistory]] = await pool.execute(
      `SELECT MAX(expires_at) AS max_expires_at FROM program_access_grants WHERE user_id = ? AND program_id = ?`,
      [userId, programId]
    );
    const [[completionTiming]] = await pool.execute(
      `SELECT GREATEST(
         COALESCE((SELECT MAX(plp.completed_at)
                   FROM program_lesson_progress plp
                   JOIN program_lessons pl ON pl.id = plp.lesson_id
                   JOIN program_stages ps ON ps.id = pl.stage_id
                   WHERE plp.user_id = ? AND ps.program_id = ? AND plp.status = 'COMPLETED'), '1970-01-01'),
         COALESCE((SELECT MAX(psp.stage_completed_at)
                   FROM program_stage_progress psp
                   JOIN program_stages ps ON ps.id = psp.stage_id
                   WHERE psp.user_id = ? AND ps.program_id = ? AND psp.stage_completed = 1), '1970-01-01')
       ) AS last_progress_at`,
      [userId, programId, userId, programId]
    );

    const hasPaidOrder = Number(paidPurchase?.cnt ?? 0) > 0;
    const hasCompletedTimestamp = Boolean(enrollment.completed_at);
    const maxExpiresAt = accessHistory?.max_expires_at ? new Date(accessHistory.max_expires_at) : null;
    const lastProgressAt = completionTiming?.last_progress_at ? new Date(completionTiming.last_progress_at) : null;
    const completedWithinAccess =
      Boolean(maxExpiresAt && lastProgressAt && lastProgressAt.getTime() > 0 && lastProgressAt <= maxExpiresAt);

    if (!hasPaidOrder && !hasCompletedTimestamp && !completedWithinAccess) {
      return {
        status: 403,
        body: {
          success: false,
          code: "ENROLLMENT_REQUIRED",
          message: "Akses program Anda sudah berakhir sebelum seluruh pembelajaran diselesaikan.",
        },
      };
    }
  }

  const isHistoricallyCompleted =
    enrollment.status === "COMPLETED" || Boolean(enrollment.completed_at);

  const [[lessonTotals]] = await pool.execute(
    `SELECT COUNT(*) AS total_lessons
     FROM program_lessons pl
     JOIN program_stages ps ON ps.id = pl.stage_id
     WHERE ps.program_id = ?
       AND COALESCE(pl.content_status, 'PUBLISHED') = 'PUBLISHED'
       AND COALESCE(pl.is_required, 1) = 1`,
    [programId]
  );
  const [[completedTotals]] = await pool.execute(
    `SELECT COUNT(DISTINCT plp.lesson_id) AS completed_lessons
     FROM program_lesson_progress plp
     JOIN program_lessons pl ON pl.id = plp.lesson_id
     JOIN program_stages ps ON ps.id = pl.stage_id
     WHERE plp.user_id = ? AND ps.program_id = ?
       AND COALESCE(pl.content_status, 'PUBLISHED') = 'PUBLISHED'
       AND COALESCE(pl.is_required, 1) = 1
       AND plp.status = 'COMPLETED'`,
    [userId, programId]
  );

  const [[stageTotals]] = await pool.execute(
    `SELECT COUNT(*) AS total_stages
     FROM program_stages
     WHERE program_id = ?`,
    [programId]
  );
  const [[completedStageTotals]] = await pool.execute(
    `SELECT COUNT(DISTINCT ps.id) AS completed_valid_stages
     FROM program_stages ps
     JOIN program_stage_progress psp ON psp.stage_id = ps.id AND psp.user_id = ?
     WHERE ps.program_id = ?
       AND psp.stage_completed = 1
       AND (
         NOT EXISTS (SELECT 1 FROM program_quizzes pq WHERE pq.stage_id = ps.id AND pq.is_active = 1)
         OR psp.quiz_passed = 1
       )`,
    [userId, programId]
  );

  const totalLessons = Number(lessonTotals?.total_lessons ?? 0);
  const completedLessons = Number(completedTotals?.completed_lessons ?? 0);
  const totalStages = Number(stageTotals?.total_stages ?? 0);
  const completedValidStages = Number(completedStageTotals?.completed_valid_stages ?? 0);

  if (
    !isHistoricallyCompleted &&
    (totalLessons < 1 ||
      completedLessons < totalLessons ||
      (totalStages > 0 && completedValidStages < totalStages))
  ) {
    return {
      status: 409,
      body: {
        success: false,
        code: "PROGRAM_INCOMPLETE",
        message: `Selesaikan seluruh materi (${completedLessons}/${totalLessons}) dan seluruh quiz tahap (${completedValidStages}/${totalStages}) sebelum mengklaim sertifikat.`,
      },
    };
  }

  let approvedProjectTitle = null;
  let approvedFinalScore = null;
  let approvedMentorName = null;

  if (certType === "ACHIEVEMENT") {
    await ensureProjectTables();
    const [approvedSubs] = await pool.execute(
      `SELECT COALESCE(NULLIF(s.project_title_snapshot, ''), pp.title) AS project_title, s.total_score,
              COALESCE(mp.full_name, mu.email) AS mentor_name
       FROM program_project_submissions s
       JOIN program_projects pp ON pp.id = s.project_id
       LEFT JOIN users mu ON mu.id = COALESCE(s.reviewed_by, s.assigned_mentor_id)
       LEFT JOIN profiles mp ON mp.user_id = mu.id
       WHERE s.user_id = ? AND s.program_id = ? AND s.status = 'APPROVED'
       ORDER BY s.attempt_no DESC, s.id DESC
       LIMIT 1`,
      [userId, programId]
    );
    if (!approvedSubs.length) {
      return {
        status: 409,
        body: {
          success: false,
          code: "PROJECT_APPROVAL_REQUIRED",
          message:
            "Certificate of Achievement hanya dapat diklaim setelah Final Project dinyatakan APPROVED oleh Mentor.",
        },
      };
    }
    approvedProjectTitle = approvedSubs[0].project_title || null;
    approvedFinalScore =
      approvedSubs[0].total_score === null ? null : Number(approvedSubs[0].total_score);
    approvedMentorName = approvedSubs[0].mentor_name || null;
  }

  const [existingReviews] = await pool.execute(
    `SELECT id, rating, review_text FROM program_reviews WHERE user_id = ? AND program_id = ? LIMIT 1`,
    [userId, programId]
  );
  const hasExistingReview = existingReviews.length > 0;
  if (!hasExistingReview) {
    const cleanComment = typeof comment === "string" ? comment.trim() : "";
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || cleanComment.length < 10) {
      return {
        status: 400,
        body: {
          success: false,
          code: "REVIEW_REQUIRED",
          message: "Berikan rating (1–5) dan ulasan minimal 10 karakter sebelum mengklaim sertifikat.",
        },
      };
    }
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.execute(
      `UPDATE enrollments
       SET status = 'COMPLETED', completed_at = COALESCE(completed_at, NOW()), updated_at = NOW()
       WHERE id = ?`,
      [enrollment.id]
    );

    if (!hasExistingReview) {
      await conn.execute(
        `INSERT INTO program_reviews (user_id, program_id, enrollment_id, rating, review_text)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, programId, enrollment.id, rating, String(comment).trim()]
      );
    }

    const year = new Date().getFullYear();
    const certificateCode = `BK-${year}-${randomBytes(3).toString("hex").toUpperCase()}`;
    const verificationToken = randomBytes(32).toString("hex").toUpperCase();
    const safeRecipient = String(recipientName).trim().slice(0, 120);

    await conn.execute(
      `INSERT INTO certificates
         (certificate_code, status, certificate_type, version_no, enrollment_id, user_id, program_id,
          holder_name, recipient_name, public_verification_token, class_title, project_title, final_score, mentor_name,
          completed_at, issued_enrollment_key)
       VALUES (?, 'ISSUED', ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
      [
        certificateCode,
        certType,
        enrollment.id,
        userId,
        programId,
        safeRecipient,
        safeRecipient,
        verificationToken,
        String(program.title).slice(0, 160),
        approvedProjectTitle ? String(approvedProjectTitle).slice(0, 180) : null,
        approvedFinalScore,
        approvedMentorName || "Dimas Wahyu Firziansyah",
        enrollment.id,
      ]
    );

    await conn.commit();

    const certLabel =
      certType === "ACHIEVEMENT" ? "Certificate of Achievement" : "Certificate of Completion";
    await createNotificationIdempotent({
      userId,
      type: certType === "ACHIEVEMENT" ? "CERT_ACHIEVEMENT_ISSUED" : "CERT_COMPLETION_ISSUED",
      title: `${certLabel} Terbit: ${program.title}`,
      body: `${certLabel} dengan kode ${certificateCode} berhasil diterbitkan. Unduh PDF di halaman Achievements.`,
      linkUrl: "/achievements",
      eventKey: `cert_issued:${certType}:${userId}:${programId}`,
      referenceType: "CERTIFICATE",
      referenceId: programId,
    });

    return {
      status: 201,
      body: {
        success: true,
        data: {
          certificateType: certType,
          recipientName: safeRecipient,
          programName: program.title,
          projectTitle: approvedProjectTitle,
          finalScore: approvedFinalScore,
          certificateNumber: certificateCode,
          issuedAt: new Date().toISOString(),
          verificationToken,
        },
      },
    };
  } catch (error) {
    await conn.rollback().catch(() => {});
    rethrowIfCertificateSchemaMissing(error);
  } finally {
    conn.release();
  }
}

export async function listAchievementProgramOverview(userId) {
  await ensureCertificateDualTypeSchema();
  await ensureProjectTables();

  const [programRows] = await pool.execute(
    `SELECT p.id AS program_id, p.slug AS program_slug, p.title AS program_name,
            MAX(CASE WHEN e.status = 'COMPLETED' OR e.completed_at IS NOT NULL THEN 1 ELSE 0 END) AS is_historically_completed,
            (SELECT COUNT(*) FROM program_lessons pl
             JOIN program_stages ps ON ps.id = pl.stage_id
             WHERE ps.program_id = p.id
               AND COALESCE(pl.content_status, 'PUBLISHED') = 'PUBLISHED'
               AND COALESCE(pl.is_required, 1) = 1) AS total_lessons,
            (SELECT COUNT(DISTINCT plp.lesson_id) FROM program_lesson_progress plp
             JOIN program_lessons pl ON pl.id = plp.lesson_id
             JOIN program_stages ps ON ps.id = pl.stage_id
             WHERE plp.user_id = e.user_id AND ps.program_id = p.id
               AND COALESCE(pl.content_status, 'PUBLISHED') = 'PUBLISHED'
               AND COALESCE(pl.is_required, 1) = 1
               AND plp.status = 'COMPLETED') AS completed_lessons,
            (SELECT COUNT(*) FROM program_stages ps WHERE ps.program_id = p.id) AS total_stages,
            (SELECT COUNT(DISTINCT ps.id) FROM program_stages ps
             JOIN program_stage_progress psp ON psp.stage_id = ps.id AND psp.user_id = e.user_id
             WHERE ps.program_id = p.id
               AND psp.stage_completed = 1
               AND (
                 NOT EXISTS (SELECT 1 FROM program_quizzes pq WHERE pq.stage_id = ps.id AND pq.is_active = 1)
                 OR psp.quiz_passed = 1
               )
               AND NOT EXISTS (
                 SELECT 1 FROM program_lessons pl
                 LEFT JOIN program_lesson_progress plp
                   ON plp.lesson_id = pl.id AND plp.user_id = e.user_id AND plp.status = 'COMPLETED'
                 WHERE pl.stage_id = ps.id
                   AND COALESCE(pl.content_status, 'PUBLISHED') = 'PUBLISHED'
                   AND COALESCE(pl.is_required, 1) = 1
                   AND plp.id IS NULL
               )) AS completed_stages,
            EXISTS(
              SELECT 1 FROM program_reviews pr
              WHERE pr.user_id = e.user_id AND pr.program_id = p.id
            ) AS has_reviewed,
            COALESCE(
              NULLIF((SELECT s.project_title_snapshot FROM program_project_submissions s
                      WHERE s.user_id = e.user_id AND s.program_id = p.id
                      ORDER BY (s.status = 'APPROVED') DESC, s.attempt_no DESC, s.id DESC LIMIT 1), ''),
              (SELECT pp.title FROM program_projects pp
               WHERE pp.program_id = p.id
               ORDER BY pp.is_active DESC, pp.id DESC LIMIT 1)
            ) AS project_title,
            (SELECT s.status FROM program_project_submissions s
             WHERE s.user_id = e.user_id AND s.program_id = p.id
             ORDER BY s.submitted_at DESC, s.id DESC LIMIT 1) AS latest_submission_status,
            (SELECT MAX(s.total_score) FROM program_project_submissions s
             WHERE s.user_id = e.user_id AND s.program_id = p.id AND s.status = 'APPROVED') AS best_score
     FROM enrollments e
     JOIN programs p ON p.id = e.program_id
     WHERE e.user_id = ?
       AND (
         e.status IN ('ACTIVE', 'COMPLETED')
         OR e.completed_at IS NOT NULL
         OR EXISTS (
           SELECT 1 FROM certificates c
           WHERE c.user_id = e.user_id AND c.program_id = p.id
         )
         OR EXISTS (
           SELECT 1 FROM program_project_submissions s
           WHERE s.user_id = e.user_id AND s.program_id = p.id AND s.status = 'APPROVED'
         )
         OR (
           e.status = 'ARCHIVED'
           AND EXISTS (
             SELECT 1 FROM program_stage_progress psp
             WHERE psp.user_id = e.user_id AND psp.program_id = p.id AND psp.stage_completed = 1
           )
         )
       )
     GROUP BY p.id, p.slug, p.title, e.user_id
     ORDER BY p.id ASC`,
    [userId]
  );

  const [ownedCertificates, [revokedRows]] = await Promise.all([
    listOwnedProgramCertificates(userId),
    pool.execute(
      `SELECT program_id, certificate_type, certificate_code, revoke_reason, revoked_at
       FROM certificates
       WHERE user_id = ? AND program_id IS NOT NULL AND status = 'REVOKED'
         AND COALESCE(revoke_reason, '') <> 'DATA_CORRECTION'
       ORDER BY revoked_at DESC, id DESC`,
      [userId]
    ),
  ]);
  const certByKey = new Map();
  for (const cert of ownedCertificates) {
    certByKey.set(`${Number(cert.program_id)}:${cert.certificate_type || "COMPLETION"}`, cert);
  }
  const revokedByKey = new Map();
  for (const rev of revokedRows) {
    const key = `${Number(rev.program_id)}:${rev.certificate_type || "COMPLETION"}`;
    if (!revokedByKey.has(key)) revokedByKey.set(key, rev);
  }

  return programRows.map((row) => {
    const programId = Number(row.program_id);
    const totalLessons = Number(row.total_lessons ?? 0);
    const completedLessons = Number(row.completed_lessons ?? 0);
    const totalStages = Number(row.total_stages ?? 0);
    const completedStages = Number(row.completed_stages ?? 0);
    const isHistoricallyCompleted = Boolean(Number(row.is_historically_completed ?? 0));
    const allLearningCompleted =
      isHistoricallyCompleted ||
      (totalLessons > 0 &&
        completedLessons >= totalLessons &&
        (totalStages === 0 || completedStages >= totalStages));
    const progressPercent = isHistoricallyCompleted
      ? 100
      : totalLessons > 0
        ? Math.round((completedLessons / totalLessons) * 100)
        : 0;

    const completionCertificate = certByKey.get(`${programId}:COMPLETION`) ?? null;
    const achievementCertificate = certByKey.get(`${programId}:ACHIEVEMENT`) ?? null;
    const completionRevoked = !completionCertificate && revokedByKey.has(`${programId}:COMPLETION`);
    const achievementRevoked = !achievementCertificate && revokedByKey.has(`${programId}:ACHIEVEMENT`);
    const rawProjectStatus = row.latest_submission_status || null;
    const projectStatus = !allLearningCompleted && !rawProjectStatus
      ? "LOCKED"
      : rawProjectStatus || "NOT_SUBMITTED";

    return {
      programId,
      programSlug: row.program_slug,
      programName: row.program_name,
      progressPercent,
      completedLessons,
      totalLessons,
      allLearningCompleted,
      hasReviewed: Boolean(row.has_reviewed),
      projectTitle: row.project_title || null,
      projectStatus,
      bestScore: row.best_score === null || row.best_score === undefined ? null : Number(row.best_score),
      completionCertificate,
      achievementCertificate,
      completionRevoked,
      achievementRevoked,
      canClaimCompletion: allLearningCompleted && !completionCertificate && !completionRevoked,
      canClaimAchievement:
        allLearningCompleted && projectStatus === "APPROVED" && !achievementCertificate && !achievementRevoked,
    };
  });
}
