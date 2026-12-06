import { ArrowRight } from "lucide-react";

import { AppleLogo, WindowsLogo } from "@/components/icons";
import { MAC_DOWNLOAD, WINDOWS_DOWNLOAD } from "@/lib/downloads";

export function Cta() {
  return (
    <section className="relative pb-24 pt-4 sm:pb-32">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-[#080a13] px-6 py-16 text-center sm:px-12 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <div className="absolute left-1/2 top-[-40%] h-[120%] w-[70%] -translate-x-1/2 rounded-[50%] bg-primary/20 blur-[100px]" />
            <div className="absolute bottom-[-30%] right-[-10%] h-[70%] w-[50%] rounded-[50%] bg-accent/[0.07] blur-[90px]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_40%,#000,transparent)]" />
          </div>

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Zoe Studio Lite 1.0.0
            </span>
            <h2 className="mx-auto mt-6 max-w-2xl text-balance text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-4xl lg:text-5xl">
              Ready to make every verse instant?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-sm leading-relaxed text-muted sm:text-base">
              Download Zoe Studio Lite and run your next service completely
              offline. Free for churches, forever.
            </p>

            <div className="mx-auto mt-8 flex w-full max-w-md flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href={MAC_DOWNLOAD}
                download
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#07080f] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#eef1ff] sm:w-auto"
              >
                <AppleLogo className="h-4 w-4" />
                Download for macOS
              </a>
              <a
                href={WINDOWS_DOWNLOAD}
                download
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/12 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-ink backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.11] sm:w-auto"
              >
                <WindowsLogo className="h-4 w-4" />
                Download for Windows
              </a>
            </div>

            <a
              href="#interface"
              className="group mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-white/40 transition-colors hover:text-white/70"
            >
              Take another look at the interface
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
