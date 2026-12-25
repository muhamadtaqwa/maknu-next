"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

type Controller = { start: () => void; done: () => void };

let activeController: Controller | null = null;

export function startTopProgress() {
  activeController?.start();
}

function isInternalNavigation(anchor: HTMLAnchorElement, event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;

  const rawHref = anchor.getAttribute("href");
  if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
    return false;
  }

  let target: URL;
  try {
    target = new URL(anchor.href, window.location.href);
  } catch {
    return false;
  }
  if (target.origin !== window.location.origin) return false;
  return target.pathname !== window.location.pathname || target.search !== window.location.search;
}

function ProgressTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const trickleRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRef = useRef(false);
  const lastRouteRef = useRef(routeKey);

  useEffect(() => {
    const clearTimers = () => {
      if (trickleRef.current) {
        clearInterval(trickleRef.current);
        trickleRef.current = null;
      }
      if (hideRef.current) {
        clearTimeout(hideRef.current);
        hideRef.current = null;
      }
      if (safetyRef.current) {
        clearTimeout(safetyRef.current);
        safetyRef.current = null;
      }
    };

    const finish = () => {
      if (!activeRef.current) return;
      activeRef.current = false;
      clearTimers();
      setProgress(100);
      hideRef.current = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 220);
    };

    const start = () => {
      clearTimers();
      activeRef.current = true;
      setVisible(true);
      setProgress(18);
      trickleRef.current = setInterval(() => {
        setProgress((current) => {
          if (current >= 90) return current;
          const step = current < 50 ? 12 : current < 75 ? 5 : 2;
          return Math.min(90, current + step);
        });
      }, 180);
      safetyRef.current = setTimeout(finish, 10_000);
    };

    activeController = { start, done: finish };

    const handleClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest("a") : null;
      if (target && isInternalNavigation(target, event)) start();
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
      clearTimers();
      if (activeController?.start === start) activeController = null;
    };
  }, []);

  useEffect(() => {
    if (lastRouteRef.current !== routeKey) {
      lastRouteRef.current = routeKey;
      activeController?.done();
    }
  }, [routeKey]);

  if (!visible) return null;

  return (
    <div
      role="progressbar"
      aria-label="Memuat halaman"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] overflow-hidden"
    >
      <div
        className="h-full bg-gradient-to-r from-action via-brand to-action-end shadow-[0_0_8px_var(--app-brand)] transition-[width,opacity] duration-200 ease-out motion-reduce:transition-none"
        style={{ width: `${progress}%`, opacity: progress === 100 ? 0.6 : 1 }}
      />
    </div>
  );
}

export function TopProgressBar() {
  return (
    <Suspense fallback={null}>
      <ProgressTracker />
    </Suspense>
  );
}
