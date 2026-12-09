import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "@/i18n/config";
import { getHeader } from "./content";

// On mobile the header toggles live inside #mobile-menu, which stays in the
// DOM with pointer-events: none while closed, so a click there would fail.
// Open the burger first. On desktop this does nothing.
export async function openMenuIfMobile(page: Page, locale: Locale) {
  if (!test.info().project.use.isMobile) return;

  await page.getByRole("button", { name: getHeader(locale).openMenu }).click();
  // Once open, the burger's label switches to "close", so the name above no
  // longer matches. Wait on the state through the attribute that stays put.
  await expect(
    page.locator('button[aria-controls="mobile-menu"]'),
  ).toHaveAttribute("aria-expanded", "true");
}
