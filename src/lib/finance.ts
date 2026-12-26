import { getDb } from "./db";
import type { Prisma } from "@/generated/prisma/client";
import { HttpError } from "./validation";

const includeDetails = { details: { orderBy: { id: "asc" } } } as const;
type Bill = Prisma.PembayaranGetPayload<{ include: typeof includeDetails }>;

function calculate(bill: Bill) {
  const total_dibayar = bill.details.reduce((sum, item) => sum + item.nominal, 0);
  const sisa = bill.nominal - total_dibayar;
  const status = bill.status_verifikasi === "lunas" ? "lunas" : total_dibayar > 0 ? "dicicil" : "menunggu";
  return { ...bill, total_dibayar, sisa, status };
}

const pageSize = 20;

export function pageNumber(query: Record<string, string>) {
  return /^\d{1,6}$/.test(query.page ?? "") ? Math.max(1, Number(query.page)) : 1;
}

export function pagination<T>(data: T[], total: number, current_page: number, path: string, query: Record<string, string>) {
  const per_page = pageSize;
  const last_page = Math.max(1, Math.ceil(total / per_page));
  const url = (page: number) => path + "?" + new URLSearchParams({ ...query, page: String(page) });
  return {
    data, total, current_page, last_page, per_page,
    from: data.length ? (current_page - 1) * per_page + 1 : null,
    to: data.length ? (current_page - 1) * per_page + data.length : null,
    prev_page_url: current_page > 1 ? url(current_page - 1) : null,
    next_page_url: current_page < last_page ? url(current_page + 1) : null,
  };
}

const compactStudent = { nis: true, nama_lengkap: true, kelas: true } as const;

export async function billing(query: Record<string, string>) {
  const db = getDb();
  const { jenis, nis, status, search } = query;
  const matchingStudents = search ? await db.siswa.findMany({
    where: { nama_lengkap: { contains: search } }, select: { nis: true },
  }) : [];
  const filters: Prisma.PembayaranWhereInput[] = [];
  if (jenis) filters.push({ jenis });
  if (nis) filters.push({ nis });
  if (status === "belum") filters.push({ status_verifikasi: "menunggu", details: { none: {} } });
  if (status === "dicicil") filters.push({ OR: [
    { status_verifikasi: "dicicil" }, { status_verifikasi: { not: "lunas" }, details: { some: {} } },
  ] });
  if (status === "lunas" || status === "menunggu") filters.push({ status_verifikasi: status });
  if (search) filters.push({ OR: [
    { nama_pembayaran: { contains: search } }, { nis: { contains: search } },
    { nis: { in: matchingStudents.map((row) => row.nis) } },
  ] });
  const where = { AND: filters };
  const page = pageNumber(query);
  const [bills, total, jenisPembayaran] = await Promise.all([
    db.pembayaran.findMany({
      where, include: includeDetails, orderBy: [{ created_at: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize, take: pageSize,
    }),
    db.pembayaran.count({ where }),
    db.jenisPembayaran.findMany({ orderBy: { id: "asc" } }),
  ]);
  const billNises = [...new Set(bills.map((row) => row.nis))];
  const students = billNises.length ? await db.siswa.findMany({
    where: { nis: { in: billNises } }, select: compactStudent,
  }) : [];
  const names = new Map(students.map((row) => [row.nis, row]));
  const rows = bills.map((row) => ({ ...calculate(row), siswa: names.get(row.nis) ?? null }));
  return { pembayaran: pagination(rows, total, page, "/pembayaran", query), jenisPembayaran,
    filters: { jenis, status, search, nis } };
}

function summarize(bills: ReturnType<typeof calculate>[]) {
  const total_nominal = bills.reduce((sum, row) => sum + row.nominal, 0);
  const nominal_lunas = bills.reduce((sum, row) => sum + row.total_dibayar, 0);
  const total_lunas = bills.filter((row) => row.status === "lunas").length;
  return {
    total_nominal, nominal_lunas, nominal_belum: total_nominal - nominal_lunas,
    total_tagihan: bills.length, total_lunas, total_belum: bills.length - total_lunas,
  };
}

function groupBills(bills: Bill[], key: "nis" | "jenis") {
  const groups = new Map<string, ReturnType<typeof calculate>[]>();
  for (const row of bills) {
    const group = groups.get(row[key]) ?? [];
    group.push(calculate(row));
    groups.set(row[key], group);
  }
  return [...groups];
}

export async function recap() {
  const db = getDb();
  const grouped = await db.$queryRaw<{
    jenis: string;
    total_nominal: bigint | Prisma.Decimal | number | string | null;
    nominal_lunas: bigint | Prisma.Decimal | number | string | null;
    total_tagihan: bigint | number | string | null;
    total_lunas: bigint | Prisma.Decimal | number | string | null;
  }[]>`
    SELECT
      p.jenis AS jenis,
      SUM(p.nominal) AS total_nominal,
      SUM(COALESCE(d.paid, 0)) AS nominal_lunas,
      COUNT(*) AS total_tagihan,
      SUM(CASE WHEN p.status_verifikasi = 'lunas' THEN 1 ELSE 0 END) AS total_lunas
    FROM pembayaran p
    LEFT JOIN (
      SELECT pembayaran_id, SUM(nominal) AS paid
      FROM pembayaran_detail
      GROUP BY pembayaran_id
    ) d ON d.pembayaran_id = p.id
    GROUP BY p.jenis
    ORDER BY p.jenis ASC
  `;
  const rekap = grouped.map((row) => {
    const total_nominal = Number(row.total_nominal ?? 0);
    const nominal_lunas = Number(row.nominal_lunas ?? 0);
    const total_tagihan = Number(row.total_tagihan ?? 0);
    const total_lunas = Number(row.total_lunas ?? 0);
    return {
      jenis: row.jenis,
      total_nominal,
      nominal_lunas,
      nominal_belum: total_nominal - nominal_lunas,
      total_tagihan,
      total_lunas,
      total_belum: total_tagihan - total_lunas,
    };
  });
  return {
    rekap,
    totalSemua: rekap.reduce((sum, row) => sum + row.total_nominal, 0),
    totalLunas: rekap.reduce((sum, row) => sum + row.nominal_lunas, 0),
    totalBelum: rekap.reduce((sum, row) => sum + row.nominal_belum, 0),
  };
}

type RecapCategory = "SPP" | "Buku";
type SqlTotal = bigint | Prisma.Decimal | number | string | null;

export async function categoryRecap(category: RecapCategory, query: Record<string, string>) {
  const db = getDb();
  const [totals] = await db.$queryRaw<{
    total_siswa: SqlTotal;
    total_nominal: SqlTotal;
    total_dibayar: SqlTotal;
  }[]>`
    SELECT
      COUNT(DISTINCT p.nis) AS total_siswa,
      SUM(p.nominal) AS total_nominal,
      SUM(COALESCE(d.paid, 0)) AS total_dibayar
    FROM pembayaran p
    LEFT JOIN (
      SELECT pembayaran_id, SUM(nominal) AS paid
      FROM pembayaran_detail
      GROUP BY pembayaran_id
    ) d ON d.pembayaran_id = p.id
    WHERE p.jenis = ${category}
  `;
  const total = Number(totals?.total_siswa ?? 0);
  const totalSemua = Number(totals?.total_nominal ?? 0);
  const totalLunas = Number(totals?.total_dibayar ?? 0);
  const page = Math.min(pageNumber(query), Math.max(1, Math.ceil(total / pageSize)));
  const path = category === "SPP" ? "/rekap/spp" : "/rekap/buku";
  type BillRow = {
    id: bigint;
    nis: string;
    nama_lengkap: string | null;
    nama_pembayaran: string;
    nominal: number | bigint;
    status_verifikasi: "menunggu" | "dicicil" | "lunas";
    total_dibayar: SqlTotal;
  };
  const rows = total ? await db.$queryRaw<BillRow[]>`
    WITH page_students AS (
      SELECT DISTINCT nis
      FROM pembayaran
      WHERE jenis = ${category}
      ORDER BY nis ASC
      LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}
    )
    SELECT p.id, page_students.nis, s.nama_lengkap, p.nama_pembayaran, p.nominal, p.status_verifikasi,
      COALESCE(SUM(d.nominal), 0) AS total_dibayar
    FROM page_students
    JOIN pembayaran p ON p.nis = page_students.nis AND p.jenis = ${category}
    LEFT JOIN siswas s ON s.nis = page_students.nis
    LEFT JOIN pembayaran_detail d ON d.pembayaran_id = p.id
    GROUP BY p.id, page_students.nis, s.nama_lengkap, p.nama_pembayaran, p.nominal, p.status_verifikasi
    ORDER BY page_students.nis ASC, p.id ASC
  ` : [];

  const groups = new Map<string, BillRow[]>();
  for (const row of rows) {
    const list = groups.get(row.nis) ?? [];
    list.push(row);
    groups.set(row.nis, list);
  }

  const listKey = category === "SPP" ? "per_spp" : "per_buku";
  const cards = [...groups].map(([nis, bills]) => {
    let total_nominal = 0;
    let nominal_lunas = 0;
    let total_lunas = 0;
    const items = bills.map(({ id, nama_pembayaran, nominal, status_verifikasi, total_dibayar }) => {
      const amount = Number(nominal);
      const paid = Number(total_dibayar ?? 0);
      const status = status_verifikasi === "lunas" ? "lunas" : paid > 0 ? "dicicil" : "menunggu";
      total_nominal += amount;
      nominal_lunas += paid;
      if (status === "lunas") total_lunas++;
      return { id, nama_pembayaran, nominal: amount, status };
    });
    return {
      nis,
      nama: bills[0].nama_lengkap ?? "-",
      total_nominal,
      nominal_lunas,
      nominal_belum: total_nominal - nominal_lunas,
      total_tagihan: items.length,
      total_lunas,
      total_belum: items.length - total_lunas,
      [listKey]: items,
    };
  });

  const { data: rekap, ...pageInfo } = pagination(cards, total, page, path, query);
  return { rekap, pageInfo, totalSemua, totalLunas, totalBelum: totalSemua - totalLunas };
}

export async function studentRecap(nis: string) {
  const db = getDb();
  const [siswa, bills] = await Promise.all([
    db.siswa.findUnique({ where: { nis }, select: compactStudent }),
    db.pembayaran.findMany({ where: { nis }, include: includeDetails }),
  ]);
  if (!siswa) throw new HttpError(404, "Siswa tidak ditemukan.");
  return { siswa, rekap: groupBills(bills, "jenis").map(([jenis, rows]) => ({ jenis, ...summarize(rows) })) };
}
