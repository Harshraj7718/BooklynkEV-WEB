import nextConfig from "eslint-config-next";

// portals/* are 5 separate, self-contained Next.js apps (own package.json,
// own tsconfig, own node_modules) nested here only for repo layout — see
// docs/vercel-deployment.md. Each lints itself independently; excluded here
// so `eslint .` from frontend/ doesn't also sweep up their files.
const eslintConfig = [{ ignores: ["portals/**"] }, ...nextConfig];

export default eslintConfig;
