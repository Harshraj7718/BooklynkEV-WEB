import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, ErrorState, StatusBadge } from "@/components";
import { useTheme } from "@/theme";
import { formatCurrency } from "@/utils/currency";
import type { EarningStatus } from "@/types/status";

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function PaymentDetailsScreen() {
  const { colors, radius, spacing, typography } = useTheme();
  const params = useLocalSearchParams<{
    id: string;
    amount?: string;
    status?: EarningStatus;
    createdAt?: string;
    paidAt?: string;
    jobTitle?: string;
    jobCode?: string;
  }>();

  // No GET /api/rider/payments/{id} exists (only the paginated list) —
  // filled from the params the Payments list row passed, same pattern
  // as trip/job details.
  if (!params.id || !params.amount || !params.status || !params.createdAt) {
    return <ErrorState message="This payment link is invalid or incomplete." />;
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <Stack.Screen options={{ title: "Payment details" }} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card style={styles.heroCard}>
          <View style={[styles.heroIcon, { backgroundColor: colors.successSurface, borderRadius: radius.lg }]}>
            <Ionicons name="wallet" size={44} color={colors.accent} />
          </View>
          <Text style={[typography.h1, styles.center, { color: colors.textPrimary, marginTop: spacing.md }]}>
            {formatCurrency(params.amount)}
          </Text>
          <View style={{ marginTop: spacing.xs }}>
            <StatusBadge status={params.status} />
          </View>
        </Card>

        <Card>
          <Text style={[typography.label, { color: colors.textSecondary }]}>For</Text>
          <Text style={[typography.bodyStrong, { color: colors.textPrimary, marginTop: spacing.xs }]}>
            {params.jobTitle ?? `Trip settlement`}
          </Text>
          {params.jobCode ? (
            <Text style={[typography.caption, { color: colors.textMuted, marginTop: 2 }]}>{params.jobCode}</Text>
          ) : null}
        </Card>

        <Card>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Payment details</Text>
          <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
            <SpecRow label="Amount" value={formatCurrency(params.amount)} />
            {params.paidAt ? <SpecRow label="Paid on" value={formatDateTime(params.paidAt)} /> : null}
            <SpecRow label="Recorded on" value={formatDateTime(params.createdAt)} />
            <SpecRow label="Payment ID" value={params.id} />
          </View>
        </Card>

        <Text style={[typography.caption, styles.center, { color: colors.textMuted }]}>
          Paid directly by Booklynk EV — no third-party payment gateway is involved in this transaction yet.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.specRow}>
      <Text style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[typography.body, { color: colors.textPrimary }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  heroCard: { alignItems: "center" },
  heroIcon: { width: 88, height: 88, alignItems: "center", justifyContent: "center" },
  specRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
