import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { respondError } from "@/lib/http";
import { allow, HttpError } from "@/lib/validation";

export async function GET() {
  try {
    const actor = await currentUser();
    if (!actor) throw new HttpError(401, "Silakan masuk terlebih dahulu.");
    allow(actor, "admin");
    const siswas = await getDb().siswa.findMany({
      where: { status: "aktif" },
      orderBy: { nis: "asc" },
      select: { nis: true, nama_lengkap: true, kelas: true },
    });
    return NextResponse.json({ siswas });
  } catch (error) {
    return respondError(error);
  }
}
