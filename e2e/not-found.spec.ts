import { expect, test } from "@playwright/test";

// Two code paths can 404: the catch-all [lang]/[...rest] route, and the case
// study page calling notFound() for an unknown slug.
const cases = [
  { url: "/es/no-existe", lang: "es" },
  { url: "/en/no-existe", lang: "en" },
  { url: "/es/proyectos/no-existe", lang: "es" },
];

for (const { url, lang } of cases) {
  test(`${url} answers 404 in its locale`, async ({ page }) => {
    const response = await page.goto(url);

    expect(response?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
  });
}
