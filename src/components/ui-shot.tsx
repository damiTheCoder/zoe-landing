import Image from "next/image";

export function UiShot() {
  return (
    <section
      id="interface"
      className="relative scroll-mt-28 overflow-x-clip pt-14 sm:pt-20"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <figure aria-label="Zoe Studio UI" className="relative">
          {/* Ambient glow behind the app frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 -top-10 bottom-8 -z-10"
          >
            <div className="absolute left-1/2 top-6 h-[62%] w-[86%] -translate-x-1/2 rounded-[50%] bg-primary/25 blur-[110px]" />
            <div className="absolute right-[12%] top-1/3 h-[38%] w-[42%] rounded-[50%] bg-accent/10 blur-[90px]" />
          </div>

          <div className="rounded-[1.55rem] bg-gradient-to-b from-white/18 via-white/8 to-white/5 p-px shadow-[0_50px_140px_-40px_rgba(60,86,255,0.55)]">
            <div className="overflow-hidden rounded-[1.5rem] bg-[#07080f]">
              <div className="flex h-9 items-center gap-2 border-b border-white/[0.06] bg-white/[0.02] px-4">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
                <span className="ml-3 font-mono text-[10px] tracking-[0.18em] text-white/35">
                  ZOE STUDIO LITE
                </span>
                <span className="ml-auto hidden items-center gap-1.5 rounded-full border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.16em] text-white/35 sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent/80" />
                  Local engine
                </span>
              </div>

              <Image
                src="/images/zoe-ui.png"
                alt="Zoe Studio Lite interface showing live scripture display, sermon notes, Bible browser and presentation preview"
                width={2560}
                height={1552}
                sizes="(max-width: 1152px) 100vw, 1104px"
                quality={92}
                className="block h-auto w-full select-none"
              />
            </div>
          </div>

          <figcaption className="sr-only">Zoe Studio UI</figcaption>
        </figure>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-medium uppercase tracking-[0.18em] text-white/30">
          <span>Instant verse detection</span>
          <span className="h-1 w-1 rounded-full bg-white/20" />
          <span>Live projector output</span>
          <span className="h-1 w-1 rounded-full bg-white/20" />
          <span>Built for Sunday</span>
        </div>
      </div>
    </section>
  );
}
