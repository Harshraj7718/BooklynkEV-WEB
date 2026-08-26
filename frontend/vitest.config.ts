import path from "node:path";
import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    // portals/* are 5 separate, self-contained Next.js apps nested here
    // only for repo layout (see docs/vercel-deployment.md) — each has its
    // own vitest config and runs its own tests independently. Excluded
    // here (alongside Vitest's own defaults, which this array replaces)
    // so this config doesn't also pick up their *.test.tsx files.
    exclude: [...configDefaults.exclude, "portals/**"],
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
