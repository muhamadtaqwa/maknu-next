"use client";

import { Button } from "@/components/ui/button";

export default function AppError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto max-w-lg px-6 py-24 text-slate-800">
      <h1 className="mb-4 text-2xl font-bold">Halaman gagal dimuat</h1>
      <p className="mb-6">Terjadi gangguan saat memuat halaman ini. Silakan coba lagi.</p>
      <Button type="button" onClick={retry} className="px-4 py-2">
        Coba lagi
      </Button>
    </main>
  );
}
