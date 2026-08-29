import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "./Card";
import { Skeleton } from "./Skeleton";
import { useTheme } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

interface DashboardCardProps {
  title: string;
  icon?: IconName;
  /** Shows a skeleton placeholder instead of `children`. */
  loading?: boolean;
  /** Shows an inline error + optional Retry instead of `children`. */
  error?: string | null;
  onRetry?: () => void;
  /** Makes the whole card tappable (e.g. navigate to a detail screen) — adds a trailing chevron. */
  onPress?: () => void;
  children?: ReactNode;
}

/**
 * One building block for every Home dashboard tile (current EV, EV
 * availability, today's earnings, active trip, jobs preview) — each
 * tile owns its own loading/error/retry so one failed endpoint never
 * blocks the rest of the dashboard from rendering.
 */
export function DashboardCard({ title, icon, loading, error, onRetry, onPress, children }: DashboardCardProps) {
  const { colors, spacing, typography } = useTheme();

  const body = (
    <Card>
      <View style={[styles.headerRow, { gap: spacing.xs, marginBottom: spacing.sm }]}>
        {icon ? <Ionicons name={icon} size={16} color={colors.accent} /> : null}
        <Text style={[typography.label, { color: colors.textSecondary, flex: 1 }]}>{title}</Text>
        {onPress ? <Ionicons name="chevron-forward" size={16} color={colors.textMuted} /> : null}
      </View>

      {loading ? (
        <View style={{ gap: spacing.xs }}>
          <Skeleton height={20} width="70%" />
          <Skeleton height={14} width="45%" />
        </View>
      ) : error ? (
        <View style={{ gap: spacing.xs }}>
          <Text style={[typography.caption, { color: colors.danger }]}>{error}</Text>
          {onRetry ? (
            <Pressable onPress={onRetry} hitSlop={8} accessibilityRole="button">
              <Text style={[typography.caption, { color: colors.accent }]}>Retry</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        children
      )}
    </Card>
  );

  if (!onPress) return body;

  return (
    <Pressable onPress={onPress} disabled={loading} style={({ pressed }) => [pressed && styles.pressed]}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  pressed: {
    opacity: 0.85,
  },
});
