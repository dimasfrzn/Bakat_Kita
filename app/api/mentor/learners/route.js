import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { listMentorLearners } from "@/lib/mentor/mentor-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request) {
  const auth = await requireMentor();
  if (!auth.user) return respond(auth.error, auth.status);

  const search = new URL(request.url).searchParams.get("search") || "";
  try {
    const items = await listMentorLearners({ mentorId: auth.user.userId, search });
    return respond({ success: true, data: { items } });
  } catch (error) {
    console.error("[mentor.learners.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Daftar peserta project belum dapat dimuat." }, 500);
  }
}
