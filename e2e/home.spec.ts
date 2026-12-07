import { expect, test } from "@playwright/test";
import { locales } from "@/i18n/config";
import { getHome } from "./support/content";

for (const locale of locales) {
  test(`home in /${locale} shows its heading, CTAs, and sections`, async ({
    page,
    request,
  }) => {
    const home = getHome(locale);
    await page.goto(`/${locale}`);

    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

    // The projects CTA jumps to the projects section on the same page.
    const projectsLink = page.getByRole("link", {
      name: home.projectsCta,
      exact: true,
    });
    await expect(projectsLink).toBeVisible();
    await expect(projectsLink).toHaveAttribute("href", "#proyectos");

    // The CV link downloads a file, so its target is checked over HTTP.
    const cvLink = page.getByRole("link", { name: home.cvCta, exact: true });
    await expect(cvLink).toBeVisible();
    await expect(cvLink).toHaveAttribute("href", home.cvHref);
    const cv = await request.get(home.cvHref);
    expect(cv.status()).toBe(200);

    for (const id of ["proyectos", "sobre-mi", "contacto"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
  });
}
