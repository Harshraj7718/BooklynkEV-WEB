import type { NextConfig } from "next";

// This app is deployed to Vercel only (no Docker/self-hosting use case —
// see docs/vercel-deployment.md) so no "standalone" output is needed here.
//
// `turbopack.root` is pinned explicitly because this app is nested inside
// frontend/ (see docs/vercel-deployment.md) — frontend/package-lock.json
// is an ancestor lockfile, which Turbopack would otherwise pick up and
// misdetect as this app's workspace root instead of this directory,
// causing intermittent module-resolution errors (works for one request,
// 500s on the next). tailwind.config.ts's content globs are pinned to
// absolute paths for the same reason — see the comment there.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {
    root: import.meta.dirname,
  },
};

export default nextConfig;
