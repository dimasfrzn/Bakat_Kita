
import { NextResponse } from "next/server";
import { query } from "@/lib/db/query";

export async function GET() {
  try {
    const careerPaths = await query(
      `SELECT
        id,
        slug,
        name,
        description
      FROM career_paths
      WHERE is_active = ?
      ORDER BY name ASC`,
      [1]
    );

    return NextResponse.json({
      success: true,
      total: careerPaths.length,
      data: careerPaths,
    });
  } catch (error) {
    console.error("Failed to fetch career paths:", error.message);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data career paths.",
      },
      { status: 500 }
    );
  }
}
