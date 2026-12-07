import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  // Resolve the `@/*` alias from tsconfig.json (built into Vite 8, no plugin needed).
  resolve: { tsconfigPaths: true },
  test: {
    // e2e/*.spec.ts belong to Playwright; keep Vitest's default excludes too.
    exclude: [...configDefaults.exclude, "e2e/**"],
  },
});
