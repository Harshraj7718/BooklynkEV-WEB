/**
 * Booklynk EV brand palette — mode-independent, used sparingly. The
 * neon tones (green, cyan) are accents for status/CTAs, not base UI
 * color; most surfaces come from the light/dark semantic tokens below
 * so the accents actually read as "electric" instead of the whole app
 * looking neon.
 */
export const brand = {
  electricGreen: "#00E676",
  darkGreen: "#00C853",
  electricBlue: "#00E5FF",
  neonCyan: "#18FFFF",
  white: "#FFFFFF",
  black: "#0B0F14",
} as const;

/**
 * Semantic tokens — components reference these (via useTheme()), never
 * the raw brand hex above, so light/dark is a single mapping change
 * here rather than a per-component conditional.
 */
export interface SemanticColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnAccent: string;
  accent: string;
  accentAlt: string;
  danger: string;
  dangerSurface: string;
  warning: string;
  warningSurface: string;
  success: string;
  successSurface: string;
  overlay: string;
  shimmer: string;
}

export const darkColors: SemanticColors = {
  background: "#0B0F14",
  surface: "#141A21",
  surfaceElevated: "#1B232C",
  border: "#2A333E",
  borderStrong: "#3A4250",
  textPrimary: "#FFFFFF",
  textSecondary: "#9AA5B1",
  // ~5.3:1 on background — was #6B7684 (~4.16:1, fails WCAG AA for the
  // small caption/label text this token backs everywhere).
  textMuted: "#7C8794",
  textOnAccent: "#0B0F14",
  accent: brand.electricGreen,
  accentAlt: brand.electricBlue,
  danger: "#FF5252",
  dangerSurface: "#3A1A1D",
  warning: "#FFB300",
  warningSurface: "#3A2E10",
  success: brand.electricGreen,
  successSurface: "#0F3325",
  overlay: "rgba(0, 0, 0, 0.6)",
  shimmer: "#232B34",
};

export const lightColors: SemanticColors = {
  background: "#F7F9FA",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  border: "#E3E7EA",
  borderStrong: "#C7CED4",
  textPrimary: "#0B0F14",
  textSecondary: "#4A5560",
  // ~6:1 on white/surface — was #8A94A0 (~3.1:1, fails WCAG AA for the
  // small caption/label text this token backs everywhere).
  textMuted: "#5B6472",
  textOnAccent: "#0B0F14",
  accent: brand.darkGreen,
  accentAlt: "#0091A8",
  danger: "#D32F2F",
  dangerSurface: "#FCE8E8",
  warning: "#B26A00",
  warningSurface: "#FFF3DE",
  success: brand.darkGreen,
  successSurface: "#E3F8ED",
  overlay: "rgba(11, 15, 20, 0.5)",
  shimmer: "#EDF0F2",
};

export type ColorScheme = "light" | "dark";
