import { NextResponse } from "next/server";
import { query } from "@/lib/db/query";

export async function GET() {
  try {
    const questions = await query(
      `SELECT
        id,
        dimension,
        statement
      FROM discovery_questions
      WHERE is_active = ?
      ORDER BY id ASC`,
      [1]
    );

    const expectedDimensions = ["R", "I", "A", "S", "E", "C"];
    const counts = Object.fromEntries(
      expectedDimensions.map((dimension) => [dimension, 0])
    );

    for (const question of questions) {
      if (Object.hasOwn(counts, question.dimension)) {
        counts[question.dimension] += 1;
      }
    }

    const isValid =
      questions.length === 36 &&
      expectedDimensions.every((dimension) => counts[dimension] === 6);

    if (!isValid) {
      console.error("Invalid Career Discovery question configuration:", {
        total: questions.length,
        dimensions: counts,
      });

      return NextResponse.json(
        {
          success: false,
          message: "Konfigurasi pertanyaan Career Discovery belum valid.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      total: questions.length,
      dimensions: counts,
      data: questions,
    });
  } catch (error) {
    console.error("Failed to fetch discovery questions:", error.message);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil pertanyaan Career Discovery.",
      },
      { status: 500 }
    );
  }
}
