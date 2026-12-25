import { redirect } from "next/navigation";
import { cache } from "react";
import { currentUser } from "@/lib/auth";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export const requirePageUser = cache(async () => {
  const actor = await currentUser(true);
  if (!actor) redirect("/login");
  return actor;
});

export async function readQuery(searchParams: SearchParams) {
  const resolved = await searchParams;
  return Object.fromEntries(
    Object.entries(resolved).flatMap(([key, value]) =>
      typeof value === "string" ? [[key, value.slice(0, 255)]] : [],
    ),
  );
}
