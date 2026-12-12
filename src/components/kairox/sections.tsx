import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  FileText,
  Headphones,
  Inbox,
  Minus,
  Plus,
} from "lucide-react";

import {
  CHURCH_MAC_DOWNLOAD,
  CHURCH_WINDOWS_DOWNLOAD,
  MAC_DOWNLOAD,
  WINDOWS_DOWNLOAD,
} from "@/lib/downloads";

const SUBSCRIBE_URL = "https://paystack.shop/pay/my-wbchtpk";

function Prism() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className="absolute -left-[30%] -top-[70%] h-[210%] w-[160%] rotate-[-23deg] opacity-90"
        style={{
          background:
            "repeating-linear-gradient(90deg,#050506 0px,#050506 56px,#111113 56px,#111113 96px,#dcdce2 96px,#dcdce2 112px,#7c7c84 112px,#7c7c84 130px,#0c0c0e 130px,#0c0c0e 186px,#26262a 186px,#26262a 214px,#f2f2f6 214px,#f2f2f6 221px,#5f5f67 221px,#5f5f67 242px,#050506 242px,#050506 310px)",
          filter: "blur(0.4px)",
        }}
      />
      <div
        className="absolute -left-[20%] -top-[40%] h-[180%] w-[150%] rotate-[-23deg]"
        style={{
          background:
            "linear-gradient(90deg,rgba(5,5,6,0.82) 0%,rgba(5,5,6,0.28) 32%,rgba(5,5,6,0.02) 50%,rgba(5,5,6,0.5) 72%,rgba(5,5,6,0.9) 100%)",
        }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,8,10,0.94)_0%,rgba(8,8,10,0.66)_45%,rgba(8,8,10,0.32)_100%)]" />
    </div>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8a8a90]">
      {children}
    </span>
  );
}

const problems = [
  { label: "Lead entry", hours: "−6 h / week" },
  { label: "Support replies", hours: "−5 h / week" },
  { label: "Document retyping", hours: "−7 h / week" },
  { label: "Weekly reports", hours: "−4 h / week" },
];

const workflows = [
  {
    icon: Inbox,
    title: "Lead capture",
    body: "Leads from forms, chat and email are checked and in your CRM within a minute.",
    tags: ["FORMS", "CRM"],
  },
  {
    icon: Headphones,
    title: "Support agent",
    body: "Answers the repeat questions in your inbox and hands the rest to a person, with context.",
    tags: ["EMAIL", "HELPDESK"],
  },
  {
    icon: BarChart3,
    title: "Reporting",
    body: "Numbers from every tool land in one place each night, with a written summary before standup.",
    tags: ["DASHBOARDS", "SLACK"],
  },
  {
    icon: FileText,
    title: "Document processing",
    body: "Invoices, receipts and PDFs are read, checked and filed into your books, no retyping.",
    tags: ["PDF", "ACCOUNTING"],
  },
];

const steps = [
  {
    week: "WEEK 1",
    title: "Audit",
    body: "We sit with your team, list every repeated task and count the hours it costs.",
  },
  {
    week: "WEEK 2",
    title: "Blueprint",
    body: "Each workflow drawn out: trigger, steps, the agent's job, where a human approves.",
  },
  {
    week: "WEEKS 3–4",
    title: "Build",
    body: "Built in n8n or Make on your accounts, tested on real data, with video manuals.",
  },
  {
    week: "AFTER LAUNCH",
    title: "Run",
    body: "Monitoring, fixes and monthly tuning so the hours saved stay saved.",
  },
];

const industries = [
  { name: "SaaS", tags: ["TRIAL FOLLOW-UPS", "SUPPORT TICKETS"] },
  { name: "Agencies", tags: ["CLIENT REPORTS", "NEW CLIENT ONBOARDING"] },
  { name: "Real estate", tags: ["INSTANT LEAD REPLIES", "VIEWING BOOKINGS"] },
  { name: "Clinics", tags: ["NO-SHOW REMINDERS", "PATIENT INTAKE"] },
  { name: "E-commerce", tags: ["WHERE'S MY ORDER?", "RETURNS"] },
  {
    name: "Professional services",
    tags: ["DOCUMENT COLLECTION", "INVOICE CHASING"],
  },
];

const testimonials = [
  {
    tag: "E-COMMERCE",
    live: "LIVE IN 3 WEEKS",
    quote:
      "We stopped hiring for the inbox. Orders, refunds and the same ten questions answer themselves, and the rest reaches us with context.",
    name: "Maya Rinaldi",
    role: "COO, E-commerce",
    saved: "−22 h",
    weeks: "3 weeks",
  },
  {
    tag: "AGENCY",
    live: "LIVE IN 4 WEEKS",
    quote:
      "Client reports used to eat every Monday. Now the numbers land overnight with a written summary, and we spend that time on clients.",
    name: "Lena Hartmann",
    role: "Head of Operations, Agency",
    saved: "−14 h",
    weeks: "4 weeks",
  },
  {
    tag: "SAAS",
    live: "LIVE IN 2 WEEKS",
    quote:
      "New leads used to sit in a form for a day. Now they are checked and in the CRM within a minute, and sales calls while they still care.",
    name: "Daniel Reyes",
    role: "Founder, SaaS",
    saved: "−11 h",
    weeks: "2 weeks",
  },
];

const faqs = [
  {
    q: "Is our data safe with AI tools?",
    a: "We use business API tiers that don't train on your data, and can self-host n8n in your own cloud so nothing leaves the EU. Every key stays in your accounts.",
  },
  {
    q: "Which tools do you work with?",
    a: "n8n, Make, Zapier, OpenAI and Claude, plus the tools your team already uses. If it has an API, we can connect it.",
  },
  {
    q: "How fast will we see results?",
    a: "The first workflow usually goes live in two to four weeks. You see the hours saved from the first week it runs.",
  },
  {
    q: "What happens when something breaks?",
    a: "Monitoring catches failed runs and alerts us. We fix them and add a guard so the same failure doesn't repeat.",
  },
  {
    q: "Do we own what you build?",
    a: "Yes. Everything is built in your accounts, and you get the documentation and video manuals.",
  },
  {
    q: "Will automation replace our team?",
    a: "No. It removes the repeated work so your team can spend time on the parts that need a person.",
  },
];

export function KairoxSections() {
  return (
    <>
      {/* Hero ------------------------------------------------------------ */}
      <section className="relative isolate overflow-hidden bg-[#1c1c1e]">
        <Prism />
        <div className="relative mx-auto flex min-h-[560px] w-full max-w-[1200px] flex-col justify-end px-5 pb-16 pt-28 sm:px-6 md:min-h-[660px] md:justify-center md:pb-24">
          <h1 className="max-w-[780px] text-[38px] font-normal leading-[1.08] tracking-[-0.045em] text-white md:text-[64px]">
            Get AI working in your business — not in a deck.
          </h1>
          <p className="mt-5 max-w-[520px] text-[14px] leading-relaxed text-white/60 md:text-[16px]">
            We find the busywork in your week, automate it, and stay after
            launch to keep it running.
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
              className="inline-flex h-11 items-center rounded-full border border-white/20 px-5 text-[13px] font-medium text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              Join live service
            </Link>
          </div>
        </div>
      </section>

      {/* Problem --------------------------------------------------------- */}
      <section id="services" className="bg-white">
        <div className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-6 md:py-28">
          <div className="grid gap-10 md:grid-cols-[1.05fr_0.95fr] md:items-start">
            <div>
              <h2 className="max-w-[520px] text-[30px] font-normal leading-[1.06] tracking-[-0.04em] text-[#1c1c1e] md:text-[52px]">
                Your team is doing robot work.
              </h2>
              <p className="mt-6 max-w-[420px] text-[14.5px] leading-relaxed text-[#6a6a70] md:text-[15.5px]">
                Forms copied into the CRM, the same ten support answers,
                invoices retyped from PDFs, a report rebuilt every Monday.
                Point a workflow at it and your team gets those hours back.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-black/[0.08] bg-[#f6f6f7]">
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
                  ≈22 h
                </div>
                <p className="mt-2 max-w-[260px] text-[12px] leading-relaxed text-white/50">
                  Lost by a typical team every week, on work a workflow could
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
          <h2 className="max-w-[560px] text-[30px] font-normal leading-[1.06] tracking-[-0.04em] text-white md:text-[52px]">
            How we automate
            <br />
            your week.
          </h2>
          <p className="mt-5 max-w-[440px] text-[14px] leading-relaxed text-white/50 md:text-[15px]">
            Four workflows we build again and again. Each one starts small and
            grows only once it has paid for itself.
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
                Small team.
                <br />
                You talk to the builders.
              </h2>
              <p className="mt-6 max-w-[400px] text-[14.5px] leading-relaxed text-[#6a6a70]">
                No account managers, no junior hand-offs. The people on your
                first call build, test and look after your workflows.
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
                  −22 h
                </div>
                <p className="mt-3 text-[12.5px] leading-relaxed text-[#6a6a70]">
                  back per team, every week
                </p>
              </div>
              <div className="rounded-2xl border border-black/[0.08] bg-[#f6f6f7] p-6">
                <div className="text-[40px] font-normal leading-none tracking-[-0.04em] text-[#1c1c1e]">
                  4 weeks
                </div>
                <p className="mt-3 text-[12.5px] leading-relaxed text-[#6a6a70]">
                  from first call to live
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
            From first call
            <br />
            to live in four weeks.
          </h2>
          <p className="mt-5 max-w-[460px] text-[14.5px] leading-relaxed text-[#6a6a70]">
            One workflow at a time, live in your own tools, with a person
            signing off where it matters.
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
          <h2 className="max-w-[620px] text-[30px] font-normal leading-[1.06] tracking-[-0.04em] text-white md:text-[52px]">
            Who we build for. Six kinds of teams, the same busywork.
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
          <h2 className="max-w-[520px] text-[30px] font-normal leading-[1.06] tracking-[-0.04em] text-[#1c1c1e] md:text-[52px]">
            Teams that stopped
            <br />
            doing robot work.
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
                      back per team, every week
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[15px] font-medium text-[#1c1c1e]">
                      {item.weeks}
                    </div>
                    <div className="mt-1 text-[10.5px] text-[#8a8a90]">
                      from first call to live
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
            fixed per project.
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
            Fixed prices. No retainer to sign before you see results.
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
