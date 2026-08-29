import { useMemo, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";
import { DashboardCard, EmptyState, ErrorState, ListSkeleton, LoadingSpinner, TransactionCard } from "@/components";
import { riderQueryKeys } from "@/api/queryClient";
import { useEarningsHistory, type EarningWithTrip } from "@/hooks/useEarningsHistory";
import { useEarningsList } from "@/hooks/useEarningsList";
import { useEarningsSummary } from "@/hooks/useEarningsSummary";
import { useTheme } from "@/theme";
import { formatCurrency } from "@/utils/currency";
import { getErrorMessage } from "@/utils/apiError";
import { isThisMonth, isThisWeek, isToday } from "@/utils/date";

type DateFilter = "ALL" | "TODAY" | "WEEK" | "MONTH";

const DATE_FILTERS: { label: string; value: DateFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Today", value: "TODAY" },
  { label: "This week", value: "WEEK" },
  { label: "This month", value: "MONTH" },
];

function matchesFilter(isoDate: string, filter: DateFilter): boolean {
  if (filter === "TODAY") return isToday(isoDate);
  if (filter === "WEEK") return isThisWeek(isoDate);
  if (filter === "MONTH") return isThisMonth(isoDate);
  return true;
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function EarningsScreen() {
  const { colors, radius, spacing, typography } = useTheme();
  const queryClient = useQueryClient();
  const [dateFilter, setDateFilter] = useState<DateFilter>("ALL");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const recent = useEarningsList();
  const summary = useEarningsSummary();
  const history = useEarningsHistory();

  // No daily/weekly/monthly aggregation endpoint exists — these three
  // are derived client-side from `recent` (up to the 100 most recent
  // earnings). "Total earnings" below never goes through this path —
  // it's the real backend-computed all-time sum (see useEarningsSummary).
  const todayTotal = useMemo(() => {
    if (!recent.data) return null;
    return recent.data.items.filter((e) => isToday(e.created_at)).reduce((sum, e) => sum + Number(e.amount), 0);
  }, [recent.data]);

  const weekTotal = useMemo(() => {
    if (!recent.data) return null;
    return recent.data.items.filter((e) => isThisWeek(e.created_at)).reduce((sum, e) => sum + Number(e.amount), 0);
  }, [recent.data]);

  const monthTotal = useMemo(() => {
    if (!recent.data) return null;
    return recent.data.items.filter((e) => isThisMonth(e.created_at)).reduce((sum, e) => sum + Number(e.amount), 0);
  }, [recent.data]);

  const visibleHistory = useMemo(
    () => history.earnings.filter((e) => matchesFilter(e.created_at, dateFilter)),
    [history.earnings, dateFilter],
  );

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: riderQueryKeys.earnings }),
        queryClient.invalidateQueries({ queryKey: riderQueryKeys.earningsSummary }),
        queryClient.invalidateQueries({ queryKey: riderQueryKeys.earningsHistoryList }),
        queryClient.invalidateQueries({ queryKey: riderQueryKeys.tripsLookup }),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }

  function toTransaction(e: EarningWithTrip) {
    return {
      id: e.id,
      amount: e.amount,
      status: e.status,
      dateLabel: formatDateTime(e.created_at),
      jobTitle: e.jobTitle,
      jobCode: e.jobCode,
    };
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["top"]}>
      <FlatList
        data={visibleHistory}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.accent} />
        }
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.xs, flexGrow: 1 }}
        ListHeaderComponent={
          <View style={{ gap: spacing.lg, marginBottom: spacing.lg }}>
            <Text style={[typography.h1, { color: colors.textPrimary }]}>Earnings</Text>

            <View style={[styles.row, { gap: spacing.md }]}>
              <DashboardCard
                title="Today"
                icon="trending-up"
                loading={recent.isPending}
                error={recent.isError ? getErrorMessage(recent.error) : null}
                onRetry={() => recent.refetch()}
              >
                <Text style={[typography.numeric, { color: colors.textPrimary }]}>
                  {formatCurrency(todayTotal ?? 0)}
                </Text>
              </DashboardCard>
              <DashboardCard
                title="This week"
                icon="calendar-outline"
                loading={recent.isPending}
                error={recent.isError ? getErrorMessage(recent.error) : null}
                onRetry={() => recent.refetch()}
              >
                <Text style={[typography.numeric, { color: colors.textPrimary }]}>
                  {formatCurrency(weekTotal ?? 0)}
                </Text>
              </DashboardCard>
            </View>

            <View style={[styles.row, { gap: spacing.md }]}>
              <DashboardCard
                title="This month"
                icon="calendar"
                loading={recent.isPending}
                error={recent.isError ? getErrorMessage(recent.error) : null}
                onRetry={() => recent.refetch()}
              >
                <Text style={[typography.numeric, { color: colors.textPrimary }]}>
                  {formatCurrency(monthTotal ?? 0)}
                </Text>
              </DashboardCard>
              <DashboardCard
                title="Total earnings"
                icon="wallet"
                loading={summary.isPending}
                error={summary.isError ? getErrorMessage(summary.error) : null}
                onRetry={() => summary.refetch()}
              >
                <Text style={[typography.numeric, { color: colors.textPrimary }]}>
                  {formatCurrency(summary.data?.total_earned ?? 0)}
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  {summary.data?.trip_count ?? 0} trips
                </Text>
              </DashboardCard>
            </View>

            <View>
              <Text style={[typography.h2, { color: colors.textPrimary, marginBottom: spacing.md }]}>History</Text>
              <View style={[styles.filterRow, { gap: spacing.sm }]}>
                {DATE_FILTERS.map((f) => {
                  const active = dateFilter === f.value;
                  return (
                    <Pressable
                      key={f.value}
                      onPress={() => setDateFilter(f.value)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={[
                        styles.filterChip,
                        {
                          borderRadius: radius.full,
                          paddingHorizontal: spacing.md,
                          backgroundColor: active ? colors.accent : colors.surface,
                          borderColor: active ? colors.accent : colors.border,
                        },
                      ]}
                    >
                      <Text style={[typography.caption, { color: active ? colors.textOnAccent : colors.textSecondary }]}>
                        {f.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        }
        renderItem={({ item }) => <TransactionCard transaction={toTransaction(item)} />}
        ListEmptyComponent={
          history.isLoading ? (
            <ListSkeleton count={3} />
          ) : history.isError ? (
            <ErrorState message={getErrorMessage(history.error)} onRetry={() => history.refetch()} />
          ) : (
            <EmptyState
              title={dateFilter === "ALL" ? "No earnings yet" : "Nothing in this period"}
              description={
                dateFilter === "ALL"
                  ? "Complete a job to see your first earning here."
                  : "Try a different date filter, or check All."
              }
            />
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
  row: { flexDirection: "row" },
  filterRow: { flexDirection: "row", flexWrap: "wrap" },
  filterChip: { height: 36, alignItems: "center", justifyContent: "center", borderWidth: 1 },
});
