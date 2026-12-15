import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { getMentorProfileData, updateMentorProfileData } from "@/lib/mentor/mentor-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET() {
  const auth = await requireMentor();
  if (!auth.user) return respond(auth.error, auth.status);

  try {
    const data = await getMentorProfileData(auth.user.userId);
    return respond({ success: true, data });
  } catch (error) {
    console.error("[mentor.profile.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Profil mentor belum dapat dimuat." }, 500);
  }
}

export async function PATCH(request) {
  const auth = await requireMentor();
  if (!auth.user) return respond(auth.error, auth.status);

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Body request tidak valid." }, 400);
  }

  try {
    const result = await updateMentorProfileData({
      mentorId: auth.user.userId,
      expertise: body?.expertise,
      bio: body?.bio,
      portfolioUrl: body?.portfolioUrl,
    });
    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, message: "Profil keahlian mentor berhasil disimpan.", data: result.data });
  } catch (error) {
    console.error("[mentor.profile.patch] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Profil mentor gagal disimpan." }, 500);
  }
}
