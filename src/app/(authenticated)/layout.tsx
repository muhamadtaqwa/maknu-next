import type { ReactNode } from "react";
import AppLayout from "@/components/app-layout";
import { toClient } from "@/lib/page-data";
import type { AuthUser } from "@/lib/screen-data";
import { requirePageUser } from "./_lib/session";

export default async function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const actor = await requirePageUser();
  return <AppLayout user={toClient<AuthUser>(actor)}>{children}</AppLayout>;
}
