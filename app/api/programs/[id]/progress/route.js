import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { getProgramProgressSnapshot } from "@/lib/programs/progress-service";

export async function GET(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, {
      status: auth.status,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
  if (auth.user.role !== "USER") {
    return NextResponse.json(
      { success: false, message: "Progress Program hanya tersedia untuk akun peserta." },
      { status: 403, headers: { "Cache-Control": "private, no-store" } }
    );
  }
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(String(id)) || !Number.isSafeInteger(Number(id))) {
    return NextResponse.json({ success: false, message: "Program tidak valid." }, { status: 400 });
  }
  try {
    const snapshot = await getProgramProgressSnapshot(auth.user.userId, Number(id));
    return NextResponse.json(
      { success: true, data: snapshot },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("[programs.progress] failed", error?.code || error?.name || "Error");
    return NextResponse.json(
      { success: false, message: "Progress Program belum dapat dimuat." },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
