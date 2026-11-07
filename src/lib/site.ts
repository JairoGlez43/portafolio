import "server-only";

// Public base URL of the site, used for metadata, the sitemap and robots.txt.
// Read on the server only, so it needs no NEXT_PUBLIC_ prefix.
// The trailing slash is stripped so paths can be appended as `${SITE_URL}/es`.
// `||` (not `??`) so an empty `SITE_URL=` also falls back instead of breaking `new URL()`.
export const SITE_URL =
  process.env.SITE_URL?.replace(/\/$/, "") ||
  "https://jairo-dev-portafolio.vercel.app";
