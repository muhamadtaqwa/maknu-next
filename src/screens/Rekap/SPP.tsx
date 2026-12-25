"use client";

import type { ReactNode } from "react";
import type { CategoryRecapProps, SppRecap } from "@/lib/screen-data";
import { usePage, Link } from "@/lib/navigation";
import { RecapPagination } from "./Pagination";

export default function SPP() {
    const { rekap, pageInfo, totalSemua, totalLunas, totalBelum } = usePage<CategoryRecapProps<SppRecap>>().props;

    const menu = [
        {
            label: "Siswa",
            path: "/rekap/siswa",
            bg: "bg-[#009788]/10",
            text: "text-brand",
        },
        {
            label: "SPP",
            path: "/rekap/spp",
            bg: "bg-teal-50",
            text: "text-brand",
        },
        {
            label: "Buku",
            path: "/rekap/buku",
            bg: "bg-orange-50",
            text: "text-emphasis",
        },
    ];

    return (
        <>
            <div>
                <h2 className="text-lg font-bold text-slate-800 mb-4">
                    Rekap SPP
                </h2>

                <div className="space-y-2 mb-4">
                    <div className="rounded-2xl bg-surface p-4 shadow-sm flex justify-between items-center">
                        <span className="text-sm text-slate-500">
                            Total Semua
                        </span>
                        <span className="text-base font-extrabold text-brand font-mono tracking-tight">
                            Rp {totalSemua.toLocaleString()}
                        </span>
                    </div>
                    <div className="rounded-2xl bg-surface p-4 shadow-sm flex justify-between items-center">
                        <span className="text-sm text-slate-500">Lunas</span>
                        <span className="text-base font-extrabold text-success font-mono tracking-tight">
                            Rp {totalLunas.toLocaleString()}
                        </span>
                    </div>
                    <div className="rounded-2xl bg-surface p-4 shadow-sm flex justify-between items-center">
                        <span className="text-sm text-slate-500">
                            Belum Lunas
                        </span>
                        <span className="text-base font-extrabold text-danger font-mono tracking-tight">
                            Rp {totalBelum.toLocaleString()}
                        </span>
                    </div>
                </div>

                <p className="text-sm font-bold text-slate-400 uppercase mb-3">
                    Pilih jenis rekap
                </p>
                <div className="grid grid-cols-3 gap-2 mb-4">
                    {menu.map((m) => (
                        <Link
                            key={m.path}
                            href={m.path}
                            className={`${m.bg} rounded-2xl p-3 text-center active:scale-[0.98] transition-all hover:shadow-md`}
                        >
                            <span
                                className={`font-semibold text-[11px] ${m.text}`}
                            >
                                {m.label}
                            </span>
                        </Link>
                    ))}
                </div>

                {/* 2 Kolom di desktop */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {rekap.length === 0 && (
                        <p className="text-center text-slate-400 py-10 md:col-span-2">
                            Tidak ada data SPP
                        </p>
                    )}
                    {rekap.map((s) => (
                        <div
                            key={s.nis}
                            className="rounded-[30px] border border-teal-100 bg-surface p-4 shadow-sm hover:shadow-md transition-all"
                        >
                            {/* Header card - perbaikan nama panjang */}
                            <div className="flex items-start justify-between mb-3 gap-2">
                                <div className="flex items-start gap-2 flex-1 min-w-0">
                                    <div className="w-8 h-8 bg-action rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                                        {s.nama?.charAt(0)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-sm break-words leading-snug">
                                            {s.nama}
                                        </p>
                                        <p className="text-xs text-slate-400">
                                            {s.nis}
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className={`text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ${s.total_belum === 0 ? "bg-emerald-50 text-success" : "bg-red-50 text-danger"}`}
                                >
                                    {s.total_belum === 0
                                        ? "Lunas"
                                        : `${s.total_belum} Belum`}
                                </span>
                            </div>

                            {/* List SPP */}
                            {s.per_spp && s.per_spp.length > 0 && (
                                <div className="mb-2 space-y-1">
                                    {s.per_spp.map((k) => (
                                        <div
                                            key={k.id}
                                            className="flex justify-between text-[11px] bg-slate-50 rounded-lg px-3 py-1.5"
                                        >
                                            <span className="text-slate-500 break-words mr-2">
                                                {k.nama_pembayaran
                                                    ?.replace("SPP - ", "")
                                                    .trim()}
                                            </span>
                                            <span
                                                className={`font-medium shrink-0 ${k.status === "lunas" ? "text-success" : "text-danger"}`}
                                            >
                                                {k.status === "lunas"
                                                    ? "Lunas"
                                                    : "Belum"}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="text-[11px] text-slate-500 space-y-0.5 border-t pt-2 mt-2">
                                <Row
                                    label="Total"
                                    value={`Rp ${s.total_nominal.toLocaleString()}`}
                                />
                                <Row
                                    label="Lunas"
                                    value={`Rp ${s.nominal_lunas.toLocaleString()}`}
                                />
                                <Row
                                    label="Belum"
                                    value={`Rp ${s.nominal_belum.toLocaleString()}`}
                                />
                            </div>
                        </div>
                    ))}
                </div>
                <RecapPagination pageInfo={pageInfo} />
            </div>
        </>
    );
}

const Row = ({ label, value }: { label: string; value: ReactNode }) => (
    <div className="flex justify-between">
        <span className="text-slate-400">{label}</span>
        <span className="font-medium text-slate-600 text-right ml-4">
            {value || "-"}
        </span>
    </div>
);

