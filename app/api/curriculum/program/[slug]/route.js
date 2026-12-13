import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { getCurriculumProgram } from "@/lib/elearning/curriculum-service";

export async function GET(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });
  if (auth.user.role !== "USER") return NextResponse.json({ success: false, message: "Roadmap hanya tersedia untuk akun peserta." }, { status: 403 });

  try {
    const { slug } = await params;
    // Prototype catalog data only. localStorage purchases cannot be verified as server-side authorization.
    const program = await getCurriculumProgram(slug);
    if (!program) return NextResponse.json({ success: false, message: "Program kurikulum tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ success: true, data: program }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ success: false, message: "Data kurikulum belum dapat dimuat." }, { status: 500 });
  }
}
