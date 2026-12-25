export type Wilayah = { id: string; name: string };

const cache = new Map<string, Wilayah[]>();

async function fetchWilayah(url: string): Promise<Wilayah[]> {
  const cached = cache.get(url);
  if (cached) return cached;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Gagal memuat data wilayah.");
  const data = (await res.json()) as Wilayah[];
  if (!Array.isArray(data)) throw new Error("Format data wilayah tidak valid.");
  cache.set(url, data);
  return data;
}

export function getProvinsi(): Promise<Wilayah[]> {
  return fetchWilayah("https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json");
}

export function getKabupaten(provinsiId: string): Promise<Wilayah[]> {
  return fetchWilayah(`https://www.emsifa.com/api-wilayah-indonesia/api/regencies/${encodeURIComponent(provinsiId)}.json`);
}

export function getKecamatan(kabupatenId: string): Promise<Wilayah[]> {
  return fetchWilayah(`https://www.emsifa.com/api-wilayah-indonesia/api/districts/${encodeURIComponent(kabupatenId)}.json`);
}

export function getDesa(kecamatanId: string): Promise<Wilayah[]> {
  return fetchWilayah(`https://www.emsifa.com/api-wilayah-indonesia/api/villages/${encodeURIComponent(kecamatanId)}.json`);
}
