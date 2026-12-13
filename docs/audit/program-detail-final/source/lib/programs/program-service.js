import "server-only";

import pool from "@/lib/db/connection";
import { isActiveProgramEnrollmentDuplicate } from "@/lib/programs/enrollment-contract";

class ProgramServiceError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function reject(status, code, message) {
  throw new ProgramServiceError(status, code, message);
}

function asSafeJsonId(value) {
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1) {
    throw new Error("Database identifier exceeds the supported JSON integer range.");
  }
  return number;
}

function isoDate(value) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

function enrollmentResponse(row, existing) {
  return {
    status: existing ? 200 : 201,
    body: {
      success: true,
      existing,
      data: {
        enrollmentId: asSafeJsonId(row.id),
        programId: asSafeJsonId(row.program_id),
        classId: asSafeJsonId(row.class_id),
        curriculumVersionId: asSafeJsonId(row.curriculum_version_id),
        status: row.status,
        enrolledAt: isoDate(row.enrolled_at),
      },
    },
  };
}

async function findActiveEnrollment(conn, userId, programId) {
  const [rows] = await conn.execute(
    `SELECT id, user_id, class_id, program_id, curriculum_version_id, status, enrolled_at
     FROM enrollments
     WHERE user_id = ? AND program_id = ? AND status = 'ACTIVE'
     LIMIT 1`,
    [userId, programId]
  );
  return rows[0] ?? null;
}

async function findLatestProgramEnrollment(conn, userId, programId) {
  const [rows] = await conn.execute(
    `SELECT id, user_id, class_id, program_id, curriculum_version_id, status, enrolled_at
     FROM enrollments
     WHERE user_id = ? AND program_id = ?
     ORDER BY enrolled_at DESC, id DESC
     LIMIT 1 FOR UPDATE`,
    [userId, programId]
  );
  return rows[0] ?? null;
}

export async function createProgramEnrollment({ userId, programId, paymentId }) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    let conn;
    let transactionOpen = false;

    const releaseConnection = () => {
      const acquiredConnection = conn;
      conn = undefined;
      if (!acquiredConnection) return;

      try {
        acquiredConnection.release();
      } catch (releaseError) {
        console.error(
          "[program.enrollment] connection release failed",
          releaseError?.code || releaseError?.name || "Error"
        );
        try {
          acquiredConnection.destroy();
        } catch (destroyError) {
          console.error(
            "[program.enrollment] failed connection disposal failed",
            destroyError?.code || destroyError?.name || "Error"
          );
        }
      }
    };

    try {
      conn = await pool.getConnection();
      await conn.beginTransaction();
      transactionOpen = true;

      const [users] = await conn.execute(
        `SELECT id FROM users
         WHERE id = ? AND status = 'ACTIVE' AND deleted_at IS NULL
         FOR UPDATE`,
        [userId]
      );
      if (!users.length) reject(401, "ACCOUNT_INACTIVE", "Akun tidak aktif atau tidak ditemukan.");

      const [programs] = await conn.execute(
        `SELECT id, career_path_id, slug, name, price_idr, currency, status
         FROM programs WHERE id = ? FOR UPDATE`,
        [programId]
      );
      const program = programs[0];
      if (!program || program.status !== "PUBLISHED") {
        reject(404, "PROGRAM_UNAVAILABLE", "Program tidak ditemukan atau belum tersedia.");
      }

      const [careerPaths] = await conn.execute(
        `SELECT id, is_active FROM career_paths WHERE id = ? FOR UPDATE`,
        [program.career_path_id]
      );
      if (!careerPaths.length || Number(careerPaths[0].is_active) !== 1) {
        reject(404, "PROGRAM_UNAVAILABLE", "Program tidak ditemukan atau belum tersedia.");
      }

      const [classes] = await conn.execute(
        `SELECT id, program_id, career_path_id, curriculum_version_id, title, description
         FROM classes
         WHERE program_id = ? AND career_path_id = ? AND status = 'PUBLISHED'
         LIMIT 1 FOR UPDATE`,
        [program.id, program.career_path_id]
      );
      const programClass = classes[0];
      if (!programClass) reject(404, "PROGRAM_UNAVAILABLE", "Program tidak ditemukan atau belum tersedia.");

      const [versions] = await conn.execute(
        `SELECT id, program_id, version_no, title, status, published_at
         FROM curriculum_versions
         WHERE id = ? AND program_id = ? AND status = 'PUBLISHED' AND published_at IS NOT NULL
         FOR UPDATE`,
        [programClass.curriculum_version_id, program.id]
      );
      if (!versions.length) reject(404, "PROGRAM_UNAVAILABLE", "Program tidak ditemukan atau belum tersedia.");

      if (program.price_idr === null || program.price_idr === undefined) {
        reject(422, "PRICE_UNDECIDED", "Harga Program belum ditentukan.");
      }
      if (program.currency !== "IDR") {
        reject(422, "CURRENCY_UNSUPPORTED", "Mata uang Program belum didukung.");
      }

      const activeEnrollment = await findActiveEnrollment(conn, userId, program.id);
      if (activeEnrollment) {
        await conn.commit();
        transactionOpen = false;
        return enrollmentResponse(activeEnrollment, true);
      }

      const free = BigInt(String(program.price_idr)) === 0n;
      let verifiedPaymentAt = null;
      if (free) {
        if (paymentId !== undefined) {
          reject(422, "PAYMENT_NOT_ALLOWED", "Program gratis tidak menerima referensi pembayaran.");
        }
      } else {
        reject(503, "PAYMENT_PROVIDER_UNAVAILABLE", "Enrollment Program berbayar dinonaktifkan sampai pembayaran dapat diverifikasi oleh provider.");
      }

      const latestEnrollment = await findLatestProgramEnrollment(conn, userId, program.id);
      if (latestEnrollment?.status === "COMPLETED") {
        reject(409, "PROGRAM_COMPLETED", "Program ini sudah diselesaikan. Pendaftaran ulang belum tersedia.");
      }
      if (latestEnrollment?.status === "ARCHIVED") {
        reject(409, "REENROLLMENT_UNAVAILABLE", "Enrollment Program sebelumnya diarsipkan dan belum dapat didaftarkan ulang.");
      }
      if (latestEnrollment?.status === "ACTIVE") {
        await conn.commit();
        transactionOpen = false;
        return enrollmentResponse(latestEnrollment, true);
      }

      const [attemptRows] = await conn.execute(
        `SELECT COALESCE(MAX(attempt_no), 0) + 1 AS next_attempt_no
         FROM enrollments WHERE user_id = ? AND program_id = ?`,
        [userId, program.id]
      );
      const attemptNo = Number(attemptRows[0]?.next_attempt_no);
      if (!Number.isSafeInteger(attemptNo) || attemptNo < 1) {
        throw new Error("Program attempt number is outside the supported integer range.");
      }

      const [insert] = await conn.execute(
        `INSERT INTO enrollments
          (user_id, class_id, program_id, curriculum_version_id, attempt_no, status, payment_id, payment_verified_at)
         VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, ?)`,
        [userId, programClass.id, program.id, programClass.curriculum_version_id, attemptNo, paymentId ?? null, verifiedPaymentAt]
      );

      const [modules] = await conn.execute(
        `SELECT id FROM modules WHERE class_id = ? AND is_active = 1 ORDER BY position, id`,
        [programClass.id]
      );
      for (const moduleRow of modules) {
        await conn.execute(
          `INSERT INTO module_progress (enrollment_id, class_id, module_id)
           VALUES (?, ?, ?)`,
          [insert.insertId, programClass.id, moduleRow.id]
        );
      }

      const [createdRows] = await conn.execute(
        `SELECT id, program_id, class_id, curriculum_version_id, status, enrolled_at
         FROM enrollments WHERE id = ? AND user_id = ?`,
        [insert.insertId, userId]
      );
      if (!createdRows.length) throw new Error("Created Enrollment could not be read back.");
      await conn.execute(
        `INSERT INTO status_history (entity_type, entity_id, actor_id, from_status, to_status, reason)
         VALUES ('ENROLLMENT', ?, ?, NULL, 'ACTIVE', 'Program enrollment created')`,
        [createdRows[0].id, userId]
      );
      const result = enrollmentResponse(createdRows[0], false);
      await conn.commit();
      transactionOpen = false;
      return result;
    } catch (error) {
      let rollbackSucceeded = !transactionOpen;
      if (conn && transactionOpen) {
        try {
          await conn.rollback();
          rollbackSucceeded = true;
        } catch (rollbackError) {
          console.error(
            "[program.enrollment] rollback failed",
            error?.code || error?.name || "Error",
            rollbackError?.code || rollbackError?.name || "Error"
          );
          const failedConnection = conn;
          conn = undefined;
          try {
            failedConnection.destroy();
          } catch (destroyError) {
            console.error(
              "[program.enrollment] failed connection disposal failed",
              error?.code || error?.name || "Error",
              destroyError?.code || destroyError?.name || "Error"
            );
          }
        }
        transactionOpen = false;
      }

      if (isActiveProgramEnrollmentDuplicate(error)) {
        if (rollbackSucceeded !== true) {
          console.error("[program.enrollment] duplicate verification skipped because rollback was not confirmed");
          return {
            status: 409,
            body: { success: false, code: "ENROLLMENT_CONFLICT", message: "Enrollment tidak dapat dibuat karena terjadi konflik." },
          };
        }

        // The transaction connection must be returned before the pool acquires
        // another connection for the post-rollback verification read.
        releaseConnection();
        try {
          const [rows] = await pool.execute(
            `SELECT id, user_id, class_id, program_id, curriculum_version_id, status, enrolled_at
             FROM enrollments
             WHERE user_id = ? AND program_id = ? AND status = 'ACTIVE'
             LIMIT 1`,
            [userId, programId]
          );
          const existing = rows[0] ?? null;
          if (existing) return enrollmentResponse(existing, true);
        } catch (lookupError) {
          console.error(
            "[program.enrollment] duplicate verification failed",
            error?.code || error?.name || "Error",
            lookupError?.code || lookupError?.name || "Error"
          );
        }
        return {
          status: 409,
          body: { success: false, code: "ENROLLMENT_CONFLICT", message: "Enrollment tidak dapat dibuat karena terjadi konflik." },
        };
      }

      if (error?.code === "ER_DUP_ENTRY" || error?.errno === 1062) {
        console.error("[program.enrollment] unexpected duplicate constraint", error?.code || error?.errno);
        return {
          status: 409,
          body: { success: false, code: "ENROLLMENT_CONFLICT", message: "Enrollment tidak dapat dibuat karena terjadi konflik." },
        };
      }

      if (rollbackSucceeded && (error?.errno === 1213 || error?.errno === 1205) && attempt === 0) continue;
      if (error instanceof ProgramServiceError) {
        return { status: error.status, body: { success: false, code: error.code, message: error.message } };
      }

      if (["ER_NO_REFERENCED_ROW_2", "ER_CHECK_CONSTRAINT_VIOLATED", "ER_SIGNAL_EXCEPTION"].includes(error?.code)) {
        console.error("[program.enrollment] integrity rejection", error?.code);
        return { status: 409, body: { success: false, code: "ENROLLMENT_CONFLICT", message: "Enrollment tidak dapat diproses dengan data saat ini." } };
      }
      if (error?.errno === 1213 || error?.errno === 1205) {
        return { status: 503, body: { success: false, code: "RETRYABLE_DATABASE_CONFLICT", message: "Permintaan belum dapat diproses. Silakan coba kembali." } };
      }

      console.error("[program.enrollment] failed", error?.code || error?.name || "Error");
      return { status: 500, body: { success: false, code: "INTERNAL_ERROR", message: "Enrollment gagal diproses. Silakan coba kembali." } };
    } finally {
      conn?.release();
    }
  }

  return { status: 503, body: { success: false, code: "RETRYABLE_DATABASE_CONFLICT", message: "Permintaan belum dapat diproses. Silakan coba kembali." } };
}

export async function listProgramEnrollments(userId) {
  const [rows] = await pool.execute(
    `SELECT e.id AS enrollment_id, e.program_id, p.slug AS program_slug, p.name AS program_name,
            e.class_id, e.curriculum_version_id, e.status, e.enrolled_at, e.completed_at
     FROM enrollments e
     JOIN programs p ON p.id = e.program_id
     WHERE e.user_id = ? AND e.program_id IS NOT NULL
     ORDER BY e.enrolled_at DESC, e.id DESC`,
    [userId]
  );

  return rows.map((row) => ({
    enrollmentId: asSafeJsonId(row.enrollment_id),
    program: {
      id: asSafeJsonId(row.program_id),
      slug: row.program_slug,
      name: row.program_name,
    },
    classId: asSafeJsonId(row.class_id),
    curriculumVersionId: asSafeJsonId(row.curriculum_version_id),
    status: row.status,
    enrolledAt: isoDate(row.enrolled_at),
    completedAt: isoDate(row.completed_at),
  }));
}
