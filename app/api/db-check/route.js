
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { query } from "@/lib/db/query";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }

  try {
    const tables = [
      "users",
      "career_paths",
      "skills",
      "path_skills",
      "path_riasec_profiles",
    ];

    const result = {};

    for (const table of tables) {
      const rows = await query(
        `SELECT COUNT(*) AS total FROM \`${table}\``
      );

      result[table] = Number(rows[0].total);
    }

    return NextResponse.json({
      success: true,
      counts: result,
    });
  } catch (error) {
    console.error("Data inspection failed:", error.message);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal memeriksa jumlah data.",
      },
      { status: 500 }
    );
  }
}
