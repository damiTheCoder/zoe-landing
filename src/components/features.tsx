import { BookOpen, CloudOff, Notebook, Zap } from "lucide-react";

import { Reveal } from "@/components/reveal";

const features = [
  {
    icon: CloudOff,
    title: "100% Offline AI",
    description:
      "SenseVoice + Zipformer run entirely on your machine. No internet, no accounts, no data leaving the building.",
    tag: "Local engine",
  },
  {
    icon: Zap,
    title: "Military-Fast Search",
    description:
      "Type jn316 and John 3:16 is on screen before you finish the thought. Phonetic and fuzzy matching built in.",
    tag: "Instant",
  },
  {
    icon: BookOpen,
    title: "29 Bible Translations",
    description:
      "Complete, public-domain versions bundled offline — from KJV and ASV to WEB and more.",
    tag: "Bundled",
  },
  {
    icon: Notebook,
    title: "Sermon Notes",
    description:
      "Record, transcribe, and copy the full sermon with one click. Every word stays on your computer.",
    tag: "One click",
  },
];

export function Features() {
  return (
    <section
      id="features"
      className="relative scroll-mt-28 py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
              Features
            </span>
            <h2 className="mt-5 text-balance text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl lg:text-[2.75rem]">
              Built for the way you preach
            </h2>
            <p className="mt-4 text-pretty text-base leading-relaxed text-muted">
              Four essentials, one quiet app. Keep your focus on the Word — not
              on Wi-Fi, cables, or browser tabs.
            </p>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="card-sheen group relative rounded-2xl bg-white/[0.03] p-5 shadow-[0_24px_60px_-40px_rgba(0,0,0,0.9)] transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.05]"
              >
                <div className="flex items-start justify-between">
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/25 to-primary/5 text-[#b9c6ff] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.2em] text-white/20">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="mt-6 text-[15px] font-semibold tracking-[-0.01em] text-ink">
                  {feature.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                  {feature.description}
                </p>

                <div className="mt-5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/25 transition-colors group-hover:text-accent/70">
                  <span className="h-1 w-1 rounded-full bg-current" />
                  {feature.tag}
                </div>
              </article>
            );
          })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
