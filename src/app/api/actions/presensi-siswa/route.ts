import type { NextRequest } from "next/server";
import { handleAction } from "@/lib/action-request";
import { attendanceAction } from "@/lib/attendance-actions";

export function POST(request: NextRequest) {
  return handleAction(request, (actor, input) => attendanceAction(actor, "presensi-siswa", undefined, undefined, "POST", input));
}
