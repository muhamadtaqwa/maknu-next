import { NextResponse, type NextRequest } from "next/server";
import { handleActionRequest } from "@/lib/action-request";
import { currentUser, logout } from "@/lib/auth";

export function POST(request: NextRequest) {
  return handleActionRequest(request, async () => {
    await currentUser(true);
    await logout();
    return NextResponse.json({ redirect: "/login" });
  });
}
