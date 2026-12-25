import type { NextRequest } from "next/server";
import { handleAction, type ActionIdContext } from "@/lib/action-request";
import { attendanceAction } from "@/lib/attendance-actions";

export function DELETE(request: NextRequest, { params }: ActionIdContext) {
  return handleAction(request, async (actor, input) => {
    const { id } = await params;
    return attendanceAction(actor, "presensi-siswa", id, undefined, "DELETE", input);
  });
}
