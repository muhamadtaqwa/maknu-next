const idNumber = new Intl.NumberFormat("id-ID");

export function formatRupiah(value: number | string | null | undefined) {
  const num = Number(value ?? 0);
  return `Rp ${idNumber.format(Number.isFinite(num) ? num : 0)}`;
}
