import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

const ORIGIN = "http://localhost:3000";

function requestTo(
  path: string,
  { cookie, acceptLanguage }: { cookie?: string; acceptLanguage?: string } = {},
) {
  const headers = new Headers();
  if (cookie !== undefined) headers.set("cookie", `locale=${cookie}`);
  if (acceptLanguage !== undefined)
    headers.set("accept-language", acceptLanguage);
  return new NextRequest(`${ORIGIN}${path}`, { headers });
}

// Where a redirect points, parsed so each test can assert the part it cares about.
function redirectTarget(res: Response) {
  expect(res.status).toBe(307);
  const location = res.headers.get("location");
  expect(location).not.toBeNull();
  return new URL(location!);
}

describe("proxy: a valid cookie decides the locale", () => {
  // covers: AC-1
  it("redirects / to /en when the cookie is en, even if Accept-Language prefers es", () => {
    const res = proxy(requestTo("/", { cookie: "en", acceptLanguage: "es" }));
    expect(redirectTarget(res).pathname).toBe("/en");
  });

  // covers: AC-1
  it("redirects / to /es when the cookie is es, even if Accept-Language prefers en", () => {
    const res = proxy(requestTo("/", { cookie: "es", acceptLanguage: "en" }));
    expect(redirectTarget(res).pathname).toBe("/es");
  });

  // covers: AC-1
  it("keeps the path and query string when it adds the locale", () => {
    const res = proxy(requestTo("/proyectos/x?a=1", { cookie: "en" }));
    const target = redirectTarget(res);
    expect(target.pathname).toBe("/en/proyectos/x");
    expect(target.search).toBe("?a=1");
  });
});

describe("proxy: without a valid cookie, Accept-Language decides", () => {
  // covers: AC-2
  it("matches a regional tag by its language prefix (en-US to en)", () => {
    const res = proxy(requestTo("/", { acceptLanguage: "en-US" }));
    expect(redirectTarget(res).pathname).toBe("/en");
  });

  // covers: AC-2
  it("walks the list until it finds a supported language", () => {
    const res = proxy(requestTo("/", { acceptLanguage: "fr, en;q=0.8" }));
    expect(redirectTarget(res).pathname).toBe("/en");
  });

  // covers: AC-2
  it("falls back to es when no listed language is supported", () => {
    const res = proxy(requestTo("/", { acceptLanguage: "fr" }));
    expect(redirectTarget(res).pathname).toBe("/es");
  });

  // covers: AC-2
  it("falls back to es when there is no Accept-Language header", () => {
    const res = proxy(requestTo("/"));
    expect(redirectTarget(res).pathname).toBe("/es");
  });
});

describe("proxy: an unsupported cookie is ignored", () => {
  // covers: AC-3
  it("ignores locale=fr and uses Accept-Language instead", () => {
    const res = proxy(
      requestTo("/", { cookie: "fr", acceptLanguage: "en-US" }),
    );
    expect(redirectTarget(res).pathname).toBe("/en");
  });

  // covers: AC-3 (security: a crafted cookie must never reach the redirect URL)
  it("keeps the redirect on the same host when the cookie is //evil.com", () => {
    const res = proxy(
      requestTo("/", { cookie: "//evil.com", acceptLanguage: "en-US" }),
    );
    const target = redirectTarget(res);
    expect(target.origin).toBe(ORIGIN);
    expect(target.pathname).toBe("/en");
  });
});

describe("proxy: paths that already carry a locale", () => {
  // covers: AC-4 (a direct link neither redirects nor touches the cookie)
  it("lets /en/... through without redirecting or setting a cookie, whatever the cookie says", () => {
    const res = proxy(requestTo("/en/proyectos/x", { cookie: "es" }));
    expect(res.headers.get("x-middleware-next")).toBe("1");
    expect(res.headers.get("location")).toBeNull();
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it("treats a path that only starts with a locale's letters as unprefixed", () => {
    const res = proxy(requestTo("/enfoque"));
    expect(redirectTarget(res).pathname).toBe("/es/enfoque");
  });
});
