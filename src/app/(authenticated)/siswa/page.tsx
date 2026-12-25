import { AuthenticatedPage, type SearchParams } from "@/app/(authenticated)/_components/authenticated-page";
import { students } from "@/lib/students";
import Students from "@/screens/Siswa/Index";

export default function StudentsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthenticatedPage searchParams={searchParams} roles={["admin"]} loadData={({ query }) => students(query, false)}>
      <Students />
    </AuthenticatedPage>
  );
}
