/**
 * Public (browser-exposed) environment configuration.
 * Only NEXT_PUBLIC_* vars are readable client-side; keep secrets server-only.
 */
export const env = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000",
} as const;
