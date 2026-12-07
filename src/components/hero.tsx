import { AppleLogo, WindowsLogo } from "@/components/icons";
import { MAC_DOWNLOAD, WINDOWS_DOWNLOAD } from "@/lib/downloads";

export function Hero() {
  return (
    <section id="top" className="relative pt-32 sm:pt-40">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center text-center">
          <h1 className="max-w-4xl text-balance text-[2.75rem] font-semibold leading-[0.98] tracking-[-0.045em] text-ink sm:text-6xl lg:text-[4.6rem]">
            The AI Presentation Engine for{" "}
            <span className="text-gradient">Churches</span>
          </h1>

          <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
            Detects Bible verses instantly. Runs 100% locally. No internet
            required.
          </p>

          <div
            id="downloads"
            className="mt-9 flex w-full scroll-mt-32 flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row"
          >
            <a
              href={MAC_DOWNLOAD}
              download
              className="group inline-flex w-full items-center justify-center gap-3 rounded-xl bg-white px-6 py-3.5 text-[15px] font-semibold text-[#07080f] shadow-[0_16px_40px_-16px_rgba(255,255,255,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#eef1ff] sm:w-auto"
            >
              <AppleLogo className="h-[18px] w-[18px] transition-transform duration-300 group-hover:scale-110" />
              Download for macOS
            </a>
            <a
              href={WINDOWS_DOWNLOAD}
              download
              className="group inline-flex w-full items-center justify-center gap-3 rounded-xl bg-white/[0.06] px-6 py-3.5 text-[15px] font-semibold text-ink backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/[0.11] sm:w-auto"
            >
              <WindowsLogo className="h-[17px] w-[17px] transition-transform duration-300 group-hover:scale-110" />
              Download for Windows
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
