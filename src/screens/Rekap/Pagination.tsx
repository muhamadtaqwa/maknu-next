import Link from "next/link";
import type { CategoryRecapProps } from "@/lib/screen-data";

export function RecapPagination({ pageInfo }: { pageInfo: CategoryRecapProps<unknown>["pageInfo"] }) {
    if (pageInfo.last_page <= 1) return null;

    return (
        <nav aria-label="Paginasi rekap" className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm">
            {pageInfo.prev_page_url && (
                <Link href={pageInfo.prev_page_url} prefetch={false} className="rounded-full bg-surface px-4 py-2 text-brand shadow-sm">
                    Sebelumnya
                </Link>
            )}
            <span className="text-slate-600">Halaman {pageInfo.current_page} dari {pageInfo.last_page}</span>
            {pageInfo.next_page_url && (
                <Link href={pageInfo.next_page_url} prefetch={false} className="rounded-full bg-surface px-4 py-2 text-brand shadow-sm">
                    Berikutnya
                </Link>
            )}
        </nav>
    );
}
