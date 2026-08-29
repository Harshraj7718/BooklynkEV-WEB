import Constants from "expo-constants";
import * as Notifications from "expo-notifications";

/**
 * The integration point for sending this device's push token to a
 * backend, once one exists to receive it.
 *
 * backend/app/modules/notifications/ is presently an empty scaffold
 * (see its README — "scaffolded, not implemented"), so there is no
 * endpoint to register a token with. `registerDeviceToken` fails loudly
 * rather than silently pretending to succeed, so a future real
 * integration only has to implement that backend endpoint and replace
 * this function's body with a real call to it.
 */
export class NotificationBackendNotConfiguredError extends Error {
  constructor() {
    super("No backend endpoint exists yet to register a push token — see src/services/pushRegistration.ts.");
    this.name = "NotificationBackendNotConfiguredError";
  }
}

/**
 * Real call to Expo's push service to mint a token for this device.
 * Requires an EAS `projectId` (none is configured in app.json — this
 * project has no EAS build set up) and doesn't work on web or in most
 * preview/simulator environments regardless. Returns null on any
 * failure rather than throwing — "no token available" is an expected,
 * non-fatal outcome here, and there's nowhere to send one yet anyway.
 */
export async function getExpoPushToken(): Promise<string | null> {
  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  if (!projectId) return null;
  try {
    const result = await Notifications.getExpoPushTokenAsync({ projectId });
    return result.data;
  } catch {
    return null;
  }
}

/** Reserved: never called anywhere in this app today — see NotificationBackendNotConfiguredError above. */
export async function registerDeviceToken(_token: string): Promise<never> {
  throw new NotificationBackendNotConfiguredError();
}
