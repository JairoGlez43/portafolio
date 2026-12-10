import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { getCaseStudy } from "./support/content";
import { revealAll } from "./support/reveal";
import { setThemeBeforeLoad, type Theme } from "./support/theme";

const pages = [
  { name: "home", url: "/es" },
  { name: "case study", url: `/es/proyectos/${getCaseStudy().slug}` },
  { name: "404", url: "/es/no-existe" },
];
const themes: Theme[] = ["light", "dark"];
const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const { name, url } of pages) {
  for (const theme of themes) {
    test(`${name} in ${theme} has no WCAG A/AA violations`, async ({
      page,
    }) => {
      await setThemeBeforeLoad(page, theme);
      await page.goto(url);

      const html = page.locator("html");
      if (theme === "dark") await expect(html).toContainClass("dark");
      else await expect(html).not.toContainClass("dark");

      await revealAll(page);

      const { violations } = await new AxeBuilder({ page })
        .withTags(wcagTags)
        .analyze();

      // One line per rule: id, impact, and the failing selectors.
      const report = violations
        .map(
          (violation) =>
            `${violation.id} (${violation.impact}): ${violation.nodes
              .map((node) => node.target.join(" "))
              .join(", ")}`,
        )
        .join("\n");
      expect(violations, `axe violations:\n${report}`).toEqual([]);
    });
  }
}
