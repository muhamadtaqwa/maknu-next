"use client";

import type { StudentListProps, StudentRecap } from "@/lib/screen-data";
import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { InfoRow } from "@/components/info-row";
import { Pagination } from "@/components/pagination";
import { formatRupiah } from "@/lib/format";
import { useActionClient } from "@/lib/action-client";
import { useEscapeKey } from "@/lib/use-escape-key";
import toast from "react-hot-toast";
import { RecapTabs } from "./recap-tabs";

export default function StudentRecapView({ siswas, filters }: StudentListProps) {
    const { navigate } = useActionClient();
    const dataSiswa = siswas || { data: [] };
    const [search, setSearch] = useState(filters?.search || "");
    const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const detailRequestRef = useRef<AbortController | null>(null);
    const [selected, setSelected] = useState<StudentRecap["siswa"] | null>(null);
    const [detail, setDetail] = useState<StudentRecap["rekap"] | null>(null);
    const [showPopup, setShowPopup] = useState(false);
    const [loading, setLoading] = useState(false);
    const [detailError, setDetailError] = useState("");

    useEffect(() => {
        return () => {
            if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
            detailRequestRef.current?.abort();
        };
    }, []);

    const handleSearch = (value: string) => {
        setSearch(value);
        if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
        searchTimerRef.current = setTimeout(() => {
            navigate(
                "/rekap/siswa",
                { search: value },
                { replace: true },
            );
        }, 300);
    };

    const closePopup = () => {
        detailRequestRef.current?.abort();
        detailRequestRef.current = null;
        setShowPopup(false);
    };

    useEscapeKey(showPopup, closePopup);

    const handleLihat = async (nis: string) => {
        detailRequestRef.current?.abort();
        const request = new AbortController();
        detailRequestRef.current = request;
        setShowPopup(true);
        setLoading(true);
        setDetailError("");
        setSelected(null);
        setDetail(null);
        try {
            const res = await fetch(`/api/rekap/siswa/${encodeURIComponent(nis)}`, {
                headers: { Accept: "application/json" },
                signal: request.signal,
            });
            const body = await res.json();
            if (!res.ok) {
                throw new Error(body?.message || "Gagal memuat rekap siswa.");
            }
            if (detailRequestRef.current !== request) return;
            const data = body as StudentRecap;
            setSelected(data.siswa);
            setDetail(data.rekap);
        } catch (err) {
            if (detailRequestRef.current !== request) return;
            const message = err instanceof Error ? err.message : "Gagal memuat rekap siswa.";
            setDetailError(message);
            toast.error(message);
        } finally {
            if (detailRequestRef.current === request) {
                detailRequestRef.current = null;
                setLoading(false);
            }
        }
    };

    return (
        <>
            <div>
                <h2 className="text-lg font-bold text-slate-800 mb-4">
                    Rekap Per Siswa
                </h2>

                <RecapTabs />

                <input
                    type="text"
                    placeholder="Cari nama atau NIS..."
                    value={search}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100 mb-4"
                />

                {/* 2 Kolom di desktop */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {dataSiswa.data.length === 0 && (
                        <p className="text-center text-slate-400 py-10 md:col-span-2">
                            Tidak ada data
                        </p>
                    )}
                    {dataSiswa.data.map((s) => (
                        <div
                            key={s.nis}
                            className="rounded-2xl px-4 py-1.5 flex items-center gap-3 bg-surface border border-slate-100 shadow-sm hover:shadow-md transition-all"
                        >
                            <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-500 shrink-0">
                                {s.nama_lengkap?.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-sm truncate">
                                    {s.nama_lengkap}
                                </p>
                                <p className="text-xs text-slate-400">
                                    {s.nis}
                                </p>
                            </div>
                            <button
                                onClick={() => handleLihat(s.nis)}
                                className="text-xs bg-action/10 text-brand px-3 py-1.5 rounded-full font-medium hover:bg-action/20 transition shrink-0"
                            >
                                Lihat
                            </button>
                        </div>
                    ))}
                </div>

                {/* Pagination */}
                <Pagination pageInfo={dataSiswa} label="Paginasi rekap siswa" />

                {showPopup && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div
                            className="absolute inset-0 bg-black/50"
                            onClick={closePopup}
                        ></div>
                        <div className="relative bg-surface rounded-3xl shadow-xl w-full max-w-md p-6 border border-teal-100 max-h-[80vh] overflow-y-auto">
                            {loading ? (
                                <p className="text-center text-slate-400 py-8">
                                    Memuat...
                                </p>
                            ) : detailError ? (
                                <div className="text-center py-6 space-y-3">
                                    <p className="text-sm text-danger">{detailError}</p>
                                    <button
                                        onClick={closePopup}
                                        className="border border-slate-200 px-4 py-2 rounded-2xl text-xs"
                                    >
                                        Tutup
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-10 h-10 bg-action rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                                                {selected?.nama_lengkap?.charAt(
                                                    0,
                                                )}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-brand">
                                                    {selected?.nama_lengkap}
                                                </h3>
                                                <p className="text-xs text-slate-500">
                                                    {selected?.nis}
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={closePopup}
                                            aria-label="Tutup detail rekap"
                                            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                        >
                                            <X className="size-4" aria-hidden="true" />
                                        </button>
                                    </div>
                                    <div className="space-y-2">
                                        {(!detail || detail.length === 0) && (
                                            <p className="text-center text-xs text-slate-400 py-4">
                                                Belum ada tagihan untuk siswa ini.
                                            </p>
                                        )}
                                        {detail?.map((d) => (
                                            <div
                                                key={d.jenis}
                                                className="bg-slate-50 rounded-2xl p-3"
                                            >
                                                <div className="flex justify-between text-sm font-medium mb-1">
                                                    <span>{d.jenis}</span>
                                                    <span
                                                        className={
                                                            d.total_belum === 0
                                                                ? "text-success"
                                                                : "text-danger"
                                                        }
                                                    >
                                                        {d.total_belum === 0
                                                            ? "Lunas"
                                                            : `${d.total_belum} Belum`}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-slate-500 space-y-0.5">
                                                    <InfoRow
                                                        label="Total"
                                                        value={formatRupiah(d.total_nominal)}
                                                    />
                                                    <InfoRow
                                                        label="Lunas"
                                                        value={formatRupiah(d.nominal_lunas)}
                                                    />
                                                    <InfoRow
                                                        label="Belum"
                                                        value={formatRupiah(d.nominal_belum)}
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

