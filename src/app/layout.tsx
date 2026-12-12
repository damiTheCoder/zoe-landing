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
    "Lite Room detects Bible verses instantly and presents them offline. 100% local, 29 translations, with a 14-day free trial.",
  keywords: [
    "church presentation software",
    "Bible verse detection",
    "offline Bible software",
    "Lite Room",
    "sermon notes",
  ],
  authors: [
    { name: "Lite Room", url: "https://github.com/damiTheCoder/zoe-landing" },
  ],
  openGraph: {
    title: "Lite Room — The lightweight space for scripture and slides",
    description:
      "Detects Bible verses instantly. Runs 100% locally. ₦3,500/month after a 14-day free trial.",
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
      "Detects Bible verses instantly. Runs 100% locally. ₦3,500/month after a 14-day free trial.",
    images: ["/images/zoe-ui.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#05060a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-ink">
        <div className="site-backdrop" aria-hidden="true" />
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
