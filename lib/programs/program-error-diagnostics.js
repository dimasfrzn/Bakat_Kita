function safeDiagnosticValue(value, fallback) {
  return typeof value === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(value) ? value : fallback;
}

function missingTableIdentifier(error) {
  if (error?.code !== "ER_NO_SUCH_TABLE") return "UNKNOWN";
  const message = typeof error?.sqlMessage === "string" ? error.sqlMessage : error?.message;
  if (typeof message !== "string") return "UNKNOWN";
  const match = message.match(/Table\s+['"`]([^'"`]+)['"`]\s+doesn't exist/i);
  const identifier = match?.[1]?.split(".").at(-1);
  return safeDiagnosticValue(identifier, "UNKNOWN");
}

export function createProgramErrorDiagnostic(stage, error) {
  return {
    stage: safeDiagnosticValue(stage, "unknown"),
    errorName: safeDiagnosticValue(error?.name, "Error"),
    errorCode: safeDiagnosticValue(error?.code, "UNKNOWN"),
    sqlState: safeDiagnosticValue(error?.sqlState ?? error?.sqlstate, "UNKNOWN"),
    missingTable: missingTableIdentifier(error),
  };
}
