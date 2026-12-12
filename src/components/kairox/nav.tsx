"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const links = [
  { label: "Features", href: "#services" },
  { label: "How it works", href: "#process" },
  { label: "For churches", href: "#industries" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export function KairoxNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.06] bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between px-5 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <img
            src="/lite-room-mark.png"
            alt=""
            className="h-8 w-8 object-contain"
          />
          <span className="text-[17px] font-semibold tracking-[-0.02em] text-[#0B1020]">
            Lite Room
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] font-medium text-[#5B6478] transition-colors hover:text-[#0B1020]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <Link
            href="/live"
            className="text-[13px] font-medium text-[#5B6478] transition-colors hover:text-[#0B1020]"
          >
            Live service
          </Link>
          <a
            href="#downloads"
            className="inline-flex h-9 items-center rounded-full bg-[#2F4BFF] px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-[#2540e0]"
          >
            Download
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Close menu" : "Open menu"}
          className="inline-flex size-9 items-center justify-center rounded-full border border-black/10 text-[#0B1020] md:hidden"
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-black/[0.06] bg-white px-5 pb-5 pt-2 md:hidden">
          <nav className="flex flex-col">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="border-b border-black/[0.05] py-3 text-[15px] text-[#0B1020]"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/live"
              onClick={() => setOpen(false)}
              className="border-b border-black/[0.05] py-3 text-[15px] text-[#0B1020]"
            >
              Live service
            </Link>
            <a
              href="#downloads"
              onClick={() => setOpen(false)}
              className="mt-4 inline-flex h-10 items-center justify-center rounded-full bg-[#2F4BFF] px-5 text-[13px] font-medium text-white"
            >
              Download
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
