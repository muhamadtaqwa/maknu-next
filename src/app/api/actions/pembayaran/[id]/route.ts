import type { NextRequest } from "next/server";
import { handleAction, type ActionIdContext } from "@/lib/action-request";
import { financeAction } from "@/lib/finance-actions";

export function PUT(request: NextRequest, { params }: ActionIdContext) {
  return handleAction(request, async (actor, input) => {
    const { id } = await params;
    return financeAction(actor, "pembayaran", id, undefined, "PUT", input);
  });
}

export function DELETE(request: NextRequest, { params }: ActionIdContext) {
  return handleAction(request, async (actor, input) => {
    const { id } = await params;
    return financeAction(actor, "pembayaran", id, undefined, "DELETE", input);
  });
}
