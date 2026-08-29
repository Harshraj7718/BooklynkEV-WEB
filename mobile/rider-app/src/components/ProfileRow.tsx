import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text } from "react-native";
import { useTheme } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

interface ProfileRowProps {
  icon: IconName;
  label: string;
  value?: string;
  onPress?: () => void;
  destructive?: boolean;
}

/** Icon + label (+ optional value) + chevron — a settings/profile menu list row. */
export function ProfileRow({ icon, label, value, onPress, destructive = false }: ProfileRowProps) {
  const { colors, spacing, typography } = useTheme();
  const tint = destructive ? colors.danger : colors.textPrimary;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={onPress ? "button" : undefined}
      style={({ pressed }) => [
        styles.row,
        { paddingVertical: spacing.md, gap: spacing.md, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Ionicons name={icon} size={20} color={tint} />
      <Text style={[typography.body, { color: tint, flex: 1 }]}>{label}</Text>
      {value ? <Text style={[typography.caption, { color: colors.textSecondary }]}>{value}</Text> : null}
      {onPress ? <Ionicons name="chevron-forward" size={18} color={colors.textMuted} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
});
