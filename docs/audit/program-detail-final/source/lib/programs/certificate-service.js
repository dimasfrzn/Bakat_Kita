import "server-only";
import pool from "@/lib/db/connection";

export function isProgramCertificateSchemaUnavailable(error) {
  return error?.code === "PROGRAM_CERTIFICATE_SCHEMA_UNAVAILABLE";
}

function rethrowIfCertificateSchemaMissing(error) {
  if (error?.code !== "ER_BAD_FIELD_ERROR" && error?.code !== "ER_NO_SUCH_TABLE") throw error;
  const unavailable = new Error("Fitur sertifikat dinonaktifkan karena schema pendukung belum tersedia.");
  unavailable.code = "PROGRAM_CERTIFICATE_SCHEMA_UNAVAILABLE";
  throw unavailable;
}

export async function getOwnedProgramCertificate(userId, programId) {
  try {
    const [rows] = await pool.execute(
      `SELECT c.id, c.certificate_code, c.recipient_name, c.public_verification_token, c.issued_at,
              p.id AS program_id, p.name AS program_name
       FROM certificates c JOIN programs p ON p.id=c.program_id
       WHERE c.user_id=? AND c.program_id=? AND c.status='ISSUED'
       ORDER BY c.issued_at DESC, c.id DESC LIMIT 1`,
      [userId, programId]
    );
    return rows[0] ?? null;
  } catch (error) {
    rethrowIfCertificateSchemaMissing(error);
  }
}

export async function getPublicCertificateVerification(token) {
  try {
    const [rows] = await pool.execute(
      `SELECT c.certificate_code, c.recipient_name, c.issued_at, c.status, p.name AS program_name
       FROM certificates c JOIN programs p ON p.id=c.program_id
       WHERE c.public_verification_token=? AND c.status IN ('ISSUED','REVOKED') LIMIT 1`,
      [token]
    );
    return rows[0] ?? null;
  } catch (error) {
    rethrowIfCertificateSchemaMissing(error);
  }
}

export async function listOwnedProgramCertificates(userId) {
  try {
    const [rows] = await pool.execute(
      `SELECT c.program_id, c.certificate_code, c.recipient_name, c.public_verification_token,
              c.issued_at, p.name AS program_name
       FROM certificates c JOIN programs p ON p.id=c.program_id
       WHERE c.user_id=? AND c.program_id IS NOT NULL AND c.status='ISSUED'
       ORDER BY c.issued_at DESC, c.id DESC`,
      [userId]
    );
    return rows;
  } catch (error) {
    rethrowIfCertificateSchemaMissing(error);
  }
}

export async function claimProgramCertificate({ userId, programId }) {
  const existing = await getOwnedProgramCertificate(userId, programId);
  if (existing) return { status: 200, body: { success: true, existing: true, data: existing } };

  try {
    const [revokedRows] = await pool.execute(
      `SELECT id FROM certificates
       WHERE user_id=? AND program_id=? AND status='REVOKED'
       ORDER BY issued_at DESC, id DESC LIMIT 1`,
      [userId, programId]
    );
    if (revokedRows.length) return {
      status: 409,
      body: {
        success: false,
        code: "PROGRAM_CERTIFICATE_REVOKED",
        message: "Sertifikat Program yang pernah dicabut memerlukan peninjauan sebelum klaim baru dapat diproses.",
      },
    };
  } catch (error) {
    rethrowIfCertificateSchemaMissing(error);
  }

  const [programs] = await pool.execute(
    `SELECT id FROM programs WHERE id=? AND status='PUBLISHED' LIMIT 1`,
    [programId]
  );
  if (!programs.length) return { status: 404, body: { success: false, code: "PROGRAM_UNAVAILABLE", message: "Program tidak ditemukan atau belum tersedia." } };

  const [enrollments] = await pool.execute(
    `SELECT id, status FROM enrollments
     WHERE user_id=? AND program_id=?
     ORDER BY enrolled_at DESC, id DESC LIMIT 1`,
    [userId, programId]
  );
  if (!enrollments.length) return { status: 403, body: { success: false, code: "ENROLLMENT_REQUIRED", message: "Enrollment Program yang memenuhi syarat tidak ditemukan." } };
  if (enrollments[0].status !== "COMPLETED") return { status: 409, body: { success: false, code: "PROGRAM_INCOMPLETE", message: "Enrollment harus berstatus COMPLETED sebelum sertifikat dapat diklaim." } };

  // The approved LessonProgress/K-41 validator and completion evidence model are not implemented.
  // A COMPLETED enrollment alone is insufficient authority to issue a certificate.
  return {
    status: 409,
    body: {
      success: false,
      code: "COMPLETION_VALIDATION_UNAVAILABLE",
      message: "Klaim ditahan karena validator LessonProgress/K-41 dan bukti completion yang disetujui belum tersedia.",
    },
  };
}
