import type { NextRequest } from "next/server";
import { handleAction, type ActionIdContext } from "@/lib/action-request";
import { rppAction } from "@/lib/rpp";

export function PUT(request: NextRequest, { params }: ActionIdContext) {
  return handleAction(request, async (actor, input) => {
    const { id } = await params;
    return rppAction(actor, id, "PUT", input);
  });
}

export function DELETE(request: NextRequest, { params }: ActionIdContext) {
  return handleAction(request, async (actor, input) => {
    const { id } = await params;
    return rppAction(actor, id, "DELETE", input);
  });
}
