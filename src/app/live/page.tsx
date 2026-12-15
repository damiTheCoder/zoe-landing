import type { Metadata, Viewport } from "next";

import { LiveFeed } from "./live-feed";

export const metadata: Metadata = {
  title: "Lite Room — Live Service",
  manifest: "/manifest.webmanifest",
  description:
    "Follow the sermon notes, the scripture being detected and the verse on the projector, live from Lite Room.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function LivePage() {
  return (
    <main className="min-h-screen bg-black text-[#f5f5f7]">
      <LiveFeed />
    </main>
  );
}
