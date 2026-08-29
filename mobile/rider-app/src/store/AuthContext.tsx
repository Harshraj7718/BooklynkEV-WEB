import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import * as authApi from "@/api/auth";
import { setSessionExpiredHandler } from "@/api/client";
import { ApiError } from "@/api/errors";
import { queryClient } from "@/api/queryClient";
import { clearStoredTokens, getStoredTokens, setStoredTokens } from "@/services/secureStorage";
import type { RegisterRequest, TokenPairResponse, UserPublic } from "@/types/auth";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthContextValue {
  status: AuthStatus;
  user: UserPublic | null;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * This app is RIDER-only (see README / project spec) — the backend has
 * no client-facing role selector on register, but *any* account can
 * attempt to log in here (an Investor/Admin/etc. typing their real
 * credentials into this app is a legitimate thing that will happen).
 * `assertRiderRole` is the one place that boundary is enforced: never
 * trust the client, but here the "client" is also the backend response
 * itself post-auth — the actual authorization backend-side is still
 * untouched and independent of this check.
 */
function assertRiderRole(user: UserPublic): void {
  if (user.role !== "RIDER") {
    throw new ApiError(
      "This app is only for Rider accounts. Please use a Rider account to continue.",
      403,
      "wrong_role",
    );
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<UserPublic | null>(null);

  const handleAuthenticated = useCallback(async (tokens: TokenPairResponse) => {
    assertRiderRole(tokens.user);
    await setStoredTokens({ accessToken: tokens.access_token, refreshToken: tokens.refresh_token });
    setUser(tokens.user);
    setStatus("authenticated");
  }, []);

  const clearSession = useCallback(async () => {
    await clearStoredTokens();
    // Server-state cache (react-query) is keyed generically, not per
    // user — without this, a different rider logging in right after
    // would briefly see the previous rider's cached dashboard data.
    queryClient.clear();
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  // Boot: restore a session from stored tokens, if any. Calling /me
  // (rather than just trusting the stored tokens blindly) also
  // transparently exercises the refresh flow via the client's response
  // interceptor if the access token has expired since last launch.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const tokens = await getStoredTokens();
      if (!tokens) {
        if (!cancelled) setStatus("unauthenticated");
        return;
      }
      try {
        const currentUser = await authApi.getCurrentUser();
        assertRiderRole(currentUser);
        if (!cancelled) {
          setUser(currentUser);
          setStatus("authenticated");
        }
      } catch {
        if (!cancelled) await clearSession();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  // The API client calls this if a background token refresh fails while
  // already inside the app (session genuinely expired mid-use) — see
  // src/api/client.ts.
  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
      setStatus("unauthenticated");
    });
    return () => setSessionExpiredHandler(null);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const tokens = await authApi.login({ email, password });
      await handleAuthenticated(tokens);
    },
    [handleAuthenticated],
  );

  const register = useCallback(
    async (payload: RegisterRequest) => {
      const tokens = await authApi.register(payload);
      await handleAuthenticated(tokens);
    },
    [handleAuthenticated],
  );

  const logout = useCallback(async () => {
    const tokens = await getStoredTokens();
    if (tokens) {
      // Best-effort — logout is idempotent server-side, and the user is
      // logged out locally either way even if this call fails offline.
      try {
        await authApi.logout({ refresh_token: tokens.refreshToken });
      } catch {
        // Intentionally ignored — see comment above.
      }
    }
    await clearSession();
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, login, register, logout }),
    [status, user, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
