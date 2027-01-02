"use client";

import Image from "next/image";
import { ThemeToggle } from "@/components/theme-toggle";
import { InstallButton } from "@/components/install-button";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import type { AuthUser } from "@/lib/screen-data";
import { useActionClient } from "@/lib/action-client";
import {
    Home,
    QrCode,
    CalendarDays,
    GraduationCap,
    Users,
    Wallet,
    ChartBar,
    ClipboardList,
    ClipboardCheck,
    User,
    LogOut,
    Menu,
    X,
    PanelLeftClose,
    PanelLeftOpen,
    FileText,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
const mobileHeaderButton = "absolute top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center p-0 text-white transition-colors hover:text-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function AppLayout({ user, children }: { user: AuthUser; children: ReactNode }) {
    const currentPath = usePathname();
    const { post } = useActionClient();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            setSidebarCollapsed(localStorage.getItem("sidebarCollapsed") === "true");
        });
        return () => cancelAnimationFrame(frame);
    }, []);

    const toggleSidebar = () => {
        const newState = !sidebarCollapsed;
        setSidebarCollapsed(newState);
        localStorage.setItem("sidebarCollapsed", String(newState));
    };

    type Item = { label: string; path: string; icon: LucideIcon; roles: string[] };
    type Section = { title: string; items: Item[] };

    const menuSections: Section[] = [
        {
            title: "Utama",
            items: [
                { label: "Dashboard", path: "/", icon: Home, roles: ["admin", "guru", "siswa"] },
                { label: "QR Code", path: "/qr", icon: QrCode, roles: ["admin", "guru", "siswa"] },
                { label: "Timeline", path: "/timeline", icon: CalendarDays, roles: ["admin", "guru", "siswa"] },
                { label: "Presensi Guru", path: "/presensi-guru", icon: ClipboardList, roles: ["admin", "guru"] },
                { label: "Presensi Siswa", path: "/presensi-siswa", icon: ClipboardCheck, roles: ["admin", "guru", "siswa"] },
            ],
        },
        {
            title: "Data",
            items: [
                { label: "Siswa", path: "/siswa", icon: GraduationCap, roles: ["admin"] },
                { label: "Guru", path: "/guru", icon: Users, roles: ["admin"] },
                { label: "Unggah RPP", path: "/rpp", icon: FileText, roles: ["admin", "guru"] },
                { label: "Pembayaran", path: "/pembayaran", icon: Wallet, roles: ["admin"] },
                { label: "Rekap", path: "/rekap", icon: ChartBar, roles: ["admin"] },
            ],
        },
        {
            title: "Akun",
            items: [
                { label: "Profil", path: "/profil", icon: User, roles: ["admin", "guru", "siswa"] },
            ],
        },
    ];

    const visibleSections = menuSections
        .map((section) => ({
            ...section,
            items: section.items.filter((m) => m.roles.includes(user.role)),
        }))
        .filter((section) => section.items.length > 0);

    const bottomNavByRole: Record<typeof user.role, (Omit<Item, "roles"> & { isCenter?: boolean })[]> = {
        admin: [
            { label: "Beranda", path: "/", icon: Home },
            { label: "Bayar", path: "/pembayaran", icon: Wallet },
            { label: "QR", path: "/qr", icon: QrCode, isCenter: true },
            { label: "Rekap", path: "/rekap", icon: ChartBar },
            { label: "Presensi", path: "/presensi-guru", icon: ClipboardList },
        ],
        guru: [
            { label: "Beranda", path: "/", icon: Home },
            { label: "Timeline", path: "/timeline", icon: CalendarDays },
            { label: "QR", path: "/qr", icon: QrCode, isCenter: true },
            { label: "Presensi", path: "/presensi-guru", icon: ClipboardList },
            { label: "Profil", path: "/profil", icon: User },
        ],
        siswa: [
            { label: "Beranda", path: "/", icon: Home },
            { label: "Timeline", path: "/timeline", icon: CalendarDays },
            { label: "QR", path: "/qr", icon: QrCode, isCenter: true },
            {
                label: "Presensi",
                path: "/presensi-siswa",
                icon: ClipboardCheck,
            },
            { label: "Profil", path: "/profil", icon: User },
        ],
    };

    const bottomNav = bottomNavByRole[user.role] || [];
    const handleLogout = () => {
        post("/logout");
    };
    const isActive = (path: string) =>
        path === "/"
            ? currentPath === "/"
            : currentPath === path || currentPath.startsWith(`${path}/`);
    const activeClass = "bg-action/10 text-brand font-semibold";
    const inactiveClass = "text-slate-600 hover:bg-action/5";

    return (
        <div className="min-h-screen bg-canvas">

            {/* Header Mobile */}
            <header className="bg-gradient-to-r from-action to-action-end sticky top-0 z-30 shadow-lg md:hidden">
                <div className="flex flex-col items-center py-2 relative">
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(true)}
                        className={mobileHeaderButton + " left-4"}
                        aria-label="Buka menu"
                    >
                        <Menu className="size-5" aria-hidden="true" />
                    </button>
                    <Image
                        src="/images/icon-192.png"
                        width={192}
                        height={192}
                        alt="Logo"
                        className="h-10 w-auto"
                    />
                    <span className="text-xs font-semibold text-white/90 mt-0.5 tracking-wide">
                        MAK NU 01 Kota Semarang
                    </span>
                    <ThemeToggle className={mobileHeaderButton + " right-4"} />
                </div>
            </header>

            {/* Sidebar Mobile */}
            <div
                className={`fixed inset-0 z-40 md:hidden transition-all duration-300 ${sidebarOpen ? "visible" : "invisible"}`}
            >
                <div
                    className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${sidebarOpen ? "opacity-100" : "opacity-0"}`}
                    onClick={() => setSidebarOpen(false)}
                ></div>
                <div
                    className={`absolute left-0 top-0 bottom-0 w-64 bg-surface shadow-xl rounded-r-2xl transition-transform duration-300 flex flex-col ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
                >
                    <div className="p-4 flex items-center gap-3 shrink-0">
                        <Image
                            src="/images/icon-192.png"
                            width={192}
                            height={192}
                            alt="Logo"
                            className="h-8 w-auto"
                        />
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="ml-auto text-slate-400"
                            aria-label="Tutup menu"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <nav className="p-1.5 flex-1 overflow-y-auto">
                        {visibleSections.map((section, idx) => (
                            <div key={section.title}>
                                <p className={`px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5 ${idx === 0 ? "mt-1" : "mt-1.5"}`}>
                                    {section.title}
                                </p>
                                {section.items.map((m) => (
                                    <Link
                                        key={m.path}
                                        href={m.path}
                                        prefetch={false}
                                        onClick={() => setSidebarOpen(false)}
                                        aria-current={isActive(m.path) ? "page" : undefined}
                                        className={`flex items-center gap-3 px-3 py-1 rounded-xl text-sm ${isActive(m.path) ? activeClass : inactiveClass}`}
                                    >
                                        <m.icon className="w-4 h-4 shrink-0" />
                                        {m.label}
                                    </Link>
                                ))}
                            </div>
                        ))}
                        <InstallButton
                            onAction={() => setSidebarOpen(false)}
                            className="w-full flex items-center gap-3 px-3 py-1 rounded-xl text-sm font-medium text-brand hover:bg-action/5"
                        />
                        <ThemeToggle
                            showLabel
                            iconClassName="size-4"
                            className="w-full min-h-0 min-w-0 justify-start gap-3 px-3 py-1 rounded-xl text-sm font-normal text-slate-600 hover:bg-action/5"
                        />
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-3 py-1 rounded-xl text-sm text-danger font-medium hover:bg-red-50"
                        >
                            <LogOut className="w-4 h-4 shrink-0" />
                            Keluar
                        </button>
                    </nav>
                </div>
            </div>

            {/* Sidebar Desktop */}
            <aside
                className={`hidden md:flex md:flex-col md:fixed md:left-0 md:top-0 md:h-full md:bg-surface md:shadow-xl z-20 transition-all duration-300 rounded-r-3xl ${sidebarCollapsed ? "w-20" : "w-60"}`}
            >
                <div className="relative flex h-16 shrink-0 items-center justify-center px-4">
                    <Image
                        src="/images/icon-192.png"
                        width={192}
                        height={192}
                        alt="Logo"
                        className="h-7 w-auto"
                    />
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        className="absolute -right-3.5 top-1/2 z-30 flex size-7 -translate-y-1/2 items-center justify-center rounded-full border border-teal-100 bg-surface text-slate-400 shadow-sm transition hover:bg-action/10 hover:text-brand"
                        aria-label={sidebarCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
                        title={sidebarCollapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
                    >
                        {sidebarCollapsed ? (
                            <PanelLeftOpen className="size-3.5" aria-hidden="true" />
                        ) : (
                            <PanelLeftClose className="size-3.5" aria-hidden="true" />
                        )}
                    </button>
                </div>
                <nav className="px-2 flex-1 space-y-0 overflow-y-auto">
                    {visibleSections.map((section, idx) => (
                        <div key={section.title}>
                            {!sidebarCollapsed && (
                                <p className={`px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5 ${idx === 0 ? "mt-1" : "mt-1.5"}`}>
                                    {section.title}
                                </p>
                            )}
                            {section.items.map((m) => (
                                <Link
                                    key={m.path}
                                    href={m.path}
                                    prefetch={false}
                                    aria-current={isActive(m.path) ? "page" : undefined}
                                    className={`flex items-center gap-3 px-3 py-1 rounded-xl text-sm cursor-pointer transition-colors ${sidebarCollapsed ? "justify-center" : ""} ${isActive(m.path) ? activeClass : inactiveClass}`}
                                    title={sidebarCollapsed ? m.label : ""}
                                >
                                    <m.icon className="w-4 h-4 shrink-0" />
                                    {!sidebarCollapsed && m.label}
                                </Link>
                            ))}
                        </div>
                    ))}
                    <InstallButton
                        showLabel={!sidebarCollapsed}
                        title={sidebarCollapsed ? "Instal Aplikasi" : ""}
                        className={`w-full flex items-center px-3 py-1 rounded-xl text-sm font-medium text-brand hover:bg-action/5 transition-colors ${sidebarCollapsed ? "justify-center" : "gap-3"}`}
                    />
                    <ThemeToggle
                        showLabel={!sidebarCollapsed}
                        iconClassName="size-4"
                        className={`w-full min-h-0 min-w-0 rounded-xl px-3 py-1 text-sm font-normal text-slate-600 hover:bg-action/5 ${sidebarCollapsed ? "justify-center" : "justify-start gap-3"}`}
                    />
                    <button
                        onClick={handleLogout}
                        className={`w-full text-danger text-sm font-medium hover:bg-red-50 rounded-xl px-3 py-1 ${sidebarCollapsed ? "justify-center flex" : "text-left flex items-center gap-3"}`}
                    >
                        <LogOut className="w-4 h-4 shrink-0" />
                        {!sidebarCollapsed && <span>Keluar</span>}
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <main
                className={`pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-6 transition-all duration-300 ${sidebarCollapsed ? "md:ml-20" : "md:ml-60"}`}
            >
                <div className="p-4 md:p-6">{children}</div>
            </main>

            {/* Bottom Nav Mobile */}
            <nav
                aria-label="Navigasi bawah"
                className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-4 right-4 bg-surface/90 backdrop-blur-xl rounded-full shadow-2xl border border-teal-100 z-30 md:hidden"
            >
                <div className="flex items-end justify-around px-2 py-1.5 relative">
                    {bottomNav.map((b) =>
                        b.isCenter ? (
                            <Link
                                key={b.path}
                                href={b.path}
                                prefetch={false}
                                aria-current={isActive(b.path) ? "page" : undefined}
                                className="flex flex-col items-center -mt-6 relative z-10"
                            >
                                <div
                                    className={`size-14 rounded-full flex items-center justify-center shadow-xl border-4 border-surface bg-gradient-to-r from-action to-action-end transition-transform ${isActive(b.path) ? "scale-105" : ""}`}
                                >
                                    <b.icon className="size-6 text-white" aria-hidden="true" />
                                </div>
                                <span
                                    className={`text-[10px] font-bold mt-0.5 ${isActive(b.path) ? "text-brand" : "text-slate-400"}`}
                                >
                                    {b.label}
                                </span>
                            </Link>
                        ) : (
                            <Link
                                key={b.path}
                                href={b.path}
                                prefetch={false}
                                aria-current={isActive(b.path) ? "page" : undefined}
                                className={`flex flex-col items-center py-1 px-1 min-w-[52px] transition-colors ${isActive(b.path) ? "text-brand" : "text-slate-400 hover:text-brand"}`}
                            >
                                <div
                                    className={`p-1.5 rounded-full transition-colors ${isActive(b.path) ? "bg-action/10" : ""}`}
                                >
                                    <b.icon className="size-5" aria-hidden="true" />
                                </div>
                                <span className="text-[10px] font-bold mt-0.5">
                                    {b.label}
                                </span>
                            </Link>
                        ),
                    )}
                </div>
            </nav>
        </div>
    );
}

