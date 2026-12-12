import type { Metadata } from "next";

import { ChurchGate } from "./church-gate";

export const metadata: Metadata = {
  title: "Lite Room — Local Church",
  description: "Download the permanently unlocked Lite Room Church Edition.",
  robots: { index: false, follow: false },
};

export default function ChurchPage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#05060a] px-4 py-16">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#2f4bff]/15 blur-[120px]" />
      <div className="relative flex w-full justify-center">
        <ChurchGate />
      </div>
    </main>
  );
}
