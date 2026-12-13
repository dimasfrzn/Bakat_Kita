import { NextResponse } from "next/server";
import { getPublicProgramBySlug } from "@/lib/programs/catalog-service";

const notFound = () => NextResponse.json(
  { success: false, message: "Program tidak ditemukan." },
  { status: 404, headers: { "Cache-Control": "no-store" } }
);

export async function GET(_request, { params }) {
  const { id } = await params;
  const slug = id;
  if (
    typeof slug !== "string" ||
    slug.length < 1 ||
    slug.length > 80 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  ) {
    return notFound();
  }

  try {
    const data = await getPublicProgramBySlug(slug);
    return data ? NextResponse.json(
      { success: true, data },
      { headers: { "Cache-Control": "no-store" } }
    ) : notFound();
  } catch (error) {
    console.error("[programs.detail] failed", error?.code || error?.name || "Error");
    return NextResponse.json(
      { success: false, message: "Detail Program belum dapat dimuat." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
