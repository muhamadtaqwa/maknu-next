import { AuthenticatedPage, type SearchParams } from "@/app/(authenticated)/_components/authenticated-page";
import { attendance } from "@/lib/attendance";
import StudentAttendance from "@/screens/Presensi/Siswa";

export default function StudentAttendancePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthenticatedPage searchParams={searchParams} loadData={({ actor, query }) => attendance(actor, query, false)}>
      <StudentAttendance />
    </AuthenticatedPage>
  );
}
