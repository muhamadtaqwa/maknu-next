"use client";

import type { ChangeEvent } from "react";
import type { StudentAttendanceProps } from "@/lib/screen-data";
import { useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { errorMessage, useActionClient } from "@/lib/action-client";
import toast from "react-hot-toast";

export default function StudentAttendanceView({
    tanggal,
    mode,
    hadir,
    tidakHadir,
    rekap,
    bulan,
    tahun,
    isAdmin,
    currentYear,
}: StudentAttendanceProps & { isAdmin: boolean; currentYear: number }) {
    const { navigate, remove } = useActionClient();
    const [selectedDate, setSelectedDate] = useState(tanggal);
    const [activeMode, setActiveMode] = useState(mode || "harian");
    const [activeTab, setActiveTab] = useState("hadir");
    const [cancelId, setCancelId] = useState<string | null>(null);
    const [cancelling, setCancelling] = useState(false);

    const [serverDate, setServerDate] = useState(tanggal);
    const [serverMode, setServerMode] = useState(mode);
    if (serverDate !== tanggal) {
        setServerDate(tanggal);
        setSelectedDate(tanggal);
    }
    if (serverMode !== mode) {
        setServerMode(mode);
        setActiveMode(mode || "harian");
    }

    const handleDateChange = (e: ChangeEvent<HTMLInputElement>) => {
        setSelectedDate(e.target.value);
        navigate(
            "/presensi-siswa",
            { tanggal: e.target.value, mode: activeMode },
        );
    };

    const handleModeChange = (m: string) => {
        setActiveMode(m);
        navigate(
            "/presensi-siswa",
            { mode: m, tanggal: selectedDate, bulan, tahun },
        );
    };

    const handleBulanChange = (e: ChangeEvent<HTMLSelectElement>) => {
        navigate(
            "/presensi-siswa",
            { mode: "bulanan", bulan: e.target.value, tahun },
        );
    };

    const handleTahunChange = (e: ChangeEvent<HTMLSelectElement>) => {
        navigate(
            "/presensi-siswa",
            { mode: "bulanan", bulan, tahun: e.target.value },
        );
    };

    const handleBatalkan = () => {
        if (!cancelId) return;
        setCancelling(true);
        remove(`/presensi-siswa/${cancelId}`, {
            onSuccess: () => toast.success("Presensi dibatalkan."),
            onError: (errs) => toast.error(errorMessage(errs, "Gagal membatalkan.")),
            onFinish: () => {
                setCancelling(false);
                setCancelId(null);
            },
        });
    };

    const formatJam = (jam: string | null) => jam?.slice(0, 5);

    const formatTgl = (tgl: string | null | undefined) =>
        new Date(tgl + "T12:00:00").toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
        });

    return (
        <>
            <div>
                <h2 className="text-lg font-bold text-slate-800 mb-4">
                    Presensi Siswa
                </h2>

                {/* Tab Mode */}
                <div className="grid grid-cols-3 gap-2 mb-3">
                    {["harian", "mingguan", "bulanan"].map((m) => (
                        <button
                            key={m}
                            onClick={() => handleModeChange(m)}
                            className={`py-2 rounded-full text-xs font-semibold transition ${activeMode === m ? "bg-gradient-to-r from-action to-action-end text-white shadow-lg" : "bg-surface text-slate-500"}`}
                        >
                            {m.charAt(0).toUpperCase() + m.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Tanggal - hanya harian */}
                {activeMode === "harian" && (
                    <div className="mb-3">
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={handleDateChange}
                            className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                        />
                    </div>
                )}

                {/* HARIAN */}
                {activeMode === "harian" && (
                    <>
                        {/* Sub Tab Hadir / Tidak */}
                        <div className="grid grid-cols-2 gap-2 mb-3">
                            <button
                                onClick={() => setActiveTab("hadir")}
                                className={`py-2 rounded-full text-xs font-semibold transition ${activeTab === "hadir" ? "bg-emerald-500 text-white" : "bg-surface text-slate-500"}`}
                            >
                                Hadir ({hadir.length})
                            </button>
                            <button
                                onClick={() => setActiveTab("tidak")}
                                className={`py-2 rounded-full text-xs font-semibold transition ${activeTab === "tidak" ? "bg-red-500 text-white" : "bg-surface text-slate-500"}`}
                            >
                                Tidak Hadir ({tidakHadir.length})
                            </button>
                        </div>

                        <p className="text-sm text-slate-500 mb-3">
                            {formatTgl(selectedDate)}
                        </p>

                        {activeTab === "hadir" && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {hadir.length === 0 && (
                                    <p className="text-center text-slate-400 py-10">
                                        Belum ada siswa hadir
                                    </p>
                                )}
                                {hadir.map((p) => (
                                    <div
                                        key={p.id}
                                        className="rounded-2xl border border-teal-100 bg-surface px-4 py-1.5 shadow-sm"
                                    >
                                        <div className="flex items-center justify-between mb-2 gap-2">
                                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                                <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                                                    {p.nama?.charAt(0)}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-semibold text-sm text-slate-800 truncate" title={p.nama}>
                                                        {p.nama}
                                                    </p>
                                                    <p className="text-xs text-slate-400 truncate">
                                                        {p.nis}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 shrink-0">
                                                {p.status === "terlambat" && (
                                                    <span className="text-xs bg-red-50 text-danger px-2 py-0.5 rounded-full shrink-0">
                                                        Terlambat
                                                    </span>
                                                )}
                                                {isAdmin && (
                                                    <button
                                                        onClick={() => setCancelId(p.id)}
                                                        className="text-xs bg-red-50 text-danger hover:bg-red-500 hover:text-white border border-red-200 px-3 py-1 rounded-full font-semibold transition-all shrink-0"
                                                    >
                                                        Batal
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <div className="flex justify-between items-center">
                                                <span className="text-xs text-slate-500">
                                                    Jam Masuk
                                                </span>
                                                <span className="text-sm font-medium text-slate-700">
                                                    {formatJam(p.jam_masuk)}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-xs text-slate-500">
                                                    Jarak
                                                </span>
                                                <span className="text-sm font-medium text-slate-700">
                                                    {p.jarak != null && p.jarak !== ""
                                                        ? `${p.jarak} meter`
                                                        : "-"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {activeTab === "tidak" && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {tidakHadir.length === 0 && (
                                    <p className="text-center text-slate-400 py-10">
                                        Semua siswa hadir
                                    </p>
                                )}
                                {tidakHadir.map((p) => (
                                    <div
                                        key={p.nis}
                                        className="rounded-2xl border border-teal-100 bg-surface px-4 py-1.5 shadow-sm"
                                    >
                                        <div className="flex items-center gap-2 min-w-0">
                                            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                                                {p.nama?.charAt(0)}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="font-semibold text-sm text-slate-800 truncate" title={p.nama}>
                                                    {p.nama}
                                                </p>
                                                <p className="text-xs text-slate-400 truncate">
                                                    {p.nis}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* MINGGUAN */}
                {activeMode === "mingguan" && (
                    <>
                        <p className="text-sm text-slate-500 mb-3">
                            Minggu dari {formatTgl(selectedDate)}
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {rekap.length === 0 && (
                            <p className="text-center text-slate-400 py-10 md:col-span-2">
                                Belum ada data
                            </p>
                        )}
                        {rekap.map((r) => (
                            <div
                                key={r.nis}
                                className="rounded-2xl border border-teal-100 bg-surface px-4 py-1.5 shadow-sm"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0 flex-1">
                                        <div className="w-8 h-8 bg-action rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                                            {r.nama?.charAt(0)}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold text-sm text-slate-800 truncate" title={r.nama}>
                                                {r.nama}
                                            </p>
                                            <p className="text-xs text-slate-400 truncate">
                                                {r.nis}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3 text-center shrink-0">
                                        <div>
                                            <p className="text-sm font-bold text-success">
                                                {r.total_hadir}
                                            </p>
                                            <p className="text-xs text-slate-400">
                                                Hadir
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-danger">
                                                {r.total_tidak}
                                            </p>
                                            <p className="text-xs text-slate-400">
                                                Tidak
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-warning">
                                                {r.total_terlambat || 0}
                                            </p>
                                            <p className="text-xs text-slate-400">
                                                Terlambat
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                        </div>
                    </>
                )}

                {/* BULANAN */}
                {activeMode === "bulanan" && (
                    <>
                        <div className="grid grid-cols-2 gap-2 mb-4">
                            <select
                                value={bulan}
                                onChange={handleBulanChange}
                                className="border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                            >
                                {Array.from(
                                    { length: 12 },
                                    (_, i) => i + 1,
                                ).map((b) => (
                                    <option key={b} value={b}>
                                        {new Date(
                                            2024,
                                            b - 1,
                                        ).toLocaleDateString("id-ID", {
                                            month: "long",
                                        })}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={tahun}
                                onChange={handleTahunChange}
                                className="border border-slate-200 rounded-2xl px-4 py-2.5 text-base sm:text-sm bg-surface outline-none transition focus:border-action focus:ring-2 focus:ring-teal-100"
                            >
                                {Array.from(
                                    { length: 5 },
                                    (_, i) => currentYear - i,
                                ).map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {rekap.length === 0 && (
                                <p className="text-center text-slate-400 py-10">
                                    Belum ada data
                                </p>
                            )}
                            {rekap.map((r) => (
                                <div
                                    key={r.nis}
                                    className="rounded-2xl border border-teal-100 bg-surface px-4 py-1.5 shadow-sm"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 min-w-0 flex-1">
                                            <div className="w-8 h-8 bg-action rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                                                {r.nama?.charAt(0)}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="font-semibold text-sm text-slate-800 truncate" title={r.nama}>
                                                    {r.nama}
                                                </p>
                                                <p className="text-xs text-slate-400 truncate">
                                                    {r.nis}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex gap-3 text-center shrink-0">
                                            <div>
                                                <p className="text-sm font-bold text-success">
                                                    {r.total_hadir}
                                                </p>
                                                <p className="text-xs text-slate-400">
                                                    Hadir
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-danger">
                                                    {r.total_tidak}
                                                </p>
                                                <p className="text-xs text-slate-400">
                                                    Tidak
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-warning">
                                                    {r.total_terlambat || 0}
                                                </p>
                                                <p className="text-xs text-slate-400">
                                                    Terlambat
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
                <ConfirmDialog
                    open={!!cancelId}
                    title="Batalkan Presensi?"
                    description="Catatan presensi siswa ini akan dihapus."
                    confirmLabel="Ya, Batalkan"
                    loading={cancelling}
                    onConfirm={handleBatalkan}
                    onClose={() => setCancelId(null)}
                />
            </div>
        </>
    );
}

