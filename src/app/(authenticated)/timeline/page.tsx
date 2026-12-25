import { AuthenticatedPage } from "@/app/(authenticated)/_components/authenticated-page";
import { getDb } from "@/lib/db";
import { jakarta, sqlDate } from "@/lib/validation";
import Timeline from "@/screens/Timeline/Index";

async function loadTimeline() {
  const today = sqlDate(jakarta().date);
  const timeline = await getDb().timeline.findMany({ orderBy: [{ tanggal: "asc" }, { waktu: "asc" }] });
  timeline.sort((a, b) => Number(a.tanggal < today) - Number(b.tanggal < today));
  return { timeline };
}

export default function TimelinePage() {
  return (
    <AuthenticatedPage loadData={loadTimeline}>
      <Timeline />
    </AuthenticatedPage>
  );
}
