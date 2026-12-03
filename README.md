# Jairo González · Portfolio

Bilingual (Spanish / English) portfolio of Jairo González, frontend developer based in Madrid. It presents selected projects as in depth case studies, with editorial motion and a working contact form.

**Live site:** [jairo-dev-portafolio.vercel.app](https://jairo-dev-portafolio.vercel.app)

## Features

- **Bilingual routes**: every page lives under `/es` or `/en`; visitors without a locale are redirected based on their browser language.
- **Light and dark theme**, dark by default, with a toggle in the header.
- **Case studies**: one statically generated page per project, with challenge, solution, key decisions, outcome and stack.
- **Contact form**: validated on both client and server with Zod, protected by a honeypot field, delivered by email through Resend.
- **SEO**: localized metadata, generated OpenGraph images, `sitemap.xml`, `robots.txt` and JSON-LD.
- **Accessible motion**: Framer Motion and GSAP animations respect `prefers-reduced-motion`.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) and React 19
- TypeScript (strict)
- Tailwind CSS 4
- Framer Motion and GSAP
- Zod and [Resend](https://resend.com)
- Deployed on Vercel

## Getting started

Requirements: Node.js 20.9 or newer and [pnpm](https://pnpm.io).

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000); you will be redirected to `/es` or `/en`.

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
```

All copy, including project and case study content, lives in `src/i18n/messages/`.

## Scripts

| Command      | What it does                 |
| ------------ | ---------------------------- |
| `pnpm dev`   | Start the development server |
| `pnpm build` | Create a production build    |
| `pnpm start` | Serve the production build   |
| `pnpm lint`  | Run ESLint                   |
