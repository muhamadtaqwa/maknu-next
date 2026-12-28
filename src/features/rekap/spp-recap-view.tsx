"use client";

import type { CategoryRecapProps, SppRecap } from "@/lib/screen-data";
import { InfoRow } from "@/components/info-row";
import { Pagination } from "@/components/pagination";
import { formatRupiah } from "@/lib/format";
import { RecapTabs } from "./recap-tabs";

export default function SppRecapView({ rekap, pageInfo, totalSemua, totalLunas, totalBelum }: CategoryRecapProps<SppRecap>) {

    return (
        <>
            <div>
                <h2 className="text-lg font-bold text-slate-800 mb-4">
                    Rekap SPP
                </h2>

                <div className="space-y-2 mb-4">
                    <div className="rounded-2xl bg-surface px-4 py-2.5 shadow-sm flex justify-between items-center">
                        <span className="text-sm text-slate-500">
                            Total Semua
                        </span>
                        <span className="text-base font-extrabold text-brand font-mono tracking-tight">
                            {formatRupiah(totalSemua)}
                        </span>
                    </div>
                    <div className="rounded-2xl bg-surface px-4 py-2.5 shadow-sm flex justify-between items-center">
                        <span className="text-sm text-slate-500">Lunas</span>
                        <span className="text-base font-extrabold text-success font-mono tracking-tight">
                            {formatRupiah(totalLunas)}
                        </span>
                    </div>
                    <div className="rounded-2xl bg-surface px-4 py-2.5 shadow-sm flex justify-between items-center">
                        <span className="text-sm text-slate-500">
                            Belum Lunas
                        </span>
                        <span className="text-base font-extrabold text-danger font-mono tracking-tight">
                            {formatRupiah(totalBelum)}
                        </span>
                    </div>
                </div>

                <p className="text-sm font-bold text-slate-400 uppercase mb-3">
                    Pilih jenis rekap
                </p>
                <RecapTabs />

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
                            className="rounded-2xl border border-teal-100 bg-surface px-4 py-2.5 shadow-sm hover:shadow-md transition-all"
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

                            <div className="text-[11px] text-slate-500 space-y-0.5 border-t border-slate-100 pt-2 mt-2">
                                <InfoRow
                                    label="Total"
                                    value={formatRupiah(s.total_nominal)}
                                />
                                <InfoRow
                                    label="Lunas"
                                    value={formatRupiah(s.nominal_lunas)}
                                />
                                <InfoRow
                                    label="Belum"
                                    value={formatRupiah(s.nominal_belum)}
                                />
                            </div>
                        </div>
                    ))}
                </div>
                <Pagination pageInfo={pageInfo} label="Paginasi rekap SPP" />
            </div>
        </>
    );
}

