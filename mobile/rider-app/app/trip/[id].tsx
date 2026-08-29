import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, ErrorState, StatusBadge } from "@/components";
import { useTheme } from "@/theme";
import { formatCurrency } from "@/utils/currency";
import type { TripStatus } from "@/types/status";

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function TripDetailsScreen() {
  const { colors, radius, spacing, typography } = useTheme();
  const params = useLocalSearchParams<{
    id: string;
    jobCode?: string;
    jobTitle?: string;
    pickupLocation?: string;
    dropoffLocation?: string;
    fareAmount?: string;
    status?: TripStatus;
    completedAt?: string;
  }>();

  // No GET /api/rider/trips/{id} exists (only the paginated list) — this
  // screen is filled entirely from the params the trip-history row
  // passed when it was tapped, same pattern as vehicle details (Phase 8).
  // If those are missing (e.g. a malformed deep link), there's no way to
  // recover the record without re-fetching the whole list, so this is
  // treated as a genuine error rather than silently showing blanks.
  if (!params.id || !params.jobTitle || !params.status || !params.completedAt) {
    return <ErrorState message="This trip link is invalid or incomplete." />;
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <Stack.Screen options={{ title: params.jobTitle }} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card style={styles.heroCard}>
          <View style={[styles.heroIcon, { backgroundColor: colors.successSurface, borderRadius: radius.lg }]}>
            <Ionicons name="checkmark-done-circle" size={48} color={colors.accent} />
          </View>
          <Text style={[typography.h2, styles.center, { color: colors.textPrimary, marginTop: spacing.md }]}>
            {params.jobTitle}
          </Text>
          <View style={{ marginTop: spacing.xs }}>
            <StatusBadge status={params.status} />
          </View>
        </Card>

        <Card>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Route</Text>
          <View style={{ marginTop: spacing.md, gap: spacing.md }}>
            <RouteRow icon="ellipse" iconColor={colors.accent} label={params.pickupLocation ?? "—"} />
            <RouteRow icon="location" iconColor={colors.textMuted} label={params.dropoffLocation ?? "—"} />
          </View>
        </Card>

        <Card>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Trip details</Text>
          <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
            <SpecRow label="Fare" value={formatCurrency(params.fareAmount ?? "0")} />
            <SpecRow label="Completed" value={formatDateTime(params.completedAt)} />
            {params.jobCode ? <SpecRow label="Job code" value={params.jobCode} /> : null}
            <SpecRow label="Trip ID" value={params.id} />
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function RouteRow({ icon, iconColor, label }: { icon: "ellipse" | "location"; iconColor: string; label: string }) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View style={[styles.routeRow, { gap: spacing.sm }]}>
      <Ionicons name={icon} size={10} color={iconColor} />
      <Text style={[typography.body, { color: colors.textPrimary, flex: 1 }]}>{label}</Text>
    </View>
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
  routeRow: { flexDirection: "row", alignItems: "center" },
  specRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
