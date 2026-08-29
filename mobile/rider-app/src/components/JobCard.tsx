import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { StatusBadge } from "./StatusBadge";
import { useTheme } from "@/theme";
import { formatCurrency } from "@/utils/currency";
import type { JobStatus } from "@/types/status";

/** Matches JobPublic (backend/app/modules/riders/schemas.py) — marketplace listings never include the assigned rider, by design. */
export interface JobCardData {
  id: string;
  jobCode: string;
  title: string;
  pickupLocation: string;
  dropoffLocation: string;
  fareAmount: string | number;
  status: JobStatus;
}

interface JobCardProps {
  job: JobCardData;
  onPress?: () => void;
}

export function JobCard({ job, onPress }: JobCardProps) {
  const { colors, radius, spacing, shadows, typography } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding: spacing.lg,
          gap: spacing.sm,
          opacity: pressed ? 0.85 : 1,
          ...shadows.sm,
        },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[typography.bodyStrong, { color: colors.textPrimary, flex: 1 }]} numberOfLines={1}>
          {job.title}
        </Text>
        <StatusBadge status={job.status} />
      </View>

      <View style={[styles.routeRow, { gap: spacing.xs }]}>
        <Ionicons name="ellipse" size={8} color={colors.accent} />
        <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]} numberOfLines={1}>
          {job.pickupLocation}
        </Text>
      </View>
      <View style={[styles.routeRow, { gap: spacing.xs }]}>
        <Ionicons name="location" size={8} color={colors.textMuted} />
        <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]} numberOfLines={1}>
          {job.dropoffLocation}
        </Text>
      </View>

      <View style={[styles.bottomRow, { marginTop: spacing.xs }]}>
        <Text style={[typography.h3, { color: colors.accent }]}>{formatCurrency(job.fareAmount)}</Text>
        <Text style={[typography.label, { color: colors.textMuted }]}>{job.jobCode}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  routeRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
