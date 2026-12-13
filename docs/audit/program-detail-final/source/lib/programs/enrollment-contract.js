const ACTIVE_PROGRAM_ENROLLMENT_KEY = "uqg_enrollments_program_active";
const ENROLLMENT_STATUSES = new Set(["ACTIVE", "COMPLETED", "ARCHIVED"]);

function positiveSafeInteger(value) {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

export function isActiveProgramEnrollmentDuplicate(error) {
  if (error?.code !== "ER_DUP_ENTRY" && error?.errno !== 1062) return false;

  const messages = [error?.sqlMessage, error?.message].filter((value) => typeof value === "string");
  return messages.some((message) => {
    const match = message.match(/\bfor key\s+['"`]([^'"`]+)['"`]/i);
    if (!match) return false;
    const keyName = match[1].split(".").at(-1);
    return keyName?.toLowerCase() === ACTIVE_PROGRAM_ENROLLMENT_KEY;
  });
}

export function validateProgramEnrollmentPost(payload, requestedProgramId) {
  const programId = positiveSafeInteger(requestedProgramId);
  const data = payload?.data;
  const enrollmentId = positiveSafeInteger(data?.enrollmentId);

  if (
    payload?.success !== true ||
    typeof payload.existing !== "boolean" ||
    !programId ||
    !data ||
    typeof data !== "object" ||
    positiveSafeInteger(data.programId) !== programId ||
    !enrollmentId ||
    (data.status !== undefined && data.status !== "ACTIVE")
  ) {
    throw new Error("Respons enrollment tidak valid.");
  }

  return { enrollmentId, programId };
}

export function findProgramEnrollment(data, requestedProgramId) {
  if (!Array.isArray(data)) throw new Error("Respons status enrollment tidak valid.");

  const programId = positiveSafeInteger(requestedProgramId);
  if (!programId) throw new Error("Program tidak valid.");

  const enrollment = data.find((item) => positiveSafeInteger(item?.program?.id) === programId);
  if (!enrollment) return null;

  const enrollmentId = positiveSafeInteger(enrollment.enrollmentId);
  if (!enrollmentId || !ENROLLMENT_STATUSES.has(enrollment.status)) {
    throw new Error("Status enrollment tidak valid.");
  }

  return { enrollmentId, status: enrollment.status };
}
