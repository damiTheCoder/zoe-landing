import type { Metadata, Viewport } from "next";

import { LiveFeed } from "./live-feed";

export const metadata: Metadata = {
  title: "Lite Room — Live Service",
  description:
    "Follow the sermon notes and the verse being projected, live from Lite Room.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#05060a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function LivePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05060a] text-white">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#2f4bff]/15 blur-[120px]" />
      <div className="relative">
        <LiveFeed />
      </div>
    </main>
  );
}
