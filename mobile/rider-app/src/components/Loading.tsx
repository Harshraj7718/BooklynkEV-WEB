import { StyleSheet, Text, View } from "react-native";
import { LoadingSpinner } from "./LoadingSpinner";
import { useTheme } from "@/theme";

interface LoadingProps {
  label?: string;
  /** Fills the parent container instead of sizing to content — use for full-screen loading states. */
  fill?: boolean;
}

export function Loading({ label, fill = false }: LoadingProps) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View
      style={[styles.container, { gap: spacing.md, padding: spacing.xl }, fill && styles.fill]}
      accessibilityRole="progressbar"
    >
      <LoadingSpinner />
      {label ? <Text style={[typography.caption, { color: colors.textSecondary }]}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  fill: {
    flex: 1,
  },
});
