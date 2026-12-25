import { attendance } from "@/lib/attendance";
import { toClient } from "@/lib/page-data";
import type { StudentAttendanceProps } from "@/lib/screen-data";
import { jakarta } from "@/lib/validation";
import StudentAttendanceView from "@/features/presensi/student-attendance-view";
import { readQuery, requirePageUser, type SearchParams } from "../_lib/session";

export default async function StudentAttendancePage({ searchParams }: { searchParams: SearchParams }) {
  const actor = await requirePageUser();
  const data = await attendance(actor, await readQuery(searchParams), false);
  const currentYear = Number(jakarta().date.slice(0, 4));
  return (
    <StudentAttendanceView
      {...toClient<StudentAttendanceProps>(data)}
      isAdmin={actor.role === "admin"}
      currentYear={currentYear}
    />
  );
}
