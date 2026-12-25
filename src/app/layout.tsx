import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import type { ReactNode } from "react";
import { AppToaster } from "@/components/app-toaster";
import { TopProgressBar } from "@/components/top-progress-bar";
import { initializeTheme } from "@/lib/theme";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MAK NU 01 Kota Semarang",
  manifest: "/manifest.json",
  icons: { icon: "/images/icon-192.png", apple: "/images/icon-192.png" },
  appleWebApp: { title: "MAK NU 01", capable: true },
};

export const viewport: Viewport = { themeColor: "#009788", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={poppins.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeTheme }} />
      </head>
      <body className="antialiased">
        <TopProgressBar />
        <AppToaster />
        {children}
      </body>
    </html>
  );
}
