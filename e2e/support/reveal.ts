import type { Page } from "@playwright/test";

// Sections fade in with Framer Motion `whileInView` (once), so content below
// the fold is transparent until scrolled to, and axe would judge invisible
// text. Scroll the whole page, then wait for every fade to finish.
export async function revealAll(page: Page) {
  await page.evaluate(async () => {
    const nextFrame = () =>
      new Promise((resolve) => requestAnimationFrame(resolve));
    let y = 0;
    // One viewport per step, so every section crosses the viewport and its
    // IntersectionObserver fires. Two frames give the observer time to run.
    while (y + window.innerHeight < document.documentElement.scrollHeight) {
      y += window.innerHeight;
      window.scrollTo(0, y);
      await nextFrame();
      await nextFrame();
    }
  });

  // Framer and GSAP write opacity inline; class based opacity-0 (the closed
  // mobile menu, the hidden toggle icon) is meant to stay invisible. Decorative
  // aria-hidden layers (the case study cover glow) keep a fixed opacity.
  // The first step can land before hydration, when Framer's observer is not
  // attached yet, so a section passed too early never fades in. While any
  // section is still pending, bring it back into view and keep it there until
  // its fade ends. waitForFunction re-runs this on every animation frame.
  await page.waitForFunction(() => {
    const pending = Array.from(
      document.querySelectorAll<HTMLElement>(
        '[style*="opacity"]:not([aria-hidden="true"])',
      ),
    ).find((element) => getComputedStyle(element).opacity !== "1");
    if (!pending) return true;
    pending.scrollIntoView({ block: "center" });
    return false;
  });
}
