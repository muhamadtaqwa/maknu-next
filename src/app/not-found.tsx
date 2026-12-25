import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col justify-center px-6 py-24 text-slate-800">
      <p className="mb-2 text-sm font-semibold text-brand">404</p>
      <h1 className="mb-4 text-2xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mb-6 text-sm text-slate-500">
        Halaman yang Anda cari tidak tersedia atau sudah dipindahkan.
      </p>
      <div>
        <Button asChild className="px-4 py-2">
          <Link href="/">Kembali ke dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
