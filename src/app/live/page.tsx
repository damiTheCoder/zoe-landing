import type { Metadata, Viewport } from "next";

import { LiveFeed } from "./live-feed";

export const metadata: Metadata = {
  title: "Lite Room — Live Service",
  manifest: "/manifest.webmanifest",
  description:
    "Follow the sermon notes and the verse being projected, live from Lite Room.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#F6F7FB",
  width: "device-width",
  initialScale: 1,
};

export default function LivePage() {
  return (
    <main className="min-h-screen bg-[#F6F7FB] text-[#0B1020]">
      <LiveFeed />
    </main>
  );
}
