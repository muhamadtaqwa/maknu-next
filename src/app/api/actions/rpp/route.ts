import type { NextRequest } from "next/server";
import { handleAction } from "@/lib/action-request";
import { rppAction } from "@/lib/rpp";

export function POST(request: NextRequest) {
  return handleAction(request, (actor, input) => rppAction(actor, undefined, "POST", input));
}
