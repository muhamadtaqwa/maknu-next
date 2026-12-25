import { NextResponse, type NextRequest } from "next/server";
import { currentUser, type Actor } from "./auth";
import { respondError } from "./http";
import { HttpError } from "./validation";

export type ActionIdContext = { params: Promise<{ id: string }> };

function resolveOrigin(request: NextRequest) {
  try {
    if (process.env.APP_ORIGIN) return new URL(process.env.APP_ORIGIN).origin;
    const host = request.headers.get("host");
    return host ? new URL(request.nextUrl.protocol + "//" + host).origin : request.nextUrl.origin;
  } catch {
    throw new HttpError(403, "Asal permintaan tidak diizinkan.");
  }
}

export async function inputFor(request: NextRequest) {
  if (request.method === "DELETE") return {};
  try {
    if (request.headers.get("content-type")?.startsWith("multipart/form-data")) {
      return Object.fromEntries(await request.formData());
    }
    return await request.json();
  } catch {
    throw new HttpError(400, "Data permintaan tidak valid.");
  }
}

export async function handleActionRequest(request: NextRequest, action: (origin: string) => Promise<Response>) {
  try {
    const origin = resolveOrigin(request);
    if (request.headers.get("origin") !== origin || request.headers.get("x-maknu-action") !== "1") {
      throw new HttpError(403, "Asal permintaan tidak diizinkan.");
    }
    return await action(origin);
  } catch (error) {
    return respondError(error);
  }
}

export function handleAction(request: NextRequest, action: (actor: Actor, input: unknown) => Promise<string>) {
  return handleActionRequest(request, async () => {
    const actor = await currentUser(true);
    if (!actor) throw new HttpError(401, "Silakan masuk terlebih dahulu.");

    const message = await action(actor, await inputFor(request));
    return NextResponse.json({ message });
  });
}
