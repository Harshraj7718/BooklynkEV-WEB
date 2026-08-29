import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { IconButton } from "./IconButton";
import { useTheme } from "@/theme";

interface HeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
}

/**
 * In-content screen header — for screens that render their own header
 * inside the page (e.g. with a subtitle or custom right-side action)
 * instead of relying on the native Stack header. Not used everywhere;
 * plain screens keep the native header configured in each route's
 * _layout.tsx.
 */
export function Header({ title, subtitle, onBack, right }: HeaderProps) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View style={[styles.row, { paddingHorizontal: spacing.lg, paddingVertical: spacing.md }]}>
      {onBack ? (
        <IconButton icon="chevron-back" accessibilityLabel="Go back" onPress={onBack} />
      ) : (
        <View style={styles.spacer} />
      )}
      <View style={styles.titleBlock}>
        <Text style={[typography.h2, styles.center, { color: colors.textPrimary }]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[typography.caption, styles.center, { color: colors.textSecondary }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.spacer}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  titleBlock: {
    flex: 1,
  },
  center: {
    textAlign: "center",
  },
  spacer: {
    width: 44,
    alignItems: "flex-end",
  },
});
