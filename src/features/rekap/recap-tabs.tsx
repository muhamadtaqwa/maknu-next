"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { label: "Siswa", path: "/rekap/siswa", active: "bg-action text-white", idle: "bg-action/10 text-brand" },
  { label: "SPP", path: "/rekap/spp", active: "bg-action text-white", idle: "bg-teal-50 text-brand" },
  { label: "Buku", path: "/rekap/buku", active: "bg-orange-500 text-white", idle: "bg-orange-50 text-emphasis" },
] as const;

export function RecapTabs() {
  const pathname = usePathname();

  return (
    <div className="mb-4 grid grid-cols-3 gap-2">
      {tabs.map((tab) => {
        const isActive = pathname === tab.path;
        return (
          <Link
            key={tab.path}
            href={tab.path}
            prefetch={false}
            aria-current={isActive ? "page" : undefined}
            className={`rounded-2xl px-2.5 py-1.5 text-center text-xs font-semibold transition-all hover:shadow-md active:scale-[0.98] ${
              isActive ? `${tab.active} shadow-sm` : tab.idle
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
