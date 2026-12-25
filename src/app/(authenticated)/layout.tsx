import type { ReactNode } from "react";
import { requirePageUser } from "./_lib/session";

export default async function AuthenticatedLayout({ children }: { children: ReactNode }) {
  await requirePageUser();
  return children;
}
