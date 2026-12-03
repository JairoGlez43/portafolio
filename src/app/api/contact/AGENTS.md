# Contact API

## Overview

The `POST /api/contact` route behind the contact form. It validates the message with Zod, drops bot submissions caught by a honeypot field, and delivers the email through Resend.

## Key files

| File                                  | Owns                                                                                                                                         |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/api/contact/route.ts`        | The route: validation, honeypot check, Resend send, error responses                                                                          |
| `src/lib/contact-schema.ts`           | `createContactSchema(messages)`, the Spanish `contactSchema` used by the server, and the `contactErrorCodes` tuple / `ContactErrorCode` type |
| `src/app/api/contact/route.test.ts`   | Vitest tests for every response code (`pnpm test`)                                                                                           |
| `src/components/sections/contact.tsx` | The client form: validates locally, then posts JSON to the route                                                                             |

## Conventions

- One Zod schema serves both sides. The client builds it with `createContactSchema(dictionary.form.validation)` for localized messages; the server uses the prebuilt Spanish `contactSchema`.
- Responses always carry `ok: boolean`; failures add an `error` code from `ContactErrorCode`, never a human sentence: `invalid_body` (400), `validation` (422, plus `issues` for debugging, never shown), `send_failed` (502), `not_configured` (503), `unexpected` (500). The form maps `not_configured` to `form.notConfiguredError` and every other code, an unknown code, or a body that is not JSON to `form.defaultError`; only a thrown `fetch` shows `form.networkError`. A new code needs no copy unless it gets its own message.
- Env vars: `RESEND_API_KEY` (required in production) and `CONTACT_FROM_EMAIL` (optional, defaults to `Portafolio <onboarding@resend.dev>`). The recipient is hard coded in `route.ts`.

## Gotchas

- Without `RESEND_API_KEY`, development returns `{ ok: true, mock: true }` and only logs the message; production returns 503. A green form in local dev does not prove an email was sent.
- The `company` field is a honeypot. When it arrives filled, the route answers 200 and sends nothing, so a test that fills every field will look successful while no email goes out.

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
