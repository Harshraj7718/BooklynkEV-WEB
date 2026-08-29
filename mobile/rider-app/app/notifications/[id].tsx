import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Badge, Button, Card, ErrorState } from "@/components";
import { useNotificationReadState } from "@/hooks/useNotificationReadState";
import { useTheme } from "@/theme";
import { getNotificationRoute } from "@/utils/notificationDeepLink";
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

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function NotificationDetailsScreen() {
  const { colors, radius, spacing, typography } = useTheme();
  const router = useRouter();
  const { isRead, markAsRead } = useNotificationReadState();
  const params = useLocalSearchParams<{
    id: string;
    category?: NotificationCategory;
    title?: string;
    body?: string;
    createdAt?: string;
    jobId?: string;
    tripId?: string;
    paymentId?: string;
  }>();

  // No GET /api/rider/notifications/{id} exists (the whole module is an
  // unimplemented backend scaffold) — this screen only ever renders
  // from params a real notification tap would supply.
  if (!params.id || !params.category || !params.title || !NOTIFICATION_CATEGORIES.includes(params.category)) {
    return <ErrorState message="This notification link is invalid or incomplete." />;
  }

  const meta = CATEGORY_META[params.category];
  const alreadyRead = isRead(params.id);

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <Stack.Screen options={{ title: "Notification" }} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card>
          <View style={[styles.titleRow, { gap: spacing.sm }]}>
            <View style={[styles.categoryIcon, { backgroundColor: colors.successSurface, borderRadius: radius.md }]}>
              <Ionicons name={meta.icon} size={20} color={colors.accent} />
            </View>
            <View style={styles.flex1}>
              <Text style={[typography.bodyStrong, { color: colors.textPrimary }]}>{params.title}</Text>
              {params.createdAt ? (
                <Text style={[typography.caption, { color: colors.textMuted }]}>{formatDateTime(params.createdAt)}</Text>
              ) : null}
            </View>
            <Badge label={meta.label} tone="accent" />
          </View>
          {params.body ? (
            <Text style={[typography.body, { color: colors.textPrimary, marginTop: spacing.md }]}>{params.body}</Text>
          ) : null}
        </Card>

        <View style={{ gap: spacing.sm }}>
          <Button
            label="View"
            onPress={() =>
              router.push(
                getNotificationRoute({
                  category: params.category as NotificationCategory,
                  jobId: params.jobId,
                  tripId: params.tripId,
                  paymentId: params.paymentId,
                }),
              )
            }
          />
          <Button
            label={alreadyRead ? "Marked as read" : "Mark as read"}
            variant="outline"
            disabled={alreadyRead}
            onPress={() => markAsRead(params.id)}
          />
        </View>

        <Text style={[typography.caption, styles.center, { color: colors.textMuted }]}>
          Read status is tracked on this device only — there&apos;s no backend endpoint yet to sync it anywhere
          else.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flex1: { flex: 1 },
  center: { textAlign: "center" },
  titleRow: { flexDirection: "row", alignItems: "center" },
  categoryIcon: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
});
