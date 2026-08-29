import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Badge, Button, Card, ErrorState } from "@/components";
import { useBookVehicle } from "@/hooks/useBookVehicle";
import { useTheme } from "@/theme";
import { getErrorMessage } from "@/utils/apiError";

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function VehicleBookingScreen() {
  const { colors, radius, spacing, typography } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{
    id: string;
    modelName?: string;
    assetCode?: string;
    registrationNumber?: string;
  }>();
  const booking = useBookVehicle();

  if (!params.id) {
    return <ErrorState message="This vehicle link is invalid." />;
  }

  const modelName = params.modelName ?? "this EV";
  const assetCode = params.assetCode ?? params.id;
  const registrationNumber = params.registrationNumber ?? null;

  // booking.data is the real POST response (or the re-verified GET that
  // followed it — see useBookVehicle) once it succeeds, never something
  // constructed from local state alone.
  if (booking.isSuccess) {
    const confirmed = booking.data;
    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
        <Stack.Screen options={{ title: "Booking confirmed" }} />
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
          <Card style={styles.heroCard}>
            <View style={[styles.heroIcon, { backgroundColor: colors.successSurface, borderRadius: radius.lg }]}>
              <Ionicons name="checkmark-circle" size={48} color={colors.success} />
            </View>
            <Text style={[typography.h2, styles.center, { color: colors.textPrimary, marginTop: spacing.md }]}>
              You&apos;re booked in
            </Text>
            <Text style={[typography.body, styles.center, { color: colors.textSecondary, marginTop: spacing.xs }]}>
              {confirmed.vehicle.model_name} is yours until you return it.
            </Text>
          </Card>

          <Card>
            <View style={[styles.titleRow, { gap: spacing.sm }]}>
              <Text style={[typography.label, { color: colors.textSecondary, flex: 1 }]}>Booking details</Text>
              <Badge label={confirmed.status} tone="success" />
            </View>
            <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
              <SpecRow label="Vehicle" value={confirmed.vehicle.model_name} />
              <SpecRow
                label="Registration"
                value={confirmed.vehicle.registration_number ?? confirmed.vehicle.asset_code}
              />
              <SpecRow label="Booked at" value={formatDateTime(confirmed.booked_at)} />
              <SpecRow label="Booking ID" value={confirmed.id.slice(0, 8)} />
            </View>
          </Card>

          <Text style={[typography.caption, styles.center, { color: colors.textMuted }]}>
            No payment was required — this is a mock booking with no real payment gateway connected yet.
          </Text>

          <Button label="View my EV" onPress={() => router.replace("/vehicle/current")} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <Stack.Screen options={{ title: "Confirm booking" }} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card>
          <View style={[styles.heroIconRow, { gap: spacing.md }]}>
            <View style={[styles.vehicleIcon, { backgroundColor: colors.successSurface, borderRadius: radius.md }]}>
              <Ionicons name="car-sport" size={28} color={colors.accent} />
            </View>
            <View style={styles.flex1}>
              <Text style={[typography.h3, { color: colors.textPrimary }]} numberOfLines={1}>
                {modelName}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                {registrationNumber ?? assetCode}
              </Text>
            </View>
          </View>
        </Card>

        <Card>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Before you confirm</Text>
          <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>
            Booking this EV makes it yours immediately. You can only have one active EV at a time — return it from
            My EV before booking another. No payment is required.
          </Text>
        </Card>

        {booking.isError ? (
          <View>
            <ErrorState title="Booking failed" message={getErrorMessage(booking.error)} onRetry={() => booking.reset()} />
            <View style={{ marginTop: spacing.md, alignSelf: "center" }}>
              <Button
                label="View my current EV instead"
                variant="ghost"
                fullWidth={false}
                onPress={() => router.push("/vehicle/current")}
              />
            </View>
          </View>
        ) : (
          <Button label="Confirm booking" onPress={() => booking.mutate(params.id)} loading={booking.isPending} />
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
  flex1: { flex: 1 },
  center: { textAlign: "center" },
  heroCard: { alignItems: "center" },
  heroIcon: { width: 88, height: 88, alignItems: "center", justifyContent: "center" },
  heroIconRow: { flexDirection: "row", alignItems: "center" },
  vehicleIcon: { width: 56, height: 56, alignItems: "center", justifyContent: "center" },
  titleRow: { flexDirection: "row", alignItems: "center" },
  specRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
