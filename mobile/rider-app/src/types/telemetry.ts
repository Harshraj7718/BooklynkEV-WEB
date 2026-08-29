/**
 * Architecture reservation only — none of this is backed by a real
 * endpoint. The backend's EVAsset model has no battery/range/location/
 * lock-state columns at all (see backend/app/modules/investors/models.py)
 * and there is no IoT/telemetry module anywhere in the codebase (it
 * isn't even in the 15 scaffolded modules — see docs/architecture.md).
 *
 * This type exists so a future phase that adds real hardware/telemetry
 * integration has a stable shape to fill in without the UI needing a
 * redesign. Nothing in this app ever constructs a value of this type —
 * every screen that would show this data instead renders an honest
 * "Coming soon" state (see COMING_SOON_FEATURES in app/vehicle/current.tsx).
 * Do not populate this with fabricated numbers.
 */
export interface VehicleTelemetry {
  batteryPercent: number | null;
  rangeKm: number | null;
  lockStatus: "locked" | "unlocked" | null;
  location: { latitude: number; longitude: number } | null;
  /** ISO 8601 — when this reading was taken, once a real source exists. */
  updatedAt: string | null;
}

/** Reserved for a future QR/BLE unlock flow — no backend support exists yet. */
export type VehicleUnlockMethod = "qr" | "remote";

/**
 * Architecture reservation for live trip tracking (Phase 11) — same
 * rules as VehicleTelemetry above: never populated with fabricated
 * data. The rider's own device CAN get a real GPS reading locally (see
 * useDeviceLocation.ts, which does), but none of the fields below exist
 * server-side: there's no endpoint to upload that reading, no route/
 * distance/duration computation service, and no live-map rendering
 * wired up (no map library is installed). See COMING_SOON_FEATURES in
 * app/trip/active.tsx for the honest UI state this backs.
 */
export interface TripTracking {
  /** Whether the device's real GPS reading is ever sent anywhere beyond this screen — always false today. */
  sharedWithDispatch: boolean;
  routePolyline: unknown | null;
  distanceKm: number | null;
  durationMinutes: number | null;
}
