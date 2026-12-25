import Link from "next/link";
import { Button } from "@/components/ui/button";

export function AccessDenied({ message = "Anda tidak memiliki akses." }: { message?: string }) {
  return (
    <main className="mx-auto max-w-lg px-6 py-24 text-slate-800">
      <h1 className="mb-4 text-2xl font-bold">Akses dibatasi</h1>
      <p className="mb-6">{message}</p>
      <Button asChild className="px-4 py-2">
        <Link href="/">Kembali ke dashboard</Link>
      </Button>
    </main>
  );
}
