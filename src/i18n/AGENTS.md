# i18n and content

## Overview

Locale config, dictionary loading, and every piece of localized copy, including the project list and the case studies. Project content lives in the message files, not in `src/content/projects.ts`, which only holds the types and helpers.

## Key files

| File                        | Owns                                                                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/i18n/config.ts`        | `locales` (`en`, `es`), `defaultLocale` (`es`), the `isLocale` type guard, and `LOCALE_COOKIE`                                             |
| `src/proxy.ts`              | Redirects paths without a locale prefix to the cookie locale, else the `Accept-Language` match (its local `getPreferredLocale`), else `es` |
| `src/i18n/dictionaries.ts`  | `getDictionary(locale)` and the `Dictionary` type; `server-only`                                                                           |
| `src/i18n/messages/es.json` | Spanish copy; also the source of the `Dictionary` type                                                                                     |
| `src/i18n/messages/en.json` | English copy, same shape as `es.json`                                                                                                      |
| `src/content/projects.ts`   | `Project` and `CaseStudy` types, plus lookup helpers (by slug, featured, case study neighbors)                                             |

## Conventions

- `es.json` defines the type: `Dictionary = typeof es`. `en.json` must keep exactly the same shape, or the `satisfies` check in `dictionaries.ts` fails.
- `getDictionary` is `server-only`. Call it in server code (pages, layouts, `sitemap.ts`, the `opengraph-image.tsx` files); client components receive a typed slice such as `Dictionary["contact"]` as a prop.
- Projects live in `projects.items` of each message file. A project gets a case study page only when it has a `caseStudy` object.
- Slugs read from `es.json` (the default locale) drive `generateStaticParams` and the sitemap, so every slug must exist with the same value in both files.
- Project images are paths under `public/projects/`.
- The `locale` cookie (name from `LOCALE_COOKIE`; path `/`, one year, `SameSite=Lax`) is written only by `src/components/locale-toggle.tsx`. Visiting `/es/...` or `/en/...` directly never writes it. The proxy accepts its value only after `isLocale` does, so a crafted cookie never reaches the redirect URL.
- Adding a locale touches four places: `locales` in `config.ts`, a new message file, a loader in `dictionaries.ts`, and `alternates.languages` in `src/app/[lang]/layout.tsx`.

## Gotchas

- Pages read projects with `dictionary.projects.items as Project[]`. The cast means the JSON is never checked against `Project`: a misspelled `status` or a missing field passes the type check silently.

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
