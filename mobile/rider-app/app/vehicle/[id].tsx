import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Badge, Button, Card, ErrorState } from "@/components";
import { useCurrentVehicle } from "@/hooks/useCurrentVehicle";
import { useVehicleAvailability } from "@/hooks/useVehicleAvailability";
import { useTheme } from "@/theme";

export default function VehicleDetailsScreen() {
  const { colors, radius, spacing, typography } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{
    id: string;
    modelName?: string;
    assetCode?: string;
    registrationNumber?: string;
  }>();

  const availability = useVehicleAvailability(params.id);
  const currentVehicle = useCurrentVehicle();

  if (!params.id) {
    return <ErrorState message="This vehicle link is invalid." />;
  }

  // Route params (from the card that was tapped) render immediately;
  // the live re-check below can override with fresher data, but never
  // blocks the initial paint — see useVehicleAvailability.
  const modelName = availability.data?.model_name ?? params.modelName ?? "EV";
  const assetCode = availability.data?.asset_code ?? params.assetCode ?? params.id;
  const registrationNumber =
    availability.data !== undefined
      ? (availability.data?.registration_number ?? null)
      : (params.registrationNumber ?? null);

  // The "available for booking" list never includes a vehicle that's
  // already in an active booking — including the rider's own. Without
  // this check, viewing your own Current EV via "View EV" would
  // incorrectly say "booked by another rider": it's correctly absent
  // from that list, just for the right reason.
  const isMyCurrentVehicle = currentVehicle.data?.vehicle.id === params.id;

  // `data === null` (resolved, not found) means the id is no longer in
  // the live available list — booked by someone else or un-deployed
  // since the list was shown. `undefined` = still checking.
  const isConfirmedUnavailable = availability.isSuccess && availability.data === null && !isMyCurrentVehicle;

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <Stack.Screen options={{ title: modelName }} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card style={styles.heroCard}>
          <View style={[styles.heroIcon, { backgroundColor: colors.successSurface, borderRadius: radius.lg }]}>
            <Ionicons name="car-sport" size={48} color={colors.accent} />
          </View>
          <Text style={[typography.caption, styles.center, { color: colors.textMuted, marginTop: spacing.sm }]}>
            No vehicle photos available yet — the backend doesn&apos;t support vehicle images.
          </Text>
        </Card>

        {isConfirmedUnavailable ? (
          <ErrorState message="This EV is no longer available — it may have just been booked by another rider." />
        ) : (
          <>
            <Card>
              <View style={[styles.titleRow, { gap: spacing.sm }]}>
                <Text style={[typography.h2, { color: colors.textPrimary, flex: 1 }]}>{modelName}</Text>
                {isMyCurrentVehicle ? (
                  <Badge label="Your current EV" tone="success" />
                ) : availability.isPending ? (
                  <Badge label="Checking…" tone="neutral" />
                ) : availability.isError ? (
                  <Badge label="Unverified" tone="warning" />
                ) : (
                  <Badge label="Available" tone="success" />
                )}
              </View>

              <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
                <SpecRow label="Registration number" value={registrationNumber ?? "Not assigned"} />
                <SpecRow label="Asset code" value={assetCode} />
              </View>

              {!isMyCurrentVehicle && availability.isError ? (
                <View style={{ marginTop: spacing.md }}>
                  <Text style={[typography.caption, { color: colors.danger }]}>
                    Couldn&apos;t confirm this EV is still available.
                  </Text>
                  <View style={{ marginTop: spacing.sm, alignSelf: "flex-start" }}>
                    <Button label="Retry" variant="outline" fullWidth={false} onPress={() => availability.refetch()} />
                  </View>
                </View>
              ) : null}
            </Card>

            <Card>
              <Text style={[typography.label, { color: colors.textSecondary }]}>Specifications</Text>
              <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>
                Battery level, range, live location, and pricing aren&apos;t available from the backend yet — only
                vehicle identity is currently tracked.
              </Text>
            </Card>

            {isMyCurrentVehicle ? (
              <Button label="View booking status" onPress={() => router.push("/vehicle/current")} />
            ) : (
              <Button
                label="Book this EV"
                onPress={() =>
                  router.push({
                    pathname: "/vehicle/booking",
                    params: {
                      id: params.id,
                      modelName,
                      assetCode,
                      ...(registrationNumber ? { registrationNumber } : {}),
                    },
                  })
                }
                disabled={availability.isPending}
              />
            )}
          </>
        )}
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
  titleRow: { flexDirection: "row", alignItems: "center" },
  specRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
