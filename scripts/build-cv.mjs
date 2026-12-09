// Prints the CV sources in cv/ to the PDFs the site serves from public/.
// Usage: pnpm cv        (every locale)
//        pnpm cv es     (one locale)
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

// Output names stay the same as the old PDFs, so existing links keep working.
const targets = {
  es: { source: "cv/cv.es.html", output: "public/cv-jairo-gonzalez-es.pdf" },
  en: { source: "cv/cv.en.html", output: "public/cv-jairo-gonzalez.pdf" },
};

const requested = process.argv[2];
if (requested && !(requested in targets)) {
  console.error(
    `Unknown locale "${requested}". Use one of: ${Object.keys(targets).join(", ")}`,
  );
  process.exit(1);
}
const locales = requested ? [requested] : Object.keys(targets);

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const locale of locales) {
    const { source, output } = targets[locale];
    const sourcePath = resolve(source);
    if (!existsSync(sourcePath)) {
      throw new Error(`Missing CV source: ${source}`);
    }
    await page.goto(pathToFileURL(sourcePath).href);
    await page.pdf({
      path: resolve(output),
      preferCSSPageSize: true, // page size and margins come from @page in the HTML
      printBackground: true,
      tagged: true, // accessible PDF: keeps headings and lists as structure
    });
    console.log(`${source} -> ${output}`);
  }
} finally {
  await browser.close();
}
