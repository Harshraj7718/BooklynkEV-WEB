import { useRouter } from "expo-router";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EmptyState, ErrorState, ListSkeleton, LoadingSpinner, StatusBadge } from "@/components";
import { useTripHistory } from "@/hooks/useTripHistory";
import { useTheme } from "@/theme";
import { formatCurrency } from "@/utils/currency";
import { getErrorMessage } from "@/utils/apiError";
import type { Trip } from "@/types/trip";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function TripHistoryScreen() {
  const { colors, radius, spacing, shadows, typography } = useTheme();
  const router = useRouter();
  const history = useTripHistory();

  if (history.isLoading) {
    return <ListSkeleton />;
  }

  if (history.isError) {
    return <ErrorState message={getErrorMessage(history.error)} onRetry={() => history.refetch()} />;
  }

  function openTrip(trip: Trip) {
    router.push({
      pathname: "/trip/[id]",
      params: {
        id: trip.id,
        jobCode: trip.job_code,
        jobTitle: trip.job_title,
        pickupLocation: trip.pickup_location,
        dropoffLocation: trip.dropoff_location,
        fareAmount: trip.fare_amount,
        status: trip.status,
        completedAt: trip.completed_at,
      },
    });
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <FlatList
        data={history.trips}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        refreshControl={
          <RefreshControl refreshing={history.isRefetching} onRefresh={() => history.refetch()} tintColor={colors.accent} />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => openTrip(item)}
            style={({ pressed }) => [
              {
                backgroundColor: colors.surface,
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: colors.border,
                padding: spacing.lg,
                gap: spacing.sm,
                opacity: pressed ? 0.85 : 1,
                ...shadows.sm,
              },
            ]}
          >
            <View style={styles.topRow}>
              <Text style={[typography.bodyStrong, { color: colors.textPrimary, flex: 1 }]} numberOfLines={1}>
                {item.job_title}
              </Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
              {item.pickup_location} → {item.dropoff_location}
            </Text>
            <View style={styles.bottomRow}>
              <Text style={[typography.h3, { color: colors.accent }]}>{formatCurrency(item.fare_amount)}</Text>
              <Text style={[typography.label, { color: colors.textMuted }]}>{formatDate(item.completed_at)}</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.centerFill}>
            <EmptyState title="No trips yet" description="Completed trips will show up here." />
          </View>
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
  centerFill: { flex: 1, justifyContent: "center" },
  topRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  bottomRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
