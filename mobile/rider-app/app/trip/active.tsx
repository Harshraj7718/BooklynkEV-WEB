import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Badge, Button, Card, EmptyState, ErrorState, Loading } from "@/components";
import { useActiveJob } from "@/hooks/useActiveJob";
import { useCompleteJob } from "@/hooks/useCompleteJob";
import { useDeviceLocation, type DeviceLocationState } from "@/hooks/useDeviceLocation";
import { useTheme, type Theme } from "@/theme";
import { formatCurrency } from "@/utils/currency";
import { getErrorMessage } from "@/utils/apiError";
import { haptics } from "@/utils/haptics";

type IconName = keyof typeof Ionicons.glyphMap;

/**
 * Trip-level "coming soon" architecture — see src/types/telemetry.ts's
 * TripTracking. Nothing here is a real reading: no map library is
 * installed, no route/distance/duration service exists, and EV battery
 * during a trip is the same unimplemented gap documented in Phase 10's
 * vehicle telemetry section.
 */
const COMING_SOON_FEATURES: { icon: IconName; label: string; description: string }[] = [
  { icon: "map-outline", label: "Live map", description: "Route rendered on a map" },
  { icon: "git-branch-outline", label: "Route", description: "Turn-by-turn navigation" },
  { icon: "resize-outline", label: "Distance", description: "Distance covered this trip" },
  { icon: "time-outline", label: "Duration", description: "Time elapsed on this trip" },
  { icon: "battery-half-outline", label: "EV battery", description: "Live charge level during the trip" },
];

export default function ActiveTripScreen() {
  const theme = useTheme();
  const { colors, spacing, typography } = theme;
  const router = useRouter();
  const { activeJob, query } = useActiveJob();
  const completeJob = useCompleteJob();
  const device = useDeviceLocation();
  const [confirmingComplete, setConfirmingComplete] = useState(false);

  async function handleComplete() {
    if (!activeJob) return;
    try {
      await completeJob.mutateAsync(activeJob.id);
      setConfirmingComplete(false);
      router.replace("/trip/history");
    } catch {
      // Surfaced via completeJob.isError below — stay put so the rider
      // can read the message and retry.
    }
  }

  if (query.isPending) {
    return <Loading fill label="Checking for an active trip…" />;
  }

  if (query.isError) {
    return <ErrorState message={getErrorMessage(query.error)} onRetry={() => query.refetch()} />;
  }

  if (!activeJob) {
    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
        <View style={styles.centerFill}>
          <EmptyState
            title="No active trip"
            description="Accept a job to start one."
            actionLabel="Find jobs"
            onAction={() => router.push("/jobs")}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card>
          <View style={[styles.titleRow, { gap: spacing.sm }]}>
            <Text style={[typography.h2, { color: colors.textPrimary, flex: 1 }]}>{activeJob.title}</Text>
            <Badge label="Accepted" tone="accent" />
          </View>
          <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
            <RouteRow theme={theme} icon="ellipse" iconColor={colors.accent} label={activeJob.pickup_location} />
            <RouteRow theme={theme} icon="location" iconColor={colors.textMuted} label={activeJob.dropoff_location} />
          </View>
          <View style={[styles.bottomRow, { marginTop: spacing.md }]}>
            <Text style={[typography.h3, { color: colors.accent }]}>{formatCurrency(activeJob.fare_amount)}</Text>
            <Text style={[typography.label, { color: colors.textMuted }]}>{activeJob.job_code}</Text>
          </View>
          <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.md }]}>
            There&apos;s no in-progress trip status on the backend — a Trip record is only created once you
            complete this job. This accepted job is the trip until then.
          </Text>
        </Card>

        <LocationCard theme={theme} state={device.state} onRequest={() => device.request()} />

        <Card>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Trip tracking</Text>
          <Text
            style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs, marginBottom: spacing.md }]}
          >
            Not connected yet — nothing below is a real reading.
          </Text>
          {COMING_SOON_FEATURES.map((feature, i) => (
            <View key={feature.label}>
              {i > 0 ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}
              <View style={[styles.telemetryRow, { gap: spacing.md, paddingVertical: spacing.sm }]}>
                <Ionicons name={feature.icon} size={20} color={colors.textMuted} />
                <View style={styles.flex1}>
                  <Text style={[typography.body, { color: colors.textPrimary }]}>{feature.label}</Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>{feature.description}</Text>
                </View>
                <Badge label="Coming soon" tone="neutral" />
              </View>
            </View>
          ))}
        </Card>

        {completeJob.isError ? (
          <Text style={[typography.caption, { color: colors.danger }]}>{getErrorMessage(completeJob.error)}</Text>
        ) : null}

        {confirmingComplete ? (
          <Card>
            <Text style={[typography.bodyStrong, { color: colors.textPrimary }]}>Complete this trip?</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs }]}>
              This marks the job done and pays out your earning for it.
            </Text>
            <View style={[styles.confirmRow, { gap: spacing.md, marginTop: spacing.md }]}>
              <View style={styles.flex1}>
                <Button
                  label="Cancel"
                  variant="secondary"
                  onPress={() => setConfirmingComplete(false)}
                  disabled={completeJob.isPending}
                />
              </View>
              <View style={styles.flex1}>
                <Button label="Complete trip" onPress={handleComplete} loading={completeJob.isPending} />
              </View>
            </View>
          </Card>
        ) : (
          <Button
            label="Complete trip"
            onPress={() => {
              haptics.tap();
              setConfirmingComplete(true);
            }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function LocationCard({
  theme,
  state,
  onRequest,
}: {
  theme: Theme;
  state: DeviceLocationState;
  onRequest: () => void;
}) {
  const { colors, spacing, typography } = theme;
  return (
    <Card>
      <Text style={[typography.label, { color: colors.textSecondary }]}>Your location</Text>
      <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs, marginBottom: spacing.md }]}>
        Read from this device&apos;s own GPS — real, but local only. There&apos;s no backend endpoint to share it
        with dispatch yet, so it&apos;s shown here and nowhere else.
      </Text>

      {state.status === "idle" ? (
        <Button label="Get my location" variant="outline" onPress={onRequest} />
      ) : state.status === "checking" ? (
        <Loading label="Getting your location…" />
      ) : state.status === "denied" ? (
        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.caption, { color: colors.danger }]}>
            Location permission was denied, so this can&apos;t be shown.
          </Text>
          {state.canAskAgain ? (
            <Button label="Try again" variant="outline" onPress={onRequest} />
          ) : (
            <Button
              label="Open settings"
              variant="outline"
              onPress={() => {
                // Not available on web — there's no OS settings app to
                // open from a browser; expected, not an error.
                Linking.openSettings().catch(() => {});
              }}
            />
          )}
        </View>
      ) : state.status === "services-disabled" ? (
        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.caption, { color: colors.danger }]}>
            Location services are turned off on this device. Turn them on in system settings, then try again.
          </Text>
          <Button label="Retry" variant="outline" onPress={onRequest} />
        </View>
      ) : state.status === "unavailable" ? (
        <View style={{ gap: spacing.sm }}>
          <Text style={[typography.caption, { color: colors.danger }]}>{state.message}</Text>
          <Button label="Retry" variant="outline" onPress={onRequest} />
        </View>
      ) : (
        <View style={{ gap: spacing.sm }}>
          <SpecRow theme={theme} label="Latitude" value={state.latitude.toFixed(6)} />
          <SpecRow theme={theme} label="Longitude" value={state.longitude.toFixed(6)} />
          <SpecRow
            theme={theme}
            label="Accuracy"
            value={state.accuracyMeters != null ? `±${Math.round(state.accuracyMeters)} m` : "—"}
          />
          <SpecRow theme={theme} label="Read at" value={new Date(state.timestamp).toLocaleTimeString("en-IN")} />
          <View style={{ marginTop: spacing.xs, alignSelf: "flex-start" }}>
            <Button label="Refresh" variant="ghost" fullWidth={false} onPress={onRequest} />
          </View>
        </View>
      )}
    </Card>
  );
}

function RouteRow({
  theme,
  icon,
  iconColor,
  label,
}: {
  theme: Theme;
  icon: "ellipse" | "location";
  iconColor: string;
  label: string;
}) {
  const { colors, spacing, typography } = theme;
  return (
    <View style={[styles.routeRow, { gap: spacing.sm }]}>
      <Ionicons name={icon} size={10} color={iconColor} />
      <Text style={[typography.body, { color: colors.textPrimary, flex: 1 }]}>{label}</Text>
    </View>
  );
}

function SpecRow({ theme, label, value }: { theme: Theme; label: string; value: string }) {
  const { colors, typography } = theme;
  return (
    <View style={styles.specRow}>
      <Text style={[typography.caption, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[typography.body, { color: colors.textPrimary }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flex1: { flex: 1 },
  centerFill: { flex: 1, justifyContent: "center" },
  titleRow: { flexDirection: "row", alignItems: "center" },
  bottomRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  routeRow: { flexDirection: "row", alignItems: "center" },
  specRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  confirmRow: { flexDirection: "row" },
  telemetryRow: { flexDirection: "row", alignItems: "center" },
  divider: { height: StyleSheet.hairlineWidth },
});
