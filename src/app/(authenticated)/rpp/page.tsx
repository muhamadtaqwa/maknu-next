import { AccessDenied } from "@/components/access-denied";
import { getDb } from "@/lib/db";
import { toClient } from "@/lib/page-data";
import type { LessonPlan, Teacher } from "@/lib/screen-data";
import LessonPlansView from "@/features/rpp/lesson-plans-view";
import { requirePageUser } from "../_lib/session";

export default async function LessonPlansPage() {
  const actor = await requirePageUser();
  if (actor.role !== "admin" && actor.role !== "guru") return <AccessDenied />;

  const db = getDb();
  const [rpps, gurus] = await Promise.all([
    db.rpp.findMany({
      orderBy: { created_at: "desc" },
      include: { guru: { select: { id: true, nama_lengkap: true } } },
    }),
    actor.role === "admin"
      ? db.guru.findMany({
          where: { status: "aktif" },
          orderBy: { nama_lengkap: "asc" },
          select: { id: true, nama_lengkap: true },
        })
      : [],
  ]);

  return (
    <LessonPlansView
      rpps={toClient<LessonPlan[]>(rpps)}
      gurus={toClient<Pick<Teacher, "id" | "nama_lengkap">[]>(gurus)}
      isAdmin={actor.role === "admin"}
      isGuru={actor.role === "guru"}
      myGuruId={actor.guru ? String(actor.guru.id) : null}
    />
  );
}
