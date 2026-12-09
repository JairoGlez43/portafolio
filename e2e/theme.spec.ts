import { expect, test } from "@playwright/test";
import { getHeader } from "./support/content";
import { openMenuIfMobile } from "./support/menu";

test("theme toggle flips the theme and keeps it after a reload", async ({
  page,
}) => {
  const html = page.locator("html");
  await page.goto("/es");

  // The site's default theme (defaultTheme="dark" in the [lang] layout).
  await expect(html).toContainClass("dark");

  await openMenuIfMobile(page, "es");
  // Before mount the toggle is always named "switch to dark", and clicking it
  // then would keep dark. The "switch to light" name only appears once the
  // toggle has read the real theme, so locating by it waits for that.
  await page.getByRole("button", { name: getHeader("es").themeLight }).click();
  await expect(html).not.toContainClass("dark");

  // next-themes stored the choice, so it is applied again on load.
  await page.reload();
  await expect(html).not.toContainClass("dark");
});
