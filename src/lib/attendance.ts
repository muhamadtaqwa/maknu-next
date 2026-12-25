import { getDb } from "./db";
import type { Actor } from "./auth";
import { dateString, isValidDateString, jakarta, sqlDate } from "./validation";

export const shiftDate = (date: Date, days: number) => new Date(date.getTime() + days * 86_400_000);

export function weekStart(today: Date) {
  return shiftDate(today, -((today.getUTCDay() + 6) % 7));
}

export async function attendance(actor: Actor, query: Record<string, string>, teachers: boolean) {
  const db = getDb();
  const today = sqlDate(jakarta().date);
  const currentYear = today.getUTCFullYear();
  const mode = ["harian", "mingguan", "bulanan"].includes(query.mode) ? query.mode : "harian";
  const selected = isValidDateString(query.tanggal ?? "") ? sqlDate(query.tanggal) : today;
  const tanggal = dateString(selected);
  const bulan = Number(query.bulan) >= 1 && Number(query.bulan) <= 12 && Number.isInteger(Number(query.bulan))
    ? Number(query.bulan) : today.getUTCMonth() + 1;
  const tahun = /^20\d{2}$/.test(query.tahun ?? "") ? Number(query.tahun) : currentYear;
  const from = mode === "mingguan" ? weekStart(selected)
    : mode === "bulanan" ? new Date(Date.UTC(tahun, bulan - 1, 1)) : selected;
  const until = mode === "bulanan" ? new Date(Date.UTC(tahun, bulan, 1))
    : shiftDate(from, mode === "mingguan" ? 7 : 1);
  const dates = { gte: from, lt: until };
  const teacherScope = actor.role === "admin" ? {} : { id: actor.guru?.id ?? 0n };
  const studentScope = actor.role === "siswa" ? { nis: actor.siswa?.nis ?? "" } : {};
  const [people, records] = teachers ? await Promise.all([
    db.guru.findMany({
      where: actor.role === "admin" ? { status: "aktif" } : teacherScope,
      orderBy: { nama_lengkap: "asc" },
      select: { id: true, nama_lengkap: true },
    }).then((rows) => rows.map(({ id, nama_lengkap }) => ({ key: String(id), nama: nama_lengkap, guru_id: id }))),
    db.presensiGuru.findMany({
      where: { tanggal: dates, ...(actor.role !== "admin" ? { guru_id: actor.guru?.id ?? 0n } : {}),
        ...(mode === "harian" ? {} : { jam_masuk: { not: null } }) },
      include: { guru: { select: { nama_lengkap: true } } },
      orderBy: [{ tanggal: "asc" }, { jam_masuk: "asc" }],
    }).then((rows) => rows.map(({ guru, ...row }) => ({ ...row, key: String(row.guru_id), nama: guru.nama_lengkap }))),
  ]) : await Promise.all([
    db.siswa.findMany({
      where: actor.role === "siswa" ? studentScope : { status: "aktif" },
      orderBy: { nama_lengkap: "asc" },
      select: { nis: true, nama_lengkap: true },
    }).then((rows) => rows.map(({ nis, nama_lengkap }) => ({ key: nis, nis, nama: nama_lengkap }))),
    db.presensiSiswa.findMany({
      where: { tanggal: dates, ...studentScope },
      orderBy: [{ tanggal: "asc" }, { jam_masuk: "asc" }],
    }).then(async (rows) => {
      const names = await db.siswa.findMany({
        where: { nis: { in: [...new Set(rows.map((row) => row.nis))] } },
        select: { nis: true, nama_lengkap: true },
      });
      const byNis = new Map(names.map((row) => [row.nis, row.nama_lengkap]));
      return rows.map((row) => ({ ...row, key: row.nis, nama: byNis.get(row.nis) ?? "-" }));
    }),
  ]);
  const byPerson = new Map<string, typeof records[number][]>();
  for (const row of records) {
    const items = byPerson.get(row.key) ?? [];
    items.push(row);
    byPerson.set(row.key, items);
  }
  const hari = (until.getTime() - from.getTime()) / 86_400_000;
  const absent = people.filter(({ key }) => !byPerson.has(key)).map(({ key, ...row }) => row);
  return {
    tanggal, mode, bulan, tahun,
    hadir: mode === "harian" ? records.map(({ key, ...row }) => row) : [],
    [teachers ? "belumHadir" : "tidakHadir"]: mode === "harian" ? absent : [],
    rekap: mode === "harian" ? [] : people.map(({ key, ...person }) => {
      const items = byPerson.get(key) ?? [];
      const hadir = new Set(items.map((row) => dateString(row.tanggal))).size;
      return {
        ...person, total_hadir: hadir, total_tidak: Math.max(0, hari - hadir),
        total_terlambat: items.filter((row) => row.status === "terlambat").length,
        terakhir_hadir: items.at(-1)?.tanggal ?? null,
      };
    }),
  };
}

export async function currentAttendance(actor: Actor) {
  const tanggal = sqlDate(jakarta().date);
  if (actor.role === "guru" && actor.guru) {
    return getDb().presensiGuru.findFirst({ where: { guru_id: actor.guru.id, tanggal }, orderBy: { id: "asc" } });
  }
  if (actor.role === "siswa" && actor.siswa) {
    return getDb().presensiSiswa.findFirst({ where: { nis: actor.siswa.nis, tanggal }, orderBy: { id: "asc" } });
  }
  return null;
}
