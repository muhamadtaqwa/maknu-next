import { AuthenticatedPage, type SearchParams } from "@/app/(authenticated)/_components/authenticated-page";
import { attendance } from "@/lib/attendance";
import TeacherAttendance from "@/screens/Presensi/Guru";

export default function TeacherAttendancePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthenticatedPage searchParams={searchParams} roles={["admin", "guru"]} loadData={({ actor, query }) => attendance(actor, query, true)}>
      <TeacherAttendance />
    </AuthenticatedPage>
  );
}
