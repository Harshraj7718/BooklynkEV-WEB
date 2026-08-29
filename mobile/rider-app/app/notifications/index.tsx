import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, EmptyState } from "@/components";
import { useNotificationPermission } from "@/hooks/useNotificationPermission";
import { useTheme } from "@/theme";
import { NOTIFICATION_CATEGORIES, type NotificationCategory } from "@/types/notification";

type IconName = keyof typeof Ionicons.glyphMap;

const CATEGORY_META: Record<NotificationCategory, { label: string; icon: IconName }> = {
  BOOKING: { label: "Booking", icon: "car-sport-outline" },
  TRIP: { label: "Trip", icon: "navigate-outline" },
  JOB: { label: "Job", icon: "briefcase-outline" },
  PAYMENT: { label: "Payment", icon: "wallet-outline" },
  KYC: { label: "KYC", icon: "shield-checkmark-outline" },
  SYSTEM: { label: "System", icon: "information-circle-outline" },
};

export default function NotificationsScreen() {
  const { colors, radius, spacing, typography } = useTheme();
  const { state, request } = useNotificationPermission();

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Text style={[typography.h1, { color: colors.textPrimary }]}>Notifications</Text>

        <Card>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Notification permission</Text>

          {state.status === "granted" ? (
            <View style={[styles.row, { gap: spacing.sm, marginTop: spacing.sm }]}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={[typography.body, { color: colors.textPrimary }]}>Notifications are enabled.</Text>
            </View>
          ) : state.status === "checking" ? (
            <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.sm }]}>Checking…</Text>
          ) : state.status === "denied" ? (
            <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
              <Text style={[typography.caption, { color: colors.danger }]}>
                Notification permission was denied, so this app can&apos;t show you any.
              </Text>
              {state.canAskAgain ? (
                <Button label="Enable notifications" variant="outline" onPress={request} />
              ) : (
                <Button
                  label="Open settings"
                  variant="outline"
                  onPress={() => {
                    // Not available on web — there's no OS settings app to
                    // open from a browser; this is a real, expected
                    // platform limitation, not an error to surface.
                    Linking.openSettings().catch(() => {});
                  }}
                />
              )}
            </View>
          ) : state.status === "unavailable" ? (
            <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
              <Text style={[typography.caption, { color: colors.danger }]}>{state.message}</Text>
              <Button label="Retry" variant="outline" onPress={request} />
            </View>
          ) : (
            <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Turn on notifications to hear about job offers, bookings, payments, and KYC updates.
              </Text>
              <Button label="Enable notifications" onPress={request} />
            </View>
          )}
        </Card>

        <View>
          <Text style={[typography.h2, { color: colors.textPrimary, marginBottom: spacing.xs }]}>Categories</Text>
          <Text style={[typography.caption, { color: colors.textMuted, marginBottom: spacing.md }]}>
            What a notification can be about, once the backend sends any — this app is ready to sort and route
            each of these today.
          </Text>
          <View style={[styles.categoryGrid, { gap: spacing.sm }]}>
            {NOTIFICATION_CATEGORIES.map((category) => {
              const meta = CATEGORY_META[category];
              return (
                <View
                  key={category}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderRadius: radius.lg,
                      paddingVertical: spacing.sm,
                      paddingHorizontal: spacing.md,
                      gap: spacing.xs,
                    },
                  ]}
                >
                  <Ionicons name={meta.icon} size={16} color={colors.accent} />
                  <Text style={[typography.caption, { color: colors.textPrimary }]}>{meta.label}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View>
          <Text style={[typography.h2, { color: colors.textPrimary, marginBottom: spacing.md }]}>All</Text>
          <View style={styles.centerFill}>
            <EmptyState
              title="No notifications yet"
              description="The backend's notifications module isn't built yet (see backend/app/modules/notifications) — there's nowhere for this list to come from. Nothing shown here is ever made up."
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: "row", alignItems: "center" },
  centerFill: { paddingVertical: 24 },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap" },
  categoryChip: { flexDirection: "row", alignItems: "center", borderWidth: 1 },
});
