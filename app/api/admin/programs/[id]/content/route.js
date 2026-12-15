import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireAdmin } from "@/lib/auth/require-admin";
import { logAdminAudit } from "@/lib/admin/audit-service";

const respond = (body, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
const fields = ["skills", "outcomes", "benefits"];

function validateList(value, label) {
  if (!Array.isArray(value) || value.length > 30) return `${label} harus berupa daftar maksimal 30 item.`;
  for (const item of value) {
    if (typeof item !== "string" || !item.trim() || [...item.trim()].length > 500) {
      return `Setiap item ${label} harus berisi 1–500 karakter.`;
    }
  }
  return null;
}

export async function PUT(request, { params }) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(String(id)) || !Number.isSafeInteger(Number(id))) return respond({ success: false, message: "Program tidak valid." }, 400);
  let body;
  try { body = await request.json(); } catch { return respond({ success: false, message: "Body request tidak valid." }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body) || Object.keys(body).some((key) => !fields.includes(key))) {
    return respond({ success: false, message: "Field konten Program tidak valid." }, 400);
  }
  for (const field of fields) {
    const message = validateList(body[field], field);
    if (message) return respond({ success: false, message }, 400);
  }
  const values = fields.map((field) => JSON.stringify(body[field].map((item) => item.trim())));
  try {
    const [res] = await pool.execute(
      `UPDATE programs
       SET skills = CAST(? AS JSON), outcomes = CAST(? AS JSON), benefits = CAST(? AS JSON)
       WHERE id = ?`,
      [...values, Number(id)]
    );
    if (!res.affectedRows) return respond({ success: false, message: "Program tidak ditemukan." }, 404);
    await logAdminAudit({
      actorId: auth.user.userId,
      action: "ADMIN_PROGRAM_CONTENT_UPDATE",
      module: "PROGRAMS",
      targetType: "PROGRAM",
      targetId: Number(id),
    });
    return respond({ success: true });
  } catch (error) {
    if (error?.code === "ER_NO_REFERENCED_ROW_2") return respond({ success: false, message: "Program tidak ditemukan." }, 404);
    console.error("[admin.program-content] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Konten Program belum dapat disimpan." }, 500);
  }
}
