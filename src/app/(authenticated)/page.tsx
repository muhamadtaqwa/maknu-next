import { dashboard } from "@/lib/dashboard";
import { toClient } from "@/lib/page-data";
import type { AuthUser, DashboardProps } from "@/lib/screen-data";
import DashboardView from "@/features/dashboard/dashboard-view";
import { requirePageUser } from "./_lib/session";

export default async function DashboardPage() {
  const actor = await requirePageUser();
  const data = await dashboard(actor);
  return <DashboardView {...toClient<DashboardProps>(data)} user={toClient<AuthUser>(actor)} />;
}
