import {
  AudioLines,
  BatteryFull,
  ListPlus,
  Mic,
  Moon,
  Play,
  Radio,
  Settings,
  Signal,
  Square,
  Trash2,
  Wifi,
} from "lucide-react";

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

const roomNotes = [
  { time: "10:42", text: "The soldiers platted a crown of thorns and put it on his head." },
  { time: "10:43", text: "Pilate finds no fault in him — but the crowd cries crucify him." },
  { time: "10:44", text: "He bears his cross to Golgotha." },
];

const detections = [
  {
    reference: "JOHN 19:2",
    confidence: "90%",
    kind: "Direct reference",
    source: "Qwen ASR",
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
      {Array.from({ length: 36 }).map((_, index) => {
        const position = (index + 0.5) / 36;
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

function DetectionCard({ detection }: { detection: (typeof detections)[number] }) {
  return (
    <article
      className={`rounded-lg border bg-[#101012] p-3 ${
        detection.direct
          ? "border-orange-500/20"
          : "border-[#27272a]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div
            className={`truncate text-[11.5px] font-bold uppercase tracking-[0.08em] ${
              detection.direct ? "text-orange-400" : "text-zinc-300"
            }`}
          >
            {detection.reference}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span
              className={`rounded-sm px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] ${
                detection.direct
                  ? "bg-orange-500/[0.12] text-orange-300"
                  : "bg-white/[0.05] text-zinc-500"
              }`}
            >
              {detection.confidence} {detection.kind}
            </span>
            <span className="text-[8.5px] font-semibold uppercase tracking-[0.12em] text-zinc-600">
              {detection.source}
            </span>
          </div>
        </div>
        <AudioLines
          aria-hidden="true"
          className={`mt-0.5 size-3.5 shrink-0 text-zinc-500 ${
            detection.direct ? "" : "opacity-45"
          }`}
        />
      </div>

      <p className="mt-2 line-clamp-3 text-[11px] leading-relaxed text-zinc-400">
        {detection.text}
      </p>
      <p className="mt-1.5 truncate text-[10px] italic text-zinc-600">
        “{detection.matched}”
      </p>

      <div className="mt-2.5 flex items-center gap-1.5">
        <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#2a2a2e] bg-[#141416] px-2.5 text-[10.5px] text-zinc-400">
          <ListPlus className="size-3" />
          Add to Queue
        </span>
        <span
          className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[10.5px] font-semibold ${
            detection.direct
              ? "bg-orange-500 text-[#1a0d02]"
              : "bg-zinc-800 text-zinc-300"
          }`}
        >
          <Play className="size-3 fill-current" />
          Present
        </span>
      </div>
    </article>
  );
}

function WorkspaceCard() {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#17171a] bg-[#08080a] p-3 shadow-[0_40px_90px_-60px_rgba(11,16,32,0.55)] sm:p-4">
      <div className="flex h-full flex-col overflow-hidden rounded-[20px] border border-[#1e1e22] bg-[#0f0f11]">
        <div className="grid flex-1 grid-cols-1 sm:grid-cols-[1.06fr_0.94fr]">
          {/* Live transcript ------------------------------------------ */}
          <div className="flex flex-col border-b border-[#27272a] sm:border-b-0 sm:border-r">
            <div className="flex h-12 items-center gap-2 border-b border-[#27272a] px-4">
              <AudioLines
                className="size-4 shrink-0 text-zinc-500"
                strokeWidth={1.9}
              />
              <span className="truncate text-[14px] font-semibold tracking-[-0.01em] text-zinc-100">
                Live Transcript
              </span>
              <span className="ml-0.5 flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/[0.08] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-emerald-400">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
                Live
              </span>
              <Trash2 className="ml-auto size-3.5 shrink-0 text-zinc-600" />
            </div>

            <div className="flex-1 space-y-3 px-4 py-4 text-[12.5px] leading-7 tracking-[-0.005em] text-zinc-300">
              {transcriptLines.map((line) => (
                <p key={line.text}>
                  {line.match ? (
                    <>
                      {line.text.slice(0, line.text.indexOf(line.match))}
                      <mark className="rounded-sm bg-orange-500/[0.22] px-0.5 text-orange-200">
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

            <div className="shrink-0 border-t border-[#27272a] p-3">
              <RecordingWave />
              <div className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-red-500/15 text-[13px] font-semibold text-red-300">
                <Square className="size-3.5 fill-current" />
                Stop
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[9px] font-medium uppercase tracking-[0.13em] text-zinc-600">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-emerald-400" />
                  <span className="truncate">Qwen live transcription</span>
                </span>
                <span className="shrink-0">Live input</span>
              </div>
            </div>
          </div>

          {/* Recent detections ---------------------------------------- */}
          <div className="flex flex-col">
            <div className="flex h-12 items-center gap-2 border-b border-[#27272a] px-4">
              <Radio
                className="size-4 shrink-0 text-zinc-500"
                strokeWidth={1.9}
              />
              <span className="truncate text-[14px] font-semibold tracking-[-0.01em] text-zinc-100">
                Recent Detections
              </span>
              <span className="ml-0.5 shrink-0 rounded-full border border-[#303035] bg-[#1b1b1f] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                {detections.length}
              </span>
              <span className="ml-auto flex shrink-0 items-center gap-1 text-[9px] font-medium uppercase tracking-[0.12em] text-zinc-600">
                <Trash2 className="size-3" />
                Clear
              </span>
            </div>

            <div className="flex-1 space-y-2 p-2.5">
              {detections.map((detection) => (
                <DetectionCard key={detection.reference} detection={detection} />
              ))}
            </div>

            <div className="flex h-8 shrink-0 items-center justify-between border-t border-[#27272a] px-3.5 text-[9px] font-medium uppercase tracking-[0.14em] text-zinc-600">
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
  );
}

function PhoneMockup() {
  return (
    <div className="relative flex items-center justify-center overflow-hidden rounded-[28px] border border-[#17171a] bg-[#05060a] px-4 py-7 shadow-[0_40px_90px_-60px_rgba(11,16,32,0.55)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_32%,rgba(47,75,255,0.24),transparent_72%)]"
      />

      <div className="relative w-[286px] rounded-[46px] border border-white/15 bg-[#161618] p-[9px] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]">
        <div className="room-notes relative overflow-hidden rounded-[37px] bg-[#08080a]">
          {/* Status bar */}
          <div className="relative flex items-center justify-between px-7 pb-1 pt-4 text-white">
            <span className="text-[12px] font-semibold tracking-[-0.01em]">
              9:41
            </span>
            <span className="absolute left-1/2 top-[10px] h-[22px] w-[78px] -translate-x-1/2 rounded-full bg-black" />
            <span className="flex items-center gap-1">
              <Signal className="size-3.5" />
              <Wifi className="size-3.5" />
              <BatteryFull className="size-4" />
            </span>
          </div>

          <div className="px-5 pb-24 pt-3">
            {/* Room notes app bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src="/lite-room-mark.png"
                  alt=""
                  className="size-7 object-contain"
                />
                <span className="text-[14px] font-semibold tracking-[-0.02em] text-white">
                  Lite Room
                </span>
              </div>
              <div className="flex items-center gap-1 text-zinc-500">
                <span className="flex size-7 items-center justify-center rounded-full bg-white/[0.04]">
                  <Moon className="size-3.5" />
                </span>
                <span className="flex size-7 items-center justify-center rounded-full bg-white/[0.04]">
                  <Settings className="size-3.5" />
                </span>
              </div>
            </div>

            {/* Live pill + service */}
            <div className="mt-4 flex items-center gap-2 text-[10px] font-medium text-zinc-500">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2F4BFF]/20 px-2 py-0.5 text-[10px] font-semibold text-[#8aa4ff]">
                <span className="size-1.5 rounded-full bg-[#2F4BFF]" />
                Live
              </span>
              <span className="text-zinc-700">|</span>
              <span className="uppercase tracking-[0.12em]">Sunday service</span>
            </div>

            {/* Room notes heading */}
            <div className="mt-4 flex items-end justify-between gap-2">
              <div>
                <div className="text-[8.5px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                  Room notes
                </div>
                <div className="mt-1 text-[16px] font-semibold leading-tight tracking-[-0.02em] text-white">
                  The room, in their hands
                </div>
              </div>
              <span className="shrink-0 rounded-lg border border-[#27272a] bg-[#121215] px-2 py-1 font-mono text-[9px] font-semibold tracking-[0.18em] text-zinc-300">
                4K2P
              </span>
            </div>

            {/* Live / Verses tabs */}
            <div className="mt-3 inline-flex rounded-lg bg-[#111114] p-[3px]">
              <span className="rounded-md bg-[linear-gradient(135deg,#7C9BFF_0%,#2F4BFF_100%)] px-3 py-1 text-[10px] font-semibold text-white">
                Live
              </span>
              <span className="px-3 py-1 text-[10px] font-medium text-zinc-500">
                Verses
              </span>
            </div>

            {/* Current verse */}
            <div className="mt-3 rounded-2xl border border-[#1c1c20] bg-[#111114] p-3.5">
              <div className="text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#7C9BFF]">
                John 19:2 · KJV
              </div>
              <p className="mt-2 text-[12.5px] leading-[1.6] text-zinc-200">
                And the soldiers platted a crown of thorns, and put it on his
                head, and they put on him a{" "}
                <span className="text-[#8aa4ff]">purple robe.</span>
              </p>
            </div>

            {/* Live transcription */}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[8.5px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                Live transcription
              </span>
              <span className="text-[9px] text-zinc-600">
                {roomNotes.length} lines
              </span>
            </div>
            <div className="mt-2 space-y-2 rounded-2xl border border-[#1c1c20] bg-[#0d0d10] p-3.5">
              {roomNotes.map((note) => (
                <div key={note.time} className="flex gap-2.5">
                  <span className="mt-0.5 shrink-0 font-mono text-[8.5px] text-zinc-600">
                    {note.time}
                  </span>
                  <p className="text-[11px] leading-relaxed text-zinc-400">
                    {note.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Floating room toggle */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-2xl bg-[linear-gradient(135deg,#7C9BFF_0%,#2F4BFF_100%)] p-[3px]">
            <img
              src="/single-icon.png"
              alt=""
              className="size-11 rounded-[11px] object-contain"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductPreviewSection() {
  return (
    <section aria-labelledby="preview-heading" className="bg-white">
      <h2 id="preview-heading" className="sr-only">
        Lite Room live transcription and the congregation room notes
      </h2>
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-16 pt-2 sm:px-6 md:pb-24">
        <div className="grid items-stretch gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <WorkspaceCard />
          <PhoneMockup />
        </div>
      </div>
    </section>
  );
}
