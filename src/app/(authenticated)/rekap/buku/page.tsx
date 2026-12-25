import { AuthenticatedPage, type SearchParams } from "@/app/(authenticated)/_components/authenticated-page";
import { categoryRecap } from "@/lib/finance";
import BookRecap from "@/screens/Rekap/Buku";

export default function BookRecapPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthenticatedPage roles={["admin"]} searchParams={searchParams} loadData={({ query }) => categoryRecap("Buku", query)}>
      <BookRecap />
    </AuthenticatedPage>
  );
}
