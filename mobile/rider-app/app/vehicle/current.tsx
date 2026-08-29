import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";
import { Badge, BottomSheet, Button, Card, EmptyState, ErrorState, Loading } from "@/components";
import { riderQueryKeys } from "@/api/queryClient";
import { useBookingDetails } from "@/hooks/useBookingDetails";
import { useCurrentVehicle } from "@/hooks/useCurrentVehicle";
import { useReturnVehicle } from "@/hooks/useReturnVehicle";
import { useTheme } from "@/theme";
import { getErrorMessage } from "@/utils/apiError";
import { haptics } from "@/utils/haptics";

type IconName = keyof typeof Ionicons.glyphMap;

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

/**
 * Every row here maps to a field the backend genuinely doesn't have yet
 * (see src/types/telemetry.ts) — shown as honest "Coming soon" rows
 * rather than omitted silently, so the architecture (and what it's
 * waiting on) is visible, without ever faking a reading.
 */
const COMING_SOON_FEATURES: { icon: IconName; label: string; description: string }[] = [
  { icon: "battery-half-outline", label: "Live battery", description: "Real-time charge level" },
  { icon: "speedometer-outline", label: "Range", description: "Estimated distance remaining" },
  { icon: "location-outline", label: "Live location", description: "Real-time vehicle position" },
  { icon: "lock-closed-outline", label: "Lock / unlock", description: "Remote EV lock control" },
  { icon: "qr-code-outline", label: "QR unlock", description: "Scan to unlock this EV" },
];

export default function CurrentVehicleScreen() {
  const { colors, radius, spacing, typography } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const current = useCurrentVehicle();
  const returnVehicle = useReturnVehicle();
  const [confirmingReturn, setConfirmingReturn] = useState(false);
  const [viewingBookingId, setViewingBookingId] = useState<string | null>(null);
  const bookingDetails = useBookingDetails(viewingBookingId);

  // Same "Tabs/Stack screens don't reliably remount on revisit" gap
  // fixed in Phase 7/8 — this screen's whole purpose is showing
  // up-to-date booking status, so it must re-check on every visit, not
  // just on first mount.
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.currentVehicle });
    }, [queryClient]),
  );

  async function handleReturn() {
    try {
      await returnVehicle.mutateAsync();
      setConfirmingReturn(false);
    } catch {
      // Error is surfaced via returnVehicle.isError below — stay in the
      // confirm state so the rider can see the message and retry.
    }
  }

  if (current.isPending) {
    return <Loading fill label="Loading your EV…" />;
  }

  if (current.isError) {
    return <ErrorState message={getErrorMessage(current.error)} onRetry={() => current.refetch()} />;
  }

  if (!current.data) {
    return (
      <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
        <View style={styles.centerFill}>
          <EmptyState
            title="No EV booked yet"
            description="Find a nearby EV to start riding."
            actionLabel="Find an EV"
            onAction={() => router.push("/vehicle")}
          />
        </View>
      </SafeAreaView>
    );
  }

  const booking = current.data;

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={() => queryClient.invalidateQueries({ queryKey: riderQueryKeys.currentVehicle })}
            tintColor={colors.accent}
          />
        }
      >
        <Card style={styles.heroCard}>
          <View style={[styles.heroIcon, { backgroundColor: colors.successSurface, borderRadius: radius.lg }]}>
            <Ionicons name="car-sport" size={48} color={colors.accent} />
          </View>
          <Text style={[typography.h2, styles.center, { color: colors.textPrimary, marginTop: spacing.md }]}>
            {booking.vehicle.model_name}
          </Text>
          <Text style={[typography.caption, styles.center, { color: colors.textSecondary }]}>
            {booking.vehicle.registration_number ?? booking.vehicle.asset_code}
          </Text>
        </Card>

        <Card>
          <View style={[styles.titleRow, { gap: spacing.sm }]}>
            <Text style={[typography.label, { color: colors.textSecondary, flex: 1 }]}>Booking status</Text>
            <Badge label={booking.status} tone={booking.status === "ACTIVE" ? "success" : "neutral"} />
          </View>
          <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
            <SpecRow label="Booked at" value={formatDateTime(booking.booked_at)} />
            <SpecRow label="Booking ID" value={booking.id.slice(0, 8)} />
          </View>
          <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.md }]}>
            There&apos;s no separate rental or subscription plan — booking status above is the only billing-relevant
            state for this EV.
          </Text>
        </Card>

        <View>
          <Text style={[typography.h2, { color: colors.textPrimary, marginBottom: spacing.md }]}>Actions</Text>
          <View style={[styles.actionsGrid, { gap: spacing.sm }]}>
            <ActionButton
              icon="car-sport-outline"
              label="View EV"
              onPress={() =>
                router.push({
                  pathname: "/vehicle/[id]",
                  params: {
                    id: booking.vehicle.id,
                    modelName: booking.vehicle.model_name,
                    assetCode: booking.vehicle.asset_code,
                    ...(booking.vehicle.registration_number
                      ? { registrationNumber: booking.vehicle.registration_number }
                      : {}),
                  },
                })
              }
            />
            <ActionButton icon="navigate-outline" label="Start Trip" onPress={() => router.push("/jobs")} />
            <ActionButton icon="alert-circle-outline" label="Report Issue" onPress={() => router.push("/support")} />
            <ActionButton
              icon="document-text-outline"
              label="View Booking"
              onPress={() => setViewingBookingId(booking.id)}
            />
          </View>
        </View>

        <Card>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Vehicle telemetry</Text>
          <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs, marginBottom: spacing.md }]}>
            Not connected yet — the backend has no IoT/telemetry integration. Nothing below is a real reading.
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

        {returnVehicle.isError ? (
          <Text style={[typography.caption, { color: colors.danger }]}>{getErrorMessage(returnVehicle.error)}</Text>
        ) : null}

        {confirmingReturn ? (
          <Card>
            <Text style={[typography.bodyStrong, { color: colors.textPrimary }]}>Return this EV now?</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs }]}>
              You&apos;ll need to book again to use an EV after this.
            </Text>
            <View style={[styles.confirmRow, { gap: spacing.md, marginTop: spacing.md }]}>
              <View style={styles.flex1}>
                <Button
                  label="Cancel"
                  variant="secondary"
                  onPress={() => setConfirmingReturn(false)}
                  disabled={returnVehicle.isPending}
                />
              </View>
              <View style={styles.flex1}>
                <Button
                  label="Return EV"
                  variant="danger"
                  onPress={handleReturn}
                  loading={returnVehicle.isPending}
                />
              </View>
            </View>
          </Card>
        ) : (
          <Button
            label="Return this EV"
            variant="outline"
            onPress={() => {
              haptics.tap();
              setConfirmingReturn(true);
            }}
          />
        )}
      </ScrollView>

      <BottomSheet visible={viewingBookingId !== null} onClose={() => setViewingBookingId(null)}>
        <View style={{ gap: spacing.md }}>
          <Text style={[typography.h2, { color: colors.textPrimary }]}>Booking details</Text>
          {bookingDetails.isPending ? (
            <Loading label="Loading booking…" />
          ) : bookingDetails.isError ? (
            <ErrorState message={getErrorMessage(bookingDetails.error)} onRetry={() => bookingDetails.refetch()} />
          ) : bookingDetails.data ? (
            <View style={{ gap: spacing.sm }}>
              <SpecRow label="Vehicle" value={bookingDetails.data.vehicle.model_name} />
              <SpecRow
                label="Registration"
                value={bookingDetails.data.vehicle.registration_number ?? bookingDetails.data.vehicle.asset_code}
              />
              <SpecRow label="Status" value={bookingDetails.data.status} />
              <SpecRow label="Booked at" value={formatDateTime(bookingDetails.data.booked_at)} />
              <SpecRow label="Ended at" value={formatDateTime(bookingDetails.data.ended_at)} />
              <SpecRow label="Booking ID" value={bookingDetails.data.id} />
            </View>
          ) : null}
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}

function ActionButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const { colors, radius, spacing, typography } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.actionButton,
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
  centerFill: { flex: 1, justifyContent: "center" },
  center: { textAlign: "center" },
  heroCard: { alignItems: "center" },
  heroIcon: { width: 88, height: 88, alignItems: "center", justifyContent: "center" },
  titleRow: { flexDirection: "row", alignItems: "center" },
  confirmRow: { flexDirection: "row" },
  specRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  actionsGrid: { flexDirection: "row", flexWrap: "wrap" },
  actionButton: { width: "48%", alignItems: "center", borderWidth: 1 },
  telemetryRow: { flexDirection: "row", alignItems: "center" },
  divider: { height: StyleSheet.hairlineWidth },
});
