import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { getMentorOverview } from "@/lib/mentor/mentor-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET() {
  const auth = await requireMentor();
  if (!auth.user) return respond(auth.error, auth.status);

  try {
    const data = await getMentorOverview(auth.user.userId);
    return respond({ success: true, data });
  } catch (error) {
    console.error("[mentor.overview.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Ringkasan Area Mentor belum dapat dimuat." }, 500);
  }
}
