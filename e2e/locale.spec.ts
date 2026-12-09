import { expect, test } from "@playwright/test";
import { getHeader } from "./support/content";
import { openMenuIfMobile } from "./support/menu";

// Playwright's browser sends Accept-Language: en-US by default, and the proxy
// reads that header when there is no cookie. A Spanish browser makes the
// cookie the only reason `/` can end on /en.
test.use({ locale: "es-ES" });

test("switching to English keeps the page and the choice", async ({ page }) => {
  // Starting point: with no cookie yet, `/` must not already land on /en,
  // or the cookie check at the end would prove nothing.
  await page.goto("/");
  await expect(page).toHaveURL("/es");
  await openMenuIfMobile(page, "es");

  await page
    .getByRole("button", { name: getHeader("es").switchToEnglish })
    .click();

  await expect(page).toHaveURL("/en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  // Same browser context, so the `locale` cookie the toggle wrote is sent:
  // the proxy must redirect a path without a locale to the chosen one.
  await page.goto("/");
  await expect(page).toHaveURL("/en");
});
