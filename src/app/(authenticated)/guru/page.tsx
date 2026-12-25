import { AccessDenied } from "@/components/access-denied";
import { getDb } from "@/lib/db";
import { toClient } from "@/lib/page-data";
import type { Teacher } from "@/lib/screen-data";
import TeachersView from "@/features/guru/teachers-view";
import { requirePageUser } from "../_lib/session";

export default async function TeachersPage() {
  const actor = await requirePageUser();
  if (actor.role !== "admin") return <AccessDenied />;

  const gurus = await getDb().guru.findMany({
    orderBy: { nama_lengkap: "asc" },
    include: { user: { select: { id: true, username: true, role: true } } },
  });
  return <TeachersView gurus={toClient<Teacher[]>(gurus)} isAdmin />;
}
