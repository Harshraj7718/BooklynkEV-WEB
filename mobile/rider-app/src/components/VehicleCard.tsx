import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme";

/** Matches VehiclePublic (backend/app/modules/riders/schemas.py) exactly — no extra fields the API doesn't return. */
export interface VehicleCardData {
  id: string;
  assetCode: string;
  modelName: string;
  registrationNumber: string | null;
}

interface VehicleCardProps {
  vehicle: VehicleCardData;
  onPress?: () => void;
}

export function VehicleCard({ vehicle, onPress }: VehicleCardProps) {
  const { colors, radius, spacing, shadows, typography } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding: spacing.lg,
          gap: spacing.md,
          opacity: pressed ? 0.85 : 1,
          ...shadows.sm,
        },
      ]}
    >
      <View style={[styles.icon, { backgroundColor: colors.successSurface, borderRadius: radius.md }]}>
        <Ionicons name="car-sport" size={24} color={colors.accent} />
      </View>
      <View style={styles.info}>
        <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} numberOfLines={1}>
          {vehicle.modelName}
        </Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
          {vehicle.registrationNumber ?? vehicle.assetCode}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 2,
  },
});
