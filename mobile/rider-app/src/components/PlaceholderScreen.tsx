import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme";

interface PlaceholderScreenProps {
  title: string;
  description?: string;
}

/**
 * Phase 2 placeholder — routes not yet given a polished Phase 3 screen
 * (or not yet wired to real data) render this. Not meant to survive
 * indefinitely; it exists so navigation can be fully tested before
 * every screen has real content.
 */
export function PlaceholderScreen({ title, description }: PlaceholderScreenProps) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, gap: spacing.sm, padding: spacing.xl },
      ]}
    >
      <Text style={[typography.h1, styles.center, { color: colors.textPrimary }]}>{title}</Text>
      {description ? (
        <Text style={[typography.caption, styles.center, { color: colors.textSecondary }]}>{description}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    textAlign: "center",
  },
});
