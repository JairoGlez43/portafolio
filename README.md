# Jairo González · Portfolio

[![CI](https://github.com/JairoGlez43/portafolio/actions/workflows/ci.yml/badge.svg)](https://github.com/JairoGlez43/portafolio/actions/workflows/ci.yml)

Bilingual (Spanish / English) portfolio of Jairo González, frontend developer. It presents selected projects as in depth case studies, with editorial motion, a working contact form and a CV generated from versioned HTML.

**Live site:** [jairo-dev-portafolio.vercel.app](https://jairo-dev-portafolio.vercel.app)

## Features

- **Bilingual routes**: every page lives under `/es` or `/en`; visitors without a locale are redirected based on their browser language.
- **Light and dark theme**, dark by default, with a toggle in the header.
- **Case studies**: one statically generated page per project, with challenge, solution, key decisions, outcome and stack.
- **Contact form**: validated on both client and server with Zod, protected by a honeypot field, delivered by email through Resend.
- **CV in both languages**: written as HTML in `cv/` and printed to the PDFs the site serves.
- **SEO**: localized metadata, generated OpenGraph images, `sitemap.xml`, `robots.txt` and JSON-LD.
- **Accessible motion**: Framer Motion and GSAP animations respect `prefers-reduced-motion`.

## Testing and CI

- **Unit tests (Vitest)** sit next to the code they cover (`*.test.ts`): the contact API route, the locale config and the locale redirect in `proxy.ts`.
- **End-to-end tests (Playwright)** run against a production build, on a desktop and a mobile viewport: the home journey, a case study, switching locale and theme, the 404 page and the contact form.
- **Accessibility scans** with axe-core check the home page, a case study and the 404 page against WCAG A/AA, in both themes.
- **GitHub Actions** runs on every push: one job checks formatting, lint, types and unit tests; another builds the site and runs the end-to-end suite.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) and React 19
- TypeScript (strict)
- Tailwind CSS 4
- Framer Motion and GSAP
- Zod and [Resend](https://resend.com)
- Vitest, Playwright and axe-core
- GitHub Actions, deployed on Vercel

## Getting started

Requirements: Node.js 20.9 or newer and [pnpm](https://pnpm.io).

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000); you will be redirected to `/es` or `/en`.

Before the first end-to-end run, install the browser once: `pnpm exec playwright install chromium`.

## Environment variables

| Variable             | Required      | Purpose                                                                                                                       |
| -------------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `RESEND_API_KEY`     | In production | Sends contact form emails. Without it, development runs in mock mode (the message is only logged) and production answers 503. |
| `CONTACT_FROM_EMAIL` | No            | Verified sender address. Defaults to `Portafolio <onboarding@resend.dev>`.                                                    |
| `SITE_URL`           | No            | Public site URL used for metadata, the sitemap and `robots.txt`. Defaults to the production URL.                              |

## Project structure

```
src/
├── app/
│   ├── [lang]/          # localized pages: home, case studies, OG images
│   ├── api/contact/     # contact form endpoint
│   ├── robots.ts
│   └── sitemap.ts
├── components/          # layout, home sections, case study blocks
├── content/projects.ts  # project types and helpers
├── i18n/                # locale config, dictionaries, messages/{es,en}.json
├── lib/                 # contact schema, class name helper
└── proxy.ts             # locale redirect (Next 16 proxy, formerly middleware)
e2e/                     # Playwright specs and their helpers
cv/                      # CV sources (HTML + CSS), one file per language
scripts/build-cv.mjs     # prints the CV sources to PDFs in public/
```

All copy, including project and case study content, lives in `src/i18n/messages/`.

## Scripts

| Command            | What it does                                      |
| ------------------ | ------------------------------------------------- |
| `pnpm dev`         | Start the development server                      |
| `pnpm build`       | Create a production build                         |
| `pnpm start`       | Serve the production build                        |
| `pnpm lint`        | Run ESLint                                        |
| `pnpm typecheck`   | Generate route types and run `tsc`                |
| `pnpm format`      | Format with Prettier (`format:check` only checks) |
| `pnpm test`        | Run the unit tests                                |
| `pnpm test:e2e`    | Run the end-to-end and accessibility tests        |
| `pnpm cv [es\|en]` | Print the CV to PDF (both languages by default)   |
