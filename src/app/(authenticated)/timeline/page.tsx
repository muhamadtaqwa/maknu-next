import { getDb } from "@/lib/db";
import { toClient } from "@/lib/page-data";
import type { Agenda } from "@/lib/screen-data";
import { jakarta, sqlDate } from "@/lib/validation";
import TimelineView from "@/features/timeline/timeline-view";
import { requirePageUser } from "../_lib/session";

export default async function TimelinePage() {
  const actor = await requirePageUser();
  const today = sqlDate(jakarta().date);
  const timeline = await getDb().timeline.findMany({ orderBy: [{ tanggal: "asc" }, { waktu: "asc" }] });
  timeline.sort((a, b) => Number(a.tanggal < today) - Number(b.tanggal < today));
  return <TimelineView timeline={toClient<Agenda[]>(timeline)} isAdmin={actor.role === "admin"} />;
}
