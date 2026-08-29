import { StyleSheet, Text, View } from "react-native";
import { Button } from "./Button";
import { useTheme } from "@/theme";

interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View style={[styles.container, { gap: spacing.sm, padding: spacing.xl }]}>
      <Text style={[typography.bodyStrong, styles.center, { color: colors.textPrimary }]}>{title}</Text>
      {description ? (
        <Text style={[typography.caption, styles.center, { color: colors.textSecondary }]}>{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <View style={[styles.action, { marginTop: spacing.md }]}>
          <Button label={actionLabel} variant="secondary" onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    textAlign: "center",
  },
  action: {
    minWidth: 160,
  },
});
