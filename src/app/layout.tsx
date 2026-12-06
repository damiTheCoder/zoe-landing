import type { Metadata, Viewport } from "next";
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

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://zoe-landing.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Zoe Studio Lite — The AI Presentation Engine for Churches",
  description:
    "Detect Bible verses instantly and present them offline. Zoe Studio Lite runs 100% locally with 29 translations, lightning-fast search, and one-click sermon notes.",
  keywords: [
    "church presentation software",
    "Bible verse detection",
    "offline Bible software",
    "Zoe Studio Lite",
    "Zoe Room",
    "sermon notes",
  ],
  authors: [
    { name: "Zoe Room", url: "https://github.com/damiTheCoder/zoe-landing" },
  ],
  openGraph: {
    title: "Zoe Studio Lite — The AI Presentation Engine for Churches",
    description:
      "Detects Bible verses instantly. Runs 100% locally. No internet required.",
    type: "website",
    siteName: "Zoe Studio Lite",
    images: [
      {
        url: "/images/zoe-ui.png",
        width: 2560,
        height: 1552,
        alt: "Zoe Studio Lite interface",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Zoe Studio Lite — The AI Presentation Engine for Churches",
    description:
      "Detects Bible verses instantly. Runs 100% locally. No internet required.",
    images: ["/images/zoe-ui.png"],
  },
  icons: {
    icon: "/images/zoe-room-logo.png",
    apple: "/images/zoe-room-logo.png",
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
        {children}
      </body>
    </html>
  );
}
