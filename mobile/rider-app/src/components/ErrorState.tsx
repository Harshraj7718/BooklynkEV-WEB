import { StyleSheet, Text, View } from "react-native";
import { Button } from "./Button";
import { useTheme } from "@/theme";

interface ErrorStateProps {
  /** Defaults to "Unable to load this" — pass something like "Booking failed" when this represents a failed action rather than a failed read. */
  title?: string;
  /** User-facing message only — never render a raw backend error/stack trace here. */
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ title = "Unable to load this", message = "Something went wrong.", onRetry }: ErrorStateProps) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View style={[styles.container, { gap: spacing.sm, padding: spacing.xl }]} accessibilityRole="alert">
      <Text style={[typography.bodyStrong, styles.center, { color: colors.danger }]}>{title}</Text>
      <Text style={[typography.caption, styles.center, { color: colors.textSecondary }]}>{message}</Text>
      {onRetry ? (
        <View style={[styles.action, { marginTop: spacing.md }]}>
          <Button label="Retry" variant="outline" onPress={onRetry} />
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
