import { ArrowRight } from "lucide-react";

import { AppleLogo } from "@/components/icons";
import { MAC_DOWNLOAD, WINDOWS_DOWNLOAD } from "@/lib/downloads";

export function Hero() {
  return (
    <section id="top" className="relative pt-32 sm:pt-40 lg:pt-44">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center text-center">
          <a
            href="#downloads"
            className="group inline-flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-2"
          >
            <span className="rounded-[4px] bg-[#ff5a1f] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-white">
              New
            </span>
            <span className="text-[14px] text-white/75 underline decoration-white/35 underline-offset-[5px] transition-colors group-hover:text-white group-hover:decoration-white sm:text-[15px]">
              Lite Room 1.1.5 — ₦750 per hour of prepaid AI credit after a 14-day free trial
            </span>
          </a>

          <h1 className="mt-7 max-w-[1080px] text-balance text-[clamp(2.5rem,5.4vw,5rem)] font-medium leading-[0.96] tracking-[-0.04em] text-ink sm:mt-8">
            The lightweight space for{" "}
            <span className="text-gradient">scripture and slides</span>
          </h1>

          <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted sm:mt-7 sm:text-lg">
            Lite Room detects Bible verses instantly and presents them offline.
            Scripture detection on your machine, with a 14-day free trial.
          </p>

          <div
            id="downloads"
            className="mt-9 flex w-full scroll-mt-28 flex-col items-center justify-center gap-2 sm:mt-10 sm:w-auto sm:flex-row sm:gap-8"
          >
            <a
              href={MAC_DOWNLOAD}
              download
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-[5px] bg-white px-7 py-3.5 text-[15px] font-semibold text-[#07080f] shadow-[0_14px_40px_-22px_rgba(255,255,255,0.7)] transition-colors duration-300 hover:bg-[#e9edff] sm:w-auto"
            >
              <AppleLogo className="h-[18px] w-[18px]" />
              Download for macOS
            </a>
            <a
              href={WINDOWS_DOWNLOAD}
              download
              className="group inline-flex items-center justify-center gap-2 rounded-[5px] px-2 py-3 text-[15px] font-medium text-white/85 transition-colors duration-300 hover:text-white"
            >
              Download for Windows
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </a>
          </div>

          <p className="mt-5 text-[13px] font-medium text-white/45">
            ₦750 per hour of prepaid AI credit after your 14-day free trial
          </p>
        </div>
      </div>
    </section>
  );
}
