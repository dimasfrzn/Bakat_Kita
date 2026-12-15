import "server-only";

import { query } from "@/lib/db/query";
import { createNotificationIdempotent } from "@/lib/notifications/notification-service";

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function safeJsonParse(raw, fallback = null) {
  if (!raw) return fallback;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function mapCategoryCode(categoryLabel) {
  const lower = String(categoryLabel || "").toLowerCase();
  if (lower.includes("ui/ux") || lower.includes("design")) return "design";
  if (lower.includes("data")) return "data";
  if (lower.includes("web") || lower.includes("code") || lower.includes("network")) return "code";
  return "general";
}

export async function notifyAllAdmins({ title, message, targetUrl, eventKey, referenceId }) {
  try {
    const admins = await query(`SELECT id FROM users WHERE role = 'ADMIN' AND status = 'ACTIVE'`, []);
    await Promise.all(
      admins.map((admin) =>
        createNotificationIdempotent({
          userId: admin.id,
          type: "PROGRAM_SUBMISSION",
          title,
          body: message,
          linkUrl: targetUrl,
          eventKey: eventKey ? `${eventKey}-admin-${admin.id}` : null,
          referenceType: "PROGRAM_SUBMISSION",
          referenceId,
        })
      )
    );
  } catch (err) {
    console.error("[program-submission.notify-admins] failed", err?.message || err);
  }
}
