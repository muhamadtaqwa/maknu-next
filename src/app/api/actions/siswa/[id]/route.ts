import type { NextRequest } from "next/server";
import { handleAction, type ActionIdContext } from "@/lib/action-request";
import { peopleAction } from "@/lib/people-actions";

export function PUT(request: NextRequest, { params }: ActionIdContext) {
  return handleAction(request, async (actor, input) => {
    const { id } = await params;
    return peopleAction(actor, "siswa", id, "PUT", input);
  });
}

export function DELETE(request: NextRequest, { params }: ActionIdContext) {
  return handleAction(request, async (actor, input) => {
    const { id } = await params;
    return peopleAction(actor, "siswa", id, "DELETE", input);
  });
}
