import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Badge, Card, ErrorState } from "@/components";
import { useTheme } from "@/theme";
import { SUPPORT_TICKET_STATUSES, type SupportTicketCategory, type SupportTicketStatus } from "@/types/support";

// Not StatusBadge — that component's own contract is "never invent
// statuses the backend doesn't have," and these ticket statuses are
// exactly that: an app-anticipated set with no backend behind them
// (see src/types/support.ts). Kept visually separate on purpose.
const STATUS_TONE: Record<SupportTicketStatus, "neutral" | "accent" | "success" | "danger"> = {
  OPEN: "accent",
  IN_PROGRESS: "accent",
  RESOLVED: "success",
  CLOSED: "neutral",
};

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function TicketDetailsScreen() {
  const { colors, spacing, typography } = useTheme();
  const params = useLocalSearchParams<{
    id: string;
    subject?: string;
    description?: string;
    category?: SupportTicketCategory;
    status?: SupportTicketStatus;
    createdAt?: string;
  }>();

  if (
    !params.id ||
    !params.subject ||
    !params.status ||
    !SUPPORT_TICKET_STATUSES.includes(params.status)
  ) {
    return <ErrorState message="This ticket link is invalid or incomplete." />;
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <Stack.Screen options={{ title: "Ticket" }} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card>
          <View style={[styles.titleRow, { gap: spacing.sm }]}>
            <Text style={[typography.h2, { color: colors.textPrimary, flex: 1 }]}>{params.subject}</Text>
            <Badge label={params.status} tone={STATUS_TONE[params.status]} />
          </View>
          {params.category ? (
            <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>
              {params.category}
            </Text>
          ) : null}
        </Card>

        {params.description ? (
          <Card>
            <Text style={[typography.label, { color: colors.textSecondary }]}>Description</Text>
            <Text style={[typography.body, { color: colors.textPrimary, marginTop: spacing.xs }]}>
              {params.description}
            </Text>
          </Card>
        ) : null}

        {params.createdAt ? (
          <Text style={[typography.caption, styles.center, { color: colors.textMuted }]}>
            Submitted {formatDateTime(params.createdAt)}
          </Text>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  titleRow: { flexDirection: "row", alignItems: "center" },
});
