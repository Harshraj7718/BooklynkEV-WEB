import { Platform } from "react-native";

// System fonts — no custom font loading in Phase 3. Swap the family
// here later if a brand typeface is added; nothing else needs to change.
const fontFamily = Platform.select({
  ios: "System",
  android: "sans-serif",
  default: "System",
});

/**
 * Font metrics only — no color. Color is a theme (light/dark) concern,
 * applied separately by components via useTheme().colors, so the same
 * typography scale works in both modes.
 */
export const typography = {
  fontFamily,
  display: { fontSize: 32, fontWeight: "700" as const, lineHeight: 40 },
  h1: { fontSize: 24, fontWeight: "700" as const, lineHeight: 32 },
  h2: { fontSize: 20, fontWeight: "600" as const, lineHeight: 28 },
  h3: { fontSize: 17, fontWeight: "600" as const, lineHeight: 24 },
  body: { fontSize: 16, fontWeight: "400" as const, lineHeight: 24 },
  bodyStrong: { fontSize: 16, fontWeight: "600" as const, lineHeight: 24 },
  caption: { fontSize: 13, fontWeight: "400" as const, lineHeight: 18 },
  label: { fontSize: 12, fontWeight: "600" as const, lineHeight: 16, letterSpacing: 0.4 },
  numeric: { fontSize: 28, fontWeight: "700" as const, lineHeight: 34 },
} as const;

export type TypographyToken = keyof typeof typography;
