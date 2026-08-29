import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { queryClient } from "@/api/queryClient";
import { ErrorState, Loading, ToastProvider } from "@/components";
import { useNotificationDeepLinks } from "@/hooks/useNotificationDeepLinks";
import { AuthProvider, useAuth } from "@/store/AuthContext";
import { RiderProfileProvider, useRiderProfile } from "@/store/RiderProfileContext";
import { ThemePreferenceProvider } from "@/store/ThemePreferenceContext";
import { useTheme } from "@/theme";

/**
 * Controls how a notification is presented while the app is in the
 * foreground — real configuration, independent of whether anything
 * actually sends a notification today (see src/services/pushRegistration.ts).
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// Keep the native splash screen up through the async session-restore
// check below, instead of it auto-hiding on first paint and leaving a
// gap before the "Loading…" screen appears. Explicitly handed off once
// Navigation knows which real screen to show — see its effect below.
SplashScreen.preventAutoHideAsync().catch(() => {});

/**
 * Route-group gating via Stack.Protected, driven by real AuthContext
 * (Phase 4) and RiderProfileContext (Phase 5) state — see
 * src/store/AuthContext.tsx and src/store/RiderProfileContext.tsx.
 *
 * (onboarding) is gated on "authenticated but no RiderProfile yet";
 * (tabs) and the rest of the authenticated route surface are gated on
 * "authenticated with a RiderProfile" — an authenticated rider can only
 * ever be routed into exactly one of the two, never both, never neither.
 */
function Navigation() {
  const { status: authStatus } = useAuth();
  const { profile, hasResolvedOnce, status: profileStatus, error: profileError, refresh: refreshProfile } =
    useRiderProfile();
  const { colors } = useTheme();
  useNotificationDeepLinks();

  const isAuthenticated = authStatus === "authenticated";
  // Same "first resolution only" reasoning as the profile-gate comment
  // below — once the session/profile check has settled once (however it
  // settled), there's a real screen to show and the native splash can
  // come down; a later background refresh must never bring it back.
  const isReady = authStatus !== "loading" && !(isAuthenticated && !hasResolvedOnce);

  useEffect(() => {
    if (isReady) SplashScreen.hideAsync().catch(() => {});
  }, [isReady]);

  // Session restore (SecureStore read + optional /me call) is async —
  // render nothing routable until it resolves, so a returning user
  // never flashes the login screen before landing on their real one.
  if (authStatus === "loading") {
    return <Loading fill label="Loading…" />;
  }

  // Block only until the FIRST profile resolution for this session —
  // once known, a later background refresh() (e.g. after a KYC
  // submission deep in the tree) must never re-block and unmount the
  // whole authenticated screen tree out from under whatever's open.
  // See RiderProfileContext's `hasResolvedOnce` doc comment.
  if (isAuthenticated && !hasResolvedOnce) {
    if (profileStatus === "error") {
      return <ErrorState message={profileError ?? "Couldn't load your profile."} onRetry={refreshProfile} />;
    }
    return <Loading fill label="Loading…" />;
  }

  // Derived from `profile` itself, not `profileStatus` — `profile` stays
  // stable through a background refresh's transient "loading"/"error"
  // status (it's never cleared except on logout or a genuine 404), so
  // this guard can't flip mid-refresh and remount (onboarding) over
  // (tabs) for an instant. See RiderProfileContext.
  const hasProfile = profile !== null;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />

      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated && !hasProfile}>
        <Stack.Screen name="(onboarding)" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated && hasProfile}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="edit-profile" />
        <Stack.Screen name="vehicle" />
        <Stack.Screen name="trip" />
        <Stack.Screen name="job" />
        <Stack.Screen name="payments" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="documents" />
        <Stack.Screen name="support" />
        <Stack.Screen name="settings" />
      </Stack.Protected>
    </Stack>
  );
}

function AppRoot() {
  const { scheme } = useTheme();

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <RiderProfileProvider>
            <StatusBar style={scheme === "light" ? "dark" : "light"} />
            <Navigation />
          </RiderProfileProvider>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}

export default function RootLayout() {
  // Mounted above every useTheme() call in the tree (including AppRoot's
  // own) so a manual Settings → Theme override is available from the
  // very first render — see src/store/ThemePreferenceContext.tsx.
  return (
    <ThemePreferenceProvider>
      <AppRoot />
    </ThemePreferenceProvider>
  );
}
