import type { NextRequest } from "next/server";
import { handleAction } from "@/lib/action-request";
import { peopleAction } from "@/lib/people-actions";

export function PUT(request: NextRequest) {
  return handleAction(request, (actor, input) => peopleAction(actor, "profil", undefined, "PUT", input));
}
