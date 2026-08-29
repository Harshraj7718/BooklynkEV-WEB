import { Platform } from "react-native";

/**
 * Subtle by design — the brief calls for "subtle shadows," not
 * skeuomorphic depth. `elevation` (Android) and the shadow* props (iOS)
 * are intentionally modest; nothing here should read as a heavy drop
 * shadow. Colors are dark-friendly by default (a light shadow tint on
 * a dark background just looks like noise) — call sites in light mode
 * still read fine since these are low-opacity.
 */
function shadow(elevation: number, opacity: number, radius: number) {
  return Platform.select({
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: Math.ceil(elevation / 2) },
      shadowOpacity: opacity,
      shadowRadius: radius,
    },
    android: { elevation },
    default: {},
  });
}

export const shadows = {
  none: {},
  sm: shadow(2, 0.18, 4),
  md: shadow(4, 0.22, 8),
  lg: shadow(8, 0.28, 16),
} as const;

export type ShadowToken = keyof typeof shadows;
