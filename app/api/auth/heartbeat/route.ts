import { NextResponse } from "next/server";
import { refreshAdminSession } from "@/lib/session";

export async function POST() {
  const valid = await refreshAdminSession();

  return NextResponse.json(
    { success: valid },
    {
      status: valid ? 200 : 401,
      headers: { "Cache-Control": "no-store" },
    }
  );
}