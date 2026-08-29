import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, EmptyState, ErrorState, JobCard, ListSkeleton, LoadingSpinner } from "@/components";
import { useActiveJob } from "@/hooks/useActiveJob";
import { useMyJobs } from "@/hooks/useMyJobs";
import { useOpenJobs } from "@/hooks/useOpenJobs";
import { useTheme } from "@/theme";
import { getErrorMessage } from "@/utils/apiError";
import type { Job } from "@/types/job";

type Filter = "OPEN" | "ACCEPTED" | "COMPLETED";

const FILTERS: { label: string; value: Filter }[] = [
  { label: "Open", value: "OPEN" },
  { label: "Accepted", value: "ACCEPTED" },
  { label: "Completed", value: "COMPLETED" },
];

function jobDetailsParams(job: Job) {
  return {
    id: job.id,
    jobCode: job.job_code,
    title: job.title,
    pickupLocation: job.pickup_location,
    dropoffLocation: job.dropoff_location,
    fareAmount: job.fare_amount,
    status: job.status,
    ...(job.description ? { description: job.description } : {}),
    ...(job.accepted_at ? { acceptedAt: job.accepted_at } : {}),
    ...(job.completed_at ? { completedAt: job.completed_at } : {}),
  };
}

export default function JobsScreen() {
  const { colors, radius, spacing, typography } = useTheme();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("OPEN");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { activeJob } = useActiveJob();
  const openJobs = useOpenJobs();
  const myJobs = useMyJobs();

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      await Promise.all([openJobs.refetch(), myJobs.refetch()]);
    } finally {
      setIsRefreshing(false);
    }
  }

  const myJobsByStatus = useMemo(() => {
    const items = myJobs.data?.items ?? [];
    return {
      ACCEPTED: items.filter((j) => j.status === "ACCEPTED"),
      COMPLETED: items.filter((j) => j.status === "COMPLETED"),
    };
  }, [myJobs.data]);

  function openJobDetails(job: Job) {
    router.push({ pathname: "/job/[id]", params: jobDetailsParams(job) });
  }

  const jobCardData = (job: Job) => ({
    id: job.id,
    jobCode: job.job_code,
    title: job.title,
    pickupLocation: job.pickup_location,
    dropoffLocation: job.dropoff_location,
    fareAmount: job.fare_amount,
    status: job.status,
  });

  const listData = filter === "OPEN" ? openJobs.jobs : myJobsByStatus[filter];
  const isLoading = filter === "OPEN" ? openJobs.isLoading : myJobs.isPending;
  const isError = filter === "OPEN" ? openJobs.isError : myJobs.isError;
  const errorMessage = filter === "OPEN" ? getErrorMessage(openJobs.error) : getErrorMessage(myJobs.error);
  const retry = filter === "OPEN" ? openJobs.refetch : myJobs.refetch;

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["top"]}>
      <View style={{ padding: spacing.lg, paddingBottom: 0, gap: spacing.md }}>
        <Text style={[typography.h1, { color: colors.textPrimary }]}>Jobs</Text>

        {activeJob ? (
          <Pressable onPress={() => router.push("/trip/active")}>
            <Card elevation="md" style={{ borderColor: colors.accent }}>
              <View style={[styles.activeRow, { gap: spacing.md }]}>
                <View style={[styles.activeIcon, { backgroundColor: colors.successSurface, borderRadius: radius.md }]}>
                  <Ionicons name="navigate" size={20} color={colors.accent} />
                </View>
                <View style={styles.flex1}>
                  <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} numberOfLines={1}>
                    Active job: {activeJob.title}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                    {activeJob.pickup_location} → {activeJob.dropoff_location}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </View>
            </Card>
          </Pressable>
        ) : null}

        <View style={[styles.filterRow, { gap: spacing.sm }]}>
          {FILTERS.map((f) => {
            const active = filter === f.value;
            return (
              <Pressable
                key={f.value}
                onPress={() => setFilter(f.value)}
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

      {isLoading ? (
        <ListSkeleton />
      ) : isError ? (
        <ErrorState message={errorMessage} onRetry={() => retry()} />
      ) : (
        <FlatList
          data={listData}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.accent} />
          }
          renderItem={({ item }) => <JobCard job={jobCardData(item)} onPress={() => openJobDetails(item)} />}
          ListEmptyComponent={
            <View style={styles.centerFill}>
              <EmptyState
                title={
                  filter === "OPEN" ? "No open jobs right now" : filter === "ACCEPTED" ? "No accepted jobs" : "No completed jobs yet"
                }
                description={
                  filter === "OPEN"
                    ? "Check back soon for new job postings."
                    : filter === "ACCEPTED"
                      ? "Accept an open job to see it here."
                      : "Jobs you finish will show up here."
                }
              />
            </View>
          }
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (filter === "OPEN" && openJobs.hasNextPage && !openJobs.isFetchingNextPage) openJobs.fetchNextPage();
          }}
          ListFooterComponent={
            filter === "OPEN" && openJobs.isFetchingNextPage ? (
              <View style={{ paddingVertical: spacing.lg }}>
                <LoadingSpinner />
              </View>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flex1: { flex: 1 },
  centerFill: { flex: 1, justifyContent: "center" },
  filterRow: { flexDirection: "row" },
  filterChip: { height: 36, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  activeRow: { flexDirection: "row", alignItems: "center" },
  activeIcon: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
});
