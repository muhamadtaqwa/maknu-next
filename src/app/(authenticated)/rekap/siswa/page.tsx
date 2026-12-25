import { AuthenticatedPage, type SearchParams } from "@/app/(authenticated)/_components/authenticated-page";
import { students } from "@/lib/students";
import StudentRecap from "@/screens/Rekap/Siswa";

export default function StudentRecapPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthenticatedPage searchParams={searchParams} roles={["admin"]} loadData={({ query }) => students(query, true)}>
      <StudentRecap />
    </AuthenticatedPage>
  );
}
