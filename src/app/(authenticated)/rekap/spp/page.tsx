import { AccessDenied } from "@/components/access-denied";
import { categoryRecap } from "@/lib/finance";
import { toClient } from "@/lib/page-data";
import type { CategoryRecapProps, SppRecap } from "@/lib/screen-data";
import SppRecapView from "@/features/rekap/spp-recap-view";
import { readQuery, requirePageUser, type SearchParams } from "../../_lib/session";

export default async function SppRecapPage({ searchParams }: { searchParams: SearchParams }) {
  const actor = await requirePageUser();
  if (actor.role !== "admin") return <AccessDenied />;

  const data = await categoryRecap("SPP", await readQuery(searchParams));
  return <SppRecapView {...toClient<CategoryRecapProps<SppRecap>>(data)} />;
}
