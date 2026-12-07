import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  // A test that only passes on retry is reported as flaky.
  retries: process.env.CI ? 2 : 0,
  // One line per test: readable in the CI log (local default is already "list").
  reporter: "list",
  use: {
    baseURL,
    // Sections animate in; reduced motion keeps tests fast and stable.
    reducedMotion: "reduce",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      // No built in device is a 375 px Chromium, so it is defined by hand.
      name: "mobile",
      use: {
        browserName: "chromium",
        viewport: { width: 375, height: 667 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
  // Tests run against the production server: run `pnpm build` first.
  webServer: {
    command: "pnpm start",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
