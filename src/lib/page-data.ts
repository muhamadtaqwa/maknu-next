import { dateString } from "./validation";

const dateFields = new Set(["tanggal", "tanggal_lahir", "tanggal_mulai_tugas", "tgl_bayar", "tgl_jatuh_tempo", "terakhir_hadir"]);
const timeFields = new Set(["jam_masuk", "jam_pulang", "waktu"]);

export function toClient<T = Record<string, unknown>>(data: unknown): T {
  return JSON.parse(JSON.stringify(data, function (key, value) {
    const original = this[key];
    if (typeof original === "bigint") return original.toString();
    if (original instanceof Date && dateFields.has(key)) return dateString(original);
    if (original instanceof Date && timeFields.has(key)) return original.toISOString().slice(11, 19);
    if (key === "jenis_kelamin" && value === "laki_laki") return "laki-laki";
    return value;
  })) as T;
}
