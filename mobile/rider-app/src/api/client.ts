import axios, { AxiosHeaders, create, type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { clearStoredTokens, getAccessToken, getStoredTokens, setStoredTokens } from "@/services/secureStorage";
import type { RefreshResponse } from "@/types/auth";
import { ApiError } from "./errors";

// Falling back to localhost is only ever acceptable in local dev — a
// production/preview build with EXPO_PUBLIC_API_URL unset must fail
// loudly at startup instead of silently shipping pointed at localhost.
// See .env.example and eas.json (each build profile sets this).
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? (__DEV__ ? "http://localhost:8000" : undefined);

if (!API_BASE_URL) {
  throw new Error(
    "EXPO_PUBLIC_API_URL is not set. This is required outside local development — see .env.example and eas.json.",
  );
}

export const apiClient = create({
  baseURL: API_BASE_URL,
});

// Requests to these paths never carry (or need) a Bearer token, and must
// never trigger the refresh-and-retry flow below on failure — refresh
// itself failing there would otherwise recurse.
const AUTH_EXEMPT_PATHS = ["/api/auth/register", "/api/auth/login", "/api/auth/refresh"];

function isExempt(url: string | undefined): boolean {
  return !!url && AUTH_EXEMPT_PATHS.some((path) => url.includes(path));
}

apiClient.interceptors.request.use(async (config) => {
  if (isExempt(config.url)) return config;
  const token = await getAccessToken();
  if (token) {
    config.headers = config.headers ?? new AxiosHeaders();
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

/**
 * Invoked once, and only once, when a refresh attempt itself fails —
 * i.e. the session is truly over, not just the access token expiring.
 * AuthContext registers itself here (see src/store/AuthContext.tsx) so
 * this module-level client can trigger a real logout without a
 * circular import between the API layer and the auth state layer.
 */
let onSessionExpired: (() => void) | null = null;
export function setSessionExpiredHandler(handler: (() => void) | null): void {
  onSessionExpired = handler;
}

// Multiple requests can 401 at once (e.g. several screens fetching in
// parallel right as the access token expires) — share one in-flight
// refresh instead of firing a refresh call per failed request.
let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const tokens = await getStoredTokens();
      if (!tokens) throw new Error("No refresh token available");

      const response = await axios.post<RefreshResponse>(
        `${API_BASE_URL}/api/auth/refresh`,
        { refresh_token: tokens.refreshToken },
      );
      await setStoredTokens({
        accessToken: response.data.access_token,
        refreshToken: response.data.refresh_token,
      });
      return response.data.access_token;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableConfig | undefined;
    const status = error.response?.status;

    const shouldAttemptRefresh = status === 401 && config && !config._retried && !isExempt(config.url);

    if (shouldAttemptRefresh) {
      config._retried = true;
      try {
        const newAccessToken = await refreshAccessToken();
        config.headers = config.headers ?? new AxiosHeaders();
        config.headers.set("Authorization", `Bearer ${newAccessToken}`);
        return apiClient.request(config);
      } catch {
        await clearStoredTokens();
        onSessionExpired?.();
        return Promise.reject(new ApiError("Your session has expired. Please log in again.", 401, "session_expired"));
      }
    }

    return Promise.reject(ApiError.fromAxiosError(error));
  },
);
