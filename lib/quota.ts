import { NextRequest } from "next/server";
import { DAILY_GUEST_LIMIT, QuotaResponse } from "./types";

export const QUOTA_COOKIE_NAME = "sd_quota";

interface QuotaState {
  date: string;
  used: number;
}

// shortcut: in-memory IP + cookie guest quota & anonymous telemetry, upgrade to Upstash Redis + Prisma PostgreSQL when env credentials are provisioned
const ipUsageMap = new Map<string, QuotaState>();
const anonymousEvents = new Map<string, { copiedOutput: boolean; sharedCard: boolean }>();

function getTodayKey(): string {
  // WIB (UTC+7) day boundary for Indonesian users
  const now = new Date();
  const wib = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return wib.toISOString().slice(0, 10);
}

export function getNextResetIso(): string {
  const today = getTodayKey();
  const [y, m, d] = today.split("-").map(Number);
  // Next midnight WIB in UTC
  const nextMidnightUtc = Date.UTC(y, m - 1, d + 1, -7, 0, 0);
  return new Date(nextMidnightUtc).toISOString();
}

function getClientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();
  return forwarded || realIp || "local-guest";
}

function readCookieUsage(request: NextRequest, today: string): number {
  const raw = request.cookies.get(QUOTA_COOKIE_NAME)?.value;
  if (!raw) return 0;
  try {
    const parsed = JSON.parse(raw) as Partial<QuotaState>;
    if (parsed.date === today && typeof parsed.used === "number" && parsed.used >= 0) {
      return Math.min(DAILY_GUEST_LIMIT, Math.floor(parsed.used));
    }
  } catch {
    return 0;
  }
  return 0;
}

export function getGuestQuota(request: NextRequest): QuotaResponse {
  const today = getTodayKey();
  const key = getClientKey(request);
  const mem = ipUsageMap.get(key);
  const memUsed = mem && mem.date === today ? mem.used : 0;
  const cookieUsed = readCookieUsage(request, today);
  const used = Math.min(DAILY_GUEST_LIMIT, Math.max(memUsed, cookieUsed));

  return {
    used,
    limit: DAILY_GUEST_LIMIT,
    remaining: Math.max(0, DAILY_GUEST_LIMIT - used),
    resetAt: getNextResetIso(),
  };
}

export function consumeGuestQuota(request: NextRequest): {
  quota: QuotaResponse;
  cookieValue: string;
} {
  const today = getTodayKey();
  const key = getClientKey(request);
  const current = getGuestQuota(request);
  const nextUsed = Math.min(DAILY_GUEST_LIMIT, current.used + 1);

  ipUsageMap.set(key, { date: today, used: nextUsed });

  return {
    quota: {
      used: nextUsed,
      limit: DAILY_GUEST_LIMIT,
      remaining: Math.max(0, DAILY_GUEST_LIMIT - nextUsed),
      resetAt: current.resetAt,
    },
    cookieValue: JSON.stringify({ date: today, used: nextUsed }),
  };
}

export function recordAnonymousEvent(
  requestId: string,
  event: "copiedOutput" | "sharedCard"
): void {
  const existing = anonymousEvents.get(requestId) ?? {
    copiedOutput: false,
    sharedCard: false,
  };
  existing[event] = true;
  anonymousEvents.set(requestId, existing);
  if (anonymousEvents.size > 1000) {
    const firstKey = anonymousEvents.keys().next().value;
    if (firstKey) anonymousEvents.delete(firstKey);
  }
}
