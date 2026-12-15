import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { listMentorRubricsWorkspace } from "@/lib/mentor/mentor-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET() {
  const auth = await requireMentor();
  if (!auth.user) return respond(auth.error, auth.status);

  try {
    const items = await listMentorRubricsWorkspace(auth.user.userId);
    return respond({ success: true, data: { items } });
  } catch (error) {
    console.error("[mentor.rubrics.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Daftar rubrik project belum dapat dimuat." }, 500);
  }
}

export async function PATCH() {
  const auth = await requireMentor();
  if (!auth.user) return respond(auth.error, auth.status);

  return respond(
    {
      success: false,
      message: "Konfigurasi Final Project dan rubrik master dikelola oleh Administrator.",
    },
    403
  );
}
