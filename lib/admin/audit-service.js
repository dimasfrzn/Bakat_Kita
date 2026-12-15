import "server-only";

import pool from "@/lib/db/connection";
import { query } from "@/lib/db/query";

export const SENSITIVE_KEY_RE =
  /(password|secret|token|cookie|authorization|salt|hash|va_number|qris|api_?key|private_?key|access_?key|credential|client_secret|smtp_password|gemini_api_key)/i;

export function isSensitiveAuditKey(key) {
  return SENSITIVE_KEY_RE.test(String(key || ""));
}

export function sanitizeAuditValue(value, depth = 0) {
  if (value === null || value === undefined) return null;
  if (depth > 4) return "[Truncated]";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (Array.isArray(value)) {
    return value.slice(0, 30).map((item) => sanitizeAuditValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const out = {};
    const settingKeyName =
      typeof value.key === "string"
        ? value.key
        : typeof value.setting_key === "string"
          ? value.setting_key
          : null;
    const isSensitiveSettingPair = Boolean(settingKeyName && isSensitiveAuditKey(settingKeyName));

    for (const [key, val] of Object.entries(value)) {
      if (isSensitiveAuditKey(key) || (isSensitiveSettingPair && (key === "value" || key === "setting_value"))) {
        out[key] = "[REDACTED]";
      } else {
        out[key] = sanitizeAuditValue(val, depth + 1);
      }
    }
    return out;
  }
  return String(value);
}

/**
 * Append-only Admin Activity Log writer.
 * Tidak ada operasi UPDATE atau DELETE terhadap tabel audit_logs.
 */
export async function logAdminAuditWithConn(
  conn,
  {
    actorId,
    actorRole = "ADMIN",
    action,
    module = "SYSTEM",
    targetType = "SYSTEM",
    targetId = null,
    before = null,
    after = null,
    status = "SUCCESS",
    metadata = null,
  }
) {
  if (!conn || !actorId || !action) {
    throw new Error("Parameter audit log transaksi tidak lengkap.");
  }
  const safeTargetId =
    targetId !== null && targetId !== undefined && /^\d+$/.test(String(targetId))
      ? Number(targetId)
      : null;

  const details = {
    actorRole: String(actorRole || "ADMIN").toUpperCase(),
    module: String(module || "SYSTEM").toUpperCase(),
    status: status === "FAILED" ? "FAILED" : "SUCCESS",
    before: sanitizeAuditValue(before),
    after: sanitizeAuditValue(after),
    metadata: sanitizeAuditValue(metadata),
  };

  await conn.execute(
    `INSERT INTO audit_logs (actor_id, action, target_type, target_id, details)
     VALUES (?, ?, ?, ?, CAST(? AS JSON))`,
    [
      Number(actorId),
      String(action).slice(0, 60),
      String(targetType || "SYSTEM").slice(0, 40),
      safeTargetId,
      JSON.stringify(details),
    ]
  );
  return true;
}

export async function logAdminAudit({
  actorId,
  actorRole = "ADMIN",
  action,
  module = "SYSTEM",
  targetType = "SYSTEM",
  targetId = null,
  before = null,
  after = null,
  status = "SUCCESS",
  metadata = null,
}) {
  if (!actorId || !action) return false;
  const safeTargetId =
    targetId !== null && targetId !== undefined && /^\d+$/.test(String(targetId))
      ? Number(targetId)
      : null;

  const details = {
    actorRole: String(actorRole || "ADMIN").toUpperCase(),
    module: String(module || "SYSTEM").toUpperCase(),
    status: status === "FAILED" ? "FAILED" : "SUCCESS",
    before: sanitizeAuditValue(before),
    after: sanitizeAuditValue(after),
    metadata: sanitizeAuditValue(metadata),
  };

  try {
    await pool.execute(
      `INSERT INTO audit_logs (actor_id, action, target_type, target_id, details)
       VALUES (?, ?, ?, ?, CAST(? AS JSON))`,
      [
        Number(actorId),
        String(action).slice(0, 60),
        String(targetType || "SYSTEM").slice(0, 40),
        safeTargetId,
        JSON.stringify(details),
      ]
    );
    return true;
  } catch (error) {
    console.error("[admin.audit] failed to write audit log", error?.code || error?.name || "Error");
    return false;
  }
}

function parseDetails(raw) {
  if (!raw) return {};
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function buildAuditWhereClause({ adminId, action, moduleName, status, search, fromDate, toDate }) {
  const conditions = [];
  const params = [];

  if (adminId && /^\d+$/.test(String(adminId))) {
    conditions.push("al.actor_id = ?");
    params.push(Number(adminId));
  }
  if (action && typeof action === "string" && action.trim()) {
    conditions.push("al.action = ?");
    params.push(action.trim().slice(0, 60));
  }
  if (moduleName && typeof moduleName === "string" && moduleName.trim()) {
    conditions.push("JSON_UNQUOTE(JSON_EXTRACT(al.details, '$.module')) = ?");
    params.push(moduleName.trim().toUpperCase().slice(0, 40));
  }
  if (status === "SUCCESS" || status === "FAILED") {
    conditions.push("JSON_UNQUOTE(JSON_EXTRACT(al.details, '$.status')) = ?");
    params.push(status);
  }
  if (fromDate && /^\d{4}-\d{2}-\d{2}$/.test(fromDate)) {
    conditions.push("al.created_at >= CONCAT(?, ' 00:00:00')");
    params.push(fromDate);
  }
  if (toDate && /^\d{4}-\d{2}-\d{2}$/.test(toDate)) {
    conditions.push("al.created_at <= CONCAT(?, ' 23:59:59')");
    params.push(toDate);
  }
  if (search && typeof search === "string" && search.trim()) {
    const like = `%${search.trim().slice(0, 80)}%`;
    conditions.push(
      "(al.action LIKE ? OR al.target_type LIKE ? OR u.email LIKE ? OR pr.full_name LIKE ? OR CAST(al.details AS CHAR) LIKE ?)"
    );
    params.push(like, like, like, like, like);
  }

  return {
    whereSql: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
}

export async function listAdminActors() {
  const rows = await query(
    `SELECT u.id, u.email, pr.full_name
     FROM users u
     LEFT JOIN profiles pr ON pr.user_id = u.id
     WHERE u.role = 'ADMIN'
     ORDER BY u.id ASC`,
    []
  );
  return rows.map((row) => ({
    id: Number(row.id),
    email: row.email,
    name: row.full_name?.trim() || row.email,
  }));
}

export async function listAdminAuditLogs(filters = {}) {
  const safeLimit = Number.isSafeInteger(filters.limit)
    ? Math.min(Math.max(filters.limit, 1), 100)
    : 20;
  const safePage = Number.isSafeInteger(filters.page) ? Math.max(filters.page, 1) : 1;
  const { whereSql, params } = buildAuditWhereClause(filters);

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM audit_logs al
     LEFT JOIN users u ON u.id = al.actor_id
     LEFT JOIN profiles pr ON pr.user_id = u.id
     ${whereSql}`,
    params
  );

  const totalItems = Number(countRows[0]?.total ?? 0);
  const totalPages = Math.max(1, Math.ceil(totalItems / safeLimit));
  const currentPage = Math.min(safePage, totalPages);
  const offset = (currentPage - 1) * safeLimit;

  const rows = await query(
    `SELECT al.id, al.actor_id, al.action, al.target_type, al.target_id, al.details, al.created_at,
            u.email AS actor_email, pr.full_name AS actor_name
     FROM audit_logs al
     LEFT JOIN users u ON u.id = al.actor_id
     LEFT JOIN profiles pr ON pr.user_id = u.id
     ${whereSql}
     ORDER BY al.created_at DESC, al.id DESC
     LIMIT ${safeLimit} OFFSET ${offset}`,
    params
  );

  return {
    items: rows.map((row) => {
      const details = parseDetails(row.details);
      return {
        id: Number(row.id),
        actorId: Number(row.actor_id),
        actorName: row.actor_name?.trim() || row.actor_email || `Admin #${row.actor_id}`,
        actorEmail: row.actor_email || "",
        action: row.action,
        module: details.module || "SYSTEM",
        status: details.status || "SUCCESS",
        targetType: row.target_type,
        targetId: row.target_id === null ? null : Number(row.target_id),
        before: details.before ?? null,
        after: details.after ?? null,
        metadata: details.metadata ?? null,
        createdAt:
          row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
      };
    }),
    pagination: {
      page: currentPage,
      limit: safeLimit,
      totalItems,
      totalPages,
    },
  };
}

function escapeCsvCell(value) {
  const str = String(value ?? "");
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function formatAuditLogsCsv(items = []) {
  const header = ["ID", "Waktu", "Admin", "Email", "Modul", "Aksi", "Target", "Target ID", "Status"];
  const lines = [header.join(",")];
  for (const item of items) {
    lines.push(
      [
        item.id,
        item.createdAt,
        item.actorName,
        item.actorEmail,
        item.module,
        item.action,
        item.targetType,
        item.targetId ?? "",
        item.status,
      ]
        .map(escapeCsvCell)
        .join(",")
    );
  }
  return lines.join("\r\n");
}
