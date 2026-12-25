import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { handleActionRequest, inputFor } from "@/lib/action-request";
import { login } from "@/lib/auth";
import { checkLoginRateLimit, clearLoginFailures, recordLoginFailure } from "@/lib/rate-limit";
import { HttpError, parse, text } from "@/lib/validation";

function loginLimitKey(request: NextRequest, username: string) {
  const forwarded = process.env.APP_ORIGIN ? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() : "";
  const realIp = process.env.APP_ORIGIN ? request.headers.get("x-real-ip")?.trim() : "";
  const ip = forwarded || realIp || "local";
  return ip + "|" + username.toLowerCase();
}

export function POST(request: NextRequest) {
  return handleActionRequest(request, async (origin) => {
    const { username, password } = parse(z.object({ username: text(), password: z.string().min(1).max(256) }), await inputFor(request));
    const limitKey = loginLimitKey(request, username);
    const retryAfter = checkLoginRateLimit(limitKey);
    if (retryAfter > 0) {
      return NextResponse.json(
        { message: `Terlalu banyak percobaan login. Coba lagi dalam ${Math.ceil(retryAfter / 60)} menit.` },
        { status: 429, headers: { "Retry-After": String(retryAfter) } },
      );
    }
    try {
      await login(username, password, new URL(origin).protocol === "https:");
    } catch (error) {
      if (error instanceof HttpError && error.status === 422) recordLoginFailure(limitKey);
      throw error;
    }
    clearLoginFailures(limitKey);
    return NextResponse.json({ redirect: "/" });
  });
}
