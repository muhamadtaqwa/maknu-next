import { AccessDenied } from "@/components/access-denied";
import { toClient } from "@/lib/page-data";
import type { StudentListProps } from "@/lib/screen-data";
import { students } from "@/lib/students";
import StudentsView from "@/features/siswa/students-view";
import { readQuery, requirePageUser, type SearchParams } from "../_lib/session";

export default async function StudentsPage({ searchParams }: { searchParams: SearchParams }) {
  const actor = await requirePageUser();
  if (actor.role !== "admin") return <AccessDenied />;

  const data = await students(await readQuery(searchParams), false);
  return <StudentsView {...toClient<StudentListProps>(data)} isAdmin />;
}
