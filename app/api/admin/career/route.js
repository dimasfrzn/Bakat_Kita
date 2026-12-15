import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  createSkill,
  getAdminCareerWorkspace,
  removePathSkill,
  saveCareerPath,
  saveDiscoveryQuestion,
  savePathRiasecProfile,
  saveSkillQuestion,
  upsertPathSkill,
} from "@/lib/admin/career-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  try {
    const data = await getAdminCareerWorkspace();
    return respond({ success: true, data });
  } catch (error) {
    console.error("[admin.career.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Data Career Path & Skill belum dapat dimuat." }, 500);
  }
}

export async function POST(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Body request tidak valid." }, 400);
  }

  const target = body?.target;
  try {
    let result;
    if (target === "careerPath") result = await saveCareerPath({ actorId: auth.user.userId, body: body.payload });
    else if (target === "skill") result = await createSkill({ actorId: auth.user.userId, body: body.payload });
    else if (target === "pathSkill") result = await upsertPathSkill({ actorId: auth.user.userId, body: body.payload });
    else if (target === "discoveryQuestion") result = await saveDiscoveryQuestion({ actorId: auth.user.userId, body: body.payload });
    else if (target === "skillQuestion") result = await saveSkillQuestion({ actorId: auth.user.userId, body: body.payload });
    else if (target === "riasecProfile") result = await savePathRiasecProfile({ actorId: auth.user.userId, body: body.payload });
    else return respond({ success: false, message: "Target operasi tidak valid." }, 400);

    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, message: "Data berhasil disimpan.", data: { id: result.id ?? null } }, result.status);
  } catch (error) {
    console.error("[admin.career.post] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Data belum dapat disimpan." }, 500);
  }
}

export async function PATCH(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Body request tidak valid." }, 400);
  }

  const target = body?.target;
  try {
    let result;
    if (target === "careerPath") {
      result = await saveCareerPath({ actorId: auth.user.userId, id: body.id, body: body.payload });
    } else if (target === "discoveryQuestion") {
      result = await saveDiscoveryQuestion({ actorId: auth.user.userId, id: body.id, body: body.payload });
    } else if (target === "skillQuestion") {
      result = await saveSkillQuestion({ actorId: auth.user.userId, id: body.id, body: body.payload });
    } else {
      return respond({ success: false, message: "Target pembaruan tidak valid." }, 400);
    }

    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, message: "Perubahan berhasil disimpan." });
  } catch (error) {
    console.error("[admin.career.patch] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Perubahan belum dapat disimpan." }, 500);
  }
}

export async function DELETE(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const sp = new URL(request.url).searchParams;
  try {
    const result = await removePathSkill({
      actorId: auth.user.userId,
      careerPathId: sp.get("careerPathId"),
      skillId: sp.get("skillId"),
    });
    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, message: "Skill mapping berhasil dihapus." });
  } catch (error) {
    console.error("[admin.career.delete] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Skill mapping belum dapat dihapus." }, 500);
  }
}
