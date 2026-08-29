import { Pressable, StyleSheet, Text, View } from "react-native";
import { StatusBadge } from "./StatusBadge";
import { useTheme } from "@/theme";
import { formatCurrency } from "@/utils/currency";
import type { EarningStatus } from "@/types/status";

/** Matches EarningPublic (backend/app/modules/riders/schemas.py) — same shape backs both /earnings and /payments. */
export interface TransactionCardData {
  id: string;
  amount: string | number;
  status: EarningStatus;
  /** ISO date string — already formatted by the caller (no date lib pulled in for Phase 3). */
  dateLabel: string;
  /** From a client-side join against the trip this earning belongs to (see useEarningsHistory) — null when that trip isn't in the lookup's loaded set. */
  jobTitle?: string | null;
  jobCode?: string | null;
}

interface TransactionCardProps {
  transaction: TransactionCardData;
  /** Makes the row tappable (e.g. Payments' link to Payment Details) — plain, non-interactive row when omitted. */
  onPress?: () => void;
}

export function TransactionCard({ transaction, onPress }: TransactionCardProps) {
  const { colors, spacing, typography } = useTheme();

  const content = (
    <>
      <View style={styles.info}>
        <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} numberOfLines={1}>
          {transaction.jobTitle ?? `Trip ${transaction.id.slice(0, 8)}`}
        </Text>
        {transaction.jobCode ? (
          <Text style={[typography.caption, { color: colors.textMuted }]}>{transaction.jobCode}</Text>
        ) : null}
        <Text style={[typography.caption, { color: colors.textMuted }]}>{transaction.dateLabel}</Text>
      </View>
      <View style={styles.amountCol}>
        <Text style={[typography.bodyStrong, { color: colors.accent }]}>{formatCurrency(transaction.amount)}</Text>
        <StatusBadge status={transaction.status} />
      </View>
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.row,
          { borderBottomColor: colors.border, paddingVertical: spacing.md, opacity: pressed ? 0.7 : 1 },
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View style={[styles.row, { borderBottomColor: colors.border, paddingVertical: spacing.md }]}>{content}</View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  info: {
    flex: 1,
    gap: 2,
    marginRight: 12,
  },
  amountCol: {
    alignItems: "flex-end",
    gap: 4,
  },
});
