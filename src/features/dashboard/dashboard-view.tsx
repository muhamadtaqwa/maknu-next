"use client";

import type { DashboardProps, AuthUser } from "@/lib/screen-data";
import { useState, useEffect } from "react";
import {
    BarChart,
    Bar,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";

export default function DashboardView({
    user,
    stats,
    aktivitas,
    presensiSiswa,
    presensiGuruBulanan,
    grafikPresensi,
    grafikPresensiSiswaUser,
    grafikSiswaAdmin,
    grafikGuruAdmin,
}: DashboardProps & { user: AuthUser }) {
    const nama =
        user.role === "admin"
            ? "Admin Sekolah"
            : user.siswa?.nama_lengkap || user.guru?.nama_lengkap || "Pengguna";
    const formatStatus = (status?: string | null) =>
        status ? status.charAt(0).toUpperCase() + status.slice(1) : "-";

    return (
        <>
            <div className="space-y-4">
                {/* Header */}
                <div className="rounded-2xl bg-gradient-to-r from-action to-action-end px-4 py-2 text-white shadow-lg">
                    <h1 className="text-lg font-bold">
                        Assalamu&apos;alaikum, {nama}
                    </h1>
                    <p className="text-xs text-white/70 mt-0.5">
                        Selamat datang di MAK NU 01 Kota Semarang
                    </p>
                    <p className="text-xs text-white/50 mt-0.5 capitalize">
                        {user.role}
                    </p>
                    <LiveClock />
                </div>

                {/* ========== ADMIN ========== */}
                {user.role === "admin" && (
                    <>
                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Total Siswa
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-brand">
                                    {stats?.totalSiswa || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Total Guru
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-brand">
                                    {stats?.totalGuru || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Siswa Putra
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-brand">
                                    {stats?.siswaPutra || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Siswa Putri
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-brand">
                                    {stats?.siswaPutri || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Belum Bayar
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-emphasis">
                                    {stats?.totalBelumBayar || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Sudah Bayar
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-success">
                                    {stats?.totalSudahBayar || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    User Aktif
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-indigo-500">
                                    {stats?.userAktif || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Total User
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-purple-500">
                                    {stats?.totalUser || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Kunjungan Hari Ini
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-warning">
                                    {stats?.kunjunganHariIni || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Total Kunjungan
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-pink-500">
                                    {stats?.totalKunjungan || 0}
                                </p>
                            </div>
                        </div>

                        {/* Grafik Kehadiran - Desktop sejajar */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Grafik Siswa - Bar Chart */}
                            <div className="rounded-2xl border border-teal-100 bg-surface px-4 py-2 shadow-sm">
                                <h2 className="text-sm font-bold text-slate-700 mb-2">
                                    Kehadiran Siswa Minggu Ini
                                </h2>
                                <ResponsiveContainer width="100%" height={200}>
                                    <BarChart data={grafikSiswaAdmin}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="var(--app-chart-grid)"
                                        />
                                        <XAxis
                                            dataKey="hari"
                                            tick={{ fontSize: 11, fill: "var(--app-chart-text)" }}
                                        />
                                        <Tooltip />
                                        <Legend
                                            iconSize={10}
                                            wrapperStyle={{ fontSize: "12px", paddingTop: "6px" }}
                                        />
                                        <Bar
                                            dataKey="hadir"
                                            name="Hadir"
                                            fill="#10b981"
                                            radius={[4, 4, 0, 0]}
                                        />
                                        <Bar
                                            dataKey="tidak"
                                            name="Tidak Hadir"
                                            fill="#ef4444"
                                            radius={[4, 4, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Grafik Guru - Area Chart Model Saham */}
                            <div className="rounded-2xl border border-teal-100 bg-surface px-4 py-2 shadow-sm">
                                <h2 className="text-sm font-bold text-slate-700 mb-2">
                                    Kehadiran Guru Minggu Ini
                                </h2>
                                <ResponsiveContainer width="100%" height={200}>
                                    <AreaChart
                                        data={grafikGuruAdmin}
                                        margin={{
                                            top: 15,
                                            right: 10,
                                            left: 10,
                                            bottom: 0,
                                        }}
                                    >
                                        <defs>
                                            <linearGradient
                                                id="gradientHadir"
                                                x1="0"
                                                y1="0"
                                                x2="0"
                                                y2="1"
                                            >
                                                <stop
                                                    offset="0%"
                                                    stopColor="#009788"
                                                    stopOpacity={0.35}
                                                />
                                                <stop
                                                    offset="95%"
                                                    stopColor="#009788"
                                                    stopOpacity={0.02}
                                                />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="var(--app-chart-grid)"
                                            vertical={false}
                                        />
                                        <XAxis
                                            dataKey="hari"
                                            tick={{ fontSize: 10, fill: "var(--app-chart-text)" }}
                                            tickFormatter={(hari) =>
                                                hari.slice(0, 3)
                                            }
                                        />
                                        <YAxis
                                            tick={{ fill: "var(--app-chart-text)" }}
                                            domain={[
                                                0,
                                                (dataMax) =>
                                                    Math.max(
                                                        dataMax + 2,
                                                        (stats?.totalGuru ||
                                                            12) + 1,
                                                    ),
                                            ]}
                                            hide
                                        />
                                        <Tooltip />
                                        <Legend
                                            iconSize={10}
                                            wrapperStyle={{ fontSize: "12px", paddingTop: "6px" }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="hadir"
                                            name="Hadir"
                                            stroke="#009788"
                                            strokeWidth={3}
                                            dot={{
                                                r: 3,
                                                fill: "#009788",
                                                stroke: "#ffffff",
                                                strokeWidth: 2,
                                            }}
                                            activeDot={{
                                                r: 5,
                                                fill: "#009788",
                                                stroke: "#ffffff",
                                                strokeWidth: 2,
                                            }}
                                            fill="url(#gradientHadir)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-teal-100 bg-surface px-4 py-2 shadow-sm">
                            <h2 className="text-sm font-bold text-slate-700 mb-2">
                                Aktivitas Terbaru
                            </h2>
                            <div className="space-y-2">
                                {(!aktivitas || aktivitas.length === 0) && (
                                    <p className="text-xs text-slate-400">
                                        Belum ada aktivitas
                                    </p>
                                )}
                                {aktivitas &&
                                    aktivitas.map((item, i) => (
                                        <div
                                            key={i}
                                            className="flex items-center justify-between text-xs text-slate-600"
                                        >
                                            <div className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-action shrink-0"></div>
                                                {item.teks}
                                            </div>
                                            <span className="text-slate-400 text-xs shrink-0 ml-2">
                                                {item.waktu}
                                            </span>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    </>
                )}

                {/* ========== GURU ========== */}
                {user.role === "guru" && (
                    <>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Username
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-brand">
                                    {user.username}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Status
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-success">
                                    {formatStatus(user.guru?.status)}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Total Siswa
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-brand">
                                    {stats?.totalSiswa || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Total Guru
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-brand">
                                    {stats?.totalGuru || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Siswa Putra
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-brand">
                                    {stats?.siswaPutra || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Siswa Putri
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-brand">
                                    {stats?.siswaPutri || 0}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-teal-100 bg-surface px-4 py-2 shadow-sm">
                            <h2 className="text-sm font-bold text-slate-700 mb-2">
                                Presensi Siswa Minggu Ini
                            </h2>
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={grafikPresensi}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="var(--app-chart-grid)"
                                    />
                                    <XAxis
                                        dataKey="hari"
                                        tick={{ fontSize: 11, fill: "var(--app-chart-text)" }}
                                    />
                                    <Tooltip />
                                    <Legend
                                        iconSize={10}
                                        wrapperStyle={{ fontSize: "12px", paddingTop: "6px" }}
                                    />
                                    <Bar
                                        dataKey="hadir"
                                        name="Hadir"
                                        fill="#10b981"
                                        radius={[4, 4, 0, 0]}
                                    />
                                    <Bar
                                        dataKey="tidak"
                                        name="Tidak Hadir"
                                        fill="#ef4444"
                                        radius={[4, 4, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="rounded-2xl border border-teal-100 bg-surface px-4 py-2 shadow-sm">
                            <h2 className="text-sm font-bold text-slate-700 mb-3">
                                Presensi Bulan Ini
                            </h2>
                            <CalendarPresensi
                                data={presensiGuruBulanan || []}
                            />
                        </div>
                    </>
                )}

                {/* ========== SISWA ========== */}
                {user.role === "siswa" && (
                    <>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    NIS
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-brand">
                                    {user.siswa?.nis}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-100 bg-surface px-3 py-1.5 shadow-sm">
                                <p className="text-xs text-slate-400">
                                    Status
                                </p>
                                <p className="mt-0.5 text-lg font-bold text-success">
                                    {formatStatus(user.siswa?.status)}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-teal-100 bg-surface px-4 py-2 shadow-sm">
                            <h2 className="text-sm font-bold text-slate-700 mb-3">
                                Presensi Bulan Ini
                            </h2>
                            <CalendarPresensi data={presensiSiswa || []} />
                        </div>

                        <div className="rounded-2xl border border-teal-100 bg-surface px-4 py-2 shadow-sm">
                            <h2 className="text-sm font-bold text-slate-700 mb-2">
                                Presensi Minggu Ini
                            </h2>
                            <ResponsiveContainer width="100%" height={200}>
                                <BarChart data={grafikPresensiSiswaUser}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="var(--app-chart-grid)"
                                    />
                                    <XAxis
                                        dataKey="hari"
                                        tick={{ fontSize: 11, fill: "var(--app-chart-text)" }}
                                    />
                                    <Tooltip />
                                    <Legend
                                        iconSize={10}
                                        wrapperStyle={{ fontSize: "12px", paddingTop: "6px" }}
                                    />
                                    <Bar
                                        dataKey="hadir"
                                        name="Hadir"
                                        fill="#10b981"
                                        radius={[4, 4, 0, 0]}
                                    />
                                    <Bar
                                        dataKey="tidak"
                                        name="Tidak Hadir"
                                        fill="#ef4444"
                                        radius={[4, 4, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}

function LiveClock() {
    const [time, setTime] = useState<Date | null>(null);
    const [hijri, setHijri] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        const timer = setInterval(() => setTime(new Date()), 1000);
        const frame = requestAnimationFrame(() => {
            const now = new Date();
            setTime(now);
            const today = `${String(now.getDate()).padStart(2, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${now.getFullYear()}`;
            const cacheKey = "maknu_hijri";
            try {
                const cached = JSON.parse(localStorage.getItem(cacheKey) || "null") as { date?: string; value?: string } | null;
                if (cached?.date === today && cached.value) {
                    setHijri(cached.value);
                    return;
                }
            } catch {
                // ignore storage errors
            }

            fetch(`https://api.aladhan.com/v1/gToH?date=${today}`, { signal: controller.signal })
                .then((res) => (res.ok ? res.json() : null))
                .then((data) => {
                    const h = data?.data?.hijri;
                    if (h) {
                        const value = `${h.day} ${h.month.en} ${h.year}`;
                        setHijri(value);
                        try {
                            localStorage.setItem(cacheKey, JSON.stringify({ date: today, value }));
                        } catch {
                            // ignore storage errors
                        }
                    }
                })
                .catch(() => {});

        });

        return () => {
            cancelAnimationFrame(frame);
            clearInterval(timer);
            controller.abort();
        };
    }, []);

    return (
        <div className="mt-2 pt-2 border-t border-white/20 space-y-0.5 min-h-[3rem]">
            {time && (
                <>
                    <p className="text-xs text-white/80">
                        {time.toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                        })}{" "}
                        WIB
                    </p>
                    <p className="text-xs text-white/80">
                        {time.toLocaleDateString("id-ID", {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                        })}
                    </p>
                </>
            )}
            {hijri && <p className="text-xs text-white/80">{hijri} H</p>}
        </div>
    );
}

function CalendarPresensi({ data }: { data: string[] }) {
    const [today, setToday] = useState<Date | null>(null);
    useEffect(() => {
        const frame = requestAnimationFrame(() => setToday(new Date()));
        return () => cancelAnimationFrame(frame);
    }, []);
    if (!today) return <div className="h-44" />;
    const tahun = today.getFullYear();
    const bulan = today.getMonth();

    const firstDay = new Date(tahun, bulan, 1);
    const lastDay = new Date(tahun, bulan + 1, 0);
    const totalDays = lastDay.getDate();
    const startOffset = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startOffset; i++) {
        days.push(null);
    }
    for (let d = 1; d <= totalDays; d++) {
        days.push(d);
    }

    const namaBulan = new Date(tahun, bulan).toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric",
    });
    const namaHari = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

    return (
        <div>
            <p className="text-xs font-semibold text-slate-600 mb-2">
                {namaBulan}
            </p>
            <div className="grid grid-cols-7 gap-1 mb-1">
                {namaHari.map((h) => (
                    <div
                        key={h}
                        className="text-center text-[11px] text-slate-400 font-medium"
                    >
                        {h}
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {days.map((day, i) => {
                    if (!day) return <div key={i}></div>;
                    const tglStr = `${tahun}-${String(bulan + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                    const hadir = data.includes(tglStr);
                    const isFuture = day > today.getDate();
                    return (
                        <div
                            key={i}
                            className={`h-9 rounded-lg flex items-center justify-center text-xs font-medium ${hadir ? "bg-emerald-500 text-white" : isFuture ? "bg-surface text-slate-300" : "bg-slate-100 text-slate-400"}`}
                        >
                            {day}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

