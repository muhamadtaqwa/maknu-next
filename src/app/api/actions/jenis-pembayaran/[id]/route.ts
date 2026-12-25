import type { NextRequest } from "next/server";
import { handleAction, type ActionIdContext } from "@/lib/action-request";
import { financeAction } from "@/lib/finance-actions";

export function DELETE(request: NextRequest, { params }: ActionIdContext) {
  return handleAction(request, async (actor, input) => {
    const { id } = await params;
    return financeAction(actor, "jenis-pembayaran", id, undefined, "DELETE", input);
  });
}
