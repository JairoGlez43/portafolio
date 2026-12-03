<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Stack

- **Language / Runtime**: TypeScript 5 (strict), React 19.2
- **Node**: 20.9 or newer (the `engines` minimum of Next 16)
- **Framework**: Next.js 16.2 (App Router, `src/` dir, `@/*` maps to `src/*`)
- **Key dependencies**: Tailwind CSS 4 (CSS first config in `src/app/globals.css`), Framer Motion 12, GSAP 3 with `@gsap/react`, Zod 4, Resend, next-themes
- **Package manager**: pnpm
- **Hosting**: Vercel; env vars are listed in `.env.example`

## Build approach

**Journey**: each phase finishes one complete visitor path, every step, state, and polish, before the next path starts.

## Commands

```bash
pnpm install
pnpm dev     # http://localhost:3000, redirects to /es or /en
pnpm build
pnpm lint
pnpm format  # Prettier, sorts Tailwind classes too (also inside cn()); format:check only checks
pnpm test    # Vitest unit tests (*.test.ts next to the code); e2e and CI are scope feature 3
```

## Specs

Stored in `docs/specs/`. Format: `docs/specs/NNNN-title.md`. All of `docs/` is gitignored on purpose: workflow notes stay on this machine.

## Rules

- Every page lives under `src/app/[lang]/` (`es` is the default, `en` the other). `src/proxy.ts` (the Next 16 name for middleware) redirects any path without a locale prefix.
- The only root layout is `src/app/[lang]/layout.tsx` (it renders `<html lang>`); there is no `src/app/layout.tsx`, so a route outside `[lang]` (other than `api` and metadata files) needs its own. Unknown URLs under a locale hit `[lang]/[...rest]`, which calls `notFound()`; keep `loading.tsx` and `<Suspense>` out of `[lang]` above any page that calls `notFound()`, or the 404 status turns into 200.
- No hard coded UI text: copy goes in `src/i18n/messages/{es,en}.json`, and server components pass the slice a client component needs as a `dictionary` prop.
- Pages and layouts are server components; only components with motion, state, or browser APIs use `"use client"`.
- Merge Tailwind classes with `cn()` from `@/lib/utils`. Theme colors are CSS tokens in `globals.css` (`background`, `foreground`, `muted`, `border`, `accent`).
- Images use `next/image` with `fill` and a `sizes` matching the layout; only the LCP image gets `loading="eager"` (Next 16 deprecates `priority`).
- Prettier owns formatting (`.prettierrc.json`, default style); ESLint only catches bugs. Line endings are LF on every OS (`.gitattributes`).
- Entrance motion uses the easing `[0.22, 1, 0.36, 1]` in Framer Motion and `power3.out` in GSAP, with 0.6 to 0.7 s durations. The values repeat inline in each component until shared motion tokens exist.
- Every animation respects `prefers-reduced-motion`: Framer Motion through `MotionConfigProvider`, GSAP by checking the media query inside `useGSAP`.
- The site URL comes from `SITE_URL` in `src/lib/site.ts` (server only; fallback `https://jairo-dev-portafolio.vercel.app`). Import it from there, never redeclare it.

## Git

- integration: on
- branch prefix: feat/
- commit: per-milestone

## Agent skills

- Declined: Vitest

## Context files

- [src/i18n/AGENTS.md](src/i18n/AGENTS.md): locale config, dictionaries, and the project content stored in the message files
- [src/app/api/contact/AGENTS.md](src/app/api/contact/AGENTS.md): contact form flow, Resend delivery, mock mode, and honeypot
