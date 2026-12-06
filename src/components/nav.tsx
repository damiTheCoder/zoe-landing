import Image from "next/image";
import { ArrowUpRight, Download, Menu } from "lucide-react";

import { GitHubLogo } from "@/components/icons";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Interface", href: "#interface" },
  { label: "Download", href: "#downloads" },
];

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <nav
          aria-label="Main navigation"
          className="glass-strong mt-3 flex items-center justify-between gap-4 rounded-2xl px-3 py-2.5 sm:mt-4 sm:px-4 sm:py-3"
        >
          <a
            href="#top"
            className="group flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-white/15 transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/images/zoe-room-logo.png"
                alt=""
                width={36}
                height={36}
                className="h-full w-full object-cover"
                priority
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[15px] font-semibold tracking-tight text-ink">
                Zoe Room
              </span>
              <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.28em] text-muted">
                Studio Lite
              </span>
            </span>
          </a>

          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-ink"
              >
                {link.label}
              </a>
            ))}
            <a
              href="https://github.com/damiTheCoder/ZoeRoom"
              target="_blank"
              rel="noreferrer noopener"
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-ink"
            >
              <GitHubLogo className="h-4 w-4" />
              GitHub
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
            </a>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#downloads"
              className="hidden items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#07080f] shadow-[0_8px_24px_-8px_rgba(255,255,255,0.5)] transition-colors hover:bg-[#e9edff] sm:inline-flex"
            >
              <Download className="h-4 w-4" />
              Download
            </a>

            <details className="group relative md:hidden">
              <summary
                aria-label="Open menu"
                className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl border border-white/10 bg-white/5 text-ink transition-colors hover:bg-white/10 [&::-webkit-details-marker]:hidden"
              >
                <Menu className="h-5 w-5" />
              </summary>
              <div className="glass-strong absolute right-0 mt-2 w-56 rounded-xl p-2 shadow-2xl shadow-black/60">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-ink"
                  >
                    {link.label}
                  </a>
                ))}
                <a
                  href="https://github.com/damiTheCoder/ZoeRoom"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-ink"
                >
                  <GitHubLogo className="h-4 w-4" />
                  GitHub
                </a>
              </div>
            </details>
          </div>
        </nav>
      </div>
    </header>
  );
}
