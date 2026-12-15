import { NextResponse } from "next/server";
import { MentoringError } from "@/lib/mentoring/mentoring-constants";

export function mentoringErrorResponse(error, fallbackMessage = "Terjadi kesalahan pada layanan Mentoring.") {
  if (error instanceof MentoringError) {
    return NextResponse.json(
      {
        success: false,
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
      { status: error.statusCode }
    );
  }
  console.error("[mentoring-api] error:", error);
  return NextResponse.json(
    { success: false, message: fallbackMessage },
    { status: 500 }
  );
}

export async function parseJsonBody(request) {
  try {
    return { ok: true, body: await request.json() };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, message: "Body JSON tidak valid." },
        { status: 400 }
      ),
    };
  }
}
