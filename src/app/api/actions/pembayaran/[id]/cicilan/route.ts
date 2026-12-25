import type { NextRequest } from "next/server";
import { handleAction, type ActionIdContext } from "@/lib/action-request";
import { financeAction } from "@/lib/finance-actions";

export function POST(request: NextRequest, { params }: ActionIdContext) {
  return handleAction(request, async (actor, input) => {
    const { id } = await params;
    return financeAction(actor, "pembayaran", id, "cicilan", "POST", input);
  });
}
