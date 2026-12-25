import { AccessDenied } from "@/components/access-denied";
import { billing } from "@/lib/finance";
import { toClient } from "@/lib/page-data";
import type { BillingProps } from "@/lib/screen-data";
import { jakarta } from "@/lib/validation";
import PaymentsView from "@/features/pembayaran/payments-view";
import { readQuery, requirePageUser, type SearchParams } from "../_lib/session";

export default async function PaymentsPage({ searchParams }: { searchParams: SearchParams }) {
  const actor = await requirePageUser();
  if (actor.role !== "admin") return <AccessDenied />;

  const data = await billing(await readQuery(searchParams));
  const currentYear = Number(jakarta().date.slice(0, 4));
  return <PaymentsView {...toClient<BillingProps>(data)} isAdmin currentYear={currentYear} />;
}
