"use client";

import { initializeTheme } from "@/lib/theme";
import "./globals.css";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <title>Terjadi Kesalahan — MAK NU 01</title>
        <script dangerouslySetInnerHTML={{ __html: initializeTheme }} />
      </head>
      <body className="antialiased">
        <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-24 text-slate-800">
          <h1 className="mb-4 text-2xl font-bold">Terjadi gangguan aplikasi</h1>
          <p className="mb-6 text-sm text-slate-500">
            Aplikasi tidak dapat memuat tampilan saat ini. Silakan coba lagi.
          </p>
          <div>
            <button
              type="button"
              onClick={() => retry()}
              className="rounded-xl bg-action px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand"
            >
              Coba lagi
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
