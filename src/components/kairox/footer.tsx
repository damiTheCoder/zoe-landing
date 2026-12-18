import Link from "next/link";

import { X_PROFILE } from "@/lib/downloads";

const menu = [
  { label: "Features", href: "#services" },
  { label: "How it works", href: "#process" },
  { label: "For churches", href: "#industries" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

const contact = [
  { label: "Download", href: "#downloads" },
  { label: "Live Service", href: "/live" },
  { label: "Local Church", href: "/church" },
  { label: "Contact", href: "mailto:hello@literoom.app", external: true },
  { label: "X / Twitter", href: X_PROFILE, external: true },
];

export function KairoxFooter() {
  return (
    <footer className="border-t border-white/[0.08] bg-black">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-6">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <img
              src="/lite-room-mark.png"
              alt="Lite Room"
              className="mb-5 h-10 w-10 object-contain"
            />
            <p className="max-w-[300px] text-[15px] leading-relaxed text-white/70">
              Want Lite Room in your church? Tell us about your service.
            </p>
            <a
              href="mailto:hello@literoom.app"
              className="mt-3 inline-block text-[15px] font-medium text-white underline-offset-4 hover:underline"
            >
              hello@literoom.app
            </a>
            <p className="mt-6 max-w-[320px] text-[12.5px] leading-relaxed text-white/40">
              AI presentation software for the local church. Scripture
              detection, slides, songs and live notes — all offline.
            </p>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
              Menu
            </h3>
            <ul className="mt-4 space-y-2.5">
              {menu.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-[13px] text-white/55 transition-colors hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
              Contact
            </h3>
            <ul className="mt-4 space-y-2.5">
              {contact.map((item) =>
                item.external ? (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-[13px] text-white/55 transition-colors hover:text-white"
                    >
                      {item.label}
                    </a>
                  </li>
                ) : (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-[13px] text-white/55 transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 pt-6 text-[10.5px] uppercase tracking-[0.12em] text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Lite Room</span>
          <div className="flex items-center gap-4">
            <a href="/privacy" className="hover:text-white">
              Privacy
            </a>
            <span>·</span>
            <a href="/terms" className="hover:text-white">
              Terms
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
