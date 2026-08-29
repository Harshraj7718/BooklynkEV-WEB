import * as Notifications from "expo-notifications";
import { useCallback, useEffect, useState } from "react";

export type NotificationPermissionState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "denied"; canAskAgain: boolean }
  | { status: "unavailable"; message: string }
  | { status: "granted" };

/**
 * Real device-level permission flow via expo-notifications — works
 * independently of whether a backend exists to send anything (it's
 * just "will the OS let this app show notifications"). Checks the
 * existing permission on mount without prompting; `request()` is the
 * one that actually shows the OS prompt, same idle/checking/denied/
 * unavailable/granted shape as useDeviceLocation (Phase 11).
 */
export function useNotificationPermission() {
  const [state, setState] = useState<NotificationPermissionState>({ status: "idle" });

  useEffect(() => {
    let cancelled = false;
    Notifications.getPermissionsAsync()
      .then((permission) => {
        if (!cancelled && permission.granted) setState({ status: "granted" });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const request = useCallback(async () => {
    setState({ status: "checking" });
    try {
      const permission = await Notifications.requestPermissionsAsync();
      if (permission.granted) {
        setState({ status: "granted" });
        return;
      }
      setState({ status: "denied", canAskAgain: permission.canAskAgain });
    } catch (err) {
      setState({
        status: "unavailable",
        message: err instanceof Error ? err.message : "Couldn't request notification permission.",
      });
    }
  }, []);

  return { state, request };
}
