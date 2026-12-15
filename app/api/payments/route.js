import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      success: false,
      message: "Endpoint konfirmasi pembayaran langsung dinonaktifkan. Gunakan /api/payments/simulate sesuai mode simulasi.",
    },
    { status: 410 }
  );
}
