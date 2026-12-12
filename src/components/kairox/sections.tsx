import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Lock,
  Minus,
  Plus,
  Presentation,
  Radio,
} from "lucide-react";

import {
  CHURCH_MAC_DOWNLOAD,
  CHURCH_WINDOWS_DOWNLOAD,
  MAC_DOWNLOAD,
  WINDOWS_DOWNLOAD,
} from "@/lib/downloads";

const SUBSCRIBE_URL = "https://paystack.shop/pay/my-wbchtpk";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8a8a90]">
      {children}
    </span>
  );
}

const problems = [
  { label: "Finding the verse", hours: "−6 min" },
  { label: "Typing references", hours: "−5 min" },
  { label: "Rebuilding slides", hours: "−5 min" },
  { label: "Fixing the projector", hours: "−4 min" },
];

const workflows = [
  {
    icon: BookOpen,
    title: "Scripture detection",
    body: "Say the reference and the verse appears. The AI listens locally, finds it in your offline Bible and sends it to the projector.",
    tags: ["LIVE AI", "OFFLINE BIBLE"],
  },
  {
    icon: Radio,
    title: "Live congregation notes",
    body: "Everyone joins with a 4-character room code and follows the sermon notes and current verse on their phones.",
    tags: ["ROOM CODE", "/LIVE"],
  },
  {
    icon: Presentation,
    title: "Slides, songs & timer",
    body: "Slides, song lyrics, countdowns and backgrounds live in the same window as the verses.",
    tags: ["SLIDES", "SONGS"],
  },
  {
    icon: Lock,
    title: "Private by design",
    body: "Audio and scripture stay on your machine. No cloud account, no verse leaving the building.",
    tags: ["LOCAL", "PRIVATE"],
  },
];

const steps = [
  {
    week: "STEP 1",
    title: "Install",
    body: "Download the app, open it and start the 14-day trial. No card needed.",
  },
  {
    week: "STEP 2",
    title: "Set up",
    body: "Pick a translation, add your slides and songs, and connect the projector.",
  },
  {
    week: "STEP 3",
    title: "Rehearse",
    body: "Press Record and read a few references out loud. Watch them appear.",
  },
  {
    week: "SUNDAY",
    title: "Run",
    body: "Share the room code, go live, and stay with the congregation.",
  },
];

const industries = [
  { name: "Small churches", tags: ["SUNDAY SERVICE", "MIDWEEK"] },
  { name: "Megachurches", tags: ["MULTI-SCREEN", "VOLUNTEER TEAMS"] },
  { name: "Campus fellowships", tags: ["STUDENT SERVICES", "LATE NIGHT"] },
  { name: "House groups", tags: ["BIBLE STUDY", "PRAYER MEETING"] },
  { name: "Conferences", tags: ["GUEST SPEAKERS", "MULTI-DAY"] },
  { name: "Multi-site", tags: ["SHARED LIBRARY", "REMOTE CAMPUSES"] },
];

const testimonials = [
  {
    tag: "SUNDAY SERVICE",
    live: "USING IT WEEKLY",
    quote:
      "We stopped losing the verse mid-sentence. It is on screen before the speaker finishes the reference.",
    name: "Pastor Ade",
    role: "Lead pastor, 400-member church",
    saved: "−20 min",
    weeks: "1 afternoon",
  },
  {
    tag: "MEDIA TEAM",
    live: "USING IT WEEKLY",
    quote:
      "Our media team is two volunteers. Lite Room made their Sunday calm.",
    name: "Grace O.",
    role: "Media director",
    saved: "2 volunteers",
    weeks: "1 laptop",
  },
  {
    tag: "MULTI-SITE",
    live: "USING IT WEEKLY",
    quote:
      "It runs offline. That alone ended our projector panic on Sunday morning.",
    name: "Daniel K.",
    role: "Tech lead, multi-site",
    saved: "0 internet",
    weeks: "Every Sunday",
  },
];

const faqs = [
  {
    q: "Does Lite Room need internet?",
    a: "No. The AI engine and the Bible run on your laptop. Only payments and the optional congregation notes use the internet.",
  },
  {
    q: "Which Bible translations are included?",
    a: "29 translations, including KJV, NIV, ESV and NKJV, all stored offline so they work without a connection.",
  },
  {
    q: "How do phones see the notes?",
    a: "Press Record and share the 4-character room code shown on Main Output. Members open /live, enter the code, and follow along.",
  },
  {
    q: "What happens after the 14-day trial?",
    a: "AI features lock until you activate a code, but manual scripture search and presentation stay available.",
  },
  {
    q: "Can I use it on more than one computer?",
    a: "Each activation is tied to the email that paid and unlocks 30 days. Activate each machine with the same code.",
  },
  {
    q: "Does my sermon audio leave my computer?",
    a: "No. Transcription and detection run locally with your own Muse key. Nothing is uploaded to us.",
  },
];

export function KairoxSections() {
  return (
    <>
      {/* Hero ------------------------------------------------------------ */}
      <section className="relative isolate overflow-hidden bg-[#08080a]">
        <Image
          src="/hero-panels.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,7,10,0.9)_0%,rgba(6,7,10,0.6)_40%,rgba(6,7,10,0.18)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(6,7,10,0.5)_0%,transparent_45%)]" />

        <div className="relative mx-auto flex min-h-[560px] w-full max-w-[1200px] flex-col justify-end px-5 pb-16 pt-28 sm:px-6 md:min-h-[660px] md:justify-center md:pb-24">
          <h1 className="max-w-[820px] text-[38px] font-normal leading-[1.08] tracking-[-0.045em] text-white md:text-[62px]">
            The verse is on screen before they finish the sentence.
          </h1>
          <p className="mt-5 max-w-[520px] text-[14px] leading-relaxed text-white/65 md:text-[16px]">
            Lite Room listens to the sermon, recognises the reference and
            presents the right verse instantly — offline, on your own laptop.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#downloads"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[13px] font-semibold text-[#1c1c1e] transition-colors hover:bg-white/90"
            >
              Download Lite Room
              <ArrowRight className="size-4" />
            </a>
            <Link
              href="/live"
              className="inline-flex h-11 items-center rounded-full border border-white/25 px-5 text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              See it live
            </Link>
          </div>
        </div>
      </section>

      {/* Problem --------------------------------------------------------- */}
      <section id="services" className="bg-white">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:items-start">
            <div>
              <h2 className="max-w-[520px] text-[30px] font-normal leading-[1.06] tracking-[-0.04em] text-[#1c1c1e] md:text-[52px]">
                Sunday shouldn&apos;t be spent typing references.
              </h2>
              <p className="mt-6 max-w-[430px] text-[14.5px] leading-relaxed text-[#6a6a70] md:text-[15.5px]">
                Hunting through a Bible app, typing the reference, fixing the
                slide, doing it again three times a service. Lite Room takes
                that work so you can stay with the room.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-[#f6f6f7]">
              <div className="border-b border-black/[0.06] bg-white px-4 py-7">
                <img
                  src="/diagrams/isometric-stack.svg"
                  alt="Layers of repeated service work stacked into one heap"
                  className="mx-auto w-full"
                />
              </div>
              <ul>
                {problems.map((problem) => (
                  <li
                    key={problem.label}
                    className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4 last:border-b-0"
                  >
                    <span className="text-[13.5px] text-[#3a3a3f]">
                      {problem.label}
                    </span>
                    <span className="text-[12px] font-medium text-[#8a8a90]">
                      {problem.hours}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="bg-[#1c1c1e] px-5 py-6">
                <div className="text-[34px] font-normal leading-none tracking-[-0.04em] text-white">
                  ≈20 min
                </div>
                <p className="mt-2 max-w-[260px] text-[12px] leading-relaxed text-white/50">
                  Given back to the service every Sunday, on work the AI can
                  do.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solution -------------------------------------------------------- */}
      <section id="solutions" className="bg-[#1c1c1e]">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <h2 className="max-w-[620px] text-[30px] font-normal leading-[1.06] tracking-[-0.04em] text-white md:text-[52px]">
            How Lite Room
            <br />
            runs your Sunday.
          </h2>
          <p className="mt-5 max-w-[470px] text-[14px] leading-relaxed text-white/50 md:text-[15px]">
            Four things happen while you preach. Press Record once and the rest
            follows.
          </p>

          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {workflows.map((workflow) => (
              <article
                key={workflow.title}
                className="rounded-2xl bg-[#f6f6f7] p-6 md:p-7"
              >
                <span className="flex size-10 items-center justify-center rounded-full border border-black/10 bg-white">
                  <workflow.icon className="size-4 text-[#1c1c1e]" />
                </span>
                <h3 className="mt-6 text-[21px] font-medium tracking-[-0.02em] text-[#1c1c1e]">
                  {workflow.title}
                </h3>
                <p className="mt-2 max-w-[360px] text-[13.5px] leading-relaxed text-[#6a6a70]">
                  {workflow.body}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {workflow.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-black/10 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#8a8a90]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Team ------------------------------------------------------------ */}
      <section className="bg-white">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <div className="grid gap-12 md:grid-cols-[1fr_1fr] md:items-center">
            <div>
              <h2 className="max-w-[440px] text-[30px] font-normal leading-[1.06] tracking-[-0.04em] text-[#1c1c1e] md:text-[52px]">
                One laptop.
                <br />
                Your whole service.
              </h2>
              <p className="mt-6 max-w-[400px] text-[14.5px] leading-relaxed text-[#6a6a70]">
                No account managers, no hand-offs. Lite Room is built and used
                by people who run it in their own church.
              </p>
              <a
                href="#downloads"
                className="mt-7 inline-flex h-10 items-center gap-2 rounded-full bg-[#1c1c1e] px-5 text-[12.5px] font-medium text-white transition-colors hover:bg-black"
              >
                Get Lite Room
                <ArrowRight className="size-3.5" />
              </a>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-black/[0.08] bg-[#f6f6f7] p-6">
                <div className="text-[40px] font-normal leading-none tracking-[-0.04em] text-[#1c1c1e]">
                  29
                </div>
                <p className="mt-3 text-[12.5px] leading-relaxed text-[#6a6a70]">
                  translations stored offline
                </p>
              </div>
              <div className="rounded-2xl border border-black/[0.08] bg-[#f6f6f7] p-6">
                <div className="text-[40px] font-normal leading-none tracking-[-0.04em] text-[#1c1c1e]">
                  14 days
                </div>
                <p className="mt-3 text-[12.5px] leading-relaxed text-[#6a6a70]">
                  free before you decide
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process --------------------------------------------------------- */}
      <section id="process" className="bg-[#f6f6f7]">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <h2 className="max-w-[560px] text-[30px] font-normal leading-[1.06] tracking-[-0.04em] text-[#1c1c1e] md:text-[52px]">
            From download
            <br />
            to Sunday in one afternoon.
          </h2>
          <p className="mt-5 max-w-[460px] text-[14.5px] leading-relaxed text-[#6a6a70]">
            Install once, set up your service, and let the AI handle the
            references.
          </p>

          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-black/[0.08] bg-black/[0.06] sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.title} className="bg-white p-6">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#8a8a90]">
                  {step.week}
                </span>
                <h3 className="mt-4 text-[20px] font-medium tracking-[-0.02em] text-[#1c1c1e]">
                  {step.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#6a6a70]">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industries ------------------------------------------------------ */}
      <section id="industries" className="bg-[#1c1c1e]">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <h2 className="max-w-[640px] text-[30px] font-normal leading-[1.06] tracking-[-0.04em] text-white md:text-[52px]">
            Who it&apos;s for. Six kinds of churches, the same Sunday.
          </h2>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((industry) => (
              <article
                key={industry.name}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
              >
                <h3 className="text-[19px] font-medium tracking-[-0.01em] text-white">
                  {industry.name}
                </h3>
                <div className="mt-5 flex flex-col gap-2">
                  {industry.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-white/35"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials ---------------------------------------------------- */}
      <section className="bg-white">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <h2 className="max-w-[560px] text-[30px] font-normal leading-[1.06] tracking-[-0.04em] text-[#1c1c1e] md:text-[52px]">
            Churches that stopped
            <br />
            typing references.
          </h2>

          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            {testimonials.map((item) => (
              <figure
                key={item.name}
                className="flex flex-col rounded-2xl border border-black/[0.08] bg-[#f6f6f7] p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#8a8a90]">
                    {item.tag}
                  </span>
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#8a8a90]">
                    {item.live}
                  </span>
                </div>
                <blockquote className="mt-6 flex-1 text-[15px] leading-relaxed text-[#3a3a3f]">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-6 border-t border-black/[0.07] pt-4">
                  <div className="text-[13px] font-medium text-[#1c1c1e]">
                    {item.name}
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-[#8a8a90]">
                    {item.role}
                  </div>
                </figcaption>
                <div className="mt-5 flex items-end justify-between">
                  <div>
                    <div className="text-[26px] font-normal leading-none tracking-[-0.03em] text-[#1c1c1e]">
                      {item.saved}
                    </div>
                    <div className="mt-1 text-[10.5px] text-[#8a8a90]">
                      back every Sunday
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[15px] font-medium text-[#1c1c1e]">
                      {item.weeks}
                    </div>
                    <div className="mt-1 text-[10.5px] text-[#8a8a90]">
                      from download to live
                    </div>
                  </div>
                </div>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing --------------------------------------------------------- */}
      <section id="pricing" className="bg-[#f6f6f7]">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <h2 className="max-w-[520px] text-[30px] font-normal leading-[1.06] tracking-[-0.04em] text-[#1c1c1e] md:text-[52px]">
            Simple pricing,
            <br />
            one subscription.
          </h2>

          <div className="mt-12 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-black/[0.08] bg-white p-6 md:p-8">
              <Eyebrow>Free trial</Eyebrow>
              <div className="mt-6 flex items-end gap-2">
                <span className="text-[44px] font-normal leading-none tracking-[-0.04em] text-[#1c1c1e]">
                  ₦0
                </span>
                <span className="pb-1 text-[12px] text-[#8a8a90]">14 days</span>
              </div>
              <p className="mt-3 max-w-[320px] text-[13.5px] leading-relaxed text-[#6a6a70]">
                Try every feature on your own machine. No card, no account, no
                data leaves the computer.
              </p>
              <ul className="mt-7 space-y-3">
                {[
                  "AI scripture detection",
                  "All 29 translations",
                  "Slides, songs and timer",
                  "No card required",
                ].map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2.5 text-[13px] text-[#3a3a3f]"
                  >
                    <Check className="size-3.5 text-[#1c1c1e]" />
                    {feature}
                  </li>
                ))}
              </ul>
              <a
                href="#downloads"
                className="mt-8 inline-flex h-10 w-full items-center justify-center rounded-full border border-black/15 text-[12.5px] font-medium text-[#1c1c1e] transition-colors hover:bg-black/[0.04]"
              >
                Download free
              </a>
            </div>

            <div className="relative rounded-2xl bg-[#1c1c1e] p-6 md:p-8">
              <div className="flex items-start justify-between gap-3">
                <Eyebrow>Subscription</Eyebrow>
                <span className="rounded-full bg-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#1c1c1e]">
                  Most chosen
                </span>
              </div>
              <div className="mt-6 flex items-end gap-2">
                <span className="text-[44px] font-normal leading-none tracking-[-0.04em] text-white">
                  ₦3,500
                </span>
                <span className="pb-1 text-[12px] text-white/45">/ month</span>
              </div>
              <p className="mt-3 max-w-[320px] text-[13.5px] leading-relaxed text-white/55">
                One activation code unlocks 30 days for the email address that
                paid. Renew any time.
              </p>
              <ul className="mt-7 space-y-3">
                {[
                  "AI scripture detection",
                  "Live congregation room",
                  "30 days per activation",
                  "Works offline on stage",
                ].map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2.5 text-[13px] text-white/75"
                  >
                    <Check className="size-3.5 text-white" />
                    {feature}
                  </li>
                ))}
              </ul>
              <a
                href={SUBSCRIBE_URL}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-8 inline-flex h-10 w-full items-center justify-center rounded-full bg-white text-[12.5px] font-semibold text-[#1c1c1e] transition-colors hover:bg-white/90"
              >
                Subscribe for ₦3,500
              </a>
            </div>
          </div>

          <p className="mt-6 text-center text-[12px] text-[#8a8a90]">
            One activation per email. No retainer, cancel by not renewing.
          </p>
        </div>
      </section>

      {/* FAQ ------------------------------------------------------------- */}
      <section id="faq" className="bg-white">
        <div className="mx-auto w-full max-w-[880px] px-5 py-20 sm:px-6 md:py-28">
          <h2 className="text-[30px] font-normal leading-[1.06] tracking-[-0.04em] text-[#1c1c1e] md:text-[52px]">
            Questions, answered.
          </h2>
          <p className="mt-4 text-[14px] text-[#6a6a70]">
            Anything else? Write to hello@literoom.app and a person answers
            within a day.
          </p>

          <div className="mt-10 divide-y divide-black/[0.08] border-y border-black/[0.08]">
            {faqs.map((faq) => (
              <details key={faq.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                  <span className="text-[16px] font-medium text-[#1c1c1e]">
                    {faq.q}
                  </span>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-black/10 text-[#1c1c1e]">
                    <Plus className="size-3.5 group-open:hidden" />
                    <Minus className="hidden size-3.5 group-open:block" />
                  </span>
                </summary>
                <p className="mt-3 max-w-[640px] text-[13.5px] leading-relaxed text-[#6a6a70]">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Downloads / CTA ------------------------------------------------- */}
      <section id="downloads" className="bg-[#1c1c1e]">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <div className="grid gap-10 md:grid-cols-[1.1fr_0.9fr] md:items-end">
            <div>
              <h2 className="max-w-[560px] text-[30px] font-normal leading-[1.06] tracking-[-0.04em] text-white md:text-[52px]">
                Start your next service
                <br />
                with Lite Room.
              </h2>
              <p className="mt-5 max-w-[430px] text-[14px] leading-relaxed text-white/50 md:text-[15px]">
                Install once, run it offline. The AI finds the verse while you
                stay focused on the room.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <a
                href={MAC_DOWNLOAD}
                className="inline-flex h-11 items-center justify-between rounded-full bg-white px-5 text-[13px] font-semibold text-[#1c1c1e] transition-colors hover:bg-white/90"
              >
                Download for macOS
                <ArrowRight className="size-4" />
              </a>
              <a
                href={WINDOWS_DOWNLOAD}
                className="inline-flex h-11 items-center justify-between rounded-full border border-white/20 px-5 text-[13px] font-medium text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                Download for Windows
                <ArrowRight className="size-4" />
              </a>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-[11.5px] text-white/40">
                <a href={CHURCH_MAC_DOWNLOAD} className="hover:text-white/80">
                  Church Edition (macOS)
                </a>
                <a
                  href={CHURCH_WINDOWS_DOWNLOAD}
                  className="hover:text-white/80"
                >
                  Church Edition (Windows)
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
