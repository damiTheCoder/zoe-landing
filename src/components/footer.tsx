import Image from "next/image";

import { GitHubLogo, XLogo } from "@/components/icons";
import { GITHUB_REPO, X_PROFILE } from "@/lib/downloads";

const footerLinks = [
  { label: "Features", href: "#features" },
  { label: "Interface", href: "#interface" },
  { label: "Download", href: "#downloads" },
];

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07]">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <a href="#top" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full ring-1 ring-white/15">
                <Image
                  src="/images/zoe-room-logo.png"
                  alt="Zoe Room"
                  width={36}
                  height={36}
                  className="h-full w-full object-cover"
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
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Presentation software built for the local church. Instant
              scripture, offline by design.
            </p>
          </div>

          <div className="flex flex-wrap gap-12 sm:gap-16">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/35">
                Product
              </h3>
              <ul className="mt-4 space-y-2.5">
                {footerLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="text-sm text-muted transition-colors hover:text-ink"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/35">
                Community
              </h3>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <a
                    href={GITHUB_REPO}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
                  >
                    <GitHubLogo className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href={X_PROFILE}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
                  >
                    <XLogo className="h-3.5 w-3.5" />
                    X (Twitter)
                  </a>
                </li>
                <li>
                  <a
                    href={`${GITHUB_REPO}/releases`}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-sm text-muted transition-colors hover:text-ink"
                  >
                    Release notes
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 sm:flex-row">
          <p className="text-xs text-white/35">
            © 2026 Zoe Room. All rights reserved.
          </p>
          <p className="text-xs text-white/35">
            Built for the local church · Made with care
          </p>
        </div>
      </div>
    </footer>
  );
}
