import type { NextRequest } from "next/server";
import { handleAction } from "@/lib/action-request";
import { getDb } from "@/lib/db";
import { allow, parse } from "@/lib/validation";
import { agenda } from "./_schema";

export function POST(request: NextRequest) {
  return handleAction(request, async (actor, input) => {
    allow(actor, "admin");
    await getDb().timeline.create({ data: parse(agenda, input) });
    return "Acara ditambahkan.";
  });
}
