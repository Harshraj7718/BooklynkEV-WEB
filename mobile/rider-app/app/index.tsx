import { Redirect } from "expo-router";
import { useAuth } from "@/store/AuthContext";
import { useRiderProfile } from "@/store/RiderProfileContext";

/**
 * Entry anchor. Also where Stack.Protected (see app/_layout.tsx) sends
 * anyone denied access to a guarded route, so this always needs to
 * resolve to *something* reachable regardless of auth/profile state.
 * Only ever rendered once both AuthContext and (when authenticated)
 * RiderProfileContext have settled — RootLayout shows a loading/error
 * screen instead of the Stack until then, so the branches below never
 * see "loading"/"idle"/"error" in practice.
 *
 * (onboarding) is gated *with* the authenticated group, not the public
 * one — per the product flow, it's what a freshly-logged-in rider
 * without a complete RiderProfile sees, not a pre-login splash. So
 * signed-out users land in (auth), not onboarding.
 */
export default function Index() {
  const { status: authStatus } = useAuth();
  const { profile } = useRiderProfile();

  if (authStatus !== "authenticated") {
    return <Redirect href="/login" />;
  }

  // Route groups — the "(tabs)"/"(onboarding)" segments — are
  // organizational only and don't appear in the actual path, hence
  // "/home" and "/welcome" rather than "/(tabs)/home" etc. Keyed off
  // `profile` itself (matching app/_layout.tsx's guard), not
  // `profileStatus`, so this stays correct even if Index is ever
  // reached again during a background refresh.
  return <Redirect href={profile !== null ? "/home" : "/welcome"} />;
}
