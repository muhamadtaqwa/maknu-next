import { AuthenticatedPage } from "@/app/(authenticated)/_components/authenticated-page";
import type { Actor } from "@/lib/auth";
import { getDb } from "@/lib/db";
import LessonPlans from "@/screens/Rpp/Index";

async function loadLessonPlans({ actor }: { actor: Actor }) {
  const db = getDb();
  const [rpps, gurus] = await Promise.all([
    db.rpp.findMany({
      orderBy: { created_at: "desc" },
      include: { guru: { select: { id: true, nama_lengkap: true } } },
    }),
    actor.role === "admin" ? db.guru.findMany({
      where: { status: "aktif" },
      orderBy: { nama_lengkap: "asc" },
      select: { id: true, nama_lengkap: true },
    }) : [],
  ]);
  return { rpps, gurus, isAdmin: actor.role === "admin", isGuru: actor.role === "guru", myGuruId: actor.guru?.id ?? null };
}

export default function LessonPlansPage() {
  return (
    <AuthenticatedPage roles={["admin", "guru"]} loadData={loadLessonPlans}>
      <LessonPlans />
    </AuthenticatedPage>
  );
}
