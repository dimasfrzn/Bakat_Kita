import "server-only";

import crypto from "node:crypto";
import path from "node:path";
import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { parseAndValidateProgramWorkbook } from "@/lib/program-submissions/excel-parser";
import { notifyAllAdmins, safeJsonParse } from "@/lib/program-submissions/submission-helpers";
import {
  deleteStoredFile,
  uploadStoredFile,
} from "@/lib/storage/blob-storage";

const STORAGE_DIR = path.join(process.cwd(), "storage", "program-submissions");
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

async function assertVerifiedMentorForSubmission(mentorUserId) {
  const rows = await query(
    `SELECT u.status, mp.verification_status
     FROM users u
     LEFT JOIN mentor_profiles mp ON mp.user_id = u.id
     WHERE u.id = ? AND u.role = 'MENTOR' AND u.deleted_at IS NULL
     LIMIT 1`,
    [Number(mentorUserId)]
  );
  const row = rows[0];
  if (!row || row.status !== "ACTIVE" || row.verification_status !== "VERIFIED") {
    return {
      ok: false,
      status: 403,
      message:
        row?.verification_status === "REJECTED"
          ? "Akun Mentor Anda berstatus REJECTED. Hubungi Administrator."
          : "Hanya Mentor terverifikasi (VERIFIED) yang dapat mengajukan program.",
    };
  }
  return { ok: true };
}

export async function listMentorSubmissions(mentorUserId) {
  const rows = await query(
    `SELECT ps.id, ps.proposed_title, ps.proposed_category, ps.status,
            ps.current_version, ps.imported_program_id, ps.review_notes,
            ps.reviewed_at, ps.imported_at, ps.created_at, ps.updated_at,
            psv.is_valid, psv.original_filename, psv.validation_report
     FROM program_submissions ps
     LEFT JOIN program_submission_versions psv
       ON psv.submission_id = ps.id AND psv.version_number = ps.current_version
     WHERE ps.mentor_user_id = ?
     ORDER BY ps.updated_at DESC, ps.id DESC`,
    [mentorUserId]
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
    isValid: Number(row.is_valid) === 1,
    originalFilename: row.original_filename || null,
    validationReport: safeJsonParse(row.validation_report, { errors: [], warnings: [], summary: null }),
  }));
}

export async function getMentorSubmissionDetail(mentorUserId, submissionId) {
  const rows = await query(
    `SELECT ps.* FROM program_submissions ps WHERE ps.id = ? AND ps.mentor_user_id = ? LIMIT 1`,
    [submissionId, mentorUserId]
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
    proposedTitle: sub.proposed_title,
    proposedCategory: sub.proposed_category,
    status: sub.status,
    currentVersion: Number(sub.current_version),
    importedProgramId: sub.imported_program_id ? Number(sub.imported_program_id) : null,
    reviewNotes: sub.review_notes || null,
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

export async function uploadMentorSubmissionWorkbook({
  mentorUserId,
  submissionId = null,
  fileName,
  fileBuffer,
  mentorNotes = "",
}) {
  const mentorGuard = await assertVerifiedMentorForSubmission(mentorUserId);
  if (!mentorGuard.ok) return mentorGuard;
  if (!fileName || !String(fileName).toLowerCase().endsWith(".xlsx")) {
    return { ok: false, status: 400, message: "Format file wajib .xlsx sesuai template BakatKita." };
  }
  if (!Buffer.isBuffer(fileBuffer) || fileBuffer.length === 0) {
    return { ok: false, status: 400, message: "File Excel kosong atau tidak dapat dibaca." };
  }
  if (fileBuffer.length > MAX_UPLOAD_BYTES) {
    return { ok: false, status: 400, message: "Ukuran file maksimal 5 MB." };
  }

  const parsed = await parseAndValidateProgramWorkbook(fileBuffer);
  if (!parsed.ok) {
    return { ok: false, status: 400, message: parsed.errors[0] || "File Excel tidak valid." };
  }

  const fileHash = crypto.createHash("sha256").update(fileBuffer).digest("hex");
  const proposedTitle = parsed.payload?.programInfo?.title || path.basename(fileName, ".xlsx").slice(0, 160);
  const proposedCategory = parsed.payload?.programInfo?.proposedCategory || "Umum";
  const validationJson = JSON.stringify({
    errors: parsed.errors,
    warnings: parsed.warnings,
    summary: parsed.summary,
  });
  const payloadJson = JSON.stringify(parsed.payload || {});

  const conn = await pool.getConnection();
  let uploadedWorkbook = null;
  let storedFilename = null;
  try {
    await conn.beginTransaction();

    let targetSubId = submissionId ? Number(submissionId) : null;
    let nextVersion = 1;

    if (targetSubId) {
      const [existing] = await conn.execute(
        `SELECT id, mentor_user_id, status, current_version FROM program_submissions WHERE id = ? FOR UPDATE`,
        [targetSubId]
      );
      if (existing.length === 0 || Number(existing[0].mentor_user_id) !== Number(mentorUserId)) {
        await conn.rollback();
        return { ok: false, status: 404, message: "Pengajuan program tidak ditemukan." };
      }
      if (!["DRAFT", "REVISION_REQUIRED"].includes(existing[0].status)) {
        await conn.rollback();
        return {
          ok: false,
          status: 400,
          message: `Pengajuan berstatus ${existing[0].status} tidak dapat diubah.`,
        };
      }
      nextVersion = Number(existing[0].current_version) + 1;
      await conn.execute(
        `UPDATE program_submissions
         SET proposed_title = ?, proposed_category = ?, current_version = ?, status = 'DRAFT'
         WHERE id = ?`,
        [proposedTitle, proposedCategory, nextVersion, targetSubId]
      );
    } else {
      const [ins] = await conn.execute(
        `INSERT INTO program_submissions (mentor_user_id, proposed_title, proposed_category, status, current_version)
         VALUES (?, ?, ?, 'DRAFT', 1)`,
        [mentorUserId, proposedTitle, proposedCategory]
      );
      targetSubId = Number(ins.insertId);
    }

    storedFilename = `sub-${targetSubId}-v${nextVersion}-${fileHash.slice(0, 12)}.xlsx`;
    uploadedWorkbook = await uploadStoredFile({
      namespace: "program-submissions",
      fileName: storedFilename,
      buffer: fileBuffer,
      contentType:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      localDir: STORAGE_DIR,
    });

    await conn.execute(
      `INSERT INTO program_submission_versions
         (submission_id, version_number, original_filename, stored_path, file_hash, file_size_bytes,
          mentor_notes, parsed_payload, validation_report, is_valid, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        targetSubId,
        nextVersion,
        String(fileName).slice(0, 255),
        storedFilename,
        fileHash,
        fileBuffer.length,
        mentorNotes ? String(mentorNotes).trim().slice(0, 2000) : null,
        payloadJson,
        validationJson,
        parsed.isValid ? 1 : 0,
        mentorUserId,
      ]
    );

    await conn.commit();
    return {
      ok: true,
      status: 201,
      submissionId: targetSubId,
      versionNumber: nextVersion,
      isValid: parsed.isValid,
      validationReport: {
        errors: parsed.errors,
        warnings: parsed.warnings,
        summary: parsed.summary,
      },
    };
  } catch (err) {
    await conn.rollback().catch(() => {});
    if (uploadedWorkbook && storedFilename) {
      await deleteStoredFile({
        namespace: "program-submissions",
        fileName: storedFilename,
        url: uploadedWorkbook.url,
        localDir: STORAGE_DIR,
      });
    }
    throw err;
  } finally {
    conn.release();
  }
}

export async function submitMentorSubmission({ mentorUserId, submissionId }) {
  const mentorGuard = await assertVerifiedMentorForSubmission(mentorUserId);
  if (!mentorGuard.ok) return mentorGuard;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute(
      `SELECT id, mentor_user_id, proposed_title, status, current_version
       FROM program_submissions WHERE id = ? FOR UPDATE`,
      [submissionId]
    );
    if (rows.length === 0 || Number(rows[0].mentor_user_id) !== Number(mentorUserId)) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Pengajuan tidak ditemukan." };
    }
    const sub = rows[0];
    if (!["DRAFT", "REVISION_REQUIRED"].includes(sub.status)) {
      await conn.rollback();
      return { ok: false, status: 400, message: `Pengajuan berstatus ${sub.status} sudah dikirim.` };
    }

    const [vers] = await conn.execute(
      `SELECT is_valid FROM program_submission_versions
       WHERE submission_id = ? AND version_number = ? LIMIT 1`,
      [submissionId, sub.current_version]
    );
    if (vers.length === 0 || Number(vers[0].is_valid) !== 1) {
      await conn.rollback();
      return {
        ok: false,
        status: 400,
        message: "Workbook belum lolos validasi wajib. Perbaiki error terlebih dahulu sebelum mengirim.",
      };
    }

    await conn.execute(
      `UPDATE program_submissions SET status = 'SUBMITTED' WHERE id = ?`,
      [submissionId]
    );
    await conn.execute(
      `INSERT INTO program_submission_reviews (submission_id, version_number, actor_id, action, notes)
       VALUES (?, ?, ?, 'SUBMITTED', 'Pengajuan dikirim oleh Mentor untuk diperiksa Admin.')`,
      [submissionId, sub.current_version, mentorUserId]
    );
    await conn.commit();

    await notifyAllAdmins({
      title: "Pengajuan Program Baru dari Mentor",
      message: `Mentor mengajukan program "${sub.proposed_title}" (versi ${sub.current_version}) untuk ditinjau.`,
      targetUrl: "/admin/program-submissions",
      eventKey: `program-sub-${submissionId}-v${sub.current_version}-submitted`,
      referenceId: submissionId,
    });

    return { ok: true, status: 200 };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}
