# Zoe Studio Lite — Landing Page

A production-ready landing page for **Zoe Studio Lite**, the AI presentation
engine for churches. Built with Next.js (App Router), TypeScript, Tailwind CSS,
and Lucide icons.

The visual system is a dark, modern SaaS treatment inspired by the Qarin
template: layered glass surfaces, a soft aurora background, fine grid lines,
and restrained blue/cyan accents.

## Sections

- Responsive glass navigation
- Hero with direct macOS / Windows downloads
- Large “Zoe Studio UI” app screenshot with glow and rounded frame
- Four-column feature grid
- Closing download call to action
- Footer with GitHub, X, and release links

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production

```bash
npm run build
npm run start
```

## Downloads

The hero and closing CTA use raw `<a download>` tags so the installers download
in place instead of navigating to a repository page. GitHub serves release
assets with `Content-Disposition: attachment`, so the download starts
immediately.

Installer URLs live in [`src/lib/downloads.ts`](src/lib/downloads.ts).

## Deploying to Vercel

Import this repository in Vercel. No environment variables are required. If
you use a custom domain, set `NEXT_PUBLIC_SITE_URL` to the canonical URL so
Open Graph metadata resolves absolutely.

## Assets

- `public/images/zoe-ui.png` — Zoe Studio Lite interface screenshot
- `public/images/zoe-room-logo.png` — Zoe Room mark
