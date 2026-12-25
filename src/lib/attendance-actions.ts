import { z } from "zod";
import type { Actor } from "./auth";
import { getDb } from "./db";
import { allow, HttpError, id, jakarta, parse, sqlDate, text, time } from "./validation";

export async function attendanceAction(actor: Actor, resource: string, segment: string | undefined,
  sub: string | undefined, method: string, input: unknown) {
  const db = getDb();
  const teachers = resource === "presensi-guru";
  const now = jakarta();
  const tanggal = sqlDate(now.date);
  const jam = time.parse(now.time);
  if (method === "POST" && !segment) {
    if (teachers) {
      allow(actor, "admin", "guru");
      const data = parse(z.object({ guru_id: id.optional(), qr_code: text().optional() }), input);
      if (actor.role !== "admin" && data.qr_code !== "ruang-guru") {
        throw new HttpError(422, "QR tidak valid. Scan QR di ruang guru.");
      }
      const guru_id = actor.role === "admin" ? data.guru_id : actor.guru?.id;
      if (!guru_id) throw new HttpError(422, "Pilih guru yang akan dipresensi.");
      return db.$transaction(async (tx) => {
        const locked = await tx.$queryRaw<unknown[]>`SELECT id FROM gurus WHERE id = ${guru_id} FOR UPDATE`;
        if (!locked.length) throw new HttpError(404, "Guru tidak ditemukan.");
        const record = await tx.presensiGuru.findFirst({ where: { guru_id, tanggal }, orderBy: { id: "asc" } });
        if (!record) {
          await tx.presensiGuru.create({ data: { guru_id, tanggal, jam_masuk: jam, status: "tepat_waktu", jarak: null } });
          return "Jam masuk tercatat.";
        }
        if (!record.jam_masuk || record.jam_pulang) throw new HttpError(409, "Presensi hari ini sudah lengkap.");
        await tx.presensiGuru.update({ where: { id: record.id }, data: { jam_pulang: jam } });
        return "Jam pulang tercatat.";
      });
    }

    const data = parse(z.object({
      nis: text().optional(),
      qr_code: text().optional(),
    }), input);
    const nis = actor.role === "siswa" ? actor.siswa?.nis : data.nis;
    if (!nis) throw new HttpError(422, "Pilih siswa yang akan dipresensi.");
    if (actor.role === "siswa" && data.qr_code !== "kelas") {
      throw new HttpError(422, "QR tidak valid. Scan QR di kelas.");
    }
    await db.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<unknown[]>`SELECT id FROM siswas WHERE nis = ${nis} FOR UPDATE`;
      if (!locked.length) throw new HttpError(404, "Siswa tidak ditemukan.");
      if (await tx.presensiSiswa.findFirst({ where: { nis, tanggal }, select: { id: true } })) {
        throw new HttpError(409, "Siswa sudah presensi hari ini.");
      }
      await tx.presensiSiswa.create({ data: {
        nis, tanggal, jam_masuk: jam, status: now.time <= "07:00:00" ? "tepat_waktu" : "terlambat",
      } });
    });
    return "Presensi siswa berhasil.";
  }
  if (method === "DELETE" && segment) {
    const attendanceId = parse(id, segment);
    if (teachers && (!sub || sub === "batalkan-masuk" || sub === "batalkan-pulang")) {
      allow(actor, "admin", "guru");
      await db.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM presensi_guru WHERE id = ${attendanceId} FOR UPDATE`;
        const row = await tx.presensiGuru.findUniqueOrThrow({ where: { id: attendanceId } });
        if (actor.role !== "admin" && actor.guru?.id !== row.guru_id) throw new HttpError(403, "Akses ditolak.");
        if (sub === "batalkan-masuk" && row.jam_pulang) throw new HttpError(409, "Jam pulang sudah tercatat.");
        if (sub === "batalkan-pulang") {
          if (!row.jam_pulang) throw new HttpError(409, "Jam pulang belum tercatat.");
          await tx.presensiGuru.update({ where: { id: attendanceId }, data: { jam_pulang: null } });
        } else {
          await tx.presensiGuru.delete({ where: { id: attendanceId } });
        }
      });
      return "Presensi guru dibatalkan.";
    }
    if (!teachers && !sub) {
      const row = await db.presensiSiswa.findUniqueOrThrow({ where: { id: attendanceId } });
      if (actor.role === "siswa" && actor.siswa?.nis !== row.nis) throw new HttpError(403, "Akses ditolak.");
      await db.presensiSiswa.delete({ where: { id: attendanceId } });
      return "Presensi siswa dibatalkan.";
    }
  }
  throw new HttpError(404, "Halaman tidak ditemukan.");
}
