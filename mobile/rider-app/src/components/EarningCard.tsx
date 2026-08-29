import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme";
import { formatCurrency } from "@/utils/currency";

interface EarningCardProps {
  label: string;
  amount: string | number;
  /** e.g. trip count for the period — optional secondary line. */
  meta?: string;
  icon?: keyof typeof Ionicons.glyphMap;
}

/** Dashboard-style summary tile — for a single earning record row, use TransactionCard instead. */
export function EarningCard({ label, amount, meta, icon = "trending-up" }: EarningCardProps) {
  const { colors, radius, spacing, shadows, typography } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding: spacing.lg,
          gap: spacing.sm,
          ...shadows.sm,
        },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[typography.label, { color: colors.textSecondary }]}>{label}</Text>
        <Ionicons name={icon} size={18} color={colors.accent} />
      </View>
      <Text style={[typography.numeric, { color: colors.textPrimary }]}>{formatCurrency(amount)}</Text>
      {meta ? <Text style={[typography.caption, { color: colors.textMuted }]}>{meta}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
