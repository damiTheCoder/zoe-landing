import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Minus,
  Plus,
} from "lucide-react";

import {
  CHURCH_MAC_DOWNLOAD,
  CHURCH_WINDOWS_DOWNLOAD,
  MAC_DOWNLOAD,
  WINDOWS_DOWNLOAD,
} from "@/lib/downloads";
import { ProductPreviewSection } from "@/components/kairox/product-preview";

const SUBSCRIBE_URL = "https://paystack.shop/pay/79rwwcpkrb";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7c9bff]">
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
    title: "Scripture detection",
    body: "Say the reference and the verse appears. The AI listens while you speak, finds it in your offline Bible and sends it to the projector.",
    tags: ["LIVE AI", "OFFLINE BIBLE"],
    image: "/workflows/scripture-detection.jpg",
    imageClass: "object-center",
  },
  {
    title: "Live congregation notes",
    body: "Everyone joins with a 4-character room code and follows the sermon notes and current verse on their phones.",
    tags: ["ROOM CODE", "/LIVE"],
    image: "/workflows/congregation-notes.jpg",
    imageClass: "object-center",
  },
  {
    title: "Slides, songs & timer",
    body: "Slides, song lyrics, countdowns and backgrounds live in the same window as the verses.",
    tags: ["SLIDES", "SONGS"],
    image: "/workflows/slides-songs.jpg",
    imageClass: "object-[50%_32%]",
  },
  {
    title: "Private by design",
    body: "Audio and scripture stay on your machine. No cloud account, no verse leaving the building.",
    tags: ["LOCAL", "PRIVATE"],
    image: "/workflows/private-by-design.jpg",
    imageClass: "object-center",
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
    a: "No. Scripture detection and your slides stay on your machine. While you record, audio is streamed to our transcription provider; we do not store it.",
  },
];

export function KairoxSections() {
  return (
    <>
      {/* Hero ------------------------------------------------------------ */}
      <section
        id="hero"
        className="relative isolate -mt-16 overflow-hidden bg-black"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <img
            src="/hero-mountain.jpg"
            alt=""
            className="h-full w-full object-cover object-[50%_40%]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(2,4,12,0.42)_0%,rgba(2,4,12,0.16)_32%,rgba(2,4,12,0.38)_62%,rgba(0,0,0,0.86)_84%,#000000_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#000000_0%,rgba(0,0,0,0.94)_8%,rgba(0,0,0,0.68)_16%,rgba(0,0,0,0.32)_28%,transparent_44%)]" />
        </div>
        <div className="relative mx-auto flex min-h-[500px] w-full max-w-[1200px] flex-col items-center justify-center px-6 pb-10 pt-40 text-center sm:px-8 sm:pb-16 sm:pt-36 md:min-h-[640px] md:pb-28 md:pt-32 lg:px-12">
          <h1 className="mx-auto max-w-[880px] font-serif-display text-[40px] font-normal leading-[1.02] tracking-[-0.015em] text-white sm:text-[54px] md:text-[64px]">
            The verse is on screen{" "}
            <em className="italic">before they finish the sentence.</em>
          </h1>
          <p className="mx-auto mt-6 max-w-[520px] text-[14.5px] leading-relaxed text-white/60 md:text-[16px]">
            Lite Room listens to the sermon, recognises the reference and
            presents the right verse instantly — offline, on your own laptop.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#downloads"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2F4BFF] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#2540e0]"
            >
              Download Lite Room
              <ArrowRight className="size-4" />
            </a>
            <Link
              href="/live"
              className="inline-flex h-11 items-center rounded-full bg-white/10 px-5 text-[13px] font-medium text-white/85 transition-colors hover:bg-white/15 hover:text-white"
            >
              See it live
            </Link>
          </div>
        </div>
      </section>

      {/* Product preview ------------------------------------------------- */}
      <ProductPreviewSection />

      {/* Problem --------------------------------------------------------- */}
      <section id="services" className="bg-black">
        <div className="mx-auto w-full max-w-[1200px] px-6 py-16 sm:px-8 md:py-24 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-start lg:gap-14">
            <h2 className="max-w-[620px] font-serif-display text-[36px] font-normal leading-[1.02] tracking-[-0.015em] text-white sm:text-[44px] md:text-[52px]">
              Sunday shouldn&apos;t be
              <br />
              <em className="italic">spent typing references.</em>
            </h2>

            <div className="lg:pt-3">
              <div className="flex items-center" aria-hidden="true">
                <span className="size-[64px] rounded-full bg-[radial-gradient(circle_at_32%_30%,#aebfff_0%,#6b88ff_42%,#2f4bff_74%,#1a2ab0_100%)] shadow-[0_0_36px_-8px_rgba(47,75,255,0.65)] xl:size-[72px]" />
                <span className="-ml-4 flex size-[64px] items-center justify-center rounded-full bg-[radial-gradient(circle_at_72%_78%,#1b2a6b_0%,#101733_58%,#060812_100%)] ring-1 ring-white/[0.1] xl:-ml-5 xl:size-[72px]">
                  <BookOpen className="size-5 text-[#c3cdff] xl:size-6" strokeWidth={1.7} />
                </span>
              </div>

              <h3 className="mt-6 text-balance text-[17px] font-semibold leading-snug tracking-[-0.01em] text-white md:text-[19px]">
                Your Sunday spends{" "}
                <span className="text-[#7c9bff]">≈20 min</span> on this
              </h3>

              <div className="mt-3 max-w-[410px] space-y-1.5 text-[13.5px] leading-[1.6] text-white/60 md:text-[14.5px]">
                <p>
                  Hunting through a Bible app, typing the reference, fixing the
                  slide, doing it again three times a service.
                </p>
                <p>
                  Lite Room takes that work, so you can stay with the room.
                </p>
              </div>

              <ul className="mt-6 flex flex-col items-start gap-2.5">
                {problems.map((problem) => (
                  <li
                    key={problem.label}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <span className="inline-flex h-[42px] items-center justify-center rounded-full border border-white/30 px-4 text-[10.5px] font-medium uppercase tracking-[0.08em] text-white/90 sm:px-5 sm:text-[11.5px]">
                      {problem.label}
                    </span>
                    <span className="inline-flex h-[42px] min-w-[70px] items-center justify-center rounded-full bg-[#2F4BFF] px-4 text-[11.5px] font-semibold text-white sm:min-w-[78px] sm:text-[12px]">
                      {problem.hours}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Solution -------------------------------------------------------- */}
      <section id="solutions" className="brand-surface">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <h2 className="max-w-[620px] font-serif-display text-[36px] font-normal leading-[1.02] tracking-[-0.015em] text-white sm:text-[44px] md:text-[52px]">
            How Lite Room
            <br />
            <em className="italic">runs your Sunday.</em>
          </h2>
          <p className="mt-5 max-w-[470px] text-[14px] leading-relaxed text-white/50 md:text-[15px]">
            Four things happen while you preach. Press Record once and the rest
            follows.
          </p>

          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {workflows.map((workflow) => (
              <article
                key={workflow.title}
                className="group overflow-hidden rounded-2xl bg-[#0a0b10]"
              >
                <div className="relative h-[200px] w-full overflow-hidden sm:h-[220px]">
                  <img
                    src={workflow.image}
                    alt=""
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${workflow.imageClass}`}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(10,11,16,0)_0%,rgba(10,11,16,0.16)_42%,rgba(10,11,16,0.68)_76%,#0a0b10_100%)]"
                  />
                </div>
                <div className="p-6 pt-4 md:p-8 md:pt-5">
                  <h3 className="text-[21px] font-medium tracking-[-0.02em] text-white">
                    {workflow.title}
                  </h3>
                  <p className="mt-2 max-w-[360px] text-[13.5px] leading-relaxed text-white/55">
                    {workflow.body}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {workflow.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-sm bg-white/10 px-2 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white/45"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Team ------------------------------------------------------------ */}
      <section className="bg-black">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <div className="grid gap-12 md:grid-cols-[1fr_1fr] md:items-center">
            <div>
              <h2 className="max-w-[480px] font-serif-display text-[36px] font-normal leading-[1.02] tracking-[-0.015em] text-white sm:text-[44px] md:text-[52px]">
                One laptop.
                <br />
                <em className="italic">Your whole service.</em>
              </h2>
              <p className="mt-6 max-w-[400px] text-[14.5px] leading-relaxed text-white/55">
                No account managers, no hand-offs. Lite Room is built and used
                by people who run it in their own church.
              </p>
              <a
                href="#downloads"
                className="mt-7 inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-[12.5px] font-semibold text-[#05060a] transition-colors hover:bg-white/90"
              >
                Get Lite Room
                <ArrowRight className="size-3.5" />
              </a>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/[0.045] ring-1 ring-white/[0.08] p-6">
                <div className="text-[40px] font-normal leading-none tracking-[-0.04em] text-[#7c9bff]">
                  29
                </div>
                <p className="mt-3 text-[12.5px] leading-relaxed text-white/55">
                  translations stored offline
                </p>
              </div>
              <div className="rounded-2xl bg-white/[0.045] ring-1 ring-white/[0.08] p-6">
                <div className="text-[40px] font-normal leading-none tracking-[-0.04em] text-[#7c9bff]">
                  14 days
                </div>
                <p className="mt-3 text-[12.5px] leading-relaxed text-white/55">
                  free before you decide
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process --------------------------------------------------------- */}
      <section id="process" className="bg-black">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <h2 className="max-w-[640px] font-serif-display text-[36px] font-normal leading-[1.02] tracking-[-0.015em] text-white sm:text-[44px] md:text-[52px]">
            From download
            <br />
            <em className="italic">to Sunday in one afternoon.</em>
          </h2>
          <p className="mt-5 max-w-[460px] text-[14.5px] leading-relaxed text-white/55">
            Install once, set up your service, and let the AI handle the
            references.
          </p>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.title} className="rounded-2xl bg-white/[0.045] ring-1 ring-white/[0.08] p-6">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#7c9bff]">
                  {step.week}
                </span>
                <h3 className="mt-4 text-[20px] font-medium tracking-[-0.02em] text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-white/55">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industries ------------------------------------------------------ */}
      <section id="industries" className="brand-surface">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <h2 className="max-w-[720px] font-serif-display text-[36px] font-normal leading-[1.02] tracking-[-0.015em] text-white sm:text-[44px] md:text-[52px]">
            Who it&apos;s for.{" "}
            <em className="italic">
              Six kinds of churches, the same Sunday.
            </em>
          </h2>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((industry) => (
              <article
                key={industry.name}
                className="brand-card rounded-2xl p-6"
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
      <section className="bg-black">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <h2 className="max-w-[600px] font-serif-display text-[36px] font-normal leading-[1.02] tracking-[-0.015em] text-white sm:text-[44px] md:text-[52px]">
            Churches that stopped
            <br />
            <em className="italic">typing references.</em>
          </h2>

          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            {testimonials.map((item) => (
              <figure
                key={item.name}
                className="flex flex-col rounded-2xl bg-white/[0.045] ring-1 ring-white/[0.08] p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-white/40">
                    {item.tag}
                  </span>
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-white/40">
                    {item.live}
                  </span>
                </div>
                <blockquote className="mt-6 flex-1 text-[15px] leading-relaxed text-white/75">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-6 pt-4">
                  <div className="text-[13px] font-medium text-white">
                    {item.name}
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-white/40">
                    {item.role}
                  </div>
                </figcaption>
                <div className="mt-5 flex items-end justify-between">
                  <div>
                    <div className="text-[26px] font-normal leading-none tracking-[-0.03em] text-white">
                      {item.saved}
                    </div>
                    <div className="mt-1 text-[10.5px] text-white/40">
                      back every Sunday
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[15px] font-medium text-white">
                      {item.weeks}
                    </div>
                    <div className="mt-1 text-[10.5px] text-white/40">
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
      <section id="pricing" className="bg-black">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <h2 className="max-w-[640px] font-serif-display text-[36px] font-normal leading-[1.02] tracking-[-0.015em] text-white sm:text-[44px] md:text-[52px]">
            Prepaid AI Credits:
            <br />
            <em className="italic">₦750 per hour.</em>
          </h2>
          <p className="mt-5 max-w-[500px] text-[14.5px] leading-relaxed text-white/55">
            <span className="font-medium text-white">
              Unused time rolls over.
            </span>{" "}
            Buy 1 hour for a Sunday service, or 10 hours for a camp meeting.
            Only pay for the time you record.
          </p>

          <div className="mt-12 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl bg-white/[0.045] ring-1 ring-white/[0.08] p-6 md:p-8">
              <Eyebrow>Free trial</Eyebrow>
              <div className="mt-6 flex items-end gap-2">
                <span className="text-[44px] font-normal leading-none tracking-[-0.04em] text-white">
                  ₦0
                </span>
                <span className="pb-1 text-[12px] text-white/40">14 days</span>
              </div>
              <p className="mt-3 max-w-[320px] text-[13.5px] leading-relaxed text-white/55">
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
                    className="flex items-center gap-2.5 text-[13px] text-white/75"
                  >
                    <Check className="size-3.5 text-white" />
                    {feature}
                  </li>
                ))}
              </ul>
              <a
                href="#downloads"
                className="mt-8 inline-flex h-10 w-full items-center justify-center rounded-full bg-[#2F4BFF] text-[12.5px] font-medium text-white transition-colors hover:bg-[#2540e0]"
              >
                Download free
              </a>
            </div>

            <div className="brand-accent-bg relative rounded-2xl p-6 md:p-8">
              <div className="flex items-start justify-between gap-3">
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/70">
                  Prepaid credit
                </span>
                <span className="rounded-full bg-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#2F4BFF]">
                  Most chosen
                </span>
              </div>
              <div className="mt-6 flex items-end gap-2">
                <span className="text-[44px] font-normal leading-none tracking-[-0.04em] text-white">
                  ₦750
                </span>
                <span className="pb-1 text-[12px] text-white/45">/ hour</span>
              </div>
              <p className="mt-3 max-w-[320px] text-[13.5px] leading-relaxed text-white/55">
                Choose how many hours you need at checkout. Unused minutes stay
                in your wallet for the next service.
              </p>
              <ul className="mt-7 space-y-3">
                {[
                  "Buy any number of hours",
                  "Minutes never expire",
                  "Only counts while recording",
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
                className="mt-8 inline-flex h-10 w-full items-center justify-center rounded-full bg-white text-[12.5px] font-semibold text-[#2F4BFF] transition-colors hover:bg-white/90"
              >
                Buy AI hours
              </a>
            </div>
          </div>

          <p className="mt-6 text-center text-[12px] text-white/40">
            Choose your hours at checkout. One code per purchase, bound to the
            email that paid.
          </p>
        </div>
      </section>

      {/* FAQ ------------------------------------------------------------- */}
      <section id="faq" className="bg-black">
        <div className="mx-auto w-full max-w-[880px] px-5 py-20 sm:px-6 md:py-28">
          <h2 className="font-serif-display text-[36px] font-normal leading-[1.02] tracking-[-0.015em] text-white sm:text-[44px] md:text-[52px]">
            Questions, <em className="italic">answered.</em>
          </h2>
          <p className="mt-4 text-[14px] text-white/55">
            Anything else? Write to hello@literoom.app and a person answers
            within a day.
          </p>

          <div className="mt-10 space-y-2">
            {faqs.map((faq) => (
              <details key={faq.q} className="group rounded-xl bg-white/[0.045] ring-1 ring-white/[0.08] px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                  <span className="text-[16px] font-medium text-white">
                    {faq.q}
                  </span>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
                    <Plus className="size-3.5 group-open:hidden" />
                    <Minus className="hidden size-3.5 group-open:block" />
                  </span>
                </summary>
                <p className="mt-3 max-w-[640px] text-[13.5px] leading-relaxed text-white/55">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Downloads / CTA ------------------------------------------------- */}
      <section id="downloads" className="brand-surface">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <div className="grid gap-10 md:grid-cols-[1.1fr_0.9fr] md:items-end">
            <div>
              <h2 className="max-w-[620px] font-serif-display text-[36px] font-normal leading-[1.02] tracking-[-0.015em] text-white sm:text-[44px] md:text-[52px]">
                Start your next service
                <br />
                <em className="italic">with Lite Room.</em>
              </h2>
              <p className="mt-5 max-w-[430px] text-[14px] leading-relaxed text-white/50 md:text-[15px]">
                Install once, run it offline. The AI finds the verse while you
                stay focused on the room.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <a
                href={MAC_DOWNLOAD}
                className="inline-flex h-11 items-center justify-between rounded-full bg-[#2F4BFF] px-5 text-[13px] font-semibold text-white transition-colors hover:bg-[#2540e0]"
              >
                Download for macOS
                <ArrowRight className="size-4" />
              </a>
              <a
                href={WINDOWS_DOWNLOAD}
                className="inline-flex h-11 items-center justify-between rounded-full bg-white/10 px-5 text-[13px] font-medium text-white/80 transition-colors hover:bg-white/15 hover:text-white"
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
