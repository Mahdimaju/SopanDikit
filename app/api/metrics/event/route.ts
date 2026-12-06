import { NextRequest, NextResponse } from "next/server";
import { recordAnonymousEvent } from "@/lib/quota";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      requestId?: unknown;
      event?: unknown;
    };
    const requestId = typeof body.requestId === "string" ? body.requestId.trim() : "";
    const event = body.event;

    if (!requestId || (event !== "copiedOutput" && event !== "sharedCard")) {
      return NextResponse.json({ error: "Event tidak valid." }, { status: 400 });
    }

    recordAnonymousEvent(requestId, event);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Payload tidak valid." }, { status: 400 });
  }
}
