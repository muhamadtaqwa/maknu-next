import Link from "next/link";

type PageInfo = {
  current_page: number;
  last_page: number;
  prev_page_url: string | null;
  next_page_url: string | null;
};

export function Pagination({
  pageInfo,
  label = "Paginasi",
}: {
  pageInfo: PageInfo;
  label?: string;
}) {
  if (pageInfo.last_page <= 1) return null;

  return (
    <nav aria-label={label} className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs">
      {pageInfo.prev_page_url ? (
        <Link
          href={pageInfo.prev_page_url}
          prefetch={false}
          className="rounded-full border border-teal-100 bg-surface px-4 py-2 font-semibold text-brand shadow-sm transition hover:bg-teal-50"
        >
          Sebelumnya
        </Link>
      ) : (
        <span className="cursor-not-allowed rounded-full border border-slate-200 bg-surface px-4 py-2 font-semibold text-slate-300">
          Sebelumnya
        </span>
      )}
      <span className="text-slate-500">
        Halaman {pageInfo.current_page} dari {pageInfo.last_page}
      </span>
      {pageInfo.next_page_url ? (
        <Link
          href={pageInfo.next_page_url}
          prefetch={false}
          className="rounded-full border border-teal-100 bg-surface px-4 py-2 font-semibold text-brand shadow-sm transition hover:bg-teal-50"
        >
          Berikutnya
        </Link>
      ) : (
        <span className="cursor-not-allowed rounded-full border border-slate-200 bg-surface px-4 py-2 font-semibold text-slate-300">
          Berikutnya
        </span>
      )}
    </nav>
  );
}
