"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { themeStorageKey } from "@/lib/theme";

function getTheme() {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribe(onChange: () => void) {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
}

const serverTheme = () => "light";

export function ThemeToggle({
    className,
    iconClassName,
    showLabel = false,
}: {
    className?: string;
    iconClassName?: string;
    showLabel?: boolean;
}) {
    const theme = useSyncExternalStore(subscribe, getTheme, serverTheme);
    const dark = theme === "dark";
    const label = dark ? "Aktifkan tema terang" : "Aktifkan tema gelap";
    const Icon = dark ? Sun : Moon;

    function toggle() {
        const nextTheme = getTheme() === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = nextTheme;
        try {
            localStorage.setItem(themeStorageKey, nextTheme);
        } catch {
            // The current page can still switch themes if browser storage is blocked.
        }
    }

    return (
        <button
            type="button"
            aria-label={label}
            onClick={toggle}
            className={cn(
                "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                className,
            )}
        >
            <Icon className={cn("size-5 shrink-0", iconClassName)} aria-hidden="true" />
            {showLabel && <span>{dark ? "Tema terang" : "Tema gelap"}</span>}
        </button>
    );
}
