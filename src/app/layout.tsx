import type { Metadata, Viewport } from "next";
import Script from "next/script";

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = "Pro & Kontra — hitung bobot argumen";
const description = "Masukkan pernyataan, kumpulkan argumen pro/kontra berbobot, lihat statistik, dan sorot argumen terkuat.";

export const metadata: Metadata = {
  title,
  description,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon-192.svg",
    apple: "/icon-192.svg",
  },
  appleWebApp: {
    capable: true,
    title: "ProKontra",
    statusBarStyle: "default",
  },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "id_ID",
    siteName: "Pro & Kontra",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

const THEME_BOOT = `(()=>{try{var r=JSON.parse(localStorage.getItem('prokontra-prefs')||'{}');var th=r.theme||'system';var d=th==='dark'||(th!=='light'&&window.matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <Script id="prokontra-theme-boot" strategy="beforeInteractive">
          {THEME_BOOT}
        </Script>
        {children}
      </body>
    </html>
  );
}
