"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu } from "lucide-react";

import { GitHubLogo } from "@/components/icons";
import { GITHUB_REPO } from "@/lib/downloads";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Interface", href: "#interface" },
  { label: "Download", href: "#downloads" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled
          ? "bg-[#05060a]/85 backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[68px] w-full max-w-[1320px] items-center justify-between gap-4 px-4 sm:h-[76px] sm:px-6">
        <a
          href="#top"
          className="group flex items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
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
          <span className="text-[18px] font-semibold tracking-tight text-ink">
            Zoe Room
          </span>
        </a>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-7 md:flex lg:gap-9"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[15px] font-medium text-white/85 transition-colors hover:text-ink"
            >
              {link.label}
            </a>
          ))}
          <a
            href={GITHUB_REPO}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 text-[15px] font-medium text-white/85 transition-colors hover:text-ink"
          >
            <GitHubLogo className="h-[17px] w-[17px]" />
            GitHub
            <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
          </a>
        </nav>

        <details className="group relative md:hidden">
          <summary
            aria-label="Open menu"
            className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-md text-white/85 transition-colors hover:bg-white/5 hover:text-ink [&::-webkit-details-marker]:hidden"
          >
            <Menu className="h-5 w-5" />
          </summary>
          <div className="absolute right-0 mt-3 w-56 rounded-lg border border-white/10 bg-[#080a13]/95 p-2 shadow-2xl shadow-black/60 backdrop-blur-xl">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="block rounded-md px-3 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/5 hover:text-ink"
              >
                {link.label}
              </a>
            ))}
            <a
              href={GITHUB_REPO}
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/5 hover:text-ink"
            >
              <GitHubLogo className="h-4 w-4" />
              GitHub
            </a>
          </div>
        </details>
      </div>
    </header>
  );
}
