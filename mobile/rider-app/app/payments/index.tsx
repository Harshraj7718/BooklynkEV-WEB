import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";
import { Card, DashboardCard, EmptyState, ErrorState, ListSkeleton, LoadingSpinner, StatusBadge, TransactionCard } from "@/components";
import { riderQueryKeys } from "@/api/queryClient";
import { useCurrentVehicle } from "@/hooks/useCurrentVehicle";
import { usePaymentHistory, type PaymentWithTrip } from "@/hooks/usePaymentHistory";
import { useTheme } from "@/theme";
import { getErrorMessage } from "@/utils/apiError";

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function PaymentsScreen() {
  const { colors, spacing, typography } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const currentVehicle = useCurrentVehicle();
  const history = usePaymentHistory();

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: riderQueryKeys.currentVehicle }),
        queryClient.invalidateQueries({ queryKey: riderQueryKeys.paymentsHistoryList }),
        queryClient.invalidateQueries({ queryKey: riderQueryKeys.tripsLookup }),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }

  function openDetails(p: PaymentWithTrip) {
    router.push({
      pathname: "/payments/[id]",
      params: {
        id: p.id,
        amount: p.amount,
        status: p.status,
        createdAt: p.created_at,
        ...(p.paid_at ? { paidAt: p.paid_at } : {}),
        ...(p.jobTitle ? { jobTitle: p.jobTitle } : {}),
        ...(p.jobCode ? { jobCode: p.jobCode } : {}),
      },
    });
  }

  function toTransaction(p: PaymentWithTrip) {
    return {
      id: p.id,
      amount: p.amount,
      status: p.status,
      dateLabel: formatDateTime(p.paid_at ?? p.created_at),
      jobTitle: p.jobTitle,
      jobCode: p.jobCode,
    };
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["top"]}>
      <FlatList
        data={history.payments}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.accent} />
        }
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.xs, flexGrow: 1 }}
        ListHeaderComponent={
          <View style={{ gap: spacing.lg, marginBottom: spacing.lg }}>
            <Text style={[typography.h1, { color: colors.textPrimary }]}>Payments</Text>

            <Card>
              <View style={[styles.titleRow, { gap: spacing.sm }]}>
                <Ionicons name="checkmark-circle-outline" size={18} color={colors.accent} />
                <Text style={[typography.label, { color: colors.textSecondary, flex: 1 }]}>
                  Outstanding payments
                </Text>
              </View>
              <Text style={[typography.bodyStrong, { color: colors.textPrimary, marginTop: spacing.sm }]}>
                Nothing outstanding
              </Text>
              <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>
                Booklynk EV doesn&apos;t currently charge riders for anything — there&apos;s no rider-facing fee,
                rental charge, or balance to track yet, so this isn&apos;t a real ledger resolving to zero, just
                nothing to owe.
              </Text>
            </Card>

            <DashboardCard
              title="Booking payment status"
              icon="car-sport"
              loading={currentVehicle.isPending}
              error={currentVehicle.isError ? getErrorMessage(currentVehicle.error) : null}
              onRetry={() => currentVehicle.refetch()}
            >
              {currentVehicle.data ? (
                <View style={{ gap: spacing.xs }}>
                  <View style={[styles.titleRow, { gap: spacing.sm }]}>
                    <Text style={[typography.bodyStrong, { color: colors.textPrimary, flex: 1 }]} numberOfLines={1}>
                      {currentVehicle.data.vehicle.model_name}
                    </Text>
                    <StatusBadge status={currentVehicle.data.status} />
                  </View>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>
                    No payment is required for this booking — EV rentals are currently free while payment gateway
                    integration is pending.
                  </Text>
                </View>
              ) : (
                <Text style={[typography.caption, { color: colors.textMuted }]}>No active EV booking right now.</Text>
              )}
            </DashboardCard>

            <Card>
              <View style={[styles.titleRow, { gap: spacing.sm }]}>
                <Ionicons name="construct-outline" size={18} color={colors.warning} />
                <Text style={[typography.label, { color: colors.textSecondary, flex: 1 }]}>Payment gateway</Text>
              </View>
              <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>
                Not integrated yet. The backend&apos;s payments module is a structural placeholder with no real
                endpoints, so this app has no card form and never collects or stores card, CVV, or bank details —
                there&apos;s nowhere legitimate to send them. See src/services/paymentGateway.ts for the
                integration point reserved for when a real gateway is wired up.
              </Text>
            </Card>

            <View>
              <Text style={[typography.h2, { color: colors.textPrimary, marginBottom: spacing.md }]}>
                Payment history
              </Text>
              <Text style={[typography.caption, { color: colors.textMuted, marginBottom: spacing.md }]}>
                Payouts the platform has made to you — the only payment flow the backend supports today. For a
                fuller earnings breakdown, see the Earnings tab.
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <TransactionCard transaction={toTransaction(item)} onPress={() => openDetails(item)} />
        )}
        ListEmptyComponent={
          history.isLoading ? (
            <ListSkeleton count={3} />
          ) : history.isError ? (
            <ErrorState message={getErrorMessage(history.error)} onRetry={() => history.refetch()} />
          ) : (
            <EmptyState title="No payments yet" description="Complete a job to receive your first payout." />
          )
        }
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (history.hasNextPage && !history.isFetchingNextPage) history.fetchNextPage();
        }}
        ListFooterComponent={
          history.isFetchingNextPage ? (
            <View style={{ paddingVertical: spacing.lg }}>
              <LoadingSpinner />
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  titleRow: { flexDirection: "row", alignItems: "center" },
});
