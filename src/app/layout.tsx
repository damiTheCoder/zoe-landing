import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Lite Room — The lightweight space for scripture and slides",
  description:
    "Lite Room detects Bible verses instantly and presents them offline. Scripture detection runs on your machine, with 29 translations and a 14-day free trial.",
  keywords: [
    "church presentation software",
    "Bible verse detection",
    "offline Bible software",
    "Lite Room",
    "sermon notes",
  ],
  authors: [
    { name: "Lite Room", url: "https://zoe-landing-kappa.vercel.app" },
  ],
  openGraph: {
    title: "Lite Room — The lightweight space for scripture and slides",
    description:
      "Detects Bible verses instantly. Scripture detection runs on your machine. ₦750 per hour of prepaid AI credit after a 14-day free trial.",
    type: "website",
    siteName: "Lite Room",
    images: [
      {
        url: "/images/zoe-ui.png",
        width: 2560,
        height: 1552,
        alt: "Lite Room interface",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lite Room — The lightweight space for scripture and slides",
    description:
      "Detects Bible verses instantly. Scripture detection runs on your machine. ₦750 per hour of prepaid AI credit after a 14-day free trial.",
    images: ["/images/zoe-ui.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white text-[#1c1c1e]">
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
