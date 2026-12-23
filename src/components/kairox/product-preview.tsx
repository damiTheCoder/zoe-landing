"use client";

import { useEffect, useRef } from "react";
import {
  AudioLines,
  BookOpen,
  Layers,
  ListPlus,
  Music2,
  Paintbrush,
  Play,
  Radio,
  Square,
  Timer,
  Trash2,
} from "lucide-react";

const appTabs = [
  { label: "Scriptures", icon: BookOpen },
  { label: "Slides", icon: Layers },
  { label: "Songs", icon: Music2 },
  { label: "Timer", icon: Timer },
  { label: "Backgrounds", icon: Paintbrush },
];

const transcriptLines = [
  {
    text: "Look at John 19:2 — And the soldiers platted a crown of thorns, and put it on his head, and they put on him a purple robe,",
    match: "John 19:2",
  },
  {
    text: "But they cried out, Away with him, away with him, crucify him. Pilate saith unto them, Shall I crucify your King? The chief priests answered, We have no king but Caesar.",
  },
  {
    text: "And he bearing his cross went forth into a place called the place of a skull, which is called in the Hebrew Golgotha:",
  },
];

const detections = [
  {
    reference: "JOHN 19:2",
    confidence: "90%",
    kind: "Direct reference",
    source: "Deepgram ASR",
    direct: true,
    text: "And the soldiers platted a crown of thorns, and put it on his head, and they put on him a purple robe,",
    matched: "John 19:2",
  },
  {
    reference: "JOHN 19:6",
    confidence: "63%",
    kind: "Phrase match",
    source: "Paraphrase",
    direct: false,
    text: "When the chief priests therefore and officers saw him, they cried out, saying, Crucify him, crucify him. Pilate saith unto them, Take ye him, and crucify him: for I find no fault in him.",
    matched: "crucify him, crucify him",
  },
];

function RecordingWave() {
  return (
    <div
      className="flex h-6 items-center justify-center gap-[3px]"
      aria-hidden="true"
    >
      {Array.from({ length: 48 }).map((_, index) => {
        const position = (index + 0.5) / 48;
        const envelope = Math.sin(Math.PI * position) ** 0.7;
        return (
          <span
            key={index}
            className="block w-[2.5px] shrink-0 rounded-full bg-gradient-to-t from-emerald-500/30 via-emerald-400/85 to-emerald-200"
            style={{
              height: `${4 + envelope * 16}px`,
              opacity: 0.5 + envelope * 0.5,
              animation: `live-wave ${0.82 + (index % 5) * 0.11}s ease-in-out ${
                (index % 7) * 0.08
              }s infinite`,
            }}
          />
        );
      })}
    </div>
  );
}

function DetectionCard({
  detection,
}: {
  detection: (typeof detections)[number];
}) {
  return (
    <article
      className={`rounded-xl p-4 ${
        detection.direct
          ? "bg-[radial-gradient(120%_110%_at_0%_0%,rgba(249,115,22,0.14),transparent_62%),#121215]"
          : "bg-[#121215]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div
            className={`truncate text-[12.5px] font-bold uppercase tracking-[0.08em] ${
              detection.direct ? "text-orange-400" : "text-zinc-300"
            }`}
          >
            {detection.reference}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-sm px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] ${
                detection.direct
                  ? "bg-orange-500/[0.14] text-orange-300"
                  : "bg-white/[0.06] text-zinc-500"
              }`}
            >
              {detection.confidence} {detection.kind}
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-zinc-600">
              {detection.source}
            </span>
          </div>
        </div>
        <AudioLines
          aria-hidden="true"
          className={`mt-0.5 size-4 shrink-0 ${
            detection.direct ? "text-orange-400/70" : "text-zinc-600"
          }`}
        />
      </div>

      <p className="mt-2.5 line-clamp-3 text-[12px] leading-relaxed text-zinc-400">
        {detection.text}
      </p>
      <p className="mt-1.5 truncate text-[11px] italic text-zinc-600">
        “{detection.matched}”
      </p>

      <div className="mt-3 flex items-center gap-1.5">
        <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white/[0.06] px-3 text-[11px] font-medium text-zinc-300">
          <ListPlus className="size-3.5" />
          Add to Queue
        </span>
        <span
          className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[11px] font-semibold ${
            detection.direct
              ? "bg-[linear-gradient(135deg,#fb923c_0%,#f97316_100%)] text-[#1a0d02]"
              : "bg-white/[0.08] text-zinc-300"
          }`}
        >
          <Play className="size-3.5 fill-current" />
          Present
        </span>
      </div>
    </article>
  );
}

export function ProductPreviewSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    if (!section || !frame) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      frame.style.setProperty("--preview-tilt", "0");
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      // Fully bent as it enters from the bottom, straight once its top edge
      // nears the top of the viewport.
      const start = vh * 1.05;
      const end = vh * 0.08;
      const raw = (start - rect.top) / Math.max(1, start - end);
      const progress = Math.min(1, Math.max(0, raw));
      const eased =
        progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      frame.style.setProperty("--preview-tilt", (1 - eased).toFixed(3));
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="preview-heading"
      className="relative -mb-px bg-black"
    >
      <h2 id="preview-heading" className="sr-only">
        Lite Room live transcription and recent scripture detections
      </h2>
      <div className="mx-auto w-full max-w-[1200px] px-2 pb-8 pt-2 sm:px-6 md:pb-10">
        <div
          ref={frameRef}
          className="preview-tilt overflow-hidden rounded-[18px] bg-black p-1.5 sm:rounded-[28px] sm:p-3"
        >
          <div className="overflow-hidden rounded-[13px] bg-[#0a0a0d] sm:rounded-[20px]">
            {/* App bar: the product's logo and brand tabs */}
            <div className="flex h-14 items-center gap-3 px-4 sm:gap-5 sm:px-5">
              <div className="flex shrink-0 items-center gap-2.5">
                <img
                  src="/lite-room-mark.png"
                  alt=""
                  className="size-7 object-contain"
                />
                <div className="leading-none">
                  <div className="text-[13.5px] font-semibold tracking-[-0.01em] text-white">
                    Lite Room
                  </div>
                  <div className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
                    Scripture & slides
                  </div>
                </div>
              </div>

              <div className="ml-1 hidden items-center rounded-lg bg-white/[0.04] p-[3px] lg:flex">
                {appTabs.map((tab, index) => {
                  const Icon = tab.icon;
                  return (
                    <span
                      key={tab.label}
                      className={`flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-medium ${
                        index === 0
                          ? "bg-[linear-gradient(135deg,#7C9BFF_0%,#2F4BFF_100%)] text-white"
                          : "text-zinc-500"
                      }`}
                    >
                      <Icon className="size-3.5" strokeWidth={2} />
                      {tab.label}
                    </span>
                  );
                })}
              </div>

              <div className="ml-auto flex shrink-0 items-center gap-2">
                <span className="hidden items-center gap-1.5 rounded-full bg-emerald-500/[0.08] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-emerald-400 sm:flex">
                  <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
                  Engine live
                </span>
                <span className="rounded-md bg-white/[0.06] px-2 py-1 text-[10px] font-semibold text-zinc-400">
                  KJV
                </span>
              </div>
            </div>

            {/* Two working panels, separated by space instead of grey lines */}
            <div className="grid gap-2 p-2 sm:grid-cols-[1.05fr_0.95fr]">
              {/* Live transcript ---------------------------------------- */}
              <div className="flex flex-col overflow-hidden rounded-2xl bg-[#101013]">
                <div className="flex h-12 items-center gap-2.5 px-5">
                  <AudioLines
                    className="size-4 shrink-0 text-[#7C9BFF]"
                    strokeWidth={1.9}
                  />
                  <span className="truncate text-[14px] font-semibold tracking-[-0.01em] text-zinc-100">
                    Live Transcript
                  </span>
                  <span className="ml-0.5 flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/[0.1] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-emerald-400">
                    <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
                    Live
                  </span>
                  <Trash2 className="ml-auto size-3.5 shrink-0 text-zinc-600" />
                </div>

                <div className="flex-1 space-y-3.5 px-5 py-4 text-[13.5px] leading-8 tracking-[-0.005em] text-zinc-300">
                  {transcriptLines.map((line) => (
                    <p key={line.text}>
                      {line.match ? (
                        <>
                          {line.text.slice(0, line.text.indexOf(line.match))}
                          <mark className="rounded-sm bg-[#2F4BFF]/30 px-1 py-0.5 text-[#b9c6ff]">
                            {line.match}
                          </mark>
                          {line.text.slice(
                            line.text.indexOf(line.match) + line.match.length,
                          )}
                        </>
                      ) : (
                        line.text
                      )}
                    </p>
                  ))}
                </div>

                <div className="px-5 pb-4">
                  <RecordingWave />
                  <div className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-red-500/15 text-[13.5px] font-semibold text-red-300">
                    <Square className="size-3.5 fill-current" />
                    Stop
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2 px-1 text-[9.5px] font-medium uppercase tracking-[0.13em] text-zinc-600">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-emerald-400" />
                      <span className="truncate">Deepgram live transcription</span>
                    </span>
                    <span className="shrink-0">Live input</span>
                  </div>
                </div>
              </div>

              {/* Recent detections -------------------------------------- */}
              <div className="flex flex-col overflow-hidden rounded-2xl bg-[#101013]">
                <div className="flex h-12 items-center gap-2.5 px-5">
                  <Radio
                    className="size-4 shrink-0 text-[#7C9BFF]"
                    strokeWidth={1.9}
                  />
                  <span className="truncate text-[14px] font-semibold tracking-[-0.01em] text-zinc-100">
                    Recent Detections
                  </span>
                  <span className="ml-0.5 shrink-0 rounded-full bg-white/[0.06] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
                    {detections.length}
                  </span>
                  <span className="ml-auto flex shrink-0 items-center gap-1 text-[9px] font-medium uppercase tracking-[0.12em] text-zinc-600">
                    <Trash2 className="size-3" />
                    Clear
                  </span>
                </div>

                <div className="flex-1 space-y-2 p-2.5">
                  {detections.map((detection) => (
                    <DetectionCard
                      key={detection.reference}
                      detection={detection}
                    />
                  ))}
                </div>

                <div className="flex h-9 items-center justify-between px-4 text-[9px] font-medium uppercase tracking-[0.14em] text-zinc-600">
                  <span className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-orange-400" />
                    Manual queue ready
                  </span>
                  <span>2 recent</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Settle the preview into the black page below. */}
      <div
        aria-hidden="true"
        className="h-12 w-full bg-[linear-gradient(to_bottom,rgba(0,0,0,0)_0%,#000000_100%)] md:h-16"
      />
    </section>
  );
}
