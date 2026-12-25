import { redirect } from "next/navigation";
import { cache } from "react";
import { currentUser } from "@/lib/auth";

export const requirePageUser = cache(async () => {
  const actor = await currentUser(true);
  if (!actor) redirect("/login");
  return actor;
});
