import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import * as riderApi from "@/api/rider";
import { ApiError } from "@/api/errors";
import { useAuth } from "./AuthContext";
import type { RiderProfile, RiderProfileCreate, RiderProfileUpdate } from "@/types/rider";

type RiderProfileStatus = "idle" | "loading" | "loaded" | "missing" | "error";

interface RiderProfileContextValue {
  status: RiderProfileStatus;
  /**
   * True once this authenticated session has resolved profile status at
   * least once (loaded/missing/error) — never reset by a later
   * `refresh()`. app/_layout.tsx gates routing on THIS, not on `status`
   * directly: it must block until the first resolution (onboarding vs.
   * tabs can't be decided before then), but a background refresh
   * triggered from deep in the tree (e.g. after a KYC submission) must
   * NOT re-trigger that block — doing so would unmount the entire
   * authenticated screen tree (and anything open within it, like a
   * BottomSheet) out from under itself mid-interaction.
   */
  hasResolvedOnce: boolean;
  profile: RiderProfile | null;
  error: string | null;
  refresh: () => void;
  createProfile: (payload: RiderProfileCreate) => Promise<void>;
  updateProfile: (payload: RiderProfileUpdate) => Promise<void>;
}

const RiderProfileContext = createContext<RiderProfileContextValue | null>(null);

/**
 * Tracks whether the authenticated rider has completed RiderProfile setup.
 * GET /api/rider/profile → 404 "not_found" is the backend's real signal
 * for "no profile yet" (see RiderService.get_profile_for_user) — that
 * status is treated as "missing", not an error. app/_layout.tsx reads
 * `hasResolvedOnce`/`status` to gate (onboarding) vs (tabs).
 *
 * Only meaningful while authenticated: resets to "idle" on logout so a
 * different account logging in afterward starts clean rather than
 * showing the previous rider's cached profile for an instant.
 */
export function RiderProfileProvider({ children }: { children: ReactNode }) {
  const { status: authStatus } = useAuth();
  const [status, setStatus] = useState<RiderProfileStatus>("idle");
  const [hasResolvedOnce, setHasResolvedOnce] = useState(false);
  const [profile, setProfile] = useState<RiderProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  // "Adjusting state when a prop changes", per React's own docs — calling
  // setState directly during render (not in an effect) here so the
  // authStatus->status transition happens in the same render pass with
  // no extra committed frame, and without tripping the "no synchronous
  // setState in an effect" rule below (see the fetch effect's comment).
  const [prevAuthStatus, setPrevAuthStatus] = useState(authStatus);
  if (authStatus !== prevAuthStatus) {
    setPrevAuthStatus(authStatus);
    setHasResolvedOnce(false);
    if (authStatus === "authenticated") {
      setStatus("loading");
    } else {
      setProfile(null);
      setError(null);
      setStatus("idle");
    }
  }

  const refresh = useCallback(() => {
    setError(null);
    setStatus("loading");
  }, []);

  // Runs the actual fetch whenever `status` becomes "loading" (triggered
  // either by the render-time adjustment above, or by `refresh()`).
  // Every setState here happens after `await riderApi.getProfile()` —
  // never synchronously within the effect body — matching the pattern
  // already established in AuthContext's boot-restore effect.
  useEffect(() => {
    if (status !== "loading") return;
    let cancelled = false;

    (async () => {
      try {
        const result = await riderApi.getProfile();
        if (cancelled) return;
        setProfile(result);
        setStatus("loaded");
        setHasResolvedOnce(true);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 404) {
          setProfile(null);
          setStatus("missing");
          setHasResolvedOnce(true);
          return;
        }
        setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
        setStatus("error");
        setHasResolvedOnce(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [status]);

  const createProfile = useCallback(async (payload: RiderProfileCreate) => {
    const result = await riderApi.createProfile(payload);
    setProfile(result);
    setStatus("loaded");
  }, []);

  const updateProfile = useCallback(async (payload: RiderProfileUpdate) => {
    const result = await riderApi.updateProfile(payload);
    setProfile(result);
    setStatus("loaded");
  }, []);

  const value = useMemo<RiderProfileContextValue>(
    () => ({ status, hasResolvedOnce, profile, error, refresh, createProfile, updateProfile }),
    [status, hasResolvedOnce, profile, error, refresh, createProfile, updateProfile],
  );

  return <RiderProfileContext.Provider value={value}>{children}</RiderProfileContext.Provider>;
}

export function useRiderProfile(): RiderProfileContextValue {
  const ctx = useContext(RiderProfileContext);
  if (!ctx) throw new Error("useRiderProfile must be used within a RiderProfileProvider");
  return ctx;
}
