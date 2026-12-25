import type { Actor } from "./auth";
import { getDb } from "./db";
import { shiftDate, weekStart } from "./attendance";
import { dateString, jakarta, sqlDate } from "./validation";

export async function dashboard(actor: Actor) {
  const db = getDb();
  const today = sqlDate(jakarta().date);
  const monday = weekStart(today);
  const week = { gte: monday, lt: shiftDate(monday, 7) };
  const month = {
    gte: new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)),
    lt: new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1)),
  };
  const jakartaMidnight = new Date(today.getTime() - 7 * 3600_000);
  const admin = actor.role === "admin";
  const [studentGenderCounts, teacherCounts, activeTeachers, paymentStatusCounts,
    userAktif, totalUser, kunjunganHariIni, totalKunjungan,
    weeklyStudents, weeklyTeachers, monthlyStudent, monthlyTeacher, payments, logins] = await Promise.all([
    db.siswa.groupBy({ by: ["jenis_kelamin"], where: { status: "aktif" }, _count: true }),
    db.guru.count(),
    admin ? db.guru.count({ where: { status: "aktif" } }) : 0,
    admin ? db.pembayaran.groupBy({ by: ["status_verifikasi"], _count: true }) : [],
    admin ? db.nextSession.count({ where: {
      last_activity: { gte: new Date(Date.now() - 300_000) }, expires_at: { gt: new Date() },
    } }) : 0,
    admin ? db.user.count() : 0,
    admin ? db.login.count({ where: { created_at: { gte: jakartaMidnight, lt: shiftDate(jakartaMidnight, 1) } } }) : 0,
    admin ? db.login.count() : 0,
    db.presensiSiswa.groupBy({ by: ["tanggal"], where: { tanggal: week }, _count: true }),
    admin ? db.presensiGuru.groupBy({ by: ["tanggal"], where: { tanggal: week, jam_masuk: { not: null } }, _count: true }) : [],
    actor.siswa ? db.presensiSiswa.findMany({
      where: { nis: actor.siswa.nis, tanggal: month }, select: { tanggal: true },
    }) : [],
    actor.guru ? db.presensiGuru.findMany({
      where: { guru_id: actor.guru.id, tanggal: month, jam_masuk: { not: null } }, select: { tanggal: true },
    }) : [],
    admin ? db.pembayaran.findMany({ take: 10, orderBy: { created_at: "desc" } }) : [],
    admin ? db.login.findMany({ take: 10, orderBy: { created_at: "desc" }, include: {
      user: { select: { username: true, role: true,
        gurus: { take: 1, select: { nama_lengkap: true } },
        siswas: { take: 1, select: { nama_lengkap: true } },
      } },
    } }) : [],
  ]);
  const totalSiswa = studentGenderCounts.reduce((sum, row) => sum + row._count, 0);
  const siswaPutra = studentGenderCounts.find((row) => row.jenis_kelamin === "laki_laki")?._count ?? 0;
  const siswaPutri = studentGenderCounts.find((row) => row.jenis_kelamin === "perempuan")?._count ?? 0;
  const totalGuru = teacherCounts;
  const totalSudahBayar = paymentStatusCounts.find((row) => row.status_verifikasi === "lunas")?._count ?? 0;
  const totalBelumBayar = paymentStatusCounts
    .filter((row) => row.status_verifikasi === "menunggu" || row.status_verifikasi === "dicicil")
    .reduce((sum, row) => sum + row._count, 0);
  const names = payments.length ? await db.siswa.findMany({
    where: { nis: { in: payments.map((row) => row.nis) } },
    select: { nis: true, nama_lengkap: true },
  }) : [];
  const nameByNis = new Map(names.map((row) => [row.nis, row.nama_lengkap]));
  const relative = new Intl.RelativeTimeFormat("id", { numeric: "auto" });
  const kegiatan = [
    ...payments.map((row) => ({ teks: (nameByNis.get(row.nis) ?? "Seseorang") + " — " + row.jenis, date: row.created_at })),
    ...logins.map(({ user, created_at }) => ({
      teks: (user.role === "admin" ? "Admin Sekolah" :
        user.gurus[0]?.nama_lengkap ?? user.siswas[0]?.nama_lengkap ?? user.username) + " login",
      date: created_at,
    })),
  ].sort((a, b) => Number(b.date) - Number(a.date)).slice(0, 15);
  const aktivitas = kegiatan.map(({ teks, date }) => {
    const minutes = Math.round((Number(date ?? new Date()) - Date.now()) / 60_000);
    const waktu = Math.abs(minutes) < 60 ? relative.format(minutes, "minute")
      : Math.abs(minutes) < 1440 ? relative.format(Math.round(minutes / 60), "hour")
      : relative.format(Math.round(minutes / 1440), "day");
    return { teks, waktu };
  });
  const graph = (rows: typeof weeklyStudents, total: number) => {
    const counts = new Map(rows.map((row) => [dateString(row.tanggal), row._count]));
    return Array.from({ length: 7 }, (_, index) => {
      const date = shiftDate(monday, index);
      const hadir = counts.get(dateString(date)) ?? 0;
      const hari = date.toLocaleDateString("id-ID", { weekday: "long", timeZone: "UTC" });
      return { hari, hadir, tidak: Math.max(0, total - hadir) };
    });
  };
  const studentGraph = graph(weeklyStudents, totalSiswa);
  return {
    stats: { totalSiswa, siswaPutra, siswaPutri, totalGuru, totalBelumBayar, totalSudahBayar,
      userAktif, totalUser, kunjunganHariIni, totalKunjungan },
    aktivitas,
    presensiSiswa: monthlyStudent.map((row) => dateString(row.tanggal)),
    presensiGuruBulanan: monthlyTeacher.map((row) => dateString(row.tanggal)),
    grafikPresensiSiswaUser: actor.role === "siswa" ? studentGraph : [],
    grafikPresensi: actor.role === "guru" ? studentGraph : [],
    grafikSiswaAdmin: admin ? studentGraph : [],
    grafikGuruAdmin: admin ? graph(weeklyTeachers, activeTeachers) : [],
  };
}
