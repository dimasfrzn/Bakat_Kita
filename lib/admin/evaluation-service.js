import "server-only";

import { randomBytes } from "node:crypto";
import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";
import { logAdminAuditWithConn } from "@/lib/admin/audit-service";

const VALID_REVOKE_REASONS = new Set([
  "PLAGIARISM",
  "POLICY_VIOLATION",
  "ISSUED_IN_ERROR",
  "DATA_CORRECTION",
  "OWNER_REQUEST",
]);

function toIso(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

export async function getAdminEvaluationWorkspace({ search = "", certStatus = "", rating = "" } = {}) {
  const like = search.trim() ? `%${search.trim().slice(0, 80)}%` : null;

  const certConds = [];
  const certParams = [];
  if (certStatus === "ISSUED" || certStatus === "REVOKED") {
    certConds.push("c.status = ?");
    certParams.push(certStatus);
  }
  if (like) {
    certConds.push("(c.certificate_code LIKE ? OR c.recipient_name LIKE ? OR c.holder_name LIKE ? OR p.title LIKE ?)");
    certParams.push(like, like, like, like);
  }
  const certWhere = certConds.length ? `WHERE ${certConds.join(" AND ")}` : "";

  const revConds = [];
  const revParams = [];
  if (rating && /^[1-5]$/.test(String(rating))) {
    revConds.push("r.rating = ?");
    revParams.push(Number(rating));
  }
  if (like) {
    revConds.push("(r.review_text LIKE ? OR p.title LIKE ? OR pr.full_name LIKE ? OR u.email LIKE ?)");
    revParams.push(like, like, like, like);
  }
  const revWhere = revConds.length ? `WHERE ${revConds.join(" AND ")}` : "";

  const [summaryRows, certs, reviews] = await Promise.all([
    query(
      `SELECT
         (SELECT COUNT(*) FROM certificates WHERE status = 'ISSUED') AS issued_count,
         (SELECT COUNT(*) FROM certificates WHERE status = 'REVOKED') AS revoked_count,
         (SELECT COUNT(*) FROM program_reviews) AS review_count,
         (SELECT COALESCE(AVG(rating), 0) FROM program_reviews) AS avg_rating`,
      []
    ),
    query(
      `SELECT c.id, c.certificate_code, c.status, c.version_no, c.revoke_reason, c.revoke_note,
              c.holder_name, c.recipient_name, c.public_verification_token, c.issued_at, c.revoked_at,
              COALESCE(NULLIF(c.class_title, ''), p.title) AS program_title, u.email AS user_email
       FROM certificates c
       JOIN programs p ON p.id = c.program_id
       JOIN users u ON u.id = c.user_id
       ${certWhere}
       ORDER BY c.issued_at DESC, c.id DESC
       LIMIT 50`,
      certParams
    ),
    query(
      `SELECT r.id, r.rating, r.review_text, r.created_at,
              p.title AS program_title,
              COALESCE(pr.full_name, u.email) AS reviewer_name,
              u.email AS reviewer_email,
              cert.certificate_code, cert.status AS cert_status
       FROM program_reviews r
       JOIN programs p ON p.id = r.program_id
       JOIN users u ON u.id = r.user_id
       LEFT JOIN profiles pr ON pr.user_id = u.id
       LEFT JOIN certificates cert ON cert.enrollment_id = r.enrollment_id AND cert.program_id = r.program_id
       ${revWhere}
       ORDER BY r.created_at DESC, r.id DESC
       LIMIT 50`,
      revParams
    ),
  ]);

  const s = summaryRows[0] || {};
  return {
    summary: {
      issuedCount: Number(s.issued_count ?? 0),
      revokedCount: Number(s.revoked_count ?? 0),
      reviewCount: Number(s.review_count ?? 0),
      averageRating: Number(Number(s.avg_rating ?? 0).toFixed(2)),
    },
    certificates: certs.map((c) => ({
      id: Number(c.id),
      certificateCode: c.certificate_code,
      status: c.status,
      versionNo: Number(c.version_no ?? 1),
      holderName: c.recipient_name || c.holder_name,
      programTitle: c.program_title,
      userEmail: c.user_email,
      verificationToken: c.public_verification_token,
      revokeReason: c.revoke_reason || "",
      revokeNote: c.revoke_note || "",
      issuedAt: toIso(c.issued_at),
      revokedAt: toIso(c.revoked_at),
    })),
    reviews: reviews.map((r) => ({
      id: Number(r.id),
      rating: Number(r.rating),
      comment: r.review_text || "",
      programTitle: r.program_title,
      reviewerName: r.reviewer_name,
      reviewerEmail: r.reviewer_email,
      certificateCode: r.certificate_code || "-",
      certStatus: r.cert_status || "-",
      createdAt: toIso(r.created_at),
    })),
  };
}

export async function updateAdminCertificate({ actorId, certificateId, body }) {
  if (!/^\d+$/.test(String(certificateId))) {
    return { ok: false, status: 400, message: "ID sertifikat tidak valid." };
  }
  const cid = Number(certificateId);
  const [rows] = await pool.execute(`SELECT * FROM certificates WHERE id = ? LIMIT 1`, [cid]);
  const current = rows[0];
  if (!current) return { ok: false, status: 404, message: "Sertifikat tidak ditemukan." };

  const mode = body?.mode;
  if (mode === "REVOKE") {
    if (current.status === "REVOKED") {
      return { ok: false, status: 400, message: "Sertifikat sudah berstatus REVOKED." };
    }
    const reason = VALID_REVOKE_REASONS.has(body.revokeReason) ? body.revokeReason : "POLICY_VIOLATION";
    const note = typeof body.revokeNote === "string" ? body.revokeNote.trim().slice(0, 500) : "";

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.execute(
        `UPDATE certificates
         SET status = 'REVOKED', revoke_reason = ?, revoke_note = ?, revoked_by = ?, revoked_at = NOW()
         WHERE id = ?`,
        [reason, note || null, Number(actorId), cid]
      );
      await conn.execute(
        `INSERT INTO status_history (entity_type, entity_id, actor_id, from_status, to_status, reason)
         VALUES ('CERTIFICATE', ?, ?, ?, 'REVOKED', ?)`,
        [cid, Number(actorId), current.status, note || reason]
      );
      await logAdminAuditWithConn(conn, {
        actorId,
        actorRole: "ADMIN",
        action: "ADMIN_CERTIFICATE_REVOKE",
        module: "CERTIFICATES",
        targetType: "CERTIFICATE",
        targetId: cid,
        before: { status: current.status, certificateCode: current.certificate_code },
        after: { status: "REVOKED", revokeReason: reason, revokeNote: note },
      });
      await conn.commit();
    } catch (err) {
      await conn.rollback().catch(() => {});
      throw err;
    } finally {
      conn.release();
    }

    return { ok: true, status: 200 };
  }

  if (mode === "CORRECT_NAME") {
    if (current.status === "REVOKED") {
      return {
        ok: false,
        status: 409,
        message: "Sertifikat yang sudah dicabut (REVOKED) tidak dapat dikoreksi namanya.",
      };
    }
    const nextName = typeof body.recipientName === "string" ? body.recipientName.trim().slice(0, 120) : "";
    if (nextName.length < 2) {
      return { ok: false, status: 400, message: "Nama penerima sertifikat minimal 2 karakter." };
    }
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [lockedRows] = await conn.execute(
        `SELECT * FROM certificates WHERE id = ? LIMIT 1 FOR UPDATE`,
        [cid]
      );
      const locked = lockedRows[0];
      if (!locked) {
        await conn.rollback();
        return { ok: false, status: 404, message: "Sertifikat tidak ditemukan." };
      }
      if (locked.status === "REVOKED") {
        await conn.rollback();
        return {
          ok: false,
          status: 409,
          message: "Sertifikat yang sudah dicabut (REVOKED) tidak dapat dikoreksi namanya.",
        };
      }

      const nextVersionNo = Number(locked.version_no || 1) + 1;
      const year = new Date().getFullYear();
      const newCode = `BK-${year}-${randomBytes(3).toString("hex").toUpperCase()}`;
      const newToken = randomBytes(32).toString("hex").toUpperCase();
      const certType = locked.certificate_type || "COMPLETION";

      // Step 1: Mark previous version REVOKED (DATA_CORRECTION) and release issued_enrollment_key
      await conn.execute(
        `UPDATE certificates
         SET status = 'REVOKED',
             revoke_reason = 'DATA_CORRECTION',
             revoke_note = ?,
             revoked_by = ?,
             revoked_at = NOW(),
             issued_enrollment_key = NULL
         WHERE id = ?`,
        [`Koreksi nama menjadi ${nextName}`, Number(actorId), cid]
      );

      // Step 2: Insert replacement version preserving historical snapshot fields
      const [insRes] = await conn.execute(
        `INSERT INTO certificates
           (certificate_code, status, certificate_type, version_no, enrollment_id, user_id, program_id,
            holder_name, recipient_name, public_verification_token, class_title, project_title, final_score, mentor_name,
            completed_at, issued_enrollment_key)
         VALUES (?, 'ISSUED', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newCode,
          certType,
          nextVersionNo,
          locked.enrollment_id,
          locked.user_id,
          locked.program_id,
          nextName,
          nextName,
          newToken,
          locked.class_title,
          locked.project_title,
          locked.final_score,
          locked.mentor_name,
          locked.completed_at,
          locked.enrollment_id,
        ]
      );
      const newCertId = Number(insRes.insertId);

      // Step 3: Link old version -> replacement version (satisfies fk_certificates_3)
      await conn.execute(
        `UPDATE certificates
         SET replaced_by_id = ?, replaced_by_version = ?
         WHERE id = ?`,
        [newCertId, nextVersionNo, cid]
      );

      // Step 4: Record status_history & atomic audit log
      await conn.execute(
        `INSERT INTO status_history (entity_type, entity_id, actor_id, from_status, to_status, reason)
         VALUES ('CERTIFICATE', ?, ?, ?, 'REVOKED', ?)`,
        [cid, Number(actorId), locked.status, `DATA_CORRECTION -> v${nextVersionNo} (#${newCertId})`]
      );

      await logAdminAuditWithConn(conn, {
        actorId,
        actorRole: "ADMIN",
        action: "ADMIN_CERTIFICATE_CORRECT_NAME",
        module: "CERTIFICATES",
        targetType: "CERTIFICATE",
        targetId: newCertId,
        before: {
          certificateId: cid,
          versionNo: Number(locked.version_no || 1),
          certificateCode: locked.certificate_code,
          recipientName: locked.recipient_name || locked.holder_name,
        },
        after: {
          certificateId: newCertId,
          versionNo: nextVersionNo,
          certificateCode: newCode,
          recipientName: nextName,
          replacedCertificateId: cid,
        },
      });
      await conn.commit();
      return { ok: true, status: 200, certificateId: newCertId, versionNo: nextVersionNo };
    } catch (err) {
      await conn.rollback().catch(() => {});
      throw err;
    } finally {
      conn.release();
    }
  }

  return { ok: false, status: 400, message: "Aksi sertifikat tidak valid." };
}

export async function deleteAdminReview({ actorId, reviewId }) {
  if (!/^\d+$/.test(String(reviewId))) {
    return { ok: false, status: 400, message: "ID ulasan tidak valid." };
  }
  const rid = Number(reviewId);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute(
      `SELECT id, program_id, rating, review_text FROM program_reviews WHERE id = ? LIMIT 1 FOR UPDATE`,
      [rid]
    );
    const current = rows[0];
    if (!current) {
      await conn.rollback();
      return { ok: false, status: 404, message: "Ulasan tidak ditemukan." };
    }

    await conn.execute(`DELETE FROM program_reviews WHERE id = ?`, [rid]);
    await logAdminAuditWithConn(conn, {
      actorId,
      actorRole: "ADMIN",
      action: "ADMIN_REVIEW_DELETE",
      module: "REVIEWS",
      targetType: "PROGRAM_REVIEW",
      targetId: rid,
      before: { programId: current.program_id, rating: current.rating, reviewText: current.review_text },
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
