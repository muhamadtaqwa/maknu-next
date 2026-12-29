"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Download, Share, SquarePlus, X } from "lucide-react";
import { useEscapeKey } from "@/lib/use-escape-key";

interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[];
    readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
    prompt(): Promise<void>;
}

type InstallState = {
    promptEvent: BeforeInstallPromptEvent | null;
    isStandalone: boolean;
    isIOS: boolean;
    initialized: boolean;
};

let state: InstallState = {
    promptEvent: null,
    isStandalone: false,
    isIOS: false,
    initialized: false,
};

const listeners = new Set<() => void>();
let globalListenersAttached = false;

function emit() {
    for (const listener of listeners) listener();
}

function detectStandalone(): boolean {
    if (typeof window === "undefined") return false;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return (
        window.matchMedia("(display-mode: standalone)").matches ||
        nav.standalone === true
    );
}

function detectIOS(): boolean {
    if (typeof window === "undefined") return false;
    const ua = window.navigator.userAgent;
    const isAppleMobile = /iPhone|iPad|iPod/i.test(ua);
    const isIPadOS =
        /Macintosh/i.test(ua) &&
        typeof window.navigator.maxTouchPoints === "number" &&
        window.navigator.maxTouchPoints > 1;
    return isAppleMobile || isIPadOS;
}

function initGlobalListeners() {
    if (typeof window === "undefined" || globalListenersAttached) return;
    globalListenersAttached = true;

    state = {
        ...state,
        isStandalone: detectStandalone(),
        isIOS: detectIOS(),
        initialized: true,
    };

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const onDisplayModeChange = (e: MediaQueryListEvent) => {
        state = { ...state, isStandalone: e.matches || detectStandalone() };
        emit();
    };
    mediaQuery.addEventListener("change", onDisplayModeChange);

    window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        state = {
            ...state,
            promptEvent: e as BeforeInstallPromptEvent,
            isStandalone: false,
        };
        emit();
    });

    window.addEventListener("appinstalled", () => {
        state = { ...state, promptEvent: null, isStandalone: true };
        emit();
    });

    emit();
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    initGlobalListeners();
    return () => {
        listeners.delete(listener);
    };
}

function getSnapshot(): InstallState {
    return state;
}

const serverSnapshot: InstallState = {
    promptEvent: null,
    isStandalone: false,
    isIOS: false,
    initialized: false,
};

function getServerSnapshot(): InstallState {
    return serverSnapshot;
}

type InstallButtonProps = {
    label?: string;
    showLabel?: boolean;
    className?: string;
    iconClassName?: string;
    title?: string;
    onAction?: () => void;
};

export function InstallButton({
    label = "Instal Aplikasi",
    showLabel = true,
    className = "",
    iconClassName = "size-4 shrink-0",
    title,
    onAction,
}: InstallButtonProps) {
    const install = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    const [showIOSGuide, setShowIOSGuide] = useState(false);

    useEscapeKey(showIOSGuide, () => setShowIOSGuide(false));

    useEffect(() => {
        initGlobalListeners();
    }, []);

    if (!install.initialized || install.isStandalone) return null;

    const canPrompt = install.promptEvent !== null;
    if (!canPrompt && !install.isIOS) return null;

    const handleClick = async () => {
        onAction?.();
        if (install.promptEvent) {
            const event = install.promptEvent;
            await event.prompt();
            const choice = await event.userChoice;
            if (choice.outcome === "accepted") {
                state = { ...state, promptEvent: null, isStandalone: true };
            } else {
                state = { ...state, promptEvent: null };
            }
            emit();
            return;
        }
        if (install.isIOS) {
            setShowIOSGuide(true);
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={handleClick}
                title={title ?? (!showLabel ? label : undefined)}
                aria-label={label}
                className={className}
            >
                <Download className={iconClassName} aria-hidden="true" />
                {showLabel && <span>{label}</span>}
            </button>

            {showIOSGuide &&
                typeof document !== "undefined" &&
                createPortal(
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div
                            className="absolute inset-0 bg-black/50"
                            onClick={() => setShowIOSGuide(false)}
                            aria-hidden="true"
                        />
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="ios-install-title"
                            className="relative w-full max-w-sm rounded-3xl border border-teal-100 bg-surface p-6 shadow-xl"
                        >
                            <div className="mb-4 flex items-center justify-between">
                                <h3
                                    id="ios-install-title"
                                    className="text-lg font-semibold text-slate-800"
                                >
                                    Instal MAK NU 01 Mobile
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setShowIOSGuide(false)}
                                    aria-label="Tutup panduan instalasi"
                                    className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                                >
                                    <X className="size-4" aria-hidden="true" />
                                </button>
                            </div>
                            <ol className="space-y-3 text-sm text-slate-600">
                                <li className="flex items-start gap-3">
                                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-action/10 text-xs font-semibold text-brand">
                                        1
                                    </span>
                                    <span>
                                        Ketuk ikon{" "}
                                        <Share
                                            className="inline size-4 align-text-bottom text-brand"
                                            aria-hidden="true"
                                        />{" "}
                                        <strong>Bagikan</strong> di bilah Safari.
                                    </span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-action/10 text-xs font-semibold text-brand">
                                        2
                                    </span>
                                    <span>
                                        Pilih{" "}
                                        <SquarePlus
                                            className="inline size-4 align-text-bottom text-brand"
                                            aria-hidden="true"
                                        />{" "}
                                        <strong>Tambahkan ke Layar Utama</strong>.
                                    </span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-action/10 text-xs font-semibold text-brand">
                                        3
                                    </span>
                                    <span>
                                        Ketuk <strong>Tambah</strong> di pojok kanan atas.
                                    </span>
                                </li>
                            </ol>
                            <button
                                type="button"
                                onClick={() => setShowIOSGuide(false)}
                                className="mt-6 w-full rounded-2xl bg-gradient-to-r from-action to-action-end py-2.5 text-sm font-semibold text-white shadow-lg transition hover:opacity-95"
                            >
                                Mengerti
                            </button>
                        </div>
                    </div>,
                    document.body,
                )}
        </>
    );
}
