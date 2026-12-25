import { AuthenticatedPage, type SearchParams } from "@/app/(authenticated)/_components/authenticated-page";
import { billing } from "@/lib/finance";
import Payments from "@/screens/Pembayaran/Index";

export default function PaymentsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthenticatedPage searchParams={searchParams} roles={["admin"]} loadData={({ query }) => billing(query)}>
      <Payments />
    </AuthenticatedPage>
  );
}
