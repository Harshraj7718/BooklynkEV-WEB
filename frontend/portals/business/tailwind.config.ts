import path from "node:path";
import type { Config } from "tailwindcss";

// Absolute paths, not relative — this app is nested inside frontend/
// (frontend/portals/business/, see docs/vercel-deployment.md), and
// Turbopack's workspace-root auto-detection is ambiguous here (an
// ancestor frontend/package-lock.json gets picked up alongside this
// app's own one). Relative content globs resolve against whichever root
// Turbopack decides on for a given request, which breaks intermittently;
// pinning to this file's own directory removes that dependency entirely.
const config: Config = {
  content: [
    path.join(import.meta.dirname, "./src/app/**/*.{ts,tsx}"),
    path.join(import.meta.dirname, "./src/components/**/*.{ts,tsx}"),
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefcf5",
          100: "#d5f7e5",
          200: "#adeecd",
          300: "#78deae",
          400: "#42c78c",
          500: "#1fae71",
          600: "#128c5b",
          700: "#0f704b",
          800: "#10593d",
          900: "#0e4a34",
          950: "#062a1d",
        },
      },
    },
  },
  plugins: [],
};

export default config;
