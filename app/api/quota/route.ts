import { NextRequest, NextResponse } from "next/server";
import { getGuestQuota } from "@/lib/quota";

export async function GET(request: NextRequest) {
  const quota = getGuestQuota(request);
  return NextResponse.json(quota, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
