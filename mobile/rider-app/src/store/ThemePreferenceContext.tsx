import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getStoredThemePreference, setStoredThemePreference } from "@/services/secureStorage";

export const THEME_PREFERENCES = ["system", "light", "dark"] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

interface ThemePreferenceContextValue {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}

const ThemePreferenceContext = createContext<ThemePreferenceContextValue>({
  preference: "system",
  setPreference: () => {},
});

/**
 * Mounted once at the root (see app/_layout.tsx), above every
 * useTheme() call site — src/theme/useTheme.ts reads this context and
 * falls back to the device's OS setting when preference is "system"
 * (or before the persisted value has loaded). Persisted via
 * secureStorage so it survives app restarts on a real device; see that
 * file's own note about why this doesn't survive a page reload in this
 * web dev preview specifically (expo-secure-store has no web backing).
 */
export function ThemePreferenceProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>("system");

  useEffect(() => {
    let cancelled = false;
    getStoredThemePreference()
      .then((stored) => {
        if (!cancelled && stored && (THEME_PREFERENCES as readonly string[]).includes(stored)) {
          setPreferenceState(stored as ThemePreference);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  function setPreference(next: ThemePreference) {
    setPreferenceState(next);
    setStoredThemePreference(next).catch(() => {});
  }

  return (
    <ThemePreferenceContext.Provider value={{ preference, setPreference }}>{children}</ThemePreferenceContext.Provider>
  );
}

export function useThemePreference() {
  return useContext(ThemePreferenceContext);
}
