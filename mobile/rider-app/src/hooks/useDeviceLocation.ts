import * as Location from "expo-location";
import { useCallback, useState } from "react";

export type DeviceLocationState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "denied"; canAskAgain: boolean }
  | { status: "services-disabled" }
  | { status: "unavailable"; message: string }
  | {
      status: "ready";
      latitude: number;
      longitude: number;
      accuracyMeters: number | null;
      timestamp: number;
    };

/**
 * Real, local-only device GPS — nothing here talks to the backend.
 * There is no endpoint to upload a rider's position, no live-tracking
 * channel, and no map/routing service wired up (see COMING_SOON_FEATURES
 * in app/trip/active.tsx). This hook gets an honest, real coordinate
 * from the device's own location hardware via expo-location; it is
 * never fabricated, and it is never presented as shared with dispatch
 * or anyone else — see the disclaimer this powers on the Active Trip
 * screen.
 *
 * Background location (tracking while the app is backgrounded/killed)
 * is deliberately NOT implemented — that requires expo-task-manager, a
 * registered background task, and platform background-mode config,
 * which is a real, separate scope beyond a foreground "where am I right
 * now" reading. This hook only ever reads location in the foreground,
 * on demand.
 */
export function useDeviceLocation() {
  const [state, setState] = useState<DeviceLocationState>({ status: "idle" });

  const request = useCallback(async () => {
    setState({ status: "checking" });
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        setState({ status: "services-disabled" });
        return;
      }

      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== Location.PermissionStatus.GRANTED) {
        setState({ status: "denied", canAskAgain: permission.canAskAgain });
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.LocationAccuracy.Balanced,
      });
      setState({
        status: "ready",
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracyMeters: position.coords.accuracy,
        timestamp: position.timestamp,
      });
    } catch (err) {
      setState({
        status: "unavailable",
        message: err instanceof Error ? err.message : "Couldn't get your location.",
      });
    }
  }, []);

  return { state, request };
}
