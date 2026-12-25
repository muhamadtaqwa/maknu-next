import { getDb } from "./db";
import { pageNumber, pagination } from "./finance";

export async function students(query: Record<string, string>, recapOnly: boolean) {
  const db = getDb();
  const page = pageNumber(query);
  const search = query.search;
  const where = search ? { OR: [
    { nama_lengkap: { contains: search } }, { nis: { contains: search } },
    ...(recapOnly ? [] : [{ nik: { contains: search } }, { kelas: { contains: search } }]),
  ] } : {};
  const [rows, total] = await Promise.all([
    db.siswa.findMany({
      where, orderBy: { nis: "asc" }, skip: (page - 1) * 20, take: 20,
      include: { user: { select: { id: true, username: true, role: true } } },
    }),
    db.siswa.count({ where }),
  ]);
  return { siswas: pagination(rows, total, page, recapOnly ? "/rekap/siswa" : "/siswa", query), filters: { search } };
}
