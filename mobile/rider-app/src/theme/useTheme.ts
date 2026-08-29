import { useColorScheme } from "react-native";
import { useThemePreference } from "@/store/ThemePreferenceContext";
import { darkColors, lightColors, type ColorScheme } from "./colors";
import { radius, spacing } from "./spacing";
import { shadows } from "./shadows";
import { typography } from "./typography";
import { buttonVariants, inputVariants } from "./variants";

/**
 * Single source of theme values — every themed component calls this
 * instead of importing colors/typography/etc. individually, so
 * light/dark mode is one hook, not a per-component conditional.
 * Follows the device's system setting by default; Settings → Theme
 * (Phase 16) can override it via ThemePreferenceContext, mounted once
 * at the root — see app/_layout.tsx.
 */
export function useTheme() {
  const { preference } = useThemePreference();
  const systemScheme: ColorScheme = useColorScheme() === "light" ? "light" : "dark";
  const scheme: ColorScheme = preference === "system" ? systemScheme : preference;
  const colors = scheme === "light" ? lightColors : darkColors;

  return {
    scheme,
    colors,
    typography,
    spacing,
    radius,
    shadows,
    buttonVariants: buttonVariants(colors),
    inputVariants: inputVariants(colors),
  };
}

export type Theme = ReturnType<typeof useTheme>;
