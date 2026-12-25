import type { NextRequest } from "next/server";
import { handleAction } from "@/lib/action-request";
import { peopleAction } from "@/lib/people-actions";

export function POST(request: NextRequest) {
  return handleAction(request, (actor, input) => peopleAction(actor, "profil", "ganti-password", "POST", input));
}
