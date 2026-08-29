import { useState } from "react";
import { useToast } from "@/components";
import { useAuth } from "@/store/AuthContext";
import { haptics } from "@/utils/haptics";

/**
 * Shared logout confirm flow — used by both Profile and Settings, which
 * each have their own "Log out" row. Matches the inline-confirm-card
 * pattern already established for other consequential actions (Complete
 * job, Return EV): a tap opens a confirm step rather than firing
 * immediately.
 */
export function useLogoutFlow() {
  const { logout } = useAuth();
  const { show } = useToast();
  const [confirming, setConfirming] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  function requestLogout() {
    haptics.tap();
    setConfirming(true);
  }

  function cancelLogout() {
    setConfirming(false);
  }

  async function confirmLogout() {
    setLoggingOut(true);
    try {
      await logout();
      // Stack.Protected (app/_layout.tsx) reacts to the status change and swaps to (auth) automatically.
    } catch {
      show("Couldn't log out — please try again.", "danger");
      setLoggingOut(false);
      setConfirming(false);
    }
  }

  return { confirming, loggingOut, requestLogout, cancelLogout, confirmLogout };
}
