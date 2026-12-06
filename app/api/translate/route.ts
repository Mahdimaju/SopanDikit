import { NextRequest, NextResponse } from "next/server";
import { consumeGuestQuota, getGuestQuota, QUOTA_COOKIE_NAME } from "@/lib/quota";
import { translateMessage, validateTranslateInput } from "@/lib/translator";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Body permintaan harus berupa JSON yang valid." },
      { status: 400 }
    );
  }

  const validated = validateTranslateInput(body);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const currentQuota = getGuestQuota(request);
  if (currentQuota.remaining <= 0) {
    return NextResponse.json(
      {
        error: "Kuota harian guest sudah habis (5/5 terpakai).",
        resetAt: currentQuota.resetAt,
        remainingQuota: 0,
        quotaLimit: currentQuota.limit,
      },
      { status: 429 }
    );
  }

  try {
    const result = await translateMessage(validated.data);

    if (result.flaggedUnsafe) {
      return NextResponse.json(
        {
          error:
            "Tarik napas dulu. Kalimat ini mengandung ancaman atau unsur yang tidak bisa kami terjemahkan. Coba fokuskan pada masalah kerjanya.",
        },
        { status: 422 }
      );
    }

    const { quota, cookieValue } = consumeGuestQuota(request);
    const requestId = `req_${crypto.randomUUID().slice(0, 8)}`;

    const response = NextResponse.json(
      {
        requestId,
        translatedText: result.translatedText,
        censoredInput: result.censoredInput,
        hrSafetyScore: result.hrSafetyScore,
        hrSafetyNote: result.hrSafetyNote,
        strategyNote: result.strategyNote,
        remainingQuota: quota.remaining,
        quotaLimit: quota.limit,
        engine: result.engine,
      },
      { status: 200 }
    );

    response.cookies.set(QUOTA_COOKIE_NAME, cookieValue, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch {
    // Zero-Log policy: never log user inputText or translatedText on error
    return NextResponse.json(
      {
        error:
          "Layanan penerjemah sedang tidak dapat dihubungi. Teks kamu tetap aman di layar, silakan coba lagi.",
      },
      { status: 503 }
    );
  }
}
