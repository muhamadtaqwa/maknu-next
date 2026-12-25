import { AccessDenied } from "@/components/access-denied";
import { categoryRecap } from "@/lib/finance";
import { toClient } from "@/lib/page-data";
import type { BookRecap, CategoryRecapProps } from "@/lib/screen-data";
import BookRecapView from "@/features/rekap/book-recap-view";
import { readQuery, requirePageUser, type SearchParams } from "../../_lib/session";

export default async function BookRecapPage({ searchParams }: { searchParams: SearchParams }) {
  const actor = await requirePageUser();
  if (actor.role !== "admin") return <AccessDenied />;

  const data = await categoryRecap("Buku", await readQuery(searchParams));
  return <BookRecapView {...toClient<CategoryRecapProps<BookRecap>>(data)} />;
}
