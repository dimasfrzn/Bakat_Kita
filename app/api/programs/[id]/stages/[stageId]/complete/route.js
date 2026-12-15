import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { completeProgramStage } from "@/lib/programs/progress-service";

function parsePositiveId(value) {
  if (!/^[1-9]\d*$/.test(String(value))) return null;
  const num = Number(value);
  return Number.isSafeInteger(num) ? num : null;
}

export async function POST(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, {
      status: auth.status,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
  if (auth.user.role !== "USER") {
    return NextResponse.json(
      { success: false, message: "Konfirmasi topik hanya tersedia untuk akun peserta." },
      { status: 403, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  const { id, stageId } = await params;
  const programId = parsePositiveId(id);
  const parsedStageId = parsePositiveId(stageId);
  if (!programId || !parsedStageId) {
    return NextResponse.json(
      { success: false, message: "Parameter program atau topik tidak valid." },
      { status: 400 }
    );
  }

  try {
    const result = await completeProgramStage({
      userId: auth.user.userId,
      programId,
      stageId: parsedStageId,
    });
    return NextResponse.json(result.body, {
      status: result.status,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("[programs.stage.complete] failed", error?.code || error?.name || "Error");
    return NextResponse.json(
      { success: false, message: "Penyelesaian topik belum dapat disimpan." },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
