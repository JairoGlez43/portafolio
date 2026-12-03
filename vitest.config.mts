import { defineConfig } from "vitest/config";

export default defineConfig({
  // Resolve the `@/*` alias from tsconfig.json (built into Vite 8, no plugin needed).
  resolve: { tsconfigPaths: true },
});
