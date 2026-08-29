import * as Haptics from "expo-haptics";

/**
 * Thin wrapper so every call site doesn't need its own try/catch —
 * expo-haptics has no web implementation (it no-ops there per Expo's
 * own docs, but wrapping defensively costs nothing and protects against
 * a real device with haptics disabled/unavailable throwing mid-flow).
 * Used at a small, deliberate set of moments — not on every tap.
 */
async function safe(fn: () => Promise<void>) {
  try {
    await fn();
  } catch {
    // Haptics are a nice-to-have; never let a failure here interrupt the action it's attached to.
  }
}

export const haptics = {
  /** A primary action succeeded (job accepted/completed, trip completed, booking confirmed, document submitted). */
  success: () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  /** An action failed with a real backend/network error. */
  error: () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
  /** A lighter tap for a lower-stakes confirmation (e.g. opening a destructive-confirm step). */
  tap: () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
};
