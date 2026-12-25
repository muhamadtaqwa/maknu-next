import type { NextRequest } from "next/server";
import { handleAction } from "@/lib/action-request";
import { financeAction } from "@/lib/finance-actions";

export function POST(request: NextRequest) {
  return handleAction(request, (actor, input) => financeAction(actor, "jenis-pembayaran", undefined, undefined, "POST", input));
}
