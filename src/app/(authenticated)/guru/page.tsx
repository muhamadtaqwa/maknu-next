import { AuthenticatedPage } from "@/app/(authenticated)/_components/authenticated-page";
import { getDb } from "@/lib/db";
import Teachers from "@/screens/Guru/Index";

async function loadTeachers() {
  return { gurus: await getDb().guru.findMany({
    orderBy: { nama_lengkap: "asc" },
    include: { user: { select: { id: true, username: true, role: true } } },
  }) };
}

export default function TeachersPage() {
  return (
    <AuthenticatedPage roles={["admin"]} loadData={loadTeachers}>
      <Teachers />
    </AuthenticatedPage>
  );
}
