import { NextResponse, type NextRequest } from "next/server";
import { handleActionRequest } from "@/lib/action-request";
import { logout } from "@/lib/auth";

export function POST(request: NextRequest) {
  return handleActionRequest(request, async () => {
    await logout();
    return NextResponse.json({ redirect: "/login" });
  });
}
