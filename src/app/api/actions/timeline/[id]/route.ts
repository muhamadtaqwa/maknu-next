import type { NextRequest } from "next/server";
import { handleAction, type ActionIdContext } from "@/lib/action-request";
import { getDb } from "@/lib/db";
import { allow, id, parse } from "@/lib/validation";
import { agenda } from "../_schema";

export function PUT(request: NextRequest, { params }: ActionIdContext) {
  return handleAction(request, async (actor, input) => {
    allow(actor, "admin");
    const { id: eventId } = await params;
    await getDb().timeline.update({ where: { id: parse(id, eventId) }, data: parse(agenda, input) });
    return "Acara diperbarui.";
  });
}

export function DELETE(request: NextRequest, { params }: ActionIdContext) {
  return handleAction(request, async (actor) => {
    allow(actor, "admin");
    const { id: eventId } = await params;
    await getDb().timeline.delete({ where: { id: parse(id, eventId) } });
    return "Acara dihapus.";
  });
}
