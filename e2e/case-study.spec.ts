import { expect, test } from "@playwright/test";
import { getCaseStudy } from "./support/content";

test("case study opens from its home card", async ({ page }) => {
  const caseStudy = getCaseStudy();
  await page.goto("/es");

  await page
    .getByRole("link", { name: caseStudy.cardLinkName, exact: true })
    .click();

  // A relative URL is merged with baseURL, so this checks the full URL.
  await expect(page).toHaveURL(`/es/proyectos/${caseStudy.slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    caseStudy.title,
  );
  await expect(
    page.getByRole("navigation", { name: caseStudy.navLabel }),
  ).toBeVisible();
});
