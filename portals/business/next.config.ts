import type { NextConfig } from "next";

// This app is deployed to Vercel only (no Docker/self-hosting use case —
// see docs/vercel-deployment.md) so no "standalone" output is needed here.
const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
