import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme";

type BadgeTone = "neutral" | "accent" | "danger" | "warning" | "success";

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

export function Badge({ label, tone = "neutral" }: BadgeProps) {
  const { colors, radius, spacing, typography } = useTheme();
  const toneColors: Record<BadgeTone, { bg: string; fg: string }> = {
    neutral: { bg: colors.surfaceElevated, fg: colors.textSecondary },
    accent: { bg: colors.successSurface, fg: colors.accent },
    danger: { bg: colors.dangerSurface, fg: colors.danger },
    warning: { bg: colors.warningSurface, fg: colors.warning },
    success: { bg: colors.successSurface, fg: colors.success },
  };
  const c = toneColors[tone];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: c.bg, borderRadius: radius.full, paddingHorizontal: spacing.sm },
      ]}
    >
      <Text style={[typography.label, { color: c.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingVertical: 4,
  },
});
