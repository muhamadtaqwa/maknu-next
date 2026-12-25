import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import AppLayout from "@/Layouts/AppLayout";
import type { Actor } from "@/lib/auth";
import { PageProvider } from "@/lib/navigation";
import { toClient } from "@/lib/page-data";
import { allow, HttpError } from "@/lib/validation";
import { requirePageUser } from "../_lib/session";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type Props = {
  children: ReactNode;
  loadData: (context: { actor: Actor; query: Record<string, string> }) => Promise<object>;
  roles?: Actor["role"][];
  searchParams?: SearchParams;
};

export async function AuthenticatedPage({ children, loadData, roles, searchParams }: Props) {
  const actor = await requirePageUser();

  const query = Object.fromEntries(Object.entries((await searchParams) ?? {}).flatMap(([key, value]) =>
    typeof value === "string" ? [[key, value.slice(0, 255)]] : [],
  ));
  let props: Record<string, unknown>;
  try {
    if (roles) allow(actor, ...roles);
    const data = await loadData({ actor, query });
    props = toClient({ ...data, auth: { user: actor } });
  } catch (error) {
    if (error instanceof HttpError && error.status === 403) {
      return (
        <main className="mx-auto max-w-lg px-6 py-24 text-slate-800">
          <h1 className="mb-4 text-2xl font-bold">Akses dibatasi</h1>
          <p className="mb-6">{error.message}</p>
          <Button asChild className="px-4 py-2"><Link href="/">Kembali ke dashboard</Link></Button>
        </main>
      );
    }
    throw error;
  }

  return (
    <PageProvider props={props}>
      <AppLayout>{children}</AppLayout>
    </PageProvider>
  );
}
