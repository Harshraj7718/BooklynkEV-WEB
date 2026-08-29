import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Badge, Card, DashboardCard, EmptyState, ErrorState, IconButton, JobCard, Loading, StatusBadge } from "@/components";
import { useHomeDashboard } from "@/hooks/useHomeDashboard";
import { useAuth } from "@/store/AuthContext";
import { useRiderProfile } from "@/store/RiderProfileContext";
import { useTheme } from "@/theme";
import { ACCOUNT_STATUS_TONE, formatStatusLabel } from "@/utils/accountStatus";
import { formatCurrency } from "@/utils/currency";

type IconName = keyof typeof Ionicons.glyphMap;

/**
 * The one thing most worth doing right now, in priority order: an
 * accepted-but-uncompleted job outranks an idle booked EV, which
 * outranks having no EV at all. There's no backend "active trip" model
 * (see app/trip/active.tsx) — "active" here means "a job I've accepted
 * but not yet completed", the honest equivalent.
 */
function getPrimaryAction(
  hasCurrentVehicle: boolean,
  hasActiveJob: boolean,
): { label: string; icon: IconName; href: "/vehicle" | "/vehicle/current" | "/trip/active" } {
  if (hasActiveJob) return { label: "Continue Trip", icon: "navigate", href: "/trip/active" };
  if (hasCurrentVehicle) return { label: "View My EV", icon: "car-sport", href: "/vehicle/current" };
  return { label: "Find an EV", icon: "search", href: "/vehicle" };
}

export default function HomeScreen() {
  const { colors, radius, spacing, typography } = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const { profile, refresh: refreshProfile } = useRiderProfile();
  const dashboard = useHomeDashboard();

  const firstName = user?.name.split(" ")[0] ?? "";
  const hasCurrentVehicle = dashboard.currentVehicle.data !== null;
  const hasActiveJob = dashboard.activeJob.data !== null;
  const primaryAction = getPrimaryAction(hasCurrentVehicle, hasActiveJob);

  function handleRefresh() {
    refreshProfile();
    dashboard.refreshAll();
  }

  if (!user || !profile) return <Loading fill label="Loading…" />;

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}
        refreshControl={
          <RefreshControl refreshing={dashboard.isRefreshing} onRefresh={handleRefresh} tintColor={colors.accent} />
        }
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Welcome back</Text>
            <Text style={[typography.h1, { color: colors.textPrimary }]}>{firstName}</Text>
            <View style={[styles.badgeRow, { gap: spacing.xs, marginTop: spacing.xs }]}>
              <Badge label={formatStatusLabel(user.status)} tone={ACCOUNT_STATUS_TONE[user.status]} />
              <StatusBadge status={profile.kyc_status} />
            </View>
          </View>
          <IconButton
            icon="notifications-outline"
            variant="filled"
            accessibilityLabel="Notifications"
            onPress={() => router.push("/notifications")}
          />
        </View>

        <Pressable onPress={() => router.push(primaryAction.href)}>
          <Card elevation="md" style={{ borderColor: colors.accent }}>
            <View style={[styles.ctaRow, { gap: spacing.md }]}>
              <View style={[styles.ctaIcon, { backgroundColor: colors.successSurface, borderRadius: radius.md }]}>
                <Ionicons name={primaryAction.icon} size={22} color={colors.accent} />
              </View>
              <View style={styles.flex1}>
                <Text style={[typography.bodyStrong, { color: colors.textPrimary }]}>{primaryAction.label}</Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {hasActiveJob
                    ? "You have a job in progress"
                    : hasCurrentVehicle
                      ? "You have an EV booked"
                      : "Find a nearby EV to start riding"}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </View>
          </Card>
        </Pressable>

        <View style={[styles.row, { gap: spacing.md }]}>
          <DashboardCard
            title="Today's earnings"
            icon="trending-up"
            loading={dashboard.todayEarnings.isLoading}
            error={dashboard.todayEarnings.error}
            onRetry={dashboard.todayEarnings.retry}
          >
            <Text style={[typography.numeric, { color: colors.textPrimary }]}>
              {formatCurrency(dashboard.todayEarnings.total ?? 0)}
            </Text>
          </DashboardCard>

          <DashboardCard
            title="EVs available"
            icon="flash"
            loading={dashboard.availableVehicles.isLoading}
            error={dashboard.availableVehicles.error}
            onRetry={dashboard.availableVehicles.retry}
            onPress={() => router.push("/vehicle")}
          >
            <Text style={[typography.numeric, { color: colors.textPrimary }]}>
              {dashboard.availableVehicles.total ?? 0}
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>nearby</Text>
          </DashboardCard>
        </View>

        <DashboardCard
          title="Current EV"
          icon="car-sport"
          loading={dashboard.currentVehicle.isLoading}
          error={dashboard.currentVehicle.error}
          onRetry={dashboard.currentVehicle.retry}
          onPress={() => router.push(hasCurrentVehicle ? "/vehicle/current" : "/vehicle")}
        >
          {dashboard.currentVehicle.data ? (
            <View>
              <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} numberOfLines={1}>
                {dashboard.currentVehicle.data.vehicle.model_name}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                {dashboard.currentVehicle.data.vehicle.registration_number ??
                  dashboard.currentVehicle.data.vehicle.asset_code}
              </Text>
            </View>
          ) : (
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              No EV assigned yet — find one to start riding.
            </Text>
          )}
        </DashboardCard>

        <DashboardCard
          title="Active trip"
          icon="navigate"
          loading={dashboard.activeJob.isLoading}
          error={dashboard.activeJob.error}
          onRetry={dashboard.activeJob.retry}
          onPress={hasActiveJob ? () => router.push("/trip/active") : undefined}
        >
          {dashboard.activeJob.data ? (
            <View>
              <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} numberOfLines={1}>
                {dashboard.activeJob.data.title}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                {dashboard.activeJob.data.pickup_location} → {dashboard.activeJob.data.dropoff_location}
              </Text>
            </View>
          ) : (
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              No active trip — accept a job to get started.
            </Text>
          )}
        </DashboardCard>

        <View>
          <Text style={[typography.h2, { color: colors.textPrimary, marginBottom: spacing.md }]}>
            Quick actions
          </Text>
          <View style={[styles.row, { gap: spacing.sm }]}>
            <QuickAction icon="search" label="Find EV" onPress={() => router.push("/vehicle")} />
            <QuickAction icon="car-sport" label="My EV" onPress={() => router.push("/vehicle/current")} />
            <QuickAction icon="briefcase" label="Jobs" onPress={() => router.push("/jobs")} />
            <QuickAction icon={primaryAction.icon} label={primaryAction.label} onPress={() => router.push(primaryAction.href)} />
          </View>
        </View>

        <View>
          <View style={[styles.headerRow, { marginBottom: spacing.md }]}>
            <Text style={[typography.h2, { color: colors.textPrimary }]}>Available jobs</Text>
            <Pressable onPress={() => router.push("/jobs")}>
              <Text style={[typography.caption, { color: colors.accent }]}>See all</Text>
            </Pressable>
          </View>
          {dashboard.jobsPreview.isLoading ? (
            <Loading label="Loading jobs…" />
          ) : dashboard.jobsPreview.error ? (
            <ErrorState message={dashboard.jobsPreview.error} onRetry={dashboard.jobsPreview.retry} />
          ) : dashboard.jobsPreview.data.length === 0 ? (
            <EmptyState title="No open jobs right now" description="Check back soon for new job postings." />
          ) : (
            <View style={{ gap: spacing.md }}>
              {dashboard.jobsPreview.data.map((job) => (
                <JobCard
                  key={job.id}
                  job={{
                    id: job.id,
                    jobCode: job.job_code,
                    title: job.title,
                    pickupLocation: job.pickup_location,
                    dropoffLocation: job.dropoff_location,
                    fareAmount: job.fare_amount,
                    status: job.status,
                  }}
                  onPress={() => router.push("/jobs")}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function QuickAction({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const { colors, radius, spacing, typography } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.quickAction,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          padding: spacing.md,
          gap: spacing.xs,
        },
      ]}
    >
      <Ionicons name={icon} size={20} color={colors.accent} />
      <Text style={[typography.caption, { color: colors.textPrimary }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flex1: { flex: 1 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  badgeRow: { flexDirection: "row", flexWrap: "wrap" },
  ctaRow: { flexDirection: "row", alignItems: "center" },
  ctaIcon: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row" },
  quickAction: { flex: 1, alignItems: "center", borderWidth: 1 },
});
