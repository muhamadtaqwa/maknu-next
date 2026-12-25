import { AccessDenied } from "@/components/access-denied";
import { recap } from "@/lib/finance";
import { toClient } from "@/lib/page-data";
import type { RecapProps } from "@/lib/screen-data";
import RecapView from "@/features/rekap/recap-view";
import { requirePageUser } from "../_lib/session";

export default async function RecapPage() {
  const actor = await requirePageUser();
  if (actor.role !== "admin") return <AccessDenied />;

  const data = await recap();
  return <RecapView {...toClient<RecapProps>(data)} />;
}
