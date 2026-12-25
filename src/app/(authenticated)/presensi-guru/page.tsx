import { AccessDenied } from "@/components/access-denied";
import { attendance } from "@/lib/attendance";
import { toClient } from "@/lib/page-data";
import type { TeacherAttendanceProps } from "@/lib/screen-data";
import { jakarta } from "@/lib/validation";
import TeacherAttendanceView from "@/features/presensi/teacher-attendance-view";
import { readQuery, requirePageUser, type SearchParams } from "../_lib/session";

export default async function TeacherAttendancePage({ searchParams }: { searchParams: SearchParams }) {
  const actor = await requirePageUser();
  if (actor.role !== "admin" && actor.role !== "guru") return <AccessDenied />;

  const data = await attendance(actor, await readQuery(searchParams), true);
  const currentYear = Number(jakarta().date.slice(0, 4));
  return (
    <TeacherAttendanceView
      {...toClient<TeacherAttendanceProps>(data)}
      isAdmin={actor.role === "admin"}
      currentYear={currentYear}
    />
  );
}
