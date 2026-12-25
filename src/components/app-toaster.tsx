"use client";

import { Toaster } from "react-hot-toast";

export function AppToaster() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: "var(--app-surface)",
          color: "var(--color-slate-800)",
          border: "1px solid var(--color-slate-200)",
        },
      }}
    />
  );
}
