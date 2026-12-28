"use client";

import type { QrProps, AuthUser } from "@/lib/screen-data";
import { useState, useEffect, useEffectEvent, useRef } from "react";
import type { Html5Qrcode } from "html5-qrcode";
import { QRCodeSVG } from "qrcode.react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { errorMessage, useActionClient } from "@/lib/action-client";
import toast from "react-hot-toast";

export default function QrView({ user, presensiHariIni }: QrProps & { user: AuthUser }) {
    const { post, remove } = useActionClient();
    const [scanning, setScanning] = useState(false);
    const [sending, setSending] = useState(false);
    const [activeTab, setActiveTab] = useState("guru");
    const [cancelAction, setCancelAction] = useState<"masuk" | "pulang" | "siswa" | null>(null);
    const [cancelling, setCancelling] = useState(false);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const mountedRef = useRef(true);
    const qrRef = useRef<HTMLDivElement>(null);

    const isAdmin = user.role === "admin";
    const isGuru = user.role === "guru";
    const isSiswa = user.role === "siswa";
    const guruId = user.guru?.id;
    const nisSiswa = user.siswa?.nis;

    useEffect(() => {
        mountedRef.current = true;
        return () => {
            mountedRef.current = false;
            const scanner = scannerRef.current;
            scannerRef.current = null;
            if (scanner) {
                scanner.stop().then(() => scanner.clear()).catch(() => {});
            }
        };
    }, []);

    const playBeep = () => {
        try {
            const Audio = window.AudioContext ||
                (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
            if (!Audio) return;
            const ctx = new Audio();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = 1200;
            gain.gain.value = 0.1;
            osc.start();
            setTimeout(() => {
                osc.stop();
                ctx.close();
            }, 300);
        } catch {
            // Audio API tidak tersedia di beberapa browser
        }
    };

    const kirimPresensi = (kode: string) => {
        // Validasi awal kode QR (validasi akhir dilakukan di server)
        if (isGuru && kode !== "ruang-guru") {
            toast.error("QR tidak valid. Scan QR di ruang guru.");
            return;
        }

        if (isSiswa && kode !== "kelas") {
            toast.error("QR tidak valid. Scan QR di kelas.");
            return;
        }

        if (isGuru && !guruId) {
            toast.error("Data guru tidak ditemukan.");
            return;
        }

        if (isSiswa && !nisSiswa) {
            toast.error("Data siswa tidak ditemukan.");
            return;
        }

        setSending(true);

        if (isGuru) {
            post(
                "/presensi-guru",
                { guru_id: guruId, qr_code: kode },
                {
                    onSuccess: () => {
                        playBeep();
                        toast.success("Presensi berhasil.");
                    },
                    onError: (errors) => {
                        toast.error(errorMessage(errors, "Presensi gagal."));
                    },
                    onFinish: () => setSending(false),
                },
            );
        } else if (isSiswa) {
            post(
                "/presensi-siswa",
                {
                    nis: nisSiswa,
                    qr_code: kode,
                },
                {
                    onSuccess: () => {
                        playBeep();
                        toast.success("Presensi berhasil.");
                    },
                    onError: (errors) => {
                        toast.error(errorMessage(errors, "Presensi gagal."));
                    },
                    onFinish: () => setSending(false),
                },
            );
        }
    };

    const startScan = async () => {
        if (scannerRef.current) return;
        setScanning(true);
        try {
            const { Html5Qrcode } = await import("html5-qrcode");
            if (!mountedRef.current || scannerRef.current) return;
            const scanner = new Html5Qrcode("reader");
            scannerRef.current = scanner;
            await scanner.start(
                { facingMode: "environment" },
                { fps: 10, qrbox: 250 },
                (decodedText) => {
                    if (scannerRef.current !== scanner) return;
                    scannerRef.current = null;
                    scanner.stop().then(() => scanner.clear()).catch(() => {});
                    setScanning(false);
                    kirimPresensi(decodedText);
                },
                () => {},
            );
            if (!mountedRef.current || scannerRef.current !== scanner) {
                scanner.stop().then(() => scanner.clear()).catch(() => {});
            }
        } catch (err) {
            console.error(err);
            scannerRef.current = null;
            if (mountedRef.current) setScanning(false);
        }
    };

    const startInitialScan = useEffectEvent(() => {
        if ((!isAdmin && !presensiHariIni) || (isGuru && presensiHariIni && !presensiHariIni.jam_pulang)) {
            void startScan();
        }
    });

    useEffect(() => {
        const frame = requestAnimationFrame(() => startInitialScan());
        return () => cancelAnimationFrame(frame);
    }, []);

    const stopScan = async () => {
        const scanner = scannerRef.current;
        scannerRef.current = null;
        if (scanner) {
            try {
                await scanner.stop();
                scanner.clear();
            } catch {
                // Kamera sudah berhenti
            }
        }
        setScanning(false);
    };

    const handleBatalkanMasuk = () => setCancelAction("masuk");
    const handleBatalkanPulang = () => setCancelAction("pulang");
    const handleBatalkanSiswa = () => setCancelAction("siswa");

    const confirmCancel = () => {
        if (!presensiHariIni || !cancelAction) return;
        const path =
            cancelAction === "masuk"
                ? `/presensi-guru/${presensiHariIni.id}/batalkan-masuk`
                : cancelAction === "pulang"
                  ? `/presensi-guru/${presensiHariIni.id}/batalkan-pulang`
                  : `/presensi-siswa/${presensiHariIni.id}`;
        const successMsg =
            cancelAction === "masuk"
                ? "Jam masuk dibatalkan."
                : cancelAction === "pulang"
                  ? "Jam pulang dibatalkan."
                  : "Presensi dibatalkan.";
        setCancelling(true);
        remove(path, {
            onSuccess: () => toast.success(successMsg),
            onError: (errors) => toast.error(errorMessage(errors, "Gagal membatalkan.")),
            onFinish: () => {
                setCancelling(false);
                setCancelAction(null);
            },
        });
    };

    const downloadQRCode = (nama: string) => {
        const svg = qrRef.current?.querySelector("svg");
        if (!svg) {
            toast.error("QR Code tidak ditemukan.");
            return;
        }

        try {
            const cloneSvg = svg.cloneNode(true);
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Kanvas tidak tersedia.");

            const size = 180 * 2;
            canvas.width = size;
            canvas.height = size;

            const svgData = new XMLSerializer().serializeToString(cloneSvg);
            const svgBlob = new Blob([svgData], {
                type: "image/svg+xml;charset=utf-8",
            });
            const url = URL.createObjectURL(svgBlob);

            const img = new Image();
            img.onload = () => {
                ctx.fillStyle = "#FFFFFF";
                ctx.fillRect(0, 0, size, size);
                ctx.drawImage(img, 0, 0, size, size);

                const link = document.createElement("a");
                link.download = `QR-${nama}.png`;
                link.href = canvas.toDataURL("image/png");
                link.click();

                URL.revokeObjectURL(url);
                toast.success("QR Code berhasil diunduh.");
            };

            img.onerror = () => {
                URL.revokeObjectURL(url);
                toast.error("Gagal membuat QR Code.");
            };

            img.src = url;
        } catch (error) {
            console.error("Error downloading QR:", error);
            toast.error("Gagal mengunduh QR Code.");
        }
    };

    const tampilkanKamera = () => {
        if (isGuru) {
            return !presensiHariIni || !presensiHariIni.jam_pulang;
        }
        if (isSiswa) {
            return !presensiHariIni;
        }
        return false;
    };

    const getStatusColor = () => {
        if (!presensiHariIni) return "text-danger";
        if (isGuru && !presensiHariIni.jam_pulang) return "text-warning";
        return "text-success";
    };

    const getStatusText = () => {
        if (!presensiHariIni) return "Belum Presensi";
        if (isGuru && !presensiHariIni.jam_pulang)
            return "Sudah Presensi Masuk";
        if (isGuru && presensiHariIni.jam_pulang) return "Presensi Lengkap";
        if (isSiswa) return "Sudah Presensi";
        return "";
    };

    return (
        <>
            <div className="max-w-md mx-auto text-center">
                {isAdmin ? (
                    <>
                        <div className="flex gap-2 mb-4 bg-slate-100 rounded-full p-1">
                            <button
                                onClick={() => setActiveTab("guru")}
                                className={`flex-1 py-2 rounded-full text-xs font-medium transition ${activeTab === "guru" ? "bg-gradient-to-r from-action to-action-end text-white shadow" : "text-slate-500"}`}
                            >
                                QR Guru
                            </button>
                            <button
                                onClick={() => setActiveTab("siswa")}
                                className={`flex-1 py-2 rounded-full text-xs font-medium transition ${activeTab === "siswa" ? "bg-gradient-to-r from-action to-action-end text-white shadow" : "text-slate-500"}`}
                            >
                                QR Siswa
                            </button>
                        </div>

                        {activeTab === "guru" ? (
                            <div className="rounded-2xl border border-teal-100 bg-surface px-6 py-4 shadow-sm">
                                <h3 className="font-semibold text-sm text-slate-700 mb-3">
                                    QR Guru
                                </h3>
                                <div
                                    ref={qrRef}
                                    className="bg-white rounded-2xl p-4 inline-block shadow-lg"
                                >
                                    <QRCodeSVG
                                        value="ruang-guru"
                                        size={180}
                                        level="H"
                                        includeMargin
                                    />
                                </div>
                                <div className="mt-4">
                                    <button
                                        onClick={() => downloadQRCode("Guru")}
                                        className="bg-gradient-to-r from-action to-action-end text-white px-6 py-2.5 rounded-full text-sm font-semibold shadow-lg hover:scale-105 active:scale-95 transition-all"
                                    >
                                        Unduh QR Guru
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-teal-100 bg-surface px-6 py-4 shadow-sm">
                                <h3 className="font-semibold text-sm text-slate-700 mb-3">
                                    QR Siswa
                                </h3>
                                <div
                                    ref={qrRef}
                                    className="bg-white rounded-2xl p-4 inline-block shadow-lg"
                                >
                                    <QRCodeSVG
                                        value="kelas"
                                        size={180}
                                        level="H"
                                        includeMargin
                                    />
                                </div>
                                <div className="mt-4">
                                    <button
                                        onClick={() => downloadQRCode("Siswa")}
                                        className="bg-gradient-to-r from-action to-action-end text-white px-6 py-2.5 rounded-full text-sm font-semibold shadow-lg hover:scale-105 active:scale-95 transition-all"
                                    >
                                        Unduh QR Siswa
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    <>
                        <div className="rounded-2xl border border-teal-100 bg-surface px-6 py-4 shadow-sm mb-4">
                            <h3 className="mb-3 text-left font-semibold text-sm text-slate-700">
                                Status Hari Ini
                            </h3>
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-slate-500">
                                        Status
                                    </span>
                                    <span
                                        className={`text-sm font-semibold ${getStatusColor()}`}
                                    >
                                        {getStatusText()}
                                    </span>
                                </div>
                                {isSiswa && presensiHariIni && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-slate-500">
                                            Keterangan
                                        </span>
                                        <span
                                            className={`text-sm font-medium ${presensiHariIni.status === "terlambat" ? "text-danger" : "text-success"}`}
                                        >
                                            {presensiHariIni.status ===
                                            "terlambat"
                                                ? "Terlambat"
                                                : "Tepat Waktu"}
                                        </span>
                                    </div>
                                )}
                                {isGuru && presensiHariIni && (
                                    <>
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs text-slate-500">
                                                Jam Masuk
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium text-slate-700">
                                                    {presensiHariIni.jam_masuk?.slice(
                                                        0,
                                                        5,
                                                    )}
                                                </span>
                                                {!presensiHariIni.jam_pulang && (
                                                    <button
                                                        onClick={
                                                            handleBatalkanMasuk
                                                        }
                                                        className="text-[10px] bg-red-500 text-white px-3 py-1 rounded-full font-semibold hover:bg-red-600 transition-all"
                                                    >
                                                        Batal
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs text-slate-500">
                                                Jam Pulang
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium text-slate-700">
                                                    {presensiHariIni.jam_pulang?.slice(
                                                        0,
                                                        5,
                                                    ) || "-"}
                                                </span>
                                                {presensiHariIni.jam_pulang && (
                                                    <button
                                                        onClick={
                                                            handleBatalkanPulang
                                                        }
                                                        className="text-[10px] bg-red-500 text-white px-3 py-1 rounded-full font-semibold hover:bg-red-600 transition-all"
                                                    >
                                                        Batal
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}
                                {isSiswa && presensiHariIni && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-xs text-slate-500">
                                            Jam Masuk
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-slate-700">
                                                {presensiHariIni.jam_masuk?.slice(
                                                    0,
                                                    5,
                                                )}
                                            </span>
                                            <button
                                                onClick={handleBatalkanSiswa}
                                                className="text-[10px] bg-red-500 text-white px-3 py-1 rounded-full font-semibold hover:bg-red-600 transition-all"
                                            >
                                                Batal
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {tampilkanKamera() && (
                            <>
                                <div
                                    id="reader"
                                    className="mx-auto rounded-2xl overflow-hidden shadow-2xl mb-4"
                                ></div>
                                {!scanning ? (
                                    <button
                                        onClick={startScan}
                                        disabled={sending}
                                        className="bg-gradient-to-r from-action to-action-end text-white px-8 py-4 rounded-full text-base font-semibold shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                                    >
                                        Aktifkan Kamera
                                    </button>
                                ) : (
                                    <button
                                        onClick={stopScan}
                                        className="bg-red-500 text-white px-8 py-4 rounded-full text-base font-semibold shadow-xl hover:scale-105 active:scale-95 transition-all"
                                    >
                                        Berhenti
                                    </button>
                                )}
                            </>
                        )}
                    </>
                )}
                <ConfirmDialog
                    open={!!cancelAction}
                    title={
                        cancelAction === "masuk"
                            ? "Batalkan Jam Masuk?"
                            : cancelAction === "pulang"
                              ? "Batalkan Jam Pulang?"
                              : "Batalkan Presensi?"
                    }
                    description="Catatan presensi hari ini akan diperbarui."
                    confirmLabel="Ya, Batalkan"
                    loading={cancelling}
                    onConfirm={confirmCancel}
                    onClose={() => setCancelAction(null)}
                />
            </div>
        </>
    );
}


