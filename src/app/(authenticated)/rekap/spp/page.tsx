import { AuthenticatedPage, type SearchParams } from "@/app/(authenticated)/_components/authenticated-page";
import { categoryRecap } from "@/lib/finance";
import SppRecap from "@/screens/Rekap/SPP";

export default function SppRecapPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthenticatedPage roles={["admin"]} searchParams={searchParams} loadData={({ query }) => categoryRecap("SPP", query)}>
      <SppRecap />
    </AuthenticatedPage>
  );
}
