import { NextResponse } from "next/server";
import { listPublicPrograms } from "@/lib/programs/catalog-service";

export async function GET() {
  try {
    const data = await listPublicPrograms();
    return NextResponse.json(
      { success: true, data },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("[programs.catalog] failed", error?.code || error?.name || "Error");
    return NextResponse.json(
      { success: false, message: "Katalog Program belum dapat dimuat." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
