import type { Page } from "@playwright/test";

export type Theme = "light" | "dark";

// Stores the theme where next-themes reads it (its default `theme` key; the
// ThemeProvider sets no storageKey) before any page script runs, so the page
// loads straight into that theme without a click.
export async function setThemeBeforeLoad(page: Page, theme: Theme) {
  await page.addInitScript((value) => {
    window.localStorage.setItem("theme", value);
  }, theme);
}
